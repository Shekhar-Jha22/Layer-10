"""
Retrieval System
=================
Answers user queries using the memory graph with full evidence grounding.
"""

import re
from typing import Optional
from graph import MemoryGraph, Claim, Entity


# ------------------------------------------------------------------ #
# Context pack builder
# ------------------------------------------------------------------ #

def build_context_pack(
    graph: MemoryGraph,
    entities: list[Entity],
    claims: list[Claim],
    max_evidence: int = 5
) -> dict:
    """Build a structured context pack for LLM consumption."""
    context = {
        "entities": [],
        "claims": [],
        "evidence_snippets": [],
        "conflicts": []
    }

    for entity in entities:
        context["entities"].append({
            "id": entity.id,
            "type": entity.type,
            "name": entity.canonical_name,
            "aliases": entity.aliases
        })

    seen_evidence = set()
    for claim in claims:
        obj_entity = graph.entities.get(claim.object_id, None)
        subj_entity = graph.entities.get(claim.subject_id, None)

        context["claims"].append({
            "id": claim.id,
            "type": claim.claim_type,
            "subject": subj_entity.canonical_name if subj_entity else claim.subject_id,
            "object": obj_entity.canonical_name if obj_entity else claim.object_id,
            "is_current": claim.temporal.get("is_current", True),
            "evidence_count": len(claim.evidence)
        })

        if claim.conflicts_with:
            context["conflicts"].append({
                "claim_id": claim.id,
                "conflicts_with": claim.conflicts_with
            })

        for ev in claim.evidence[:2]:  # max 2 evidence per claim
            ev_key = ev.get("source_id", "") + ev.get("excerpt", "")[:50]
            if ev_key not in seen_evidence and len(context["evidence_snippets"]) < max_evidence:
                seen_evidence.add(ev_key)
                context["evidence_snippets"].append({
                    "source_id": ev.get("source_id", ""),
                    "excerpt": ev.get("excerpt", ""),
                    "timestamp": ev.get("timestamp", ""),
                    "author": ev.get("author", ""),
                    "confidence": ev.get("confidence", 0.9)
                })

    return context


# ------------------------------------------------------------------ #
# Query processing
# ------------------------------------------------------------------ #

def extract_query_entities(query: str, graph: MemoryGraph) -> list[Entity]:
    """Identify entities mentioned in a query."""
    found = []
    query_lower = query.lower()

    for entity in graph.entities.values():
        names_to_check = [entity.canonical_name] + entity.aliases
        for name in names_to_check:
            if name.lower() in query_lower:
                if entity not in found:
                    found.append(entity)
                break

    return found


def score_claim_relevance(claim: Claim, query: str, entity_ids: set) -> float:
    """Score a claim's relevance to a query."""
    score = 0.0
    query_lower = query.lower()

    # Entity match bonus
    if claim.subject_id in entity_ids:
        score += 0.5
    if claim.object_id in entity_ids:
        score += 0.5

    # Claim type keyword matching
    claim_type_words = claim.claim_type.replace("_", " ")
    if claim_type_words in query_lower:
        score += 0.3

    # Evidence text matching
    for ev in claim.evidence:
        excerpt = ev.get("excerpt", "").lower()
        query_words = set(re.findall(r'\w+', query_lower))
        excerpt_words = set(re.findall(r'\w+', excerpt))
        overlap = len(query_words & excerpt_words) / max(len(query_words), 1)
        score += overlap * 0.2

    # Recency bonus (current claims scored higher)
    if claim.temporal.get("is_current", True):
        score += 0.1

    # Penalize superseded claims
    if claim.superseded_by:
        score *= 0.3

    # Confidence average from evidence
    if claim.evidence:
        avg_conf = sum(ev.get("confidence", 0.9) for ev in claim.evidence) / len(claim.evidence)
        score *= avg_conf

    return score


def retrieve(
    query: str,
    graph: MemoryGraph,
    top_k: int = 10,
    include_superseded: bool = False
) -> dict:
    """
    Main retrieval function. Returns a grounded context pack for the query.
    
    Args:
        query: Natural language query
        graph: The memory graph
        top_k: Maximum number of claims to return
        include_superseded: Whether to include outdated/superseded claims
    
    Returns:
        dict with entities, ranked claims, evidence snippets, and conflicts
    """
    # Step 1: Find matching entities
    matched_entities = extract_query_entities(query, graph)
    entity_ids = {e.id for e in matched_entities}

    # Step 2: Expand to neighbor entities (1-hop)
    neighbor_ids = set()
    for eid in entity_ids:
        for nid in graph.get_neighbors(eid).keys():
            neighbor_ids.add(nid)
    all_entity_ids = entity_ids | neighbor_ids

    # Fetch neighbor entity objects
    neighbor_entities = [
        graph.entities[nid]
        for nid in neighbor_ids
        if nid in graph.entities and nid not in entity_ids
    ]

    # Step 3: Score all claims
    scored_claims = []
    for claim in graph.claims.values():
        if not include_superseded and claim.superseded_by:
            continue
        score = score_claim_relevance(claim, query, all_entity_ids)
        if score > 0:
            scored_claims.append((score, claim))

    # Sort by score descending
    scored_claims.sort(key=lambda x: x[0], reverse=True)
    top_claims = [c for _, c in scored_claims[:top_k]]

    # Step 4: Build context pack
    all_relevant_entities = matched_entities + neighbor_entities
    context = build_context_pack(graph, all_relevant_entities, top_claims)

    context["query"] = query
    context["entity_matches"] = [e.canonical_name for e in matched_entities]
    context["total_claims_found"] = len(scored_claims)
    context["has_conflicts"] = len(context["conflicts"]) > 0

    return context


def format_retrieval_for_llm(context: dict) -> str:
    """Format a retrieval context pack as text for LLM consumption."""
    lines = [f"QUERY: {context['query']}", ""]

    if context["entity_matches"]:
        lines.append(f"MATCHED ENTITIES: {', '.join(context['entity_matches'])}")
        lines.append("")

    lines.append("RELEVANT FACTS:")
    for claim in context["claims"]:
        status = "(historical)" if not claim["is_current"] else ""
        lines.append(f"  • [{claim['type']}] {claim['subject']} → {claim['object']} {status}")

    lines.append("")
    lines.append("SUPPORTING EVIDENCE:")
    for i, ev in enumerate(context["evidence_snippets"], 1):
        lines.append(f"  [{i}] Source: {ev['source_id']} ({ev['timestamp'][:10]})")
        lines.append(f"      \"{ev['excerpt']}\"")
        lines.append("")

    if context["has_conflicts"]:
        lines.append("⚠️  CONFLICTS DETECTED:")
        for conflict in context["conflicts"]:
            lines.append(f"  Claim {conflict['claim_id']} conflicts with {conflict['conflicts_with']}")

    return "\n".join(lines)


# ------------------------------------------------------------------ #
# Example queries
# ------------------------------------------------------------------ #

EXAMPLE_QUERIES = [
    "Who owns the concurrency module?",
    "What issues affect version 2.3.0?",
    "What decision was made about serialization?",
    "Who works at TechFlow?",
    "What is the status of Redis backend support?",
    "Who fixed the Windows file handle leak?",
    "What components does Maya Chen work on?",
]
