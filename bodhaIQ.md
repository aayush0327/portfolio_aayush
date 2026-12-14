# Portfolio Research — BodhaIQ Enterprise AI Platform (+ Auth Service)

> **Scope:** This document covers the two repositories you nominated: `/home/akshat/bodhaiq` and `/home/akshat/auth-service`. Together they form **one system**. Both were inspected at the code level (backend, frontend, migrations, gateway config, docs, git history).
> **Ownership:** You stated that you built the whole system alone. The git history agrees: 31 of 32 commits in `bodhaiq` and all 16 in `auth-service` are authored under your identity (`aayush.patel` / `Aayush Patel`). The one exception is the empty `Initial commit` in `bodhaiq` (2026-06-04), authored as "Akshat". That looks like repo creation, not code.
> **Evidence markers used:** [NEEDS CONFIRMATION] · [BENCHMARK REQUIRED] · [PLANNED] · [DEPLOYMENT STATUS UNCONFIRMED]
> **Paths:** `bodhaiq/...` and `auth-service/...` are relative to `/home/akshat/`. Line numbers refer to the working tree as of 2026-12-14.
> **Redactions:** I read no secret values and none are reproduced here. Env files, key material, connection strings, internal IPs and the client schema folder are referenced by **name only**.

---

## Table of Contents

1. Portfolio Overview
2. Professional Profile
3. Technical Expertise
4. Project Comparison & Ranking
5. BodhaIQ — Complete Case Study (includes the Auth Service)
6. SAP Copilot — Complete Case Study
7. AP Invoice Processing — Complete Case Study
8. MyBotGini — Complete Case Study
9. On-Premise LLM Inference — Complete Case Study
10. DPR Appraisal Platform — Complete Case Study
11. Policy Management System — Complete Case Study
12. Other Discovered Projects
13. Architecture Diagrams
14. Technical Metrics & Benchmark Evidence
15. Missing Information & Questions for Me
16. Portfolio Recommendations

---

## 1. Portfolio Overview

### What was inspected

| Repository | Path | Size (approx.) | Commits | Period | Author(s) in git |
|---|---|---|---|---|---|
| BodhaIQ platform | `bodhaiq/` | ~32.7k lines Python (backend incl. 82 Alembic migrations, ~90 tool handlers), ~37.2k lines TS/TSX (265 frontend files) | 32 | 2026-06-04 → 2026-10-13 | `aayush.patel` (31), "Akshat" (1 — empty initial commit) |
| Auth Service | `auth-service/` | ~3.3k lines Python (endpoints, core, models, Kong config) + Next.js admin UI | 16 | 2026-07-07 → 2026-07-22 | `aayush.patel` / `Aayush Patel` / `aayus.patel` (all 16) |

Both working trees also contain **uncommitted changes**, and this analysis reflects the working tree, not only the commits:
- `bodhaiq`: 24 modified files plus 2 untracked paths, mainly automation and workflow UI, webhook proxy routes (`frontend/src/app/api/automation/webhooks/`, `frontend/src/lib/webhook-proxy.ts`), `runner.py`, `tool_or_plan_step.py`, `sap_create_sales_order.py`, `Dockerfile`.
- `auth-service`: 7 modified files (`Dockerfile`, `app/core/config.py`, `docker-compose.yml`, `frontend/Dockerfile`, `frontend/next.config.ts`, `kong/*`).

Commit this work so the git history fully reflects what you built.

### One-paragraph summary

BodhaIQ is a multi-tenant **"AI operating system" for companies running SAP Business One**. Users type natural-language requests into a chat workspace. A **Master Orchestrator** then runs a fixed pipeline:

1. expands the query with an LLM;
2. retrieves candidate tools from a **Qdrant** vector index (BGE-small embeddings);
3. asks an LLM for a **JSON execution plan** with variables and `{{tool.field}}` data-flow placeholders;
4. executes the plan step by step against **~90 tool handlers** (SAP Service Layer CRUD, Outlook/Gmail, Azure Document Intelligence OCR, MCP servers, ML predictions, report export to MinIO);
5. streams progress and a synthesized answer to the browser over **Server-Sent Events**.

Around this core sit several more subsystems:

- **No-code workflow engine:** forms, approvals with human-in-the-loop pause/resume, loops, subflows, sandboxed Python script steps, LLM steps, webhooks and schedules.
- **Dagster ETL** from SAP / HANA / SQL sources into a 25-table analytics warehouse.
- **ML pipeline:** TimesFM/Prophet forecasting, IsolationForest anomalies, XGBoost churn and vendor risk, LLM-generated insights, root-cause analysis and recommendations.
- **Separate auth service:** RS256 JWT with JWKS/OIDC discovery, multi-tenant RBAC, fronted by a **Kong** gateway that verifies tokens and injects identity headers.

### Projects you listed vs. what was found

| Project | Status in this research |
|---|---|
| BodhaIQ – Enterprise AI Operating System | **Found** and fully analysed (`bodhaiq/` + `auth-service/`) |
| SAP Copilot | **Not analysed as a separate repo.** BodhaIQ's chat workspace *is* an SAP copilot (≈118 seeded SAP/utility tools; see §5). If a separate SAP Copilot repo exists, it was out of scope. |
| AP Invoice Processing | **Not analysed as a separate repo.** BodhaIQ contains an invoice path (Outlook → Azure `prebuilt-invoice` OCR → LLM extraction → SAP document). See §5.7. |
| MyBotGini | Out of scope (not among the two nominated repos) |
| On-Premise LLM Inference (Gemma / vLLM / MI300X) | Out of scope. **No** vLLM/Gemma/GPU serving code exists in these two repos. |
| DPR / Appraisal Platform | Out of scope |
| Policy Management System | Out of scope |

> Other folders in `/home/akshat` (e.g. `hasura`, `manuscript`, `mcp-scrub-daddy`, `ncd_prod`) were **not** inspected, per your instruction to limit this document to the two repos.

---

## 2. Professional Profile

*Draft, written only from evidence in these two repos. Edit tone and seniority to taste.*

> **GenAI / AI Systems Engineer** who builds complete LLM-powered products end to end: retrieval, planning, tool execution, workflow runtime, data/ML pipelines, auth and gateway, and the UI.
>
> Between June and October 2026 I designed and built **BodhaIQ** alone. It is a multi-tenant enterprise AI platform for SAP Business One users, plus its standalone auth service. The core is a **plan-and-execute LLM orchestrator** with these parts:
> - semantic tool retrieval over a Qdrant index;
> - JSON-mode planning with explicit variable extraction and inter-tool data-flow placeholders;
> - a registry-based executor over ~90 handlers;
> - SSE streaming of each step to a Next.js UI.
>
> I also built:
> - a **client-side MCP integration** that discovers remote MCP tools, syncs them into the vector index and calls them under timeouts;
> - a **graph-based workflow engine** with human approvals, loops, subflows and a RestrictedPython script sandbox;
> - a **Dagster ETL + ML pipeline** (TimesFM/Prophet forecasting, IsolationForest, XGBoost, LLM root-cause/recommendation layers);
> - an **RS256/JWKS auth service** behind Kong, with Redis-cached RBAC.

**Evidence-backed strengths**

- LLM orchestration design: query expansion → retrieval → JSON planning → deterministic execution → grounded synthesis (`bodhaiq/backend/app/api/v1/endpoints/workspace.py`).
- Retrieval engineering for *tools*, not documents. Index hygiene (stale-point pruning, DB liveness filter) and "core tool" injection fix recall gaps (`app/tools/tool_index.py`, `workspace.py::_ensure_core_tools`).
- Multi-provider LLM abstraction: OpenAI, Azure OpenAI and Anthropic, with per-company config, a platform default, and token/cost logging (`app/tools/handlers/llm_inference.py`).
- Enterprise integration depth: SAP B1 Service Layer (login, OData, a self-healing query layer), Microsoft Graph/Outlook, Gmail, Azure Document Intelligence, Playwright, MinIO.
- Platform and backend engineering: FastAPI (async SQLAlchemy), 82 Alembic migrations, a separate warehouse DB, APScheduler, Dagster, Kong declarative config, Docker Compose.

---

## 3. Technical Expertise

Each item below is demonstrated in code. File references are relative to `bodhaiq/backend/` unless prefixed.

| Area | Demonstrated by |
|---|---|
| **LLM orchestration** | `workspace.py`: `_expand_query`, `_plan`, `_respond`, `_converse`, `workspace_chat` (SSE generator) |
| **Prompt engineering / structured output** | `PLANNER_SYSTEM_PROMPT` (`workspace.py:103`): JSON schema, variable rules, placeholder rules, a domain chain (SAP sales order), routing tables, a clarification policy. `response_format=json_object` handling in `llm_inference.py` |
| **Retrieval / embeddings / vector DB** | `app/tools/tool_index.py`: `BAAI/bge-small-en-v1.5` (384-d, normalized), Qdrant `tools` collection (cosine), deterministic point IDs, `index_all` with stale-point pruning, `search_tools` with a status filter and DB liveness check |
| **Agent tool execution** | `app/tools/executor.py`: `_HANDLER_MAP` registry, `_resolve_inputs` (full/inline `{{slug.path}}` and `{{var.x}}` with list indexing), `ToolExecutionLog` |
| **MCP** | `app/mcp/base.py` (`MCPConnector` ABC), `http_connector.py` (Streamable HTTP via official `mcp` SDK), `endpoints/mcp_servers.py` (test/discover/sync), `handlers/mcp_tool.py` (30 s timeout, error wrapping) |
| **Workflow runtime** | `app/workflow_engine/walker.py` (`dispatch_step`, `_MAX_STEPS_PER_WALK = 1000`, approval pause), `runner.py`, `script_step.py` (RestrictedPython) |
| **Data engineering** | `etl/ops.py` (`extract_op`/`transform_op`/`load_op` Dagster ops), `etl/runner.py` (`execute_in_process`), `alembic_warehouse/` (25 tables) |
| **Classical ML / forecasting** | `etl/ml_ops.py`: TimesFM 2.5 200M (zero-shot) with Prophet fallback, IsolationForest, XGBoost with rule-based fallback, model caching |
| **Auth / security** | `auth-service/app/core/security.py`, `keys.py` (RS256, JWKS), `endpoints/oidc.py`, `kong/kong.yml`; `bodhaiq/backend/app/core/permissions.py` (Redis-cached RBAC, fail-closed) |
| **Frontend** | Next.js 16.2.6 / React 19.2 / Tailwind 4 / shadcn / Recharts / TipTap / CodeMirror; SSE consumers in `frontend/src/app/workspace/page.tsx` and the `api/*/stream` routes |
| **DevOps** | Docker Compose (Postgres 16, Redis 7, Qdrant 1.13.6, MinIO, backend, frontend), external `bodhaiq_net` network shared with auth-service and Kong (DB-less) |

---

## 4. Project Comparison & Ranking

### 4.1 Comparison table

| Project | Category | My Role | Main AI Technology | Backend | Complexity | Evidence Available |
|---|---|---|---|---|---|---|
| **BodhaIQ + Auth Service** | Enterprise AI platform / agentic orchestration | Sole designer and developer (per your statement; git agrees) | LLM plan-and-execute orchestrator, Qdrant tool retrieval, MCP client, TimesFM/Prophet/XGBoost/IsolationForest, Azure Document Intelligence | FastAPI, async SQLAlchemy, PostgreSQL ×3 DBs, Redis, Qdrant, MinIO, Dagster, APScheduler, Kong | **Very high** | Full source, 82 migrations, architecture docs and specs, git history. **No tests, no benchmarks.** |
| SAP Copilot | — | — | — | — | — | Not found as a separate repo (functionally inside BodhaIQ) |
| AP Invoice Processing | — | — | — | — | — | Not found as a separate repo (a flow exists inside BodhaIQ) |
| MyBotGini | — | — | — | — | — | Out of scope |
| On-Prem LLM Inference | — | — | — | — | — | Out of scope; no evidence in these repos |
| DPR / Appraisal | — | — | — | — | — | Out of scope |
| Policy Management | — | — | — | — | — | Out of scope |

### 4.2 Ranking

With only one system in scope, the useful ranking is of **the stories inside BodhaIQ**, ordered by portfolio value for a GenAI engineer with 2–3 years of experience.

1. **Master Orchestrator: retrieval-augmented tool planning with SSE streaming.** This is the most "GenAI-engineer" piece: prompt design, JSON planning, data-flow placeholders, tool retrieval, a clarification protocol and streaming UX. There is clear evidence of iteration (agent catalog removed in favour of retrieval; core-tool injection; ghost-tool filtering).
2. **Migration from per-domain agents to a single retrieval-driven orchestrator.** A real architectural decision with a dated artefact (`alembic/versions/0044_drop_agent_tables.py`, 2026-06-29). It reads well in interviews.
3. **MCP client integration.** Topical and well engineered: a transport-agnostic ABC, discovery→catalog→vector sync, live credential re-fetch, and an anyio cancel-scope leak workaround.
4. **Workflow engine with human-in-the-loop and a sandbox.** It shows systems thinking (state machine, pause/resume, audit log, an honest note on sandbox limits).
5. **Auth extraction + Kong gateway.** Shows backend and security maturity: RS256/JWKS, the gateway verifies, services trust injected headers, RBAC cached in Redis and failing closed.
6. **Analytics warehouse + ML pipeline.** Broad, but a weaker story on its own because the labels for XGBoost are rule-derived (see §5.6) and no evaluation numbers are stored in the repo.

---

## 5. BodhaIQ — Complete Case Study

### Version A — Short Project Card

**BodhaIQ — Enterprise AI Operating System for SAP Business One**

- **One-liner:** A multi-tenant platform where business users ask in plain English and an LLM orchestrator plans and executes multi-step operations across SAP, email, OCR, MCP servers and ML models, streaming each step live.
- **Problem solved:** SAP Business One work (sales orders, reports, master data, invoice entry) needs navigating many screens and knowing SAP field names. Cross-system tasks such as "read this invoice email and create the PO" are manual.
- **My contribution:** Designed and built the whole system alone: orchestrator, tool engine (~90 handlers), MCP client, workflow engine, ETL/ML pipelines, auth service + Kong gateway, and the Next.js UI. [Sole authorship per your statement; git history consistent]
- **Key technologies:** Python · FastAPI · OpenAI / Azure OpenAI / Anthropic · Qdrant · BGE-small embeddings · MCP · PostgreSQL · Redis · Dagster · TimesFM / Prophet / XGBoost · Azure Document Intelligence · Kong · Next.js 16 / React 19
- **Three verified highlights:**
  1. Retrieval-driven planning: the user query is LLM-expanded, the top-20 tools are retrieved from Qdrant, and a JSON plan with `{{var.*}}` / `{{tool.field}}` placeholders is resolved at execution time (`workspace.py`, `executor.py`).
  2. MCP client: remote MCP tools are discovered over Streamable HTTP, synced into the tool catalog and vector index, and invoked by the planner like native tools (`app/mcp/*`, `endpoints/mcp_servers.py`).
  3. Separate RS256/JWKS auth service behind Kong; the backend enforces RBAC from a Redis cache refreshed every 12 s that fails closed (`auth-service/`, `app/core/permissions.py`).
- **Links:** Demo: `[DEMO URL — NEEDS CONFIRMATION]` · Source: `[PRIVATE — company GitLab; do not link publicly]`

---

### Version B — Full Technical Case Study

### 5.1 Overview

| Item | Detail |
|---|---|
| **Project name** | BodhaIQ (backend title `"BodhaIQ — Backend API"`, `backend/main.py`) |
| **Category** | Enterprise AI platform: agentic LLM orchestration, workflow automation, analytics/ML, identity |
| **One-line description** | Natural-language operating layer over SAP Business One and adjacent systems, with automation and predictive analytics. |
| **Detailed description** | A multi-tenant web platform with these modules: (1) **Workspace**, a chat in which an LLM orchestrator plans and runs tool chains; (2) **Tools**, a catalog of system, SAP and user-defined tools, including tools imported from MCP servers; (3) **Automation**, a visual workflow/form builder with approvals, webhooks and schedules; (4) **Data**, connectors, an ETL builder and a business-layer mapping into an analytics warehouse; (5) **Intelligence/Analytics**, ML predictions and LLM insights; (6) **Admin/Platform**, LLM provider keys, usage and cost, audit; plus a separate **auth service** handling companies, users, roles, permissions and credits. |
| **Business purpose** | Reduce the manual effort and SAP expertise needed for routine ERP operations and reporting, and add automation and prediction on top of ERP data. [Business framing inferred from README and `docs/md_plans/Enterprise AI Operating System*.md` — NEEDS CONFIRMATION of the actual client/business sponsor] |
| **Target users** | Company admins and business users (sales, purchasing, finance, inventory, service) at SAP B1 customer companies; a platform owner who manages tenants and LLM defaults. Roles: `platform_owner`, `company_admin`, `member` (`auth-service/app/db/models/user.py`). |
| **Main use cases** | Create and validate sales orders; list or report any SAP entity with Excel/PDF export; read emails and PDFs → OCR → extract → create SAP documents; forecasting, anomaly, churn and vendor-risk questions; build approval workflows and public forms; call tools on external MCP servers. |
| **Status** | Active development from 2026-06-04 to 2026-10-13 (last commit message: "working code on server"). Compose overrides reference a specific host's port allocations, which suggests a running server deployment. [DEPLOYMENT STATUS UNCONFIRMED: production vs. internal/staging, number of tenants and users] |
| **Technically interesting because** | (a) Tools are *retrieved*, not hard-wired to agents. (b) Plans are data: they can be saved and replayed with new variables without calling the LLM again (`endpoints/plans.py::run_plan`). (c) MCP tools join the same catalog and index as native tools. (d) One step-execution substrate (`execute_tool`) serves chat, saved plans and workflow steps. (e) Identity is split out behind a gateway that injects identity headers. |

### 5.2 The Problem

**Verified from code and docs**
- SAP B1 Service Layer is OData-based, field names are non-obvious, and the default page size is 20 rows. The code comments say so explicitly (`_sap_report_common.py`: "LLM … often guesses friendly-but-wrong SAP field names"; `sap_service_layer.py`: "raise SAP's default 20-row page size").
- Creating a sales order correctly requires an ordered validation chain: customer → product → inventory → pricing → create → verify. This chain is encoded in `PLANNER_SYSTEM_PROMPT` and enforced by `SAP_CHAIN` skip-on-failure logic (`workspace.py`).
- Invoice and email-driven document entry needs OCR plus field extraction before a business tool can run (`PLANNER_SYSTEM_PROMPT` "PDF / EMAIL RULES"; `handlers/azure_ocr.py` default `prebuilt-invoice`).
- Enterprises need approvals and audit trails around automated actions (`workflow_engine/walker.py` approval/form pause; `workflow_engine/audit.py`; migration `0041_workflow_runs_tasks_audit.py`).

**Assumptions (to confirm)**
- That the previous workflow was manual SAP GUI or web-client entry and spreadsheet-based reporting. [NEEDS CONFIRMATION]
- That a specific customer or internal team requested the platform, and which modules they actually use. [NEEDS CONFIRMATION]
- Without the system: users need SAP field and screen knowledge; cross-system tasks (email → OCR → ERP) stay manual; ERP data is not turned into forecasts or alerts. These consequences are inferred, not measured.

### 5.3 My Role

You stated you built the whole system alone. The repo evidence is consistent with this:

| Area | Evidence of authorship |
|---|---|
| Backend platform, orchestrator, tools, MCP, workflows, ETL/ML | All feature commits in `bodhaiq` are by `aayush.patel` (e.g. `bb6bcb0` "v1 of agent execution and tools", `684db1f` "completed ML pipeline … and workflow engine", `608c567` "added mcp connector and added permission check", `cbec9e0` "added mail read for body and ocr") |
| Frontend (Next.js) | `3e92d5d` "feat: add Next.js frontend (BodhaIQ)", plus later UI commits |
| Auth service + Kong + admin UI | All 16 `auth-service` commits (e.g. `d4aa43b` "First Code working auth service", `e918df8` "updated kong service that will work on all type of services", `5713457` "added role id in jwt token") |
| Auth extraction from the monolith | `bcd7aaa` (2026-07-08) "removed files related auth"; `dab76c9` (2026-07-13) "updated code to use auth service from server"; migration `0052_drop_auth_tables.py` (dated 2026-07-02) |

**Breakdown**
- **Designed:** orchestrator pipeline; the tool data model (`execution_type`, `inputs_schema`/`outputs_schema`, `execution_config`, `endpoint`); the placeholder language; the workflow graph model; the auth/Kong topology; the warehouse schema.
- **Implemented:** everything listed in §5.7.
- **Integrated:** SAP B1 Service Layer, SAP HANA (`hdbcli`), Microsoft Graph (OAuth), Gmail, Azure OpenAI / OpenAI / Anthropic, Azure Document Intelligence, Qdrant, MinIO, Playwright, MCP servers, TimesFM.
- **Optimized:** see §5.6 (parallel fan-out, eager model load, page-size headers, synthesis-prompt slimming, model caching).
- **Deployed:** Docker Compose stacks for `bodhaiq`, `auth-service` and Kong on a shared Docker network. [DEPLOYMENT STATUS UNCONFIRMED: which environment and who operates it]

**Collaboration and gaps [NEEDS CONFIRMATION]**
- The docs folder contains design PDFs and plans (e.g. "Enterprise AI Operating System V1 Design", agent specs). Confirm whether a manager or architect authored any of these, or all were yours.
- A folder of HANA schema/ETL queries for a client system exists under `docs/`. It is named after a person, which suggests someone else supplied the schema.
- `docs/superpowers/` and `frontend/CLAUDE.md` / `AGENTS.md` suggest AI-assisted development tooling. That is fine to mention, but decide how you want to frame it.

### 5.4 Architecture

#### 5.4.1 High-level architecture (as implemented)

```mermaid
flowchart LR
  subgraph Browser
    UI[Next.js 16 app<br/>workspace / automation / data / analytics / admin]
  end

  subgraph FE[Next.js server]
    MW[middleware.ts<br/>cookie-based route guard]
    PX[/api/* route handlers<br/>proxy + httpOnly cookies/]
  end

  subgraph GW[Kong DB-less gateway]
    JWT[jwt plugin RS256<br/>+ pre-function → X-User-* headers]
    RL[rate-limiting 300/min<br/>CORS]
  end

  subgraph AUTH[auth-service FastAPI :8002]
    AAPI[/auth · company · platform · .well-known/]
    ADB[(PostgreSQL<br/>auth DB)]
  end

  subgraph BE[bodhaiq backend FastAPI :8000]
    ORCH[Master Orchestrator<br/>workspace.py SSE]
    EXEC[execute_tool<br/>~90 handlers]
    WF[Workflow engine<br/>walker / runner]
    SCHED[APScheduler<br/>ETL · ML · perms poll]
    ETL[Dagster jobs<br/>ETL + ML]
    PERM[require_permission<br/>Redis cache]
  end

  PG[(PostgreSQL<br/>enterprise_ai_os)]
  WH[(PostgreSQL<br/>enterprise_ai_warehouse)]
  RD[(Redis)]
  QD[(Qdrant<br/>tools collection)]
  MO[(MinIO<br/>uploads / exports)]

  subgraph EXT[External systems]
    SAP[SAP B1 Service Layer]
    HANA[SAP HANA / SQL sources]
    LLM[OpenAI · Azure OpenAI · Anthropic]
    MS[Microsoft Graph / Outlook]
    GM[Gmail]
    AZ[Azure Document Intelligence]
    MCP[Remote MCP servers]
  end

  UI --> MW --> PX --> GW
  GW --> AUTH
  GW --> BE
  AAPI --> ADB
  PERM -- poll /platform/companies/{id}/full-access --> AAPI
  PERM --> RD
  ORCH --> QD
  ORCH --> EXEC
  WF --> EXEC
  EXEC --> SAP & LLM & MS & GM & AZ & MCP & MO & WH
  BE --> PG
  SCHED --> ETL
  ETL --> HANA & SAP
  ETL --> WH
  ETL --> LLM
```

#### 5.4.2 Chat request sequence (Master Orchestrator)

```mermaid
sequenceDiagram
  autonumber
  participant U as Browser (workspace/page.tsx)
  participant N as Next.js /api/workspace/chat
  participant K as Kong
  participant B as workspace_chat (FastAPI)
  participant R as Redis (perms cache)
  participant L as LLM provider
  participant Q as Qdrant
  participant S as SAP Service Layer
  participant X as execute_tool + handlers
  participant P as Postgres

  U->>N: POST message (+history, session_id)
  N->>K: forward with Bearer (from httpOnly cookie)
  K->>K: jwt plugin verifies RS256, exp<br/>pre-function sets X-User-Id/Role/Company/Role-Id
  K->>B: POST /api/v1/workspace/chat
  B->>R: require_permission("access:ai")
  B->>P: get/create ChatSession, save user msg
  B-->>U: SSE session, thinking
  par parallel fan-out (asyncio.gather)
    B->>L: _expand_query (temp 0.1, 120 tok)
    B->>P: _load_ms_integrations
    B->>S: _load_sap_credentials → POST /b1s/v1/Login
  end
  B->>Q: search_tools(expanded, top_k=20, status=active)
  B->>P: liveness filter (drop ghost tools)
  B->>B: _ensure_core_tools (report/export/llm_inference)
  B-->>U: SSE thinking "Planning…"
  B->>L: _plan (JSON mode, temp 0.2, 2000 tok, last 6 turns)
  alt conversational / no plan
    B->>L: _converse
    B-->>U: SSE message, done
  else needs_clarification
    B-->>U: SSE clarification_needed (questions+options), done
  else plan
    B-->>U: SSE plan (steps, variables, reasoning)
    loop each step (sequential)
      B-->>U: SSE tool_call
      B->>X: execute_tool(tool_id, inputs, shared, variables)
      X->>X: _resolve_inputs {{var.x}} / {{slug.path}}
      X->>S: handler call (or Graph / OCR / MCP / MinIO …)
      X->>P: ToolExecutionLog
      B-->>U: SSE tool_result (success / error / skipped)
    end
    B-->>U: SSE table_data / download
    B->>L: _respond (slimmed results, temp 0.3)
    B-->>U: SSE message
    B->>P: save assistant msg (+meta)
    B-->>U: SSE done
  end
```

#### 5.4.3 Component-by-component

| Component | Responsibility | Key files |
|---|---|---|
| **Next.js app** | UI and server-side proxy. Tokens live only in httpOnly cookies; a non-httpOnly `user_role` cookie is used solely for routing. `middleware.ts` gates `/platform` (platform_owner), `/admin` (company_admin) and app pages. | `frontend/src/middleware.ts`, `frontend/src/app/api/**`, `frontend/src/app/api/auth/login/route.ts` |
| **Kong (DB-less)** | Single entry point. The `jwt` plugin verifies RS256 using the issuer's public key (`key_claim_name: iss`). A Lua `pre-function` decodes claims into `X-User-Id`, `X-User-Role`, `X-Role-Id`, `X-Company-Id`, `X-Token-Scope`. Separate unauthenticated routes exist for OAuth callbacks, webhooks (identity headers stripped) and one internal user-display lookup. Global CORS and `rate-limiting` (300/min, 5000/h, local policy). | `auth-service/kong/kong.yml` |
| **auth-service** | Registration and login (bcrypt), RS256 access + refresh JWT, refresh-token hash stored per user, logout revokes, OIDC discovery + JWKS. Companies, roles, permissions, platforms/services, user-app access, credits. | `auth-service/app/core/{security,keys}.py`, `app/api/v1/endpoints/{auth,oidc,company,platform}.py` |
| **Identity in backend** | `get_current_user` trusts Kong-injected headers (zero crypto on the request path). A dev fallback decodes a Bearer token locally. | `bodhaiq/backend/app/api/v1/deps.py` |
| **RBAC** | `require_permission("access:ai" / "access:workflow" / "access:tools" / "access:automation")` reads `perms:{company_id}` from Redis. Cache misses trigger a fetch, and failures return **403 (fail closed)**. APScheduler refreshes all tracked companies every 12 s. | `app/core/permissions.py`, `app/scheduler.py` |
| **Master Orchestrator** | Query expansion → retrieval → planning → sequential execution → synthesis, all streamed as SSE events. | `app/api/v1/endpoints/workspace.py` |
| **Tool index** | Embeds `name. description. category. tags` with BGE-small; Qdrant cosine collection `tools`; MD5-derived stable point IDs; prune and liveness guards. | `app/tools/tool_index.py`, `app/tools/sync.py` |
| **Tool executor** | Loads the `Tool` row, dispatches by `execution_type` via `_HANDLER_MAP`, resolves placeholders, stores outputs in `SharedState`, writes `ToolExecutionLog`. | `app/tools/executor.py`, `app/tools/shared_state.py` |
| **Handlers (~90)** | SAP (sales/purchasing documents, master data, inventory, production, BOM, finance, service management, reporting/export); LLM; OCR; PDF; Excel; email fetch/send; HTTP; SQL; JSON transform; math (`simpleeval`); embeddings; Playwright browser; MCP; warehouse/ML readers; insight generation. | `app/tools/handlers/*.py` |
| **MCP client** | Server registry, test, discovery, and sync into the `tools` table plus Qdrant; runtime calls via `mcp_tool`. | `app/mcp/*`, `endpoints/mcp_servers.py`, `handlers/mcp_tool.py` |
| **Workflow engine** | Graph of steps and edges with triggers (`submit_form`, `api_trigger`, `wait_for_event`, `schedule`, `subflow`). Step types: form, approval, email, tool_or_plan, subflow, loop, script_task, llm_call, condition/branch, placeholder. Runs pause at `waiting` for human tasks; the audit log records each event. | `app/workflow_engine/*`, `app/db/models/workflow*.py`, `endpoints/automation*.py` |
| **Scheduler** | APScheduler `AsyncIOScheduler`: per-pipeline ETL and ML cron/interval jobs, plus the permission poller. Sync Dagster work is pushed to a `ThreadPoolExecutor(max_workers=4)`. | `app/scheduler.py` |
| **ETL** | Dagster `extract_op → transform_op → load_op`, run with `execute_in_process`. Stage progress is written to the DB and streamed to the UI. | `etl/ops.py`, `etl/jobs.py`, `etl/runner.py` |
| **ML pipeline** | Dagster `ml_prediction_job`: 4 feature ops → forecast → anomaly → vendor score → churn → risk → LLM insights → root cause → recommendations (strictly sequential). | `etl/ml_jobs.py`, `etl/ml_ops.py` |
| **Storage** | Postgres `enterprise_ai_os` (app), Postgres `enterprise_ai_warehouse` (25 analytics tables), auth DB, Redis, Qdrant, MinIO (`bodhaiq-uploads`). | `docker-compose.yml`, `alembic*/` |

#### 5.4.4 Request lifecycle walkthrough ("create a sales order for customer X, item Y, qty 20")

1. The browser posts to the Next.js route `/api/workspace/chat`, which forwards to Kong with the access token from the httpOnly cookie.
2. Kong verifies the RS256 signature and `exp`, then injects `X-User-*` headers and routes `/api/v1/workspace` to the backend.
3. `workspace_chat` (`workspace.py:738`) checks `access:ai` via the Redis permission cache, persists the session and user message, and emits `session` / `thinking`.
4. **Parallel fan-out:** LLM query expansion (it lists implicit steps such as customer validation, inventory check and pricing), Microsoft integrations load, and SAP login (`POST /b1s/v1/Login` → `SessionId`). All three run via `asyncio.gather`, each with its own DB session, because one `AsyncSession` cannot be shared across tasks (documented in the `_load_sap_credentials` docstring).
5. `search_tools` retrieves the top 20 active tools. Ghost tools are dropped, then core reporting tools and `llm_inference` are appended.
6. `_plan` sends tool summaries (inputs/outputs only), today's date, the message and the last 6 turns. The JSON plan comes back with `variables` (`card_code`, `item_code`, `quantity`) and steps following the 6-step SAP chain, using `{{sap_get_pricing.unit_price}}`.
7. Plan slugs are validated against the retrieved set; unknown slugs are dropped. The `plan` event is streamed.
8. Steps execute sequentially. If any SAP-chain step fails, the remaining chain steps are marked `skipped` instead of executed.
9. List results are emitted as `table_data`; exports become `download` cards that point at a same-origin proxy (`/api/workspace/download`), not raw MinIO URLs.
10. `_respond` writes a Markdown answer from slimmed results (record arrays and URLs are collapsed). The assistant message and its render metadata are persisted, then `done` is sent.

#### 5.4.5 Important API endpoints

All bodhaiq routes are mounted under `/api/v1` (`app/api/v1/router.py`).

| Endpoint | Responsibility |
|---|---|
| `POST /workspace/chat` | Master Orchestrator; SSE stream |
| `GET /workspace/download` | Same-origin proxy streaming exported files from MinIO |
| `POST /workspace/reindex-tools`, `POST /tools/reindex-embeddings` | Rebuild the Qdrant tool index |
| `GET/POST/PATCH/DELETE /workspace/sessions[...]` | Chat history sessions |
| `POST /plans`, `POST /plans/{id}/run` | Save a plan; replay it with new variables (SSE, no LLM planning) |
| `GET/POST/PUT/DELETE /tools[...]`, `POST /tools/test-execution`, `POST /tools/{id}/execute` | Tool catalog CRUD, draft testing, direct execution |
| `POST /mcp/servers`, `POST /mcp/servers/test`, `GET /mcp/servers/{id}/tools`, `POST /mcp/servers/{id}/sync-tools` | MCP registry, dry-run test, discovery, catalog sync |
| `/automation/*` (workflows, forms, `forms/generate`, runs, tasks, lookups, webhooks) | Workflow builder and runtime. Webhooks are authenticated by `X-Webhook-Secret` using `hmac.compare_digest` (`automation.py:1775`) |
| `/data/*` | Data sources, schema introspection, connector configs and mappings, ETL pipelines, ML pipeline, warehouse tables, analytics KPIs |
| `/llm-providers/*`, `/llm-usage/*` | Provider config (key masked to last 4 chars), connectivity test, token/cost reporting |
| `/integrations/*` | Microsoft / Google OAuth connect and callbacks |
| `/platform/azure-ocr/*` | OCR test endpoint |
| auth-service: `/api/v1/auth/{register,login,refresh,logout,me,change-password}`, `/.well-known/{openid-configuration,jwks.json}`, `/api/v1/company/*`, `/api/v1/platform/*` | Identity, tenant admin, platform-owner admin |

### 5.5 Decisions & Trade-offs

> "Alternatives" are listed only where the repo shows they were actually built, documented or replaced. Items labelled **Retrospective** are my recommendations, not things you evaluated.

**D1. Per-domain agents → one retrieval-driven Master Orchestrator**
- *Problem:* routing requests to the right capability as the tool count grew.
- *Alternatives actually present:* an agent catalog with agent→tool mappings (`0020_create_agent_catalog.py`, `0022_seed_sales_order_agent.py`, `0027_seed_analytics_agent.py`, `0030_fix_agent_routing_descriptions.py`) and a LangGraph sales-order agent design (`docs/md_plans/Automation Agent/SALES_ORDER_AGENT_LANGGRAPH_ARCHITECTURE.md`).
- *Chosen:* drop the agent tables (`0044_drop_agent_tables.py`: "The Master Orchestrator replaces all agent-based routing. Tools are now discovered via Qdrant vector search").
- *Why:* new tools (including MCP imports) become usable by being indexed, with no agent assignment; cross-domain requests (email → OCR → PO) do not cross agent boundaries.
- *Pros:* one code path; the catalog scales; MCP tools are first-class.
- *Cons:* retrieval recall becomes a single point of failure (mitigated by `_ensure_core_tools`); domain logic moves into one large prompt.
- *Note:* `langchain`, `langgraph` and `celery` remain in `requirements.txt` but are **not imported anywhere** in `backend/app` or `backend/etl`.

**D2. Plan-then-execute (single JSON plan) vs. iterative tool-calling loop**
- *Chosen:* one planner call produces the whole plan. Steps run deterministically, and data flow uses placeholders resolved by `_resolve_inputs`.
- *Pros:* plans are inspectable (streamed to the UI), **savable and replayable** without the LLM (`plans.py::run_plan`), and cheaper (2 small calls + 1 plan call + 1 synthesis call per turn).
- *Cons:* no re-planning when a step returns something unexpected; errors only surface in synthesis.
- *Retrospective:* add a bounded re-plan on step failure, and validate inputs against `inputs_schema` before execution.

**D3. Query expansion before retrieval**
- *Problem:* user phrasing ("make an order for C1000") misses implicit prerequisite tools.
- *Chosen:* an LLM rewrites the request into technical operation terms, using few-shot examples in `EXPANSION_PROMPT`, with fallback to the raw message on failure.
- *Trade-off:* one extra LLM round-trip per turn (run in parallel with credential loading to hide the latency).

**D4. Embedding model & vector DB: BGE-small (local) + Qdrant**
- *Chosen:* `BAAI/bge-small-en-v1.5`, 384-d, normalized, on CPU. The model is baked into the Docker image at build time and the container runs with `HF_HUB_OFFLINE=1`. Qdrant 1.13.6 is used with a cosine collection.
- *Why (from code):* no outbound calls at runtime; the model is preloaded at startup to avoid first-request load time (`main.py` lifespan).
- *Pros:* zero per-query embedding cost; data stays local.
- *Cons:* an English-only, small model; the corpus is short tool descriptions, so quality depends heavily on description writing (hence `docs/tools/how-to-write-tool-descriptions.md` and migration `0046_enrich_tool_descriptions.py`).
- *Note:* `search_tools` accepts `company_id` but filters only on `status`. Tenant scoping of tools in retrieval is **not** enforced at the vector level.

**D5. Multi-provider LLM abstraction with per-company config**
- *Chosen:* `LlmProviderConfig` rows per company, plus a platform default (`is_default`). `call_llm` supports `openai`, `azure_openai` and `anthropic`. The enum also lists Bedrock, DeepSeek, Groq, Grok, Gemini, Together and Qwen, but `call_llm` raises `Unsupported LLM provider` for those.
- *Pros:* tenants bring their own keys; usage and cost are logged per call (`LlmUsageLog`, `estimate_cost` prefix-matches deployment names to a pricing table).
- *Cons:* no streaming of tokens from the LLM (SSE streams *steps*, not tokens); no retry or backoff; no model routing by task beyond the planner/expansion/synthesis temperature settings.

**D6. Identity as a separate service behind Kong**
- *Problem:* auth lived in the monolith (migrations `0001`–`0008`), and multiple apps were planned (`Platform` / `UserAppAccess` / `aud` claim).
- *Chosen:* extract auth to `auth-service` (`0052_drop_auth_tables.py`); use RS256 so only the issuer holds the private key; Kong verifies and injects headers; services do no crypto.
- *Pros:* one place for tokens and RBAC; cheap per-request auth in services; JWKS enables key rotation.
- *Cons:* services trust headers, so any path that bypasses Kong is a risk (see §5.6 C7); permissions are polled rather than pushed (12 s staleness window).

**D7. Synchronous Dagster jobs in a thread pool rather than a worker queue**
- *Chosen:* `execute_in_process` inside `ThreadPoolExecutor` (4 workers for the scheduler, 2 for manual ML runs). Ops use sync psycopg2 and sync LLM SDKs "to avoid cross-event-loop issues" (`etl/ops.py`, `etl/ml_ops.py` docstrings).
- *Pros:* no extra broker or worker deployment; a simple dev loop.
- *Cons:* jobs die with the API process, so `main.py::_cleanup_orphaned_runs` marks them failed on restart; no horizontal scaling.
- *Retrospective:* move to Celery/RQ/Arq or a Dagster daemon once multiple tenants run heavy ML jobs.

**D8. Workflow script steps: RestrictedPython in a thread vs. subprocess isolation**
- *Chosen:* RestrictedPython with a 5 s wait timeout and a dedicated 4-thread pool. The docstring explicitly accepts that CPU-bound infinite loops cannot be killed (`script_step.py`).
- *Trade-off:* lightweight and testable, but not a true sandbox kill-switch. This is honestly documented, which makes it good interview material.

**D9. Forecasting: zero-shot foundation model first, classical fallback**
- *Chosen:* TimesFM 2.5 200M (`max_context=512, max_horizon=30`) when available, otherwise Prophet. Prophet cross-validation is skipped when TimesFM is used ("would add ~7 min for no benefit", code comment in `forecast_op`).
- *Cons:* without CV the TimesFM forecasts have **no stored accuracy metric**.

### 5.6 Challenges

| # | Issue | Why it happened | How diagnosed / evidence | Solution implemented | Outcome | Further improvement |
|---|---|---|---|---|---|---|
| C1 | **Retrieval misses reporting tools** for some phrasings; the planner then fell back to `warehouse_query` and asked users about warehouse tables | Semantic search on short descriptions has blind spots | Comment above `_CORE_TOOL_SLUGS` (`workspace.py` ~L700) | `_ensure_core_tools` always appends `sap_generate_report`, `sap_generate_dashboard`, the export tools and `llm_inference`; the planner prompt forbids asking "which tool/table" | Deterministic SAP listing/reporting [effect not measured] | Hybrid BM25 + vector retrieval; a labelled retrieval eval set (recall@k) [BENCHMARK REQUIRED] |
| C2 | **Ghost tools**: the planner chose tools that no longer existed, so the executor failed with "Tool not found" | Qdrant points outlived deleted/deactivated DB rows (e.g. MCP re-sync) | Comments in `tool_index.py::index_all` and `search_tools` | Stale-point pruning during `index_all` (scroll + diff) and a DB liveness filter on every search | Planner only sees live tools | Transactional outbox for index sync |
| C3 | **LLM guesses wrong SAP field names** in `$select`/`$filter` | LLM-built OData queries | `_sap_report_common.py` docstring | Alias remapping, then up to **5 attempts** that parse `Property 'X' … is invalid`, drop/remap the field and retry (`query_entity`); `MAX_COLS = 15` and per-entity default `$select` | Ad-hoc reports degrade gracefully instead of failing | Feed SAP `$metadata` field lists into the planner context |
| C4 | **MCP SDK cancel-scope leak**: a failed connection surfaced later as a bare `CancelledError` on an unrelated `await` (e.g. `db.commit()`) | The anyio task group inside `streamablehttp_client` tracks cancel scopes against the caller's task | Long docstring in `mcp_servers.py::_connect_and_list_tools` | Run connect/list in a dedicated `asyncio` task + `shield` + `wait_for(15 s)`; in `mcp_tool`, `task.uncancel()` and wrap errors with type and tool name; 30 s `anyio.fail_after` | Connection failures become actionable `ConnectionError`/`ValueError` messages | Connection pooling and health checks per server (Phase 1 plan says short-lived connections only) |
| C5 | **Concurrent use of one `AsyncSession`** raised "concurrent operations are not permitted" | `asyncio.gather` fan-out shared the request session | `_load_sap_credentials` docstring | Each parallel task opens its own `AsyncSessionLocal()` | Parallel expansion + credential load works | — |
| C6 | **Synthesis prompt bloat and echoing** of large tables and signed URLs | Tool outputs contain full record arrays | `_respond::_slim` | Collapse arrays/rows/URLs to placeholders; the UI renders tables and downloads directly from SSE events | Smaller synthesis prompts [token savings not measured — BENCHMARK REQUIRED] | Token budgeting per tool output |
| C7 | **Header-trust boundary** | The backend accepts `X-User-*` headers as identity | `deps.py::get_current_user`; compose publishes backend port `8010:8000` on the host | Kong strips identity headers on the webhook route | Partially mitigated | Do not publish the backend port; verify a gateway-signed header or the JWT in the service; strip client-supplied `X-*` on all Kong routes. Note that Kong's `pre-function` only *sets* headers for claims present in the token, so a client-supplied `X-Role-Id` would survive if the token lacked `role_id` |
| C8 | **Refresh-token endpoint bug (found during this review)** | `auth.py::refresh` calls `_build_tokens(user)` without the required `role` argument (`auth.py:318` vs. signature at `:215`) | Static reading of code; present since the first commit `d4aa43b` | — | `POST /auth/refresh` will raise `TypeError` → HTTP 500. The Next.js refresh route then clears cookies, so users are logged out when the access token expires | Pass `role` (and app scope), and add a test. [NEEDS CONFIRMATION: have you seen this in practice?] |
| C9 | **Orphaned ETL/ML runs after restarts** | Jobs run in-process | `main.py::_cleanup_orphaned_runs` | Mark `running`/`pending` runs failed on startup ("Interrupted by server restart") | Consistent UI state | External worker queue |
| C10 | **Event-loop conflicts in Dagster ops** | Dagster ops ran inside a thread pool under FastAPI's loop | Docstrings in `etl/ops.py`, `etl/ml_ops.py::_call_llm_json` | Fully synchronous ops (psycopg2, sync OpenAI/Anthropic clients) | Stable execution | — |
| C11 | **Slow PyPI link / no outbound HF access on the server** | Host network constraints | `backend/Dockerfile` comments; `docker-compose.override.yml` (MinIO tag unavailable → locally loaded image) | `PIP_DEFAULT_TIMEOUT=300`, retries, and the embedding model baked in at build time with `HF_HUB_OFFLINE=1` | Reproducible builds on the target host | Private package mirror |
| C12 | **Multiple Microsoft accounts per user** | Ambiguous which mailbox to use | `ms_token.MSAccountSelectionRequired`, workspace Step 3–4 | Pick the account by email mentioned in the conversation; otherwise ask via a clarification card and recover the original intent on the next turn | Multi-account email flows work | — |

Remaining-work notes from the author (`docs/remaining_work/remaining.md`): "Add limits to chat history", "make Procurement Agent same as sales agent", "pass 1st tool's output in 2nd tool" (now implemented via placeholders), "not asking all questions in one go" (now addressed by the planner rule "list ALL missing business inputs at once").

### 5.7 Implementation

#### 5.7.1 Orchestrator (`backend/app/api/v1/endpoints/workspace.py`, 1,144 lines)

- `_sse(event_type, data)` emits the event types `session`, `thinking`, `plan`, `tool_call`, `tool_result`, `clarification_needed`, `table_data`, `download`, `message`, `error`, `done`. `StreamingResponse` sets `X-Accel-Buffering: no` so proxies don't buffer.
- LLM call settings:

| Call | Temperature | Max tokens | Format |
|---|---|---|---|
| `_expand_query` | 0.1 | 120 | text |
| `_plan` | 0.2 | 2000 | `json_object` |
| `_respond` | 0.3 | default | Markdown |
| `_converse` | 0.5 | 400 | text |

- **Context management:** the last 6 history turns go into the planner and converse prompts; tool summaries include only name, description, inputs and outputs (no full schemas).
- **Hallucination controls:**
  - plan slugs are validated against the retrieved set;
  - "use ONLY tools from the provided list";
  - business values become explicit `variables` instead of literals;
  - runtime values must be placeholders ("NEVER guess runtime values");
  - today's date is injected;
  - SAP-chain short-circuit on failure;
  - the synthesis prompt is told not to mention internal tool names.

Planner contract (excerpt from `PLANNER_SYSTEM_PROMPT`):

```text
Respond ONLY with valid JSON:
{ "confidence": 0.0-1.0, "conversational": false, "needs_clarification": false,
  "clarification_questions": [], "variables": [{ "name", "label", "value", "description" }],
  "plan": [{ "tool_id", "tool_slug", "tool_name",
             "inputs": { "field": "{{var.snake_case_key}} or {{other_tool_slug.output_field}}" } }],
  "reasoning": "one sentence" }
```

#### 5.7.2 Data-flow placeholders (`backend/app/tools/executor.py::_resolve_inputs`)

```python
_FULL   = re.compile(r'^\{\{([\w]+)\.([\w.]+)\}\}$')   # whole value → typed value (e.g. 45.0)
_INLINE = re.compile(r'\{\{([\w]+)\.([\w.]+)\}\}')      # inside strings → str()
# "var" prefix → plan variables; otherwise shared.outputs[slug] walked by path,
# with integer segments indexing lists: {{outlook_email_fetch.emails.0.attachments.0.contentBytes}}
```

This decision is why plans are replayable: the plan stores references, not values. `llm_inference.run` lifts the top-level keys of a JSON-mode response into outputs, so `{{llm_inference.card_code}}` resolves without a transform step.

#### 5.7.3 Tool engine

- `Tool` rows carry `execution_type`, `execution_config`, `endpoint`, `inputs_schema`, `outputs_schema`, `category`, `tags`, `status` and `company_id`. Tools are seeded by migrations `0019`, `0024`, `0060`–`0074`: ≈118 unique slug literals across migrations. The live catalog size needs a DB count [NEEDS CONFIRMATION].
- Generic SAP handlers are parameterised by `tools.endpoint` (e.g. `sap_document_create` serves Quotations, Orders, DeliveryNotes, Returns, Invoices, CreditNotes and DownPayments).
- `sap_service_layer.run` builds `/b1s/v1/{resource}` with the `B1SESSION` cookie, a 30 s timeout and optional `Prefer: odata.maxpagesize` headers. Note: `verify=False` (TLS verification disabled).
- `ToolExecutionLog` records inputs, outputs, status, error and `execution_time_ms` for every call. Log failures never break execution.
- The `/tools/test-execution` path runs draft configs through the same handlers without persisting them (`app/tools/test_execution.py`).

#### 5.7.4 MCP (`backend/app/mcp/`)

- `MCPConnector` ABC (`connect`, `disconnect`, `list_tools`, `call_tool`; async context manager). `build_connector()` is the only transport branch; **only `streamable_http` is implemented** (STDIO is noted as "later").
- `HTTPConnector` uses `mcp.client.streamable_http.streamablehttp_client` + `ClientSession.initialize()`. It prefers `structuredContent`, then joined text blocks.
- Sync: discovered tools become `Tool(execution_type="mcp_tool", execution_config={mcp_server_id, remote_tool_name})`, with JSON Schema mapped to the internal `inputs_schema` (`_map_json_schema_to_inputs`), then `sync_upsert` to Qdrant.
- Auth: a bearer token is stored on the server row and turned into headers (`_headers_from_token`). Headers are re-read at call time so rotation takes effect immediately.
- The Phase 1 plan (`docs/MCP_Consumer_Phase1_Plan.md`) scoped "connectivity and discovery only". The code goes further and implements execution, i.e. Phase 2 behaviour.

#### 5.7.5 Workflow engine (`backend/app/workflow_engine/`)

- `walker.dispatch_step` walks the graph from the current run step with a `_MAX_STEPS_PER_WALK = 1000` guard.
  - **form/approval:** creates a `WorkflowTask` (with resolved assignees) and sets `run.status = waiting`. `runner.advance_run` resumes when the task resolves.
  - **email, tool_or_plan** (runs a tool or a saved plan through `execute_tool`), **subflow**, **loop**, **script_task**, **llm_call** (via `call_llm`, `caller="workflow_llm_call"`), **condition/branch** (via edge labels).
  - Each step writes outputs into `run.context["step_outputs"]` and emits audit events (`log_event`).
- Triggers: `submit_form`, `api_trigger` (webhook with HMAC-compared secret), `wait_for_event`, `schedule`, `subflow`.
- Form field types: text, paragraph, single/multi-select, boolean, date, dropdown, lookup_dropdown (lookups can run SQL/HANA previews). XLSX bulk upload files go to MinIO (`0057_add_xlsx_bulk_upload.py`). `POST /automation/forms/generate` creates forms with AI.
- Published forms are reachable by slug (`frontend/src/app/[slug]/page.tsx`, `core/slugs.py`) and require login (spec `docs/superpowers/specs/2026-06-24-require-login-for-published-forms-design.md`).
- **Frontend builder:** custom React components (`automation/_workbench`, `forms/_content/form-builder.tsx`). No graph library such as React Flow appears in `package.json`. Script steps use CodeMirror (Python); email steps use TipTap.

#### 5.7.6 ETL, warehouse, ML (`backend/etl/`)

- Sources (`DataSourceType`): `sap_service_layer`, `hana_db`, `postgresql`, `mysql`, `rest_api`, `odata`, `oracle_db`, `mssql`. Connector configs support column mapping or a SQL-query mapping mode (`a57fdca44967_...`).
- ETL: `etl_job` = `extract_op → transform_op → load_op`, with stage progress (`b809c17e8490_...`), schedules (hourly/daily/weekly/monthly cron) and SSE progress streams to the UI.
- Warehouse: 25 tables created in `alembic_warehouse/versions/0001_create_warehouse_tables.py`; `0003_v3_reasoning_layer.py` adds tables for the LLM reasoning outputs.
- ML job (`ml_prediction_job`):

| Op | Method |
|---|---|
| `forecast_op` | TimesFM → Prophet fallback; Prophet CV only with ≥9 months of history; MAPE/MAE/RMSE stored via `_store_model_metric` when available |
| `anomaly_op` | `IsolationForest(contamination=0.05)` on sales and finance facts |
| `vendor_score_op`, `churn_op` | XGBoost trained on **rule-derived labels** (`risk_score > 0.4`, `churn_score > 0.6`); train/test accuracy and AUC computed; per-company model cache; rule-based fallback |
| `risk_op` | Composite risk scoring |
| `ai_insights_op`, `root_cause_op`, `recommendations_op` | LLM JSON generation via `_call_llm_json` (temp 0.4), skipped if the company has no LLM configured |

- Chat access to predictions goes through tools: `get_forecast`, `get_anomalies`, `get_vendor_scores`, `get_churn_predictions`, `get_risk_scores`, `generate_insight`, `warehouse_query` (company-scoped SELECT with `LIMIT`).

#### 5.7.7 Auth service (`auth-service/`)

- `create_access_token` claims: `iss`, `sub`, `exp`, `iat`, `type=access`, `role`, `company_id`, optional `role_id`, `scope` (space-separated permission keys) and `aud` (app id). Refresh tokens are long-lived, `type=refresh`, and their SHA-256 hash is stored on the user, giving **rotation on refresh and revocation on logout**. This also means one active refresh token per user.
- `_resolve_app_context`: if the login specifies an `app_id`, `UserAppAccess` must exist; the role comes from that row and permissions are joined into `scope`.
- The login blocks the `member` role with `MEMBER_LOGIN_BLOCKED`, and blocks deactivated companies. [NEEDS CONFIRMATION: intended product rule?]
- Keys: RS256 private key loaded from file or `PRIVATE_KEY_B64`; JWKS served at `/.well-known/jwks.json`; `scripts/generate_keys.py` rotates keys and updates `kong.yml`.
- Multi-tenancy: `companies` (with credits and suspension), `roles` (per company, `access_level`), `permissions` (key, service), `role_permissions`, `platforms` (+ services), `user_app_access`, user-level `credits_allocated`/`credits_used`. Migration `0011_seed_full_access_role_per_company.py` seeds a full-access role per company.
- Admin UI: a small Next.js app (`auth-service/frontend`: login, register, admin, platform pages).

#### 5.7.8 Deployment

- `bodhaiq/docker-compose.yml`: Postgres 16, Redis 7, Qdrant 1.13.6, MinIO, backend (uvicorn `--reload`), frontend (Next build). The external network `bodhaiq_net` is shared with `auth-service/docker-compose.yml` and `kong/docker-compose.yml`. The override file remaps host ports for a shared server.
- The backend runs uvicorn with `--reload` in the compose command, which is a dev setting on the server.

### 5.8 Results & Metrics

**No measured benchmarks exist in either repository.** There are no test suites (the only `test_*` file, `app/tools/test_execution.py`, is a feature module), no CI config, and no benchmark scripts or reports. The only numbers are design parameters and developer comments in code:

| Item | Value | Type | Source |
|---|---|---|---|
| Seeded tool slugs | ≈118 unique slug literals | Counted from migrations (not a live DB count) | `alembic/versions/0019, 0024, 0060–0074` |
| Tool handler modules | ~90 | Counted | `app/tools/handlers/` |
| Retrieval top-k | 20 (+ up to 5 core tools) | Config | `workspace.py`, `search_tools` |
| Embedding dimension | 384 | Config | `tool_index.py` |
| Embedding model load time | "~2-second weight-loading cost" | **Developer comment, not measured** | `main.py` lifespan |
| Startup when index exists | "<10ms" skip | **Developer comment** | `main.py` |
| Prophet CV duration | "~7 min" | **Developer comment** | `etl/ml_ops.py::forecast_op` |
| Permission cache staleness | ≤12 s poll interval | Config | `scheduler.py` |
| Gateway rate limit | 300 req/min, 5,000 req/h per client (local policy) | Config | `kong/kong.yml` |
| Script-step timeout | 5 s, 4 worker threads | Config | `script_step.py` |
| MCP timeouts | 15 s discovery, 30 s call | Config | `mcp_servers.py`, `mcp_tool.py` |
| Workflow walk guard | 1,000 steps | Config | `walker.py` |
| Codebase | ~32.7k Py lines, ~37.2k TS/TSX lines, 82 + 3 migrations | Counted | `wc -l` |
| Per-call tool latency | Logged as `execution_time_ms` in `tool_execution_logs` | **Data exists in DB, not in repo** | `executor.py` |
| LLM tokens and cost | Logged per call in `llm_usage_logs` | **Data exists in DB, not in repo** | `llm_inference.py::_save_usage_log` |
| ML metrics (MAPE/MAE/RMSE, AUC) | Stored per run in `ml_model_metrics` | **Data exists in DB, not in repo** | `ml_ops.py::_store_model_metric` |

**Recommended benchmarks** (all [BENCHMARK REQUIRED]):

1. **Retrieval recall@20** of the correct tool set on 50–100 labelled requests, with and without query expansion. This is directly portfolio-worthy.
2. **Plan validity rate**: % of plans that parse, reference only retrieved slugs, and execute end-to-end without error.
3. **End-to-end latency** per chat turn (time to `plan` event, time to first `tool_result`, total). Instrument with timestamps per SSE event.
4. **Tokens and cost per turn** by request type: export from `llm_usage_logs`.
5. **Tool reliability**: success rate and p50/p95 of `execution_time_ms` per tool, from `tool_execution_logs`.
6. **Forecast accuracy**: MAPE of TimesFM vs. Prophet on a holdout. Export from `ml_model_metrics`, or add a TimesFM backtest.
7. **Business outcome**: time to create a sales order or report via chat vs. the SAP client. [NEEDS CONFIRMATION from users]

### 5.9 What I Learned

*Draft in first person. Edit so it matches your actual experience.*

- **Architecture:** I started with a catalog of domain agents and replaced it with a single orchestrator that retrieves tools by meaning. Once the number of tools grew and MCP tools started arriving dynamically, maintaining agent→tool assignments became the bottleneck. Retrieval, though, brings its own failure modes: recall gaps (fixed with deterministic core-tool injection) and index drift (fixed with pruning and a liveness filter).
- **LLM engineering:** The biggest reliability gains came from *contract design*, not model choice. That meant making the planner emit variables and placeholders instead of literal values, encoding domain chains such as the sales-order validation sequence, and writing explicit rules for when to ask clarifying questions and when to use defaults. Treating plans as data made them streamable, auditable and replayable without the LLM.
- **Integrations:** Letting an LLM write OData queries needs a forgiving execution layer that parses SAP's error messages and retries. Enterprise APIs also have small quirks (20-row pages, session cookies, deployment names in Azure) that dominate debugging time.
- **Async Python:** One `AsyncSession` per concurrent task; anyio cancel scopes can leak across tasks in SDKs; sync-only libraries (Dagster ops) belong in threads with sync clients.
- **Security:** Moving auth to an RS256 issuer behind a gateway simplified the services, but it creates a trust boundary that has to be closed at the network level. A test suite would have caught the refresh-token bug.
- **ML:** Training XGBoost on labels derived from my own rules mostly reproduces those rules. Real outcome labels (actual churn, late deliveries) are needed before the classifier adds value.
- **Next time:** a test harness for the orchestrator (golden requests → expected plans), an evaluation set for retrieval, token streaming for the final answer, a worker queue for ETL/ML, and secrets management for stored credentials.

### 5.10 Technologies

| Category | Actively used (in code) | Present but unused / planned |
|---|---|---|
| Languages | Python 3.12, TypeScript, SQL, Lua (Kong pre-function) | — |
| Backend | FastAPI 0.137, Pydantic 2, SQLAlchemy 2 (async + sync), asyncpg, psycopg2, Alembic, httpx, APScheduler, Dagster 1.13 | **Celery** (in requirements, never imported) |
| Frontend | Next.js 16.2.6, React 19.2, Tailwind CSS 4, shadcn/Radix, Recharts, TipTap, CodeMirror, react-markdown | README says "Next.js 15" (outdated) |
| LLM providers | OpenAI, Azure OpenAI, Anthropic via official SDKs (`llm_inference.call_llm`) | Bedrock, DeepSeek, Groq, Grok, Gemini, Together, Qwen (enum values only; `call_llm` rejects them) |
| LLM frameworks | None. Orchestration is hand-written | **LangChain, LangGraph** (in requirements, never imported; LangGraph design doc exists) [PLANNED/abandoned — NEEDS CONFIRMATION] |
| Specific model names | Configured per tenant in DB; the pricing table lists gpt-4o, gpt-4o-mini, gpt-4.1, gpt-4-turbo, gpt-3.5-turbo, claude-3-5-sonnet, claude-3-haiku | Which model(s) you actually ran in production: [NEEDS CONFIRMATION] |
| ML | scikit-learn (IsolationForest, metrics), XGBoost, Prophet, TimesFM 2.5 (200M, PyTorch), pandas, joblib | — |
| Embeddings | `BAAI/bge-small-en-v1.5` via sentence-transformers | — |
| Vector DB | Qdrant 1.13.6 (`AsyncQdrantClient`) | — |
| Relational / cache | PostgreSQL 16 (app, warehouse, auth DBs), Redis 7 (permission cache) | — |
| Queues | None (APScheduler + thread pools) | Celery [PLANNED/unused] |
| Document processing | Azure AI Document Intelligence (`azure-ai-formrecognizer`, `prebuilt-invoice` default), pdfplumber, openpyxl, reportlab | — |
| Agents / protocols | MCP client (`mcp` SDK, Streamable HTTP) | MCP STDIO transport [PLANNED per `app/mcp/base.py`] |
| Integrations | SAP B1 Service Layer, SAP HANA (`hdbcli`), Microsoft Graph/Outlook (OAuth), Gmail, Playwright (Chromium), MinIO | Slack and WhatsApp OAuth callbacks are routed in Kong [implementation NEEDS CONFIRMATION] |
| Auth / gateway | python-jose (RS256), bcrypt, Kong 3 DB-less (jwt, pre-function, request-transformer, cors, rate-limiting) | — |
| Sandboxing | RestrictedPython, simpleeval | — |
| DevOps | Docker, Docker Compose, GitLab (private) | CI/CD: none in repo |
| Inference infrastructure | Hosted LLM APIs only. No self-hosted LLM serving in these repos | — |

### 5.11 Further Reading

All internal and private. **Do not link publicly** without sanitizing.

- `bodhaiq/README.md`, `auth-service/README.md`
- Architecture and design: `bodhaiq/docs/ARCHITECTURE.md`, `docs/chat-orchestrator.md`, `docs/explanations/{chat-flow-and-tools,workflow-builder-architecture,workflow-builder-persistence,etl-pipeline,ML_Pipeline_Explained,kong-gateway-and-api-resolvers,auth-service-extraction,login-flow,auth-session-management,codebase-overview}.md`
- Plans and specs: `docs/superpowers/plans/2026-06-29-master-orchestrator-{architecture,qdrant}.md`, `docs/superpowers/specs/*.md`, `docs/MCP_Consumer_Phase1_Plan.md`, `docs/MCP_Consumer_Transport_Types.md`, `docs/tools/how-to-write-tool-descriptions.md`, `docs/md_plans/**`
- Auth docs: `auth-service/docs/{new-auth-service-architecture,auth-flow-explained,roles-permissions-multitenancy,auth-service-extraction}.md`
- API docs: FastAPI Swagger at `/docs` on each service (runtime only)
- Demo URL, screenshots, public repo, articles: **none found** [NEEDS CONFIRMATION]

### 5.12 AI-engineering profile analysis (BodhaIQ)

**LLM engineering**
- *Model selection:* tenant-configurable; no evidence of a model comparison [NEEDS CONFIRMATION which models you used].
- *Prompt engineering:* four role prompts with few-shot examples and rule sections.
- *Structured output:* JSON mode, plus normalization of loosely-typed LLM output (e.g. `clarification_questions` as strings or dicts).
- *Context:* 6-turn window and slimmed tool outputs.
- *Token management:* `max_tokens` per call; usage logged with estimated cost.
- *Routing:* the planner's `conversational` flag routes to `_converse`; the "ANALYTICS ROUTING" prompt section maps intents to tools.
- *Streaming:* step-level SSE; tokens are **not** streamed.
- *Error handling:* every phase emits `error` or a degraded answer; expansion falls back to the raw query.
- *Hallucination mitigation:* see §5.7.1.

**RAG and retrieval** (applied to tools, not documents)
- *Ingestion:* tool rows (seed migrations, UI-created tools, MCP sync).
- *Chunking:* one vector per tool.
- *Embedding:* BGE-small, normalized.
- *Index:* Qdrant cosine.
- *Filtering:* `status=active`; tenant filtering **not** applied.
- *Evaluation:* none [BENCHMARK REQUIRED].
- *Reranking:* none; deterministic core-tool injection serves as a recall backstop.
- *Note:* `sap_service_knowledge_search` and `embedding_generation` handlers exist. Whether a document RAG over service knowledge is used in production is [NEEDS CONFIRMATION].

**Agents and MCP**
- *Discovery:* MCP `list_tools` and the catalog.
- *Selection:* vector retrieval, then LLM planning.
- *Planning:* a single-shot JSON plan.
- *Execution:* sequential, with chain short-circuiting (no parallel execution).
- *MCP:* client only, Streamable HTTP, bearer header.
- *State:* `SharedState` per turn; workflow `run.context` persisted.
- *Failure handling:* timeouts, error wrapping, skip-on-chain-failure, clarification exceptions.
- *Observability:* `tool_execution_logs`, `llm_usage_logs`, workflow audit events, structured log lines (`[Orchestrator] Plan: confidence=… tools=…`).

**Production AI infrastructure**
- Hosted LLM APIs; local CPU embedding model; TimesFM on CPU or GPU via PyTorch.
- No GPU serving, quantization, KV-cache or batching work in these repos. **Do not claim these for this project.**

**Backend engineering**
- Versioned REST API with typed Pydantic models.
- 3 databases with separate Alembic trees.
- Redis RBAC cache.
- APScheduler + thread pools (no queue).
- Gateway auth with RS256/JWKS and per-company RBAC.
- Docker Compose deployment.

---

## 6. SAP Copilot — Complete Case Study

**Not found as a separate project in the nominated repositories.** The SAP copilot capability is part of BodhaIQ and is documented in §5: the Workspace orchestrator plus ≈118 SAP/utility tools covering sales, purchasing, inventory, production, finance, business partners, service management and reporting/export. If "SAP Copilot" is a separate codebase, share its path and it can be analysed separately. Otherwise, present it as a **feature spotlight** of BodhaIQ rather than a separate project, to avoid double-counting.

## 7. AP Invoice Processing — Complete Case Study

**Not found as a separate project in the nominated repositories.** BodhaIQ contains an equivalent flow:

1. `outlook_email_fetch` with `full_body=true` and attachments;
2. `azure_ocr` (default model `prebuilt-invoice`; outputs `full_text`, `key_value_pairs`, `tables`);
3. `llm_inference` in JSON mode extracts vendor/lines;
4. an SAP purchase document is created (`sap_document_create` / purchasing tools from `0072_seed_sap_purchasing.py`).

Migration `0076_llm_extract_and_email_full_body.py` (2026-08-03) and commit `cbec9e0` ("added mail read for body and ocr") are the evidence. Accuracy and volume metrics: none [BENCHMARK REQUIRED]. If a dedicated AP-invoice repo exists, it was not in scope.

## 8. MyBotGini — Complete Case Study

**Not analysed.** Outside the two nominated repositories.

## 9. On-Premise LLM Inference — Complete Case Study

**Not analysed.** Outside the two nominated repositories. These two repos contain **no** vLLM, Gemma, AMD MI300X or GPU-serving code, so those topics must not be attributed to BodhaIQ.

## 10. DPR Appraisal Platform — Complete Case Study

**Not analysed.** Outside the two nominated repositories.

## 11. Policy Management System — Complete Case Study

**Not analysed.** Outside the two nominated repositories.

## 12. Other Discovered Projects

`/home/akshat` also contains `hasura/`, `manuscript/` (+ dated copies), `mcp-scrub-daddy/`, `ncd_prod/` and archives. **These were not inspected**, per your scope instruction. `mcp-scrub-daddy` may be relevant to an MCP story [NEEDS CONFIRMATION].

---

## 13. Architecture Diagrams

(The high-level diagram and the chat sequence diagram are in §5.4.1 and §5.4.2.)

### 13.1 Authentication & authorization flow

```mermaid
sequenceDiagram
  autonumber
  participant B as Browser
  participant N as Next.js /api/auth/login
  participant K as Kong
  participant A as auth-service
  participant BE as bodhaiq backend
  participant R as Redis

  B->>N: email + password
  N->>K: POST /api/v1/auth/login (public route)
  K->>A: forward
  A->>A: bcrypt verify · active user/company · role != member
  A->>A: _resolve_app_context(app_id) → role + scope
  A-->>N: access (RS256: iss, sub, role, role_id, company_id, scope, aud) + refresh
  A->>A: store sha256(refresh) on user
  N-->>B: Set-Cookie access_token, refresh_token (httpOnly), user_role (routing only)
  B->>N: later: /api/workspace/chat
  N->>K: Authorization: Bearer access_token
  K->>K: jwt plugin (public key by iss) + pre-function → X-User-*
  K->>BE: request + X-User-Id / X-Role-Id / X-Company-Id
  BE->>R: perms:{company_id} (miss → GET auth-service /platform/companies/{id}/full-access)
  BE-->>B: 200 or 403 Missing permission
  Note over BE,R: APScheduler refreshes all tracked companies every 12 s
```

### 13.2 Workflow run state machine

```mermaid
stateDiagram-v2
  [*] --> running: trigger (form submit / webhook / schedule / subflow)
  running --> running: email · tool_or_plan · llm_call · script_task · loop · condition
  running --> waiting: form / approval step → WorkflowTask created
  waiting --> running: task resolved → runner.advance_run
  running --> failed: step error → _fail_run (audit logged)
  running --> failed: > 1000 steps in one walk
  running --> completed: no outgoing edge
  completed --> [*]
  failed --> [*]
```

### 13.3 ML pipeline (Dagster `ml_prediction_job`)

```mermaid
flowchart LR
  FS[feature_sales_op] --> FI[feature_inventory_op] --> FC[feature_customer_op] --> FV[feature_vendor_op]
  FV --> F[forecast_op<br/>TimesFM → Prophet]
  F --> AN[anomaly_op<br/>IsolationForest]
  AN --> VS[vendor_score_op<br/>XGBoost / rules]
  VS --> CH[churn_op<br/>XGBoost / rules]
  CH --> RK[risk_op]
  RK --> AI[ai_insights_op<br/>LLM JSON]
  AI --> RC[root_cause_op<br/>LLM JSON]
  RC --> RE[recommendations_op<br/>LLM JSON]
  subgraph Warehouse
    W[(enterprise_ai_warehouse)]
  end
  F & AN & VS & CH & RK & AI & RC & RE --> W
```

### 13.4 MCP integration

```mermaid
flowchart TB
  Admin[Admin UI: add MCP server<br/>endpoint + bearer token] --> API[/POST /mcp/servers/]
  API --> T[/test: connect + list_tools<br/>isolated task, 15 s/]
  T --> D[/GET /mcp/servers/{id}/tools/]
  D --> S[/POST sync-tools/]
  S --> TT[(tools table<br/>execution_type=mcp_tool)]
  S --> Q[(Qdrant tools collection)]
  Chat[Orchestrator planner] -->|retrieves| Q
  Chat --> EX[execute_tool]
  EX --> MH[mcp_tool.run<br/>re-read server row · 30 s timeout]
  MH --> RS[(Remote MCP server<br/>Streamable HTTP)]
```

> **Sanitization advice:** these diagrams contain no client names, hosts or IPs and are safe to adapt. For screenshots, use a demo tenant with fake SAP data and hide connection strings, provider keys and email addresses.

---

## 14. Technical Metrics & Benchmark Evidence

| Category | Status |
|---|---|
| Measured performance (latency, throughput, TTFT, tokens/s) | **None in repo** [BENCHMARK REQUIRED] |
| Retrieval quality | **None** [BENCHMARK REQUIRED] |
| Extraction / OCR accuracy | **None** [BENCHMARK REQUIRED] |
| ML model quality | Computed at runtime and stored in DB (`ml_model_metrics`: MAPE/MAE/RMSE, train/test accuracy and AUC); **no values in repo** [export from DB] |
| Usage volume (documents, orders, users, tenants) | **None in repo** [NEEDS CONFIRMATION] |
| Tests / CI | **None** |
| Developer-reported timings (code comments) | Embedding load ~2 s; index-skip <10 ms; Prophet CV ~7 min (not measured artefacts) |

All configuration constants are listed in §5.8. **No number in this document was invented.** The only numbers are configuration values, file and line counts, and developer comments that are explicitly labelled as such.

**Quick wins to produce real metrics:**

1. SQL over `tool_execution_logs`: success rate and p50/p95 latency per tool.
2. SQL over `llm_usage_logs`: tokens and cost per caller (`query_expansion`, `master_planner`, synthesis, `workflow_llm_call`).
3. Export of `ml_model_metrics` for the latest run per company.
4. A 50-prompt evaluation script that calls `/workspace/chat` and records plan correctness and time per SSE event.

---

## 15. Missing Information & Questions for Me

**Ownership and context**
1. Was any design document in `docs/` (PDFs, `md_plans/`, `Agents_Docs/`) authored by someone else (manager, architect, client)? Should the portfolio say "designed from a provided spec" or "designed by me"?
2. The HANA schema files under `docs/` look client-provided. Can the client or industry be named, or must they stay anonymous?
3. Can your employer's name and the product name "BodhaIQ" appear publicly?

**Deployment and usage**
4. Is BodhaIQ in production? For which customers, and how many companies and users? [DEPLOYMENT STATUS UNCONFIRMED]
5. Which LLM models did you actually run (e.g. Azure OpenAI gpt-4.1 / gpt-4o)?
6. Is TimesFM running in the deployed environment, or does it fall back to Prophet? Is there a GPU?
7. Which modules do real users use most (chat, workflows, analytics)?

**Metrics**
8. Can you export aggregate numbers from `tool_execution_logs`, `llm_usage_logs` and `ml_model_metrics`?
9. Any business outcomes you can cite (time saved per sales order or report, invoices processed)?

**Technical clarifications**
10. Have you seen the `/auth/refresh` 500 error (§5.6 C8) in practice, and is it fixed in an uncommitted or deployed version?
11. Were LangGraph, LangChain and Celery tried and abandoned, or only planned?
12. Are the Slack/WhatsApp OAuth callbacks (routed in Kong) implemented?
13. Is `sap_service_knowledge_search` a document-RAG feature? If yes, what is indexed?
14. Is the backend port published publicly on the server, or only reachable via Kong?
15. Is the `member` login block intended, i.e. do members only use published forms?

**Assets**
16. Do you have demo videos or screenshots from a non-client tenant?
17. Any public write-up or talk about this work?

---

## 16. Portfolio Recommendations

1. **Lead with one flagship case study: BodhaIQ.** Frame it as "Retrieval-driven LLM orchestration over enterprise tools", with three spotlights: (a) Master Orchestrator, (b) MCP integration, (c) workflow engine with human approvals. Mention the auth service as the platform foundation rather than a separate project.
2. **Use the decision stories, not a feature list.** The agent catalog → single orchestrator migration (D1), plan-as-data replay (D2), the forgiving SAP query layer (C3) and the MCP cancel-scope fix (C4) are concrete and interview-friendly.
3. **Produce 3–4 real metrics before publishing** (§14 quick wins). Recall@20, plan validity rate and per-turn latency would take this from "built a lot" to "measured and improved".
4. **Fix and mention the hardening items:**
   - the refresh-token bug (C8);
   - do not publish the backend port;
   - strip client `X-*` headers on all Kong routes;
   - enable TLS verification to SAP;
   - encrypt stored credentials: provider API keys and data-source passwords are stored as-is, despite a model comment saying "encrypted-at-rest"; `data.py:276` says "in production, use Fernet";
   - remove `auth_db_dump.sql` from git (it is tracked) and rotate anything it contains;
   - remove plaintext DB credentials from `auth-service/docker-compose.yml`;
   - remove the unused LangChain/LangGraph/Celery dependencies.

   Saying "I found and fixed these" is stronger than leaving them for an interviewer to find.
5. **Do not claim** GPU inference, quantization, vLLM, document RAG with chunking, rerankers, LangGraph agents, or parallel tool execution for this project. None are implemented here.
6. **Add a small test suite** (orchestrator golden tests with a mocked LLM; executor placeholder resolution; auth refresh). Even ~20 tests make the project far more credible to reviewers.
7. **Screenshots and diagrams:** use the Mermaid diagrams in §5.4 and §13 (they contain no sensitive data). Take screenshots from a demo tenant with synthetic SAP data, and blur provider settings and integration emails.
8. **Correct the docs before sharing:** the README says "Next.js 15" and a `frontned/` path (actual: Next.js 16.2.6, `frontend/`), and the MCP Phase 1 plan understates what is built (execution is implemented).
