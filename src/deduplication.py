"""
Deduplication and Canonicalization Module
==========================================
Handles entity merging, claim deduplication, and artifact fingerprinting.
"""

import hashlib
import re
from difflib import SequenceMatcher
from typing import Optional
from graph import MemoryGraph, Entity


# ------------------------------------------------------------------ #
# Artifact deduplication
# ------------------------------------------------------------------ #

def artifact_fingerprint(text: str) -> str:
    """Content-based fingerprint for detecting duplicate artifacts."""
    normalized = re.sub(r'\s+', ' ', text.strip().lower())
    return hashlib.sha256(normalized.encode()).hexdigest()


def text_similarity(a: str, b: str) -> float:
    """Compute similarity ratio between two text strings."""
    return SequenceMatcher(None, a.lower(), b.lower()).ratio()


def is_duplicate_artifact(text_a: str, text_b: str, threshold: float = 0.85) -> bool:
    """Returns True if two artifacts are considered duplicates."""
    if artifact_fingerprint(text_a) == artifact_fingerprint(text_b):
        return True
    return text_similarity(text_a, text_b) >= threshold


# ------------------------------------------------------------------ #
# Entity canonicalization rules
# ------------------------------------------------------------------ #

# Normalize GitHub usernames to display names
USERNAME_DISPLAY_MAP = {
    "alex_torres": "Alex Torres",
    "maya_chen": "Maya Chen",
    "priya_nair": "Priya Nair",
    "james_wright": "James Wright",
    "lena_hoffman": "Lena Hoffman",
    "raj_patel": "Raj Patel",
    "sofia_lombardi": "Sofia Lombardi",
    "kwame_asante": "Kwame Asante",
    "nina_okafor": "Nina Okafor",
}

# Known aliases for entities
ENTITY_ALIASES = {
    "Maya Chen": ["maya_chen", "@maya_chen", "Chen", "maya.chen@datasync.io"],
    "Alex Torres": ["alex_torres", "@alex_torres", "Torres"],
    "James Wright": ["james_wright", "@james_wright", "Wright"],
    "Priya Nair": ["priya_nair", "@priya_nair", "Nair"],
    "Lena Hoffman": ["lena_hoffman", "@lena_hoffman", "Hoffman"],
    "Raj Patel": ["raj_patel", "@raj_patel", "Patel"],
    "Sofia Lombardi": ["sofia_lombardi", "@sofia_lombardi", "Lombardi"],
    "Kwame Asante": ["kwame_asante", "@kwame_asante", "Asante"],
    "Nina Okafor": ["nina_okafor", "@nina_okafor", "Okafor"],
    "Acme Corp": ["Acme", "acme corp", "acme"],
    "TechFlow Inc": ["TechFlow", "techflow", "TechFlow Inc.", "techflow inc"],
    "SyncEngine": ["sync engine", "SyncEngine.merge()", "SyncEngine.close()"],
    "StorageProvider": ["storage provider", "StorageProvider interface"],
    "ConflictResolver": ["conflict resolver", "ConflictResolver.java", "ConflictResolver interface"],
    "Redis": ["redis", "RedisBackend", "redis backend"],
    "SQLite": ["sqlite", "SQLite backend", "SQLite 3.40"],
    "MessagePack": ["messagepack", "msgpack", "message pack"],
    "Prometheus": ["prometheus", "prometheus-client"],
    "OpenTelemetry": ["opentelemetry", "otel", "OTel", "OTLP"],
}

def normalize_person_name(name: str) -> str:
    """Normalize a person name or username to canonical display name."""
    # Remove @ prefix
    clean = name.lstrip("@")
    # Check username map
    if clean in USERNAME_DISPLAY_MAP:
        return USERNAME_DISPLAY_MAP[clean]
    # Check aliases
    for canonical, aliases in ENTITY_ALIASES.items():
        if clean.lower() in [a.lower() for a in aliases]:
            return canonical
    # Titlecase as fallback
    return clean.replace("_", " ").title()


def normalize_entity_name(name: str, entity_type: str) -> str:
    """Normalize entity name to canonical form based on type."""
    if entity_type == "Person":
        return normalize_person_name(name)

    # Check alias table
    clean = name.strip()
    for canonical, aliases in ENTITY_ALIASES.items():
        if clean.lower() == canonical.lower():
            return canonical
        if clean.lower() in [a.lower() for a in aliases]:
            return canonical

    return clean


def get_aliases(canonical_name: str) -> list:
    """Return known aliases for a canonical entity name."""
    return ENTITY_ALIASES.get(canonical_name, [])


# ------------------------------------------------------------------ #
# Entity merge candidates detection
# ------------------------------------------------------------------ #

def find_merge_candidates(graph: MemoryGraph, similarity_threshold: float = 0.85):
    """
    Scan entities for potential duplicates that should be merged.
    Returns list of (entity_id_a, entity_id_b, reason, confidence).
    """
    candidates = []
    entity_ids = list(graph.entities.keys())

    for i in range(len(entity_ids)):
        for j in range(i + 1, len(entity_ids)):
            a = graph.entities[entity_ids[i]]
            b = graph.entities[entity_ids[j]]

            # Only compare same-type entities
            if a.type != b.type:
                continue

            sim = text_similarity(a.canonical_name, b.canonical_name)
            if sim >= similarity_threshold:
                candidates.append((
                    entity_ids[i],
                    entity_ids[j],
                    f"Name similarity {sim:.2f}: '{a.canonical_name}' vs '{b.canonical_name}'",
                    sim
                ))

            # Check if one is an alias of the other
            all_aliases_a = set(a.aliases + [a.canonical_name])
            all_aliases_b = set(b.aliases + [b.canonical_name])
            if all_aliases_a & all_aliases_b:
                candidates.append((
                    entity_ids[i],
                    entity_ids[j],
                    f"Shared alias: {all_aliases_a & all_aliases_b}",
                    1.0
                ))

    return candidates


def auto_merge_duplicates(graph: MemoryGraph, dry_run: bool = False) -> list:
    """
    Automatically merge high-confidence duplicate entities.
    Returns list of merge actions taken.
    """
    candidates = find_merge_candidates(graph, similarity_threshold=0.90)
    actions = []

    for id_a, id_b, reason, confidence in candidates:
        if confidence >= 0.95 and id_a in graph.entities and id_b in graph.entities:
            entity_a = graph.entities[id_a]
            entity_b = graph.entities[id_b]
            # Keep the one with more claims as primary
            claims_a = len(graph.get_entity_claims(id_a))
            claims_b = len(graph.get_entity_claims(id_b))
            primary, secondary = (id_a, id_b) if claims_a >= claims_b else (id_b, id_a)

            action = {
                "action": "merge",
                "primary": primary,
                "secondary": secondary,
                "reason": reason,
                "confidence": confidence
            }
            actions.append(action)

            if not dry_run:
                graph.merge_entities(primary, secondary, reason)

    return actions


# ------------------------------------------------------------------ #
# Claim conflict detection
# ------------------------------------------------------------------ #

def detect_claim_conflicts(graph: MemoryGraph) -> list:
    """
    Detect conflicting claims (same type + subject but different object).
    Returns list of conflict pairs.
    """
    conflicts = []
    claims_by_subject = {}

    for claim_id, claim in graph.claims.items():
        key = (claim.claim_type, claim.subject_id)
        if key not in claims_by_subject:
            claims_by_subject[key] = []
        claims_by_subject[key].append(claim_id)

    for (claim_type, subject_id), claim_ids in claims_by_subject.items():
        # Claims of same type from same subject with different objects = potential conflict
        if len(claim_ids) > 1:
            objects = {graph.claims[cid].object_id for cid in claim_ids}
            if len(objects) > 1:
                for i in range(len(claim_ids)):
                    for j in range(i + 1, len(claim_ids)):
                        conflicts.append({
                            "claim_a": claim_ids[i],
                            "claim_b": claim_ids[j],
                            "type": claim_type,
                            "subject": subject_id,
                            "reason": f"Same claim type '{claim_type}' for subject "
                                      f"'{subject_id}' with different objects: "
                                      f"{graph.claims[claim_ids[i]].object_id} vs "
                                      f"{graph.claims[claim_ids[j]].object_id}"
                        })

    return conflicts
