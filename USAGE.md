# DataSync Knowledge Graph — Usage Guide

This guide explains how to run the DataSync Knowledge Graph pipeline, generate the memory graph, and query the extracted knowledge.

The system converts GitHub-style issue discussions into a **structured memory graph containing entities, claims, and evidence-backed relationships**.

---

## Clone the Repository

```bash
git clone https://github.com/<your-username>/knowledge-graph.git
cd knowledge-graph
```

---

## Install Dependencies

Requires **Python 3.10+**

```bash
pip install anthropic python-dotenv
```

Optional:

```bash
pip install numpy pandas
```

---

## Configure API Access

Set the Claude API key.

macOS / Linux

```bash
export ANTHROPIC_API_KEY=your_api_key_here
```

Windows

```bash
set ANTHROPIC_API_KEY=your_api_key_here
```

Or create a `.env` file:

```
ANTHROPIC_API_KEY=your_api_key_here
```

---

## Run the Pipeline

```bash
cd src
python pipeline.py
```

Pipeline stages:

1. Load dataset
2. Extract entities and claims
3. Attach evidence
4. Deduplicate entities and claims
5. Detect conflicts and superseded decisions
6. Build the memory graph

---

## Output

The pipeline generates:

```
outputs/memory_graph.json
```

Graph contents:

- entities
- claims
- artifacts
- entity_index
- statistics

Example stats:

```
Entities: 42
Claims: 37
Artifacts: 8
```

---

## Query the Graph

```python
from graph import MemoryGraph
from retrieval import retrieve

g = MemoryGraph.load("../outputs/memory_graph.json")

results = retrieve("Who fixed the Windows file handle bug?", g)

for r in results:
    print(r)
```

Example result:

```
Claim: implemented_fix
Subject: Maya Chen
Object: issue-006
Evidence: Fix: explicitly close all connections in shutdown sequence
Source: comment-006-1
```

---

## Example Queries

```
Who fixed the Windows file handle bug?
Who proposed Redis backend support?
Which version fixed issue-006?
Who approved MessagePack serialization?
Which organization does Kwame Asante work at?
```

---

## Inspect Graph Data

```python
import json

with open("outputs/memory_graph.json") as f:
    graph = json.load(f)

print("Entities:", len(graph["entities"]))
print("Claims:", len(graph["claims"]))
print("Artifacts:", len(graph["artifacts"]))
```

---

## Visualization

Interactive graph viewer:

```
knowledge-graph-explorer.jsx
```

Features:

- Graph view of entities and relationships
- Evidence inspection
- Entity and claim browsing
- Grounded Q&A interface

---

## Rebuild the Graph

If the dataset changes:

```
data/dataset.json
```

Run again:

```bash
python src/pipeline.py
```

---

## Troubleshooting

Missing API key:

```
ANTHROPIC_API_KEY not set
```

Fix:

```bash
export ANTHROPIC_API_KEY=<your_key>
```

Check required files exist:

```
data/dataset.json
src/pipeline.py
src/ontology.py
src/deduplication.py
src/graph.py
src/retrieval.py
```

---

## Pipeline Overview

```
Dataset
   ↓
Extraction
   ↓
Deduplication
   ↓
Memory Graph
   ↓
Retrieval
   ↓
Visualization
```

The final system produces a **grounded long-term memory graph where every claim is backed by evidence from the source artifacts.**