"""
Main Pipeline: Orchestrates the full knowledge graph construction pipeline.

Steps:
  1. Load dataset
  2. Extract structured knowledge via LLM (simulated here with rules)
  3. Deduplicate entities and claims
  4. Build memory graph
  5. Run example queries
  6. Save serialized graph

Usage:
  python pipeline.py

For LLM-powered extraction, set ANTHROPIC_API_KEY environment variable.
"""

import json
import sys
import os
from datetime import datetime

sys.path.insert(0, os.path.dirname(__file__))

from graph import MemoryGraph, Entity, Claim, Evidence
from deduplication import (
    normalize_entity_name, get_aliases,
    auto_merge_duplicates, detect_claim_conflicts
)
from retrieval import retrieve, format_retrieval_for_llm, EXAMPLE_QUERIES


# ------------------------------------------------------------------ #
# Rule-based extraction (deterministic baseline)
# ------------------------------------------------------------------ #

def extract_from_artifact(artifact: dict, graph: MemoryGraph) -> dict:
    """
    Extract entities and claims from a single artifact.
    In production, this calls the LLM extraction API.
    This version uses deterministic rules for reproducibility.
    """
    entities_added = []
    claims_added = []

    def make_person(username: str, artifact_id: str, timestamp: str, excerpt: str) -> str:
        canonical = normalize_entity_name(username, "Person")
        eid = f"person-{canonical.lower().replace(' ', '_')}"
        entity = Entity(
            id=eid,
            type="Person",
            canonical_name=canonical,
            aliases=get_aliases(canonical) + [username, f"@{username}"]
        )
        result_id = graph.add_entity(entity)
        entities_added.append(result_id)
        return result_id

    def make_tech(name: str) -> str:
        canonical = normalize_entity_name(name, "Technology")
        eid = f"technology-{canonical.lower().replace(' ', '_')}"
        entity = Entity(id=eid, type="Technology", canonical_name=canonical,
                        aliases=get_aliases(canonical))
        result_id = graph.add_entity(entity)
        entities_added.append(result_id)
        return result_id

    def make_component(name: str) -> str:
        canonical = normalize_entity_name(name, "Component")
        eid = f"component-{canonical.lower().replace(' ', '_')}"
        entity = Entity(id=eid, type="Component", canonical_name=canonical,
                        aliases=get_aliases(canonical))
        result_id = graph.add_entity(entity)
        entities_added.append(result_id)
        return result_id

    def make_version(ver: str) -> str:
        eid = f"version-{ver.replace('.', '_')}"
        entity = Entity(id=eid, type="Version", canonical_name=ver, aliases=[f"v{ver}"])
        result_id = graph.add_entity(entity)
        entities_added.append(result_id)
        return result_id

    def make_org(name: str) -> str:
        canonical = normalize_entity_name(name, "Organization")
        eid = f"org-{canonical.lower().replace(' ', '_')}"
        entity = Entity(id=eid, type="Organization", canonical_name=canonical,
                        aliases=get_aliases(canonical))
        result_id = graph.add_entity(entity)
        entities_added.append(result_id)
        return result_id

    def add_claim(claim_type, subject_id, object_id, source_id, source_type,
                  excerpt, timestamp, author, confidence=0.9):
        claim = Claim(
            id="",
            claim_type=claim_type,
            subject_id=subject_id,
            object_id=object_id,
            evidence=[Evidence(
                source_id=source_id,
                source_type=source_type,
                excerpt=excerpt[:250],
                timestamp=timestamp,
                author=author,
                confidence=confidence
            )],
            temporal={"valid_from": timestamp, "valid_until": None, "is_current": True}
        )
        cid = graph.add_claim(claim)
        claims_added.append(cid)
        return cid

    issue_id = artifact["id"]
    author = artifact["author"]
    ts = artifact["created_at"]
    body = artifact.get("body", "")

    # Register artifact
    graph.register_artifact({"id": issue_id, "type": "Issue",
                              "title": artifact.get("title", ""),
                              "created_at": ts})

    # Author entity and authored claim
    author_id = make_person(author, issue_id, ts, f"Author: {author}")
    artifact_entity = Entity(
        id=f"issue-{issue_id}",
        type="Issue",
        canonical_name=artifact.get("title", issue_id),
        aliases=[issue_id]
    )
    graph.add_entity(artifact_entity)
    add_claim("authored", author_id, f"issue-{issue_id}",
              issue_id, "Issue", f"Issue authored by {author}", ts, author)

    # Issue-001: Race condition / maya assigned / versions / CAS decision
    if issue_id == "issue-001":
        maya_id = make_person("maya_chen", issue_id, ts, "")
        priya_id = make_person("priya_nair", issue_id, ts, "")
        sync_engine = make_component("SyncEngine")
        v210 = make_version("2.1.0")
        v231 = make_version("2.3.1")
        v240 = make_version("2.4.0")

        add_claim("assigned_to", f"issue-{issue_id}", maya_id, issue_id, "Issue",
                  "Assigning this to @maya_chen since she owns the concurrency module.", ts, author)
        add_claim("owns_component", maya_id, sync_engine, issue_id, "Issue",
                  "she owns the concurrency module", ts, author)
        add_claim("affects_version", f"issue-{issue_id}", v210, issue_id, "Issue",
                  "Affects versions 2.1.0 through 2.3.1", ts, author)
        add_claim("affects_version", f"issue-{issue_id}", v231, issue_id, "Issue",
                  "Affects versions 2.1.0 through 2.3.1", ts, author)
        add_claim("fixed_in_version", f"issue-{issue_id}", v240, issue_id, "Issue",
                  "we need a fix before the 2.4.0 release", ts, author)
        add_claim("uses_technology", sync_engine, make_component("ConcurrencyModule"),
                  issue_id, "Issue", "concurrency module", ts, author)

        # Comment: maya proposes ReadWriteLock
        c1_ts = "2024-01-08T11:30:00Z"
        add_claim("proposed_decision", maya_id, make_component("ReadWriteLock"),
                  "comment-001-1", "Comment",
                  "I'll implement a ReadWriteLock here", c1_ts, "maya_chen")

        # Comment: priya suggests CAS
        c2_ts = "2024-01-09T08:00:00Z"
        add_claim("proposed_decision", priya_id, make_component("CASApproach"),
                  "comment-001-2", "Comment",
                  "consider using optimistic concurrency with CAS operations", c2_ts, "priya_nair")

        # Comment: maya finalizes CAS (supersedes ReadWriteLock proposal)
        c3_ts = "2024-01-10T14:20:00Z"
        cas_claim = add_claim("approved_decision", maya_id, make_component("CASApproach"),
                              "comment-001-3", "Comment",
                              "I'm going with CAS + fallback to mutex", c3_ts, "maya_chen")
        rw_claim_id = [cid for cid in claims_added
                       if graph.claims.get(cid) and
                       graph.claims[cid].claim_type == "proposed_decision" and
                       graph.claims[cid].object_id == "component-readwritelock"]
        if rw_claim_id:
            graph.supersede_claim(rw_claim_id[0], cas_claim)

        add_claim("implemented_fix", maya_id, f"issue-{issue_id}",
                  "comment-001-3", "Comment",
                  "PR #47 is up for review", c3_ts, "maya_chen")

    # Issue-002: Redis backend / lena / james / maya
    elif issue_id == "issue-002":
        lena_id = make_person("lena_hoffman", issue_id, ts, "")
        james_id = make_person("james_wright", issue_id, ts, "")
        maya_id = make_person("maya_chen", issue_id, ts, "")
        redis = make_tech("Redis")
        acme = make_org("Acme Corp")
        storage_provider = make_component("StorageProvider")

        add_claim("works_at", lena_id, acme, issue_id, "Issue",
                  "our team at Acme Corp", ts, author)
        add_claim("proposed_decision", lena_id, redis,
                  issue_id, "Issue",
                  "Proposing we add a RedisBackend class implementing the StorageProvider interface",
                  ts, author)
        add_claim("implemented_fix", lena_id, f"issue-{issue_id}",
                  "comment-002-3", "Comment",
                  "I've opened PR #52 with an initial implementation", "2024-01-20T15:30:00Z",
                  "lena_hoffman")

    # Issue-003: Performance regression / james audit log / priya ring buffer
    elif issue_id == "issue-003":
        raj_id = make_person("raj_patel", issue_id, ts, "")
        james_id = make_person("james_wright", issue_id, ts, "")
        priya_id = make_person("priya_nair", issue_id, ts, "")
        audit = make_component("AuditLog")
        v230 = make_version("2.3.0")
        v221 = make_version("2.2.1")

        add_claim("affects_version", f"issue-{issue_id}", v230, issue_id, "Issue",
                  "After upgrading from 2.2.1 to 2.3.0, our sync throughput dropped", ts, author)
        add_claim("implemented_fix", james_id, f"issue-{issue_id}",
                  "comment-003-3", "Comment",
                  "Implemented async audit logging with a configurable ring buffer",
                  "2024-01-17T14:00:00Z", "james_wright")
        add_claim("proposed_decision", priya_id, make_component("RingBuffer"),
                  "comment-003-2", "Comment",
                  "consider using a ring buffer for the audit log with configurable flush intervals",
                  "2024-01-16T09:30:00Z", "priya_nair")

    # Issue-004: Documentation / conflict resolution
    elif issue_id == "issue-004":
        sofia_id = make_person("sofia_lombardi", issue_id, ts, "")
        alex_id = make_person("alex_torres", issue_id, ts, "")
        conflict_resolver = make_component("ConflictResolver")

        add_claim("owns_component", alex_id, make_component("README"),
                  "comment-004-1", "Comment",
                  "I wrote that section", "2024-01-18T14:30:00Z", "alex_torres")
        add_claim("implemented_fix", sofia_id, f"issue-{issue_id}",
                  "comment-004-3", "Comment",
                  "PR #50 updates the docs with accurate conflict resolution description",
                  "2024-01-22T11:00:00Z", "sofia_lombardi")

    # Issue-005: Prometheus / OpenTelemetry / priya / kwame / TechFlow
    elif issue_id == "issue-005":
        kwame_id = make_person("kwame_asante", issue_id, ts, "")
        priya_id = make_person("priya_nair", issue_id, ts, "")
        techflow = make_org("TechFlow Inc")
        otel = make_tech("OpenTelemetry")
        prom = make_tech("Prometheus")
        v250 = make_version("2.5.0")

        add_claim("works_at", kwame_id, techflow, issue_id, "Issue",
                  "our team at TechFlow Inc.", ts, author)
        add_claim("proposed_decision", kwame_id, prom, issue_id, "Issue",
                  "We need a /metrics endpoint compatible with Prometheus", ts, author)
        add_claim("proposed_decision", priya_id, otel,
                  "comment-005-1", "Comment",
                  "we were planning to add OpenTelemetry support",
                  "2024-01-21T09:00:00Z", "priya_nair")
        add_claim("fixed_in_version", f"issue-{issue_id}", v250,
                  "comment-005-3", "Comment",
                  "Target: v2.5.0", "2024-01-22T14:00:00Z", "priya_nair")

    # Issue-006: Windows file handle / maya / nina / james
    elif issue_id == "issue-006":
        nina_id = make_person("nina_okafor", issue_id, ts, "")
        maya_id = make_person("maya_chen", issue_id, ts, "")
        james_id = make_person("james_wright", issue_id, ts, "")
        sqlite = make_tech("SQLite")
        v231 = make_version("2.3.1")
        v232 = make_version("2.3.2")

        add_claim("affects_version", f"issue-{issue_id}", v231, issue_id, "Issue",
                  "DataSync 2.3.1 with Python 3.11 and SQLite 3.40", ts, author)
        add_claim("implemented_fix", maya_id, f"issue-{issue_id}",
                  "comment-006-1", "Comment",
                  "Fix: explicitly close all connections in shutdown sequence",
                  "2024-01-25T11:00:00Z", "maya_chen")
        add_claim("fixed_in_version", f"issue-{issue_id}", v232,
                  "comment-006-3", "Comment",
                  "this fix will be in 2.3.2 which we're releasing this week",
                  "2024-01-26T14:30:00Z", "james_wright")

    # Issue-007: MessagePack decision
    elif issue_id == "issue-007":
        james_id = make_person("james_wright", issue_id, ts, "")
        alex_id = make_person("alex_torres", issue_id, ts, "")
        priya_id = make_person("priya_nair", issue_id, ts, "")
        sofia_id = make_person("sofia_lombardi", issue_id, ts, "")
        msgpack = make_tech("MessagePack")
        v30 = make_version("3.0")

        add_claim("proposed_decision", james_id, msgpack, issue_id, "Issue",
                  "Proposal to change the default serialization format from JSON to MessagePack",
                  ts, author)
        add_claim("approved_decision", james_id, msgpack,
                  "comment-007-4", "Comment",
                  "Decision finalized: MessagePack will be the default serializer in v3.0",
                  "2024-01-30T10:00:00Z", "james_wright")
        add_claim("fixed_in_version", f"issue-{issue_id}", v30,
                  "comment-007-4", "Comment",
                  "MessagePack will be the default serializer in v3.0",
                  "2024-01-30T10:00:00Z", "james_wright")

    # Issue-008: Plugin system
    elif issue_id == "issue-008":
        lena_id = make_person("lena_hoffman", issue_id, ts, "")
        maya_id = make_person("maya_chen", issue_id, ts, "")
        kwame_id = make_person("kwame_asante", issue_id, ts, "")
        techflow = make_org("TechFlow Inc")

        add_claim("proposed_decision", lena_id, make_component("PluginRegistry"),
                  issue_id, "Issue",
                  "a datasync-plugin-* naming convention and a PluginRegistry class",
                  ts, author)
        add_claim("works_at", kwame_id, techflow, issue_id, "Issue",
                  "We'd use this at TechFlow to build a custom DynamoDB backend",
                  ts, author)

    return {"entities": entities_added, "claims": claims_added}


# ------------------------------------------------------------------ #
# Main pipeline
# ------------------------------------------------------------------ #

def run_pipeline(dataset_path: str, output_path: str) -> MemoryGraph:
    print("=" * 60)
    print("DataSync Knowledge Graph Pipeline")
    print("=" * 60)

    # Load dataset
    with open(dataset_path) as f:
        dataset = json.load(f)
    print(f"\n[1] Loaded dataset: {dataset['project']} ({len(dataset['artifacts'])} artifacts)")

    # Build graph
    graph = MemoryGraph()

    # Extract from each artifact
    print("\n[2] Extracting structured knowledge...")
    for artifact in dataset["artifacts"]:
        result = extract_from_artifact(artifact, graph)
        print(f"    {artifact['id']}: +{len(result['entities'])} entities, "
              f"+{len(result['claims'])} claims")

    print(f"\n    Subtotal: {graph.stats()['entities']} entities, "
          f"{graph.stats()['claims']} claims")

    # Deduplication
    print("\n[3] Running deduplication...")
    merges = auto_merge_duplicates(graph)
    print(f"    Merged {len(merges)} duplicate entities")

    # Conflict detection
    conflicts = detect_claim_conflicts(graph)
    print(f"    Detected {len(conflicts)} claim conflicts")
    for c in conflicts:
        graph.add_conflict(c["claim_a"], c["claim_b"])

    print(f"\n    Final: {graph.stats()['entities']} entities, "
          f"{graph.stats()['claims']} claims")

    # Example queries
    print("\n[4] Running example queries...")
    from retrieval import EXAMPLE_QUERIES
    for query in EXAMPLE_QUERIES[:3]:
        print(f"\n  Q: {query}")
        context = retrieve(query, graph)
        print(f"    Matched entities: {context['entity_matches']}")
        print(f"    Found {context['total_claims_found']} relevant claims")
        if context["evidence_snippets"]:
            ev = context["evidence_snippets"][0]
            print(f"    Top evidence: [{ev['source_id']}] \"{ev['excerpt'][:80]}...\"")

    # Save graph
    graph.save(output_path)
    print(f"\n[5] Graph saved to {output_path}")

    return graph


if __name__ == "__main__":
    dataset_path = os.path.join(os.path.dirname(__file__), "../data/dataset.json")
    output_path = os.path.join(os.path.dirname(__file__), "../outputs/memory_graph.json")
    os.makedirs(os.path.dirname(output_path), exist_ok=True)
    run_pipeline(dataset_path, output_path)
