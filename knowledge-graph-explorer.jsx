import { useState, useEffect, useRef, useCallback, useMemo } from "react";

// ─── Embedded Memory Graph ───────────────────────────────────────────────────
const GRAPH_DATA = {"entities":{"person-alex_torres":{"id":"person-alex_torres","type":"Person","canonical_name":"Alex Torres","aliases":["alex_torres","@alex_torres","Torres"],"properties":{},"merged_from":[]},"issue-issue-001":{"id":"issue-issue-001","type":"Issue","canonical_name":"Race condition in SyncEngine","aliases":["issue-001"],"properties":{},"merged_from":[]},"person-maya_chen":{"id":"person-maya_chen","type":"Person","canonical_name":"Maya Chen","aliases":["maya_chen","@maya_chen","Chen","maya.chen@datasync.io"],"properties":{},"merged_from":[]},"person-priya_nair":{"id":"person-priya_nair","type":"Person","canonical_name":"Priya Nair","aliases":["priya_nair","@priya_nair","Nair"],"properties":{},"merged_from":[]},"component-syncengine":{"id":"component-syncengine","type":"Component","canonical_name":"SyncEngine","aliases":["sync engine","SyncEngine.merge()","SyncEngine.close()"],"properties":{},"merged_from":[]},"version-2_1_0":{"id":"version-2_1_0","type":"Version","canonical_name":"2.1.0","aliases":["v2.1.0"],"properties":{},"merged_from":[]},"version-2_3_1":{"id":"version-2_3_1","type":"Version","canonical_name":"2.3.1","aliases":["v2.3.1"],"properties":{},"merged_from":[]},"version-2_4_0":{"id":"version-2_4_0","type":"Version","canonical_name":"2.4.0","aliases":["v2.4.0"],"properties":{},"merged_from":[]},"component-concurrencymodule":{"id":"component-concurrencymodule","type":"Component","canonical_name":"ConcurrencyModule","aliases":[],"properties":{},"merged_from":[]},"component-readwritelock":{"id":"component-readwritelock","type":"Component","canonical_name":"ReadWriteLock","aliases":[],"properties":{},"merged_from":[]},"component-casapproach":{"id":"component-casapproach","type":"Component","canonical_name":"CASApproach","aliases":[],"properties":{},"merged_from":[]},"person-lena_hoffman":{"id":"person-lena_hoffman","type":"Person","canonical_name":"Lena Hoffman","aliases":["lena_hoffman","@lena_hoffman","Hoffman"],"properties":{},"merged_from":[]},"issue-issue-002":{"id":"issue-issue-002","type":"Issue","canonical_name":"Redis Backend Support","aliases":["issue-002"],"properties":{},"merged_from":[]},"person-james_wright":{"id":"person-james_wright","type":"Person","canonical_name":"James Wright","aliases":["james_wright","@james_wright","Wright"],"properties":{},"merged_from":[]},"technology-redis":{"id":"technology-redis","type":"Technology","canonical_name":"Redis","aliases":["redis","RedisBackend","redis backend"],"properties":{},"merged_from":[]},"org-acme_corp":{"id":"org-acme_corp","type":"Organization","canonical_name":"Acme Corp","aliases":["Acme","acme corp","acme"],"properties":{},"merged_from":[]},"component-storageprovider":{"id":"component-storageprovider","type":"Component","canonical_name":"StorageProvider","aliases":["storage provider","StorageProvider interface"],"properties":{},"merged_from":[]},"person-raj_patel":{"id":"person-raj_patel","type":"Person","canonical_name":"Raj Patel","aliases":["raj_patel","@raj_patel","Patel"],"properties":{},"merged_from":[]},"issue-issue-003":{"id":"issue-issue-003","type":"Issue","canonical_name":"Performance Regression v2.3.0","aliases":["issue-003"],"properties":{},"merged_from":[]},"component-auditlog":{"id":"component-auditlog","type":"Component","canonical_name":"AuditLog","aliases":[],"properties":{},"merged_from":[]},"version-2_3_0":{"id":"version-2_3_0","type":"Version","canonical_name":"2.3.0","aliases":["v2.3.0"],"properties":{},"merged_from":[]},"version-2_2_1":{"id":"version-2_2_1","type":"Version","canonical_name":"2.2.1","aliases":["v2.2.1"],"properties":{},"merged_from":[]},"component-ringbuffer":{"id":"component-ringbuffer","type":"Component","canonical_name":"RingBuffer","aliases":[],"properties":{},"merged_from":[]},"person-sofia_lombardi":{"id":"person-sofia_lombardi","type":"Person","canonical_name":"Sofia Lombardi","aliases":["sofia_lombardi","@sofia_lombardi","Lombardi"],"properties":{},"merged_from":[]},"issue-issue-004":{"id":"issue-issue-004","type":"Issue","canonical_name":"Conflict Resolution Docs","aliases":["issue-004"],"properties":{},"merged_from":[]},"component-conflictresolver":{"id":"component-conflictresolver","type":"Component","canonical_name":"ConflictResolver","aliases":["conflict resolver","ConflictResolver.java","ConflictResolver interface"],"properties":{},"merged_from":[]},"component-readme":{"id":"component-readme","type":"Component","canonical_name":"README","aliases":[],"properties":{},"merged_from":[]},"person-kwame_asante":{"id":"person-kwame_asante","type":"Person","canonical_name":"Kwame Asante","aliases":["kwame_asante","@kwame_asante","Asante"],"properties":{},"merged_from":[]},"issue-issue-005":{"id":"issue-issue-005","type":"Issue","canonical_name":"Prometheus Metrics Endpoint","aliases":["issue-005"],"properties":{},"merged_from":[]},"org-techflow_inc":{"id":"org-techflow_inc","type":"Organization","canonical_name":"TechFlow Inc","aliases":["TechFlow","techflow","TechFlow Inc."],"properties":{},"merged_from":[]},"technology-opentelemetry":{"id":"technology-opentelemetry","type":"Technology","canonical_name":"OpenTelemetry","aliases":["opentelemetry","otel","OTel","OTLP"],"properties":{},"merged_from":[]},"technology-prometheus":{"id":"technology-prometheus","type":"Technology","canonical_name":"Prometheus","aliases":["prometheus","prometheus-client"],"properties":{},"merged_from":[]},"version-2_5_0":{"id":"version-2_5_0","type":"Version","canonical_name":"2.5.0","aliases":["v2.5.0"],"properties":{},"merged_from":[]},"person-nina_okafor":{"id":"person-nina_okafor","type":"Person","canonical_name":"Nina Okafor","aliases":["nina_okafor","@nina_okafor","Okafor"],"properties":{},"merged_from":[]},"issue-issue-006":{"id":"issue-issue-006","type":"Issue","canonical_name":"Windows File Handle Leak","aliases":["issue-006"],"properties":{},"merged_from":[]},"technology-sqlite":{"id":"technology-sqlite","type":"Technology","canonical_name":"SQLite","aliases":["sqlite","SQLite backend","SQLite 3.40"],"properties":{},"merged_from":[]},"version-2_3_2":{"id":"version-2_3_2","type":"Version","canonical_name":"2.3.2","aliases":["v2.3.2"],"properties":{},"merged_from":[]},"issue-issue-007":{"id":"issue-issue-007","type":"Issue","canonical_name":"MessagePack Serialization Decision","aliases":["issue-007"],"properties":{},"merged_from":[]},"technology-messagepack":{"id":"technology-messagepack","type":"Technology","canonical_name":"MessagePack","aliases":["messagepack","msgpack","message pack"],"properties":{},"merged_from":[]},"version-3_0":{"id":"version-3_0","type":"Version","canonical_name":"3.0","aliases":["v3.0"],"properties":{},"merged_from":[]},"issue-issue-008":{"id":"issue-issue-008","type":"Issue","canonical_name":"Plugin System Design","aliases":["issue-008"],"properties":{},"merged_from":[]},"component-pluginregistry":{"id":"component-pluginregistry","type":"Component","canonical_name":"PluginRegistry","aliases":[],"properties":{},"merged_from":[]}},"claims":{"bda5c432a297acfe":{"id":"bda5c432a297acfe","claim_type":"authored","subject_id":"person-alex_torres","object_id":"issue-issue-001","evidence":[{"source_id":"issue-001","source_type":"Issue","excerpt":"Issue authored by alex_torres","timestamp":"2024-01-08T09:14:22Z","author":"alex_torres","confidence":0.9}],"temporal":{"valid_from":"2024-01-08T09:14:22Z","valid_until":null,"is_current":true},"conflicts_with":[],"superseded_by":null},"738aa74c61dab2c1":{"id":"738aa74c61dab2c1","claim_type":"assigned_to","subject_id":"issue-issue-001","object_id":"person-maya_chen","evidence":[{"source_id":"issue-001","source_type":"Issue","excerpt":"Assigning this to @maya_chen since she owns the concurrency module.","timestamp":"2024-01-08T09:14:22Z","author":"alex_torres","confidence":0.9}],"temporal":{"valid_from":"2024-01-08T09:14:22Z","valid_until":null,"is_current":true},"conflicts_with":[],"superseded_by":null},"cda928caaa2914de":{"id":"cda928caaa2914de","claim_type":"owns_component","subject_id":"person-maya_chen","object_id":"component-syncengine","evidence":[{"source_id":"issue-001","source_type":"Issue","excerpt":"she owns the concurrency module","timestamp":"2024-01-08T09:14:22Z","author":"alex_torres","confidence":0.9}],"temporal":{"valid_from":"2024-01-08T09:14:22Z","valid_until":null,"is_current":true},"conflicts_with":[],"superseded_by":null},"cbdeef3f6f6c5232":{"id":"cbdeef3f6f6c5232","claim_type":"affects_version","subject_id":"issue-issue-001","object_id":"version-2_1_0","evidence":[{"source_id":"issue-001","source_type":"Issue","excerpt":"Affects versions 2.1.0 through 2.3.1","timestamp":"2024-01-08T09:14:22Z","author":"alex_torres","confidence":0.9}],"temporal":{"valid_from":"2024-01-08T09:14:22Z","valid_until":null,"is_current":true},"conflicts_with":["a5f751c9a681a085"],"superseded_by":null},"a5f751c9a681a085":{"id":"a5f751c9a681a085","claim_type":"affects_version","subject_id":"issue-issue-001","object_id":"version-2_3_1","evidence":[{"source_id":"issue-001","source_type":"Issue","excerpt":"Affects versions 2.1.0 through 2.3.1","timestamp":"2024-01-08T09:14:22Z","author":"alex_torres","confidence":0.9}],"temporal":{"valid_from":"2024-01-08T09:14:22Z","valid_until":null,"is_current":true},"conflicts_with":["cbdeef3f6f6c5232"],"superseded_by":null},"19cf71c7f648cd39":{"id":"19cf71c7f648cd39","claim_type":"fixed_in_version","subject_id":"issue-issue-001","object_id":"version-2_4_0","evidence":[{"source_id":"issue-001","source_type":"Issue","excerpt":"we need a fix before the 2.4.0 release","timestamp":"2024-01-08T09:14:22Z","author":"alex_torres","confidence":0.9}],"temporal":{"valid_from":"2024-01-08T09:14:22Z","valid_until":null,"is_current":true},"conflicts_with":[],"superseded_by":null},"414103465ee8b439":{"id":"414103465ee8b439","claim_type":"proposed_decision","subject_id":"person-maya_chen","object_id":"component-readwritelock","evidence":[{"source_id":"comment-001-1","source_type":"Comment","excerpt":"I'll implement a ReadWriteLock here","timestamp":"2024-01-08T11:30:00Z","author":"maya_chen","confidence":0.9}],"temporal":{"valid_from":"2024-01-08T11:30:00Z","valid_until":null,"is_current":false},"conflicts_with":[],"superseded_by":"c20bc5a53c500081"},"6eb6a36f43388267":{"id":"6eb6a36f43388267","claim_type":"proposed_decision","subject_id":"person-priya_nair","object_id":"component-casapproach","evidence":[{"source_id":"comment-001-2","source_type":"Comment","excerpt":"consider using optimistic concurrency with CAS operations","timestamp":"2024-01-09T08:00:00Z","author":"priya_nair","confidence":0.9}],"temporal":{"valid_from":"2024-01-09T08:00:00Z","valid_until":null,"is_current":true},"conflicts_with":["234d84985c60042e","e7e661f4d0404272"],"superseded_by":null},"c20bc5a53c500081":{"id":"c20bc5a53c500081","claim_type":"approved_decision","subject_id":"person-maya_chen","object_id":"component-casapproach","evidence":[{"source_id":"comment-001-3","source_type":"Comment","excerpt":"I'm going with CAS + fallback to mutex","timestamp":"2024-01-10T14:20:00Z","author":"maya_chen","confidence":0.9}],"temporal":{"valid_from":"2024-01-10T14:20:00Z","valid_until":null,"is_current":true},"conflicts_with":[],"superseded_by":null},"c420905bd6d321bd":{"id":"c420905bd6d321bd","claim_type":"implemented_fix","subject_id":"person-maya_chen","object_id":"issue-issue-001","evidence":[{"source_id":"comment-001-3","source_type":"Comment","excerpt":"PR #47 is up for review","timestamp":"2024-01-10T14:20:00Z","author":"maya_chen","confidence":0.9}],"temporal":{"valid_from":"2024-01-10T14:20:00Z","valid_until":null,"is_current":true},"conflicts_with":["c4f433c376116909"],"superseded_by":null},"63b3485ef1636c23":{"id":"63b3485ef1636c23","claim_type":"authored","subject_id":"person-lena_hoffman","object_id":"issue-issue-002","evidence":[{"source_id":"issue-002","source_type":"Issue","excerpt":"Issue authored by lena_hoffman","timestamp":"2024-01-12T16:45:00Z","author":"lena_hoffman","confidence":0.9}],"temporal":{"valid_from":"2024-01-12T16:45:00Z","valid_until":null,"is_current":true},"conflicts_with":[],"superseded_by":null},"0348fab6e1deb1ce":{"id":"0348fab6e1deb1ce","claim_type":"works_at","subject_id":"person-lena_hoffman","object_id":"org-acme_corp","evidence":[{"source_id":"issue-002","source_type":"Issue","excerpt":"our team at Acme Corp","timestamp":"2024-01-12T16:45:00Z","author":"lena_hoffman","confidence":0.9}],"temporal":{"valid_from":"2024-01-12T16:45:00Z","valid_until":null,"is_current":true},"conflicts_with":[],"superseded_by":null},"cdf78bb6e8b81633":{"id":"cdf78bb6e8b81633","claim_type":"proposed_decision","subject_id":"person-lena_hoffman","object_id":"technology-redis","evidence":[{"source_id":"issue-002","source_type":"Issue","excerpt":"Proposing we add a RedisBackend class implementing the StorageProvider interface","timestamp":"2024-01-12T16:45:00Z","author":"lena_hoffman","confidence":0.9}],"temporal":{"valid_from":"2024-01-12T16:45:00Z","valid_until":null,"is_current":true},"conflicts_with":[],"superseded_by":null},"b84e3d3513d06096":{"id":"b84e3d3513d06096","claim_type":"implemented_fix","subject_id":"person-lena_hoffman","object_id":"issue-issue-002","evidence":[{"source_id":"comment-002-3","source_type":"Comment","excerpt":"I've opened PR #52 with an initial implementation","timestamp":"2024-01-20T15:30:00Z","author":"lena_hoffman","confidence":0.9}],"temporal":{"valid_from":"2024-01-20T15:30:00Z","valid_until":null,"is_current":true},"conflicts_with":[],"superseded_by":null},"84cc50ae39f08e6d":{"id":"84cc50ae39f08e6d","claim_type":"authored","subject_id":"person-raj_patel","object_id":"issue-issue-003","evidence":[{"source_id":"issue-003","source_type":"Issue","excerpt":"Issue authored by raj_patel","timestamp":"2024-01-15T13:20:00Z","author":"raj_patel","confidence":0.9}],"temporal":{"valid_from":"2024-01-15T13:20:00Z","valid_until":null,"is_current":true},"conflicts_with":[],"superseded_by":null},"45de2d987689b5ac":{"id":"45de2d987689b5ac","claim_type":"affects_version","subject_id":"issue-issue-003","object_id":"version-2_3_0","evidence":[{"source_id":"issue-003","source_type":"Issue","excerpt":"After upgrading from 2.2.1 to 2.3.0, our sync throughput dropped","timestamp":"2024-01-15T13:20:00Z","author":"raj_patel","confidence":0.9}],"temporal":{"valid_from":"2024-01-15T13:20:00Z","valid_until":null,"is_current":true},"conflicts_with":[],"superseded_by":null},"73438623dd8f3342":{"id":"73438623dd8f3342","claim_type":"implemented_fix","subject_id":"person-james_wright","object_id":"issue-issue-003","evidence":[{"source_id":"comment-003-3","source_type":"Comment","excerpt":"Implemented async audit logging with a configurable ring buffer","timestamp":"2024-01-17T14:00:00Z","author":"james_wright","confidence":0.9}],"temporal":{"valid_from":"2024-01-17T14:00:00Z","valid_until":null,"is_current":true},"conflicts_with":[],"superseded_by":null},"234d84985c60042e":{"id":"234d84985c60042e","claim_type":"proposed_decision","subject_id":"person-priya_nair","object_id":"component-ringbuffer","evidence":[{"source_id":"comment-003-2","source_type":"Comment","excerpt":"consider using a ring buffer for the audit log with configurable flush intervals","timestamp":"2024-01-16T09:30:00Z","author":"priya_nair","confidence":0.9}],"temporal":{"valid_from":"2024-01-16T09:30:00Z","valid_until":null,"is_current":true},"conflicts_with":[],"superseded_by":null},"ce2b3fdb96f1dd93":{"id":"ce2b3fdb96f1dd93","claim_type":"authored","subject_id":"person-sofia_lombardi","object_id":"issue-issue-004","evidence":[{"source_id":"issue-004","source_type":"Issue","excerpt":"Issue authored by sofia_lombardi","timestamp":"2024-01-18T10:00:00Z","author":"sofia_lombardi","confidence":0.9}],"temporal":{"valid_from":"2024-01-18T10:00:00Z","valid_until":null,"is_current":true},"conflicts_with":[],"superseded_by":null},"d03e9045cb01f49b":{"id":"d03e9045cb01f49b","claim_type":"owns_component","subject_id":"person-alex_torres","object_id":"component-readme","evidence":[{"source_id":"comment-004-1","source_type":"Comment","excerpt":"I wrote that section","timestamp":"2024-01-18T14:30:00Z","author":"alex_torres","confidence":0.9}],"temporal":{"valid_from":"2024-01-18T14:30:00Z","valid_until":null,"is_current":true},"conflicts_with":[],"superseded_by":null},"bd74b2a55157951d":{"id":"bd74b2a55157951d","claim_type":"implemented_fix","subject_id":"person-sofia_lombardi","object_id":"issue-issue-004","evidence":[{"source_id":"comment-004-3","source_type":"Comment","excerpt":"PR #50 updates the docs with accurate conflict resolution description","timestamp":"2024-01-22T11:00:00Z","author":"sofia_lombardi","confidence":0.9}],"temporal":{"valid_from":"2024-01-22T11:00:00Z","valid_until":null,"is_current":true},"conflicts_with":[],"superseded_by":null},"4abcde684600cad9":{"id":"4abcde684600cad9","claim_type":"authored","subject_id":"person-kwame_asante","object_id":"issue-issue-005","evidence":[{"source_id":"issue-005","source_type":"Issue","excerpt":"Issue authored by kwame_asante","timestamp":"2024-01-20T11:00:00Z","author":"kwame_asante","confidence":0.9}],"temporal":{"valid_from":"2024-01-20T11:00:00Z","valid_until":null,"is_current":true},"conflicts_with":[],"superseded_by":null},"e6983bad09032d31":{"id":"e6983bad09032d31","claim_type":"works_at","subject_id":"person-kwame_asante","object_id":"org-techflow_inc","evidence":[{"source_id":"issue-005","source_type":"Issue","excerpt":"our team at TechFlow Inc.","timestamp":"2024-01-20T11:00:00Z","author":"kwame_asante","confidence":0.9},{"source_id":"issue-008","source_type":"Issue","excerpt":"We'd use this at TechFlow to build a custom DynamoDB backend","timestamp":"2024-02-01T09:00:00Z","author":"lena_hoffman","confidence":0.9}],"temporal":{"valid_from":"2024-01-20T11:00:00Z","valid_until":null,"is_current":true},"conflicts_with":[],"superseded_by":null},"f4a644faaee3dcb6":{"id":"f4a644faaee3dcb6","claim_type":"proposed_decision","subject_id":"person-kwame_asante","object_id":"technology-prometheus","evidence":[{"source_id":"issue-005","source_type":"Issue","excerpt":"We need a /metrics endpoint compatible with Prometheus","timestamp":"2024-01-20T11:00:00Z","author":"kwame_asante","confidence":0.9}],"temporal":{"valid_from":"2024-01-20T11:00:00Z","valid_until":null,"is_current":true},"conflicts_with":[],"superseded_by":null},"e7e661f4d0404272":{"id":"e7e661f4d0404272","claim_type":"proposed_decision","subject_id":"person-priya_nair","object_id":"technology-opentelemetry","evidence":[{"source_id":"comment-005-1","source_type":"Comment","excerpt":"we were planning to add OpenTelemetry support","timestamp":"2024-01-21T09:00:00Z","author":"priya_nair","confidence":0.9}],"temporal":{"valid_from":"2024-01-21T09:00:00Z","valid_until":null,"is_current":true},"conflicts_with":[],"superseded_by":null},"f0fdc9774b82a4ec":{"id":"f0fdc9774b82a4ec","claim_type":"fixed_in_version","subject_id":"issue-issue-005","object_id":"version-2_5_0","evidence":[{"source_id":"comment-005-3","source_type":"Comment","excerpt":"Target: v2.5.0","timestamp":"2024-01-22T14:00:00Z","author":"priya_nair","confidence":0.9}],"temporal":{"valid_from":"2024-01-22T14:00:00Z","valid_until":null,"is_current":true},"conflicts_with":[],"superseded_by":null},"b6c25fb6bca7b457":{"id":"b6c25fb6bca7b457","claim_type":"authored","subject_id":"person-nina_okafor","object_id":"issue-issue-006","evidence":[{"source_id":"issue-006","source_type":"Issue","excerpt":"Issue authored by nina_okafor","timestamp":"2024-01-25T08:30:00Z","author":"nina_okafor","confidence":0.9}],"temporal":{"valid_from":"2024-01-25T08:30:00Z","valid_until":null,"is_current":true},"conflicts_with":[],"superseded_by":null},"f750e49993a9f7d8":{"id":"f750e49993a9f7d8","claim_type":"affects_version","subject_id":"issue-issue-006","object_id":"version-2_3_1","evidence":[{"source_id":"issue-006","source_type":"Issue","excerpt":"DataSync 2.3.1 with Python 3.11 and SQLite 3.40","timestamp":"2024-01-25T08:30:00Z","author":"nina_okafor","confidence":0.9}],"temporal":{"valid_from":"2024-01-25T08:30:00Z","valid_until":null,"is_current":true},"conflicts_with":[],"superseded_by":null},"c4f433c376116909":{"id":"c4f433c376116909","claim_type":"implemented_fix","subject_id":"person-maya_chen","object_id":"issue-issue-006","evidence":[{"source_id":"comment-006-1","source_type":"Comment","excerpt":"Fix: explicitly close all connections in shutdown sequence","timestamp":"2024-01-25T11:00:00Z","author":"maya_chen","confidence":0.9}],"temporal":{"valid_from":"2024-01-25T11:00:00Z","valid_until":null,"is_current":true},"conflicts_with":[],"superseded_by":null},"846841f9efb809f8":{"id":"846841f9efb809f8","claim_type":"fixed_in_version","subject_id":"issue-issue-006","object_id":"version-2_3_2","evidence":[{"source_id":"comment-006-3","source_type":"Comment","excerpt":"this fix will be in 2.3.2 which we're releasing this week","timestamp":"2024-01-26T14:30:00Z","author":"james_wright","confidence":0.9}],"temporal":{"valid_from":"2024-01-26T14:30:00Z","valid_until":null,"is_current":true},"conflicts_with":[],"superseded_by":null},"9e35af7476d0a0dc":{"id":"9e35af7476d0a0dc","claim_type":"authored","subject_id":"person-james_wright","object_id":"issue-issue-007","evidence":[{"source_id":"issue-007","source_type":"Issue","excerpt":"Issue authored by james_wright","timestamp":"2024-01-28T10:00:00Z","author":"james_wright","confidence":0.9}],"temporal":{"valid_from":"2024-01-28T10:00:00Z","valid_until":null,"is_current":true},"conflicts_with":[],"superseded_by":null},"437499bcd406dd52":{"id":"437499bcd406dd52","claim_type":"proposed_decision","subject_id":"person-james_wright","object_id":"technology-messagepack","evidence":[{"source_id":"issue-007","source_type":"Issue","excerpt":"Proposal to change the default serialization format from JSON to MessagePack","timestamp":"2024-01-28T10:00:00Z","author":"james_wright","confidence":0.9}],"temporal":{"valid_from":"2024-01-28T10:00:00Z","valid_until":null,"is_current":true},"conflicts_with":[],"superseded_by":null},"42edb45ae336ba38":{"id":"42edb45ae336ba38","claim_type":"approved_decision","subject_id":"person-james_wright","object_id":"technology-messagepack","evidence":[{"source_id":"comment-007-4","source_type":"Comment","excerpt":"Decision finalized: MessagePack will be the default serializer in v3.0","timestamp":"2024-01-30T10:00:00Z","author":"james_wright","confidence":0.9}],"temporal":{"valid_from":"2024-01-30T10:00:00Z","valid_until":null,"is_current":true},"conflicts_with":[],"superseded_by":null},"0134a599ee5e7a1d":{"id":"0134a599ee5e7a1d","claim_type":"fixed_in_version","subject_id":"issue-issue-007","object_id":"version-3_0","evidence":[{"source_id":"comment-007-4","source_type":"Comment","excerpt":"MessagePack will be the default serializer in v3.0","timestamp":"2024-01-30T10:00:00Z","author":"james_wright","confidence":0.9}],"temporal":{"valid_from":"2024-01-30T10:00:00Z","valid_until":null,"is_current":true},"conflicts_with":[],"superseded_by":null},"9904c9620c81b518":{"id":"9904c9620c81b518","claim_type":"authored","subject_id":"person-lena_hoffman","object_id":"issue-issue-008","evidence":[{"source_id":"issue-008","source_type":"Issue","excerpt":"Issue authored by lena_hoffman","timestamp":"2024-02-01T09:00:00Z","author":"lena_hoffman","confidence":0.9}],"temporal":{"valid_from":"2024-02-01T09:00:00Z","valid_until":null,"is_current":true},"conflicts_with":[],"superseded_by":null},"f2b187fca8bce10b":{"id":"f2b187fca8bce10b","claim_type":"proposed_decision","subject_id":"person-lena_hoffman","object_id":"component-pluginregistry","evidence":[{"source_id":"issue-008","source_type":"Issue","excerpt":"a datasync-plugin-* naming convention and a PluginRegistry class","timestamp":"2024-02-01T09:00:00Z","author":"lena_hoffman","confidence":0.9}],"temporal":{"valid_from":"2024-02-01T09:00:00Z","valid_until":null,"is_current":true},"conflicts_with":[],"superseded_by":null}},"artifacts":{"issue-001":{"id":"issue-001","type":"Issue","title":"Race condition in SyncEngine when multiple writers access same key","created_at":"2024-01-08T09:14:22Z"},"issue-002":{"id":"issue-002","type":"Issue","title":"Add support for Redis as a backend storage provider","created_at":"2024-01-12T16:45:00Z"},"issue-003":{"id":"issue-003","type":"Issue","title":"Performance regression in v2.3.0: sync throughput dropped 40%","created_at":"2024-01-15T13:20:00Z"},"issue-004":{"id":"issue-004","type":"Issue","title":"Document the conflict resolution policy for concurrent edits","created_at":"2024-01-18T10:00:00Z"},"issue-005":{"id":"issue-005","type":"Issue","title":"Add Prometheus metrics endpoint for operational visibility","created_at":"2024-01-20T11:00:00Z"},"issue-006":{"id":"issue-006","type":"Issue","title":"SyncEngine.close() leaks file handles on Windows","created_at":"2024-01-25T08:30:00Z"},"issue-007":{"id":"issue-007","type":"Issue","title":"Decision: Switch default serialization from JSON to MessagePack","created_at":"2024-01-28T10:00:00Z"},"issue-008":{"id":"issue-008","type":"Issue","title":"Plugin system design for custom storage backends","created_at":"2024-02-01T09:00:00Z"}}};

// ─── Config ──────────────────────────────────────────────────────────────────
const TYPE_CONFIG = {
  Person:       { color: "#f59e0b", glow: "#f59e0b44", r: 22, label: "👤" },
  Issue:        { color: "#22d3ee", glow: "#22d3ee44", r: 20, label: "🔴" },
  Component:    { color: "#34d399", glow: "#34d39944", r: 18, label: "⚙" },
  Version:      { color: "#a78bfa", glow: "#a78bfa44", r: 15, label: "🏷" },
  Technology:   { color: "#fb923c", glow: "#fb923c44", r: 17, label: "🔧" },
  Organization: { color: "#f472b6", glow: "#f472b644", r: 19, label: "🏢" },
};

const CLAIM_COLORS = {
  authored:          "#64748b",
  assigned_to:       "#22d3ee",
  owns_component:    "#34d399",
  affects_version:   "#ef4444",
  fixed_in_version:  "#10b981",
  proposed_decision: "#f59e0b",
  approved_decision: "#a78bfa",
  implemented_fix:   "#06b6d4",
  works_at:          "#f472b6",
  uses_technology:   "#fb923c",
  related_to:        "#94a3b8",
};

const EXAMPLE_QUERIES = [
  "Who owns the SyncEngine component?",
  "What bugs affect version 2.3.1?",
  "What decision was made about serialization format?",
  "Who works at TechFlow Inc?",
  "Which issues did Maya Chen fix?",
  "What is the status of Redis backend support?",
];

// ─── Layout Engine ────────────────────────────────────────────────────────────
function computeLayout(entities, claims) {
  const W = 900, H = 680;
  const groups = { Person: [], Issue: [], Component: [], Version: [], Technology: [], Organization: [] };
  Object.values(entities).forEach(e => groups[e.type]?.push(e.id));

  const positions = {};
  const typeOrder = ["Person", "Issue", "Component", "Version", "Technology", "Organization"];
  
  // Radial layout by type
  const typeAngles = { Person: 0, Issue: 72, Component: 144, Version: 216, Technology: 288, Organization: 340 };
  const typeRadius = { Person: 240, Issue: 170, Component: 250, Version: 290, Technology: 220, Organization: 200 };

  typeOrder.forEach(type => {
    const ids = groups[type];
    const baseAngle = (typeAngles[type] * Math.PI) / 180;
    const r = typeRadius[type];
    ids.forEach((id, i) => {
      const spread = ids.length > 1 ? (i - (ids.length - 1) / 2) * (60 / Math.max(ids.length, 1)) : 0;
      const angle = baseAngle + (spread * Math.PI) / 180;
      positions[id] = {
        x: W / 2 + r * Math.cos(angle) + (Math.random() - 0.5) * 20,
        y: H / 2 + r * Math.sin(angle) + (Math.random() - 0.5) * 20,
        vx: 0, vy: 0
      };
    });
  });

  // Simple force simulation
  const entityList = Object.keys(positions);
  for (let iter = 0; iter < 80; iter++) {
    // Repulsion
    for (let i = 0; i < entityList.length; i++) {
      for (let j = i + 1; j < entityList.length; j++) {
        const a = positions[entityList[i]], b = positions[entityList[j]];
        const dx = b.x - a.x, dy = b.y - a.y;
        const dist = Math.max(Math.sqrt(dx * dx + dy * dy), 1);
        const force = 2200 / (dist * dist);
        const fx = (dx / dist) * force, fy = (dy / dist) * force;
        a.vx -= fx; a.vy -= fy; b.vx += fx; b.vy += fy;
      }
    }
    // Attraction along edges
    Object.values(claims).forEach(c => {
      const a = positions[c.subject_id], b = positions[c.object_id];
      if (!a || !b) return;
      const dx = b.x - a.x, dy = b.y - a.y;
      const dist = Math.max(Math.sqrt(dx * dx + dy * dy), 1);
      const target = 160;
      const force = (dist - target) * 0.03;
      const fx = (dx / dist) * force, fy = (dy / dist) * force;
      a.vx += fx; a.vy += fy; b.vx -= fx; b.vy -= fy;
    });
    // Apply + dampen + clamp
    entityList.forEach(id => {
      const p = positions[id];
      p.x = Math.max(40, Math.min(W - 40, p.x + p.vx));
      p.y = Math.max(40, Math.min(H - 40, p.y + p.vy));
      p.vx *= 0.7; p.vy *= 0.7;
    });
  }
  return positions;
}

// ─── Claude API ───────────────────────────────────────────────────────────────
async function queryWithClaude(userQuery, graphData) {
  const entitySummary = Object.values(graphData.entities).map(e =>
    `${e.type}: ${e.canonical_name} (${e.id})`
  ).join("\n");

  const claimSummary = Object.values(graphData.claims).map(c => {
    const subj = graphData.entities[c.subject_id]?.canonical_name || c.subject_id;
    const obj = graphData.entities[c.object_id]?.canonical_name || c.object_id;
    const ev = c.evidence[0];
    return `[${c.claim_type}] ${subj} → ${obj} | Evidence: "${ev?.excerpt}" (${ev?.source_id}, ${ev?.timestamp?.slice(0,10)})${c.temporal.is_current ? "" : " [SUPERSEDED]"}`;
  }).join("\n");

  const systemPrompt = `You are a knowledge graph query assistant for the DataSync open-source project. 
You have access to a structured memory graph extracted from GitHub issues.
Answer questions with evidence-backed answers. Always cite specific source IDs and quotes.
Be concise. Format key facts as bullet points. Start with a direct answer, then provide evidence.`;

  const userMessage = `KNOWLEDGE GRAPH:

ENTITIES (${Object.keys(graphData.entities).length} total):
${entitySummary}

CLAIMS WITH EVIDENCE (${Object.keys(graphData.claims).length} total):
${claimSummary}

USER QUERY: ${userQuery}

Answer the query using only the information in the knowledge graph above. Cite source IDs for every claim.`;

  const response = await fetch("https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      model: "claude-sonnet-4-20250514",
      max_tokens: 1000,
      system: systemPrompt,
      messages: [{ role: "user", content: userMessage }]
    })
  });

  const data = await response.json();
  return data.content?.map(b => b.text || "").join("") || "No response";
}

// ─── Main App ─────────────────────────────────────────────────────────────────
export default function App() {
  const [view, setView] = useState("graph");
  const [selected, setSelected] = useState(null);
  const [hoveredEdge, setHoveredEdge] = useState(null);
  const [positions, setPositions] = useState({});
  const [filterTypes, setFilterTypes] = useState(new Set(Object.keys(TYPE_CONFIG)));
  const [filterClaims, setFilterClaims] = useState(new Set(Object.keys(CLAIM_COLORS)));
  const [showSuperseded, setShowSuperseded] = useState(false);
  const [query, setQuery] = useState("");
  const [queryResult, setQueryResult] = useState("");
  const [querying, setQuerying] = useState(false);
  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const [dragStart, setDragStart] = useState(null);
  const [highlightedNodes, setHighlightedNodes] = useState(null);
  const svgRef = useRef(null);

  useEffect(() => {
    const pos = computeLayout(GRAPH_DATA.entities, GRAPH_DATA.claims);
    setPositions(pos);
  }, []);

  const visibleEntities = useMemo(() =>
    Object.values(GRAPH_DATA.entities).filter(e => filterTypes.has(e.type)),
    [filterTypes]
  );

  const visibleEntityIds = useMemo(() => new Set(visibleEntities.map(e => e.id)), [visibleEntities]);

  const visibleClaims = useMemo(() =>
    Object.values(GRAPH_DATA.claims).filter(c =>
      filterClaims.has(c.claim_type) &&
      visibleEntityIds.has(c.subject_id) &&
      visibleEntityIds.has(c.object_id) &&
      (showSuperseded || !c.superseded_by)
    ),
    [filterClaims, visibleEntityIds, showSuperseded]
  );

  const selectedEntity = selected?.type === "entity" ? GRAPH_DATA.entities[selected.id] : null;
  const selectedClaim = selected?.type === "claim" ? GRAPH_DATA.claims[selected.id] : null;

  const entityClaims = useMemo(() => {
    if (!selectedEntity) return [];
    return Object.values(GRAPH_DATA.claims).filter(c =>
      c.subject_id === selectedEntity.id || c.object_id === selectedEntity.id
    );
  }, [selectedEntity]);

  const handleNodeClick = useCallback((entityId) => {
    if (selected?.id === entityId && selected?.type === "entity") {
      setSelected(null);
      setHighlightedNodes(null);
    } else {
      setSelected({ type: "entity", id: entityId });
      // Highlight connected nodes
      const connected = new Set([entityId]);
      Object.values(GRAPH_DATA.claims).forEach(c => {
        if (c.subject_id === entityId) connected.add(c.object_id);
        if (c.object_id === entityId) connected.add(c.subject_id);
      });
      setHighlightedNodes(connected);
    }
  }, [selected]);

  const handleQuerySubmit = async (q) => {
    const queryText = q || query;
    if (!queryText.trim()) return;
    setQuerying(true);
    setQueryResult("");
    try {
      const result = await queryWithClaude(queryText, GRAPH_DATA);
      setQueryResult(result);
    } catch (e) {
      setQueryResult("Error: " + e.message);
    }
    setQuerying(false);
  };

  // Pan handlers
  const handleMouseDown = (e) => {
    if (e.target.closest(".node")) return;
    setIsDragging(true);
    setDragStart({ x: e.clientX - pan.x, y: e.clientY - pan.y });
  };
  const handleMouseMove = (e) => {
    if (!isDragging || !dragStart) return;
    setPan({ x: e.clientX - dragStart.x, y: e.clientY - dragStart.y });
  };
  const handleMouseUp = () => { setIsDragging(false); setDragStart(null); };
  const handleWheel = (e) => {
    e.preventDefault();
    setZoom(z => Math.max(0.4, Math.min(2.5, z - e.deltaY * 0.001)));
  };

  const stats = {
    entities: Object.keys(GRAPH_DATA.entities).length,
    claims: Object.keys(GRAPH_DATA.claims).length,
    artifacts: Object.keys(GRAPH_DATA.artifacts).length,
    conflicts: Object.values(GRAPH_DATA.claims).filter(c => c.conflicts_with.length > 0).length,
    superseded: Object.values(GRAPH_DATA.claims).filter(c => c.superseded_by).length,
  };

  return (
    <div style={{ background: "#070b10", minHeight: "100vh", color: "#e2e8f0", fontFamily: "'Courier New', monospace", display: "flex", flexDirection: "column" }}>
      {/* Header */}
      <div style={{ borderBottom: "1px solid #1e293b", padding: "12px 20px", display: "flex", alignItems: "center", gap: 20, background: "#0a0f18" }}>
        <div>
          <div style={{ fontSize: 11, letterSpacing: 4, color: "#475569", textTransform: "uppercase" }}>DataSync · Knowledge Graph</div>
          <div style={{ fontSize: 18, fontWeight: 700, color: "#f1f5f9", letterSpacing: 1 }}>SIGNAL INTELLIGENCE</div>
        </div>
        <div style={{ marginLeft: 20, display: "flex", gap: 16 }}>
          {[
            { label: "ENTITIES", val: stats.entities, color: "#f59e0b" },
            { label: "CLAIMS", val: stats.claims, color: "#22d3ee" },
            { label: "ARTIFACTS", val: stats.artifacts, color: "#34d399" },
            { label: "CONFLICTS", val: stats.conflicts, color: "#ef4444" },
            { label: "SUPERSEDED", val: stats.superseded, color: "#a78bfa" },
          ].map(s => (
            <div key={s.label} style={{ textAlign: "center" }}>
              <div style={{ fontSize: 18, fontWeight: 700, color: s.color }}>{s.val}</div>
              <div style={{ fontSize: 9, color: "#475569", letterSpacing: 2 }}>{s.label}</div>
            </div>
          ))}
        </div>
        <div style={{ marginLeft: "auto", display: "flex", gap: 2, background: "#0f172a", borderRadius: 6, padding: 3, border: "1px solid #1e293b" }}>
          {[["graph","⬡ GRAPH"],["browse","≡ BROWSE"],["query","◎ QUERY"]].map(([v, l]) => (
            <button key={v} onClick={() => setView(v)}
              style={{ padding: "6px 14px", fontSize: 10, letterSpacing: 2, border: "none", borderRadius: 4, cursor: "pointer",
                background: view === v ? "#1e3a5f" : "transparent",
                color: view === v ? "#60a5fa" : "#475569", fontFamily: "inherit" }}>
              {l}
            </button>
          ))}
        </div>
      </div>

      <div style={{ flex: 1, display: "flex", overflow: "hidden" }}>
        {/* ── Graph View ── */}
        {view === "graph" && (
          <>
            {/* Sidebar filters */}
            <div style={{ width: 200, background: "#0a0f18", borderRight: "1px solid #1e293b", padding: 14, overflowY: "auto", flexShrink: 0 }}>
              <div style={{ fontSize: 9, letterSpacing: 3, color: "#475569", marginBottom: 10 }}>ENTITY TYPES</div>
              {Object.entries(TYPE_CONFIG).map(([type, cfg]) => (
                <label key={type} style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 6, cursor: "pointer" }}>
                  <input type="checkbox" checked={filterTypes.has(type)}
                    onChange={() => setFilterTypes(s => { const n = new Set(s); n.has(type) ? n.delete(type) : n.add(type); return n; })} />
                  <span style={{ width: 10, height: 10, borderRadius: "50%", background: cfg.color, display: "inline-block", flexShrink: 0 }} />
                  <span style={{ fontSize: 11, color: "#94a3b8" }}>{type}</span>
                </label>
              ))}
              <div style={{ fontSize: 9, letterSpacing: 3, color: "#475569", marginTop: 16, marginBottom: 10 }}>CLAIM TYPES</div>
              {Object.entries(CLAIM_COLORS).map(([ct, col]) => (
                <label key={ct} style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 5, cursor: "pointer" }}>
                  <input type="checkbox" checked={filterClaims.has(ct)}
                    onChange={() => setFilterClaims(s => { const n = new Set(s); n.has(ct) ? n.delete(ct) : n.add(ct); return n; })} />
                  <span style={{ width: 10, height: 3, background: col, display: "inline-block", flexShrink: 0 }} />
                  <span style={{ fontSize: 10, color: "#64748b" }}>{ct.replace(/_/g, " ")}</span>
                </label>
              ))}
              <div style={{ marginTop: 14 }}>
                <label style={{ display: "flex", alignItems: "center", gap: 8, cursor: "pointer" }}>
                  <input type="checkbox" checked={showSuperseded} onChange={() => setShowSuperseded(s => !s)} />
                  <span style={{ fontSize: 10, color: "#64748b" }}>Show superseded</span>
                </label>
              </div>
              <div style={{ marginTop: 12, fontSize: 10, color: "#334155" }}>
                <div>Scroll: zoom</div>
                <div>Drag bg: pan</div>
                <div>Click node: inspect</div>
              </div>
            </div>

            {/* SVG Graph */}
            <div style={{ flex: 1, position: "relative", overflow: "hidden", cursor: isDragging ? "grabbing" : "grab" }}
              onMouseDown={handleMouseDown} onMouseMove={handleMouseMove} onMouseUp={handleMouseUp} onMouseLeave={handleMouseUp}
              onWheel={handleWheel}>
              <svg ref={svgRef} width="100%" height="100%">
                <defs>
                  {Object.entries(TYPE_CONFIG).map(([type, cfg]) => (
                    <filter key={type} id={`glow-${type}`}>
                      <feGaussianBlur stdDeviation="4" result="coloredBlur" />
                      <feMerge><feMergeNode in="coloredBlur" /><feMergeNode in="SourceGraphic" /></feMerge>
                    </filter>
                  ))}
                  <marker id="arrow" markerWidth="6" markerHeight="6" refX="5" refY="3" orient="auto">
                    <path d="M 0 0 L 6 3 L 0 6 z" fill="#334155" />
                  </marker>
                </defs>
                <g transform={`translate(${pan.x},${pan.y}) scale(${zoom})`}>
                  {/* Edges */}
                  {visibleClaims.map(claim => {
                    const sp = positions[claim.subject_id], ep = positions[claim.object_id];
                    if (!sp || !ep) return null;
                    const isHighlighted = hoveredEdge === claim.id;
                    const isSelected = selected?.type === "claim" && selected.id === claim.id;
                    const dimmed = highlightedNodes && !highlightedNodes.has(claim.subject_id) && !highlightedNodes.has(claim.object_id);
                    const color = CLAIM_COLORS[claim.claim_type] || "#334155";
                    const mx = (sp.x + ep.x) / 2, my = (sp.y + ep.y) / 2;
                    const angle = Math.atan2(ep.y - sp.y, ep.x - sp.x);
                    const len = Math.sqrt((ep.x - sp.x) ** 2 + (ep.y - sp.y) ** 2);
                    const ex = ep.x - Math.cos(angle) * (TYPE_CONFIG[GRAPH_DATA.entities[claim.object_id]?.type]?.r || 18);
                    const ey = ep.y - Math.sin(angle) * (TYPE_CONFIG[GRAPH_DATA.entities[claim.object_id]?.type]?.r || 18);
                    return (
                      <g key={claim.id} onClick={(e) => { e.stopPropagation(); setSelected({ type: "claim", id: claim.id }); }}
                        style={{ cursor: "pointer" }}>
                        <line x1={sp.x} y1={sp.y} x2={ex} y2={ey}
                          stroke={color} strokeWidth={isHighlighted || isSelected ? 2.5 : 1}
                          strokeOpacity={dimmed ? 0.08 : (isHighlighted || isSelected ? 0.95 : 0.35)}
                          strokeDasharray={claim.superseded_by ? "4,4" : "none"}
                          markerEnd="url(#arrow)"
                          onMouseEnter={() => setHoveredEdge(claim.id)}
                          onMouseLeave={() => setHoveredEdge(null)} />
                        {(isHighlighted || isSelected) && len > 60 && (
                          <text x={mx} y={my - 6} textAnchor="middle" fontSize={9} fill={color} style={{ pointerEvents: "none" }}>
                            {claim.claim_type.replace(/_/g, " ")}
                          </text>
                        )}
                      </g>
                    );
                  })}
                  {/* Nodes */}
                  {visibleEntities.map(entity => {
                    const pos = positions[entity.id];
                    if (!pos) return null;
                    const cfg = TYPE_CONFIG[entity.type];
                    const isSelected = selected?.id === entity.id && selected?.type === "entity";
                    const dimmed = highlightedNodes && !highlightedNodes.has(entity.id);
                    const name = entity.canonical_name;
                    const shortName = name.length > 14 ? name.slice(0, 13) + "…" : name;
                    return (
                      <g key={entity.id} className="node" transform={`translate(${pos.x},${pos.y})`}
                        onClick={(e) => { e.stopPropagation(); handleNodeClick(entity.id); }}
                        style={{ cursor: "pointer" }}>
                        {isSelected && <circle r={cfg.r + 8} fill="none" stroke={cfg.color} strokeWidth={1.5} strokeDasharray="3,3" opacity={0.7} />}
                        <circle r={cfg.r} fill="#0f172a" stroke={cfg.color}
                          strokeWidth={isSelected ? 2.5 : 1.5}
                          opacity={dimmed ? 0.2 : 1}
                          filter={isSelected ? `url(#glow-${entity.type})` : undefined} />
                        <text y={4} textAnchor="middle" fontSize={cfg.r > 18 ? 12 : 10}
                          fill={cfg.color} opacity={dimmed ? 0.2 : 1} style={{ pointerEvents: "none" }}>
                          {cfg.label}
                        </text>
                        <text y={cfg.r + 14} textAnchor="middle" fontSize={9.5}
                          fill={isSelected ? cfg.color : "#94a3b8"}
                          opacity={dimmed ? 0.2 : 1} style={{ pointerEvents: "none" }}>
                          {shortName}
                        </text>
                      </g>
                    );
                  })}
                </g>
              </svg>
              {/* Zoom controls */}
              <div style={{ position: "absolute", bottom: 16, right: 16, display: "flex", flexDirection: "column", gap: 4 }}>
                {[["+", 0.15], ["−", -0.15], ["⊙", null]].map(([lbl, delta]) => (
                  <button key={lbl} onClick={() => delta ? setZoom(z => Math.max(0.4, Math.min(2.5, z + delta))) : (setZoom(1), setPan({ x: 0, y: 0 }))}
                    style={{ width: 32, height: 32, background: "#0f172a", border: "1px solid #1e293b", color: "#94a3b8", fontSize: 16, cursor: "pointer", borderRadius: 4, fontFamily: "inherit" }}>
                    {lbl}
                  </button>
                ))}
              </div>
            </div>

            {/* Detail Panel */}
            {(selectedEntity || selectedClaim) && (
              <div style={{ width: 300, background: "#0a0f18", borderLeft: "1px solid #1e293b", padding: 16, overflowY: "auto", flexShrink: 0 }}>
                <button onClick={() => { setSelected(null); setHighlightedNodes(null); }}
                  style={{ float: "right", background: "none", border: "none", color: "#475569", cursor: "pointer", fontSize: 16 }}>✕</button>
                {selectedEntity && (
                  <>
                    <div style={{ fontSize: 9, letterSpacing: 3, color: TYPE_CONFIG[selectedEntity.type]?.color, marginBottom: 4 }}>{selectedEntity.type.toUpperCase()}</div>
                    <div style={{ fontSize: 16, fontWeight: 700, color: "#f1f5f9", marginBottom: 12 }}>{selectedEntity.canonical_name}</div>
                    {selectedEntity.aliases.length > 0 && (
                      <div style={{ marginBottom: 12 }}>
                        <div style={{ fontSize: 9, color: "#475569", letterSpacing: 2, marginBottom: 6 }}>ALIASES</div>
                        <div style={{ display: "flex", flexWrap: "wrap", gap: 4 }}>
                          {[...new Set(selectedEntity.aliases)].map(a => (
                            <span key={a} style={{ background: "#0f172a", border: "1px solid #1e293b", borderRadius: 3, padding: "2px 6px", fontSize: 10, color: "#64748b" }}>{a}</span>
                          ))}
                        </div>
                      </div>
                    )}
                    <div style={{ fontSize: 9, color: "#475569", letterSpacing: 2, marginBottom: 8 }}>RELATIONSHIPS ({entityClaims.length})</div>
                    {entityClaims.map(claim => {
                      const isSub = claim.subject_id === selectedEntity.id;
                      const otherId = isSub ? claim.object_id : claim.subject_id;
                      const other = GRAPH_DATA.entities[otherId];
                      const color = CLAIM_COLORS[claim.claim_type] || "#64748b";
                      return (
                        <div key={claim.id} onClick={() => setSelected({ type: "claim", id: claim.id })}
                          style={{ background: "#0f172a", border: `1px solid #1e293b`, borderLeft: `3px solid ${color}`, borderRadius: 4, padding: "8px 10px", marginBottom: 6, cursor: "pointer" }}>
                          <div style={{ fontSize: 9, color: color, letterSpacing: 1 }}>{claim.claim_type.replace(/_/g, " ").toUpperCase()} {isSub ? "→" : "←"}</div>
                          <div style={{ fontSize: 11, color: "#94a3b8", marginTop: 2 }}>{other?.canonical_name || otherId}</div>
                          {claim.superseded_by && <div style={{ fontSize: 9, color: "#a78bfa", marginTop: 2 }}>⊘ SUPERSEDED</div>}
                          {claim.conflicts_with.length > 0 && <div style={{ fontSize: 9, color: "#ef4444", marginTop: 2 }}>⚠ CONFLICTS</div>}
                        </div>
                      );
                    })}
                  </>
                )}
                {selectedClaim && (() => {
                  const claim = GRAPH_DATA.claims[selected.id];
                  const subj = GRAPH_DATA.entities[claim.subject_id];
                  const obj = GRAPH_DATA.entities[claim.object_id];
                  const color = CLAIM_COLORS[claim.claim_type] || "#64748b";
                  return (
                    <>
                      <div style={{ fontSize: 9, letterSpacing: 3, color: color, marginBottom: 4 }}>CLAIM</div>
                      <div style={{ fontSize: 13, fontWeight: 700, color: "#f1f5f9", marginBottom: 12 }}>{claim.claim_type.replace(/_/g, " ")}</div>
                      <div style={{ display: "flex", gap: 8, alignItems: "center", marginBottom: 12 }}>
                        <span style={{ background: "#0f172a", border: "1px solid #1e293b", borderRadius: 3, padding: "3px 8px", fontSize: 11, color: TYPE_CONFIG[subj?.type]?.color }}>{subj?.canonical_name}</span>
                        <span style={{ color: color }}>→</span>
                        <span style={{ background: "#0f172a", border: "1px solid #1e293b", borderRadius: 3, padding: "3px 8px", fontSize: 11, color: TYPE_CONFIG[obj?.type]?.color }}>{obj?.canonical_name}</span>
                      </div>
                      <div style={{ fontSize: 9, color: "#475569", marginBottom: 4 }}>
                        {claim.temporal.is_current ? "✓ CURRENT" : "⊘ HISTORICAL"} · Valid from {claim.temporal.valid_from?.slice(0,10)}
                      </div>
                      {claim.superseded_by && <div style={{ fontSize: 9, color: "#a78bfa", marginBottom: 8 }}>Superseded by: {claim.superseded_by.slice(0,12)}…</div>}
                      {claim.conflicts_with.length > 0 && <div style={{ fontSize: 9, color: "#ef4444", marginBottom: 8 }}>⚠ Conflicts with {claim.conflicts_with.length} claim(s)</div>}
                      <div style={{ fontSize: 9, letterSpacing: 2, color: "#475569", marginBottom: 8, marginTop: 12 }}>EVIDENCE ({claim.evidence.length})</div>
                      {claim.evidence.map((ev, i) => (
                        <div key={i} style={{ background: "#0f172a", border: "1px solid #1e293b", borderLeft: "3px solid #22d3ee", borderRadius: 4, padding: 10, marginBottom: 8 }}>
                          <div style={{ fontSize: 9, color: "#22d3ee", marginBottom: 4 }}>{ev.source_id} · {ev.timestamp?.slice(0,10)} · {ev.author}</div>
                          <div style={{ fontSize: 11, color: "#94a3b8", lineHeight: 1.5, fontStyle: "italic" }}>"{ev.excerpt}"</div>
                          <div style={{ fontSize: 9, color: "#475569", marginTop: 4 }}>Confidence: {Math.round(ev.confidence * 100)}%</div>
                        </div>
                      ))}
                    </>
                  );
                })()}
              </div>
            )}
          </>
        )}

        {/* ── Browse View ── */}
        {view === "browse" && (
          <div style={{ flex: 1, padding: 24, overflowY: "auto" }}>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 24 }}>
              {/* Entities by type */}
              {Object.entries(TYPE_CONFIG).map(([type, cfg]) => {
                const typeEntities = Object.values(GRAPH_DATA.entities).filter(e => e.type === type);
                if (!typeEntities.length) return null;
                return (
                  <div key={type} style={{ background: "#0a0f18", border: "1px solid #1e293b", borderTop: `2px solid ${cfg.color}`, borderRadius: 6, padding: 16 }}>
                    <div style={{ fontSize: 9, letterSpacing: 3, color: cfg.color, marginBottom: 12 }}>{type.toUpperCase()} — {typeEntities.length}</div>
                    {typeEntities.map(e => {
                      const claims = Object.values(GRAPH_DATA.claims).filter(c => c.subject_id === e.id || c.object_id === e.id);
                      return (
                        <div key={e.id} style={{ padding: "8px 10px", borderBottom: "1px solid #0f172a", cursor: "pointer" }}
                          onClick={() => { setView("graph"); setTimeout(() => setSelected({ type: "entity", id: e.id }), 100); }}>
                          <div style={{ fontSize: 12, color: "#e2e8f0" }}>{e.canonical_name}</div>
                          <div style={{ fontSize: 9, color: "#475569", marginTop: 2 }}>{claims.length} relationships</div>
                        </div>
                      );
                    })}
                  </div>
                );
              })}
            </div>
            {/* Claims table */}
            <div style={{ marginTop: 24, background: "#0a0f18", border: "1px solid #1e293b", borderRadius: 6, padding: 16 }}>
              <div style={{ fontSize: 9, letterSpacing: 3, color: "#475569", marginBottom: 12 }}>ALL CLAIMS — {Object.keys(GRAPH_DATA.claims).length}</div>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 130px 1fr 60px", gap: 0 }}>
                {["SUBJECT","CLAIM","OBJECT","STATUS"].map(h => (
                  <div key={h} style={{ fontSize: 8, letterSpacing: 2, color: "#334155", padding: "4px 8px", borderBottom: "1px solid #1e293b" }}>{h}</div>
                ))}
                {Object.values(GRAPH_DATA.claims).map(c => {
                  const subj = GRAPH_DATA.entities[c.subject_id]?.canonical_name || c.subject_id;
                  const obj = GRAPH_DATA.entities[c.object_id]?.canonical_name || c.object_id;
                  const color = CLAIM_COLORS[c.claim_type] || "#64748b";
                  return [
                    <div key={c.id+"s"} style={{ fontSize: 11, color: "#94a3b8", padding: "6px 8px", borderBottom: "1px solid #0f172a" }}>{subj}</div>,
                    <div key={c.id+"t"} style={{ fontSize: 10, color: color, padding: "6px 8px", borderBottom: "1px solid #0f172a" }}>{c.claim_type.replace(/_/g," ")}</div>,
                    <div key={c.id+"o"} style={{ fontSize: 11, color: "#94a3b8", padding: "6px 8px", borderBottom: "1px solid #0f172a" }}>{obj}</div>,
                    <div key={c.id+"x"} style={{ fontSize: 9, padding: "6px 8px", borderBottom: "1px solid #0f172a",
                      color: c.superseded_by ? "#a78bfa" : c.conflicts_with.length ? "#ef4444" : "#22d3ee" }}>
                      {c.superseded_by ? "OLD" : c.conflicts_with.length ? "⚠" : "✓"}
                    </div>
                  ];
                })}
              </div>
            </div>
          </div>
        )}

        {/* ── Query View ── */}
        {view === "query" && (
          <div style={{ flex: 1, padding: 24, overflowY: "auto", maxWidth: 800, margin: "0 auto", width: "100%" }}>
            <div style={{ fontSize: 9, letterSpacing: 4, color: "#475569", marginBottom: 6 }}>GROUNDED RETRIEVAL SYSTEM</div>
            <div style={{ fontSize: 20, fontWeight: 700, color: "#f1f5f9", marginBottom: 20 }}>Query the Knowledge Graph</div>
            <div style={{ background: "#0a0f18", border: "1px solid #1e293b", borderRadius: 8, padding: 20, marginBottom: 20 }}>
              <div style={{ display: "flex", gap: 10 }}>
                <input value={query} onChange={e => setQuery(e.target.value)}
                  onKeyDown={e => e.key === "Enter" && handleQuerySubmit()}
                  placeholder="Ask anything about the DataSync project…"
                  style={{ flex: 1, background: "#070b10", border: "1px solid #1e293b", borderRadius: 6, padding: "10px 14px",
                    color: "#e2e8f0", fontSize: 13, fontFamily: "inherit", outline: "none" }} />
                <button onClick={() => handleQuerySubmit()} disabled={querying}
                  style={{ padding: "10px 20px", background: querying ? "#1e293b" : "#1e3a5f", border: "1px solid #3b82f6",
                    borderRadius: 6, color: "#60a5fa", cursor: querying ? "default" : "pointer", fontSize: 12, fontFamily: "inherit" }}>
                  {querying ? "◎ …" : "⊳ ASK"}
                </button>
              </div>
              <div style={{ marginTop: 12 }}>
                <div style={{ fontSize: 9, color: "#334155", letterSpacing: 2, marginBottom: 8 }}>EXAMPLE QUERIES</div>
                <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
                  {EXAMPLE_QUERIES.map(q => (
                    <button key={q} onClick={() => { setQuery(q); handleQuerySubmit(q); }}
                      style={{ background: "#0f172a", border: "1px solid #1e293b", borderRadius: 4, padding: "4px 10px",
                        color: "#64748b", fontSize: 10, cursor: "pointer", fontFamily: "inherit" }}>
                      {q}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {querying && (
              <div style={{ background: "#0a0f18", border: "1px solid #1e293b", borderLeft: "3px solid #22d3ee", borderRadius: 8, padding: 20, textAlign: "center", color: "#475569", fontSize: 12 }}>
                ◎ Searching knowledge graph and generating grounded answer…
              </div>
            )}

            {queryResult && !querying && (
              <div style={{ background: "#0a0f18", border: "1px solid #1e293b", borderLeft: "3px solid #34d399", borderRadius: 8, padding: 20 }}>
                <div style={{ fontSize: 9, letterSpacing: 3, color: "#34d399", marginBottom: 12 }}>GROUNDED ANSWER — Evidence from {Object.keys(GRAPH_DATA.artifacts).length} artifacts</div>
                <div style={{ fontSize: 13, color: "#e2e8f0", lineHeight: 1.7, whiteSpace: "pre-wrap" }}>{queryResult}</div>
              </div>
            )}

            {/* Graph stats summary */}
            <div style={{ marginTop: 20, display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 12 }}>
              {[
                { title: "Temporal Tracking", desc: "Claims tagged with valid_from, tracking when facts were established and superseded" },
                { title: "Conflict Detection", desc: `${stats.conflicts} conflicting claim pairs detected and cross-linked in the graph` },
                { title: "Evidence Grounding", desc: "Every claim backed by exact text excerpts with source ID, timestamp, and author" },
              ].map(card => (
                <div key={card.title} style={{ background: "#0a0f18", border: "1px solid #1e293b", borderRadius: 6, padding: 14 }}>
                  <div style={{ fontSize: 10, color: "#475569", letterSpacing: 1, marginBottom: 6 }}>{card.title.toUpperCase()}</div>
                  <div style={{ fontSize: 11, color: "#64748b", lineHeight: 1.5 }}>{card.desc}</div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Legend strip */}
      <div style={{ borderTop: "1px solid #1e293b", background: "#0a0f18", padding: "6px 20px", display: "flex", gap: 20, alignItems: "center" }}>
        {Object.entries(TYPE_CONFIG).map(([type, cfg]) => (
          <div key={type} style={{ display: "flex", alignItems: "center", gap: 5 }}>
            <span style={{ width: 8, height: 8, borderRadius: "50%", background: cfg.color, display: "inline-block" }} />
            <span style={{ fontSize: 9, color: "#475569", letterSpacing: 1 }}>{type.toUpperCase()}</span>
          </div>
        ))}
        <span style={{ marginLeft: "auto", fontSize: 9, color: "#1e293b", letterSpacing: 1 }}>
          DataSync · GitHub Issues · Jan–Feb 2024 · 42 entities · 37 claims
        </span>
      </div>
    </div>
  );
}
