"use client";

import { useState } from "react";
import Link from "next/link";
import { getCaseStudy } from "@/data/case-studies";
import { projectFilters, projects, type Project } from "@/data/site";
import SectionTitle from "../ui/SectionTitle";
import Icon from "../ui/Icon";
import Modal from "../ui/Modal";
import ProjectArt from "../ui/ProjectArt";

/** Filterable gallery (reference: Isotope) with a lightbox for details (reference: Magnific Popup). */
export default function Projects() {
  const [filter, setFilter] = useState<string>("all");
  const [open, setOpen] = useState<Project | null>(null);
  const [shown, setShown] = useState<Project | null>(null);

  const visible = (p: Project) => filter === "all" || p.category === filter;

  const show = (p: Project) => {
    setShown(p);
    setOpen(p);
  };

  return (
    <section id="projects" className="section bg-smoke">
      <div className="container-x">
        <SectionTitle eyebrow="Projects" title="Things I've Shipped" align="center">
          <p>Seven production platforms across AI agents, RAG, document AI and enterprise ERP.</p>
        </SectionTitle>

        <div className="mt-10 flex flex-wrap justify-center gap-2" data-reveal="fade-up" role="tablist">
          {projectFilters.map((f) => (
            <button
              key={f.key}
              role="tab"
              aria-selected={filter === f.key}
              onClick={() => setFilter(f.key)}
              className={`relative rounded-full px-5 py-2.5 font-title text-sm font-semibold transition-all duration-300 ${
                filter === f.key ? "bg-accent text-white" : "border border-line text-white hover:border-accent"
              }`}
            >
              {f.label}
              <sup className="ml-1 text-[10px] opacity-70">
                {f.key === "all" ? projects.length : projects.filter((p) => p.category === f.key).length}
              </sup>
            </button>
          ))}
        </div>

        <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {projects.map((p, n) => (
            <article
              key={`${p.slug}-${filter}`}
              className={`group ${visible(p) ? "animate-[pop-in_.6s_ease_both]" : "hidden"} ${
                n === 0 && filter === "all" ? "lg:col-span-2" : ""
              }`}
              style={{ animationDelay: `${n * 70}ms` }}
            >
              <button onClick={() => show(p)} className="block w-full text-left" aria-label={`Open ${p.title}`}>
                <div className="relative aspect-[16/10] overflow-hidden rounded-3xl border border-line">
                  <div className="zoom-img size-full">
                    <ProjectArt p={p} />
                  </div>
                  {/* Hover overlay with sliding icon */}
                  <div className="absolute inset-0 grid place-items-center bg-ink/60 opacity-0 backdrop-blur-[2px] transition-opacity duration-500 group-hover:opacity-100">
                    <span className="grid size-16 -translate-y-6 place-items-center rounded-full bg-accent text-white transition-transform duration-500 group-hover:translate-y-0">
                      <Icon name="plus" className="size-7" />
                    </span>
                  </div>
                  <span className="absolute left-4 top-4 rounded-full bg-ink/70 px-3 py-1 text-xs font-semibold text-white backdrop-blur">
                    {projectFilters.find((f) => f.key === p.category)?.label}
                  </span>
                </div>
                <div className="mt-5 flex items-start justify-between gap-4">
                  <div>
                    <h3 className="text-xl font-bold transition-colors group-hover:text-accent">{p.title}</h3>
                    <p className="mt-1 text-sm">{p.tagline}</p>
                    {getCaseStudy(p.slug) && (
                      <span className="mt-2 inline-block rounded-full border border-accent/40 px-2.5 py-0.5 text-[11px] font-semibold text-accent-soft">
                        Case study
                      </span>
                    )}
                  </div>
                  <span className="grid size-11 shrink-0 place-items-center rounded-full border border-line text-white transition-all duration-500 group-hover:rotate-45 group-hover:border-accent group-hover:bg-accent">
                    <Icon name="arrowUpRight" className="size-5" />
                  </span>
                </div>
              </button>
            </article>
          ))}
        </div>

        <div className="mt-14 text-center" data-reveal="fade-up">
          <Link href="/projects" className="btn btn-ghost">
            Read the case studies <Icon name="arrow" className="size-4" />
          </Link>
        </div>
      </div>

      <Modal open={!!open} onClose={() => setOpen(null)} title={shown?.title} className="lg:max-w-6xl lg:p-8">
        {shown && (
          <div className="lg:grid lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-8">
            <div className="aspect-[16/7] overflow-hidden rounded-2xl lg:aspect-auto lg:min-h-[360px]">
              <ProjectArt p={shown} />
            </div>
            <div>
            <p className="mt-6 font-title lg:mt-0 text-sm font-semibold uppercase tracking-widest text-accent">{shown.tagline}</p>
            <p className="mt-3 leading-relaxed">{shown.summary}</p>
            <ul className="mt-6 space-y-3">
              {shown.points.map((pt, i) => (
                <li key={i} className="flex gap-3 text-sm leading-relaxed">
                  <Icon name="check" className="mt-0.5 size-4 shrink-0 text-accent" />
                  {pt}
                </li>
              ))}
            </ul>
            <div className="mt-6 flex flex-wrap gap-2">
              {shown.stack.map((s) => (
                <span key={s} className="rounded-full border border-line bg-panel px-3 py-1.5 text-xs font-semibold text-white">
                  {s}
                </span>
              ))}
            </div>
            {getCaseStudy(shown.slug) && (
              <Link href={`/projects/${shown.slug}`} className="btn mt-8">
                Read the full case study <Icon name="arrow" className="size-4" />
              </Link>
            )}
            </div>
          </div>
        )}
      </Modal>
    </section>
  );
}
