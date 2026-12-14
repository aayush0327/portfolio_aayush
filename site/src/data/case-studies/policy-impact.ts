import type { CaseStudy } from "./types";
import { architectureFlow, extractionFlow, impactFlow } from "./policy-impact.flows";


// Source: policy-management.md research document (git-attributed review of the policy module).
// Ownership: sole author of the policy extractor and knowledge model before the monorepo merge.
// Team-built parts (OCR service, AI gateway, chatbot/RAG Q&A, search, editor) are named as such.
// Client is anonymous; the example change uses a fictional policy.
// Numbers: one measured (test run); the rest are reported from system runs and labelled.

export const policyImpact: CaseStudy = {
  slug: "policy-impact",
  title: "Policy Knowledge Platform",
  subtitle: "What breaks if we change this clause?",
  category: "infra-docai",
  featured: true,
  summary:
    "An on-premise system that turns scanned policy PDFs into a reviewed, clause-level knowledge base, maps how clauses across policies cite, depend on, overlap or contradict each other, and drafts a fact-checked impact memo for any proposed change.",
  period: "Sep – Oct 2026",
  role: "Built the policy module",
  status: "Docker Compose deployment",
  tags: ["Document AI", "Knowledge Graph", "Self-hosted LLM", "Oracle", "Neo4j", "Qdrant"],
  preview: ["Scan", "OCR", "Rules + LLM", "Review", "Graph", "Impact memo"],
  highlights: [
    {
      title: "Disagreement as a review signal",
      text: "A rule-based pass and an LLM pass extract structure independently. Where they disagree, the reviewer is shown exactly where to look.",
    },
    {
      title: "Memos that refuse unsupported claims",
      text: "Each claim in an impact memo is re-checked against the clauses it cites, and unsupported claims are removed before anyone reads it.",
    },
    {
      title: "Observability that never blocks work",
      text: "Every step and every LLM, OCR and database call is logged per policy through a non-blocking writer, driving a 7-page operations console.",
    },
  ],
  sections: {
    overview: [
      {
        type: "p",
        text: "Staff upload a policy PDF, scanned or digital, with intake metadata such as who may see it and when it takes effect. The system extracts a **Policy → Section → Clause** tree in two independent ways, reconciles them and places every clause on its page image. A person reviews and corrects the tree before anything reaches the live tables.",
      },
      {
        type: "p",
        text: "On commit, clauses are embedded, summarized and enriched with defined terms. A batch job then builds a dependency graph across all policies. Users describe a change in chat (for example, “in the Leave Policy, cut the notice period in 3.2 from 30 days to 14”) and get a fact-checked impact memo they can download as DOCX or PDF. Policies also have lifecycles and versioned amendments.",
      },
      {
        type: "table",
        head: ["Use case", "What happens"],
        rows: [
          ["Ingest a policy", "OCR → dual extraction → reconcile → ground → human review → commit"],
          ["Explore dependencies", "Interactive dependency map across policies"],
          ["Analyse a change", "Amend, delete or add a clause and get an impact memo"],
          ["Amend a policy", "Turn an impact result into a draft, publish a new version, compare versions"],
          ["Operate the system", "Trace any run, failure or external call in the console"],
        ],
      },
    ],
    problem: [
      {
        type: "list",
        items: [
          "Policy staff had no reliable way to know which clauses in other policies a change would break.",
          "The source documents are **scanned PDFs** with inconsistent numbering: dotted decimals, lettered and roman items, annexures, and numbers on their own line.",
          "Policies cite each other, share defined terms and sometimes contradict each other.",
          "**Data sovereignty:** no policy text may leave the organisation's infrastructure, so every model must be self-hosted. Licence and origin rules also restricted which embedding models could be used.",
          "**Human accountability:** nothing may reach the live tables until a person has reviewed it.",
        ],
      },
      {
        type: "callout",
        tone: "honest",
        title: "Scope note",
        text: "The constraints come from the project's design docs. How long impact checks took before this system was not measured.",
      },
    ],
    role: [
      {
        type: "p",
        text: "I designed and built the policy module. Before the services were merged into one backend, I wrote every commit to the policy extractor and the knowledge model.",
      },
      {
        type: "table",
        head: ["Area", "What I built"],
        rows: [
          ["Knowledge-base schema", "Oracle schema and migrations: live hierarchy, staging, intake metadata, graph, impact, activity log, lifecycle, amendments"],
          ["Extraction pipeline", "Rule pass, windowed LLM pass with JSON salvage, reconciler, grounding to page and bbox, review UI, committer"],
          ["Storage", "Moved vectors to Qdrant and the graph to Neo4j, with Oracle as the source of truth"],
          ["Dependency graph", "Reference extraction, target resolution, defined-term edges, semantic pair classification, conflict verification, atomic rebuild"],
          ["Impact analysis", "Change interpreter, bounded traversal, per-candidate assessment, memo with faithfulness gate, DOCX/PDF export"],
          ["Activity log & console", "Per-policy logging of every step and external call, read API and a 7-page console"],
          ["Reliability & security", "Connection pooling and timeouts, retries, fail-safe rebuilds, upload safety gate"],
          ["Lifecycle & amendments", "Retire, archive and restore; drafts, publishing and version diffs"],
        ],
      },
      {
        type: "callout",
        tone: "note",
        title: "Built by teammates",
        text: "The base OCR service and the AI gateway were built by a teammate. After the merge into one backend, teammates added the AI chatbot with hybrid RAG, AI search, the policy editor and reranking. I don't claim those here.",
      },
    ],
    architecture: [
      {
        type: "p",
        text: "One FastAPI module, three stores. Oracle holds text and metadata as the source of truth, Qdrant holds clause, section and summary vectors, and Neo4j holds the dependency graph. All models run behind an internal, self-hosted AI gateway.",
      },
      { type: "flow", flow: architectureFlow, caption: "High-level architecture, as implemented" },
      { type: "h3", text: "From upload to knowledge base" },
      { type: "flow", flow: extractionFlow, caption: "Extraction sequence, from upload to commit" },
      { type: "h3", text: "Impact analysis" },
      {
        type: "p",
        text: "Graph edges are treated as candidates, not conclusions. Each candidate is re-judged by the LLM against the actual old and new wording, and every claim in the memo is verified before it is shown.",
      },
      { type: "flow", flow: impactFlow, caption: "Impact-analysis sequence" },
    ],
    decisions: [
      {
        type: "decision",
        id: "d1",
        title: "Rules and LLM together, reconciled",
        problem: "Extracting structure from unfamiliar scanned documents.",
        alternatives: "Rules only, or LLM only.",
        chosen: "Run both independently and reconcile them; agreement of 80% or more on comparable clauses sets a “high” confidence tier.",
        why: "Rules are precise and give coordinates but break on new numbering styles. The LLM copes with new formats but has no coordinates and drifts. Disagreement becomes a free review signal.",
        pros: ["Reviewers know exactly where to look", "Each method covers the other's weak spot"],
        cons: ["Two passes per document", "Reconciliation adds complexity"],
      },
      {
        type: "decision",
        id: "d2",
        title: "Overlapping 2-page windows with JSON salvage",
        problem: "On large documents the LLM's output was cut off mid-JSON.",
        alternatives: "One call per document.",
        chosen: "Overlapping 2-page windows, 4 at a time, plus recovery of every complete clause from a truncated reply.",
        why: "The reasoning model spent its output budget thinking, and a 27-page policy came back unparseable. Overlap gives every page boundary context on both sides.",
        pros: ["Large documents always yield data", "A failed window loses only its own pages"],
        cons: ["About 2× tokens per page", "Needs a dedup merge"],
      },
      {
        type: "decision",
        id: "d3",
        title: "Dedicated stores: Qdrant and Neo4j beside Oracle",
        problem: "Where vectors and the graph should live.",
        alternatives: "Oracle VECTOR columns and an edge table inside Oracle (the first implementation).",
        chosen: "Qdrant for vectors and Neo4j for the graph, with Oracle kept as the source of truth for text and metadata.",
        why: "Purpose-built similarity search and multi-hop traversal.",
        pros: ["Fast similarity search", "Natural multi-hop queries"],
        cons: ["Three stores to keep consistent", "Needs backfill endpoints"],
      },
      {
        type: "decision",
        id: "d4",
        title: "Graph edges are hypotheses",
        problem: "Turning the dependency graph into impact findings.",
        alternatives: "Treat every edge as an impact.",
        chosen: "Edges only nominate candidates; the LLM re-assesses each one against the specific change.",
        why: "Spot checks found only about 50–60% of confirmed conflicts were genuine, so edges alone would mislead officials.",
        pros: ["Findings are specific to the change"],
        cons: ["LLM calls on every request"],
      },
      {
        type: "decision",
        id: "d5",
        title: "Bounded traversal",
        problem: "How far a change can ripple.",
        chosen: "Hop 1 follows every edge type. Hops 2–3 follow only confident (≥ 0.8) reference, defined-term and dependency edges, capped at 40 per hop, plus a 15-clause semantic sweep.",
        why: "A clause that merely overlaps or conflicts with the changed clause doesn't itself change, so its neighbours aren't affected.",
        pros: ["Bounded blast radius", "Predictable cost"],
        cons: ["Can miss long, weak chains"],
      },
      {
        type: "decision",
        id: "d6",
        title: "Fail safe for long batch jobs",
        problem: "A graph rebuild takes over an hour of LLM calls and can partly fail.",
        alternatives: "Swap in whatever finished.",
        chosen: "Abort when more than 5% of LLM calls fail and keep the old graph; swap atomically; pause and retry on lost connections.",
        why: "A silently incomplete graph is worse than a stale one.",
        pros: ["Never serves a half-built graph", "Survives network blips"],
        cons: ["A failed rebuild leaves the graph stale"],
      },
      {
        type: "decision",
        id: "d7",
        title: "Logging that never blocks real work",
        problem: "Recording every step and external call without slowing or breaking the pipeline.",
        alternatives: "A log shipper, database triggers, or the existing standalone audit and tracing services.",
        chosen: "Explicit structured instrumentation with context-propagated IDs, written by a bounded in-memory queue and a background thread in batches.",
        why: "One event stream serves operators, audit and users, without threading IDs through every function.",
        pros: ["Logging can't fail the pipeline", "Per-policy timelines and token accounting"],
        cons: ["Up to about 1 s of events can be lost on a hard crash", "Code must be instrumented by hand"],
      },
    ],
    challenges: [
      {
        type: "challenge",
        id: "c1",
        title: "Only ~15 of 266 clauses placed on the page",
        cause: "OCR packs several clauses into one text block, and matching only block starts placed one clause per block.",
        fix: "Scan for clause numbers at line starts inside each block.",
        outcome: "Grounding rose from about 15 to about 180 of 266 clauses on a 27-page scanned policy (reported in the project docs).",
      },
      {
        type: "challenge",
        id: "c2",
        title: "The LLM returned nothing usable on large documents",
        cause: "The reasoning model exhausted its output budget and the JSON was cut off mid-array.",
        fix: "Page windows plus regex salvage of every complete clause object.",
        outcome: "Large documents yield data; a failed window loses only its own pages.",
      },
      {
        type: "challenge",
        id: "c3",
        title: "Jobs stuck in “extracting” forever",
        cause: "A huge OCR stack trace overflowed a 2,000-byte error column, so the status update itself failed.",
        fix: "Byte-safe truncation of errors, and interrupted work marked as failed at startup.",
        outcome: "Every job reaches a final state.",
      },
      {
        type: "challenge",
        id: "c4",
        title: "Long graph rebuilds losing work on network blips",
        cause: "A batch of over an hour across the LLM, Qdrant and Neo4j.",
        fix: "A connection gate that probes dependencies, pauses and retries every 15 s for up to 30 minutes, and paces calls.",
        outcome: "Rebuilds resume instead of failing.",
      },
      {
        type: "challenge",
        id: "c5",
        title: "Broken memo JSON",
        cause: "The model wrote unescaped quotes and numbered its points.",
        fix: "Salvage parsing anchored on the citations key, numbering stripped, and a fallback summary line.",
        outcome: "The memo always renders.",
      },
      {
        type: "challenge",
        id: "c6",
        title: "Malicious uploads",
        cause: "Uploaded files are shown again in reviewers' PDF viewers.",
        fix: "An upload safety gate: type from magic bytes, size and page limits, a scan of every PDF object for active content, decompression-bomb limits and optional ClamAV, all covered by tests.",
        outcome: "Active content is refused before it is stored.",
      },
    ],
    implementation: [
      { type: "h3", text: "Reconciliation confidence" },
      {
        type: "p",
        text: "The LLM pass uses overlapping 2-page windows, 4 at a time. Its prompt demands exact numbering (“write '1.1', never '1'”), forbids inventing or rewording text, and requires a JSON schema with typed clauses: obligation, definition, exception, cross-reference or schedule.",
      },
      { type: "h3", text: "Memo faithfulness gate" },
      {
        type: "p",
        text: "Findings are graded as conflict, requires amendment, review or informational. If an assessment batch fails, its candidates are kept as unassessed findings for a person to review, rather than silently dropped.",
      },
      { type: "h3", text: "Activity log" },
      {
        type: "list",
        items: [
          "Steps nest through parent IDs, and each records duration and counts.",
          "Every LLM call records its token usage.",
          "The writer is a bounded queue (100k events, oldest dropped and counted) with a background thread inserting every 1 s or 200 rows, backing off up to 30 s.",
          "“Where is each policy now” is derived from its latest step, so there is no separate status table to keep in sync.",
        ],
      },
      { type: "h3", text: "Frontend and deployment" },
      {
        type: "p",
        text: "A no-build vanilla JavaScript frontend: page-synced review with coloured region boxes, a Cytoscape dependency map, impact chat with memo download, and amendments. It runs on Docker Compose, with uploads and page images on a persistent volume and Alembic migrations against Oracle.",
      },
    ],
    results: [
      {
        type: "callout",
        tone: "honest",
        title: "What these numbers are",
        text: "The test run is measured. The other figures are reported from system runs and stored build statistics, on a reference corpus of 9 policies. Extraction accuracy and impact recall have not been benchmarked yet; the activity log already holds the raw data for latency and token measurements.",
      },
      {
        type: "facts",
        items: [
          { value: "483", label: "policy-module tests passing", kind: "Measured" },
          { value: "~15 → ~180", label: "of 266 clauses grounded after the line-start fix", kind: "Reported" },
          { value: "2,184", label: "typed graph edges across ~1,900 clauses", kind: "Reported from run stats" },
          { value: "136 → 54", label: "proposed conflicts kept after strict verification", kind: "Reported from run stats" },
          { value: "~83 min", label: "full graph rebuild, 1,035 LLM calls", kind: "Reported from run stats" },
          { value: "~50–60%", label: "of confirmed conflicts judged genuine in spot checks", kind: "Estimated" },
        ],
      },
      {
        type: "table",
        head: ["Edge type", "Count (latest build)"],
        rows: [
          ["overlaps", "1,129"],
          ["references", "402"],
          ["uses_term", "303"],
          ["depends_on", "296"],
          ["conflicts", "54"],
        ],
        caption: "Graph composition from stored build statistics",
      },
      {
        type: "p",
        text: "The project docs also report about 5–10 minutes to ingest a 15-page policy end to end and about 1–2 minutes per impact request. Neither has been instrumented as a benchmark yet.",
      },
    ],
    learned: [
      {
        type: "list",
        items: [
          "**Use model disagreement as a signal.** Running a deterministic method beside the LLM told reviewers exactly where to look; no confidence score from the model would have done that.",
          "**Ground generated text to something verifiable.** Mapping clauses to OCR coordinates and memo claims to cited clauses turns a wrong answer into a visible, fixable one.",
          "**Reasoning models have hidden output costs.** Chunking, salvage parsing and low-temperature retries were necessary for reliability, not polish.",
          "**A graph edge is a hypothesis.** Re-judging edges against the specific change was the right design.",
          "**Fail safe beats fail fast for long batch jobs.** A failure threshold, atomic swaps and pause-on-disconnect made an 80-minute LLM job operable.",
          "**Databases fail in boring ways.** Column overflows, LOB lifetimes, unbounded connections and missing timeouts caused more outages than the AI parts.",
          "**Next time:** a durable job queue, an evaluation set before building, verified SSO identity, and incremental graph updates instead of full rebuilds.",
        ],
      },
    ],
  },
  technologies: [
    { group: "Languages", items: ["Python 3", "JavaScript", "SQL (Oracle)", "Cypher"] },
    { group: "Backend", items: ["FastAPI", "Pydantic", "httpx", "asyncio", "Alembic", "python-oracledb"] },
    { group: "Models", items: ["gpt-oss-20b (self-hosted)", "IBM Granite Embedding R2"] },
    { group: "Data stores", items: ["Oracle 26ai", "Qdrant", "Neo4j"] },
    { group: "Documents", items: ["PaddleOCR layout service (team)", "PyMuPDF", "Pillow", "python-docx", "ReportLab"] },
    { group: "Frontend & deployment", items: ["Vanilla JS", "Cytoscape.js", "nginx", "Docker Compose"] },
  ],
  reading: [
    { label: "gpt-oss model card", href: "https://huggingface.co/openai/gpt-oss-20b", note: "The self-hosted reasoning model" },
    { label: "Neo4j Cypher manual", href: "https://neo4j.com/docs/cypher-manual/current/", note: "Graph queries behind the dependency map" },
    { label: "Qdrant documentation", href: "https://qdrant.tech/documentation/", note: "Clause, section and summary vectors" },
    { label: "Cytoscape.js", href: "https://js.cytoscape.org/", note: "Dependency-map visualisation" },
    { label: "Design specs and architecture docs", note: "Private company repository, available to discuss in interviews" },
  ],
  related: ["bodhaiq", "sap-copilot"],
};
