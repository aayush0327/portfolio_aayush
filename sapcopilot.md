# Portfolio Research — Aayush Patel (GenAI / AI Systems Engineer)

> Generated 2026-12-14 from a read-only inspection of the D: drive workspace. No project repository was modified.
> Git history was deliberately **not** used (at your request). Ownership statements rely on (a) your own description of your SAP-platform work, (b) authorship lines inside documentation, and (c) the code itself. Anything else is marked **[NEEDS CONFIRMATION]**.
>
> **Markers used:** [NEEDS CONFIRMATION] · [BENCHMARK REQUIRED] · [PLANNED] · [DEPLOYMENT STATUS UNCONFIRMED] · *(Reported)* = number written in a doc, not reproduced · *(Measured)* = number produced by an evaluation/test artefact in the repo · *(Config)* = a configured value, not a measurement.
>
> **Sanitisation:** no API keys, passwords, tokens, server IPs, private keys or customer company names are reproduced. Several repos contain such material (see §15.3) — keep it out of screenshots and public repos.

---

## Table of Contents

1. [Portfolio Overview](#1-portfolio-overview)
2. [Professional Profile](#2-professional-profile)
3. [Technical Expertise](#3-technical-expertise)
4. [Project Comparison & Ranking](#4-project-comparison--ranking)
5. [BodhaIQ — Complete Case Study](#5-bodhaiq--complete-case-study)
6. [SAP Copilot (AgentSphere) — Complete Case Study](#6-sap-copilot-agentsphere--complete-case-study)
7. [AP Invoice Processing — Complete Case Study](#7-ap-invoice-processing--complete-case-study)
8. [MyBotGini — Complete Case Study](#8-mybotgini--complete-case-study)
9. [On-Premise LLM Inference — Complete Case Study](#9-on-premise-llm-inference--complete-case-study)
10. [DPR Appraisal Platform (PARAKH) — Complete Case Study](#10-dpr-appraisal-platform-parakh--complete-case-study)
11. [Policy Management System — Complete Case Study](#11-policy-management-system--complete-case-study)
12. [Other Discovered Projects](#12-other-discovered-projects)
13. [Architecture Diagrams](#13-architecture-diagrams)
14. [Technical Metrics & Benchmark Evidence](#14-technical-metrics--benchmark-evidence)
15. [Missing Information & Questions for Me](#15-missing-information--questions-for-me)
16. [Portfolio Recommendations](#16-portfolio-recommendations)

---

## 1. Portfolio Overview

### 1.1 Workspace map (what was discovered)

| Requested project | Found? | Location(s) on disk | Notes |
|---|---|---|---|
| BodhaIQ – Enterprise AI OS | ✅ | `D:\bodhaiq\bodhaiq` (backend + frontend + docs), `D:\bodhaiq\auth-service` | `D:\Enterprise AI Operating System\backend` is an empty folder |
| SAP Copilot | ✅ (two generations) | **Gen 1:** `D:\agentsphere\agentsphere-backend` (FastAPI) + `agentsphere-frontend` (Next.js; nginx conf named `staging-sapcopilot`) — `D:\Agentic Ai\agenticai_backend/_frontend` are older copies. **Gen 2:** `D:\agentsphere-mcp` (Node/Express + MCP server) — `D:\mcp-scrub-daddy`, `D:\MCP`, `D:\twinit\AgentSphere-MCP` are copies/forks | Both are branded "AgentSphere" |
| AP Invoice Processing | ✅ | `D:\ap-invoice-processing-middle-layer`, `D:\Vendor Portal\Invoice Processing Extended\vendor-portal-invoice-processing-backend` (also mirrored in `D:\Document processing\document-intelligence-backend`) | Two related systems: S/4HANA middle layer + vendor-portal OCR backend |
| MyBotGini | ✅ | `D:\mybot_backend` (repo name *silverbot* / *ChatGenius*), `D:\mybot_frontend`, `D:\mybot_nlu_service`, `D:\esic_frontend` + `D:\ifpfront` (client-specific MyBotGenie frontends), `D:\Chat bot\*` | Crawling + RAG + workflow chatbot |
| On-Premise LLM Inference (Gemma, vLLM, MI300X) | ⚠️ **Partially** | No serving/benchmark repo found. Only *consumer-side* evidence: `parakh-backend`, `nfl-claims-poc`, `ms-branch`, `mybot_backend`, `esic_frontend/src/app/api/vllm/*` | No vLLM launch flags, ROCm config, MI300X references or TTFT/throughput results exist on this drive |
| DPR / Appraisal Platform | ✅ | `D:\parakh\parakh-backend`, `D:\parakh\parakh-frontend`; earlier DPR crawling data in `D:\Web Crawler` | Large modular monolith with 30+ ADRs |
| Policy Management System | ✅ | `D:\ms-branch` ("MS Policy Platform") | Primary doc is authored by "Aayush" |
| Others | ✅ | `ICD-Management`, `nfl-claims-poc`, `IFP_guids_steps_extractor`, `Mission Vatsalya`, `Chat GMP`, `auto_mail_send`, `dst-es-search`, `daily-goal`, `tally`, `invoice_model` | See §12 |

### 1.2 One-paragraph portfolio thesis

Across the workspace, the consistent pattern is **LLMs embedded in real enterprise systems** — ERP (SAP Business One / S/4HANA / HANA), document pipelines (OCR → structure → validation), and multi-tenant backends with RBAC, credits, audit and observability — rather than standalone chat demos. The strongest portfolio narrative is: *"I build the system around the model: routing, retrieval, tool execution, guardrails, cost control, evaluation and deployment."*

### 1.3 Projects at a glance

| # | Project | Core AI idea | Strongest evidence |
|---|---|---|---|
| 1 | SAP Copilot / AgentSphere | Workflow-first router → text-to-SQL fallback over SAP HANA; MCP tool-calling agent for SAP B1 | `routers/sap_agent.py`, `routers/get_analytics.py`, `services/SQLCorrector.py`, `lib/sql-analyst-agent.mjs`, `lib/ai-credits.mjs` |
| 2 | BodhaIQ | Retrieve top-20 tools from Qdrant → LLM JSON plan → chained execution → grounded synthesis; MCP consumer | `app/api/v1/endpoints/workspace.py`, `app/tools/tool_index.py`, `app/mcp/*` |
| 3 | MyBotGini | Multi-stage, multi-embedding Milvus retrieval + reranker + RAGAS evaluation | `Features/MilvusManager.py`, `Evaluation/results*/` |
| 4 | Policy Management | OCR → dual rule/LLM structuring → clause dependency graph → impact analysis with fact-checked memos; hybrid RAG Q&A | `docs/Policy_Knowledge_Platform_How_It_Works.md`, `modules/aichatbot/*` |
| 5 | PARAKH (DPR appraisal) | Multi-volume OCR ingestion, ontology-driven extraction, knowledge graph, appraisal checks on self-hosted LLMs | `CONTEXT.md`, `docs/adr/*`, `.env.example` LLM notes |
| 6 | AP Invoice Processing | Azure Document Intelligence (prebuilt + custom models) + LLM post-processing + vendor/PO matching + SAP posting | `Features/AzureInvoiceProcessing.py`, `Feature/three_way_matching.py`, `workers/invoice_worker.py` |
| 7 | On-prem LLM inference | Self-hosted gpt-oss-20b / Gemma behind vLLM → LiteLLM gateway | Consumer-side config only |

---

## 2. Professional Profile

> Sources: your existing site data (`D:\portfolio_aayush\site\src\data\site.ts`), your SAP description in this conversation, and the code evidence in this document.

**Name:** Aayush Patel · **Current role:** AI/ML Engineer, Silver Touch Technologies Ltd (2025 – present, per `site.ts`) · **Education:** B.E. Computer Engineering, DEPSTAR (2021–2024), CGPA 8.75 · **Experience:** ~2–3 years practical.

### 2.1 Evidence-backed summary (suggested)

> GenAI engineer who builds complete AI systems for enterprise back-offices. I have designed and shipped a conversational SAP agent that decides between executing a business workflow and answering with generated SQL, built the text-to-SQL pipeline with schema retrieval, HANA-specific post-processing and LLM self-correction, and implemented the credit metering and deployment that let it run per company. I've also worked on tool-planning orchestrators over MCP, multi-stage RAG with measured RAGAS evaluation, and on-prem document-intelligence pipelines running on self-hosted open-weight models.

### 2.2 Claims in your current portfolio that need adjusting

| Claim in `site.ts` / resume | What the code shows | Recommendation |
|---|---|---|
| "Tool discovery and planning engine over **1000+ tools**" (BodhaIQ) | `app/tools/handlers/` has **87** handler modules (62 prefixed `sap_`); the only "1000" in docs is a design note (`docs/md_plans/Automation Agent/...md:296` — "NOT all 1000 tools"). Tool rows live in the DB and could be higher (MCP-synced tools). | **[NEEDS CONFIRMATION]** — query `SELECT count(*) FROM tools` in a real tenant. Until then say "designed to scale to large tool catalogues; retrieves top-20 per query". |
| "**30+ SAP modules** mapped by one agent" (SAP Copilot) | Gen 1 has **10** module prompt folders (`prompts/SAP_module_prompt/{CRM,Finance,Inventory,MRP,Production,Purchase,Sales,Service,Stock,…}`) plus a module/**sub-module** classifier and sub-module RBAC; Gen 2 permission catalogue groups ~150 keys into sections. | **[NEEDS CONFIRMATION]** — if the classifier emits ≥30 sub-modules, phrase as "30+ SAP modules and sub-modules". |
| "LangChain + LangGraph orchestration" (BodhaIQ) | Listed in `docs/ARCHITECTURE.md` stack; the orchestrator inspected (`workspace.py`) is a hand-written plan→execute loop. | Lead with the custom planner; mention LangGraph only if you can point to the file **[NEEDS CONFIRMATION]**. |
| "vLLM on AMD MI300X / ROCm", "TTFT, KV-cache, prefix caching, chunked prefill" | **No** serving config, benchmark script or result file found on this drive. | Keep only if you can produce the benchmark artefacts (§9, §15). |
| "Celery, Dagster" (BodhaIQ) | Listed in stack doc; Dagster ops referenced (`etl/ml_ops.py`). | OK to list as *platform* technologies; confirm your personal involvement. |
| "Docling, Tesseract, PaddleOCR" (Policy) | Policy platform doc and code use **PaddleOCR** via an OCR/layout service; PARAKH has `packages/ocr/docling_client.py` **and** `paddle_client.py`. | Attribute Docling to PARAKH, PaddleOCR to both. Tesseract not verified **[NEEDS CONFIRMATION]**. |
| "Oracle" (Policy) | Confirmed: Oracle 26ai is the system of record (`ms-branch/docs/...How_It_Works.md`). | Keep. |

---

## 3. Technical Expertise

Only technologies with code/config evidence are listed. "Where" points to the strongest evidence.

### 3.1 LLM engineering

| Skill | Evidence |
|---|---|
| Multi-provider LLM abstraction (10 providers) | `agentsphere-backend/services/LLMProviderFactory.py` — openai, azure, anthropic, bedrock, groq, grok, deepseek, gemini, together, qwen |
| Structured JSON outputs / planning prompts | BodhaIQ `workspace.py::_plan` (strict JSON plan with `confidence`, `needs_clarification`); PARAKH `packages/ai/llm_client.py` (JSON-schema-constrained decoding) |
| Self-correcting generation loops | `agentsphere-backend/services/SQLCorrector.py` (3 attempts, failed-attempt history) |
| Agentic tool loops with step caps | `agentsphere-mcp/lib/sql-analyst-agent.mjs` (`MAX_STEPS = 14`, `run_sql` / `show_chart` tools) |
| Query rewriting / enhancement | `SAPTermEnhancer.py` (SAP terminology normalisation), BodhaIQ `_expand_query`, policy chatbot `query_plan.py` |
| Hallucination control | Policy memo statement verification + chatbot `verifier.py`/`sufficiency.py`; MCP write confirmation (`lib/write-confirm.mjs`) |
| Token / cost accounting | `lib/ai-credits.mjs` (fetch/axios metering), BodhaIQ `llm_usage_logs`, AgentSphere per-request token usage |

### 3.2 Retrieval / RAG

| Skill | Evidence |
|---|---|
| Multi-embedding Milvus schema (6 vector fields, HNSW) | `mybot_backend/CLAUDE.md`, `Features/MilvusManager.py` |
| Hybrid dense + sparse with RRF | MyBot (SPLADE + Stella, k=60); Policy chatbot (E5 + Oracle Text, RRF) |
| Reranking & reranker evaluation | MyBot `bge-reranker-v2-m3` evaluated (and found to hurt MRR); Policy `rerank-gov-indic` |
| Retrieval evaluation (Recall@K, MRR, Hit Rate) + RAGAS | `mybot_backend/Evaluation/scripts/*`, results JSON |
| Semantic tool retrieval | BodhaIQ `tool_index.py` (bge-small-en-v1.5 → Qdrant, top-20) |
| Schema/DDL retrieval for text-to-SQL | `VannaQdrantHandler.get_related_ddl()` |

### 3.3 Agents & MCP

| Skill | Evidence |
|---|---|
| MCP **server** (65 SAP B1 tools, stdio) | `agentsphere-mcp/src/server.ts` |
| MCP **client** / consumer (Streamable HTTP, dry-run, tool sync) | BodhaIQ `app/mcp/{base,http_connector,manager}.py`, `tools/handlers/mcp_tool.py` |
| Per-tenant MCP process isolation | `agentsphere-mcp/lib/mcp-pool.mjs` |
| Visual workflow engines with HITL approvals | AgentSphere `optimize_agents/Workflow_Orchestration.py` (46 node agents); BodhaIQ `workflow_engine/*` |

### 3.4 Document AI

Azure Document Intelligence (prebuilt-invoice + custom-trained models), PaddleOCR / PaddleOCR-VL, Docling, GPT-4.1 vision extraction, PyMuPDF, OCR-to-clause alignment.

### 3.5 Backend & platform

FastAPI, Pydantic v2, SQLAlchemy 2 async, Alembic (incl. dual-DB migrations), PostgreSQL 16/17, Oracle 26ai, Hasura GraphQL, Redis (cache + cancellation flags), RabbitMQ, Celery, MinIO, Express/Node 22, Next.js 14–16, Docker Compose, Kong + RS256 JWT, RBAC, OpenTelemetry + Prometheus + Loki + Tempo + Grafana.

### 3.6 ERP

SAP Business One Service Layer (OData, B1SESSION auth), SAP HANA SQL + `sml.svc` semantic views, SAP S/4HANA MIGO/MIRO posting, MSSQL direct read.

---

## 4. Project Comparison & Ranking

### 4.1 Comparison table

| Project | Category | My Role | Main AI Technology | Backend | Complexity | Evidence Available |
|---|---|---|---|---|---|---|
| SAP Copilot (AgentSphere Gen 1 + Gen 2) | Enterprise AI agent / text-to-SQL | **Stated by you:** unified chat (workflow + analytics), text-to-SQL, credit management, deployment | LLM routing, Vanna + Qdrant text-to-SQL, SQL self-correction, MCP tool-calling agent | FastAPI + Hasura + Redis + Qdrant (Gen 1); Express + PostgreSQL 17 + MCP (Gen 2) | Very high | Code, 2 architecture docs, security review, observability stack |
| BodhaIQ | AI operating system / agent orchestration | [NEEDS CONFIRMATION] | Semantic tool retrieval, JSON planner, MCP consumer, workflow engine | FastAPI, PostgreSQL ×2, Redis, Qdrant, MinIO, Kong auth-service | Very high | Code + `docs/ARCHITECTURE.md`, `chat-orchestrator.md`, MCP plans |
| MyBotGini | RAG platform | [NEEDS CONFIRMATION] | 6-embedding Milvus retrieval, RRF hybrid, reranker, RAGAS eval, NLU microservice | FastAPI + Milvus + Hasura; Next.js; NLU FastAPI | High | Code + **measured** evaluation results |
| Policy Management | On-prem document intelligence + RAG + graph | **Doc authored by you**; implementation share [NEEDS CONFIRMATION] | gpt-oss-20b, multilingual E5, reranker, dependency graph, impact analysis, fact-check | FastAPI modular, Oracle 26ai, Qdrant, (Neo4j planned) | High | Code + detailed docs + *reported* metrics |
| PARAKH (DPR) | Document intelligence / knowledge graph | [NEEDS CONFIRMATION] | Self-hosted LLM extraction (Gemma / gpt-oss), OCR adapters, ontology extraction | Modular monolith (DDD), Celery + RabbitMQ, MinIO, Alembic | Very high | Code, 30+ ADRs, runtime findings in `.env.example` |
| AP Invoice Processing | Document AI + ERP integration | [NEEDS CONFIRMATION] | Azure DI prebuilt + custom models, GPT post-processing, rule-based matching | FastAPI + Hasura; RabbitMQ workers; Next.js | Medium-high | Code; no metrics |
| On-prem LLM inference | AI infrastructure | [NEEDS CONFIRMATION] | vLLM / LiteLLM gateway (consumer evidence only) | — | Unknown | **Weak** — no serving repo |

### 4.2 Ranking by portfolio value (GenAI engineer, 2–3 yrs)

1. **SAP Copilot (AgentSphere)** — Only project where *your* contribution is explicitly stated and lines up with specific files. It shows the hard parts interviewers probe: routing between agentic execution and data retrieval, text-to-SQL that survives a real ERP schema (HANA quirks, retries, RBAC), cost control, and deployment. Two generations also show evolution (Python microservice → MCP-based agent with security hardening).
2. **MyBotGini** — The only project with **measured** retrieval and RAGAS numbers, including a negative result (reranker hurt MRR). That honesty is rare and strongly signals engineering maturity.
3. **BodhaIQ** — Best "AI systems" architecture: retrieval-augmented tool selection, JSON planning with variable chaining, MCP consumer with live credential re-fetch, HITL workflow engine. Needs your ownership confirmation and a real tool count.
4. **Policy Management System** — Excellent on-prem, high-stakes design (dual rule/LLM extraction with agreement-based confidence, verified contradictions, fact-checked memos, refusal on insufficient evidence). Your byline on the main doc is good ownership evidence.
5. **PARAKH** — Deepest engineering (DDD modular monolith, ADRs, multi-volume ingestion, ontology extraction) and real production-style LLM latency findings. Rank lower only because ownership is unclear and the README understates scope.
6. **AP Invoice Processing** — Solid, business-legible; less novel AI (mostly managed OCR + rules). Good as a supporting card.
7. **On-prem LLM inference** — Potentially your most differentiating topic, but **currently unsupported by artefacts on this drive**. Either produce benchmarks or fold it into PARAKH/Policy as "integrated with self-hosted models".

---

## 5. BodhaIQ — Complete Case Study

### Version A — Project Card

- **Title:** BodhaIQ — Enterprise AI Operating System
- **One-liner:** A multi-tenant platform where users connect MCP servers and tools, then drive them through a planning chat orchestrator or visual workflows with human approvals.
- **Problem solved:** Putting every tool into an LLM prompt doesn't scale; enterprise automations need planning, data hand-off between steps, approvals and auditability.
- **My contribution:** [NEEDS CONFIRMATION — e.g. "designed the tool-retrieval + planner orchestrator and MCP consumer"]
- **Key technologies:** FastAPI, Qdrant, bge-small-en-v1.5, MCP (Streamable HTTP), PostgreSQL ×2, Redis, MinIO, Kong + RS256 JWT, Next.js 16
- **Verified highlights:**
  1. Semantic tool retrieval: the query is expanded, embedded with `BAAI/bge-small-en-v1.5`, and only the **top-20** tools from Qdrant are offered to the planner (`workspace.py:793`, `tool_index.py:21`).
  2. Strict-JSON planner with `{{step.output}}` variable chaining, a `confidence` score and `needs_clarification` questions (`workspace.py::_plan`).
  3. Remote MCP tools are upserted as ordinary `Tool` rows, and connector credentials are re-fetched live per call, so a rotated token needs no re-sync (`docs/ARCHITECTURE.md §5`, `tools/handlers/mcp_tool.py`).
- **Links:** Demo: `[ADD]` · Source: private `[NEEDS CONFIRMATION]`

### Version B — Full Technical Case Study

#### 1. Overview

- **Category:** Agent orchestration platform / AI operating system.
- **Description:** BodhaIQ describes itself as *"an AI-native operating system for enterprise — natural language queries, domain-specialist agents, automated workflows, and live dashboards across Procurement, Finance, Sales, and Inventory"* (`README.md`). Everything executable is a **Tool** with `inputs_schema`, `outputs_schema`, `execution_type` and `execution_config`; an executor (`app/tools/executor.py`) dispatches to one of 87 handler modules (LLM, MCP, HTTP, SQL, warehouse query, Azure OCR, PDF/Excel, analytics, email, Playwright browser automation, and SAP Business One handlers).
- **Target users:** Business users in finance/procurement/sales/inventory; admins who connect MCP servers and build workflows.
- **Status:** Active development (docs include `docs/remaining_work/remaining.md`, `automation_v2.md`). [DEPLOYMENT STATUS UNCONFIRMED]
- **Technically interesting:** retrieval-augmented tool selection, plan-then-execute with explicit data flow, MCP tools treated as first-class, multi-tenant RBAC through a separate identity service behind Kong.

#### 2. The Problem

- *Verified from docs:* "instead of stuffing every tool into the prompt, the orchestrator embeds the query and pulls the top-20 relevant tools" (`ARCHITECTURE.md §4`) — tool count makes naive function-calling impractical.
- *Verified:* workflows require human approvals, conditions, loops and nested subflows (`workflow_engine/*`).
- *Assumption:* previous automations were hand-coded per integration; business users could not compose them. [NEEDS CONFIRMATION]

#### 3. My Role

[NEEDS CONFIRMATION] — no authorship evidence was found in the repo. Suggested checklist to confirm: orchestrator (`workspace.py`), tool index, MCP consumer, workflow engine, ML/ETL ops (Dagster), auth-service, frontend.

#### 4. Architecture

```mermaid
flowchart TB
    subgraph FE["Next.js 16 frontend (httpOnly cookies, /api proxy)"]
        UI[Workspace chat · Workflow builder · Dashboards]
    end
    KONG["Kong gateway<br/>RS256 JWT verify → X-User-Id / X-Company-Id"]
    AUTH["auth-service (FastAPI)<br/>users · companies · roles · permissions · credits"]
    subgraph API["BodhaIQ backend (FastAPI)"]
        ORCH["Workspace orchestrator<br/>workspace.py"]
        IDX["Tool index<br/>tool_index.py"]
        EXEC["Tool executor<br/>executor.py + 87 handlers"]
        MCPM["MCP manager<br/>app/mcp/*"]
        WF["Workflow engine<br/>walker.py · runner.py"]
        LLMR["llm_inference handler<br/>multi-provider + usage logs"]
    end
    PG[(PostgreSQL 16<br/>app DB + warehouse DB)]
    QD[(Qdrant<br/>tool vectors)]
    RD[(Redis)]
    MN[(MinIO)]
    EXT["User MCP servers · SAP B1 · Microsoft/Google · LLM providers"]
    UI --> KONG --> API
    KONG --> AUTH
    ORCH --> IDX --> QD
    ORCH --> LLMR
    ORCH --> EXEC
    WF --> EXEC
    EXEC --> MCPM --> EXT
    EXEC --> EXT
    API --> PG & RD & MN
```

```mermaid
sequenceDiagram
    participant U as User
    participant O as workspace_chat (SSE)
    participant L as LLM
    participant Q as Qdrant
    participant E as Tool executor
    U->>O: message
    par parallel fan-out (asyncio.gather)
        O->>L: _expand_query (caller=query_expansion)
        O->>O: _load_ms_integrations
        O->>O: _load_sap_credentials
    end
    O->>Q: search_tools(expanded query, top_k=20)
    O->>L: _plan → strict JSON {steps, confidence, needs_clarification}
    alt needs_clarification
        O-->>U: clarification questions (SSE)
    else conversational
        O->>L: _converse
        O-->>U: answer
    else executable plan
        loop each step
            O->>E: execute tool (inputs from {{prev.output}})
            E-->>O: outputs + ToolExecutionLog
        end
        O->>L: _respond (slimmed results)
        O-->>U: Markdown + tables + downloads (SSE)
    end
```

**Components**

| Component | Responsibility | Evidence |
|---|---|---|
| Workspace orchestrator | Session handling, parallel context loading, retrieval, planning, step execution, synthesis, SSE streaming | `api/v1/endpoints/workspace.py` (1,144 lines): `_expand_query`, `_plan`, `_respond`, `_converse`, `workspace_chat`, `_sse` |
| Tool index | Embeds tool name/description/schema text; ensures collection, indexes all, upserts/deletes one, prunes stale points | `tools/tool_index.py` |
| Executor | Validates inputs, picks handler by `execution_type`, writes `ToolExecutionLog` | `tools/executor.py` |
| MCP layer | `build_connector()` is the only transport branch; `MCPConnector` interface; Streamable HTTP implemented | `app/mcp/base.py`, `http_connector.py`, `manager.py` |
| Workflow engine | Graph walk; step types tool/plan, condition, loop, email, script (RestrictedPython), subflow, llm_call; HITL park/resume | `app/workflow_engine/*.py` |
| auth-service | Separate identity DB; issues RS256 JWTs; Kong verifies via JWKS and injects identity headers | `D:\bodhaiq\auth-service\README.md` |

**Key endpoints (by router file):** `workspace.py` (chat stream, `download_report`, `reindex_tools`), `mcp_servers.py` (register/dry-run/sync), `tools.py`, `plans.py`, `automation*.py`, `chat_sessions.py`, `llm_providers.py`, `llm_usage.py`, `analytics.py`, `etl_pipeline.py`, `ml_pipeline.py`, `azure_ocr.py`, `health.py`.

**Auth:** Tokens only in httpOnly cookies; Next.js proxies `/api/auth/*`; Kong verifies tokens so "no downstream service does any token validation" (auth-service README). Multi-tenancy by `company_id` and `require_permission(...)` dependencies (`ARCHITECTURE.md §1`).

**Error handling:** MCP calls wrapped with a 30 s timeout and mapped errors (`ARCHITECTURE.md §5`); workflow runs persist status, config snapshots, timings, errors and tracebacks (`WorkflowRun`, `WorkflowRunStep`).

#### 5. Decisions & Trade-offs

| Decision | Alternatives (stated in docs or implied) | Why | Trade-off |
|---|---|---|---|
| Retrieve top-20 tools before planning | Put all tools in the prompt; native function-calling over full catalogue | Prompt size and selection accuracy degrade with catalogue size (doc §4.1) | Recall risk: a needed tool outside top-20 makes the plan impossible. *Retrospective:* add retrieval evaluation and a "core tools always included" set — `_ensure_core_tools` (`workspace.py:711`) already does this. |
| Local `bge-small-en-v1.5` embeddings | Hosted embeddings | Offline, cheap, fast on CPU | Smaller model → weaker semantics for long tool descriptions. |
| Plan-then-execute (single JSON plan) | ReAct loop (re-plan after each tool) | Predictable, auditable, one planner call | No adaptive re-planning when a step returns unexpected data. |
| MCP tools stored as Tool rows | Separate MCP-only execution path | Planner/workflows stay transport-agnostic | Schema mapping from JSON Schema to `inputs_schema` can lose detail. |
| Live re-fetch of MCP server row per call | Cache connector in memory | Token rotation applies instantly | Extra DB read per call. |
| Identity in a separate service behind Kong | Auth inside main backend | Central token validation, rate limiting | More moving parts; header-trust requires network isolation. |

#### 6. Challenges

| Challenge | Evidence | Solution in code | Further improvement |
|---|---|---|---|
| Startup cost of indexing tools | `tool_index.py` header: `ensure_collection()` "always fast", `collection_empty()` "used by startup check" | Index only when empty; incremental `upsert_one`/`delete_one` on tool change; stale point pruning in `index_all` | Version tool text and skip unchanged embeddings |
| Token bloat in synthesis | `ARCHITECTURE.md §4.4`: large record sets elided from the prompt | `_respond._slim()` | Summarise tables server-side |
| Latency of context loading | `workspace.py:785` | `asyncio.gather(expansion_task, ms_task, sap_task)` | Cache credentials per session |
| Missing inputs | `_plan` prompt rules (`workspace.py:260`) | Ask *all* missing inputs at once with clickable options | — |

#### 7. Implementation

- Planner prompt contract excerpt (`workspace.py` ~L105–131): returns `confidence: 0.0-1.0`, `needs_clarification`, `conversational` flag for small talk.
- Plan parsing: `plan_json = json.loads(result["content"])` (`workspace.py:326`) with logging of confidence/clarify/tools/variables.
- LLM usage: every call (query_expansion, master_planner, master_orchestrator_response, `llm` tool steps) logs provider/model/tokens/cost to `llm_usage_logs` (`ARCHITECTURE.md §4.5, §8`).
- Data: two Alembic trees (`alembic/`, `alembic_warehouse/`); warehouse ~25 analytics tables; Dagster ops for TimesFM/Prophet forecasting, XGBoost churn/vendor scores, scikit-learn anomalies (`ARCHITECTURE.md §7`).
- Deployment: `docker-compose.yml` services `postgres:16-alpine`, `redis:7-alpine`, `qdrant/qdrant:v1.13.6`, `minio`, `backend`, `frontend` on network `bodhaiq_net` shared with the auth-service stack.

#### 8. Results

No metrics found. [BENCHMARK REQUIRED]: tool-retrieval Recall@20 on a labelled query set; plan validity rate (JSON parse + schema + all slugs in retrieved set); end-to-end latency p50/p95 per phase; token cost per conversation.

#### 9. What I Learned *(draft — edit to match your experience)*

- Tool selection is a retrieval problem first, a reasoning problem second.
- Explicit variable chaining (`{{tool.output}}`) makes multi-step plans debuggable and replayable as workflows.
- Treat remote tools as data, not code, so new integrations need no deploy.

#### 10. Technologies

- **Active:** Python 3.12, FastAPI, Pydantic v2, SQLAlchemy 2 async, Alembic, PostgreSQL 16, Redis, Qdrant 1.13.6, sentence-transformers (`bge-small-en-v1.5`), MinIO, official `mcp` SDK (Streamable HTTP), RestrictedPython, Playwright, Azure Form Recognizer, Next.js 16 / React 19 / Tailwind v4 / shadcn, Kong, Docker Compose.
- **Listed in stack doc (verify personal use):** LangChain, LangGraph, Celery, APScheduler, Dagster, TimesFM, Prophet, XGBoost, scikit-learn.
- **Planned:** stdio/SSE MCP transports (`ARCHITECTURE.md §5`); roadmap in `§9`.

#### 11. Further Reading

`README.md`, `docs/ARCHITECTURE.md`, `docs/chat-orchestrator.md`, `docs/MCP_Consumer_Phase1_Plan.md`, `docs/MCP_Consumer_Transport_Types.md`, `docs/frontend-architecture.md`, `auth-service/README.md`. Repository: private (GitLab) — do not link publicly.

---

## 6. SAP Copilot (AgentSphere) — Complete Case Study

### Version A — Project Card

- **Title:** SAP Copilot — Conversational AI Agent Platform for SAP
- **One-liner:** One chat box that decides whether to run a business workflow or answer with live SAP data via generated SQL, with role-based access and per-user AI credits.
- **Problem solved:** SAP users need answers and transactions without knowing transaction codes, table names or SQL, and companies need that access controlled and costed.
- **My contribution (stated by you, matched to code):** unified chat endpoint merging workflow execution and analytics; text-to-SQL pipeline; credit-management system; deployment.
- **Key technologies:** FastAPI, Vanna + Qdrant, SAP HANA, SAP B1 Service Layer, Redis, Hasura/PostgreSQL, Next.js, Node/Express, MCP, Docker, OpenTelemetry
- **Verified highlights:**
  1. Workflow-first router `POST /api/sap_agent` falls back to analytics only when no workflow matches (`routers/sap_agent.py`).
  2. Text-to-SQL with schema retrieval, HANA-specific post-processing, syntax validation and up to **3 LLM self-correction attempts** fed with prior failures (`routers/get_analytics.py`, `services/SQLCorrector.py`).
  3. Credit control at three levels — superadmin → company → user requests/approvals (Next.js `api/credit_management/*`), per-query deduction, and in Gen 2 automatic token metering of every LLM call (`lib/ai-credits.mjs`).
- **Links:** Demo `[ADD]` · Source: private

### Version B — Full Technical Case Study

#### 1. Overview

- **Category:** Enterprise AI agent platform / conversational ERP analytics.
- **Generation 1 — AgentSphere (Python):** FastAPI "Agentic workflow API" (`main.py`) with ~35 routers: workflow chat, analytics (text-to-SQL), SAP agent, document upload/knowledge base, invoice processing, webhooks, LLM configuration, training/similarity, websocket. Frontend: Next.js + Apollo/Hasura, admin and superadmin panels (LLM config, credits, tools, companies, analytics audit, token usage). Workflow engine with 46 node agents (`optimize_agents/agents/*`: SAP Service Layer/Auth, Gmail/Outlook/Teams/Slack, Salesforce/HubSpot/Zendesk, IF/Paths/loops/subflow, approval, code execution, knowledge-base search, etc.).
- **Generation 2 — AgentSphere-MCP (Node):** `chat-server.mjs` (Express, ~7,100 lines) + `src/server.ts` (MCP server, **65 SAP B1 tools**) + 81 controller files + PostgreSQL 17 app DB. Chat engines `standard`, `ai`, `gpt4o`, `db`, `v2` (`ARCHITECTURE.md §6.2`).
- **Target users:** SAP Business One / S/4HANA business users (sales, purchase, finance, inventory, production, service), company admins, platform superadmins.
- **Status:** Gen 1 has staging nginx configs and GitLab CI (`agentsphere-frontend/.gitlab-ci.yml`, `staging-sapcopilot (1).conf`). Gen 2 has a Docker deployment guide and a security review dated 2026-10-22 stating "Not production ready" with a phased remediation plan — several fixes are now present in `lib/` (see §6.6). [DEPLOYMENT STATUS UNCONFIRMED]

#### 2. The Problem

- *Verified:* Users phrase questions in company-specific language ("overdue deliveries", "late shipments") that must be mapped to SAP concepts (`SAPTermEnhancer.py` prompt rules).
- *Verified:* One chat must both *do* things (create documents via workflows/tools) and *answer* things (analytics) — `sap_agent.py` docstring: "Routes to 1. Workflow execution … 2. Data analytics … Fallback if NO workflow found".
- *Verified:* LLM usage must be controlled per user/company (credit tables, HTTP 402 on exhausted budget in Gen 2).
- *Verified:* Data access must respect roles (sub-module access check before SQL generation).
- *Assumption:* prior workflow was manual SAP navigation + analyst-written reports. [NEEDS CONFIRMATION]

#### 3. My Role

Per your description (confirmed against the files below):

| Area | What you stated | Matching evidence |
|---|---|---|
| Unified chat ("merging everything in one chat") | Central decision engine: workflow vs analytics | `agentsphere-backend/routers/sap_agent.py` — `SAPAgentRequest` "Unified request model matching Next.js route.js interface"; Service-Layer fast path; workflow-first; analytics fallback; `/api/sap_agent/cancel` |
| Workflow + analytics | Async workflow execution, RBAC, admin features | `services/workflow.py`, `optimize_agents/Workflow_Orchestration.py`, `get_user_submodules_simple()` check in `get_analytics.py` |
| Text-to-SQL | Domain-aware routing, secure DB interaction | `get_analytics.py`, `VannaQdrantHandler.py`, `SQLCorrector.py`, `SAPTermEnhancer.py`; Gen 2 `analytics-v2.mjs`, `lib/sql-analyst-agent.mjs`, `lib/sql-guard.mjs` |
| Credit management | Credit system | Gen 1: `utils/gql_mutation.py::get_user_balance`, `deduct_user_credit`; `utils/workflow_cost_calculator.py`; frontend `src/app/api/credit_management/*`, `superadmin/creditsmanagement`, `admin/creditsmanagement`, `admin/userTokenUsage`. Gen 2: `lib/ai-credits.mjs` |
| Deployment | Deployment | Gen 1: GitLab CI, PM2 `ecosystem.config.cjs`, nginx confs, observability stack compose; Gen 2: `Dockerfile`, `docker-compose.yml` (db → migrate → app), Alembic `migrations/` |

**Team:** Gen 2 docs reference another developer's local path (`ARCHITECTURE.md §17`), and many modules (OCR agents, MRP, forecasting, ~80 business agents) are likely team work. Which Gen 2 parts are yours is **[NEEDS CONFIRMATION]**. The SVM/TF-IDF SAP classifier service (`CLASSIFIER_URL`, `config/svm_get_data.pkl`) — who trained it? **[NEEDS CONFIRMATION]**

#### 4. Architecture

**Gen 1 — unified routing and text-to-SQL**

```mermaid
flowchart TB
    FE["Next.js frontend<br/>route.js → /api/sap_agent"] --> SA["POST /api/sap_agent<br/>sap_agent.py"]
    SA -->|"db_type = service layer<br/>& no workflow_id"| SL["SAP term enhancer → get_analytics<br/>→ Service Layer V2 pipeline (3-tier)"]
    SA -->|otherwise| WF["ask_query (chat.py)<br/>WorkflowService.check_workflow"]
    WF -->|existing execution| CONT[Resume / continue workflow]
    WF -->|new| VEC["Qdrant workflow candidates (top 3)<br/>+ LLM select_and_extract"]
    VEC -->|match| EXEC["Workflow_Orchestration<br/>cost check → node execution → pause for missing vars"]
    VEC -->|"No workflows found"| AN["Analytics fallback"]
    AN --> ENH[SAPTermEnhancer]
    ENH --> GA["get_analytics.py"]
    subgraph GA_PIPE["get_analytics (HANA path)"]
        T[Translate → English] --> C["SAP classifier service<br/>module / sub_module / confidence"]
        C --> R["RBAC: sub_module ∈ user_submodules?"]
        R --> K["Redis cache lookup"]
        K --> G["Vanna generate_sql<br/>(Qdrant: similar Q-SQL, DDL, docs)"]
        G --> P["post_process_sql_for_hana<br/>validate_sql_syntax"]
        P --> X["run_sql — up to 3 attempts<br/>SQLCorrector on failure"]
        X --> BG["BackgroundTasks: graph + summary,<br/>credit deduction, audit"]
    end
    GA --> GA_PIPE
    X --> HANA[(SAP HANA)]
    BG --> HS[(Hasura / PostgreSQL)]
```

```mermaid
sequenceDiagram
    participant UI as Next.js
    participant SA as /api/sap_agent
    participant WF as chat.ask_query
    participant QD as Qdrant
    participant LLM as LLM (configurable provider)
    participant AN as get_analytics
    participant CL as SAP classifier
    participant RD as Redis
    participant DB as SAP HANA
    UI->>SA: {query, user_id, session_id, connection, llm_config_id, …}
    SA->>WF: QueryRequest
    WF->>QD: workflow candidates
    WF->>LLM: select_and_extract (route.txt)
    alt workflow matched
        WF-->>SA: workflow response
        SA-->>UI: query_type=workflow
    else "No workflows found"
        SA->>LLM: enhance_sap_terms
        SA->>AN: AnalyticsRequest
        AN->>RD: cancel flag? (checkpoints)
        AN->>CL: classify(query in English)
        AN->>AN: sub-module access check
        AN->>RD: cache get
        AN->>LLM: generate_sql (with retrieved DDL / examples)
        loop attempt 1..3
            AN->>DB: run_sql
            alt error and attempt < 3
                AN->>LLM: correct_sql(error, failed history, DDL)
            end
        end
        AN-->>SA: rows + followups + llm_usage
        SA-->>UI: query_type=analytics
        AN->>AN: background graph/summary, credits, audit
    end
```

**Gen 2 — MCP-based agent**

```mermaid
flowchart LR
    B[Browser SPA] -->|x-auth-token| CS["chat-server.mjs (Express)"]
    CS -->|"POST /api/chat<br/>engine = standard|ai|gpt4o|db|v2"| PIPE[Pre-routing → engine]
    PIPE -->|ai / gpt4o| LOOP["runAgentLoop / runGptAgentLoop<br/>Claude or GPT-4o with MCP tools"]
    PIPE -->|db| SQLA["sql-analyst-agent<br/>run_sql / show_chart loop ≤14 steps"]
    PIPE -->|v2| V2["analytics-v2: intent → SQL → execute"]
    PIPE -->|standard| RULES["prompt cache → detectIntent → nlpQuery → MCP"]
    LOOP --> POOL["mcp-pool: one MCP child per SAP connection"]
    POOL --> MCP["dist/server.js — 65 SAP B1 tools (stdio)"]
    MCP --> SLAPI[SAP B1 Service Layer]
    SQLA --> GUARD["sql-guard (single SELECT/WITH,<br/>deny-list tokens)"] --> SAPDB[(MSSQL / HANA read-only)]
    CS --> PG[(PostgreSQL 17)]
    CS -.->|"patched fetch / axios"| METER["ai-credits meter<br/>402 if exhausted"]
    LOOP -.->|write tools| WC["write-confirm: preview → 'yes'"]
```

**Request lifecycle (Gen 1 analytics):** classify → authorise → cache → generate → post-process → validate → execute with retries → format dates/translate → cache (Redis, 2 h per `ANALYTICS_3TIER_GUIDE.md`) → background graph + summary → credit deduction (10 per query per the same guide) → audit insert.

**Important endpoints (Gen 1):** `POST /api/sap_agent`, `POST /api/sap_agent/cancel`, `POST /api/askquery` (workflow chat), `POST /api/get_analytics`, `DELETE /api/analytics/cache/clear`, `/api/llm-config…`, document upload / knowledge import, webhook, websocket. **Gen 2:** `POST /api/chat` (SSE when `stream:true`), `/auth/login`, `/auth/me`, `/api/roles`, `/api/ai-credits`, `/healthz`.

**Auth & RBAC:** Gen 1 — Hasura JWT claims; sub-module permission list per user enforced server-side before SQL. Gen 2 — scrypt passwords, 12 h session tokens, ~150 permission keys = role permissions + per-user overrides (`ARCHITECTURE.md §8`); later hardening modules `lib/{auth-gate,authz,route-permissions,csrf,csp,mfa,login-limiter,password-policy}.mjs`.

**Async/streaming:** FastAPI `BackgroundTasks` for graph/summary/credits; Redis cancel flag checked at multiple checkpoints; websocket router; Gen 2 SSE streaming.

**Observability:** OpenTelemetry spans for every analytics stage (`get_analytics`, `sap.classifier`, `submodule.access_check`, `redis.cache_check`, `sql.generate`, `sql.execution.attempt_N`, `sql.correction`), Loki log handler, Prometheus/Tempo/Grafana compose (`observability_stack/`).

#### 5. Decisions & Trade-offs

| # | Decision | Alternatives | Why chosen | Trade-off / retrospective |
|---|---|---|---|---|
| 1 | **Workflow-first routing**, analytics as fallback | Intent classifier up front; let one LLM decide | Actions are more valuable and must not be mis-answered as data; reuses existing `ask_query` unchanged | Every analytics query pays a workflow-matching cost; fallback detection relies on string matching ("No workflows found"/"Default response") — *retrospective:* return a typed status instead |
| 2 | **Service Layer fast path** | Same pipeline for all connections | SL connections have no SQL schema; skip Vanna/Qdrant entirely | Two analytics code paths to maintain |
| 3 | **Vanna + Qdrant** for text-to-SQL (examples + DDL + docs) | Full schema in prompt; fine-tuned model | SAP HANA schemas are huge; retrieval keeps prompts small and allows per-company/module training (`company_id/module_name/sub_module_name/db_id` scoping in `get_related_ddl`) | Retrieval misses → wrong tables; quality depends on curated Q-SQL pairs |
| 4 | **Classifier before SQL** (external SVM/TF-IDF service) | LLM classification | Cheap, deterministic, lets RBAC run *before* any LLM spend | Unknown module → hard refusal; retraining needed for new phrasing |
| 5 | **Error-driven self-correction (3 attempts)** with failed-history and DDL context | Single attempt; generic retry | DB error messages are precise; "DO NOT generate SQL identical to previous attempts" | Up to 3× LLM cost on hard queries; no semantic check that the result answers the question |
| 6 | **HANA post-processing + syntax validation** before execution | Trust LLM output | LLMs emit Postgres/MSSQL-isms | Regex rules need maintenance |
| 7 | **Redis cache** keyed by query + connection | No cache | Repeat dashboard questions; cost | Key is raw text — paraphrases miss; data staleness up to TTL |
| 8 | **Credits** (Gen 1: fixed deduction per analytics query + workflow pre-execution cost; Gen 2: token-priced USD metering by patching `fetch`/axios) | Per-call manual accounting | Gen 2 comment: ~25 call sites over 3 transports — "Rather than touching every call site, installAiUsageMeter() wraps globalThis.fetch" | Global monkey-patching is implicit; must keep endpoint pattern list in sync |
| 9 | **MCP server for SAP tools** (Gen 2) | Direct HTTP calls inside chat server | Same tools usable from Claude Desktop and the web app | stdio child per connection → process management |
| 10 | **Human write confirmation** | Autonomous writes | 13 write tools post live SAP documents | Extra turn per write; pending state originally in memory |
| 11 | **Alembic-owned schema, app refuses mismatched revision** (Gen 2) | ORM auto-create | Versioned, reproducible per-company deploys | Separate Python migrate image |

#### 6. Challenges

| Challenge | Why | How diagnosed | Solution | Outcome / next |
|---|---|---|---|---|
| SQL fails on HANA dialect | LLM generic SQL | Errors captured per attempt span | `post_process_sql_for_hana`, `validate_sql_syntax`, `SQLCorrector` | [BENCHMARK REQUIRED] success-rate before/after |
| Business vocabulary ≠ SAP vocabulary | e.g. "delivery" vs "goods issue" | Prompt rules list real confusions | `SAPTermEnhancer` rewrites query + returns `term_mapping`; skipped when `@Table` mentions are present to keep symbols | Measure accuracy with/without enhancer |
| Long-running analytics the user abandons | Multi-second LLM + DB work | — | `/api/sap_agent/cancel` sets `cancel:{session_id}` (60 s TTL); checked at checkpoints CP1… | — |
| Multilingual users | Classifier trained in English | — | Always translate to English for classification; translate responses/cached data back | — |
| Credit tracking across many call sites (Gen 2) | ~25 call sites, 3 transports | Code audit | Global fetch/axios meter, pre-call 402 check | Seed prices are placeholders ($2/$4 per 1M) — configure real rates |
| Security gaps (Gen 2) | Prototype grew into product | `SECURITY_REVIEW.md` (2026-10-22): unauthenticated routes, regex SELECT guard, global company-switch state | Tokenising `sql-guard.mjs` (single statement, deny-list incl. `EXEC`, `INTO`, `OPENROWSET`…), `mcp-pool.mjs` (per-company MCP child with minimal env), CSRF/CSP/MFA/login limiter modules | Verify all Phase-0 items are closed; `ARCHITECTURE.md §17` may be stale |

#### 7. Implementation

**Unified router (abridged, `routers/sap_agent.py`):**

```python
response = await ask_query(workflow_request, fastapi_request)
workflow_not_found = (isinstance(response, dict) and response.get('answer') and
    ('No workflows found' in str(response.get('answer', '')) or
     'Default response' in str(response.get('answer', ''))))
if workflow_not_found and not workflow_explicitly_provided:
    if not request.connection or not request.connection.get('connection_id'):
        return {"require_connection": True, "query_type": "analytics", ...}
    enhancement_result = await sap_term_enhancer.enhance_sap_terms(...)
    analytics_response = await get_analytics(analytics_request, background_tasks)
```

**Self-correction prompt context (`services/SQLCorrector.py`):** previous failed attempts are listed with "DO NOT generate SQL identical to previous attempts. Try a different approach", plus "RELEVANT DDL CONTEXT FROM QDRANT".

**Gen 2 SQL guard (`lib/sql-guard.mjs`):** strips comments/strings/quoted identifiers, requires exactly one statement starting with `SELECT`/`WITH`, rejects deny-listed keywords and `XP_`/`SP_` prefixes; documented as "defence in depth only: DB Direct must also use a read-only database login"; shared test vectors with `src/sql-guard.ts`.

**Gen 2 SQL analyst agent (`lib/sql-analyst-agent.mjs`):** provider-agnostic loop with tools `run_sql` and `show_chart`; caps `MAX_STEPS=14`, `MAX_ROWS_TO_MODEL=200`, `MAX_RESULT_CHARS=30,000`, `MAX_CHARTS=3`; 10-minute result cache.

**Credit model (Gen 1, Hasura tables via Next.js routes):** `company_mst.total_credits/used_credits`, `user_mst.available_credit_balance/alloted_credit_balance`, `user_company_credit_transection`, `company_superadmin_credit_transection` with request → approve/reject flows (`credit_management/request_credit_to_superadmin`, `approve_*`, `assign_user_credits`, `get_all_transactions`).

**Deployment:** Gen 1 — Next.js via PM2 + nginx, GitLab CI with email notifications (`sendCiEmail.mjs`), MinIO compose, observability compose. Gen 2 — `node:22-bookworm-slim` + `tini`, healthcheck `/healthz`, one compose project per SAP company: `db (postgres:17)` → `migrate (alembic upgrade head)` → `app`; reverse proxy for TLS; `pg_dump` backups.

#### 8. Results

| Metric | Value | Type | Source |
|---|---|---|---|
| MCP tools exposed | 65 | Code count | `src/server.ts` tool definitions |
| Workflow node agents (Gen 1) | 46 | Code count | `optimize_agents/agents/` |
| LLM providers supported | 10 | Code | `LLMProviderFactory.py` |
| SQL retry budget | 3 attempts | Config | `get_analytics.py` (`max_retries = 3`) |
| Analytics cache TTL | 2 h | Reported | `services/analytics/ANALYTICS_3TIER_GUIDE.md` |
| Credits per analytics query | 10 | Reported | same guide |
| Text-to-SQL accuracy / latency | — | [BENCHMARK REQUIRED] | Per-stage timings already printed as `[TIME LOG]` and OTel spans — export them |

#### 9. What I Learned *(draft)*

- Routing is a product decision: putting workflows first protects users from getting a chart when they asked the system to *do* something.
- Text-to-SQL on ERPs is 30 % generation and 70 % everything around it: vocabulary normalisation, dialect fixes, retries with real error messages, permission checks and caching.
- Cost control must sit below the business code (transport-level metering) or it will be bypassed.
- Security reviews of AI apps mostly find classic web issues — unauthenticated routes, shared global state, regex guards.

#### 10. Technologies

- **Active (Gen 1):** Python, FastAPI, Pydantic, Vanna, Qdrant (+ FastEmbed, `all-MiniLM-L6-v2` ONNX cache), Redis, Hasura GraphQL/PostgreSQL, MinIO, SAP HANA (`hdbcli`), SAP B1 Service Layer, OpenTelemetry/Loki/Tempo/Prometheus/Grafana, Next.js, Apollo, Redux, Recharts, PM2, nginx, GitLab CI, Composio, browser-use.
- **Active (Gen 2):** Node 22, Express, TypeScript, `@modelcontextprotocol` SDK (stdio), PostgreSQL 17 (`pg`), Alembic, Anthropic SDK (`claude-sonnet-4-6` default), Azure Claude / Azure GPT-4o, MSSQL/HANA drivers, Docker.
- **ML:** scikit-learn SVM + TF-IDF classifier (`config/svm_get_data.pkl`).

#### 11. Further Reading

Gen 1: `workflow_routing_flow.md`, `services/analytics/ANALYTICS_3TIER_GUIDE.md`, `ANALYTICS_FLOW.md`, `docs/OBSERVABILITY_*.md`. Gen 2: `ARCHITECTURE.md`, `PROJECT_GUIDE.md`, `SECURITY_REVIEW.md`, `docs/deploy-docker.md`, `DESKTOP_MCP_SETUP.md`, `USER_MANUAL.html`. All private.

---

<!-- CONTINUE -->
