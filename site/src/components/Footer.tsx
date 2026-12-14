import Link from "next/link";
import { getCaseStudy } from "@/data/case-studies";
import { nav, profile, projects } from "@/data/site";
import Icon from "./ui/Icon";
import ProjectArt from "./ui/ProjectArt";

export default function Footer() {
  const year = 2026;
  return (
    <footer className="relative mt-10 overflow-hidden border-t border-line bg-smoke">
      {/* Giant outlined name */}
      <p
        aria-hidden
        className="pointer-events-none select-none whitespace-nowrap pt-10 text-center font-title text-[18vw] font-extrabold leading-none text-transparent [-webkit-text-stroke:1px_var(--color-line)]"
        data-reveal="fade-up"
      >
        AAYUSH
      </p>

      <div className="container-x grid gap-12 py-16 sm:grid-cols-2 lg:grid-cols-[1.3fr_1fr_1.2fr]">
        <div>
          <span className="font-title text-2xl font-extrabold text-white">
            {profile.name}
            <span className="text-accent">.</span>
          </span>
          <p className="mt-4 max-w-sm text-sm leading-relaxed">
            AI / ML Engineer building enterprise GenAI: LLM orchestration, RAG, AI agents and document intelligence.
          </p>
          <a href={`tel:${profile.phone.replace(/\s/g, "")}`} className="group mt-6 flex items-center gap-4">
            <span className="grid size-12 place-items-center rounded-full bg-accent text-white">
              <Icon name="phone" className="size-5 origin-center group-hover:animate-shake" />
            </span>
            <span>
              <span className="block text-xs uppercase tracking-wider">Call</span>
              <span className="font-title font-bold text-white">{profile.phone}</span>
            </span>
          </a>
          <div className="mt-6 flex gap-2">
            {[
              { i: "linkedin", h: profile.linkedin, l: "LinkedIn" },
              { i: "mail", h: `mailto:${profile.email}`, l: "Email" },
              { i: "download", h: profile.resume, l: "Resume" },
            ].map((s) => (
              <a key={s.l} href={s.h} aria-label={s.l} target="_blank" rel="noreferrer" className="grid size-11 place-items-center rounded-full border border-line text-white transition-all hover:-translate-y-1 hover:border-accent hover:bg-accent">
                <Icon name={s.i} className="size-4" />
              </a>
            ))}
          </div>
        </div>

        <div>
          <h4 className="text-lg font-bold">Quick Links</h4>
          <ul className="mt-5 space-y-3 text-sm">
            {nav.map((n) => (
              <li key={n.label}>
                <a href={n.href.startsWith("#") ? "/" + n.href : n.href} className="group inline-flex items-center gap-2 transition-colors hover:text-accent">
                  <span className="h-px w-0 bg-accent transition-all duration-300 group-hover:w-4" />
                  {n.label}
                </a>
              </li>
            ))}
          </ul>
        </div>

        {/* Reference footer has an Instagram grid; here it's a project gallery with hover reveal */}
        <div>
          <h4 className="text-lg font-bold">Project Gallery</h4>
          <div className="mt-5 grid grid-cols-3 gap-2">
            {projects.slice(0, 6).map((p) => (
              <Link key={p.slug} href={getCaseStudy(p.slug) ? `/projects/${p.slug}` : "/#projects"} className="group relative aspect-square overflow-hidden rounded-xl" aria-label={p.title}>
                <div className="size-full transition-transform duration-700 group-hover:scale-125 [&_span]:hidden">
                  <ProjectArt p={p} />
                </div>
                {/* name always visible, on phones and desktop alike */}
                <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-ink via-ink/80 to-transparent px-1.5 pb-1.5 pt-4 text-center font-title text-[10px] font-semibold leading-tight text-white">
                  {p.short}
                </span>
                <span className="absolute inset-0 grid place-items-center bg-accent/85 text-white opacity-0 transition-opacity group-hover:opacity-100">
                  <Icon name="arrowUpRight" className="size-5" />
                </span>
              </Link>
            ))}
          </div>
        </div>
      </div>

      <div className="border-t border-line">
        <div className="container-x flex flex-col items-center justify-between gap-3 py-6 text-sm sm:flex-row">
          <p>© {year} {profile.name}. All rights reserved.</p>
          <p>Built with Next.js, Tailwind CSS &amp; GSAP.</p>
        </div>
      </div>
    </footer>
  );
}
