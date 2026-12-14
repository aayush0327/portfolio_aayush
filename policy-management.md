# Portfolio Research: Policy Management System (Policy Knowledge Platform)

**Repository inspected:** `D:\ms-branch` (company GitLab, private), branch `feature/policy_management`
**Inspected on:** 2026-12-14
**Scope:** This project only, at your request. The other projects are covered in `bodhaIQ.md` and `sapcopilot.md`, or are still to be done.

**Evidence labels**
- **[NEEDS CONFIRMATION]**: the repo cannot settle it; you need to confirm.
- **[BENCHMARK REQUIRED]**: no measured number exists yet.
- **[PLANNED]**: designed but not built.
- **[DEPLOYMENT STATUS UNCONFIRMED]**: deployment claim not verified.

**Ownership method:** `git log --author` across all branches, including the history of the separate services before the 27 Oct 2026 merge into one backend (commit `40feb70`). The original service paths (`policy-extractor/…`) have since moved to `backend/app/modules/policy/…`. File references below use the current paths.

---

## Contents

1. Portfolio card (Version A)
2. Case study (Version B): Overview · The Problem · My Role · Architecture · Decisions & Trade-offs · Challenges · Implementation · Results · What I Learned · Technologies · Further Reading
3. AI-engineering profile analysis
4. Metrics & benchmark evidence
5. Contradictions between docs and code
6. Questions for you
7. Portfolio recommendations

---

## 1. Version A: Project Card

**Policy Knowledge Platform: OCR-to-knowledge-graph pipeline with change-impact analysis**

- **One-liner:** An on-premise system that turns scanned policy PDFs into a reviewed clause-level knowledge base, maps how clauses across policies cite, depend on, overlap or contradict each other, and drafts a fact-checked impact memo for any proposed change.
- **Problem solved:** Policy staff had no reliable way to know which clauses in other policies a change would break. The policies were scanned PDFs with inconsistent numbering, and nothing could be sent to an external AI service.
- **My contribution:** I designed and built the policy extraction pipeline (OCR → rule pass + LLM pass → reconcile → ground to page/bbox → human review → commit), the knowledge-base schema, the dependency-graph builder, the impact-analysis engine with its memo faithfulness gate, the activity log that records every step and external call, with its log console, the upload safety gate, and policy lifecycle and amendments.
- **Key technologies:** Python · FastAPI · Pydantic · Oracle 26ai · Qdrant · Neo4j · gpt-oss-20b (self-hosted, via an internal AI gateway) · sentence-transformer embeddings · PaddleOCR layout service · PyMuPDF · python-docx / ReportLab · Docker Compose · vanilla JS + Cytoscape.js
- **Three verified highlights:**
  1. **Hybrid extraction with a built-in review signal.** A deterministic regex pass and an LLM pass extract structure independently. Disagreement between them sets a confidence tier (`high` at ≥80% agreement) and shows the reviewer exactly where to look (`services/reconciler.py`).
  2. **Impact analysis that refuses unsupported claims.** Candidates come from up to 3 graph hops plus a vector sweep. Each is assessed by the LLM against the actual old → new wording, and every claim in the memo is re-checked against the clauses it cites. Unsupported claims are removed before the user sees the memo (`services/impact/engine.py`, `memo.py`).
  3. **Logging that never blocks the work.** One event stream records every pipeline step and every LLM/OCR/embedding/Qdrant/Neo4j call per policy, using `contextvars` attribution and a bounded background batch writer to Oracle. It drives a 7-page operations console (`services/activity.py`, `frontend/console/`).
- **Links:** Demo: `[DEMO URL: NEEDS CONFIRMATION]` · Source: `[PRIVATE: company GitLab; do not link]` · Suggested: sanitized architecture diagram + screen recording using dummy policies.

---

## 2. Version B: Full Technical Case Study

### 2.1 Overview

| Item | Detail |
|---|---|
| **Project name** | Policy Knowledge Platform. The repo is "ms-branch" / "MS Policy Platform"; the policy part was originally the `policy-extractor` service. |
| **Category** | Document intelligence + knowledge graph + LLM decision support (on-premise) |
| **One-line description** | Scanned policy PDFs → structured, versioned clause knowledge base → cross-policy dependency graph → change-impact memos. |
| **Detailed description** | Staff upload a policy PDF (scanned or digital) with intake metadata: title, category, departments/ranks allowed to see it, effective date, version. The system OCRs it and extracts a **Policy → Section → Clause** tree two independent ways, reconciles them, and places every clause on its page image. A human reviews and corrects the tree before anything reaches the live tables. On commit, clauses are embedded (Qdrant), summarized, and enriched with defined terms and abbreviations. A batch job builds a dependency graph across all policies (Neo4j). Users can then describe a change in chat ("reduce minimum tenure in 4.2.1 from three years to two") and get a fact-checked impact memo, downloadable as DOCX or PDF. Policies have lifecycles (retire/archive/restore) and amendments (drafts → publish → supersede, version diffs). |
| **Business purpose** | Give policy officials a reliable answer to "what else does this change affect?" across a corpus of interdependent personnel policies, with an audit trail and no data leaving the organisation. |
| **Target users** | Policy-drafting and administration staff; reviewers who approve extracted structure; operators and compliance staff who use the activity console. The client organisation is not named here, deliberately. **[NEEDS CONFIRMATION: how you want to describe the client publicly]** |
| **Main use cases** | (1) Ingest a policy; (2) explore its dependencies ("Check dependency"); (3) impact analysis of an amend/delete/add change → memo; (4) turn an impact result into an amendment draft and publish a new version; (5) trace any run, failure or external call in the console. |
| **Status** | Active development from 2026-09-16 (my first commit) onward; the repo continues past my last commit (2026-10-29) with team work. Docker Compose deployment with a persistent data volume (`06c41a8` "store uploads and page images on the data volume … so rebuilds keep them"). Reference corpus: 9 policies, about 1,900 clauses (`docs/Policy_Knowledge_Platform_How_It_Works.md`). **[DEPLOYMENT STATUS UNCONFIRMED: client production vs. internal/UAT server]** |
| **Technically interesting because** | (a) Two extraction methods are used as a self-checking ensemble, not one trusted model. (b) LLM output is grounded back to OCR coordinates. (c) Graph edges are treated as *potential* impact; the LLM re-judges them against the specific change. (d) A claim-level faithfulness gate runs on generated text. (e) Graph rebuilds fail safe: >5% LLM failure keeps the old graph, and a lost connection pauses the build instead of losing work. (f) Everything runs on self-hosted models. |

### 2.2 The Problem

**Verified from code and docs**
- Source documents are **scanned PDFs** with varied numbering conventions: dotted decimal (`4.2.1`), lettered/roman (`(a)`, `A.1`, `V.1.2`), annexures, and numbers on their own line. These are documented in `docs/modules/policy/EXTRACTION_LOGIC.md` and in fix commits `654ab20` and `ac2c7d6`.
- Policies **cite each other** ("as per Clause 4.2.1 of the Tenure Policy", "detailed in Annexure I"), share defined terms ("Continuous Tenure"), and sometimes **contradict** each other. The graph build found 54 confirmed conflicts out of 136 proposed (`docs/modules/policy/KNOWLEDGE_BASE_AND_GRAPH.md` §2.4).
- **Data-sovereignty constraint:** "No policy text leaves our own infrastructure … no outside AI service is ever called." The plan rules out models of Chinese origin, with PaddleOCR as the one exception (`docs/Policy_Knowledge_Platform_How_It_Works.md`, "Security and privacy"). This drove model choice: Granite embeddings were chosen because "BGE/BAAI is banned" (`docs/modules/policy/ARCHITECTURE.md` §6a).
- **Human accountability:** "nothing is written to the live `policy/version/section/clause` tables until a human reviews the draft" (`ARCHITECTURE.md` §1).

**Assumptions (to confirm)**
- That impact checking was previously done manually by officials reading the related policies. **[NEEDS CONFIRMATION]**
- That the cost of a missed dependency is real: conflicting or orphaned clauses after an amendment. This is inferred from the conflict-detection design, not from a reported incident. **[NEEDS CONFIRMATION]**
- Without the system: manual cross-reading of ~1,900 clauses per change; no audit of who changed what; scanned PDFs not searchable by meaning.

### 2.3 My Role

**Evidence summary:** 76 commits by `aayush.patel` in this repo (+24,894 / −1,391 lines across 449 file changes). Before the 27 Oct 2026 merge into one backend, **all 55 commits to `policy-extractor/` and all 12 to `policy_knowledge_model/` were mine.**

| Area | What I did | Evidence |
|---|---|---|
| **Knowledge-base schema** | Designed and implemented the Oracle schema and the Alembic migrator: live hierarchy, staging, intake metadata, graph, impact, activity log, lifecycle, amendments | `6639b29`, migrations `0001`–`0009`, `0013`; spec `2026-09-16-policy-knowledge-model-schema-design.md` |
| **Policy extractor (OCR → structure)** | Designed and built the hybrid pipeline: OCR client, rule pass, LLM pass with overlapping windows and JSON salvage, reconciler, grounding to page/bbox, review UI, committer | `b8c7968` "Slice 1 — hybrid structure extraction → review → commit", `0d8bdae`, `f56c991`, `da1ddd0`, `654ab20`, `ac2c7d6`; `ARCHITECTURE.md`, `EXTRACTION_LOGIC.md` |
| **Embeddings, summaries, enrichment** | Granite embeddings via the AI gateway, policy and thematic summaries, defined-term/abbreviation extraction | `67851a6`, `680b92c` |
| **Storage migration** | Moved embeddings to Qdrant and the graph to Neo4j; Oracle stays the source of truth | `2fb502d`, spec `2026-10-02-neo4j-qdrant-stores-design.md` |
| **Dependency graph** | Regex + LLM reference extraction, target resolution, defined-term edges, semantic pair classification, conflict verification, batch rebuild with atomic swap, Cytoscape UI | `deaca67`, `f25cb3b`, `d04ebce`, `cf06091`, `96d091c`; spec `2026-09-23-policy-dependency-graph-design.md` |
| **Impact analysis** | Chat interpreter → change card, candidate traversal, per-candidate assessment, memo + faithfulness gate, DOCX/PDF export, `/v1/impact` API, UI | `2e0d0c5`, `91b7cee`, `7879aeb`, fixes `58e7911`, `d064c5a`, `7c7239c`, `d1ed715`, `024e127`; spec `2026-09-24-impact-analysis-memo-design.md` |
| **Activity log + console (logging for everything)** | Designed and built per-policy logging of every step, external call and audit event into Oracle; `/v1/activity` API; 7-page `/console` | `71e40c8` (spec), `c5fcec4`, `58b8d15`, `1f6b0f9` |
| **Reliability** | Bounded Oracle pool (max 8), Oracle call/connect timeouts, LLM retry at temperature 0.2 on invalid JSON, graph rebuild fails safe above 5% LLM failures, pause-and-wait on lost connection, interrupted jobs marked failed at startup | `a4712b4`, `ae452b1`, `0f56d7b`, `63cc234`, `2e9f707`, `e261cbf` |
| **Security** | Upload safety gate: magic-number sniffing, PDF active-content scan, decompression-bomb limits, optional ClamAV | `e1db84c`, `services/upload_security.py` |
| **Lifecycle & amendments** | Retire/archive/restore; drafts (manual or from impact) → publish → supersede; version diff | `de46694`, `ba97d60`; specs `2026-10-27-policy-lifecycle-design.md`, `2026-10-29-policy-amendment-design.md` |
| **Documentation** | Architecture, extraction logic, KB/graph docs, plain-language platform guide | `docs/Policy_Knowledge_Platform_How_It_Works.md` (byline "Aayush"), `docs/modules/policy/*.md` |

**Built by others (do not claim)**
- **Base OCR service, AI gateway, document annotator, standalone logging-audit and tracing services:** first committed by `darpan.sarda` (`bf8e0fd`, `f669a20`, `ecc65f8`). My changes to those services were only `.env` edits. My activity-log design explicitly chose **not** to use the standalone audit/tracing services ("the standalone audit/tracing services stay unused", activity-log spec). **[NEEDS CONFIRMATION: if you co-wrote the logging-audit/tracing services before Darpan committed them, say so; git does not show it.]**
- **Merge into one backend/frontend/compose (`40feb70`) and everything after 29 Oct:** `vraj.patel`, 181 commits. That covers the AI chatbot / hybrid RAG Q&A, AI search, FAQ library, policy summarisation, semantic comparison, AI policy editor, certificate OCR, PaddleOCR-VL provider, multilingual-E5 embeddings + cross-encoder reranker, RAG remediation, and the later audit-logging gap analysis (Point 23).
- **Collaborated:** Vraj ported my policy module into the monorepo, extended it (`clause_walk`, Qdrant dimension guard, rerank), and merged my amendment branch (`0d5c6fa`).

### 2.4 Architecture

#### 2.4.1 High-level architecture (as implemented)

```mermaid
flowchart LR
    U["Policy staff<br/>browser (static HTML/JS)"] -->|"X-API-Key, X-Actor"| NGX["nginx<br/>frontend/policy, /console"]
    NGX --> API["FastAPI backend<br/>modules/policy"]

    subgraph POLICY["Policy module (mine)"]
      EXT["Extraction pipeline<br/>pipeline.py"]
      COM["Committer<br/>committer.py"]
      GB["Graph builder<br/>graph/builder.py"]
      IMP["Impact engine<br/>impact/engine.py"]
      AMD["Lifecycle & amendments<br/>policy_store / amendment_store"]
      ACT["Activity log<br/>activity.py + writer thread"]
      SEC["Upload safety gate<br/>upload_security.py"]
    end
    API --> SEC --> EXT --> COM
    API --> GB
    API --> IMP
    API --> AMD --> COM

    EXT -->|"/v1/ocr"| OCR["OCR service<br/>PaddleOCR layout"]
    EXT & GB & IMP & COM -->|"chat / embed"| GW["AI gateway<br/>gpt-oss-20b (vLLM, OpenAI-compatible)<br/>embedding model"]

    COM --> ORA[("Oracle 26ai<br/>policy/version/section/clause,<br/>staging, impact, activity")]
    COM --> QD[("Qdrant<br/>pkb_clauses, pkb_sections,<br/>pkb_policy_summaries")]
    COM & GB --> NEO[("Neo4j<br/>clause nodes + 5 edge types")]
    IMP --> QD & NEO & ORA
    ACT -.->|"batch insert every 1 s / 200 rows"| ORA
```

#### 2.4.2 Extraction sequence (upload → knowledge base)

```mermaid
sequenceDiagram
    autonumber
    actor Op as Operator
    participant FE as Review UI
    participant R as routes/extractions.py
    participant G as upload_security
    participant P as pipeline.py (background)
    participant O as OCR service
    participant L as AI gateway (LLM)
    participant DB as Oracle
    participant C as committer.py

    Op->>FE: PDF + intake form
    FE->>R: POST /v1/extractions
    R->>G: check_upload (magic, size, active content)
    G-->>R: ok / 422 reason (logged upload.rejected)
    R->>DB: create_job(status=extracting)
    R-->>FE: job_id
    R-)P: run in background
    P->>P: render pages to PNG (PyMuPDF)
    P->>O: parse(file) -> layout elements
    par Rule pass
        P->>P: rule_extractor (numbering profiles)
    and LLM pass
        P->>L: 2-page windows, step 1, 4 concurrent
    end
    P->>P: reconcile -> agree / llm_only / rule_only + tier
    P->>P: ground clauses -> page + bbox (fractions)
    P->>DB: save candidates + review tree (awaiting_review)
    FE->>R: poll GET /v1/extractions/{id}
    Op->>FE: edit tree beside page image
    FE->>R: PUT /review, POST /commit
    R->>C: commit_job
    C->>DB: policy/version/section/clause (one transaction, supersede prior)
    C->>L: embed clauses/sections, summary, enrichment
    C->>C: upsert Qdrant, MERGE Neo4j nodes
```

#### 2.4.3 Impact-analysis sequence

```mermaid
sequenceDiagram
    autonumber
    actor U as Official
    participant I as impact/interpret.py
    participant E as impact/engine.py
    participant N as Neo4j edges
    participant Q as Qdrant
    participant L as LLM
    participant S as ImpactStore (Oracle)

    U->>I: "Reduce min tenure in 4.2.1 to two years"
    I->>L: interpret -> change card (policy, clause, old text, draft new text)
    I-->>U: card (or clarification / closest clauses to pick)
    U->>E: confirm card -> POST /v1/impact/requests
    E->>N: latest completed graph run edges
    E->>E: hop 1 (all edge types touching changed clause)<br/>hops 2-3 (confident references/uses_term/depends_on only)
    E->>L: embed proposed text
    E->>Q: top-15 similar clauses in other policies
    E->>E: drop noise clauses
    loop batches of 5, semaphore 4
        E->>L: assess old->new vs candidate -> severity + rationale + action
    end
    E->>L: draft memo (JSON, every point cites clause ids)
    loop batches of 8
        E->>L: gate: is each claim supported by its cited clauses?
    end
    E->>E: drop unsupported claims (fallback: deterministic memo)
    E->>S: save findings + memo (claims total/removed)
    U->>S: GET /requests/{id}/export?format=docx|pdf
```

#### 2.4.4 Components

| Component | Responsibility | Key files |
|---|---|---|
| Routes | REST API, API-key dependency on every router, actor header | `routes/extractions.py`, `graph.py`, `impact.py`, `activity.py`, `policies.py`, `amendments.py`, `pages.py` |
| Upload safety gate | Decode raw/base64; type from magic bytes; size caps; PDF parse/encryption/page limits; scan every object (including object streams) for `JavaScript`, `Launch`, `EmbeddedFile`, `XFA`, `SubmitForm`, `GoToR`…; reject data after `%%EOF`; Pillow pixel budget; optional ClamAV INSTREAM | `services/upload_security.py` |
| Pipeline orchestrator | Render → OCR → rule → LLM → reconcile → ground → persist. One method failing never kills the job; errors are byte-truncated into `VARCHAR2(2000)` | `services/pipeline.py`, `repository.py` |
| Rule pass | OCR elements → reading-ordered lines (bboxes as page fractions) → best-matching numbering profile | `services/rule_extractor.py`, `layout.py` |
| LLM pass | Overlapping 2-page windows, JSON per window, global dedup merge, salvage of truncated replies, fill empty clauses from layout | `services/llm_extractor.py` |
| Reconciler | Label each clause by membership; confidence tier; append rule-only clauses for review | `services/reconciler.py` |
| Grounding | Index clause numbers by scanning line-starts *inside* OCR blocks; attach page + bbox; unmatched clauses go to an "Unplaced" bucket | `services/grounding.py` |
| Committer | One transaction: create/reuse policy, version (supersede previous), sections, clauses with stable IDs (`POL-X-V3-4.2.1`), intake metadata; then embeddings, Qdrant, Neo4j, summary, enrichment | `services/committer.py`, `utils/ids.py` |
| Graph builder | Regex refs + LLM refs (18 clauses/call) → resolver → defined-term edges → Qdrant top-5 neighbours ≥0.75 → LLM pair classification → stricter conflict verification → save + swap | `services/graph/*.py` |
| Impact engine | Interpret → traverse → sweep → assess → memo → gate → store/export | `services/impact/*.py` |
| Activity log | contextvars scope, `step()` / `audit()` / `call()`, log handler, bounded batch writer, read API, console | `services/activity.py`, `activity_store.py`, `frontend/console/*` |
| Lifecycle / amendments | Retire/archive/restore; optimistic-concurrency drafts; publish reuses committer; version diff | `policy_lifecycle.py`, `policy_store.py`, `amendment_rules.py`, `amendment_store.py`, `version_diff.py` |

#### 2.4.5 Request lifecycle walkthrough (upload)

1. The browser sends `POST /v1/extractions` with the file and an `IntakeContext`, plus headers `X-API-Key` and optionally `X-Actor`. `middleware/actor.py` binds the cleaned actor into the activity context.
2. `check_upload` runs first; a rejection logs an `upload.rejected` audit event with the reason.
3. A job row is created and the background pipeline starts inside `activity.scope(job_id=…)`. Each stage is an `activity.step("extract.ocr" …)`, and every OCR/LLM call inside records an `external_call` row with duration and token usage.
4. The UI polls until `awaiting_review`, then shows the tree beside the page image with coloured boxes for `agree` / `llm_only` / `rule_only`.
5. The reviewer's `PUT /review` saves edits. `POST /commit` writes the live rows in one Oracle transaction, then indexes into Qdrant and Neo4j (`commit.index`), summarizes and enriches. The scope now includes `policy_id` / `version_id`, so the policy's History timeline shows the whole journey.

#### 2.4.6 Important endpoints

| Endpoint | Responsibility |
|---|---|
| `POST /v1/extractions` · `GET /v1/extractions[/{id}]` · `GET …/candidates` · `PUT …/review` · `POST …/commit` | Ingestion lifecycle |
| `GET /v1/extractions/{id}/pages/{n}/image` | Rendered page PNGs for the viewer |
| `POST /v1/extractions/knowledge/backfill-embeddings` · `…/thematic-summaries` · `…/enrich/{version_id}` | Idempotent knowledge maintenance |
| `POST /v1/graph/rebuild` · `GET /v1/graph/runs/latest` · `GET /v1/graph/policies/{id}[/edges]` | Dependency graph |
| `POST /v1/impact/interpret` · `POST /v1/impact/requests` · `GET …/{id}` · `GET …/{id}/export` | Impact analysis and memo export |
| `GET /v1/activity/{events,calls,current,summary,runs,stats,actors,policies}` · `…/policies/{id}/timeline` · `…/events/{id}/tree` | Observability (read-only) |
| `GET/PATCH /v1/policies/{id}` · `POST …/retire|archive|restore` | Lifecycle |
| `GET …/versions[/{vid}]` · `GET …/compare` · `POST …/drafts[/from-impact]` · `PATCH …/drafts/{id}` · `POST …/publish|discard` | Amendments and version history |

**Auth:** a shared-secret `X-API-Key` on every router except `/health` (`middleware/auth.py`). `X-Actor` is an **unverified** label until SSO exists (activity-log spec). Publish checks go through `policy_permissions.can(actor, "publish", policy)`. RBAC is being written up in `docs/rbac.md` (untracked, in progress). **[PLANNED / NEEDS CONFIRMATION]**

### 2.5 Decisions & Trade-offs

These are the decisions recorded in the specs and docs. "Alternatives" lists only options the docs name; where I add a later idea it is labelled *Retrospective*.

| # | Problem | Alternatives considered (documented) | Chosen | Why / trade-off |
|---|---|---|---|---|
| 1 | Extract structure from unfamiliar scanned documents | Rules only; LLM only (`ARCHITECTURE.md` §3) | **Both, reconciled** | Rules are precise and give bboxes but break on new numbering styles. The LLM handles new formats but has no coordinates and drifts. Disagreement becomes a free review signal. *Cost:* two passes, plus reconciliation complexity. |
| 2 | LLM output truncated on large docs | One call per document | **Overlapping 2-page windows (step 1), 4 concurrent, plus partial-JSON salvage** | gpt-oss-20b reasoning tokens consumed the output budget, and a 27-page doc returned unparseable JSON. Overlap gives every page boundary context on both sides. *Cost:* ~2× tokens per page, plus a dedup merge. |
| 3 | Bbox drift between OCR DPI and viewer PNG | Absolute pixels | **Page fractions [0,1]** | Scale-independent. |
| 4 | Where vectors and graph live | Inside Oracle (`VECTOR` columns, `policy_edge` table) vs dedicated stores | **Qdrant for vectors, Neo4j for graph; Oracle = text and metadata source of truth** (`2fb502d`, migration `0007`) | Purpose-built similarity search and multi-hop traversal. *Cost:* three stores to keep consistent; backfill endpoint and best-effort payload updates. |
| 5 | Embedding model under sovereignty rules | BGE/BAAI (banned) | **IBM Granite Embedding English R2, 768-dim, CPU** (Sep 2026). *Later replaced by `intfloat/multilingual-e5-large-instruct` (team change, `backend/.env.example`).* | Licence/origin constraint first, then quality. |
| 6 | Graph edges as impact | Treat every edge as an impact | **Edges are candidates; LLM re-assesses each against old → new text** | Spot checks found confirmed conflicts only ~50–60% genuine (`KNOWLEDGE_BASE_AND_GRAPH.md` §2.4). Re-assessment filters them again. *Cost:* LLM calls per request. |
| 7 | Traversal scope | — | Hop 1: every edge type. Hops 2–3: only confident (`≥0.8`) `references`/`uses_term`/`depends_on`, cap 40 per hop | "A clause that merely overlaps, conflicts, or is cited by the changed clause does not change itself" (`traversal.py`). Bounds the blast radius. |
| 8 | Hallucinated memo statements | Trust the drafted memo | **Claim-level gate**; deterministic fallback memo if drafting/gating fails | Officials act on the memo, so unsupported statements are removed. `58e7911` tuned the gate to reject misstatements, not inferences. |
| 9 | Partial graph rebuilds | Swap whatever finished | **Abort above 5% LLM failures (min 3), keep the old graph; atomic swap** (`63cc234`) | A silently incomplete graph is worse than a stale one. |
| 10 | Logging approach | Log-line shipper; DB triggers; the existing standalone audit/tracing services | **Explicit structured instrumentation into new Oracle tables** (activity-log spec) | One event stream serves operators, audit and users. Scope comes from `contextvars`, so no IDs need threading through calls. *Cost:* the code must be instrumented by hand. |
| 11 | Logging must not hurt the pipeline | Synchronous inserts | **In-memory queue (cap 100k, drop oldest with count) + daemon thread, `executemany` every 1 s / 200 rows, exponential backoff to 30 s** | Logging never blocks or fails real work. *Cost:* up to ~1 s of events can be lost on a hard crash; oldest events drop under a sustained DB outage. |
| 12 | Drafts vs live data | Edit live rows | **Separate `policy_draft` table; publish reuses `committer.commit_job` in one transaction; optimistic concurrency (`expected_updated_at`, 409)** | Search, graph and impact never see drafts. |
| 13 | Sync vs async processing | — | **FastAPI background tasks + polling** for extraction, graph rebuild and impact | Simple and enough at single-server scale. *Retrospective:* a durable queue (e.g. Celery/RQ) would survive restarts. Today, interrupted jobs are only marked failed at startup (`e261cbf`). |

### 2.6 Challenges

| Challenge | Cause | Diagnosis | Solution | Outcome |
|---|---|---|---|---|
| **LLM produced nothing on large documents** | gpt-oss-20b reasoning tokens exhausted the output budget; JSON was cut off mid-array | Large docs returned unparseable JSON | Page windows + `_salvage_sections` regex recovery of complete clause objects (`81cd128`, `da1ddd0`) | Large documents yield data; a failed window loses only its own pages |
| **Only ~15 clauses grounded on a 266-clause doc** | OCR packs several clauses into one block (`"10.2…\n10.3…"`) | Matching only element starts grounded 1 clause per block | Scan line-starts *inside* blocks (`f56c991`) | **~15 → ~180 of 266 grounded** (`ARCHITECTURE.md` §6) |
| **All clause numbers collapsed** | `rule_alpha` regex grabbed `1` from `1.1` and beat the decimal profile | Profile scoring comparison | Negative lookahead `(\d+)(?!\.\d)` in the seeded profile | Correct numbering |
| **Number-only lines detached** | OCR service reading order on single-column pages | Clauses with the number on its own line lost their text | Geometric reading order + rule-pass handling (`654ab20`, `layout.py`) | Fixed for single-column pages |
| **Lettered/roman/annexure clauses unplaced** | Grounding regex only matched dotted decimals | Clauses defaulted to page 1 | Strict placement + "Unplaced" bucket (`3c8ed94`); document-order location of lettered clauses (`ac2c7d6`); confidence tier ignores clauses rules cannot express | Honest UI; no false page-1 placement |
| **Jobs stuck in `extracting` forever** | A giant OCR GPU stack trace overflowed `ERROR VARCHAR2(2000)`, so the status update itself failed | — | Byte-safe truncation; mark interrupted work failed at startup (`e261cbf`) | Jobs always reach a terminal state |
| **`DPY-1001` reading CLOBs** | LOBs read after the connection closed | — | `oracledb.defaults.fetch_lobs = False` | Fixed |
| **Service froze when the Oracle link died; connection exhaustion** | A connection per call, no timeouts | — | Bounded pool (max 8) + call/connect timeouts (`a4712b4`, `ae452b1`) | Fails fast instead of hanging |
| **Empty/invalid JSON from the LLM during enrichment** | Model nondeterminism | — | Retry the chunk at temperature 0.2 (`0f56d7b`) | Fewer lost chunks |
| **1.5-hour graph rebuild losing work on network blips** | Long batch over LLM/Qdrant/Neo4j | — | `ConnectionGate`: probe dependencies, pause and retry every 15 s up to 30 min, pace calls (`2e9f707`, `graph/resilience.py`) | Rebuild resumes instead of failing |
| **Memo JSON broken by quotes; numbered points; empty summaries** | Model writes unescaped quotes and "1." prefixes | Live runs | `_salvage_memo` anchors on the `"citations"` key; strip numbering; fallback summary line (`d064c5a`, `58e7911`, `7c7239c`) | Memo always renders |
| **Deletion over-reporting** | Similar-topic clauses flagged for a deleted clause | — | A deletion only breaks clauses that *reference or rely on* the deleted text; sub-clauses included (`7c7239c`, `c4c152b`) | More precise deletion impact |
| **Black boxes in PDF memo** | Non-Windows-1252 characters (non-breaking hyphens) in ReportLab core fonts | — | Character mapping (`024e127`) | Clean PDFs |
| **Malicious uploads** | Files are re-served to reviewers' PDF viewers | Threat review | Upload safety gate with 125 lines of tests (`e1db84c`) | Active content refused at the door |

### 2.7 Implementation

**Reconciliation confidence**: `services/reconciler.py`

```python
def confidence_tier(agree: set, llm_only: set, rule_only: set) -> str:
    """High when the two methods agree on >= 80% of the clauses BOTH could have
    found. ... lettered/roman clauses only the LLM found are not counted as disagreement."""
    comparable = agree | rule_only | {n for n in llm_only if _NUMERIC_RE.match(n)}
    if not agree or not comparable:
        return "low"
    return "high" if len(agree) / len(comparable) >= 0.8 else "low"
```

**LLM windows**: `services/llm_extractor.py`. `_WINDOW_PAGES = 2`, `_STEP_PAGES = 1`, `LLM_WINDOW_CONCURRENCY = 4`. The system prompt forces exact numbering ("write '1.1', never '1'"), says "Do NOT invent, summarize, or reword", keeps table markers out of clause text, and requires a JSON schema with `clause_type ∈ {obligation, definition, exception, cross_reference, schedule}`.

**Impact traversal**: `services/impact/traversal.py::collect_candidates`. Hop 1 takes every edge touching the changed clause (plus section-level references and clauses the change itself cites). Hops 2..`IMPACT_MAX_HOPS` (3) follow only incoming `DEPENDENCY_TYPES` with `confidence ≥ IMPACT_MIN_CONF` (0.8), keeping the most confident first and capping each hop at `IMPACT_HOP_CAP` (40). Pass 3 (`add_sweep_candidates`) adds the top `IMPACT_SWEEP_K` (15) Qdrant neighbours of the proposed text from *other* policies.

**Assessment and gate**: `services/impact/assess.py`, `memo.py`, `engine.py`. Severities are `conflict` / `requires_amendment` / `review` / `informational` (or `affected=false`). Assessment runs in batches of 5 under `asyncio.Semaphore(GRAPH_LLM_CONCURRENCY=4)`; a failed batch keeps its candidates as `unassessed_finding` for human review. The memo is JSON and every point carries `citations`, filtered to allowed clause IDs. The gate runs in batches of 8 claims and `apply_gate` drops unsupported claims, recording `claims` / `claims_removed`.

```python
# engine.py: memo draft + faithfulness gate, with deterministic fallback
drafted = parse_memo(raw, allowed)          # citations restricted to real findings
claims = memo_claims(drafted)
...
memo, total, removed = apply_gate(drafted, claims, supported)
if not memo["summary"] and not memo["sections"]:
    memo = None                              # nothing survived verification
...
if memo is None:
    memo = fallback_memo(change, findings, corpus)
    memo["generated_from_findings"] = True
```

**Activity log**: `services/activity.py`.
- `contextvars` holds `policy_id, version_id, job_id, graph_run_id, impact_request_id, qa_id`, the actor and the current step ID. They propagate into `asyncio` tasks and `asyncio.to_thread`.
- `step()` writes `started`, then `completed` (with duration and counts from `st.set(...)`) or `failed`, and nests children through `parent_id`.
- `call(service, operation)` records LLM token usage from the `usage` block.
- `ActivityLogHandler` turns `WARNING`/`ERROR` records from `app.modules.policy` (and later `aichatbot`) loggers into events.
- `ActivityWriter` is a bounded deque with one daemon thread, batch inserts, requeue on failure and exponential backoff.
- `clean_actor` keeps Unicode letters and combining marks, so Indic names survive while markup and control characters are stripped.
- Tables come from migration `0008_activity_log`: `activity_event`, `external_call` (insert-only; `details` is CLOB `IS JSON`).
- "Where is each policy now" is derived from the latest step event, so there is no separate status table to keep in sync.

```python
with activity.scope(impact_request_id=request_id, policy_id=card.policy_id):
    with activity.step("impact.run", f"Impact analysis: {card.change_type} ...") as st:
        error, stats = await _run_impact(...)
        st.set(**stats)          # candidates, findings, claims, claims_removed
```

**Console**: `frontend/console/` has 7 static pages (`index`, `policies`, `runs`, `run`, `events`, `calls`, `problems`, `audit`) plus `charts.js`. They show work in progress, failures, per-service call counts/latency/tokens (`/v1/activity/summary`) and nested step trees (`/events/{id}/tree`).

**Frontend**: vanilla JS with no build step (`frontend/policy/app.js`, `amendments.js`). Views: list, upload, page-synced review with coloured region boxes, dependency map (vendored Cytoscape; filters built at boot to avoid a TDZ bug, `2d61633`), impact chat with change card and memo download, amendments.

**Deployment**: Docker Compose; the backend Dockerfile and an nginx frontend. Uploads and page images live on a `/data` volume (`06c41a8`). Alembic migrations run against Oracle. `backend/scripts/` contains a dry-run-by-default data reset that logs a `data.reset` event (`789f242`).

### 2.8 Results

| Metric | Value | Conditions | Source | Type |
|---|---|---|---|---|
| Corpus size | 9 policies, ~1,900 clauses (1,915 in the latest build) | Reference personnel policies | `How_It_Works.md`; `KNOWLEDGE_BASE_AND_GRAPH.md` §2.4 | Reported (from system run) |
| Clause grounding coverage | ~15 → ~180 of 266 clauses | One scanned 27-page policy, before/after the line-start fix | `ARCHITECTURE.md` §6, `EXTRACTION_LOGIC.md` | Reported |
| Ingestion time | ~5–10 min per 15-page policy, upload → fully filed | Self-hosted gpt-oss-20b + OCR service | `How_It_Works.md` Flow 1 | Reported, not instrumented **[BENCHMARK REQUIRED]** |
| Graph build (latest) | 2,184 edges: references 402, uses_term 303, depends_on 296, overlaps 1,129, conflicts 54 (of 136 proposed); 372 noise clauses skipped; **1,035 LLM calls; ~83 min** | Full rebuild over 9 policies | `KNOWLEDGE_BASE_AND_GRAPH.md` §2.4 (stored in `graph_build_run.stats`) | Reported from run stats |
| Graph build (30 Sep doc) | 2,208 links (416 / 294 / 358 / 1,075 / 65); ~1.5 h | Earlier build | `How_It_Works.md` Flow 2 | Reported (earlier run) |
| Conflict precision | ~50–60% genuine | Manual spot checks, sample size not recorded | `KNOWLEDGE_BASE_AND_GRAPH.md` | Estimated **[BENCHMARK REQUIRED]** |
| Conflict verification filter | 136 → 54 (60% of proposals rejected) | Second, stricter LLM check | same | Reported |
| Impact analysis latency | ~1–2 min per request | — | `How_It_Works.md` Flow 3 | Reported **[BENCHMARK REQUIRED]** |
| Policy module tests | **483 passed in 48.6 s** (417 `test_` functions, parametrized) | `python -m pytest tests/policy -q`, local Python 3.10, run 2026-12-14 | Run during this research | **Measured** |

**Recommended benchmarks.** The `external_call` table already holds most of the raw data.
1. Per-stage p50/p95 latency and tokens from `/v1/activity/summary`, by `job_id` and `impact_request_id`.
2. Extraction accuracy: clause-number precision/recall and text exact-match vs a hand-labelled gold tree for 2–3 policies, split rule-only vs LLM-only vs reconciled.
3. Grounding coverage (% of clauses with page+bbox) across all 9 policies.
4. Graph precision per edge type on a labelled sample of ~50 edges each.
5. Impact recall: for 10–20 historical amendments, did the memo surface the clauses officials actually changed?
6. Gate effectiveness: claims removed / total across N requests, plus a manual check of removed claims.

### 2.9 What I Learned

- **Use model disagreement as a signal.** Running a deterministic method beside the LLM told reviewers exactly where to look; no confidence score from the model would have done that.
- **Ground generated text to something verifiable.** Mapping clauses back to OCR coordinates, and memo claims back to cited clauses, made the outputs auditable. A wrong answer becomes a visible, fixable one.
- **Reasoning models have hidden output costs.** gpt-oss-20b spent its token budget reasoning. Chunking, salvage parsing and retry-at-low-temperature were necessary for reliability, not optional polish.
- **A graph edge is a hypothesis.** About half of the LLM-confirmed conflicts were not real. Designing impact analysis to re-judge edges against the specific change was the right call.
- **Fail safe beats fail fast for long batch jobs.** Abort-and-keep-old above a failure threshold, atomic swap, and pause-on-disconnect made an 80-minute LLM batch job operable.
- **Observability has to be designed in.** Context-propagated scope IDs plus a non-blocking writer gave per-policy timelines and token accounting without threading IDs through every function. The first time a job "hung", the timeline showed exactly which external call it was waiting on.
- **Databases fail in boring ways.** Column-size overflows, LOB lifetimes, unbounded connections and missing timeouts caused more outages than the AI parts did.
- **Next time:** a durable job queue instead of in-process background tasks; an evaluation set before building, not after; verified SSO identity instead of an `X-Actor` label; incremental graph updates instead of full rebuilds.

### 2.10 Technologies

| Category | Actively used | Previously used | Planned / not implemented |
|---|---|---|---|
| Languages | Python 3, JavaScript, SQL (Oracle), Cypher | — | — |
| Backend | FastAPI, Pydantic / pydantic-settings, httpx, asyncio, Alembic, python-oracledb (thin mode) | Separate per-service FastAPI apps (before `40feb70`) | — |
| Frontend | Static HTML/CSS/JS, Cytoscape.js, nginx | — | — |
| LLM | gpt-oss-20b, self-hosted, OpenAI-compatible (vLLM per `.env.example` comment), via the internal AI gateway | — | — |
| Embeddings | `intfloat/multilingual-e5-large-instruct` (current, team change) | IBM Granite Embedding English R2, 768-dim (my implementation, Sep 2026) | — |
| Vector DB | Qdrant (`pkb_clauses`, `pkb_sections`, `pkb_policy_summaries`) | Oracle `VECTOR` columns (dropped in migration `0007`) | — |
| Graph DB | Neo4j | Oracle `policy_edge` table (dropped in `0007`) | — |
| Relational DB | Oracle 26ai (`POLICY_KNOWLEDGE_BASE` schema) | — | — |
| OCR / documents | PaddleOCR-based layout/OCR service (team-built), PyMuPDF, Pillow, python-docx, ReportLab | — | ClamAV (optional, when `CLAMAV_HOST` set) |
| Deployment | Docker, Docker Compose, volume-backed data dir | — | — |
| Security / auth | API key, upload safety gate, `X-Actor` | — | SSO / verified identity, RBAC (`docs/rbac.md`, in progress) **[PLANNED]** |
| Queues | None. FastAPI background tasks and an in-process writer thread | — | — |

### 2.11 Further Reading (all private; do not publish links)

- `docs/Policy_Knowledge_Platform_How_It_Works.md`: plain-language guide (my byline)
- `docs/modules/policy/ARCHITECTURE.md`, `EXTRACTION_LOGIC.md`, `KNOWLEDGE_BASE_AND_GRAPH.md`, `Policy_Impact_Analysis.md`, `README.md`
- Specs: `docs/superpowers/specs/2026-09-16` … `2026-10-29` (schema, extractor slice 1, review UX, intake metadata, dependency graph, impact memo, Neo4j/Qdrant, activity log, lifecycle, amendment)
- Plans: `docs/modules/policy_kb/*.md`
- Tests: `backend/tests/policy/` (56 files)
- Screenshots: none in the repo. **Recommended:** capture the review screen, dependency map, impact memo and console using dummy policies.

---

## 3. AI-Engineering Profile Analysis

| Area | What this project shows | Where |
|---|---|---|
| **Model selection** | Self-hosted only; origin/licence constraints drove the embedding choice; a reasoning model's token behaviour shaped the prompting strategy | `How_It_Works.md` Security; `ARCHITECTURE.md` §6a |
| **Prompt engineering / structured output** | JSON-only prompts with explicit schemas and enumerated types; "use ONLY the texts given"; citation requirements; single-quote rule to reduce JSON breakage | `llm_extractor._SYSTEM`, `ASSESS_SYSTEM_PROMPT`, `MEMO_SYSTEM_PROMPT` |
| **Robust parsing** | Partial-JSON salvage for clauses and memos; retry at temperature 0.2; numbering stripping | `llm_extractor._salvage_sections`, `memo._salvage_memo`, `0f56d7b` |
| **Context / token management** | 2-page windows, `_CLAUSE_CHARS` caps (700/800) in assess/memo prompts, `LLM_MAX_TOKENS=16000`, batch sizes 5/8/18 | config + prompt builders |
| **Hallucination mitigation** | Dual-method extraction, grounding to OCR, two-stage conflict verification, per-candidate reassessment, claim-level memo gate, deterministic fallback memo | §2.5 #1, #6, #8 |
| **RAG / retrieval** | Clause/section/summary embeddings in Qdrant; top-5 neighbours ≥0.75 for graph candidates; ≥0.88 for `overlaps`; top-15 sweep for impact. Generic-term filter (>~5% of clauses) and noise-clause filter. | `graph/semantic.py`, `KNOWLEDGE_BASE_AND_GRAPH.md` |
| **Graph reasoning** | 5 typed edges with method + confidence + evidence; bounded multi-hop traversal | `graph/*`, `impact/traversal.py` |
| **Concurrency** | `asyncio.gather` with semaphores (4) for windows, graph and impact; `asyncio.to_thread` for blocking Oracle calls | engine/builder/extractor |
| **Observability** | Per-call service/operation/status/duration/tokens; nested step trees; work in progress; failure views | `activity.py`, console |
| **Backend engineering** | Pydantic schemas (`StructureTree → SectionNode → ClauseNode`), typed error envelope, Alembic migrations, connection pooling, optimistic concurrency, single-transaction commit | `schemas/`, `utils/exceptions.py`, `amendment_rules.py` |
| **Not in this project (by me)** | Agents/MCP, GPU serving configuration, reranking (added by the team later), chatbot RAG (team) | — |

---

## 4. Metrics & Benchmark Evidence

See the table in §2.8. Only the test run is **measured** by me during this research. All other numbers are **reported** in project docs, taken from system runs and graph-run stats. No latency or accuracy benchmark scripts exist for the policy module. The `external_call` and `activity_event` tables contain the raw data to produce them.

---

## 5. Contradictions Between Docs and Code

| Doc says | Code / history shows | Resolution |
|---|---|---|
| `How_It_Works.md` (30 Sep): Qdrant and Neo4j are "planned; today inside Oracle" | `2fb502d` (2 Oct) implemented both; migration `0007` dropped the Oracle `emb` columns and `policy_edge` | The doc predates the change. Describe Qdrant + Neo4j as implemented. |
| `ARCHITECTURE.md` §6a: embeddings are Granite R2 | `backend/.env.example` defaults to `multilingual-e5-large-instruct` | Granite = my original choice; E5 = later team change. |
| `How_It_Works.md`: 2,208 links, ~1.5 h | `KNOWLEDGE_BASE_AND_GRAPH.md`: 2,184 edges, ~83 min | Two different runs. Quote the later one with its date. |
| `Policy_Impact_Analysis.md`: traversal follows only references/uses_term/depends_on | `traversal.py`: hop 1 also includes `overlaps`/`conflicts`; hops 2–3 follow dependency types only | The code is more nuanced. Describe the code. |
| `ARCHITECTURE.md` "Running it" references port 8008 and a separate service | Since `40feb70` it is one backend module | The doc is partly historical. |
| Earlier portfolio notes said "implementation share [NEEDS CONFIRMATION]" | Git shows sole authorship of `policy-extractor` and `policy_knowledge_model` before the merge | Resolved. Ownership confirmed for those components. |

---

## 6. Questions for You

1. **Logging services:** Did you write any of `logging-audit-service` / `tracing-service` (committed by Darpan in `ecc65f8`)? Or is "logging for everything" your activity log + console only? The answer changes how the card is worded.
2. **OCR:** Your description says "policy data extractor OCR". Git shows you built the extraction on top of the OCR service but did not author the OCR service itself. Did you configure or host PaddleOCR, or only consume it?
3. **Deployment:** Is this running at the client (production/UAT)? How many users? Can you share any usage numbers (policies ingested, impact requests run)?
4. **Client naming:** Can the client or sector be named publicly ("a government personnel department")? Or should it stay generic?
5. **Infrastructure:** Which GPU/server hosts gpt-oss-20b for this project? Do you own that setup? It could link to your on-prem inference story.
6. **Evaluation:** Do you have any accuracy checks done manually, e.g. how many clauses reviewers had to fix per policy?
7. **Team size and your title on this project** (lead / sole backend for the policy module?).
8. **Time span:** I used 16 Sep – 29 Oct 2026 for your active work. Is that right?

---

## 7. Portfolio Recommendations

- **Lead with impact analysis**, then explain the extraction and graph that make it possible. "What breaks if we change this clause?" is the hook a hiring manager understands in one line.
- **Use these verified highlights:** dual-method extraction with an agreement-based confidence tier; grounding coverage from ~15 to ~180 of 266 clauses; a 2,184-edge graph from 1,035 LLM calls with two-stage conflict verification; a claim-level memo faithfulness gate; non-blocking per-policy observability; 483 passing tests.
- **Be explicit about boundaries:** "built on a team-provided OCR service and AI gateway"; "the chatbot, search and editor modules were built by teammates". This makes the rest of the claims more credible.
- **Sanitize everything:** use dummy policies (e.g. a fictional "Leave Policy") in screenshots; no real clause text, policy titles, ranks or department names; redraw the diagrams above rather than screenshotting internal docs.
- **Add one small measured benchmark before publishing:** per-stage latency and tokens from `external_call` for 3 uploads and 5 impact requests. It turns "reported" into "measured".
- **Suggested one-line resume bullet:** *Built an on-prem policy intelligence pipeline (FastAPI, Oracle, Qdrant, Neo4j, self-hosted gpt-oss-20b) that converts scanned policies into a clause-level knowledge graph (2.1k+ typed links across ~1.9k clauses) and generates fact-checked change-impact memos, with full step/LLM-call observability.*
