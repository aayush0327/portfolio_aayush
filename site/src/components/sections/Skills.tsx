"use client";

import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { skills } from "@/data/site";
import SectionTitle from "../ui/SectionTitle";

// Interleave groups round-robin so each category's chips are scattered across the wall.
const wall: { name: string; g: number }[] = [];
for (let k = 0, left = true; left; k++) {
  left = false;
  skills.forEach((s, g) => {
    if (k < s.items.length) {
      wall.push({ name: s.items[k], g });
      left = true;
    }
  });
}

const CYCLE_MS = 2800;

/**
 * Skill wall: every skill at once. Hovering a category (or any chip) lights that
 * group, dims the rest and threads a line through the lit chips. Idle → auto-cycles.
 */
export default function Skills() {
  const [active, setActive] = useState(0);
  const [hovering, setHovering] = useState(false);
  const [inView, setInView] = useState(false);
  const [path, setPath] = useState("");
  const box = useRef<HTMLDivElement>(null);
  const chips = useRef<(HTMLLIElement | null)[]>([]);

  // auto-cycle while visible and not being explored
  useEffect(() => {
    if (hovering || !inView) return;
    const id = setTimeout(() => setActive((a) => (a + 1) % skills.length), CYCLE_MS);
    return () => clearTimeout(id);
  }, [active, hovering, inView]);

  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setInView(e.isIntersecting), { threshold: 0.3 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  // thread a line through the centres of the lit chips, in reading order
  const measure = useCallback(() => {
    const el = box.current;
    if (!el) return;
    const o = el.getBoundingClientRect();
    const pts = wall
      .map((w, i) => (w.g === active ? chips.current[i]?.getBoundingClientRect() : undefined))
      .filter((r): r is DOMRect => !!r)
      .map((r) => [r.left - o.left + r.width / 2, r.top - o.top + r.height / 2]);
    setPath(pts.map(([x, y], i) => `${i ? "L" : "M"}${x.toFixed(1)} ${y.toFixed(1)}`).join(" "));
  }, [active]);

  useLayoutEffect(() => {
    measure();
    window.addEventListener("resize", measure);
    return () => window.removeEventListener("resize", measure);
  }, [measure]);

  const onMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    e.currentTarget.style.setProperty("--mx", `${e.clientX - r.left}px`);
    e.currentTarget.style.setProperty("--my", `${e.clientY - r.top}px`);
  };

  const g = skills[active];

  return (
    <section id="skills" className="section relative overflow-hidden">
      <div className="pointer-events-none absolute -right-40 top-20 size-[640px] bg-[radial-gradient(closest-side,rgba(59,130,246,.12),transparent)]" />
      <div className="container-x relative">
        <SectionTitle eyebrow="Technical Skills" title="The Toolbox Behind The Work" />

        <div onMouseEnter={() => setHovering(true)} onMouseLeave={() => setHovering(false)}>
          {/* category pills */}
          <div className="mt-10 flex flex-wrap gap-2" role="tablist" aria-label="Skill categories" data-reveal="fade-up">
            {skills.map((s, i) => (
              <button
                key={s.group}
                role="tab"
                aria-selected={active === i}
                onClick={() => setActive(i)}
                onMouseEnter={() => setActive(i)}
                onFocus={() => setActive(i)}
                className={`relative overflow-hidden rounded-full border px-4 py-2 font-title text-[13px] font-semibold transition-colors duration-300 ${
                  active === i ? "border-accent bg-accent text-white" : "border-line text-muted hover:border-accent/60 hover:text-white"
                }`}
              >
                {s.group}
                <span className={`ml-2 text-[11px] ${active === i ? "text-white/80" : "text-muted/60"}`}>{s.items.length}</span>
                {/* idle progress for the auto-cycle */}
                {active === i && !hovering && inView && (
                  <span key={active} className="absolute inset-x-0 bottom-0 h-0.5 origin-left bg-white/70" style={{ animation: `grow ${CYCLE_MS}ms linear both` }} />
                )}
              </button>
            ))}
          </div>

          {/* the wall */}
          <div
            ref={box}
            onPointerMove={onMove}
            className="skill-wall relative mt-6 overflow-hidden rounded-3xl border border-line bg-panel/70 p-6 sm:p-8"
            data-reveal="fade-up"
          >
            <div className="relative mb-5 flex flex-wrap items-baseline gap-x-4 gap-y-1" aria-live="polite">
              <span className="font-title text-xs font-semibold uppercase tracking-widest text-accent">
                {String(active + 1).padStart(2, "0")} / {skills.length}
              </span>
              <h3 key={g.group} className="animate-[pop-in_.5s_ease_both] text-2xl font-extrabold sm:text-3xl">{g.group}</h3>
              <span className="text-sm text-muted">{g.items.length} skills · hover a chip to explore</span>
            </div>

            <svg className="pointer-events-none absolute inset-0 size-full" aria-hidden>
              <path key={path} d={path} fill="none" stroke="var(--color-accent)" strokeOpacity=".55" strokeWidth="1.5" strokeDasharray="6 6" className="skill-thread" />
            </svg>

            <ul className="relative flex flex-wrap gap-2.5">
              {wall.map((w, i) => {
                const on = w.g === active;
                return (
                  <li
                    key={w.name + w.g}
                    ref={(el) => {
                      chips.current[i] = el;
                    }}
                    onMouseEnter={() => setActive(w.g)}
                    className={`cursor-default rounded-full border px-4 py-2 font-title text-[13px] font-semibold transition-all duration-500 ${
                      on
                        ? "-translate-y-0.5 border-accent bg-[#172a4d] text-white shadow-[0_8px_24px_-10px_var(--color-accent)]"
                        : "border-line bg-ink text-muted/60 hover:text-white"
                    }`}
                    style={{ transitionDelay: on ? `${skills[w.g].items.indexOf(w.name) * 50}ms` : "0ms" }}
                  >
                    {w.name}
                  </li>
                );
              })}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}
