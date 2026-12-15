import type { Flow, FlowNode } from "./types";

const n = (id: string, label: string, sub: string | undefined, c: number, r: number, shape?: FlowNode["shape"]): FlowNode => ({
  id, label, sub, c, r, shape,
});

/** ICD: a container from manifest to gate-out. */
export const containerFlow: Flow = {
  nodes: [
    n("manifest", "Manifest", "Excel upload", 0, 0, "pill"),
    n("gatein", "Gate-in", "truck + condition", 1, 0),
    n("yard", "Yard position", "zone, row, column", 2, 0),
    n("verify", "Ground + verify", "local cargo only", 3, 0),
    n("so", "Sales order", "charges, VAT", 4, 0),
    n("approve", "Approval", "Manager (+ Super Mgr)", 5, 0),
    n("invoice", "Invoice", "finalised", 5, 1, "store"),
    n("la", "Loading advice", "approved", 4, 1),
    n("pass", "Gate pass", "auto-created", 3, 1),
    n("gateout", "Gate-out", "all checks pass", 2, 1, "pill"),
  ],
  groups: [
    { label: "Gate & yard", nodes: ["gatein", "yard", "verify"] },
    { label: "Billing", nodes: ["so", "approve"] },
    { label: "Release", nodes: ["gateout", "pass", "la"] },
  ],
  edges: [
    { from: "manifest", to: "gatein" },
    { from: "gatein", to: "yard" },
    { from: "yard", to: "verify" },
    { from: "verify", to: "so" },
    { from: "so", to: "approve" },
    { from: "approve", to: "invoice" },
    { from: "invoice", to: "la" },
    { from: "la", to: "pass" },
    { from: "pass", to: "gateout" },
  ],
  steps: [
    { node: "manifest", text: "Data entry uploads the shipping manifest. Every container on it starts as a pre-alert." },
    { node: "gatein", text: "The gate operator records the truck, driver, transporter and container condition. A CODECO file goes to the shipping line." },
    { node: "yard", text: "A supervisor allocates a yard position by zone, row and column." },
    { node: "verify", text: "Local cargo is grounded and verified before its first sales order. Transit cargo skips verification." },
    { node: "so", text: "Accounts builds the sales order from the customer's agreement: storage by day range, charges, VAT and discounts." },
    { node: "approve", text: "A manager approves it. A discount needs a second approval from a super manager." },
    { node: "invoice", text: "The invoice is finalised, and then pushed to TallyPrime accounting." },
    { node: "la", text: "A loading advice can only be created from a finalised order. Completing it marks the containers ready for loading." },
    { node: "pass", text: "Completing the loading advice creates any missing gate passes." },
    { node: "gateout", text: "Gate-out is refused until the container is grounded, its loading advice is complete and local cargo is verified. The operator sees every missing step at once." },
  ],
};

/** ICD: finalising an invoice and sending it to TallyPrime. */
export const tallyFlow: Flow = {
  nodes: [
    n("fin", "Finalise order", "Accounts user", 0, 0, "pill"),
    n("commit", "PostgreSQL", "commit FINALIZED", 1, 0, "store"),
    n("ledgers", "Ledgers", "create if missing", 2, 0),
    n("voucher", "Sales voucher", "XML, 10 s timeout", 3, 0),
    n("tally", "TallyPrime", "XML over HTTP", 4, 0, "pill"),
    n("reply", "Read the reply", "200 can be a rejection", 5, 0),
    n("synced", "SYNCED", "voucher ID + audit", 4, 1, "store"),
    n("failed", "FAILED", "error text, retry later", 5, 1, "store"),
  ],
  groups: [
    { label: "Depot ERP", nodes: ["fin", "commit"] },
    { label: "After the commit", nodes: ["ledgers", "voucher", "tally", "reply"] },
    { label: "Recorded on the order", nodes: ["synced", "failed"] },
  ],
  edges: [
    { from: "fin", to: "commit" },
    { from: "commit", to: "ledgers" },
    { from: "ledgers", to: "voucher" },
    { from: "voucher", to: "tally" },
    { from: "tally", to: "reply" },
    { from: "reply", to: "synced" },
    { from: "reply", to: "failed", dashed: true },
  ],
  steps: [
    { node: "fin", text: "An accounts user finalises a sales order." },
    { node: "commit", text: "The order is committed as FINALIZED first. Nothing in the accounting system can roll it back." },
    { node: "ledgers", text: "Customer ledgers that don't exist in Tally yet are created from the customer record, and the result is cached." },
    { node: "voucher", text: "The sales voucher is built as XML. USD orders use the order's own exchange rate; credit orders send no receipt voucher." },
    { node: "tally", text: "TallyPrime receives the voucher through its XML gateway." },
    { node: "reply", text: "Tally answers HTTP 200 even when it rejects a voucher, so the integration reads the created count and error text in the body." },
    { node: "synced", text: "Accepted: the voucher ID is stored and an audit entry is written." },
    { node: "failed", text: "Rejected or unreachable: the order stays finalised, marked FAILED with Tally's own message, and can be retried later." },
  ],
};

/** TMS: the job-card workflow for a tyre or spare-part repair. */
export const jobCardFlow: Flow = {
  nodes: [
    n("card", "Job card", "truck under maintenance", 0, 0, "pill"),
    n("request", "Request parts", "tyres or spares", 1, 0),
    n("hold", "Reserve stock", "row lock, on hold", 2, 0, "store"),
    n("approve", "Approve", "administrator", 3, 0),
    n("issue", "Issue part", "on hold → issued", 4, 0),
    n("close", "Close card", "truck available", 5, 0, "pill"),
    n("conflict", "409 conflict", "requested elsewhere", 2, 1, "ghost"),
    n("blocked", "400: not yet", "issue or remove first", 5, 1, "ghost"),
  ],
  groups: [
    { label: "Before approval", nodes: ["card", "request", "hold"] },
    { label: "After approval", nodes: ["approve", "issue", "close"] },
  ],
  edges: [
    { from: "card", to: "request" },
    { from: "request", to: "hold" },
    { from: "hold", to: "approve" },
    { from: "approve", to: "issue" },
    { from: "issue", to: "close" },
    { from: "hold", to: "conflict", dashed: true },
    { from: "close", to: "blocked", dashed: true },
  ],
  steps: [
    { node: "card", text: "A workshop user raises a job card. The card is numbered and the truck is taken out of service for trips." },
    { node: "request", text: "Tyres or spare parts are requested on the card, several per card, each through the same endpoint." },
    { node: "hold", text: "Each request reserves stock: the row is locked and moved from in stock to on hold." },
    { node: "conflict", text: "A tyre already requested on another card is refused with a conflict." },
    { node: "approve", text: "An administrator approves the card. Until then nothing leaves stock." },
    { node: "issue", text: "Issuing a part moves it from on hold to issued, and the card moves to in progress. The server re-checks the state on every action." },
    { node: "close", text: "Closing the card makes the truck available again." },
    { node: "blocked", text: "A card cannot close while any requested part is neither issued nor removed." },
  ],
};

/** TMS: request path and background work. */
export const tmsArchitectureFlow: Flow = {
  nodes: [
    n("ui", "Next.js 15", "typed services", 0, 0, "pill"),
    n("api", "FastAPI", "JWT cookie, role check", 1, 0),
    n("ctx", "Request context", "company, role, branches", 2, 0),
    n("svc", "Services", "business rules", 3, 0),
    n("crud", "CRUD layer", "company filter", 4, 0),
    n("pg", "PostgreSQL", "71 tables", 5, 0, "store"),
    n("audit", "Audit log", "every change", 2, 1, "store"),
    n("pdf", "PDF output", "WeasyPrint", 3, 1),
    n("beat", "Celery beat", "every 5 min", 4, 1),
    n("worker", "Celery worker", "reports, backups", 5, 1),
  ],
  groups: [
    { label: "Request path", nodes: ["api", "ctx", "svc", "crud"] },
    { label: "Background", nodes: ["beat", "worker"] },
  ],
  edges: [
    { from: "ui", to: "api" },
    { from: "api", to: "ctx" },
    { from: "ctx", to: "svc" },
    { from: "svc", to: "crud" },
    { from: "crud", to: "pg" },
    { from: "svc", to: "audit" },
    { from: "svc", to: "pdf" },
    { from: "beat", to: "worker" },
    { from: "worker", to: "pg", dashed: true },
  ],
  steps: [
    { node: "ui", text: "Pages call typed service functions, never raw fetch. One client refreshes an expired session once and replays the waiting calls." },
    { node: "api", text: "FastAPI reads the JWT from an httpOnly cookie, loads the user and checks the route's role." },
    { node: "ctx", text: "The user's company, role and branches are stored in the request context." },
    { node: "svc", text: "Services apply the business rules: job-card states, stock reservations, approvals." },
    { node: "crud", text: "All SQL goes through the CRUD layer, where a SQLAlchemy event adds the company filter to every ORM read." },
    { node: "pg", text: "PostgreSQL holds the shared tables for every company." },
    { node: "audit", text: "Each change writes an audit entry." },
    { node: "pdf", text: "Printable documents such as the job card are rendered with Jinja2 and WeasyPrint." },
    { node: "beat", text: "Celery beat checks every five minutes whether a scheduled report or the nightly backup is due." },
    { node: "worker", text: "A worker runs it and records any failure with its error." },
  ],
};
