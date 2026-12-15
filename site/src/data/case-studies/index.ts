import type { CaseStudy, CategoryKey } from "./types";
import { bodhaiq } from "./bodhaiq";
import { sapCopilot } from "./sap-copilot";
import { policyImpact } from "./policy-impact";
import { myBotGenie } from "./mybotgenie";
import { dprAppraisal } from "./dpr-appraisal";
import { logisticsErp } from "./logistics-erp";

export * from "./types";

export const categories: { key: CategoryKey; label: string; blurb: string }[] = [
  { key: "genai", label: "GenAI & AI Systems", blurb: "LLM orchestration, agents, MCP and retrieval." },
  { key: "infra-docai", label: "AI Infrastructure & Document Intelligence", blurb: "Model serving, inference and document pipelines." },
  { key: "enterprise", label: "Enterprise Software", blurb: "ERP integrations and multi-tenant platforms." },
  { key: "personal", label: "Personal & Experimental Projects", blurb: "Side projects and experiments." },
];

/** Register new case studies here; order defines previous/next navigation. */
export const caseStudies: CaseStudy[] = [bodhaiq, sapCopilot, myBotGenie, dprAppraisal, policyImpact, logisticsErp];

export const getCaseStudy = (slug: string) => caseStudies.find((c) => c.slug === slug);

export const categoryLabel = (key: CategoryKey) => categories.find((c) => c.key === key)?.label ?? key;

export function getNeighbours(slug: string) {
  const i = caseStudies.findIndex((c) => c.slug === slug);
  return {
    prev: i > 0 ? caseStudies[i - 1] : undefined,
    next: i >= 0 && i < caseStudies.length - 1 ? caseStudies[i + 1] : undefined,
  };
}

/** Explicit `related` first, then same-category projects. */
export function getRelated(cs: CaseStudy, limit = 3) {
  const explicit = (cs.related ?? []).map(getCaseStudy).filter((c): c is CaseStudy => !!c);
  const sameCat = caseStudies.filter((c) => c.category === cs.category && c.slug !== cs.slug && !explicit.includes(c));
  return [...explicit, ...sameCat].slice(0, limit);
}
