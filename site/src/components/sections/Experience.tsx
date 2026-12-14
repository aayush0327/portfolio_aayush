"use client";

import { useEffect, useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { education, experience } from "@/data/site";
import SectionTitle from "../ui/SectionTitle";
import Icon from "../ui/Icon";

gsap.registerPlugin(ScrollTrigger);

export default function Experience() {
  const line = useRef<HTMLDivElement>(null);
  const wrap = useRef<HTMLDivElement>(null);

  // Timeline line fills as you scroll through the section
  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.fromTo(
        line.current,
        { scaleY: 0 },
        { scaleY: 1, ease: "none", scrollTrigger: { trigger: wrap.current, start: "top 70%", end: "bottom 60%", scrub: true } },
      );
    });
    return () => ctx.revert();
  }, []);

  return (
    <section id="experience" className="section bg-smoke">
      <div className="container-x grid gap-14 lg:grid-cols-[0.8fr_1.2fr]">
        <div className="lg:sticky lg:top-28 lg:self-start">
          <SectionTitle eyebrow="Experience" title="Where I've Been Building">
            <p>Enterprise GenAI from tool-planning engines to GPU inference benchmarks.</p>
          </SectionTitle>

          <div className="glow-card mt-10 rounded-3xl p-7" data-reveal="fade-up">
            <span className="eyebrow">Education</span>
            <h3 className="mt-3 text-xl font-bold">{education.degree}</h3>
            <p className="mt-1 text-sm">{education.school}</p>
            <div className="mt-4 flex flex-wrap gap-2 text-xs font-semibold">
              <span className="rounded-full bg-panel-2 px-3 py-1.5 text-white">{education.period}</span>
              <span className="rounded-full bg-accent px-3 py-1.5 text-white">{education.score}</span>
            </div>
          </div>
        </div>

        <div ref={wrap} className="relative pl-10">
          <div className="absolute bottom-0 left-[11px] top-0 w-[2px] bg-line" />
          <div ref={line} className="absolute bottom-0 left-[11px] top-0 w-[2px] origin-top bg-accent" />

          {experience.map((job) => (
            <article key={job.company} className="relative" data-reveal="fade-up">
              <span className="absolute -left-10 top-1 grid size-6 place-items-center rounded-full bg-accent">
                <span className="ripple-ring" />
                <span className="size-2 rounded-full bg-white" />
              </span>
              <div className="flex flex-wrap items-center gap-3">
                <span className="rounded-full border border-accent/50 bg-accent/10 px-3 py-1 text-xs font-semibold text-accent">{job.period}</span>
                <span className="flex items-center gap-1 text-xs"><Icon name="pin" className="size-3.5" />{job.place}</span>
              </div>
              <h3 className="mt-4 text-2xl font-bold sm:text-3xl">{job.role}</h3>
              <p className="mt-1 font-title font-semibold text-white/80">{job.company}</p>
              <ul className="mt-6 space-y-4">
                {job.points.map((p, i) => (
                  <li
                    key={i}
                    className="group flex gap-4 rounded-2xl border border-line bg-panel p-5 transition-all duration-400 hover:translate-x-2 hover:border-accent/60"
                    data-reveal="fade-left"
                    style={{ "--d": `${i * 100}ms` } as React.CSSProperties}
                  >
                    <span className="font-title text-sm font-extrabold text-accent">0{i + 1}</span>
                    <p className="text-[15px] leading-relaxed">{p}</p>
                  </li>
                ))}
              </ul>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
