import Link from "next/link";
import { categoryLabel, type CaseStudy } from "@/data/case-studies";
import ArchPreview from "./ArchPreview";
import Icon from "../ui/Icon";

export default function ProjectCard({ cs, headingLevel = 3 }: { cs: CaseStudy; headingLevel?: 2 | 3 }) {
  const H = headingLevel === 2 ? "h2" : "h3";
  return (
    <article className="group relative flex flex-col overflow-hidden rounded-3xl border border-line bg-panel transition-colors duration-300 hover:border-accent/50">
      <div className="relative aspect-[16/9] border-b border-line">
        <ArchPreview nodes={cs.preview} />
        {cs.featured && (
          <span className="absolute left-4 top-4 inline-flex items-center gap-1.5 rounded-full border border-gold/40 bg-ink/80 px-3 py-1 text-xs font-semibold text-gold">
            <Icon name="star" className="size-3" /> Featured
          </span>
        )}
      </div>
      <div className="flex flex-1 flex-col p-6 sm:p-7">
        <p className="text-xs font-semibold uppercase tracking-wider text-accent-soft">{categoryLabel(cs.category)}</p>
        <H className="mt-2 text-2xl font-bold text-white">
          {/* Stretched link: the whole card is clickable */}
          <Link href={`/projects/${cs.slug}`} className="after:absolute after:inset-0 focus:outline-none">
            {cs.title}
          </Link>
        </H>
        <p className="mt-1 text-sm font-medium text-cream/80">{cs.subtitle}</p>
        <p className="mt-4 line-clamp-3 text-sm leading-relaxed text-muted">{cs.summary}</p>
        <ul className="mt-5 flex flex-wrap gap-2" aria-label="Technologies">
          {cs.tags.slice(0, 5).map((t) => (
            <li key={t} className="rounded-full border border-line px-3 py-1 text-xs text-cream/80">
              {t}
            </li>
          ))}
        </ul>
        <span className="mt-auto inline-flex items-center gap-2 pt-6 font-title text-sm font-semibold text-accent-soft transition-colors group-hover:text-white">
          View case study
          <Icon name="arrow" className="size-4 transition-transform duration-300 group-hover:translate-x-1" />
        </span>
      </div>
    </article>
  );
}
