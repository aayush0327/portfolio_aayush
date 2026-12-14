# Portfolio Research — GenAI / AI Systems Engineer

> **Prepared:** 2026-12-14 · **Source of evidence:** the GPU server workspace (`/project`), mainly the Silverbot / ChatGenius repository at `/project/LLM`.
> **Scope note:** Of the seven projects named in the brief, only one, the **Silverbot RAG chatbot (Mumbai Customs Zone 3 deployment)**, exists on this server. The other six were searched for and **not found** (see §5–§11). Nothing in this document is invented to fill those gaps.
> **Your stated role (from you, 2026-12-14):** you built the main RAG pipeline and the data extraction, you worked only on the Mumbai Customs client (chatbot 257), and you wrote a Playwright crawler that extracts links from dynamic pages.

### Evidence labels used in this document

| Label | Meaning |
|---|---|
| **[MEASURED]** | A number written by code or a tool at run time (log header, eval JSON, file count). |
| **[REPORTED]** | A number stated in project documentation but not backed by a raw measurement file. |
| **[NEEDS CONFIRMATION]** | Plausible from the code, but you must confirm it (usually ownership or intent). |
| **[BENCHMARK REQUIRED]** | No measurement exists; the benchmark to run is suggested. |
| **[DEPLOYMENT STATUS UNCONFIRMED]** | Code exists, but there is no proof of production use in the repo. |
| **[TEAM]** | Work in the repository done by a colleague, per git history or code comments. |

### An important caveat on ownership evidence

`git log` in `/project/LLM` starts on **2025-12-01**. Its 100 commits are by `abhi.bhimani` (77 + 2), `vraj.patel` (14), `Jaimin Patel` (6) and `Akshat` (1). **None are by you.** Your Mumbai Customs work predates that history: the Playwright crawl log is dated 2025-05-19, and 156 of the Azure Document Intelligence result folders are dated 2025-05-24. Your own folder `/project/Aayush/Mumbai_custom` (copied 2025-07-16) contains the same `Playwright.py`, `CrawlerScript.py` and `MilvusManager_mumbai.py`, along with a 257 run log. Those files are byte-identical to the copies in colleagues' folders, though. The repositories therefore **cannot prove** which lines you wrote. The only place your name appears in git is the **MyBotGenie frontend** (68 commits, see §8 and §12). Throughout this document:

- What you told me is treated as your contribution, and marked **[NEEDS CONFIRMATION]** where the split is not obvious.
- Later changes that git attributes to colleagues are marked **[TEAM]**. The main one is the 2026-09-01 Azure AI Search → Milvus migration for chatbot 257, which is abhi.bhimani's.

---

## 1. Portfolio Overview

| # | Project in brief | Status on this server | Case study |
|---|---|---|---|
| 1 | BodhaIQ – Enterprise AI OS | **Not found** | §5 (placeholder only) |
| 2 | SAP Copilot | **Not found** (only a commented-out Azure endpoint named `sap-invoice` appears in `CrawlerScript.py`, which is not evidence of the project) | §6 |
| 3 | AP Invoice Processing | **Not found** | §7 |
| 4 | MyBotGini → actually **MyBotGenie** | **Found as a platform.** "MyBotGenie.AI" is the product brand (`mybot_frontend` footer and login page; `mybotgenie.ai` in Grafana config). Silverbot/ChatGenius is its backend, so the 257 chatbot *is* a MyBotGenie deployment. You have **68 commits** in `mybot_frontend` (2026-04-03 → 2026-11-30). | §8 |
| 5 | On-Premise LLM Inference (Gemma / vLLM / MI300X) | **Not found** as a project; there is only a `~/.config/vllm` folder | §9 |
| 6 | DPR / Appraisal Platform | **Not found** | §10 |
| 7 | Policy Management System | **Not found** ("policy" hits are crawled PDF names only) | §11 |
| — | **Silverbot RAG Chatbot: Mumbai Customs Zone 3 (chatbot 257)** | **Found, analysed in depth** | §4 (ranking) and the full case study below |

**How the search was done:** `find / -maxdepth 5` for directories matching bodha, sap*copilot, invoice, botgini, dpr, appraisal, policy, vllm, gemma, mi300, plus a listing of every git repository under `/project` and `/home`. Those projects probably live on other machines or in other GitLab groups. Run this same analysis there.

### Portfolio-ready summary (the one verified project)

> **Mumbai Customs Zone 3 AI Assistant.** I built the retrieval-augmented generation pipeline and the data-extraction layer for a government customs chatbot. A Playwright crawler discovers pages and documents on a JavaScript-driven, paginated, tabbed site. Azure Document Intelligence and Docling turn PDFs into structured Markdown. A multi-stage retrieval pipeline over Milvus combines five dense embedding models and one sparse (SPLADE) model, cascaded and fused with RRF, then reranked with BGE-Reranker-v2-m3. A two-level GPT-4o query router sends each question to one of six domain collections (contacts, website, orders, order archive, tenders, remaining documents).

---

## 2. Professional Profile

*Built only from evidence in this repository. Expand it once the other projects are located.*

**Headline (draft):** GenAI Engineer who builds RAG systems end-to-end, from web crawling and document parsing to multi-model retrieval, reranking and query routing, for government and enterprise knowledge bases.

**What the evidence supports:**
- Building **ingestion pipelines** for messy public-sector content: dynamic web pages, tabbed and paginated listings, scanned and tabular PDFs, mixed-language text.
- Designing **multi-stage retrieval**: model cascades, hybrid sparse + dense search with RRF, cross-encoder reranking, score thresholds.
- **Domain-aware query routing**: LLM classifiers that pick the collection, plus acronym expansion and graceful fallbacks.
- Working with **Milvus** at the schema and index level: multi-vector collections, sparse inverted index, a parallel title collection.
- Working with **Azure AI services**: Document Intelligence `prebuilt-layout`, Azure OpenAI GPT-4o, and an Azure AI Foundry agent for web-search fallback.

**[NEEDS CONFIRMATION]** years of experience, employer and title (the workspace suggests Silver Touch Technologies; confirm whether you want it named), and whether you also worked on the FastAPI layer, FAQ module or observability.

---

## 3. Technical Expertise (evidence-backed)

| Area | Evidence in this repo | Your involvement |
|---|---|---|
| Web crawling (dynamic) | `Features/Playwright.py` — `PlaywrightCrawler` | Yours (stated) |
| Web crawling (static) + HTML cleaning | `CrawlerScript.py` — `crawl_website`, `replace_table_with_json_in_string`, `clean_txt`, `get_header_footer` | Data extraction (stated) [NEEDS CONFIRMATION: wrote it, or adapted an existing one?] |
| PDF/OCR → Markdown | `CrawlerScript.py` — `process_document_to_markdown` (Azure DI, parallel page ranges, on-disk cache); `pdf_to_txt` (Docling) | Data extraction (stated) |
| Chunking | `Extract_data.py` — `create_chunks_from_crawled_data` | Data extraction (stated) |
| Multi-vector indexing | `Features/MilvusManager.py` — `_create_schema`, `_create_index_params`, `upsert_data` | RAG pipeline (stated) |
| Multi-stage retrieval | `MilvusManager.similarity_search` | RAG pipeline (stated) [NEEDS CONFIRMATION: did you design the cascade, or was it shared platform code?] |
| Query routing (257) | `MilvusManager.similarity_search_257`; prompts `contact_general`, `orders_tender_all` in `prompts.py` | 257-specific (stated) |
| Query pre-processing | `mubai_cargo_wordmapper_list` (44 acronyms), `ChatGenius.py:804-894`, applied at `:1138-1151` | 257-specific [NEEDS CONFIRMATION] |
| Web-search fallback | `get_answer_for_web_search`, `Features/get_llm_answer.py:945` | 257-specific [NEEDS CONFIRMATION] |
| RAG evaluation | `Evaluation/scripts/*` (run on chatbot 698, not 257) | [TEAM] — not claimed |
| Observability (OpenTelemetry spans/metrics in retrieval) | `MilvusManager.py` tracer/meter calls | [TEAM] most likely (feature_grafana branch, 2026) |

---

## 4. Project Comparison & Ranking

| Project | Category | My Role | Main AI Technology | Backend | Complexity | Evidence Available |
|---|---|---|---|---|---|---|
| MyBotGenie frontend (workflow builder / dashboard) | Product UI | 68 commits: workflow UI, analytics, widget, ESIC | — (UI for an LLM workflow engine) | Next.js 14, Hasura, Postgres | Medium | Strong (git authorship) |
| Silverbot: Mumbai Customs Zone 3 (chatbot 257) | Enterprise/Government RAG chatbot | RAG pipeline, data extraction, Playwright crawler (client-specific) | Milvus multi-vector retrieval (BGE ×3, Stella ×2, SPLADE), BGE-Reranker-v2-m3, GPT-4o routing, Azure Document Intelligence | FastAPI (Python), Milvus, Hasura GraphQL | High | Strong for code; weak for authorship (git predates nothing of yours); partial metrics |
| BodhaIQ | — | — | — | — | — | **Not found** |
| SAP Copilot | — | — | — | — | — | **Not found** |
| AP Invoice Processing | — | — | — | — | — | **Not found** |
| On-Prem LLM Inference | — | — | — | — | — | **Not found** |
| DPR / Appraisal | — | — | — | — | — | **Not found** |
| Policy Management | — | — | — | — | — | **Not found** |

**Ranking:** a ranking of one is not meaningful. On its own merits, for a GenAI engineer with 2–3 years' experience, the Mumbai Customs project is a **strong portfolio piece**:

1. It goes well beyond "call an LLM API". It covers crawling, OCR, chunking, multi-model indexing, cascaded and hybrid retrieval, reranking and routing.
2. It has a real public-sector user base and real data problems: tabbed and paginated listings, scanned orders, Hindi/English mix, and acronym-heavy queries.
3. It contains honest trade-offs worth discussing in an interview (see §Decisions).

Its weaknesses as a portfolio piece: no 257-specific retrieval-quality numbers, and no authorship trail. Both can be fixed (see §15–16).

Once the other projects are located, rank them on: (a) depth of AI engineering beyond API calls, (b) your share of ownership, (c) measurable results, (d) whether you can show it publicly (sanitised).

---

## 5. BodhaIQ — Complete Case Study

**NOT FOUND on this server.** No directory, repository, README or code reference matching "bodha" exists under `/project` or `/home`. No case study has been written, to avoid fabrication. **Needed:** path or repo URL, and access.

## 6. SAP Copilot — Complete Case Study

**NOT FOUND.** The only related string is a commented-out Azure Document Intelligence endpoint named `sap-invoice` in `CrawlerScript.py` (around line 1192). That suggests a colleague or you used a DI resource for SAP invoices, but it is **not** evidence of a SAP Copilot codebase. **Needed:** repository location.

## 7. AP Invoice Processing — Complete Case Study

**NOT FOUND** (see the `sap-invoice` note above, which may be related). **Needed:** repository location.

## 8. MyBotGini (MyBotGenie) — Complete Case Study

**Found, but not as a separate project.** "MyBotGenie" is the multi-tenant chatbot product:
- **Frontend:** `/project/Mumbai_customs/mybot_frontend`. Package name `mybotgenie`; Next.js 14.2.10, React 18, Postgres 16, Hasura v2.44, Redis 7. 58 contributors, commits from 2023-11-29.
- **Backend:** `/project/LLM` (Silverbot/ChatGenius) and its 257-only fork `/project/Mumbai_customs/mybot_backend`.

The brief describes MyBotGini as "web crawling and enterprise knowledge assistant". That matches the backend crawling/RAG work, which is written up in full in the **Mumbai Customs case study** below. A separate MyBotGenie case study would duplicate it. Instead, the Mumbai Customs case study should be framed as *"my RAG and ingestion work on the MyBotGenie platform"*.

**Your verified frontend contribution** (git, `mybot_frontend`, 68 commits on branches `dev_aayush`, `dev_aayush_bugfix`, `ui_fix_aayush`, `ui_fix_main`, 2026-04-03 → 2026-11-30):
- **Workflow builder / engine UI:** export on the workflow-management page, version dropdown, renaming workflows and editing descriptions, button-node sequencing, copy-button configuration, message-node table action names, base-URL configuration for all workflows, "new workflows" (89 files under `public/workflows`), a step-by-step guide.
- **Dashboard:** analytics tabs (dropdowns, moving the search in `PlatformTab.jsx`), audit-log tooltips, a fix for slow loading of the chatbot-configuration page, date-time formatting, PDF/XLSX download fixes.
- **Chat widget:** file-upload UI (multiple descriptions for multiple files, variables in uploads), emoji / English-only handling, showing the bot message at the top, a fix for a private-key issue in `chatbot.js`.
- **Tenant work:** "done for ESIC", Mumbai widget assets, and the 2026-11-30 handover packaging ("added data and hasura json", "cleaned code").

This contradicts your statement that you worked *only* on Mumbai Customs. **[NEEDS CONFIRMATION]**: include the frontend/workflow work in the portfolio, or leave it out? It is product engineering rather than GenAI, so it could appear as a short "full-stack" bullet.

## 9. On-Premise LLM Inference — Complete Case Study

**NOT FOUND.** There are no vLLM serving configs, benchmark scripts or Gemma/MI300X material under `/project`. The repo's `config.ini` points `gpt-oss` at a remote self-hosted endpoint, and memory notes mention a `gemma-4-31b` target that is unreachable from this server. Neither shows inference work by you. **Needed:** repo location and any benchmark logs (TTFT, tok/s, concurrency).

## 10. DPR Appraisal Platform — Complete Case Study

**NOT FOUND.** **Needed:** repository location.

## 11. Policy Management System — Complete Case Study

**NOT FOUND.** "Policy" matches on this server are only crawled government PDFs (for example under `/project/Aayush/Task_1_Similarity_Search/`). **Needed:** repository location.

---

# Silverbot RAG Chatbot — Mumbai Customs Zone 3 (chatbot 257) — Complete Case Study

## Version A — Short Project Card

**Mumbai Customs Zone 3 — AI Knowledge Assistant**
*A retrieval-augmented chatbot answering public and trade queries from a customs zone's website, public notices, standing orders, tenders and contact directory.*

- **Problem solved:** The information was spread across hundreds of web pages and hundreds of PDF notices and orders, many scanned or tabular, on a site whose listings load through tabs and JavaScript pagination. Keyword search and a generic chatbot could not reach it reliably.
- **My contribution:** I built the RAG pipeline and the data-extraction layer for this client, including a Playwright crawler for dynamic pages and Azure Document Intelligence-based PDF-to-Markdown conversion.
- **Key technologies:** Python, Playwright, Azure Document Intelligence, Docling, Milvus, BGE (small/base/large), Stella 400M/1.5B, SPLADE, BGE-Reranker-v2-m3, Azure OpenAI GPT-4o, FastAPI.
- **Verified highlights:**
  1. Crawled the full site: **265 pages and 680 document links** discovered in one crawl, including tab- and pagination-driven listings **[MEASURED, `Features/URLS/*.txt`]**.
  2. Organised the corpus into **6 routed Milvus collections**, with URL counts from website 298 to remaining documents 714 **[MEASURED, `Features/URLS/chatbot_257_*.json`]**. A two-level GPT-4o classifier picks the collection for each query.
  3. Retrieval fuses **6 embedding signals** (BGE cascade 200→100→50, Stella title search, SPLADE + Stella-1.5B RRF hybrid), then a **cross-encoder reranker with a 0.5 threshold** (`MilvusManager.similarity_search`).
- **Links:** Demo: `[PLACEHOLDER — public site widget, confirm OK to link]` · Source: `[PRIVATE — do not link]`

---

## Version B — Full Technical Case Study

### 1. Overview

| Field | Value |
|---|---|
| Project name | Silverbot (internal code name ChatGenius): Mumbai Customs Zone 3 deployment, chatbot ID 257 |
| Category | Production RAG chatbot / government knowledge assistant |
| One-liner | A multi-collection, multi-model RAG assistant over a customs zone's website and document archive. |
| Platform context | Silverbot is a multi-tenant chatbot platform. Each chatbot ID has its own Milvus collections, model config (from Hasura) and optional custom logic. Chatbot 257 has the most custom logic of any tenant (`CLAUDE.md` lists it first under "Hardcoded Chatbot IDs"). |
| Business purpose | Answer questions from importers, exporters, customs brokers and the public: procedures, documents, officer contacts, standing and office orders, tenders and auctions. Answers link back to the source site. |
| Target users | Trade users and the public visiting `mumbaicustomszone3.gov.in`. |
| Main use cases | (1) "How do I file an IGM at the EDI service centre?" — procedure; (2) contact and holiday queries; (3) "Which officer was transferred under order X?" — orders and archive; (4) tender lookups, redirecting to the tender page for old tenders. |
| Status | Code is live in the platform repo; `similarity_search_257` is called on every 257 request (`ChatGenius.py:1513-1515`). **[DEPLOYMENT STATUS UNCONFIRMED]** for the public widget and its traffic. |
| Technically interesting | Dynamic-site crawling; OCR of scanned government orders; six-signal retrieval with a model cascade; LLM-driven collection routing with fallbacks; acronym expansion for domain jargon. |

### 2. The Problem

**Verified from code and data** (what the system had to handle):
- **Dynamic listings.** Notices and orders sit behind tab buttons (`#tab{n}-btn`) and paginated links (`a.page-link[href*="page=N"]`, `FetchPublicNoticeDocData`). A plain HTTP crawler never sees these links. Evidence: `PlaywrightCrawler.switch_tab` and `process_pagination` in `Features/Playwright.py`.
- **Document-heavy corpus.** One crawl found 680 document links against 265 HTML pages (`Features/URLS/document_urls.txt`), so most of the knowledge lives in PDFs.
- **Scanned and tabular PDFs.** Orders and public notices needed layout-aware OCR. Evidence: Azure DI `prebuilt-layout` in `process_document_to_markdown`, and 388 cached result folders in `/project/LLM/azurpdf_result/`.
- **Mixed language.** The platform drops documents with ≥10% non-ASCII text, but 257 is explicitly exempt (`Extract_data.py`: `if chatbot_id == 257 or calculate_non_english_percentage(content) < 10`). Bilingual Hindi/English customs documents would otherwise be lost.
- **Jargon.** Users type IGM, BoE, CHA and similar. 44 acronyms are expanded before retrieval (`ChatGenius.py:804-894`).
- **Heterogeneous intents.** Contact lookups, procedural questions, personnel orders and tenders need different sources. Hence the routing in `similarity_search_257`.

**Assumptions [NEEDS CONFIRMATION]:**
- Before the chatbot, users searched the site manually or phoned the office.
- The client asked for contact and holiday queries to be answered precisely, which is why a dedicated e-Sampark collection exists.
- Old tenders should redirect to the tender page rather than be answered. This is implemented, but the business reason is assumed.

**Without the system:** users would have had to browse tabbed listings and open individual PDFs, many scanned and not text-searchable, to find an order or procedure.

### 3. My Role

**From your statement, mapped to code:**

| Area | What you did (stated) | Where it lives now | Confidence |
|---|---|---|---|
| Dynamic-page link discovery | Designed and wrote the Playwright crawler: tab switching, pagination, document-link separation, retries, URL normalisation | `Features/Playwright.py` (`PlaywrightCrawler`, `crawl_target_url`; `__main__` targets the client site) | High: you stated it, and the crawl outputs match the client site |
| Data extraction | HTML → cleaned text with tables turned into JSON; PDF → Markdown with Azure DI, parallel page ranges and an on-disk cache; Docling fallback; failed-URL retry loop | `CrawlerScript.py`, `Extract_data.py` (`extract_all_data`, `__main__` re-runs `non_extracted_urls.json` with `chatbot_id=257`) | Stated. **[NEEDS CONFIRMATION]** which functions are originally yours vs. shared platform code |
| Main RAG pipeline | Multi-stage retrieval and indexing in Milvus; 257 routing over six collections | `Features/MilvusManager.py` (`similarity_search`, `similarity_search_257`, `upsert_data`, `_create_schema`) | Stated. **[NEEDS CONFIRMATION]** whether the generic cascade in `similarity_search` was your design or pre-existing platform code you extended for 257 |
| Client scope | Mumbai Customs only | Chatbot 257 | You stated it |

**Developed by others [TEAM] — do not claim:**
- **Azure AI Search → Milvus migration of the 257 order collections** (commit `df9c447`, abhi.bhimani, 2026-09-01; code comments dated 2026-08-27). Your original routing sent `order` and `order_archive` to Azure AI Search (still visible in `Features/MilvusManager_mumbai.py`). A colleague moved them to Milvus later.
- OpenTelemetry / Grafana instrumentation (current `feature_grafana` branch).
- The RAG evaluation framework under `Evaluation/` (run on chatbot 698).
- Rate limiting (slowapi), the MEA/DGH/ISTI tenants and the agentic `Integrated_API/`.
- **[NEEDS CONFIRMATION]** the FastAPI request layer, FAQ module, translation and conversation history. These are platform-wide, so you probably did not build them unless you say so.

### 4. Architecture

#### 4.1 High-level architecture (as implemented)

```mermaid
flowchart LR
  subgraph Ingestion["Offline ingestion (your scope)"]
    PW["PlaywrightCrawler<br/>Features/Playwright.py<br/>tabs + pagination"] --> URLS["URL lists<br/>pages / documents"]
    URLS --> EX["extract_all_data<br/>Extract_data.py"]
    EX -->|HTML| CW["crawl_website<br/>httpx + BeautifulSoup<br/>tables→JSON"]
    EX -->|PDF| DI["process_document_to_markdown<br/>Azure DI prebuilt-layout<br/>(cached in azurpdf_result/)"]
    EX -->|PDF, default path| DL["pdf_to_txt<br/>Docling → Markdown"]
    CW --> CH["create_chunks_from_crawled_data<br/>2000/400 web · 2500/500 PDF chars"]
    DI --> CH
    DL --> CH
    CH --> UP["MilvusManager.upsert_data<br/>6 embeddings / chunk<br/>+ title collection"]
  end

  subgraph Store["Milvus collections (chatbot 257)"]
    C1[(257_website)]
    C2[(257_esampark)]
    C3[(257_order)]
    C4[(257_order_archive)]
    C5[(257_tender)]
    C6[(257_remaining)]
    T[("*_title collections")]
  end
  UP --> Store

  subgraph Online["Online query path"]
    API["FastAPI /chatbot/askquery<br/>ChatGenius.py"] --> ACR["Acronym expansion<br/>44 terms"]
    ACR --> FAQ{"FAQ match?<br/>threshold 0.993"}
    FAQ -->|no| R257["similarity_search_257<br/>GPT-4o router"]
    R257 --> MS["similarity_search<br/>title → BGE cascade → hybrid RRF → rerank"]
    MS --> Store
    R257 --> LLM["get_answer<br/>model from Hasura config"]
    R257 -->|no chunks| WEB["Azure AI Foundry agent<br/>web-search fallback"]
  end
```

#### 4.2 Sequence diagram: one chatbot 257 query

```mermaid
sequenceDiagram
  autonumber
  participant U as Website widget
  participant A as FastAPI askquery (ChatGenius.py)
  participant F as FAQ store
  participant R as MilvusManager.similarity_search_257
  participant G as Azure OpenAI GPT-4o (classifier)
  participant M as MilvusManager.similarity_search
  participant V as Milvus
  participant L as get_answer (LLM)
  participant W as Web-search agent

  U->>A: POST /chatbot/askquery?path_number=257&question=...
  A->>A: API key check, rate limit, language detect/translate
  A->>A: Expand acronyms (regex over 44 terms)
  opt faq=true
    A->>F: get_faqs(threshold=0.993)
    F-->>A: match → return FAQ answer
  end
  A->>R: similarity_search_257(query, top_k=5, threshold=0.5)
  R->>G: Prompt.contact_general
  G-->>R: "contact" | "general"
  alt contact
    R->>M: chatbot_257_esampark
  else general
    R->>M: chatbot_257_website
    opt fewer than 5 chunks
      R->>G: Prompt.orders_tender_all
      G-->>R: "order" | "tender" | "remaining"
      R->>M: order (→ order_archive if still <5) / tender / remaining
    end
  end
  M->>V: title search, BGE 200→100→50, SPLADE+Stella-1.5B RRF(50)
  M->>M: BGE-Reranker-v2-m3, keep score > 0.5
  M-->>R: [{content, distance}]
  R-->>A: chunks (or ["tender not found"])
  alt tender not found
    A-->>U: redirect message + tender page link
  else chunks found and (session or low score)
    A->>A: rephrase from history → re-search
  else no chunks
    A->>W: get_answer_for_web_search
    W-->>A: answer or fallback + official links
  end
  A->>L: get_answer(chatbot 257, question, context)
  L-->>A: HTML answer
  A-->>U: {answer, urls, related_questions, timings}
```

#### 4.3 Component by component

| Component | File / symbol | Responsibility |
|---|---|---|
| Dynamic crawler | `Features/Playwright.py` · `PlaywrightCrawler.crawl` | Headless Chromium, `networkidle` waits, a frontier set of URLs to visit, 3 retries with a 10 s back-off, 2 s politeness delay, 120 s timeouts. Writes `playwright_urls.txt`, `document_urls.txt` and a de-duplicated `<domain>.txt`. |
| Tab and pagination handling | `switch_tab`, `process_pagination` | Clicks `#tab{n}-btn` in turn, then follows `page=N+1` or `FetchPublicNoticeDocData` links, up to 30 pages. |
| Link classification | `is_valid_url`, `is_document_url`, `filter_urls` | Keeps same-domain links only, drops media, separates documents (.pdf/.doc/.xls/.ppt/.txt/.rtf) and strips URL fragments. |
| Static page extraction | `CrawlerScript.crawl_website` | httpx with a browser UA and 30 s timeout; strips header, footer, script and style; converts `<table>` to JSON records via pandas; `clean_txt`. |
| Header/footer capture | `get_header_footer` | Header and footer are stored once as separate documents instead of repeating in every chunk. |
| PDF OCR (Azure) | `process_document_to_markdown` | Azure DI `prebuilt-layout`; splits the document into 8-page ranges analysed by 4 threads; caches raw JSON per range in `azurpdf_result/<pdf>/` so re-runs skip paid calls; converts tables to JSON and Markdown. |
| PDF parsing (default) | `pdf_to_txt` | Docling `DocumentConverter` → Markdown. |
| Orchestration | `Extract_data.extract_all_data` | Routes each URL to the PDF or HTML path, validates length and language, collects failures into a list that gets retried. |
| Chunking | `create_chunks_from_crawled_data` | Fixed-size character windows with overlap; each chunk is prefixed with `url:` / `Title:` (or `File Title:`) so the embedding carries the source. |
| Indexing | `MilvusManager.upsert_data` | Deletes old rows by title, embeds titles into `<coll>_title` and chunks into `<coll>` with 8 threads, inserts in batches of 32. |
| Retrieval | `MilvusManager.similarity_search` | Four stages (§4.6). |
| 257 router | `MilvusManager.similarity_search_257` | Two-level GPT-4o classification over six collections, with fill-up-to-5 logic. |
| API | `ChatGenius.askquery` (`/chatbot/askquery`), `askquery_stream` (`/chatbot/askquery/stream`) | Request pipeline: acronym expansion, FAQ lookup, retrieval, history-based rephrasing, LLM call, fallbacks. |

#### 4.4 Request lifecycle walkthrough

1. **Entry.** `POST /chatbot/askquery` with `question`, `path_number=257`, optional `session_id`, `faq` and `stream`. slowapi limits apply (fallback 300/min per IP, 30/min per session; `ChatGenius.py:959-960`).
2. **Normalisation.** One compiled regex replaces every acronym in `mubai_cargo_wordmapper_list` with its expanded form, e.g. `igm` → "Import General Manifest (IGM)" (`ChatGenius.py:1138-1151`).
3. **FAQ short-circuit.** For 257 the FAQ similarity threshold is **0.993**, much stricter than the default (`ChatGenius.py:1513`), so only near-identical questions return canned answers.
4. **Routing and retrieval.** `similarity_search_257(top_k=5, threshold=0.5)`: see §4.2.
5. **Conversational refinement.** If there is a session, or the top chunk scores below 0.3, the question is rewritten from conversation history and retrieval runs again (`ChatGenius.py:~1566-1588`).
6. **Fallbacks.** If the sentinel `["tender not found"]` comes back, the user is redirected to the tender page. If no chunks come back, the Azure AI Foundry web-search agent runs. If that fails, the user gets "Unable to provide answer…" with official CBIC/DGFT links.
7. **Generation.** `get_answer` picks the model from the chatbot's Hasura config (`model_name` → gpt-4o / gpt-4o-mini / Llama / …). **[NEEDS CONFIRMATION]** which model 257 uses in production.

#### 4.5 Important endpoints

| Endpoint | Responsibility |
|---|---|
| `POST /chatbot/askquery` | Main Q&A (non-streaming), including all 257 logic. |
| `POST /chatbot/askquery/stream` | Streaming variant. |
| `POST /chatbot/extract_data` | Triggers ingestion (`handle_extraction` → `extract_all_data` → FAQ generation). |
| `POST /chatbot/add_faqs` | FAQ management. |

*Note:* `CLAUDE.md` and `docs/CHATBOT_257_ARCHITECTURE.md` say `/api/askquery`. The code registers `/chatbot/askquery`. Use the code path.

#### 4.6 Retrieval pipeline (actual parameters from `similarity_search`)

```mermaid
flowchart TD
  Q[Query] --> E["_generate_embeddings<br/>bge_small, bge_base, bge_large,<br/>stella_small, stella_large, SPLADE"]
  E --> T1["Title search on &lt;coll&gt;_title<br/>stella_small, limit = top_k titles"]
  T1 --> T2["Main collection, filter title in titles<br/>stella_small, limit 50"]
  E --> B1["bge_small · limit 200"] --> B2["bge_base · filter id in prev · limit 100"] --> B3["bge_large · filter id in prev · limit 50"]
  E --> H["Hybrid: SPLADE (IP, 100) + Stella-1.5B (COSINE, 100)<br/>RRFRanker → 50"]
  T2 --> U["Union, de-duplicated by id"]
  B3 --> U
  H --> U
  U --> RR["BGE-Reranker-v2-m3 · top_k"] --> TH{"score > threshold<br/>(0.5 for 257)"} --> OUT["[{content, distance}]"]
```

Index configuration (`_create_index_params`): dense fields use **FLAT + COSINE** and the sparse field uses **SPARSE_INVERTED_INDEX + IP** (`drop_ratio_build=0.2`). *`CLAUDE.md` says HNSW/IP; that is out of date.*

### 5. Decisions & Trade-offs

*"Alternatives" are limited to those visible in the code. Retrospective suggestions are labelled **[RETROSPECTIVE]**.*

| # | Problem | Chosen solution | Visible alternative | Why (evidence / inferred) | Pros | Cons / trade-off |
|---|---|---|---|---|---|---|
| D1 | Links hidden behind tabs and JS pagination | **Playwright** headless Chromium with explicit tab and pagination clicks | httpx + BeautifulSoup crawler (`crawl_website`), used for content | Static fetching cannot trigger click handlers | Finds links that only appear after interaction | Slow: **21,212 s (~5.9 h)** for one full crawl [MEASURED]; selectors are site-specific (`#tab{n}-btn`, `FetchPublicNoticeDocData`) |
| D2 | Scanned and tabular PDFs | **Azure DI `prebuilt-layout`** with page-range parallelism and a JSON cache | Docling (`pdf_to_txt`), the platform default | Better table and scan handling [NEEDS CONFIRMATION: was this compared?] | Layout-aware tables; the cache makes re-runs free | Paid per page; adds a cloud dependency; today it is gated behind `chatbot_id == 257000000000000000`, so it is **effectively disabled** in the current code and the PDF path falls back to Docling [NEEDS CONFIRMATION: intentional after the initial load?] |
| D3 | Tables lose meaning when flattened | Convert HTML and DI tables to **JSON records** inside the text | Plain-text flattening | Keeps the column↔value link for the LLM | Better answers on tabular orders | JSON is token-heavy; long tables can split across chunks |
| D4 | Chunking | Fixed character windows, **2000/400 (web)** and **2500/500 (PDF)**, with a source-prefix header | — | Simple and predictable; larger windows for PDFs | Source attribution inside each chunk | Ignores the function's own defaults (1000/200) and `config.ini`; can split mid-table or mid-sentence [RETROSPECTIVE: structure-aware chunking on the Markdown headings DI/Docling already emit] |
| D5 | One embedding model misses things | **Six signals**: BGE cascade, Stella title search, SPLADE+Stella RRF, unioned | Single-model search | Higher recall. Team evaluation on chatbot 698 found the union improved Recall@10 by +0.1034 over the best single model [MEASURED, TEAM] | Recall | Embeds every query 6× (in fact 12×, see C3); more GPU memory; more latency |
| D6 | Precision after a high-recall union | **Cross-encoder rerank** (BGE-Reranker-v2-m3), threshold 0.5 for 257 | No rerank / threshold 0 (used by non-257 tenants) | Filters noise before the LLM | Fewer irrelevant chunks | The same evaluation found a 42.9% ground-truth drop rate and MRR −0.0818 on chatbot 698 [MEASURED, TEAM, not 257] |
| D7 | Different intents need different sources | **Six collections + two GPT-4o classifiers** | One big collection | Contacts, orders and tenders differ a lot in vocabulary and freshness | Precise contact answers; can say "old tender, see page" | Up to **2 extra LLM calls** per query; classifier at `temperature=0.7` is non-deterministic [RETROSPECTIVE: temperature 0 + structured output, or a small local classifier] |
| D8 | Bilingual documents | Exempt 257 from the non-English filter | Platform drops ≥10% non-ASCII | Government documents are bilingual | Keeps Hindi/English documents | English-only embedding models (BGE-en, Stella-en) embed Hindi poorly [RETROSPECTIVE: bge-m3 / multilingual-e5] |
| D9 | Domain jargon | Static acronym dictionary (44 entries) | — | Cheap and deterministic | Better recall on acronyms | Hand-maintained; at least one ambiguous mapping (`"sb"` → "Spices Board", while SB usually means Shipping Bill in customs) [NEEDS CONFIRMATION] |
| D10 | Vector store | **Milvus** (multi-vector + sparse + hybrid search) | Azure AI Search (used by the original order collections and other tenants) | One store for dense, sparse and hybrid with RRF | Self-hosted on the GPU server | The team later migrated 257's Azure collections to Milvus [TEAM] |

### 6. Challenges

| # | Issue | Cause | How it was diagnosed (evidence) | Solution | Outcome | Further improvement |
|---|---|---|---|---|---|---|
| C1 | Listings invisible to the static crawler | JS-driven tabs and pagination | Tab and pagination selectors coded per site | Playwright tab/pagination traversal | 265 pages + 680 documents discovered [MEASURED] | Parallel browser contexts; incremental crawls using sitemap or `Last-Modified` |
| C2 | Flaky government servers and slow pages | Timeouts, SSL issues | `ignore_https_errors`, 120 s timeouts, 3 retries, 10 s back-off in `crawl()` | Retry and back-off; `--disable-dev-shm-usage` for the Linux server | Crawl completed | Exponential back-off; persistent queue so a crash doesn't restart the crawl |
| C3 | Query latency | Each `similarity_search` call runs `_generate_embeddings(query)` **twice**, with all 6 models each time. Routing adds 1–2 sequential GPT-4o calls and up to 3 sequential collection searches | Code (`MilvusManager.py`); `CLAUDE.md` audit #6; the 257 log shows **11.57 s mean / 19.75 s max** for retrieval+routing alone and 1.54 s mean for the first classifier [MEASURED] | **Not yet fixed** | High latency stays the main open issue | Reuse a single embedding dict; run collections in parallel; use a deterministic, local or cached classifier | Reuse a single embedding dict; compute only the models each stage needs |
| C4 | Azure DI cost and re-run time | Large multi-page PDFs | Cache folders per page range | Page-range splitting (8 pages) × 4 threads, plus a JSON cache | 388 documents cached in `azurpdf_result/` [MEASURED: folder count] | Hash-based cache keys (the current key is the filename) |
| C5 | Documents that failed extraction | Download errors, empty or short text | `non_extracted_urls.json` | `__main__` in `Extract_data.py` reloads failed PDF URLs and re-runs `extract_all_data(chatbot_id=257)` | A later snapshot (2025-10-01, in a colleague's copy) lists 37 PDFs still failing [MEASURED] | Classify the failure reason; OCR fallback chain |
| C6 | Contact queries answered from the wrong pages | Contact info is buried in generic pages | Dedicated e-Sampark collection plus the `contact_general` classifier | Routing | **[BENCHMARK REQUIRED]** routing accuracy | Labelled routing test set |
| C7 | Thin results for niche queries | Orders and tenders are absent from the website collection | `len(result) < 5` triggers the second-level classifier and archive fallback | Fill-up-to-5 cascade | — | Run all collections in parallel and rerank once, instead of sequential LLM routing |
| C8 | Latent bug: tender sentinel | In the current code the tender branch does `result.extend(["tender not found"])`, so if website search already returned 1–4 chunks the API's check `similar_chunks == ["tender not found"]` fails and a raw string sits among dict chunks | Code read, `MilvusManager.py` (tender branch) vs `ChatGenius.py:1516`. In your original version (`MilvusManager_mumbai.py`) the sentinel *replaced* `result` | Introduced by a later refactor [TEAM] | **[NEEDS CONFIRMATION]**: worth flagging to the team | Return a typed result object instead of a sentinel string |

### 7. Implementation

**Key files:** `Features/Playwright.py`, `CrawlerScript.py`, `Extract_data.py`, `Features/MilvusManager.py` (+ the earlier `Features/MilvusManager_mumbai.py`), `prompts.py` (`contact_general`, `orders_tender_all`), `ChatGenius.py`.

**Tab and pagination traversal** (`Features/Playwright.py`):

```python
# switch_tab: click #tab{n}-btn, wait for network idle and tab content, advance
tab_button = page.query_selector(f'#tab{self.current_tab}-btn')
if tab_button and tab_button.is_visible():
    tab_button.click()
    page.wait_for_load_state("networkidle")
    page.wait_for_selector(f'#tab{self.current_tab}')
    self.current_tab += 1
# process_pagination: after tabs are exhausted, follow page=N+1 or the AJAX notice pager
next_button = page.query_selector(f'a.page-link[href*="page={current_page + 1}"]') \
           or page.query_selector('a.page-link[href*="FetchPublicNoticeDocData"]')
```

**Azure DI with page-range parallelism and caching** (`CrawlerScript.process_document_to_markdown`): a first `prebuilt-layout` call gets the page count and is saved as `full_document_result.json`. Pages are then split into `"1-8"`, `"9-16"` and so on, and each range is analysed in a `ThreadPoolExecutor(max_workers=ceil(8/2))`. Each range result is saved to `azurpdf_result/<pdf>/pages_<range>/result_<range>.json` and reused on later runs. Results are converted with `convert_result_to_json` / `convert_result_to_markdown`, which render tables as JSON.

**Chunk format** (`Extract_data.create_chunks_from_crawled_data`):

```python
content = f"url: {url} \nTitle: {title} \ncontext:- {text[start:end]}"
start += chunk_size - overlap   # 2000/400 for web, 2500/500 for PDFs
```

**Multi-vector schema** (`MilvusManager._create_schema`): `id` (auto INT64), `url` / `title` VARCHAR(256), `content` VARCHAR(8192), `sparse` SPARSE_FLOAT_VECTOR, and one FLOAT_VECTOR per dense model, with dimensions read from the model at runtime. A parallel `<coll>_title` collection holds title embeddings only, which enables the two-hop title search.

**Cascade retrieval** (`similarity_search`): BGE-small retrieves 200 ids, BGE-base re-scores only those (`filter=f"id in {ids_small}"`, 100), and BGE-large re-scores those (50). Each larger and more accurate model only searches the candidate set the smaller one produced.

**Hybrid search**: `AnnSearchRequest` on `sparse` (IP, 100) and `stella_large` (COSINE, 100), fused by Milvus `RRFRanker()` into 50 results.

**Routing prompts** (`prompts.py:402`, `:458`): plain-text classifiers with long category lists. For example "contact" covers phone, email, address, office hours, guest house and holidays. The model's raw string is compared to `"contact"`, `"general"`, `"order"`, `"tender"` or `"remaining"`, so anything else falls through to "Unknown query" with zero results. That fragility is worth discussing in an interview.

**Configuration and secrets:** model paths are local (`local_files_only=True`); embedding models run on CUDA (fastembed with `CUDAExecutionProvider` for BGE, SentenceTransformers for Stella). ⚠️ **Hardcoded credentials exist** in `Features/MilvusManager.py` (Milvus client constructor) and `CrawlerScript.py` (Azure DI key default argument). Their values are deliberately **not** reproduced here. Recommend rotating the keys and moving them to environment variables before showing any code publicly.

### 8. Results & Metrics

| Metric | Value | Conditions / method | Source | Type |
|---|---|---|---|---|
| Pages discovered by the Playwright crawl | **265** | Full crawl of the client site, run completed 2025-05-19 18:37 | `/project/LLM/Features/URLS/playwright_urls.txt` (header) | MEASURED |
| Document links discovered | **680** | Same crawl | `Features/URLS/document_urls.txt` | MEASURED |
| Unique filtered URLs (pages + documents, fragments removed) | **921** lines | `filter_urls` output | `Features/URLS/mumbaicustomszone3.gov.in.txt` | MEASURED (line count) |
| Crawl wall-clock time | **21,212.10 s (≈5 h 54 m)** | Single browser, sequential, 2 s delay per page | header of both URL files | MEASURED |
| URLs per routed collection | website 298 · remaining 714 · order 107 · order_archive 53 · tender 31 · e-Sampark 2 | Snapshot 2025-07-13 | `Features/URLS/chatbot_257_*.json` | MEASURED (counts) |
| PDFs processed by Azure DI | **388** cached result folders (156 created 2025-05-24) | Filesystem | `/project/LLM/azurpdf_result/` | MEASURED (count) |
| Acronyms normalised | **44** | Static dictionary | `ChatGenius.py:804-894` | MEASURED |
| Order collections after the team's migration | order: 342 chunks / 107 URLs; order_archive: 520 chunks / 156 URLs (was 185 / 53) | Azure → Milvus, 2026-08/09 | code comments in `similarity_search_257` | REPORTED [TEAM] |
| Pipeline retrieval quality (**chatbot 698, not 257**) | Best single model stella_small MRR 0.5004; union Recall@10 0.7931 (+0.1034); reranker MRR −0.0818, drop rate 42.9% (of 29 GT chunks); Faithfulness 0.9276, Context Precision 0.8328, Context Recall 0.8357 | 102 synthetic samples (Ragas), full-RAG on 100 | `Evaluation/results copy/final_report.md`, `*_eval.json` | MEASURED [TEAM]. Same pipeline design, different tenant; **do not present as 257 results** |
| **Retrieval + routing latency (`similarity_search_257`)** | **mean 11.57 s, median 12.88 s, min 3.94 s, max 19.75 s** (n = 39 queries) | Development runs on 2025-07-16 → 2025-07-17, on the L40S server; wall-clock time per call, logged by the function itself | `/project/Aayush/Mumbai_custom/mumbai_customs.log` ("Total time taken for similarity_search_257") | MEASURED (dev, not production load) |
| First-level GPT-4o classification latency | **mean 1.54 s** (n = 39) | Same log | "Time taken for query classification" lines | MEASURED |
| Final 257 corpus in Milvus | **38,926 rows** across 16 collections. Main: chatbot_257 4,326; remaining 26,473; FAQs 2,933; e-Sampark 954; website 634; order_archive 520; order 342; tender 248 (plus title collections) | Export dated 2026-11-26 for the client handover. **Includes later team additions** (the cron job and the order migration) | `/project/Mumbai Customs Zone 3/manifest.json`; same data in `/project/Mumbai_customs/database_backup/milvus_257_data/` | MEASURED (counts); share attributable to you **[NEEDS CONFIRMATION]** |
| Platform end-to-end latency | ~10 s average; stage breakdown 0.5–2.4 s | Not stated | `CLAUDE.md` | REPORTED. **[BENCHMARK REQUIRED]** under load |

**Benchmarks to run for 257 [BENCHMARK REQUIRED]:**
1. **Retrieval quality on 257:** run `Evaluation/scripts` against `chatbot_257_website` and the other collections (Recall@5/10, MRR, per-model, merge and reranker).
2. **Routing accuracy:** hand-label 100–200 real queries as contact / general / order / tender / remaining, then measure classifier accuracy and agreement between repeated runs at temperature 0.7.
3. **Latency profile:** p50/p95 per stage from the existing OTel spans (`vector-db-*`) in Tempo, for 257 specifically.
4. **Extraction quality:** compare Azure DI vs Docling on 20 scanned orders (character error rate and table cell accuracy).
5. **Answer quality:** Ragas faithfulness and answer relevancy on 257.
6. **Crawler:** pages per minute, and the effect of parallel contexts.

### 9. What I Learned

*Draft in your voice. Edit anything that does not match your experience.*

- **Crawling is a product problem, not a script.** Government sites hide their most valuable content behind tabs and AJAX pagination. Writing site-aware Playwright traversal taught me to treat link discovery and content extraction as separate stages with separate tools: Playwright to find URLs, httpx and parsers to extract.
- **Most of a RAG system's knowledge is in documents.** With 680 document links against 265 pages, extraction quality mattered more than prompt wording. Layout-aware OCR and turning tables into JSON were the changes with the biggest effect.
- **Cache anything you pay for.** Splitting Azure DI calls by page range and caching each result made failed runs cheap to retry.
- **Recall and precision are separate stages.** The cascade and hybrid fusion raise recall, and the cross-encoder fixes precision. The team's later evaluation also showed that a fixed reranker threshold can throw away correct chunks, so thresholds must be tuned per corpus.
- **Routing beats one big index when intents differ.** Separate collections let contact and tender questions be answered precisely, at the cost of extra LLM calls and new failure modes, such as an unexpected classifier string.
- **Mistakes I'd fix now:** duplicated query embeddings; non-deterministic classifiers; English-only embeddings on bilingual data; hardcoded credentials; sentinel strings instead of typed results.
- **Next opportunities:** structure-aware chunking, multilingual embeddings, parallel collection search with a single rerank, a 257 evaluation set, and incremental crawling.

### 10. Technologies

| Category | Actively used (257 path) | Previously used | Planned / evaluated, not implemented |
|---|---|---|---|
| Languages | Python | — | — |
| Backend | FastAPI, uvicorn, slowapi; Hasura GraphQL (chatbot config) | — | Redis query cache (`CLAUDE.md` audit — planned) |
| Crawling | Playwright (Chromium), httpx, BeautifulSoup, pandas `read_html`, markdownify | — | — |
| Document processing / OCR | Azure Document Intelligence `prebuilt-layout`; Docling | openparse, pymupdf4llm (imported, not on the main path) | — |
| LLMs | Azure OpenAI GPT-4o (classifiers); answer model from Hasura config [NEEDS CONFIRMATION]; Azure AI Foundry agent (web-search fallback) | — | — |
| Embeddings | BGE-small/base/large-en-v1.5 (fastembed, CUDA), Stella-en 400M / 1.5B v5 (SentenceTransformers), SPLADE cocondenser-selfdistil | — | — |
| Reranker | BAAI/bge-reranker-v2-m3 | — | — |
| Vector DB | Milvus (dense FLAT/COSINE, sparse inverted/IP, hybrid RRF) | Azure AI Search (257 order collections until 2026-08) | — |
| Evaluation | — | — | Ragas framework exists in the repo [TEAM], not yet run on 257 |
| Infra | NVIDIA L40S GPU server, Docker, conda | — | — |
| Observability | Loguru; OpenTelemetry spans/metrics [TEAM] | — | — |

### 11. Further Reading

| Material | Location | Public? |
|---|---|---|
| Repository | `/project/LLM` (internal GitLab) | **Private: do not link** |
| Chatbot 257 architecture doc | `docs/CHATBOT_257_ARCHITECTURE.md` (written by a colleague; endpoint path and line numbers out of date) | Private |
| System architecture | `docs/ARCHITECTURE.md`, `docs/SYSTEM_ARCHITECTURE.md`, `docs/MODEL_RATIONALE.md`, `docs/Silverbot_Chatbot_Architecture.pdf` | Private |
| Evaluation guide and results | `docs/EVALUATION_GUIDE.md`, `Evaluation/results copy/final_report.md` | Private |
| Crawl outputs | `Features/URLS/` | Private |
| Live site | the client's public website | Public, but **confirm** permission before naming the client and linking the widget |

Recommend **sanitised** diagrams (the Mermaid ones above contain no secrets or client data) and screenshots with officer names and phone numbers blurred, since the e-Sampark data is a staff contact directory.

---

## 12. Other Discovered Projects

*(Filled in from the workspace inventory below.)*

### 12.1 Retrieval experiment: BM25 + RRF fusion (`/project/Aayush/Task_1_Similarity_Search`, 2025-06 → 2025-10)
- A sandbox copy of the backend for retrieval experiments. The unique file is `Features/MilvusManager_bm25.py` (2025-07-08). It scores the merged candidate set with `rank_bm25.BM25Okapi`, min-max scales the scores to 0–1, and blends them 50/50 with the RRF ranking. Outputs (`jsons/bm25_reranked_results_sorted_with_ranks.json`, 89 chunks) are Mumbai Customs PDF chunks.
- **No quality metric was recorded**, so the experiment can't show whether BM25 helped. Production uses SPLADE as the lexical signal instead. **[NEEDS CONFIRMATION]**: was this your experiment, and why was it dropped? It makes a good "evaluated but not implemented" item.
- The folder also holds working files for chatbots 661, 673 (MEA), 678, 698 (IFP), 718, 730 and 823 (Gujarat industrial-policy PDFs). These could be ingestion runs by you for other tenants, which would again contradict "only Mumbai Customs". **[NEEDS CONFIRMATION]**

### 12.2 `/project/Aayush/Mumbai_custom` (2025-07 → 2025-08)
Your 257 working copy: the source of the latency log in §8, routed URL lists (2025-08-19), and an `azurpdf_result/` cache of 281 documents. Evaluation output there (`Evaluation/results/chatbot_3812_13_48.xlsx`) is for chatbot **3812**, not 257, so it is not cited.

### 12.3 `/project/Aayush/Task_2_Websearch`
Contains one **empty** file, `web_search.py`. Nothing to report.

### 12.4 `/project/Aayush/a1_Research_Technology` (2026-03-17)
Loads an ANRF research-projects spreadsheet into Milvus (`upsert_research_data.py`). Its dates match a colleague's "Q1 research analytics" commit, so it **may not be yours**. **[NEEDS CONFIRMATION]**

### 12.5 Mumbai Customs handover bundle (`/project/Mumbai_customs`, 2026-11-30) [TEAM]
A 257-only backend fork (`mybot_backend`, cleaned by vraj.patel on 2026-11-26), the frontend, a Postgres/Hasura dump, and the Milvus export. Packaging was by the team; your 2026-11-30 frontend commits were part of it.

### 12.6 Daily update cron for 257 [TEAM]
`/project/Abhi/LLM_Mumbai_Customs/Mumbai_custom_cronjob.py` pulls the site's latest-records API, groups entries into order / tender / remaining, and posts them to `/extract_data`, keeping the routed collections fresh. Your collection design (§D7) made this possible, but the cron job is a colleague's work.

---

## 13. Architecture Diagrams (index)

| Diagram | Section |
|---|---|
| High-level ingestion + query architecture | §4.1 of the 257 case study |
| Sequence diagram: one 257 query | §4.2 |
| Retrieval pipeline with actual limits | §4.6 |

All diagrams were drawn from the code paths cited, not from `CLAUDE.md`'s idealised flow.

---

## 14. Technical Metrics & Benchmark Evidence

See the table in §8 of the case study. Summary by evidence type:

- **Measured, yours:** crawl counts and duration; collection URL counts; Azure DI document count; acronym count; **257 retrieval latency (n = 39, from your folder's log)**.
- **Measured, shared:** final 257 Milvus corpus size (38,926 rows, includes later team additions).
- **Measured, team / other tenant:** Ragas and retriever evaluation on chatbot 698.
- **Reported only:** `CLAUDE.md` latency figures (~10 s average).
- **Missing:** any 257-specific retrieval-quality, routing-accuracy or answer-quality metric, and latency under concurrent load.

### Contradictions between documentation and code

| Doc claim | Code reality |
|---|---|
| Endpoint `/api/askquery` (`CLAUDE.md`, `docs/CHATBOT_257_ARCHITECTURE.md`) | `/chatbot/askquery` (`ChatGenius.py:958`) |
| HNSW index, IP metric | Dense: FLAT + COSINE; sparse: SPARSE_INVERTED_INDEX + IP (`_create_index_params`) |
| Title search returns 200 results | Title collection is searched with `limit=top_k`, then the main collection is filtered to 50 |
| Audit #4 "No rate limiting" | slowapi limits exist on both askquery endpoints (`ChatGenius.py:959-960`, `1816-1817`) |
| Reranker threshold 0.5 (system-wide) | 0.5 only for 257; other Milvus tenants call `threshold=0` |
| 257 "general" collection is `chatbot_257` | Router queries `chatbot_257_website` |
| `extract_all_data` comment "thread pool with 32 workers" | `ThreadPoolExecutor(max_workers=1)` (sequential) |
| Docling configured for CUDA | `accelerator_options` is built but never assigned to `pipeline_options` (the line is a no-op), so the GPU setting does not apply |
| Azure DI is the PDF path for 257 | Gated behind `chatbot_id == 257000000000000000`, so effectively disabled; Docling is used |

---

## 15. Missing Information & Questions for Me

**Ownership (most important):**
1. In `MilvusManager.similarity_search`, did **you** design the title → BGE cascade → hybrid → rerank pipeline, or did it already exist on the platform and you built the 257 routing (`similarity_search_257`) and collections on top of it?
2. Did you write `crawl_website`, `replace_table_with_json_in_string`, `process_document_to_markdown` and `create_chunks_from_crawled_data`, or adapt them?
3. Did you write the two classifier prompts and the 44-entry acronym map? Is `"sb"` → "Spices Board" intentional (customs usage is often "Shipping Bill")?
4. Did you build the e-Sampark / order / tender / remaining split and the web-search fallback?
5. When did you work on this (start/end dates)? The evidence clusters around May–July 2025.

**Status and impact:**
6. Is the 257 widget live on the client site today? Any usage numbers (queries per day, users)?
7. Which LLM does 257 use for answers in production (Hasura `model_name`)?
8. Was disabling the Azure DI path (`257000000000000000`) deliberate after the first full load?
9. Any client feedback or acceptance results?

**Permissions:**
10. Can you name the client (Mumbai Customs Zone 3) and your employer publicly? Can the site be linked?

**Scope:**
10a. Git shows 68 commits by you in the MyBotGenie **frontend** (workflow builder, analytics, widget, ESIC) from 2026-04 to 2026-11, plus working files for other chatbots in `Task_1_Similarity_Search`. Should the portfolio mention this, given that you said you worked only on Mumbai Customs?
10b. Was the BM25 fusion experiment (`MilvusManager_bm25.py`) yours? What did you conclude?

**Other projects:**
11. Where are BodhaIQ, SAP Copilot, AP Invoice Processing, MyBotGini, the on-prem inference work, the DPR platform and the Policy Management System? (Other server, GitLab group, laptop?) Re-run this analysis with access to them.
12. Are the `/project/Aayush/*` tasks (§12) yours, and are any portfolio-worthy?

---

## 16. Portfolio Recommendations

1. **Lead with the 257 project as a "RAG for messy government data" case study.** The crawling → OCR → multi-model retrieval → routing story is stronger than most API-wrapper portfolios.
2. **Produce 257-specific numbers before publishing** (§8 benchmarks 1–3). The evaluation scripts already exist, so this is a few hours of work and turns "designed" into "measured".
3. **Be precise about ownership.** Write "I built the ingestion pipeline and the 257 retrieval/routing layer on a multi-tenant RAG platform", not "I built Silverbot".
4. **Write the trade-offs honestly** (classifier cost and non-determinism, reranker drop rate, English-only embeddings). Interviewers value this more than headline numbers.
5. **Sanitise:** no code that contains credentials, no e-Sampark contact data, no internal IPs. Use the Mermaid diagrams here.
6. **Fix before showcasing** (optional, team decision): the duplicate embedding call, the tender sentinel bug (C8) and the hardcoded keys. Each makes a good "what I'd improve" bullet.
7. **Locate the six missing projects**; the portfolio needs at least 3–4 case studies to support a GenAI-engineer positioning.
