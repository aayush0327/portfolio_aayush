import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import BackToTop from "@/components/BackToTop";
import MotionProvider from "@/components/motion/MotionProvider";
import Breadcrumb from "@/components/case-study/Breadcrumb";
import ArchPreview from "@/components/case-study/ArchPreview";
import Blocks from "@/components/case-study/Blocks";
import Toc from "@/components/case-study/Toc";
import SectionArt from "@/components/case-study/SectionArt";
import ProjectCard from "@/components/case-study/ProjectCard";
import Icon from "@/components/ui/Icon";
import {
  SECTION_IDS,
  SECTION_TITLES,
  caseStudies,
  categoryLabel,
  getCaseStudy,
  getNeighbours,
  getRelated,
  type CaseStudy,
  type SectionId,
} from "@/data/case-studies";

export function generateStaticParams() {
  return caseStudies.map((c) => ({ slug: c.slug }));
}

export async function generateMetadata({ params }: PageProps<"/projects/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const cs = getCaseStudy(slug);
  if (!cs) return {};
  const url = `/projects/${cs.slug}`;
  return {
    // the layout's title template appends "· Aayush Patel"
    title: `${cs.title}: ${cs.subtitle}`,
    description: cs.summary,
    keywords: cs.tags,
    alternates: { canonical: url },
    openGraph: { type: "article", url, title: cs.title, description: cs.summary },
    twitter: { card: "summary_large_image", title: cs.title, description: cs.summary },
  };
}

/** Sections that have content, in the standard order. */
function presentSections(cs: CaseStudy): SectionId[] {
  return SECTION_IDS.filter((id) => {
    if (id === "technologies") return cs.technologies.length > 0;
    if (id === "reading") return cs.reading.length > 0;
    return (cs.sections[id]?.length ?? 0) > 0;
  });
}

export default async function CaseStudyPage({ params }: PageProps<"/projects/[slug]">) {
  const { slug } = await params;
  const cs = getCaseStudy(slug);
  if (!cs) notFound();

  const sections = presentSections(cs);
  const { prev, next } = getNeighbours(cs.slug);
  const related = getRelated(cs);

  return (
    <>
      <MotionProvider />
      <Header />
      <main className="pb-24 pt-32 lg:pt-40">
        <article>
          {/* Header */}
          <header className="container-x">
            <Breadcrumb items={[{ label: "Home", href: "/" }, { label: "Projects", href: "/projects" }, { label: cs.title }]} />
            <div className="mt-8 grid gap-10 lg:grid-cols-[1.3fr_1fr] lg:items-end">
              <div>
                <p className="text-sm font-semibold uppercase tracking-wider text-accent-soft">
                  <Link href={`/projects#${cs.category}`} className="hover:text-white">{categoryLabel(cs.category)}</Link>
                  {cs.featured && <span className="ml-3 rounded-full border border-gold/40 px-2.5 py-0.5 text-[11px] normal-case tracking-normal text-gold">Featured</span>}
                </p>
                <h1 className="mt-4 text-5xl font-extrabold leading-[1.05] tracking-tight sm:text-7xl">{cs.title}</h1>
                <p className="mt-4 text-xl font-medium text-cream sm:text-2xl">{cs.subtitle}</p>
                <p className="mt-6 max-w-2xl text-[17px] leading-relaxed text-muted">{cs.summary}</p>
              </div>
              <dl className="grid grid-cols-2 gap-px overflow-hidden rounded-2xl border border-line bg-line text-sm sm:grid-cols-3 lg:grid-cols-1">
                {[
                  ["Role", cs.role],
                  ["Period", cs.period],
                  ["Status", cs.status],
                ].map(([k, v]) => (
                  <div key={k} className="bg-panel px-5 py-4">
                    <dt className="text-xs uppercase tracking-wider text-muted">{k}</dt>
                    <dd className="mt-1 font-medium text-white">{v}</dd>
                  </div>
                ))}
              </dl>
            </div>

            {/* Hero visual */}
            <div className="mt-12 h-56 overflow-hidden rounded-3xl border border-line sm:h-auto sm:aspect-[16/7]">
              <ArchPreview nodes={cs.preview} large />
            </div>

            {/* Key highlights */}
            <ul className="mt-6 grid gap-4 md:grid-cols-3" aria-label="Key technical highlights">
              {cs.highlights.map((h, i) => (
                <li key={h.title} className="rounded-2xl border border-line bg-panel p-6">
                  <span className="font-mono text-xs text-accent-soft">0{i + 1}</span>
                  <h2 className="mt-2 text-lg font-bold">{h.title}</h2>
                  <p className="mt-2 text-sm leading-relaxed text-muted">{h.text}</p>
                </li>
              ))}
            </ul>
          </header>

          {/* Body: TOC + sections */}
          <div className="container-x mt-20 grid gap-10 lg:grid-cols-[240px_minmax(0,1fr)] lg:gap-16">
            <aside className="contents lg:block">
              <Toc items={sections.map((id) => ({ id, title: SECTION_TITLES[id] }))} />
            </aside>

            <div className="min-w-0 max-w-3xl">
              {sections.map((id, n) => (
                <section key={id} id={id} aria-labelledby={`${id}-h`} className="scroll-mt-32 border-t border-line pb-6 pt-12 first:border-t-0 first:pt-0">
                  <div className="flex items-end justify-between gap-6">
                    <div>
                      <p className="font-mono text-xs text-accent-soft">{String(n + 1).padStart(2, "0")}</p>
                      <h2 id={`${id}-h`} className="mt-2 text-3xl font-bold tracking-tight sm:text-4xl">
                        {SECTION_TITLES[id]}
                      </h2>
                    </div>
                    <SectionArt id={id} />
                  </div>

                  {id === "technologies" ? (
                    <dl className="mt-8 divide-y divide-line rounded-2xl border border-line">
                      {cs.technologies.map((t) => (
                        <div key={t.group} className="grid gap-3 p-5 sm:grid-cols-[180px_1fr]">
                          <dt className="font-title text-sm font-semibold text-white">{t.group}</dt>
                          <dd className="flex flex-wrap gap-2">
                            {t.items.map((it) => (
                              <span key={it} className="rounded-full border border-line bg-smoke px-3 py-1 text-xs text-cream/90">
                                {it}
                              </span>
                            ))}
                          </dd>
                        </div>
                      ))}
                    </dl>
                  ) : id === "reading" ? (
                    <ul className="mt-8 space-y-3">
                      {cs.reading.map((r) => (
                        <li key={r.label}>
                          {r.href ? (
                            <a
                              href={r.href}
                              target="_blank"
                              rel="noreferrer"
                              className="group flex items-start justify-between gap-4 rounded-2xl border border-line p-5 transition-colors hover:border-accent/50"
                            >
                              <span>
                                <span className="font-medium text-white group-hover:text-accent-soft">{r.label}</span>
                                {r.note && <span className="mt-1 block text-sm text-muted">{r.note}</span>}
                              </span>
                              <Icon name="arrowUpRight" className="mt-1 size-4 shrink-0 text-muted group-hover:text-accent-soft" />
                            </a>
                          ) : (
                            <div className="rounded-2xl border border-dashed border-line p-5">
                              <span className="font-medium text-cream">{r.label}</span>
                              {r.note && <span className="mt-1 block text-sm text-muted">{r.note}</span>}
                            </div>
                          )}
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <div className="mt-6">
                      <Blocks blocks={cs.sections[id] ?? []} />
                    </div>
                  )}
                </section>
              ))}
            </div>
          </div>
        </article>

        {/* Previous / next */}
        <nav aria-label="More case studies" className="container-x mt-20">
          <div className="grid gap-4 sm:grid-cols-2">
            {prev ? (
              <Link href={`/projects/${prev.slug}`} className="group rounded-2xl border border-line p-6 transition-colors hover:border-accent/50">
                <span className="flex items-center gap-2 text-xs uppercase tracking-wider text-muted">
                  <Icon name="arrow" className="size-3.5 rotate-180" /> Previous
                </span>
                <span className="mt-2 block text-lg font-bold text-white group-hover:text-accent-soft">{prev.title}</span>
              </Link>
            ) : (
              <span className="hidden sm:block" />
            )}
            {next && (
              <Link href={`/projects/${next.slug}`} className="group rounded-2xl border border-line p-6 text-right transition-colors hover:border-accent/50">
                <span className="flex items-center justify-end gap-2 text-xs uppercase tracking-wider text-muted">
                  Next <Icon name="arrow" className="size-3.5" />
                </span>
                <span className="mt-2 block text-lg font-bold text-white group-hover:text-accent-soft">{next.title}</span>
              </Link>
            )}
          </div>
        </nav>

        {related.length > 0 && (
          <section aria-labelledby="related-h" className="container-x mt-20">
            <h2 id="related-h" className="text-2xl font-bold">Related projects</h2>
            <div className="mt-8 grid gap-6 md:grid-cols-2 xl:grid-cols-3">
              {related.map((r) => (
                <ProjectCard key={r.slug} cs={r} />
              ))}
            </div>
          </section>
        )}

        <div className="container-x mt-16 text-center">
          <Link href="/projects" className="btn btn-ghost">
            <Icon name="arrow" className="size-4 rotate-180" /> Back to all projects
          </Link>
        </div>
      </main>
      <Footer />
      <BackToTop />
    </>
  );
}
