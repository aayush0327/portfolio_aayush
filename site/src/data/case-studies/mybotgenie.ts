import type { CaseStudy } from "./types";
import { architectureFlow, crawlerFlow, retrievalFlow, routingFlow } from "./mybotgenie.flows";

// Source: mybotgini.md research document (code-level review of the Silverbot / ChatGenius backend).
// Ownership: the user's stated scope — the RAG pipeline and data extraction for one client
// deployment, including the Playwright crawler. Repository history doesn't attribute these
// lines, so the role section says it is the user's own account.
// Team work (Azure → Milvus migration, OpenTelemetry, Ragas evaluation, daily cron, platform
// API/FAQ/translation) is named as such. The client is not named. No code, credentials or
// unfixed bugs are published. Every number carries its evidence label.

export const myBotGenie: CaseStudy = {
  slug: "mybotgenie",
  title: "MyBotGenie AI",
  subtitle: "RAG over a government site that hides its knowledge in tabs and scans",
  category: "genai",
  featured: true,
  summary:
    "A customs knowledge assistant on the MyBotGenie chatbot platform. I built its ingestion and retrieval: a Playwright crawler for a JavaScript-driven government site, layout-aware OCR for scanned notices and orders, six-signal retrieval over Milvus with a cross-encoder reranker, and a two-level LLM router across six domain collections.",
  period: "2025",
  role: "RAG pipeline & data extraction",
  status: "Client deployment on a multi-tenant platform",
  tags: ["RAG", "Web Crawling", "Document AI", "Milvus", "Hybrid Search", "Query Routing"],
  preview: ["Crawl", "OCR", "Chunk", "Embed ×6", "Route", "Rerank"],
  highlights: [
    {
      title: "Crawling what static crawlers can't see",
      text: "Listings load through tabs and AJAX pagination. A Playwright crawler clicks through them and found 265 pages and 680 documents in one full crawl.",
    },
    {
      title: "Six retrieval signals, one reranker",
      text: "A BGE model cascade, a title route and a SPLADE + Stella hybrid are unioned for recall; a cross-encoder with a 0.5 threshold restores precision.",
    },
    {
      title: "Routing by intent",
      text: "Two GPT-4o classifiers send each question to contacts, the website, orders, tenders or other documents, filling up to five chunks before answering.",
    },
  ],
  sections: {
    overview: [
      {
        type: "p",
        text: "MyBotGenie is a multi-tenant chatbot product: each client chatbot has its own vector collections, model configuration and optional custom logic. One client was a government customs office whose public website holds procedures, public notices, standing and office orders, tenders and a staff contact directory.",
      },
      {
        type: "p",
        text: "The assistant answers questions from importers, exporters, customs brokers and the public, and links every answer back to the source page or document. This deployment carries more custom logic than any other tenant on the platform.",
      },
      {
        type: "table",
        head: ["Example question", "Where the answer comes from"],
        rows: [
          ["How do I file an import manifest at the service centre?", "Procedure pages on the website"],
          ["What is the office's phone number? Is it open on a holiday?", "Contacts collection"],
          ["Which officer was transferred under this order?", "Orders, then the order archive"],
          ["Is this tender still open?", "Tenders; old tenders redirect to the tender page"],
        ],
      },
    ],
    problem: [
      {
        type: "list",
        items: [
          "**Hidden listings.** Notices and orders sit behind tab buttons and JavaScript pagination, so a plain HTTP crawler never sees their links.",
          "**Most knowledge is in documents.** One full crawl found 680 document links against 265 web pages.",
          "**Scanned and tabular PDFs.** Orders and public notices needed layout-aware OCR, and their tables had to keep their meaning.",
          "**Bilingual content.** The platform normally drops documents with 10% or more non-English text, which would have lost most Hindi/English government documents.",
          "**Jargon.** Users type customs acronyms like IGM, BoE and CHA.",
          "**Different intents need different sources.** A contact lookup, a procedure question, a personnel order and a tender search shouldn't search the same index.",
        ],
      },
      {
        type: "callout",
        tone: "honest",
        title: "Scope note",
        text: "These problems are taken from the code and the crawled data. How visitors found information before the assistant (browsing listings, opening PDFs one by one, phoning the office) is my assumption, not a measured baseline.",
      },
    ],
    role: [
      {
        type: "p",
        text: "I built the RAG pipeline and the data-extraction layer for this client deployment, including the Playwright crawler. This is my own account of the split: the repository's history starts after my work, so it doesn't attribute these lines to anyone.",
      },
      {
        type: "table",
        head: ["Area", "What I built"],
        rows: [
          ["Dynamic-page link discovery", "Playwright crawler: tab switching, pagination, page vs document separation, retries, URL normalisation"],
          ["Data extraction", "HTML to clean text with tables as JSON; PDF to Markdown through Azure Document Intelligence with page-range parallelism and a result cache; Docling path; retry loop for failed URLs"],
          ["Chunking & indexing", "Source-prefixed chunks, six embeddings per chunk, a parallel title collection"],
          ["Retrieval & routing", "Multi-stage retrieval for this client; six routed collections and the two-level classifier; acronym expansion"],
        ],
      },
      {
        type: "callout",
        tone: "note",
        title: "Built by teammates",
        text: "Later, teammates moved this client's order collections from Azure AI Search to Milvus, added OpenTelemetry tracing, built the Ragas evaluation framework, and wrote the daily job that keeps the collections fresh. The platform's API layer, FAQ module, translation and conversation history are shared platform code. I don't claim any of these.",
      },
    ],
    architecture: [
      {
        type: "p",
        text: "Two halves. Offline, the crawler and extraction pipeline turn the website and its documents into chunks embedded six ways in Milvus. Online, each question is normalised, routed to the right collection, retrieved with a multi-stage pipeline and answered with links to its sources.",
      },
      { type: "flow", flow: architectureFlow, caption: "Ingestion and query architecture, as implemented" },
      { type: "h3", text: "Crawling a JavaScript-driven site" },
      { type: "flow", flow: crawlerFlow, caption: "What the crawler does on every page" },
      { type: "h3", text: "Multi-stage retrieval" },
      {
        type: "p",
        text: "Three routes run in parallel for recall, then a cross-encoder reranker restores precision. In the cascade, each larger and more accurate model only re-scores the candidates the smaller one found.",
      },
      { type: "flow", flow: retrievalFlow, caption: "Retrieval pipeline with its actual limits" },
      { type: "h3", text: "Routing by intent" },
      { type: "flow", flow: routingFlow, caption: "Two-level routing across six collections" },
    ],
    decisions: [
      {
        type: "decision",
        id: "d1",
        title: "A real browser to find links, plain HTTP to read pages",
        problem: "Links hidden behind tabs and JavaScript pagination.",
        alternatives: "A static httpx + BeautifulSoup crawler for everything.",
        chosen: "Headless Chromium with explicit tab and pagination clicks for link discovery; the static fetcher for content extraction.",
        why: "A static fetcher can't trigger click handlers, but it's much faster for reading pages once their URLs are known.",
        pros: ["Finds links that only appear after interaction", "Discovery and extraction can be re-run separately"],
        cons: ["One full crawl took about 5.9 hours", "Selectors are specific to this site"],
      },
      {
        type: "decision",
        id: "d2",
        title: "Layout-aware OCR with a cache",
        problem: "Scanned and tabular PDFs.",
        alternatives: "Docling, the platform's default parser.",
        chosen: "Azure Document Intelligence's layout model, splitting each PDF into 8-page ranges analysed 4 at a time, with every range's raw result cached on disk.",
        why: "Better handling of scans and tables. The cache means a failed run can be retried without paying for pages twice.",
        pros: ["Tables survive as structure", "Re-runs are free"],
        cons: ["Paid per page", "Adds a cloud dependency"],
      },
      {
        type: "decision",
        id: "d3",
        title: "Tables as JSON inside the text",
        problem: "Flattened tables lose which value belongs to which column.",
        alternatives: "Plain-text flattening.",
        chosen: "Convert HTML and OCR tables into JSON records embedded in the chunk text.",
        why: "Keeps the column-to-value link for the LLM, which matters for tabular orders.",
        pros: ["Better answers on tabular documents"],
        cons: ["JSON is token-heavy", "Long tables can split across chunks"],
      },
      {
        type: "decision",
        id: "d4",
        title: "Six signals, unioned",
        problem: "Any single embedding model misses some relevant chunks.",
        alternatives: "One embedding model.",
        chosen: "A BGE small → base → large cascade, a Stella title route and a SPLADE + Stella-1.5B hybrid fused with RRF, merged and de-duplicated.",
        why: "Higher recall. In a team evaluation of the same pipeline on another tenant, the union improved Recall@10 by 0.10 over the best single model.",
        pros: ["Recall", "Sparse and dense signals cover each other"],
        cons: ["Many embeddings per query", "More GPU memory and latency"],
      },
      {
        type: "decision",
        id: "d5",
        title: "A cross-encoder reranker with a threshold",
        problem: "A high-recall union brings noise to the LLM.",
        alternatives: "No reranker, or threshold 0 (what most other tenants use).",
        chosen: "BGE-Reranker-v2-m3, keeping chunks scoring above 0.5.",
        why: "Filters irrelevant chunks before generation.",
        pros: ["Cleaner context"],
        cons: ["The same team evaluation found a fixed threshold can also drop correct chunks, so it needs tuning per corpus"],
      },
      {
        type: "decision",
        id: "d6",
        title: "Six collections and two classifiers",
        problem: "Contacts, procedures, orders and tenders differ in vocabulary and freshness.",
        alternatives: "One big collection.",
        chosen: "Six routed collections, with a GPT-4o classifier for contact vs general and a second for orders, tenders and remaining documents.",
        why: "Precise contact answers, and the ability to say “this tender is closed, see the tender page” instead of guessing.",
        pros: ["Precise answers per intent", "Each collection can be refreshed separately"],
        cons: ["Up to 2 extra LLM calls per query", "The classifiers run at temperature 0.7, so routing isn't deterministic"],
      },
      {
        type: "decision",
        id: "d7",
        title: "Keep bilingual documents; expand acronyms",
        problem: "Hindi/English documents and jargon-heavy queries.",
        chosen: "Exempt this client from the platform's non-English filter, and expand 44 customs acronyms before retrieval.",
        why: "Government documents are bilingual, and users rarely spell out acronyms.",
        pros: ["Keeps documents that would have been dropped", "Cheap, deterministic recall boost"],
        cons: ["The embedding models are English-only, so Hindi text embeds poorly", "The acronym list is maintained by hand"],
      },
    ],
    challenges: [
      {
        type: "challenge",
        id: "c1",
        title: "Listings invisible to the static crawler",
        cause: "Tabs and pagination are driven by JavaScript.",
        fix: "Playwright traversal: click every tab, then follow the pager, including the AJAX notice listings.",
        outcome: "265 pages and 680 document links discovered in one full crawl (measured).",
      },
      {
        type: "challenge",
        id: "c2",
        title: "Flaky government servers",
        cause: "Slow pages, timeouts and certificate problems.",
        fix: "120 s timeouts, 3 retries with a 10 s back-off, a 2 s politeness delay, and browser flags suited to a Linux server.",
        outcome: "The full crawl completed.",
      },
      {
        type: "challenge",
        id: "c3",
        title: "OCR cost and re-run time",
        cause: "Large, multi-page scanned PDFs.",
        fix: "8-page ranges analysed 4 at a time, each result cached on disk.",
        outcome: "388 documents processed and cached (measured from the result folders).",
      },
      {
        type: "challenge",
        id: "c4",
        title: "Documents that failed extraction",
        cause: "Download errors and empty or very short text.",
        fix: "Failed URLs are written to a list and re-run through extraction until they succeed or are known failures.",
        outcome: "Failures are visible and retryable instead of silently missing.",
      },
      {
        type: "challenge",
        id: "c5",
        title: "Thin results for niche questions",
        cause: "Orders and tenders aren't on the website pages.",
        fix: "When the website collection returns fewer than 5 chunks, a second classifier picks a document collection, with the order archive as a further fallback.",
        outcome: "Niche questions draw from the right collection.",
      },
      {
        type: "challenge",
        id: "c6",
        title: "Query latency (still open)",
        cause: "Every query is embedded by all six models, routing adds one or two sequential GPT-4o calls, and fallbacks search collections one after another.",
        fix: "Not yet fixed. The plan: embed once and reuse it, compute only the models each stage needs, search collections in parallel and rerank once, and use a deterministic classifier.",
        outcome: "Retrieval plus routing averaged 11.6 s over 39 development queries (measured). This is the main open issue.",
      },
    ],
    implementation: [
      { type: "h3", text: "Crawler" },
      {
        type: "list",
        items: [
          "A frontier set of URLs to visit; each page waits for network idle before reading links.",
          "Tab buttons are clicked one at a time, waiting for each tab's content; then the pager is followed for up to 30 pages.",
          "Links are kept only on the same domain, media is dropped, and documents (PDF, DOC, XLS, PPT, TXT, RTF) are separated from pages.",
          "Outputs are three files: pages, documents, and a de-duplicated list with fragments removed.",
        ],
      },
      { type: "h3", text: "Extraction and chunking" },
      {
        type: "list",
        items: [
          "Pages: header, footer, scripts and styles are stripped, and tables become JSON records. Header and footer are stored once as separate documents rather than repeated in every chunk.",
          "PDFs: the first OCR call gets the page count, then 8-page ranges are analysed in parallel and each raw result is cached.",
          "Chunks are fixed windows, 2,000 characters with 400 overlap for pages and 2,500 with 500 for PDFs, each prefixed with its URL and title.",
        ],
      },
      { type: "h3", text: "Indexing" },
      {
        type: "p",
        text: "Each collection stores the chunk text, URL, title, one sparse vector and one dense vector per model, with dimensions read from the model at run time. Dense fields use exact cosine search and the sparse field an inverted index. Re-indexing a document first deletes its old rows by title. A parallel title collection makes the two-hop title search possible.",
      },
      { type: "h3", text: "Request path" },
      {
        type: "list",
        ordered: true,
        items: [
          "Acronyms are expanded with one compiled pattern, e.g. “igm” becomes “Import General Manifest (IGM)”.",
          "FAQ answers are returned only for near-identical questions (similarity 0.993 or higher).",
          "Routing and retrieval return up to 5 chunks scoring above 0.5.",
          "In a conversation, or when the best chunk scores below 0.3, the question is rewritten from the chat history and retrieval runs again.",
          "If nothing is found, a web-search agent answers; if that fails too, the user gets official links.",
        ],
      },
    ],
    results: [
      {
        type: "callout",
        tone: "honest",
        title: "What these numbers are",
        text: "Crawl, document and latency figures are measured from crawl outputs, result folders and logs; counts from the code are labelled as such. The latency is from development runs, not production load. Retrieval quality, routing accuracy and answer quality have not been measured for this deployment yet.",
      },
      {
        type: "facts",
        items: [
          { value: "265", label: "pages discovered in one full crawl", kind: "Measured" },
          { value: "680", label: "document links discovered in the same crawl", kind: "Measured" },
          { value: "~5.9 h", label: "for one full sequential crawl", kind: "Measured" },
          { value: "388", label: "PDFs processed through layout OCR", kind: "Measured (folder count)" },
          { value: "6 · 44", label: "routed collections · acronyms expanded", kind: "Code count" },
          { value: "11.6 s", label: "mean retrieval + routing time, 39 dev queries", kind: "Measured" },
        ],
      },
      {
        type: "table",
        head: ["Collection", "URLs (snapshot)"],
        rows: [
          ["Remaining documents", "714"],
          ["Website", "298"],
          ["Orders", "107"],
          ["Order archive", "53"],
          ["Tenders", "31"],
          ["Contacts", "2"],
        ],
        caption: "URLs routed into each collection at the time of my work",
      },
      {
        type: "p",
        text: "The first routing classifier alone averaged 1.5 s in the same development log. A team evaluation of the same retrieval design on a different tenant measured Ragas faithfulness of 0.93; I don't present that as a result for this deployment.",
      },
    ],
    learned: [
      {
        type: "list",
        items: [
          "**Crawling is a product problem, not a script.** Government sites hide their best content behind interaction. Separating link discovery (a real browser) from content extraction (plain HTTP and parsers) kept both manageable.",
          "**Most of a RAG system's knowledge is in documents.** With 680 documents against 265 pages, OCR quality and table handling mattered more than prompt wording.",
          "**Cache anything you pay for.** Page-range OCR results on disk made failed runs cheap to retry.",
          "**Recall and precision are separate stages.** The union raises recall and the cross-encoder fixes precision, but a fixed threshold must be tuned per corpus.",
          "**Routing beats one big index when intents differ,** at the cost of extra LLM calls and new failure modes, such as an unexpected classifier answer.",
          "**What I'd do differently:** embed each query once, use deterministic classifiers with structured output, multilingual embeddings for bilingual data, structure-aware chunking on the Markdown headings OCR already produces, and an evaluation set for this deployment before tuning.",
        ],
      },
    ],
  },
  technologies: [
    { group: "Languages & backend", items: ["Python", "FastAPI (platform)", "Hasura GraphQL (platform config)"] },
    { group: "Crawling", items: ["Playwright (Chromium)", "httpx", "BeautifulSoup", "pandas"] },
    { group: "Documents & OCR", items: ["Azure Document Intelligence (layout)", "Docling"] },
    { group: "Embeddings & reranking", items: ["BGE small / base / large v1.5", "Stella 400M / 1.5B", "SPLADE", "BGE-Reranker-v2-m3"] },
    { group: "LLMs", items: ["Azure OpenAI GPT-4o (routing)", "Answer model from the chatbot's config", "Azure AI Foundry agent (web-search fallback)"] },
    { group: "Vector store & infra", items: ["Milvus (dense, sparse, hybrid RRF)", "NVIDIA L40S GPU server", "Docker"] },
  ],
  reading: [
    { label: "Playwright for Python", href: "https://playwright.dev/python/", note: "Headless browser automation behind the crawler" },
    { label: "Milvus hybrid search", href: "https://milvus.io/docs/multi-vector-search.md", note: "Multi-vector search with RRF fusion" },
    { label: "Azure Document Intelligence layout model", href: "https://learn.microsoft.com/en-us/azure/ai-services/document-intelligence/prebuilt/layout", note: "Layout-aware OCR for scanned PDFs" },
    { label: "BGE-Reranker-v2-m3", href: "https://huggingface.co/BAAI/bge-reranker-v2-m3", note: "The cross-encoder reranker" },
    { label: "Architecture docs and crawl outputs", note: "Private company repository, available to discuss in interviews" },
  ],
  related: ["bodhaiq", "policy-impact"],
};
