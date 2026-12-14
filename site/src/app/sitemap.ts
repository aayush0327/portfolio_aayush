import type { MetadataRoute } from "next";
import { caseStudies } from "@/data/case-studies";
import { profile, siteUrl } from "@/data/site";

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: `${siteUrl}/`, changeFrequency: "monthly", priority: 1 },
    { url: `${siteUrl}/projects`, changeFrequency: "monthly", priority: 0.9 },
    ...caseStudies.map((cs) => ({ url: `${siteUrl}/projects/${cs.slug}`, changeFrequency: "monthly" as const, priority: 0.8 })),
    { url: `${siteUrl}${profile.resume}`, changeFrequency: "monthly", priority: 0.5 },
  ];
}
