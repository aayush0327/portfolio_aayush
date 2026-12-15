// All portfolio content lives here. Edit this file to update the site.

/** Public address of the deployed site, used for canonical URLs, the sitemap and social cards. */
export const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000").replace(/\/$/, "");

export const profile = {
  name: "Aayush Patel",
  first: "Aayush",
  role: "AI / ML Engineer",
  location: "Ahmedabad, Gujarat",
  email: "aayushpatelap27@gmail.com",
  phone: "+91 9265717084",
  linkedin: "https://www.linkedin.com/in/aayush-patel-8aa4a8246/",
  resume: "/Aayush-Patel-Resume.pdf",
  summary:
    "AI Engineer specializing in Generative AI, LLM orchestration, RAG, AI agents, and enterprise AI systems. I design and build production-grade AI platforms that bring together intelligent workflows, document intelligence, ERP systems and scalable backends, with a strong focus on reliability, security and enterprise deployment.",
  rotating: ["Generative AI", "AI Agents", "RAG Systems", "LLM Inference", "Document AI"],
};

export const nav = [
  { label: "Home", href: "#home" },
  { label: "About", href: "#about" },
  {
    label: "Work",
    href: "#projects",
    children: [
      { label: "Featured Work", href: "#featured" },
      { label: "All Projects", href: "#projects" },
      { label: "Experience", href: "#experience" },
    ],
  },
  { label: "Case Studies", href: "/projects" },
  { label: "Skills", href: "#skills" },
  { label: "Contact", href: "#contact" },
];

export const marqueeWords = [
  "Generative AI", "LLM Orchestration", "RAG", "AI Agents", "MCP", "vLLM",
  "Document AI", "SAP S/4HANA", "FastAPI", "LangGraph", "Vector Search", "ROCm",
];

export const techStrip = [
  "Python", "TypeScript", "LangChain", "LangGraph", "vLLM", "ROCm", "FastAPI",
  "PostgreSQL", "Redis", "Qdrant", "Milvus", "Celery", "Dagster", "Docker",
  "Next.js", "Prometheus", "Grafana", "OpenTelemetry", "SAP HANA", "PaddleOCR",
];

export const heroPrompts: { q: string; a: string }[] = [
  {
    q: "What does Aayush build?",
    a: "Enterprise GenAI platforms: LLM-driven planning, RAG, AI agents, document intelligence and ERP automation, shipped to production.",
  },
  {
    q: "Which LLM stack?",
    a: "LangChain + LangGraph for orchestration across OpenAI and Anthropic models, vLLM on AMD MI300X / ROCm for self-hosted inference.",
  },
  {
    q: "Is he open to work?",
    a: "Yes. Currently an AI/ML Engineer at Silver Touch Technologies, open to conversations about AI engineering roles.",
  },
];

export const services = [
  {
    icon: "spark",
    title: "GenAI & RAG Systems",
    text: "Multi-stage retrieval with hybrid dense + sparse search, reranking and RAGAS-based evaluation.",
  },
  {
    icon: "agent",
    title: "AI Agents & Orchestration",
    text: "Tool discovery across 1000+ tools, MCP integrations and stateful LangGraph plan execution.",
  },
  {
    icon: "gpu",
    title: "LLM Inference Optimization",
    text: "vLLM on ROCm: TTFT, throughput, KV-cache and GPU-memory benchmarking under real concurrency.",
  },
  {
    icon: "doc",
    title: "Document AI & ERP",
    text: "OCR pipelines with Docling, PaddleOCR and Azure DI, mapped into SAP S/4HANA and Business One.",
  },
];

export const stats = [
  { value: 1000, suffix: "+", label: "Tools indexed for LLM planning" },
  { value: 30, suffix: "+", label: "SAP modules mapped by one agent" },
  { value: 7, suffix: "", label: "Production AI & ERP platforms" },
  { value: 8.75, suffix: "", label: "CGPA, Computer Engineering", decimals: 2 },
];

export const approach = [
  { title: "Retrieve the right context", text: "Query enhancement, semantic search and reranking before a single token is generated." },
  { title: "Plan, then execute", text: "LLMs choose tools and build plans that users can save, edit and reuse as workflows." },
  { title: "Measure everything", text: "Load tests, TTFT and throughput metrics, Prometheus, Grafana and OpenTelemetry." },
  { title: "Ship it securely", text: "JWT + RBAC, multi-tenant isolation, audit logs and on-prem, air-gapped deployments." },
];

export type Project = {
  slug: string;
  title: string;
  /** Short label for thumbnails (featured nav, footer gallery). */
  short: string;
  tagline: string;
  category: "agents" | "rag" | "docai" | "erp";
  summary: string;
  points: string[];
  stack: string[];
  hue: number;
};

export const projectFilters = [
  { key: "all", label: "All" },
  { key: "agents", label: "AI Agents" },
  { key: "rag", label: "RAG & LLM" },
  { key: "docai", label: "Document AI" },
  { key: "erp", label: "ERP" },
] as const;

export const projects: Project[] = [
  {
    slug: "bodhaiq",
    title: "BodhaIQ",
    short: "BodhaIQ",
    tagline: "Enterprise AI Operating System",
    category: "agents",
    summary:
      "Full-stack Enterprise AI Operating System for intelligent tool discovery, LLM-based planning, conversational automation and reusable enterprise workflows.",
    points: [
      "Retrieval-driven planning: the query is LLM-expanded, semantic search over a Qdrant tool index picks the top 20 tools, including tools from connected MCP servers.",
      "Hand-written multi-provider orchestration across OpenAI, Azure OpenAI and Anthropic: JSON plans with data-flow placeholders, executed over ~90 tool handlers and streamed live over SSE.",
      "Reusable plans and a workflow engine with human approvals, on a multi-tenant FastAPI, PostgreSQL, Redis and Dagster backend with a separate RS256/JWKS auth service behind Kong.",
    ],
    stack: ["MCP", "Qdrant", "FastAPI", "PostgreSQL", "Redis", "Dagster", "Kong", "Next.js"],
    hue: 217,
  },
  {
    slug: "sap-copilot",
    title: "SAP Copilot",
    short: "SAP Copilot",
    tagline: "Enterprise AI Agent Platform",
    category: "agents",
    summary:
      "Enterprise-grade AI agent platform enabling conversational automation of SAP workflows and intelligent business-process orchestration.",
    points: [
      "Central conversational decision engine that chooses workflow execution or structured retrieval, mapping queries across 30+ SAP modules.",
      "Text-to-SQL generation with domain-aware routing for accurate, secure database interaction.",
      "Scalable async workflow execution with RBAC and admin management for enterprise deployment.",
    ],
    stack: ["SAP S/4HANA", "Text-to-SQL", "LLM Agents", "RBAC", "Async"],
    hue: 200,
  },
  {
    slug: "mybotgenie",
    title: "MyBotGenie AI",
    short: "MyBotGenie",
    tagline: "Multi-stage RAG for a government knowledge base",
    category: "rag",
    summary:
      "A customs knowledge assistant on the MyBotGenie chatbot platform: I built its crawling, document extraction and multi-stage retrieval.",
    points: [
      "Playwright crawler for a JavaScript-driven site: 265 pages and 680 documents found in one full crawl, with scanned PDFs turned into Markdown by layout-aware OCR.",
      "Six retrieval signals in Milvus (a BGE cascade, title search, SPLADE + Stella hybrid with RRF) and a cross-encoder reranker.",
      "Two-level GPT-4o routing across six domain collections: contacts, website, orders, order archive, tenders and other documents.",
    ],
    stack: ["Playwright", "Azure DI", "Milvus", "Hybrid Search", "Reranking", "GPT-4o"],
    hue: 230,
  },
  {
    slug: "dpr-appraisal",
    title: "DPR Appraisal Platform",
    short: "DPR Appraisal",
    tagline: "Self-hosted Gemma 4 31B inference",
    category: "rag",
    summary:
      "Self-hosted serving of Gemma 4 31B on vLLM and one AMD MI300X for PARAKH, the DPR appraisal platform: benchmarked with production prompts and tuned for a prefill-heavy document workload.",
    points: [
      "P95 time to first token 39.4 → 4.9 s and output throughput 121 → 269 tok/s by raising the per-step token budget (benchmark run).",
      "Application-level throughput 221 → 890 tok/s by fixing concurrency caps in the app and gateway, outside the model server.",
      "Verified at about 60 concurrent production requests.",
    ],
    stack: ["vLLM", "Gemma 4 31B", "AMD MI300X", "ROCm", "Docker"],
    hue: 210,
  },
  {
    slug: "policy-impact",
    title: "Policy Knowledge Platform",
    short: "Policy",
    tagline: "On-prem policy intelligence & impact analysis",
    category: "docai",
    summary:
      "On-premise system that turns scanned policy PDFs into a reviewed clause-level knowledge graph and drafts fact-checked impact memos for proposed changes.",
    points: [
      "Hybrid extraction on top of a PaddleOCR layout service: a rule pass and an LLM pass, reconciled, with disagreement shown to reviewers.",
      "Dependency graph of 2.1k+ typed links across ~1.9k clauses (Neo4j + Qdrant), with two-stage LLM conflict verification.",
      "Impact engine with bounded graph traversal, per-change LLM assessment and a claim-level faithfulness gate, on self-hosted gpt-oss-20b.",
    ],
    stack: ["PaddleOCR", "gpt-oss-20b", "Oracle", "Neo4j", "Qdrant", "FastAPI"],
    hue: 190,
  },
  {
    slug: "ap-invoice",
    title: "AP Invoice Processing",
    short: "AP Invoice",
    tagline: "SAP S/4HANA Integration",
    category: "erp",
    summary:
      "AI-powered Accounts Payable automation that integrates OCR and SAP ERP for 3-way matching and invoice posting.",
    points: [
      "PO, GRN and invoice 3-way matching with duplicate detection and validation logic.",
      "Azure Document Intelligence extraction mapped to SAP S/4HANA and Business One via Service Layer APIs.",
      "Next.js frontend with PDF viewing, approvals and configurable business rules before SAP posting.",
    ],
    stack: ["Azure DI", "SAP Service Layer", "S/4HANA", "Next.js"],
    hue: 225,
  },
  {
    slug: "logistics-erp",
    title: "Logistics & Transportation ERP",
    short: "Logistics ERP",
    tagline: "Multi-tenant production ERP",
    category: "erp",
    summary:
      "Two logistics ERPs: an inland container depot system I designed, built and deployed end to end, now in production, and a multi-company transport ERP where I built the workshop job-card workflow and trip, fuel and sales features.",
    points: [
      "Gate-in, gate-out, loading advice and gate passes: a container can't leave until it is grounded, billed and released.",
      "TallyPrime sync that runs after the invoice commits, so an accounting outage never blocks billing; rejected vouchers are caught even when Tally replies 200.",
      "Job cards for truck repairs: parts are requested and reserved first, and leave stock only after approval, on a multi-company FastAPI and PostgreSQL backend.",
    ],
    stack: ["FastAPI", "Next.js", "PostgreSQL", "TallyPrime", "Celery", "Docker"],
    hue: 205,
  },
];

export const featured = ["bodhaiq", "sap-copilot", "mybotgenie", "policy-impact"];

export const experience = [
  {
    company: "Silver Touch Technologies Ltd",
    role: "AI/ML Engineer",
    period: "2025 – Present",
    place: "Gujarat, India",
    points: [
      "Design and develop enterprise GenAI solutions integrating LLMs, RAG, AI agents, document intelligence, workflow automation and ERP systems.",
      "Architected an intelligent tool discovery and planning engine supporting 1000+ tools, using query enhancement, semantic search and MCP integrations for LLM-driven planning and execution.",
      "Built reusable AI workflows and multi-provider LLM orchestration with LangChain, LangGraph, FastAPI and async processing.",
      "Deployed and benchmarked LLM inference with vLLM and ROCm: concurrency, TTFT, token throughput, GPU memory and document-processing bottlenecks.",
    ],
  },
];

export const education = {
  degree: "Bachelor of Computer Engineering",
  school: "Devang Patel Institute of Advance Technology and Research",
  period: "2021 – 2024",
  score: "CGPA 8.75",
};

export const skills: { group: string; items: string[] }[] = [
  { group: "AI / GenAI", items: ["LLMs", "RAG", "AI Agents", "LangChain", "LangGraph", "Multi-LLM Orchestration", "Vector Search"] },
  { group: "LLM Infrastructure", items: ["vLLM", "Inference Optimization", "Concurrent Inference", "Model Serving", "Load Testing"] },
  { group: "Model Optimization", items: ["KV Cache Management", "Prefix Caching", "Chunked Prefill", "Quantization Analysis", "Throughput Optimization"] },
  { group: "GPU Computing", items: ["AMD Instinct MI300X", "ROCm", "GPU Memory Management", "Performance Benchmarking"] },
  { group: "Document AI", items: ["OCR", "Azure Document Intelligence", "PaddleOCR", "Docling", "Granite Docling", "PDF Processing"] },
  { group: "Backend", items: ["FastAPI", "Microservices", "Async Programming", "Alembic", "Dagster", "Web Crawling"] },
  { group: "ERP / Enterprise", items: ["SAP S/4HANA", "SAP HANA", "SAP Business One", "SAP Service Layer API"] },
  { group: "Data & Messaging", items: ["PostgreSQL", "Oracle", "Redis", "Qdrant", "Milvus", "RabbitMQ", "Celery", "Event-Driven"] },
  { group: "Frontend", items: ["Next.js", "React", "Tailwind CSS", "Redux Toolkit", "shadcn/ui", "Radix UI"] },
  { group: "DevOps & Observability", items: ["Docker", "Docker Compose", "Nginx", "Linux", "systemd", "Prometheus", "Grafana", "OpenTelemetry"] },
  { group: "Languages & Security", items: ["Python", "TypeScript", "SQL", "C++", "JWT", "RBAC", "API Security"] },
];

export const activities = [
  { title: "Pythakon-2K22", text: "Took part in a technical conference on Python and emerging technologies.", tag: "Conference" },
  { title: "Tug of War", text: "Competitive team sport: teamwork, coordination and pulling in one direction.", tag: "Sport" },
  { title: "B.E. Computer Engineering", text: "Devang Patel Institute of Advance Technology and Research, CGPA 8.75.", tag: "2021 – 2024" },
];
