"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { featured, projects } from "@/data/site";
import SectionTitle from "../ui/SectionTitle";
import Icon from "../ui/Icon";
import ProjectArt from "../ui/ProjectArt";

const items = featured.map((s) => projects.find((p) => p.slug === s)!);
const DURATION = 6000;

/** Testimonial-style slider: autoplay with progress, thumbnail nav, arrows and swipe. */
export default function Featured() {
  const [i, setI] = useState(0);
  const [paused, setPaused] = useState(false);
  const touchX = useRef<number | null>(null);

  const go = useCallback((n: number) => setI((n + items.length) % items.length), []);

  useEffect(() => {
    if (paused) return;
    const id = setTimeout(() => go(i + 1), DURATION);
    return () => clearTimeout(id);
  }, [i, paused, go]);

  const p = items[i];

  return (
    <section id="featured" className="section relative overflow-hidden">
      <div className="container-x">
        <div className="flex flex-col justify-between gap-8 lg:flex-row lg:items-end">
          <SectionTitle eyebrow="Featured Work" title="Platforms I've Architected" />
          {/* Thumbnail navigation: equal columns on phones so every tile fits, fixed 64px tiles from sm up */}
          <div className="grid grid-cols-4 gap-3 sm:flex" data-reveal="fade-left">
            {items.map((x, n) => (
              <button
                key={x.slug}
                onClick={() => go(n)}
                aria-label={`Show ${x.title}`}
                className={`group flex min-w-0 flex-col items-center gap-1.5 transition-opacity duration-400 sm:w-16 ${
                  n === i ? "" : "opacity-50 grayscale hover:opacity-100"
                }`}
              >
                <span
                  className={`relative block aspect-square w-full overflow-hidden rounded-xl border-2 transition-all duration-400 sm:rounded-2xl ${
                    n === i ? "scale-105 border-accent" : "border-transparent"
                  }`}
                >
                  <ProjectArt p={x} />
                </span>
                <span className={`line-clamp-2 text-center font-title text-[9px] font-semibold leading-tight sm:text-[10px] ${n === i ? "text-white" : "text-muted"}`}>
                  {x.short}
                </span>
              </button>
            ))}
          </div>
        </div>

        <div
          className="mt-12 grid overflow-hidden rounded-[32px] border border-line bg-panel lg:grid-cols-2"
          data-reveal="fade-up"
          onMouseEnter={() => setPaused(true)}
          onMouseLeave={() => setPaused(false)}
          onTouchStart={(e) => (touchX.current = e.touches[0].clientX)}
          onTouchEnd={(e) => {
            if (touchX.current === null) return;
            const dx = e.changedTouches[0].clientX - touchX.current;
            if (Math.abs(dx) > 50) go(i + (dx < 0 ? 1 : -1));
            touchX.current = null;
          }}
        >
          <div key={`art-${i}`} className="relative aspect-[4/3] animate-[clip-in_.9s_cubic-bezier(.7,0,.3,1)_both] lg:aspect-auto">
            <ProjectArt p={p} />
          </div>
          <div key={`txt-${i}`} className="relative p-6 sm:p-12">
            <svg viewBox="0 0 24 24" className="absolute right-8 top-8 size-16 text-accent/20" fill="currentColor" aria-hidden>
              <path d="M4 18h5l2-4V6H4v8h3zm9 0h5l2-4V6h-7v8h3z" />
            </svg>
            <p className="animate-[vs-in_.7s_ease_both] font-title text-sm font-semibold uppercase tracking-widest text-accent">{p.tagline}</p>
            <h3 className="mt-3 animate-[vs-in_.7s_.1s_ease_both] text-3xl font-extrabold sm:text-4xl">{p.title}</h3>
            <p className="mt-5 animate-[vs-in_.7s_.2s_ease_both] text-base leading-relaxed sm:text-lg">“{p.summary}”</p>
            <ul className="mt-6 space-y-3">
              {p.points.map((pt, n) => (
                <li key={n} className="flex gap-3 text-sm leading-relaxed" style={{ animation: `vs-in .7s ${0.3 + n * 0.1}s ease both` }}>
                  <Icon name="check" className="mt-0.5 size-4 shrink-0 text-accent" />
                  {pt}
                </li>
              ))}
            </ul>
            <div className="mt-8 flex items-center gap-4">
              <button onClick={() => go(i - 1)} aria-label="Previous" className="grid size-12 place-items-center rounded-full border border-line text-white transition-colors hover:border-accent hover:bg-accent">
                <Icon name="arrow" className="size-5 rotate-180" />
              </button>
              <button onClick={() => go(i + 1)} aria-label="Next" className="grid size-12 place-items-center rounded-full bg-accent text-white transition-transform hover:scale-110">
                <Icon name="arrow" className="size-5" />
              </button>
              <span className="ml-auto font-title text-sm font-bold text-white">
                0{i + 1}<span className="text-muted"> / 0{items.length}</span>
              </span>
            </div>
            {/* Autoplay progress */}
            <div className="absolute inset-x-0 bottom-0 h-1 bg-line">
              <div
                key={`bar-${i}-${paused}`}
                className="h-full bg-accent"
                style={{ animation: paused ? "none" : `grow ${DURATION}ms linear both`, width: paused ? "0%" : undefined }}
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
