import type { CaseStudy } from "./types";
import { containerFlow, jobCardFlow, tallyFlow, tmsArchitectureFlow } from "./logistics-erp.flows";

// Sources: Transport_Management_System.md and ICD.md (research notes from the two repositories).
// ICD: designed, built and deployed end to end by me. TMS: the workshop module end to end plus trip,
// fuel and sales features. Clients are anonymised. Counts are whole-codebase code counts; tests were counted, not run.
// Security items and known gaps from the notes are deliberately left out.

export const logisticsErp: CaseStudy = {
  slug: "logistics-erp",
  title: "Logistics & Transportation ERP",
  subtitle: "Container-depot operations and a multi-company transport ERP, where every step has to agree",
  category: "enterprise",
  summary:
    "Two logistics ERPs. I designed, built and deployed an inland container depot system end to end, from manifest to gate-out with TallyPrime accounting sync. In a multi-company transport ERP I built the workshop job-card workflow and features across trips, fuel and sales.",
  period: "2026",
  role: "Full-stack engineer",
  status: "ICD in production",
  tags: ["FastAPI", "PostgreSQL", "Next.js", "TallyPrime", "Multi-tenant", "Workflows"],
  preview: ["Gate-in", "Yard", "Invoice", "Tally sync", "Job card", "Stock"],
  highlights: [
    {
      title: "An accounting outage can't block an invoice",
      text: "The push to TallyPrime starts only after the invoice is committed. A failure is recorded with Tally's own message and can be retried.",
    },
    {
      title: "Parts leave stock only after approval",
      text: "Tyres and spare parts are requested and reserved first, and issued only once the job card is approved.",
    },
    {
      title: "Gate-out shows every missing step",
      text: "A container can't leave until it is grounded, billed and released, and the operator sees all missing steps at once.",
    },
  ],
  sections: {
    overview: [
      {
        type: "p",
        text: "This case study covers two ERPs I worked on at Silver Touch Technologies, for the same domain: moving freight.",
      },
      {
        type: "table",
        head: ["", "ICD Management", "Transport Management System"],
        rows: [
          ["What it runs", "An inland container depot: manifests, gate, yard, verification, billing, loading advice and gate passes", "Sales orders and trips, fleet, purchasing, workshop, stock and finance"],
          ["Tenancy", "One depot operator", "Several companies on shared tables; users can be limited to branches"],
          ["Roles", "Ten, from Data Entry and Gate Operator to Super Manager", "Ten, from workshop and purchase users to finance managers and drivers"],
          ["My main area", "The whole system: design, backend, frontend, database, integrations and production deployment", "The workshop job-card workflow end to end; loading confirmation, fuel logs, sales-order and agreement features"],
          ["Status", "Deployed to a production server", "Development, staging and production setups exist; real usage not recorded"],
        ],
      },
      {
        type: "p",
        text: "Neither system uses AI. They're here because they show the other half of my work: **state machines, stock that must never go negative, and integrations that must not take the business down with them.**",
      },
    ],
    problem: [
      {
        type: "p",
        text: "In both systems, one real-world event changes several records that have to agree.",
      },
      {
        type: "list",
        items: [
          "**At the depot,** a container passes through several teams, and each depends on the one before. The yard can't place a container the gate hasn't recorded, and the gate mustn't release one that hasn't been billed. Invoices also have to reach the accounting system, but an outage there must not stop the depot.",
          "**In the workshop,** a truck breakdown touches the truck's availability, stock, an approval and costs. A truck under repair must not be planned for trips, and parts must not leave stock without approval.",
          "**The first job-card version** allowed exactly one tyre or one part per card, but a single breakdown often needs several. The history list also didn't show when a card was raised. (Both from the design spec, August 2026.)",
        ],
      },
    ],
    role: [
      { type: "h3", text: "ICD Management: designed, built and deployed by me" },
      {
        type: "table",
        head: ["Area", "What I did"],
        rows: [
          ["Design", "Mapped the depot process from manifest to gate-out, and set the container statuses, roles and approval steps"],
          ["Backend", "FastAPI services, permissions, business rules and the audit log"],
          ["Database", "The PostgreSQL data model and its migrations"],
          ["Frontend", "Next.js screens for each depot role"],
          ["Manifest and gate", "Excel manifest upload, Bills of Lading, gate-in, gate-out, gate reports and history"],
          ["Yard and verification", "Yard positions, allocation, transfer, swap, grounding, verification and empty containers"],
          ["Billing", "Agreements, storage and charge calculation, discounts, approvals, invoices and receipts"],
          ["Release", "Loading advice and gate passes"],
          ["Integrations", "TallyPrime accounting sync, CODECO messages to shipping lines, scheduled report emails"],
          ["Deployment", "Docker, nginx, domain, production server and backups"],
        ],
      },
      { type: "h3", text: "Transport Management System" },
      {
        type: "table",
        head: ["", "What I did"],
        rows: [
          ["Designed", "Several line items per job card (spec and plan); the request → approve → issue flow"],
          ["Built: workshop", "The job-card module, backend and frontend: tyre and spare-part issue, removal and stock checks, the approval step and the job-card PDF"],
          ["Built: trips and fuel", "Loading confirmation, and fuel logs linked to their fuel order"],
          ["Built: sales and master data", "MRN and vessel on sales orders, fuel types on agreements, and driver codes"],
          ["Maintained", "Bug fixes across modules, and merge migrations for parallel branches"],
          ["Tested", "Most of the 26 job-card API tests: permissions, company separation and stock changes"],
        ],
      },
    ],
    architecture: [
      { type: "h3", text: "ICD: a container's path" },
      { type: "flow", flow: containerFlow, caption: "From manifest to gate-out, with the team that owns each step" },
      {
        type: "p",
        text: "The ICD backend is FastAPI with layered routes, services and repositories, a central permission map and a background scheduler. Next.js 14 serves the pages and proxies API calls behind nginx. The Tally integration is its own package: a pure XML builder and a thin client.",
      },
      { type: "h3", text: "TMS: one request, end to end" },
      { type: "flow", flow: tmsArchitectureFlow, caption: "Request path and background work in the transport ERP" },
      {
        type: "callout",
        tone: "note",
        title: "Keeping companies apart",
        text: "The TMS keeps every company's data in shared tables. A SQLAlchemy event adds the company filter to every ORM read, and the generic lookup avoids the shortcut that could skip it. Tests confirm that one company cannot delete another's records.",
      },
    ],
    decisions: [
      {
        type: "decision",
        id: "d1",
        title: "Push to TallyPrime after the commit, not inside it",
        problem: "Finalised invoices must reach the accounting system, but Tally can be slow or offline.",
        chosen: "Commit the invoice first, then push automatically. Record SYNCED or FAILED on the order.",
        why: "The depot's work can't depend on another system's uptime. A finalised invoice stays finalised whatever Tally says.",
        pros: ["An accounting outage never blocks billing or gate-out", "Failures are visible on the order and can be retried"],
        cons: ["The two systems can differ until a retry succeeds"],
        alternatives: "Push inside the finalise transaction (an outage would block invoicing); manual export only (slow and easy to forget).",
      },
      {
        type: "decision",
        id: "d2",
        title: "Create Tally ledgers from real customer data",
        problem: "Every voucher needs a customer ledger in Tally, and new customers appear all the time.",
        chosen: "Create missing ledgers automatically from the customer record, and cache the result.",
        why: "Nobody has to maintain a mapping table by hand before the first invoice.",
        pros: ["No manual setup per customer"],
        cons: ["Less control over how ledgers are named"],
        alternatives: "A mapping table maintained by hand.",
      },
      {
        type: "decision",
        id: "d3",
        title: "Request first, move stock only on issue",
        problem: "Parts were needed on a job card before anyone had approved the spend.",
        chosen: "Requesting a part reserves it; issuing it after approval takes it out of stock.",
        why: "Requesting a part and using it are different events. Approval should control stock, not follow it.",
        pros: ["No stock leaves without approval", "Reserved parts can't be promised to two trucks"],
        cons: ["More steps for the workshop user"],
      },
      {
        type: "decision",
        id: "d4",
        title: "Several parts per card through the existing endpoint",
        problem: "One breakdown often needs several tyres or parts, but the card allowed one of each.",
        chosen: "Call the existing request endpoint once per part, and keep one repair type per card.",
        why: "A small change with simple error handling. Mixing tyres and parts on one card would have complicated the rules and reports.",
        pros: ["Small change", "Errors stay per part"],
        cons: ["One request per part", "A mixed repair can't be one card"],
        alternatives: "A new batch endpoint; allowing tyres and parts together. Both were rejected in the spec.",
      },
      {
        type: "decision",
        id: "d5",
        title: "Gap-free document numbers",
        problem: "Sales orders, invoices and job cards need numbers without gaps.",
        chosen: "A counter row locked with SELECT … FOR UPDATE in the same transaction as the document.",
        why: "A database sequence leaves gaps after a rollback; the locked row returns the number with it.",
        pros: ["No gaps"],
        cons: ["Numbering for one document type waits in line"],
        alternatives: "A PostgreSQL sequence.",
      },
    ],
    challenges: [
      {
        type: "challenge",
        id: "c1",
        title: "Rejected vouchers looked successful",
        cause: "Tally's XML gateway answers HTTP 200 even when it rejects a voucher, and reports the problem inside the body.",
        fix: "Read the reply body: check the created count and extract Tally's error text, instead of trusting the status code.",
        outcome: "A rejected voucher is marked FAILED, and users see Tally's own message.",
      },
      {
        type: "challenge",
        id: "c2",
        title: "A second part would have crashed the API",
        cause: "The database, the ORM and the service code all assumed one row per card. The existing lookup raises an error when it finds two.",
        fix: "Found while writing the design spec, before any code changed. Dropped two constraints and changed every lookup to return a list.",
        outcome: "Several parts per card, covered by tests.",
      },
      {
        type: "challenge",
        id: "c3",
        title: "My first reservation didn't block anything",
        cause: "My first version treated the held quantity as information only.",
        fix: "Made it a strict reservation: the row is locked, then its status checked.",
        outcome: "Available stock can't go below zero, and one tyre can't be requested on two cards. Next time I would lock and check from the first version.",
      },
      {
        type: "challenge",
        id: "c4",
        title: "Parallel branches broke the migration chain",
        cause: "Two branches each added a database migration to the same parent, and Alembic reported several heads.",
        fix: "Explicit merge migrations.",
        outcome: "Upgrades run again. Merging branches more often avoids it.",
      },
    ],
    implementation: [
      { type: "h3", text: "The job-card workflow (TMS)" },
      { type: "flow", flow: jobCardFlow, caption: "Request, approve, issue, close: the job card for a tyre or spare-part repair" },
      {
        type: "table",
        head: ["From", "To", "When"],
        rows: [
          ["Pending approval", "Open", "An administrator approves"],
          ["Pending approval", "Cancelled", "Cancelled; reserved parts are released"],
          ["Open", "In progress", "The first part is issued"],
          ["Open or in progress", "Closed", "Nothing is pending"],
        ],
        caption: "Job-card states",
      },
      {
        type: "list",
        items: [
          "**Every action re-checks state on the server.** Issuing a part that isn't pending returns a conflict; issuing before approval returns an error. The interface can't skip a step.",
          "**Main fields freeze** once a part is on the card, so the records stay consistent.",
          "**Tests:** I wrote most of the 26 API tests in the job-card test file, covering permissions, company separation and stock changes.",
        ],
      },
      { type: "h3", text: "Gate rules (ICD)" },
      {
        type: "list",
        items: [
          "Gate-out needs a grounded container with a completed loading advice. Local cargo must also be verified.",
          "An empty container leaves without verification or a loading advice.",
          "A loading advice can only be created from a finalised sales order; completing it marks its containers ready for loading and creates any missing gate passes.",
          "Each gate-in and gate-out produces a CODECO file, emailed to the shipping line.",
        ],
      },
      { type: "h3", text: "The accounting sync (ICD)" },
      { type: "flow", flow: tallyFlow, caption: "Finalising an invoice and sending it to TallyPrime" },
      {
        type: "list",
        items: [
          "Customers, sales orders and receipts are synced.",
          "Orders in USD are converted at the order's own exchange rate.",
          "Credit orders send no receipt voucher, because no money has arrived.",
        ],
      },
    ],
    results: [
      {
        type: "callout",
        tone: "honest",
        title: "What these numbers are",
        text: "Endpoint, table and test counts are code counts for the whole codebase. Tests were counted, not run for this write-up. No usage, turnaround or sync-success figures were recorded, so none are quoted.",
      },
      {
        type: "facts",
        items: [
          { value: "254", label: "ICD backend endpoints", kind: "Code count" },
          { value: "114", label: "ICD database migrations", kind: "Code count" },
          { value: "240", label: "TMS API endpoints", kind: "Code count" },
          { value: "71", label: "TMS database tables", kind: "Code count" },
          { value: "371", label: "TMS backend test functions", kind: "Code count" },
          { value: "26", label: "API tests in the job-card file, mostly written by me", kind: "Code count" },
        ],
      },
      {
        type: "table",
        head: ["Not measured yet", "Why it would matter"],
        rows: [
          ["Time from raising to closing a job card", "Shows whether the workflow speeds up repairs"],
          ["Stock count differences before and after", "Shows whether reservations keep stock accurate"],
          ["Tally sync success rate", "Shows how often a retry is needed"],
        ],
      },
    ],
    learned: [
      {
        type: "list",
        items: [
          "**Finish your own transaction before calling another system.** Then the other system's failures become a status to show, not an outage.",
          "**A “one per record” rule can live in three places at once:** the database, the ORM and the service code. All three have to change together.",
          "**A reservation that doesn't block anyone is only a note.** Lock and check from the first version.",
          "**Don't trust a status code you haven't read about.** Some systems say 200 and mean no.",
        ],
      },
    ],
  },
  technologies: [
    { group: "Backend", items: ["Python 3.12", "FastAPI", "SQLAlchemy 2 (async in TMS)", "Alembic", "pytest"] },
    { group: "Frontend", items: ["Next.js 14 (ICD) and 15 (TMS)", "React 19", "TypeScript", "TanStack Query", "Tailwind 4"] },
    { group: "Data & infrastructure", items: ["PostgreSQL 16", "Redis", "Celery", "APScheduler", "MinIO", "Docker Compose", "nginx", "GitHub Actions"] },
    { group: "Integrations & documents", items: ["TallyPrime XML gateway", "CODECO EDI files", "WeasyPrint + Jinja2 PDFs"] },
  ],
  reading: [
    { label: "TallyPrime help", href: "https://help.tallysolutions.com/", note: "Integration with TallyPrime over XML" },
    { label: "SQLAlchemy ORM events", href: "https://docs.sqlalchemy.org/en/20/orm/session_events.html", note: "How a filter can be added to every ORM read" },
    { label: "PostgreSQL row locking", href: "https://www.postgresql.org/docs/current/sql-select.html#SQL-FOR-UPDATE-SHARE", note: "SELECT … FOR UPDATE, used for reservations and gap-free numbers" },
    { label: "Celery periodic tasks", href: "https://docs.celeryq.dev/en/stable/userguide/periodic-tasks.html", note: "Scheduled reports and backups" },
    { label: "Design spec: several line items per job card", note: "Internal, available to discuss in interviews" },
  ],
  related: ["sap-copilot", "bodhaiq"],
};
