# DataSync Knowledge Graph System
## End-to-End Pipeline: Unstructured Communication → Structured Memory

---

## 1. Dataset

**Project**: DataSync (synthetic open-source GitHub project)  
**Source**: Synthetic dataset generated for this demonstration, modeled on real GitHub Issues structure  
**Contents**: 8 issues with 28 comments across January–February 2024  
**Topics**: Bug reports, feature requests, architectural decisions, documentation tasks  

To reproduce with real data:
```bash
# GitHub Issues via API (requires GITHUB_TOKEN)
curl -H "Authorization: token $GITHUB_TOKEN" \
  "https://api.github.com/repos/apache/kafka/issues?state=all&per_page=100" \
  > data/dataset.json
```

---

## 2. Ontology Design

### Entity Types
| Type | Description | Examples |
|------|-------------|---------|
| `Person` | Human contributor or user | Maya Chen, James Wright |
| `Organization` | Company or team | Acme Corp, TechFlow Inc |
| `Component` | Software module | SyncEngine, ConflictResolver |
| `Version` | Release version | 2.3.1, 3.0 |
| `Technology` | External technology | Redis, SQLite, MessagePack |
| `Issue` | GitHub issue artifact | issue-001 through issue-008 |

### Claim Types
| Claim | Subject → Object | Example |
|-------|-----------------|---------|
| `authored` | Person → Issue | Alex Torres authored issue-001 |
| `assigned_to` | Issue → Person | issue-001 assigned to Maya Chen |
| `owns_component` | Person → Component | Maya Chen owns SyncEngine |
| `affects_version` | Issue → Version | issue-001 affects v2.1.0 |
| `fixed_in_version` | Issue → Version | issue-001 fixed in v2.4.0 |
| `proposed_decision` | Person → Entity | James Wright proposed MessagePack |
| `approved_decision` | Person → Entity | James Wright approved MessagePack |
| `implemented_fix` | Person → Issue | Maya Chen implemented fix for issue-001 |
| `works_at` | Person → Organization | Kwame Asante works at TechFlow Inc |
| `uses_technology` | Component → Technology | SyncEngine uses SQLite |

### Evidence Schema
Every claim carries:
- `source_id`: Artifact ID (e.g., `issue-001`, `comment-001-3`)  
- `source_type`: `Issue` or `Comment`
- `excerpt`: Exact text supporting the claim (≤250 chars)
- `timestamp`: ISO 8601 datetime
- `author`: Person who wrote the source text
- `confidence`: 0.0–1.0

---

## 3. Extraction Pipeline

### Architecture
```
Raw Artifact (JSON)
    → [Extraction Engine]
         → Entity recognition + normalization
         → Claim detection + typing
         → Evidence attachment
    → [Validator] → Schema compliance check
    → [Deduplication] → Merge duplicates
    → Memory Graph
```

### LLM Extraction
The system calls `claude-sonnet-4` via the Anthropic API with a structured prompt that:
1. Defines the ontology schema
2. Provides the raw artifact text
3. Requests JSON output with entities, claims, and evidence
4. Validates the response against JSON schema
5. Retries up to 3 times on invalid output

### Deterministic Normalization
- Usernames (`alex_torres`) → Display names (`Alex Torres`)
- Known alias tables for entities
- Version string standardization

---

## 4. Deduplication Strategy

### Artifact Level
- SHA-256 content fingerprinting detects exact duplicates
- SequenceMatcher similarity (threshold: 0.85) catches near-duplicates

### Entity Level
- Canonical name lookup in alias index
- String similarity (threshold: 0.90) flags merge candidates  
- Explicit alias table for known equivalents (e.g., `@maya_chen` → `Maya Chen`)
- All merges recorded with reason and timestamp for auditability

### Claim Level
- SHA-256 fingerprint of `(claim_type, subject_id, object_id)` identifies duplicates
- Duplicate claims merge evidence sources — single claim, multiple citations
- Evidence deduplication by `source_id`

### Conflict Handling
When two claims of the same type from the same subject assert different objects:
- Both claims are retained
- `conflicts_with` list cross-links them
- Temporal ordering distinguishes historical from current
- `superseded_by` links old claims to their replacements

**Example**: Maya Chen proposed `ReadWriteLock` (comment-001-1), then later approved `CASApproach` (comment-001-3). The ReadWriteLock claim is marked `is_current: false` and `superseded_by: c20bc5a53c500081`.

---

## 5. Memory Graph Structure

```json
{
  "entities": { "entity-id": { "type", "canonical_name", "aliases", "merged_from" } },
  "claims":   { "claim-id":  { "claim_type", "subject_id", "object_id", "evidence[]", "temporal", "conflicts_with", "superseded_by" } },
  "artifacts": { "artifact-id": { "title", "type", "created_at" } },
  "entity_index": { "alias-or-name": "canonical-entity-id" }
}
```

**Statistics** (DataSync corpus):
- 42 entities (9 Person, 8 Issue, 10 Component, 8 Version, 5 Technology, 2 Organization)
- 37 claims across 10 claim types
- 7 conflict pairs detected
- 1 superseded claim (ReadWriteLock → CASApproach)

---

## 6. Retrieval System

Query processing:
1. **Entity extraction**: Match query text against entity names and aliases
2. **1-hop expansion**: Include neighboring entities for context
3. **Claim scoring**: Score by entity match (0.5), claim type keywords (0.3), evidence overlap (0.2), recency (0.1), confidence
4. **Context pack**: Return top-K claims with evidence snippets
5. **Conflict flagging**: Surface contradictory evidence

The Claude API then answers the query using only the retrieved context pack, ensuring every answer is grounded in original source evidence.

---

## 7. Adaptation to Organizational Systems

### Email (Gmail / Outlook)
- Entities: `Person`, `Team`, `Project`, `Decision`
- Parse thread structure; quote detection prevents duplicate claims
- Subject lines as issue titles; in-reply-to builds conversation graphs

### Slack / Teams
- Entities: `Channel`, `Thread`, `Mention`
- Reactions (👍, ✅) become implicit approval claims
- Distinguish DMs (private context) from channels (shared knowledge)

### Document Repositories (Confluence, Notion)
- Page versions create temporal claim history
- Headers become entity names; links become `related_to` claims
- Comments create evidence for document-level decisions

### Issue Trackers (Jira, Linear)
- State transitions (`open→in_progress→closed`) become temporal claims
- Assignee changes tracked with `assigned_to` + timestamps
- Labels map to claim types; linked issues map to `related_to` claims

### Ontology Changes for Orgs
Add: `Team`, `Project`, `Decision`, `Policy`, `ActionItem`, `Deadline`  
Claim types: `blocked_by`, `depends_on`, `escalated_to`, `approved_by`, `deadline_for`

### Access Control
- Claims tagged with `visibility: [team_ids]`
- Entity index sharded by access domain
- Retrieval filters applied before context pack construction

### Durable vs. Temporary Knowledge
- Durable: architectural decisions, ownership, policies, resolved bugs
- Temporary: meeting notes, status updates, in-progress items
- Differentiate via claim type + `valid_until` timestamp + explicit TTL

### Scaling
- Incremental processing: new artifacts trigger entity/claim extraction only
- Graph database (Neo4j) replaces JSON for >100k entities
- Embedding index (FAISS) for semantic entity matching at scale
- Event queue (Kafka) for real-time ingestion from multiple sources

---

## 8. Reproduction Instructions

```bash
# 1. Clone and install dependencies
git clone <repo>
cd knowledge-graph
pip install anthropic --break-system-packages  # for LLM extraction
pip install python-dotenv

# 2. Set API key
export ANTHROPIC_API_KEY=sk-ant-...

# 3. Run the full pipeline
cd src
python pipeline.py

# 4. Outputs
# outputs/memory_graph.json  — serialized graph
# Visualization: open knowledge-graph-explorer.jsx in Claude.ai

# 5. Query the graph (Python)
from graph import MemoryGraph
from retrieval import retrieve, format_retrieval_for_llm
g = MemoryGraph.load("outputs/memory_graph.json")
context = retrieve("Who fixed the Windows file handle bug?", g)
print(format_retrieval_for_llm(context))
```

---

## Files

```
knowledge-graph/
├── data/
│   └── dataset.json              # Synthetic GitHub Issues dataset
├── src/
│   ├── ontology.py               # Schema and extraction prompt templates
│   ├── graph.py                  # MemoryGraph core data structure
│   ├── deduplication.py          # Entity/claim deduplication
│   ├── retrieval.py              # Evidence-backed query system
│   └── pipeline.py               # End-to-end orchestration
├── outputs/
│   └── memory_graph.json         # Serialized knowledge graph (42 entities, 37 claims)
├── knowledge-graph-explorer.jsx  # Interactive React visualization
└── WRITEUP.md                    # This document
```
