import type { Metadata } from "next";
import Link from "next/link";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import BackToTop from "@/components/BackToTop";
import MotionProvider from "@/components/motion/MotionProvider";
import ProjectCard from "@/components/case-study/ProjectCard";
import Breadcrumb from "@/components/case-study/Breadcrumb";
import { caseStudies, categories } from "@/data/case-studies";

export const metadata: Metadata = {
  title: "Case Studies",
  alternates: { canonical: "/projects" },
  description: "Detailed engineering case studies: LLM orchestration, AI agents, MCP, retrieval, AI infrastructure and enterprise integrations.",
};

export default function ProjectsPage() {
  const groups = categories.map((c) => ({ ...c, items: caseStudies.filter((p) => p.category === c.key) }));

  return (
    <>
      <MotionProvider />
      <Header />
      <main className="pb-24 pt-32 lg:pt-40">
        <div className="container-x">
          <Breadcrumb items={[{ label: "Home", href: "/" }, { label: "Projects" }]} />
          <header className="mt-8 max-w-3xl">
            <p className="eyebrow">Case Studies</p>
            <h1 className="mt-4 text-4xl font-extrabold leading-tight tracking-tight sm:text-6xl">How I build AI systems</h1>
            <p className="mt-6 text-lg leading-relaxed text-muted">
              In-depth write-ups of the systems I&apos;ve designed and shipped: the problem, the architecture, the decisions and trade-offs, and
              what I&apos;d do differently. Every number is either measured or labelled for what it is.
            </p>
          </header>

          {/* Category jump links */}
          <nav aria-label="Project categories" className="mt-10 flex flex-wrap gap-2">
            {groups.map((g) => (
              <a
                key={g.key}
                href={`#${g.key}`}
                className="rounded-full border border-line px-4 py-2 text-sm text-cream/90 transition-colors hover:border-accent hover:text-white"
              >
                {g.label}
                <span className="ml-2 text-xs text-muted">{g.items.length}</span>
              </a>
            ))}
          </nav>

          <div className="mt-16 space-y-20">
            {groups.map((g) => (
              <section key={g.key} id={g.key} aria-labelledby={`${g.key}-title`} className="scroll-mt-28">
                <div className="flex flex-col justify-between gap-2 border-b border-line pb-4 sm:flex-row sm:items-end">
                  <h2 id={`${g.key}-title`} className="text-2xl font-bold sm:text-3xl">
                    {g.label}
                  </h2>
                  <p className="text-sm text-muted">{g.blurb}</p>
                </div>
                {g.items.length ? (
                  <div className="mt-8 grid gap-6 md:grid-cols-2 xl:grid-cols-3">
                    {g.items.map((cs) => (
                      <ProjectCard key={cs.slug} cs={cs} />
                    ))}
                  </div>
                ) : (
                  <p className="mt-8 rounded-2xl border border-dashed border-line px-6 py-10 text-center text-sm text-muted">
                    Case studies for this category are being written.
                  </p>
                )}
              </section>
            ))}
          </div>

          <p className="mt-20 text-center text-sm text-muted">
            Looking for the short version?{" "}
            <Link href="/#projects" className="link-line text-accent-soft">
              See the project overview on the homepage
            </Link>
            .
          </p>
        </div>
      </main>
      <Footer />
      <BackToTop />
    </>
  );
}
