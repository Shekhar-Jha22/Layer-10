"""
DataSync Knowledge Graph Ontology
===================================
Schema Version: 1.0
"""

ONTOLOGY = {
    "entity_types": {
        "Person": {
            "description": "A human contributor or user",
            "fields": ["canonical_name", "aliases", "roles"],
            "examples": ["maya_chen", "james_wright"]
        },
        "Organization": {
            "description": "A company or team using or contributing to DataSync",
            "fields": ["canonical_name", "aliases"],
            "examples": ["Acme Corp", "TechFlow Inc"]
        },
        "Component": {
            "description": "A software component or module within DataSync",
            "fields": ["canonical_name", "aliases", "description"],
            "examples": ["SyncEngine", "ConflictResolver", "StorageProvider"]
        },
        "Version": {
            "description": "A software release version",
            "fields": ["version_string", "release_date", "status"],
            "examples": ["2.3.1", "2.4.0", "3.0"]
        },
        "Technology": {
            "description": "An external technology, library, or system",
            "fields": ["canonical_name", "aliases"],
            "examples": ["Redis", "SQLite", "Prometheus", "MessagePack"]
        }
    },
    "artifact_types": {
        "Issue": {
            "description": "A GitHub issue representing a bug report, feature request, or discussion",
            "fields": ["id", "title", "body", "author", "created_at", "state", "labels"]
        },
        "Comment": {
            "description": "A comment on a GitHub issue",
            "fields": ["id", "author", "body", "created_at", "parent_issue_id"]
        }
    },
    "claim_types": {
        "authored": {
            "description": "A person authored an artifact",
            "subject": "Person",
            "object": "Issue|Comment",
            "example": "alex_torres authored issue-001"
        },
        "assigned_to": {
            "description": "An issue or task is assigned to a person",
            "subject": "Issue",
            "object": "Person",
            "example": "issue-001 assigned_to maya_chen"
        },
        "owns_component": {
            "description": "A person owns or maintains a component",
            "subject": "Person",
            "object": "Component",
            "example": "maya_chen owns_component ConcurrencyModule"
        },
        "affects_version": {
            "description": "A bug or issue affects a specific version",
            "subject": "Issue",
            "object": "Version",
            "example": "issue-001 affects_version 2.1.0"
        },
        "fixed_in_version": {
            "description": "A bug or feature was resolved in a specific version",
            "subject": "Issue",
            "object": "Version",
            "example": "issue-001 fixed_in_version 2.4.0"
        },
        "proposed_decision": {
            "description": "A person proposed a technical decision",
            "subject": "Person",
            "object": "Decision",
            "example": "james_wright proposed_decision MessagePackDefault"
        },
        "approved_decision": {
            "description": "A person approved or finalized a decision",
            "subject": "Person",
            "object": "Decision",
            "example": "james_wright approved_decision MessagePackDefault"
        },
        "implemented_fix": {
            "description": "A person implemented a fix or feature",
            "subject": "Person",
            "object": "Issue",
            "example": "maya_chen implemented_fix issue-001"
        },
        "works_at": {
            "description": "A person works at an organization",
            "subject": "Person",
            "object": "Organization",
            "example": "kwame_asante works_at TechFlowInc"
        },
        "uses_technology": {
            "description": "A component or system uses an external technology",
            "subject": "Component|Issue",
            "object": "Technology",
            "example": "SyncEngine uses_technology SQLite"
        },
        "related_to": {
            "description": "An issue or entity is related to another entity",
            "subject": "Any",
            "object": "Any",
            "example": "issue-002 related_to RedisBackend"
        }
    },
    "evidence_schema": {
        "source_id": "string — artifact ID (e.g., issue-001, comment-001-1)",
        "source_type": "string — Issue | Comment",
        "excerpt": "string — exact text excerpt supporting the claim (max 300 chars)",
        "timestamp": "string — ISO 8601 datetime of the artifact",
        "author": "string — author of the source artifact",
        "confidence": "float — 0.0 to 1.0 confidence in the extraction"
    }
}

EXTRACTION_PROMPT_TEMPLATE = """
You are a knowledge extraction system for a software development knowledge graph.

Given the following GitHub artifact (issue or comment), extract:
1. All entities (Person, Organization, Component, Version, Technology)
2. All claims (relationships between entities)
3. Evidence for each claim (exact quote from the text)

SCHEMA:
Entity types: {entity_types}
Claim types: {claim_types}

ARTIFACT:
ID: {artifact_id}
Type: {artifact_type}
Author: {author}
Timestamp: {timestamp}
Text: {text}

Return ONLY valid JSON in this exact format:
{{
  "entities": [
    {{
      "id": "entity-type-canonical_name",
      "type": "Person|Organization|Component|Version|Technology",
      "canonical_name": "normalized_name",
      "aliases": ["alias1", "alias2"],
      "properties": {{}}
    }}
  ],
  "claims": [
    {{
      "id": "claim-type-subject-object",
      "claim_type": "authored|assigned_to|owns_component|...",
      "subject_id": "entity-id",
      "object_id": "entity-id",
      "evidence": {{
        "source_id": "{artifact_id}",
        "source_type": "{artifact_type}",
        "excerpt": "exact quote from text (max 200 chars)",
        "timestamp": "{timestamp}",
        "author": "{author}",
        "confidence": 0.0
      }},
      "temporal": {{
        "valid_from": "{timestamp}",
        "valid_until": null,
        "is_current": true
      }}
    }}
  ]
}}
""".strip()
