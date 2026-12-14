"use client";

import { useState } from "react";
import { approach, profile, stats } from "@/data/site";
import SectionTitle from "../ui/SectionTitle";
import Counter from "../ui/Counter";
import Icon from "../ui/Icon";

export default function About() {
  const [hover, setHover] = useState(0);

  return (
    <section id="about" className="section relative overflow-hidden">
      <div className="container-x grid items-center gap-14 lg:grid-cols-2">
        {/* Visual column: scroll-zoom panel + floating badges */}
        <div className="relative" data-reveal="fade-right" data-parallax-wrap>
          <div className="relative aspect-[4/5] overflow-hidden rounded-[32px] border border-line bg-panel">
            <div data-zoom className="absolute inset-0">
              <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_20%,rgba(59,130,246,.55),transparent_55%),radial-gradient(circle_at_80%_90%,rgba(96,165,250,.2),transparent_50%)]" />
              <svg viewBox="0 0 400 500" className="absolute inset-0 size-full opacity-60">
                {Array.from({ length: 14 }).map((_, i) => (
                  <path
                    key={i}
                    d={`M0 ${60 + i * 30} C 120 ${20 + i * 30}, 260 ${120 + i * 28}, 400 ${50 + i * 30}`}
                    stroke="rgba(255,255,255,.25)"
                    fill="none"
                    strokeDasharray="1000"
                    style={{ animation: `border-draw 4s ${i * 0.15}s ease-out both` }}
                  />
                ))}
              </svg>
            </div>
            <div className="absolute inset-x-6 bottom-6 rounded-2xl border border-white/10 bg-ink/70 p-5 backdrop-blur-md">
              <p className="font-title text-lg font-bold text-white">{profile.name}</p>
              <p className="text-sm">{profile.role} · Silver Touch Technologies</p>
            </div>
          </div>

          <div data-depth="30" className="absolute -right-3 top-10 sm:-right-8">
            <div className="animate-jump rounded-2xl bg-accent px-5 py-4 text-center shadow-2xl">
              <p className="font-title text-3xl font-extrabold text-white">8.75</p>
              <p className="text-xs font-semibold uppercase tracking-wider text-white/80">CGPA</p>
            </div>
          </div>
          <div data-depth="-25" className="absolute -left-3 bottom-32 sm:-left-8">
            <div className="flex items-center gap-3 rounded-2xl border border-line bg-panel/90 px-4 py-3 backdrop-blur">
              <span className="relative grid size-10 place-items-center rounded-full bg-accent text-white">
                <Icon name="spark" className="size-5" />
                <span className="ripple-ring" />
              </span>
              <span className="font-title text-sm font-bold text-white">Shipping GenAI<br />since 2025</span>
            </div>
          </div>
        </div>

        <div>
          <SectionTitle eyebrow="About Me" title="Building AI That Survives Production">
            <p>{profile.summary}</p>
          </SectionTitle>

          {/* Hover-to-activate list */}
          <ul className="mt-8 space-y-3" onMouseLeave={() => setHover(0)}>
            {approach.map((a, i) => (
              <li
                key={a.title}
                onMouseEnter={() => setHover(i)}
                data-reveal="fade-left"
                style={{ "--d": `${i * 100}ms` } as React.CSSProperties}
                className={`cursor-default rounded-2xl border p-5 transition-all duration-400 ${
                  hover === i ? "border-accent bg-accent/10" : "border-line"
                }`}
              >
                <div className="flex items-center gap-3">
                  <span className={`grid size-8 place-items-center rounded-full transition-colors ${hover === i ? "bg-accent text-white" : "bg-panel-2 text-accent"}`}>
                    <Icon name="check" className="size-4" />
                  </span>
                  <h4 className="font-bold">{a.title}</h4>
                </div>
                <div className={`grid transition-[grid-template-rows] duration-500 ${hover === i ? "grid-rows-[1fr]" : "grid-rows-[0fr]"}`}>
                  <p className="overflow-hidden pl-11 text-sm">
                    <span className="block pt-2">{a.text}</span>
                  </p>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* Counters */}
      <div className="container-x mt-20">
        <div className="grid grid-cols-2 gap-px overflow-hidden rounded-3xl border border-line bg-line lg:grid-cols-4">
          {stats.map((s, i) => (
            <div
              key={s.label}
              className="group bg-ink p-8 text-center transition-colors hover:bg-panel"
              data-reveal="flip-up"
              style={{ "--d": `${i * 120}ms` } as React.CSSProperties}
            >
              <p className="font-title text-4xl font-extrabold text-white sm:text-5xl">
                <Counter value={s.value} decimals={s.decimals ?? 0} />
                <span className="text-accent">{s.suffix}</span>
              </p>
              <p className="mt-2 text-sm">{s.label}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
