// Case-study content model. Content lives in one file per project; components only render it.
// Inline text supports `code` and **bold**.

export type CategoryKey = "genai" | "infra-docai" | "enterprise" | "personal";

/**
 * Animated step-through diagram. Nodes sit on a grid (c = column, r = row).
 * Groups are drawn around their member nodes. `steps` is the guided tour order.
 * Layout rules that keep edges clean: connect nodes in the same row only when nothing
 * sits between them, and don't skip rows (edges route through the gap between rows).
 */
export type FlowNode = {
  id: string;
  label: string;
  sub?: string;
  c: number;
  r: number;
  shape?: "box" | "pill" | "store" | "ghost";
};
export type FlowEdge = {
  from: string;
  to: string;
  dashed?: boolean;
  /** Shift the edge sideways (px), e.g. to separate a pair of opposite edges. */
  offset?: number;
};
export type Flow = {
  nodes: FlowNode[];
  groups: { label: string; nodes: string[] }[];
  edges: FlowEdge[];
  steps: { node: string; text: string }[];
};

export type Block =
  | { type: "p"; text: string }
  | { type: "h3"; text: string }
  | { type: "list"; items: string[]; ordered?: boolean }
  | { type: "table"; head: string[]; rows: string[][]; caption?: string }
  | { type: "mermaid"; code: string; caption: string }
  | { type: "flow"; flow: Flow; caption: string }
  | { type: "callout"; tone: "note" | "honest"; title?: string; text: string }
  | {
      type: "decision";
      id: string;
      title: string;
      problem: string;
      chosen: string;
      why: string;
      pros: string[];
      cons: string[];
      alternatives?: string;
    }
  | { type: "challenge"; id: string; title: string; cause: string; fix: string; outcome: string }
  | { type: "facts"; items: { value: string; label: string; kind: string }[] }
  | { type: "screenshot"; src: string; alt: string; caption: string };

/** The 11 standard sections every case study uses, in this order. */
export const SECTION_IDS = [
  "overview",
  "problem",
  "role",
  "architecture",
  "decisions",
  "challenges",
  "implementation",
  "results",
  "learned",
  "technologies",
  "reading",
] as const;
export type SectionId = (typeof SECTION_IDS)[number];

export const SECTION_TITLES: Record<SectionId, string> = {
  overview: "Project Overview",
  problem: "The Problem",
  role: "My Role",
  architecture: "Architecture",
  decisions: "Decisions & Trade-offs",
  challenges: "Challenges",
  implementation: "Implementation",
  results: "Results",
  learned: "What I Learned",
  technologies: "Technologies",
  reading: "Further Reading",
};

export type CaseStudy = {
  slug: string;
  title: string;
  subtitle: string;
  category: CategoryKey;
  featured?: boolean;
  /** One or two sentences for cards and the page header. */
  summary: string;
  period: string;
  role: string;
  status: string;
  /** Kept short on cards (first 5 shown). */
  tags: string[];
  /** Node labels for the generated architecture preview on cards and the hero. */
  preview: string[];
  highlights: { title: string; text: string }[];
  sections: Partial<Record<Exclude<SectionId, "technologies" | "reading">, Block[]>>;
  technologies: { group: string; items: string[] }[];
  reading: { label: string; href?: string; note?: string }[];
  related?: string[];
};
