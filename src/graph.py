"""
Memory Graph: Core graph structure for storing entities, claims, and evidence.
"""

import json
import hashlib
from datetime import datetime
from typing import Optional
from dataclasses import dataclass, field, asdict


@dataclass
class Evidence:
    source_id: str
    source_type: str
    excerpt: str
    timestamp: str
    author: str
    confidence: float = 0.9


@dataclass
class Entity:
    id: str
    type: str  # Person, Organization, Component, Version, Technology
    canonical_name: str
    aliases: list = field(default_factory=list)
    properties: dict = field(default_factory=dict)
    merged_from: list = field(default_factory=list)  # audit trail for merges


@dataclass
class Claim:
    id: str
    claim_type: str
    subject_id: str
    object_id: str
    evidence: list = field(default_factory=list)  # multiple evidence sources
    temporal: dict = field(default_factory=lambda: {
        "valid_from": None, "valid_until": None, "is_current": True
    })
    conflicts_with: list = field(default_factory=list)  # conflicting claim IDs
    superseded_by: Optional[str] = None


class MemoryGraph:
    """
    Graph-based long-term memory store for organizational knowledge.
    
    Stores entities, claims, and evidence with full provenance tracking.
    Supports deduplication, conflict detection, and temporal correctness.
    """

    def __init__(self):
        self.entities: dict[str, Entity] = {}
        self.claims: dict[str, Claim] = {}
        self.artifacts: dict[str, dict] = {}  # raw artifact registry
        self.entity_index: dict[str, str] = {}  # alias -> canonical entity ID
        self.extraction_log: list = []

    # ------------------------------------------------------------------ #
    # Artifact registry
    # ------------------------------------------------------------------ #

    def register_artifact(self, artifact: dict):
        self.artifacts[artifact["id"]] = artifact

    # ------------------------------------------------------------------ #
    # Entity management
    # ------------------------------------------------------------------ #

    def _entity_id(self, entity_type: str, canonical_name: str) -> str:
        name_slug = canonical_name.lower().replace(" ", "_").replace(".", "_")
        return f"{entity_type.lower()}-{name_slug}"

    def add_entity(self, entity: Entity) -> str:
        """Add or merge an entity into the graph. Returns canonical ID."""
        # Check if already exists by ID or alias
        existing_id = self.entity_index.get(entity.canonical_name.lower())
        if existing_id:
            # Merge aliases
            existing = self.entities[existing_id]
            for alias in entity.aliases:
                if alias not in existing.aliases:
                    existing.aliases.append(alias)
                    self.entity_index[alias.lower()] = existing_id
            return existing_id

        # New entity
        self.entities[entity.id] = entity
        self.entity_index[entity.canonical_name.lower()] = entity.id
        for alias in entity.aliases:
            self.entity_index[alias.lower()] = entity.id
        return entity.id

    def merge_entities(self, primary_id: str, secondary_id: str, reason: str):
        """Merge secondary into primary, recording audit trail."""
        if primary_id not in self.entities or secondary_id not in self.entities:
            return
        primary = self.entities[primary_id]
        secondary = self.entities[secondary_id]

        # Merge aliases
        for alias in [secondary.canonical_name] + secondary.aliases:
            if alias not in primary.aliases:
                primary.aliases.append(alias)
            self.entity_index[alias.lower()] = primary_id

        primary.merged_from.append({
            "merged_entity_id": secondary_id,
            "canonical_name": secondary.canonical_name,
            "reason": reason,
            "merged_at": datetime.utcnow().isoformat()
        })

        # Remap claims pointing to secondary
        for claim in self.claims.values():
            if claim.subject_id == secondary_id:
                claim.subject_id = primary_id
            if claim.object_id == secondary_id:
                claim.object_id = primary_id

        del self.entities[secondary_id]

    def resolve_entity(self, name: str) -> Optional[str]:
        """Resolve a name or alias to a canonical entity ID."""
        return self.entity_index.get(name.lower())

    # ------------------------------------------------------------------ #
    # Claim management
    # ------------------------------------------------------------------ #

    def _claim_fingerprint(self, claim_type: str, subject_id: str, object_id: str) -> str:
        key = f"{claim_type}::{subject_id}::{object_id}"
        return hashlib.sha256(key.encode()).hexdigest()[:16]

    def add_claim(self, claim: Claim) -> str:
        """Add or merge a claim. Returns canonical claim ID."""
        fingerprint = self._claim_fingerprint(
            claim.claim_type, claim.subject_id, claim.object_id
        )

        if fingerprint in self.claims:
            # Deduplicate: merge evidence sources
            existing = self.claims[fingerprint]
            for ev in claim.evidence:
                ev_dict = asdict(ev) if isinstance(ev, Evidence) else ev
                if not any(e.get("source_id") == ev_dict["source_id"]
                           for e in existing.evidence):
                    existing.evidence.append(ev_dict)
            return fingerprint

        # New claim
        claim.id = fingerprint
        evidence_dicts = []
        for ev in claim.evidence:
            evidence_dicts.append(asdict(ev) if isinstance(ev, Evidence) else ev)
        claim.evidence = evidence_dicts
        self.claims[fingerprint] = claim
        return fingerprint

    def add_conflict(self, claim_id_a: str, claim_id_b: str):
        """Mark two claims as conflicting."""
        if claim_id_a in self.claims:
            if claim_id_b not in self.claims[claim_id_a].conflicts_with:
                self.claims[claim_id_a].conflicts_with.append(claim_id_b)
        if claim_id_b in self.claims:
            if claim_id_a not in self.claims[claim_id_b].conflicts_with:
                self.claims[claim_id_b].conflicts_with.append(claim_id_a)

    def supersede_claim(self, old_claim_id: str, new_claim_id: str):
        """Mark a claim as superseded by a newer claim."""
        if old_claim_id in self.claims:
            self.claims[old_claim_id].superseded_by = new_claim_id
            self.claims[old_claim_id].temporal["is_current"] = False

    # ------------------------------------------------------------------ #
    # Queries
    # ------------------------------------------------------------------ #

    def get_entity_claims(self, entity_id: str) -> list[Claim]:
        """Get all claims involving an entity."""
        return [c for c in self.claims.values()
                if c.subject_id == entity_id or c.object_id == entity_id]

    def get_claims_by_type(self, claim_type: str) -> list[Claim]:
        return [c for c in self.claims.values() if c.claim_type == claim_type]

    def get_current_claims(self) -> list[Claim]:
        return [c for c in self.claims.values() if c.temporal.get("is_current", True)]

    def find_entity(self, name: str) -> Optional[Entity]:
        eid = self.resolve_entity(name)
        return self.entities.get(eid) if eid else None

    def get_neighbors(self, entity_id: str) -> dict:
        """Return all entities connected to this entity and their relationships."""
        neighbors = {}
        for claim in self.get_entity_claims(entity_id):
            other_id = claim.object_id if claim.subject_id == entity_id else claim.subject_id
            if other_id not in neighbors:
                neighbors[other_id] = []
            neighbors[other_id].append({
                "claim_type": claim.claim_type,
                "claim_id": claim.id,
                "is_subject": claim.subject_id == entity_id
            })
        return neighbors

    # ------------------------------------------------------------------ #
    # Serialization
    # ------------------------------------------------------------------ #

    def to_dict(self) -> dict:
        return {
            "entities": {k: asdict(v) for k, v in self.entities.items()},
            "claims": {k: asdict(v) for k, v in self.claims.items()},
            "artifacts": self.artifacts,
            "entity_index": self.entity_index,
            "stats": {
                "entity_count": len(self.entities),
                "claim_count": len(self.claims),
                "artifact_count": len(self.artifacts)
            }
        }

    def save(self, path: str):
        with open(path, "w") as f:
            json.dump(self.to_dict(), f, indent=2, default=str)
        print(f"Graph saved: {len(self.entities)} entities, {len(self.claims)} claims")

    @classmethod
    def load(cls, path: str) -> "MemoryGraph":
        with open(path) as f:
            data = json.load(f)
        g = cls()
        g.entities = {k: Entity(**v) for k, v in data["entities"].items()}
        g.claims = {k: Claim(**v) for k, v in data["claims"].items()}
        g.artifacts = data["artifacts"]
        g.entity_index = data["entity_index"]
        return g

    def stats(self) -> dict:
        return {
            "entities": len(self.entities),
            "claims": len(self.claims),
            "artifacts": len(self.artifacts),
            "current_claims": len(self.get_current_claims()),
            "entity_types": {}
        }
