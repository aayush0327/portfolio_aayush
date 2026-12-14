import type { CaseStudy } from "./types";
import { gen2Flow, routingFlow, textToSqlFlow } from "./sap-copilot.flows";


// Source: sapcopilot.md research document (read-only inspection of the AgentSphere repos).
// My contribution areas are the four I stated (unified chat, text-to-SQL, credits, deployment);
// Generation 2 is described as the platform's evolution, not claimed as my work.
// Counts are code counts or config values; there are no measured accuracy/latency numbers yet.

export const sapCopilot: CaseStudy = {
  slug: "sap-copilot",
  title: "SAP Copilot",
  subtitle: "One chat that runs SAP workflows or answers with live data",
  category: "genai",
  featured: true,
  summary:
    "A conversational agent platform for SAP users. One chat box decides whether to execute a business workflow or answer with live SAP data through generated SQL, with role-based data access and per-user AI credits.",
  period: "2025 – 2026",
  role: "Unified chat, text-to-SQL, credits & deployment",
  status: "Staging deployments",
  tags: ["Text-to-SQL", "LLM Routing", "SAP HANA", "Qdrant", "FastAPI", "MCP"],
  preview: ["Query", "Route", "Workflow", "Classify", "SQL", "Self-correct"],
  highlights: [
    {
      title: "Workflow-first routing",
      text: "One endpoint tries to match a business workflow first and falls back to analytics only when none matches, so a request to do something is never answered with a chart.",
    },
    {
      title: "Text-to-SQL that survives a real ERP",
      text: "Schema retrieval, HANA-specific post-processing, syntax validation and up to 3 LLM self-correction attempts fed with the previous failures.",
    },
    {
      title: "Access and cost control before LLM spend",
      text: "A classifier and sub-module permission check run before SQL is generated, and AI credits are managed from superadmin to company to user.",
    },
  ],
  sections: {
    overview: [
      {
        type: "p",
        text: "SAP Copilot (built under the platform name **AgentSphere**) lets SAP Business One and S/4HANA users get answers and run transactions in plain language, without knowing transaction codes, table names or SQL. A single chat routes each message either to a **workflow engine** that performs business actions, or to a **text-to-SQL pipeline** that answers with live data from SAP HANA.",
      },
      {
        type: "table",
        head: ["Part", "What it is"],
        rows: [
          ["Backend", "FastAPI service with about 35 routers: workflow chat, analytics, the SAP agent, knowledge base, webhooks, LLM configuration, websocket"],
          ["Workflow engine", "46 node agents: SAP Service Layer, email and Teams, CRM connectors, branching and loops, approvals, code execution, knowledge-base search"],
          ["Frontend", "Next.js with Apollo and Hasura; admin and superadmin panels for LLM configuration, credits, tools, companies, analytics audit and token usage"],
          ["LLM layer", "Provider factory supporting 10 providers, configurable per company"],
        ],
      },
      {
        type: "p",
        text: "Users are SAP business users in sales, purchasing, finance, inventory, production and service, plus company admins and platform superadmins.",
      },
    ],
    problem: [
      {
        type: "list",
        items: [
          "Users phrase questions in company language (“overdue deliveries”, “late shipments”) that has to be mapped to SAP concepts and tables.",
          "One chat has to both **do** things (create documents through workflows) and **answer** things (analytics).",
          "Data access must respect roles, and LLM usage must be controlled and charged per user and company.",
          "SAP HANA schemas are huge, and LLMs write generic SQL that fails on the HANA dialect.",
        ],
      },
      {
        type: "callout",
        tone: "honest",
        title: "Scope note",
        text: "These needs are taken from the code and its docs. How the previous manual process performed was not measured.",
      },
    ],
    role: [
      {
        type: "p",
        text: "The platform was a team effort. My parts were the four areas below; other modules (OCR agents, forecasting and many business agents) were built with or by teammates.",
      },
      {
        type: "table",
        head: ["Area", "What I built"],
        rows: [
          ["Unified chat", "The central decision engine that merges workflow execution and analytics into one endpoint, including a Service Layer fast path and request cancellation"],
          ["Text-to-SQL", "The analytics pipeline: term enhancement, classification and access check, schema retrieval, HANA post-processing, validation and self-correction"],
          ["Credit management", "Credits at three levels (superadmin → company → user) with request and approval flows, per-query deduction and token-usage views"],
          ["Deployment", "GitLab CI, PM2 and nginx for the frontend, and the observability stack"],
        ],
      },
    ],
    architecture: [
      {
        type: "p",
        text: "The router tries the workflow path first. Only when no workflow matches does the request go to analytics, after its wording has been rewritten into SAP terms. Connections that use the Service Layer instead of a SQL database skip text-to-SQL entirely.",
      },
      { type: "flow", flow: routingFlow, caption: "Unified routing between workflows and analytics" },
      { type: "h3", text: "The text-to-SQL pipeline" },
      {
        type: "p",
        text: "Permission checks and the cache sit in front of generation, so a refused or repeated question costs no LLM tokens. Chart, summary, credit deduction and audit run as background tasks after the answer is returned.",
      },
      { type: "flow", flow: textToSqlFlow, caption: "Analytics pipeline for SAP HANA" },
      { type: "h3", text: "Observability" },
      {
        type: "p",
        text: "Every analytics stage emits an OpenTelemetry span: classification, access check, cache check, SQL generation, each execution attempt and each correction. Logs go to Loki, with Prometheus, Tempo and Grafana alongside.",
      },
    ],
    decisions: [
      {
        type: "decision",
        id: "d1",
        title: "Workflow-first routing, analytics as fallback",
        problem: "One chat has to both perform actions and answer questions.",
        alternatives: "An intent classifier up front, or letting one LLM decide.",
        chosen: "Always try workflow matching first; fall back to analytics only when no workflow matches.",
        why: "Actions matter more and must never be mis-answered as data. The existing workflow chat could be reused unchanged.",
        pros: ["Actions are never lost to analytics", "No change to the existing workflow chat"],
        cons: [
          "Every analytics query pays the workflow-matching cost",
          "The fallback is detected by matching response text; a typed status would be more robust",
        ],
      },
      {
        type: "decision",
        id: "d2",
        title: "Retrieval-based text-to-SQL (Vanna + Qdrant)",
        problem: "SAP HANA schemas are far too large to put in a prompt.",
        alternatives: "The full schema in the prompt, or a fine-tuned model.",
        chosen: "Retrieve similar question–SQL pairs, relevant DDL and docs from Qdrant, scoped by company, module and sub-module.",
        why: "It keeps prompts small and lets each company and module be trained separately.",
        pros: ["Small prompts", "Per-company, per-module training"],
        cons: ["A retrieval miss leads to the wrong tables", "Quality depends on curated question–SQL pairs"],
      },
      {
        type: "decision",
        id: "d3",
        title: "Classify before generating SQL",
        problem: "Enforcing data permissions without spending tokens on refused requests.",
        alternatives: "Classification by the LLM.",
        chosen: "A separate SVM / TF-IDF classifier returns the module and sub-module, and access is checked before any LLM call.",
        why: "Cheap and deterministic, and RBAC runs before any spend.",
        pros: ["No LLM cost for refused queries", "Deterministic"],
        cons: ["An unknown module means a hard refusal", "New phrasings need retraining"],
      },
      {
        type: "decision",
        id: "d4",
        title: "Error-driven self-correction, up to 3 attempts",
        problem: "Generated SQL often fails on first execution.",
        alternatives: "A single attempt, or a generic retry.",
        chosen: "Feed the database error, all previous failed attempts and the retrieved DDL back to the LLM, with an instruction not to repeat earlier SQL.",
        why: "Database error messages are precise, and showing past failures stops the model looping on the same mistake.",
        pros: ["Recovers from dialect and column errors", "Uses real error messages"],
        cons: ["Up to 3× LLM cost on hard queries", "No semantic check that the result actually answers the question"],
      },
      {
        type: "decision",
        id: "d5",
        title: "Redis cache keyed on query and connection",
        problem: "Dashboard-style questions repeat, and each one costs tokens.",
        chosen: "Cache results per query text and SAP connection.",
        why: "It saves cost and latency on repeated questions.",
        pros: ["Repeat questions are instant and free"],
        cons: ["Paraphrases miss the cache", "Data can be stale up to the cache TTL"],
      },
      {
        type: "decision",
        id: "d6",
        title: "Credits enforced below the business code",
        problem: "Charging LLM usage reliably per user and company.",
        chosen: "Gen 1 deducts a fixed cost per analytics query plus a workflow pre-execution cost. Gen 2 meters tokens at the transport level by wrapping fetch and axios, returning HTTP 402 when the budget runs out.",
        why: "Gen 2 had about 25 LLM call sites over 3 transports; wrapping the transport means none can bypass metering.",
        pros: ["No call site can skip metering", "Budgets are checked before the call"],
        cons: ["Global patching is implicit", "The endpoint pattern list must be kept in sync"],
      },
    ],
    challenges: [
      {
        type: "challenge",
        id: "c1",
        title: "SQL that failed on the HANA dialect",
        cause: "LLMs produce generic SQL with Postgres and MSSQL habits.",
        fix: "A HANA post-processing step and syntax validation before execution, then error-driven self-correction.",
        outcome: "Common dialect errors are fixed before or during execution. The success rate before and after has not been measured.",
      },
      {
        type: "challenge",
        id: "c2",
        title: "Business vocabulary is not SAP vocabulary",
        cause: "Users say “delivery” where SAP means “goods issue”, and similar confusions.",
        fix: "An SAP term enhancer rewrites the query and returns the term mapping. It is skipped when the user names tables explicitly, so their symbols are kept.",
        outcome: "Queries reach generation in SAP terms. Accuracy with and without the enhancer is still to be measured.",
      },
      {
        type: "challenge",
        id: "c3",
        title: "Long-running queries users abandon",
        cause: "LLM and database work can take several seconds per question.",
        fix: "A cancel endpoint sets a per-session flag in Redis with a 60 s TTL, checked at several checkpoints in the pipeline.",
        outcome: "Abandoned requests stop early instead of finishing and charging credits.",
      },
      {
        type: "challenge",
        id: "c4",
        title: "Multilingual users with an English classifier",
        cause: "The module classifier was trained on English.",
        fix: "Always translate to English for classification, then translate responses and cached data back.",
        outcome: "Non-English questions route to the right module.",
      },
    ],
    implementation: [
      { type: "h3", text: "The unified router" },
      {
        type: "p",
        text: "The text-match check on the workflow answer is the weakest part of this design. If I rewrote it, the workflow service would return a typed status.",
      },
      { type: "h3", text: "Self-correction context" },
      {
        type: "p",
        text: "On a failed execution, the corrector receives the database error, every previous failed attempt with the instruction “DO NOT generate SQL identical to previous attempts. Try a different approach”, and the relevant DDL retrieved from Qdrant.",
      },
      { type: "h3", text: "Credit model" },
      {
        type: "table",
        head: ["Level", "What is tracked"],
        rows: [
          ["Superadmin → company", "Total and used credits per company, with request, approve and reject flows"],
          ["Company → user", "Allotted and available balance per user, assigned by company admins"],
          ["Per request", "Fixed deduction per analytics query; workflow cost checked before execution"],
          ["Audit", "Credit transactions at both levels, plus token-usage views for admins"],
        ],
      },
      { type: "h3", text: "Generation 2: an MCP-based agent" },
      {
        type: "p",
        text: "The platform was later rebuilt on Node and the Model Context Protocol. An MCP server exposes 65 SAP Business One tools, so the same tools work from the web app and from Claude Desktop. Each SAP connection gets its own MCP process, write tools need explicit user confirmation, and a read-only SQL analyst agent is limited to single SELECT or WITH statements.",
      },
      { type: "flow", flow: gen2Flow, caption: "Generation 2 architecture" },
    ],
    results: [
      {
        type: "callout",
        tone: "honest",
        title: "No accuracy or latency benchmarks yet",
        text: "Text-to-SQL accuracy and end-to-end latency have not been measured. Per-stage timings are already logged as OpenTelemetry spans, so they can be exported. The figures below are code counts and configuration values.",
      },
      {
        type: "facts",
        items: [
          { value: "46", label: "workflow node agents", kind: "Code count" },
          { value: "10", label: "LLM providers supported", kind: "Code count" },
          { value: "3", label: "SQL attempts per question", kind: "Configuration" },
          { value: "65", label: "SAP B1 tools on the Gen 2 MCP server", kind: "Code count" },
          { value: "2 h", label: "analytics cache TTL", kind: "Documented setting" },
          { value: "10", label: "credits per analytics query", kind: "Documented setting" },
        ],
      },
    ],
    learned: [
      {
        type: "list",
        items: [
          "**Routing is a product decision.** Putting workflows first protects users from getting a chart when they asked the system to do something.",
          "**Text-to-SQL on an ERP is mostly everything around generation:** vocabulary normalisation, dialect fixes, retries with real error messages, permission checks and caching.",
          "**Cost control has to sit below the business code,** at the transport level, or some call site will bypass it.",
          "**Security reviews of AI apps mostly find classic web issues:** unauthenticated routes, shared global state, regex-based guards.",
        ],
      },
    ],
  },
  technologies: [
    { group: "Backend", items: ["Python", "FastAPI", "Pydantic", "Redis", "Hasura GraphQL", "PostgreSQL"] },
    { group: "Text-to-SQL & retrieval", items: ["Vanna", "Qdrant", "FastEmbed", "SVM / TF-IDF classifier"] },
    { group: "SAP", items: ["SAP HANA", "SAP B1 Service Layer", "SAP S/4HANA"] },
    { group: "LLMs", items: ["Multi-provider factory (10 providers)", "Anthropic", "Azure OpenAI"] },
    { group: "Generation 2", items: ["Node 22", "Express", "TypeScript", "MCP SDK", "PostgreSQL 17", "Alembic"] },
    { group: "Frontend", items: ["Next.js", "Apollo", "Redux", "Recharts"] },
    { group: "Ops & observability", items: ["GitLab CI", "PM2", "nginx", "Docker", "OpenTelemetry", "Grafana"] },
  ],
  reading: [
    { label: "Vanna", href: "https://github.com/vanna-ai/vanna", note: "Retrieval-augmented text-to-SQL framework" },
    { label: "SAP Business One Service Layer", href: "https://help.sap.com/docs/SAP_BUSINESS_ONE", note: "SAP Business One documentation" },
    { label: "Model Context Protocol", href: "https://modelcontextprotocol.io", note: "The protocol behind the Gen 2 tool server" },
    { label: "OpenTelemetry", href: "https://opentelemetry.io/docs/", note: "Tracing used for every analytics stage" },
    { label: "Architecture docs and source", note: "Private company repositories, available to discuss in interviews" },
  ],
  related: ["bodhaiq"],
};
