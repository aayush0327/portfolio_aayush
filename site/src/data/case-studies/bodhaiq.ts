import type { CaseStudy } from "./types";
import { architecture, authFlow, chatTurn, mcpFlow, mlFlow, workflowFlow } from "./bodhaiq.flows";


// Source: bodhaIQ.md research document (code-level review of the bodhaiq + auth-service repos).
// Rule for this file: only verified facts. Config values and code counts are labelled as such;
// there are no measured benchmarks yet, and the page says so.

export const bodhaiq: CaseStudy = {
  slug: "bodhaiq",
  title: "BodhaIQ",
  subtitle: "Retrieval-driven LLM orchestration for enterprise tools",
  category: "genai",
  featured: true,
  summary:
    "A multi-tenant AI platform for companies running SAP Business One. Users ask in plain English; an LLM orchestrator retrieves the right tools, plans a multi-step execution and runs it across SAP, email, OCR, MCP servers and ML models, streaming each step live.",
  period: "Jun – Oct 2026",
  role: "Sole designer & developer",
  status: "Active development",
  tags: ["LLM Orchestration", "MCP", "Qdrant", "FastAPI", "SAP B1", "Next.js"],
  preview: ["Query", "Expand", "Retrieve", "Plan", "Execute", "Stream"],
  highlights: [
    {
      title: "Retrieval-driven planning",
      text: "The query is LLM-expanded, the top 20 tools are retrieved from Qdrant, and the LLM returns a JSON plan whose data flow is resolved at execution time.",
    },
    {
      title: "MCP tools as first-class tools",
      text: "Remote MCP tools are discovered over Streamable HTTP, synced into the same catalog and vector index, and planned like native tools.",
    },
    {
      title: "Plans are data",
      text: "Plans store references, not values, so a saved plan can be replayed with new variables without calling the LLM again.",
    },
  ],
  sections: {
    overview: [
      {
        type: "p",
        text: "BodhaIQ is an “AI operating system” for companies on SAP Business One. Its core is a **Master Orchestrator**: a fixed pipeline that expands the user's request, retrieves candidate tools from a vector index, asks an LLM for a JSON execution plan, runs that plan step by step against roughly 90 tool handlers, and streams progress and a synthesized answer to the browser over Server-Sent Events.",
      },
      {
        type: "table",
        head: ["Module", "What it does"],
        rows: [
          ["Workspace", "Chat where the orchestrator plans and runs tool chains"],
          ["Tools", "Catalog of system, SAP and user-defined tools, including tools imported from MCP servers"],
          ["Automation", "Visual workflow and form builder with approvals, webhooks and schedules"],
          ["Data", "Connectors, ETL builder and a 25-table analytics warehouse"],
          ["Intelligence", "Forecasting, anomaly detection, churn and vendor risk, LLM insights"],
          ["Auth service", "Separate RS256/JWKS identity service behind a Kong gateway, multi-tenant RBAC"],
        ],
      },
      {
        type: "p",
        text: "Typical requests: create and validate a sales order, list or export any SAP entity to Excel or PDF, read an invoice email and turn it into an SAP document, ask about forecasts or anomalies, or call a tool on an external MCP server.",
      },
    ],
    problem: [
      {
        type: "p",
        text: "Routine SAP Business One work means navigating many screens and knowing non-obvious field names. The Service Layer is OData-based and returns 20 rows per page by default. Cross-system tasks, such as reading an invoice from email and creating a purchase document, are entirely manual.",
      },
      {
        type: "list",
        items: [
          "Creating a sales order correctly needs an ordered validation chain: customer → product → inventory → pricing → create → verify.",
          "Invoice and email-driven entry needs OCR and field extraction before any business tool can run.",
          "Automated actions in an enterprise need approvals and an audit trail around them.",
        ],
      },
      {
        type: "callout",
        tone: "honest",
        title: "Scope note",
        text: "The constraints above come from the code and design docs. The business impact of the old manual process was not measured.",
      },
    ],
    role: [
      {
        type: "p",
        text: "I designed and built the whole system alone: the orchestrator, the tool engine, the MCP client, the workflow engine, the ETL and ML pipelines, the auth service with the Kong gateway, and the Next.js frontend. The git history is consistent with this.",
      },
      {
        type: "table",
        head: ["", "What that covered"],
        rows: [
          ["Designed", "Orchestrator pipeline, tool data model, placeholder language, workflow graph model, auth/Kong topology, warehouse schema"],
          ["Integrated", "SAP B1 Service Layer, SAP HANA, Microsoft Graph, Gmail, OpenAI / Azure OpenAI / Anthropic, Azure Document Intelligence, Qdrant, MinIO, Playwright, MCP servers, TimesFM"],
          ["Deployed", "Docker Compose stacks for the platform, the auth service and Kong on a shared network"],
        ],
      },
    ],
    architecture: [
      {
        type: "p",
        text: "Every request enters through Kong, which verifies the RS256 token and injects identity headers, so the services themselves do no cryptography on the request path. Chat, saved plans and workflow steps all share one execution path: `execute_tool`.",
      },
      { type: "flow", flow: architecture, caption: "High-level architecture, as implemented" },
      { type: "h3", text: "One chat turn" },
      {
        type: "p",
        text: "A request like “create a sales order for customer X, item Y, quantity 20” makes at most three LLM calls: query expansion, planning, then either synthesis or a conversational reply. Expansion runs in parallel with credential loading to hide its latency.",
      },
      { type: "flow", flow: chatTurn, caption: "Chat request sequence through the Master Orchestrator" },
      { type: "h3", text: "Identity and access" },
      { type: "flow", flow: authFlow, caption: "Login and authorization through Kong and the auth service" },
    ],
    decisions: [
      {
        type: "decision",
        id: "d1",
        title: "Per-domain agents → one retrieval-driven orchestrator",
        problem: "Routing requests to the right capability as the number of tools kept growing.",
        alternatives: "An agent catalog with agent→tool mappings was built first, and a LangGraph sales-order agent was designed.",
        chosen: "Dropped the agent tables. Tools are discovered by vector search and planned by one orchestrator.",
        why: "New tools, including MCP imports, become usable just by being indexed. Cross-domain requests such as email → OCR → purchase order no longer cross agent boundaries.",
        pros: ["One code path", "The catalog scales without reassignment", "MCP tools are first-class"],
        cons: ["Retrieval recall becomes a single point of failure", "Domain logic concentrates in one large prompt"],
      },
      {
        type: "decision",
        id: "d2",
        title: "Plan-then-execute instead of an iterative tool-calling loop",
        problem: "Keeping multi-step execution inspectable, cheap and repeatable.",
        chosen: "One planner call produces the whole plan; steps run deterministically, and data flows through placeholders resolved at execution time.",
        why: "Plans can be streamed to the UI, audited, saved and replayed with new variables without the LLM.",
        pros: ["Inspectable plans", "Replayable without LLM calls", "Predictable cost per turn"],
        cons: ["No re-planning when a step returns something unexpected", "Errors surface only at synthesis"],
      },
      {
        type: "decision",
        id: "d3",
        title: "Query expansion before retrieval",
        problem: "User phrasing such as “make an order for C1000” misses prerequisite tools like customer validation or pricing.",
        chosen: "An LLM rewrites the request into operation terms using few-shot examples, falling back to the raw message on failure.",
        why: "It improves which tools are retrieved without changing the index.",
        pros: ["Better coverage of implicit steps", "Safe fallback"],
        cons: ["One extra LLM round-trip per turn, hidden by running it in parallel"],
      },
      {
        type: "decision",
        id: "d4",
        title: "Local embeddings (BGE-small) + Qdrant",
        problem: "Embedding tool descriptions without runtime network calls or per-query cost.",
        chosen: "`BAAI/bge-small-en-v1.5` (384-d, normalized) baked into the Docker image and run offline, with a Qdrant cosine collection.",
        why: "The server had no outbound Hugging Face access, and data stays local.",
        pros: ["Zero per-query embedding cost", "No external dependency at runtime"],
        cons: ["Small English-only model", "Quality depends heavily on how tool descriptions are written"],
      },
      {
        type: "decision",
        id: "d5",
        title: "Identity as a separate service behind Kong",
        problem: "Auth lived inside the monolith while more apps were planned.",
        chosen: "Extracted auth into its own service with RS256 tokens and JWKS; Kong verifies tokens and injects identity headers.",
        why: "One place for tokens and RBAC, cheap per-request auth in every service, and key rotation through JWKS.",
        pros: ["Services do no crypto", "Supports multiple apps per tenant"],
        cons: ["Services must only be reachable through the gateway", "Permissions are polled, with up to 12 s staleness"],
      },
      {
        type: "decision",
        id: "d6",
        title: "Dagster jobs in a thread pool rather than a worker queue",
        problem: "Running ETL and ML jobs without adding infrastructure.",
        chosen: "`execute_in_process` inside a thread pool, with fully synchronous ops.",
        why: "No broker or worker deployment, and a simple development loop.",
        pros: ["Less infrastructure", "Stable execution"],
        cons: ["Jobs die with the API process", "No horizontal scaling"],
      },
    ],
    challenges: [
      {
        type: "challenge",
        id: "c1",
        title: "Retrieval missed reporting tools",
        cause: "Semantic search over short tool descriptions has blind spots, so some phrasings never retrieved the reporting tools.",
        fix: "Always inject a small set of core tools (report, dashboard, export, LLM inference) after retrieval, and forbid the planner from asking users which tool or table to use.",
        outcome: "Listing and reporting became deterministic. The effect on recall was not measured.",
      },
      {
        type: "challenge",
        id: "c2",
        title: "Ghost tools",
        cause: "Qdrant points outlived deleted or deactivated tool rows, for example after an MCP re-sync, so the planner chose tools that no longer existed.",
        fix: "Prune stale points during re-indexing, and filter every search result against the database.",
        outcome: "The planner only ever sees live tools.",
      },
      {
        type: "challenge",
        id: "c3",
        title: "The LLM guessed wrong SAP field names",
        cause: "LLM-built OData queries used friendly but invalid field names.",
        fix: "Alias remapping, then up to 5 attempts that parse SAP's “Property 'X' is invalid” error, drop or remap the field and retry, plus a column cap and default selects per entity.",
        outcome: "Ad-hoc reports degrade gracefully instead of failing.",
      },
      {
        type: "challenge",
        id: "c4",
        title: "MCP SDK cancel-scope leak",
        cause: "A failed MCP connection surfaced later as a bare `CancelledError` on an unrelated `await`, because the SDK's anyio task group tracked cancel scopes against the caller's task.",
        fix: "Run connect and list in a dedicated asyncio task with `shield` and a 15 s `wait_for`; on calls, uncancel the task and wrap errors with the tool name, under a 30 s limit.",
        outcome: "Connection failures became clear, actionable errors.",
      },
      {
        type: "challenge",
        id: "c5",
        title: "Concurrent use of one database session",
        cause: "The parallel fan-out shared a single `AsyncSession`, which SQLAlchemy does not allow.",
        fix: "Each parallel task opens its own session.",
        outcome: "Query expansion and credential loading run in parallel safely.",
      },
      {
        type: "challenge",
        id: "c6",
        title: "Synthesis prompt bloat",
        cause: "Tool outputs carried full record arrays and signed URLs, which bloated the prompt and got echoed back.",
        fix: "Collapse arrays, rows and URLs to placeholders before synthesis; the UI renders tables and downloads straight from SSE events.",
        outcome: "Smaller synthesis prompts. Token savings were not measured.",
      },
    ],
    implementation: [
      { type: "h3", text: "The planner contract" },
      {
        type: "p",
        text: "The planner must answer in JSON. Business values become explicit `variables`; runtime values must be placeholders that point at an earlier tool's output. Plan slugs are validated against the retrieved set, and unknown ones are dropped.",
      },
      {
        type: "table",
        head: ["LLM call", "Temperature", "Max tokens", "Format"],
        rows: [
          ["Query expansion", "0.1", "120", "text"],
          ["Planning", "0.2", "2000", "JSON object"],
          ["Synthesis", "0.3", "default", "Markdown"],
          ["Conversation", "0.5", "400", "text"],
        ],
        caption: "Configuration values from the orchestrator",
      },
      { type: "h3", text: "Data-flow placeholders" },
      {
        type: "p",
        text: "Because a plan stores references instead of values, it can be saved and replayed. JSON-mode LLM steps lift their top-level keys into outputs, so `{{llm_inference.card_code}}` resolves without an extra transform step.",
      },
      { type: "h3", text: "MCP client" },
      {
        type: "p",
        text: "A transport-agnostic `MCPConnector` base class, with Streamable HTTP implemented through the official SDK. Discovered tools become catalog rows with `execution_type = mcp_tool`, their JSON Schemas are mapped to internal input schemas, and they are upserted into Qdrant. Credentials are re-read at call time so token rotation takes effect immediately.",
      },
      { type: "flow", flow: mcpFlow, caption: "MCP discovery, sync and execution" },
      { type: "h3", text: "Workflow engine" },
      {
        type: "p",
        text: "A graph of steps and edges with form, approval, email, tool or saved plan, subflow, loop, sandboxed Python script, LLM and condition steps. Form and approval steps create a task and pause the run until a person resolves it; every step writes an audit event. Script steps run under RestrictedPython with a 5 s timeout. That is lightweight, but a CPU-bound infinite loop cannot be killed, a limit I documented deliberately.",
      },
      { type: "flow", flow: workflowFlow, caption: "Workflow run state machine" },
      { type: "h3", text: "Analytics and ML pipeline" },
      {
        type: "p",
        text: "Dagster ETL from SAP, HANA and SQL sources into a 25-table warehouse, followed by a sequential ML job. Forecasting uses TimesFM 2.5 (200M, zero-shot) with Prophet as a fallback.",
      },
      { type: "flow", flow: mlFlow, caption: "ML prediction job" },
    ],
    results: [
      {
        type: "callout",
        tone: "honest",
        title: "No performance benchmarks yet",
        text: "There are no measured latency, retrieval-quality or accuracy numbers for this project yet. The figures below are code counts and configuration values, labelled as such. Planned measurements: retrieval recall@20 on labelled requests, plan validity rate, and per-turn latency per SSE event.",
      },
      {
        type: "facts",
        items: [
          { value: "~90", label: "tool handler modules", kind: "Code count" },
          { value: "≈118", label: "seeded tool slugs", kind: "Counted from migrations" },
          { value: "Top 20", label: "tools retrieved per turn, plus core tools", kind: "Configuration" },
          { value: "82", label: "Alembic migrations in the app database", kind: "Code count" },
          { value: "25", label: "analytics warehouse tables", kind: "Schema" },
          { value: "~70k", label: "lines of Python and TypeScript", kind: "Code count" },
        ],
      },
      {
        type: "p",
        text: "Per-call tool latency, LLM token usage with estimated cost, and ML metrics (MAPE, MAE, RMSE, AUC) are already logged to the database on every run, so real numbers can be exported without new instrumentation.",
      },
    ],
    learned: [
      {
        type: "list",
        items: [
          "**Architecture:** a catalog of domain agents stops scaling once tools arrive dynamically. Retrieval fixes that, but brings its own failure modes: recall gaps and index drift.",
          "**LLM engineering:** the biggest reliability gains came from contract design, not model choice: variables and placeholders instead of literals, encoded domain chains, and explicit rules for when to ask clarifying questions.",
          "**Integrations:** letting an LLM write OData queries needs a forgiving execution layer that reads the API's errors and retries.",
          "**Async Python:** one session per concurrent task; SDK cancel scopes can leak across tasks; sync-only libraries belong in threads with sync clients.",
          "**ML:** training XGBoost on labels derived from my own rules mostly reproduces those rules. Real outcome labels are needed before the classifier adds value.",
          "**Next time:** golden-request tests for the orchestrator, a retrieval evaluation set, token streaming for the final answer, and a worker queue for ETL and ML.",
        ],
      },
    ],
  },
  technologies: [
    { group: "Languages", items: ["Python 3.12", "TypeScript", "SQL", "Lua (Kong)"] },
    { group: "LLM & retrieval", items: ["OpenAI", "Azure OpenAI", "Anthropic", "BGE-small embeddings", "Qdrant", "MCP (Streamable HTTP)"] },
    { group: "Backend", items: ["FastAPI", "Pydantic 2", "SQLAlchemy 2 (async)", "Alembic", "APScheduler", "Dagster"] },
    { group: "Data & storage", items: ["PostgreSQL 16", "Redis 7", "MinIO"] },
    { group: "ML", items: ["TimesFM 2.5", "Prophet", "XGBoost", "scikit-learn"] },
    { group: "Documents & integrations", items: ["Azure Document Intelligence", "SAP B1 Service Layer", "SAP HANA", "Microsoft Graph", "Gmail", "Playwright"] },
    { group: "Security & gateway", items: ["Kong (DB-less)", "RS256 JWT + JWKS", "RBAC", "RestrictedPython"] },
    { group: "Frontend & DevOps", items: ["Next.js 16", "React 19", "Tailwind CSS 4", "shadcn/ui", "Docker Compose"] },
  ],
  reading: [
    { label: "Model Context Protocol specification", href: "https://modelcontextprotocol.io", note: "The protocol behind the MCP client" },
    { label: "Qdrant documentation", href: "https://qdrant.tech/documentation/", note: "Vector index used for tool retrieval" },
    { label: "BAAI/bge-small-en-v1.5 model card", href: "https://huggingface.co/BAAI/bge-small-en-v1.5", note: "Embedding model" },
    { label: "TimesFM", href: "https://github.com/google-research/timesfm", note: "Zero-shot forecasting model" },
    { label: "Dagster documentation", href: "https://docs.dagster.io", note: "ETL and ML orchestration" },
    { label: "Source code and internal design docs", note: "Private company repository, available to discuss in interviews" },
  ],
};
