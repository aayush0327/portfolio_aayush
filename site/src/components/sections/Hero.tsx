"use client";

import { useEffect, useRef, useState } from "react";
import { heroPrompts, marqueeWords, profile } from "@/data/site";
import Icon from "../ui/Icon";
import { scrollToTarget } from "../motion/MotionProvider";
import CoreDefender from "../ui/CoreDefender";
import HeroToys from "../ui/HeroToys";

/** Cycles through words with a clip-wipe, like the reference's animated headline. */
function RotatingWord({ words }: { words: string[] }) {
  const [i, setI] = useState(0);
  useEffect(() => {
    const id = setInterval(() => setI((v) => (v + 1) % words.length), 2600);
    return () => clearInterval(id);
  }, [words.length]);
  return (
    <span className="relative inline-block text-accent">
      <span key={i} className="headline-word">{words[i]}</span>
      <span className="ml-1 inline-block h-[0.9em] w-[3px] translate-y-[0.1em] animate-blink bg-accent align-baseline" />
    </span>
  );
}

/** Custom listbox replacing the native <select>, styled to match the site. */
function QuestionPicker({ value, onChange }: { value: number; onChange: (i: number) => void }) {
  const [open, setOpen] = useState(false);
  const [hi, setHi] = useState(value);
  const ref = useRef<HTMLDivElement>(null);

  // Close on outside click
  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => !ref.current?.contains(e.target as Node) && setOpen(false);
    document.addEventListener("mousedown", onDown);
    return () => document.removeEventListener("mousedown", onDown);
  }, [open]);

  const pick = (i: number) => {
    onChange(i);
    setOpen(false);
  };

  const onKey = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      if (!open) {
        setHi(value);
        setOpen(true);
        return;
      }
      const d = e.key === "ArrowDown" ? 1 : -1;
      setHi((h) => (h + d + heroPrompts.length) % heroPrompts.length);
    } else if ((e.key === "Enter" || e.key === " ") && open) {
      e.preventDefault();
      pick(hi);
    } else if (e.key === "Escape") {
      setOpen(false);
    }
  };

  return (
    <div ref={ref} className="relative min-w-0 flex-1 text-left">
      <button
        type="button"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label="Ask a question about Aayush"
        onClick={() => {
          setHi(value);
          setOpen((o) => !o);
        }}
        onKeyDown={onKey}
        className="flex w-full items-center justify-between gap-2 py-2 font-title text-[15px] font-medium text-white outline-none"
      >
        <span className="truncate">{heroPrompts[value].q}</span>
        <Icon name="chevron" className={`size-4 shrink-0 text-muted transition-transform duration-300 ${open ? "rotate-180 text-accent" : ""}`} />
      </button>

      <ul
        role="listbox"
        className={`absolute -left-11 right-0 top-[calc(100%+14px)] z-30 origin-top overflow-hidden rounded-2xl border border-line bg-panel p-2 shadow-[0_24px_60px_-12px_rgba(0,0,0,.8)] transition-all duration-300 ease-[cubic-bezier(.2,.8,.2,1)] ${
          open ? "visible translate-y-0 scale-100 opacity-100" : "invisible -translate-y-2 scale-95 opacity-0"
        }`}
      >
        {heroPrompts.map((p, i) => (
          <li
            key={p.q}
            role="option"
            aria-selected={i === value}
            onMouseEnter={() => setHi(i)}
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => pick(i)}
            className={`flex cursor-pointer items-center gap-3 rounded-xl px-4 py-3 font-title text-sm font-medium transition-all duration-200 ${
              i === hi ? "bg-accent pl-5 text-white" : "text-muted"
            }`}
          >
            <span className={`size-1.5 shrink-0 rounded-full ${i === hi ? "bg-white" : "bg-accent"}`} />
            <span className="flex-1">{p.q}</span>
            {i === value && <Icon name="check" className="size-4 shrink-0" />}
          </li>
        ))}
      </ul>
    </div>
  );
}

/** "Ask about me" box: pick a prompt and the answer types itself out. */
function AskBox() {
  const [sel, setSel] = useState(0);
  const [typed, setTyped] = useState("");
  const [busy, setBusy] = useState(false);

  const run = (idx: number) => {
    setSel(idx);
    setTyped("");
    setBusy(true);
  };

  useEffect(() => {
    if (!busy) return;
    const full = heroPrompts[sel].a;
    let n = 0;
    const id = setInterval(() => {
      n += 2;
      setTyped(full.slice(0, n));
      if (n >= full.length) {
        clearInterval(id);
        setBusy(false);
      }
    }, 18);
    return () => clearInterval(id);
  }, [busy, sel]);

  return (
    <div className="glow-card mt-10 rounded-3xl p-2 sm:p-3" data-reveal="fade-up" style={{ "--d": "300ms" } as React.CSSProperties}>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          run(sel);
        }}
        className="flex items-center gap-3 rounded-2xl bg-smoke py-2 pl-5 pr-2"
      >
        <Icon name="search" className="size-5 shrink-0 text-accent" />
        <QuestionPicker value={sel} onChange={run} />
        <button className="btn shrink-0 !px-5 !py-3 text-sm">
          Generate <Icon name="spark" className="size-4" />
        </button>
      </form>
      <p className="min-h-[72px] px-4 pb-3 pt-4 text-left text-sm leading-relaxed sm:text-[15px]" aria-live="polite">
        {typed || <span className="text-muted/60">Pick a question and press Generate…</span>}
        {busy && <span className="ml-0.5 inline-block h-4 w-[2px] translate-y-0.5 animate-blink bg-accent" />}
      </p>
    </div>
  );
}

export default function Hero() {
  return (
    <section id="home" className="noise relative overflow-hidden pt-36 lg:pt-44" data-parallax-wrap data-anim-scope>
      {/* Background glow + grid */}
      <div className="pointer-events-none absolute inset-0">
        <div className="absolute left-1/2 top-[-20%] size-[1100px] -translate-x-1/2 bg-[radial-gradient(closest-side,rgba(59,130,246,.22),transparent)]" />
        <div
          className="absolute inset-0 opacity-[0.07]"
          style={{
            backgroundImage:
              "linear-gradient(#fff 1px, transparent 1px), linear-gradient(90deg, #fff 1px, transparent 1px)",
            backgroundSize: "64px 64px",
            maskImage: "radial-gradient(ellipse at 50% 30%, #000 30%, transparent 75%)",
          }}
        />
      </div>

      {/* Interactive decorations: bulb, magnetic cube, eyes, shy dot, star, charge ring, clapping hand */}
      <HeroToys />

      <div className="container-x relative">
        <div className="mx-auto max-w-4xl text-center">
          <div
            className="inline-flex items-center gap-2 rounded-full border border-line bg-panel/70 px-4 py-2 text-sm backdrop-blur"
            data-reveal="fade-up"
          >
            <span className="relative flex size-2.5">
              <span className="absolute inset-0 animate-ping rounded-full bg-success/70" />
              <span className="relative size-2.5 rounded-full bg-success" />
            </span>
            {profile.role} · {profile.location}
          </div>

          <h1
            className="mt-7 text-[40px] font-extrabold leading-[1.05] tracking-tight sm:text-6xl lg:text-[84px]"
            data-reveal="fade-up"
            style={{ "--d": "100ms" } as React.CSSProperties}
          >
            Hi, I&apos;m {profile.first}.
            <br />I build <RotatingWord words={profile.rotating} />
          </h1>

          <p
            className="mx-auto mt-6 max-w-2xl text-base leading-relaxed sm:text-lg"
            data-reveal="fade-up"
            style={{ "--d": "200ms" } as React.CSSProperties}
          >
            Production-grade LLM platforms: orchestration, RAG, AI agents and document intelligence, wired into enterprise
            systems with reliability and security in mind.
          </p>

          <div className="relative z-20 mx-auto max-w-2xl">
            <AskBox />
          </div>

          <div className="mt-8 flex flex-wrap justify-center gap-3" data-reveal="fade-up" style={{ "--d": "400ms" } as React.CSSProperties}>
            <a href="#projects" onClick={(e) => { e.preventDefault(); scrollToTarget("#projects"); }} className="btn">
              View Projects <Icon name="arrow" className="size-4" />
            </a>
            <a href={profile.resume} target="_blank" className="btn btn-ghost">
              <Icon name="download" className="size-4" /> Download Resume
            </a>
          </div>
        </div>

        {/* Mini game: defend the AP core */}
        <div className="relative mx-auto mt-12 max-w-5xl" data-reveal="zoom-in">
          <CoreDefender />
        </div>
      </div>

      {/* Signal wave: chips light up in sequence while a beam sweeps the top edge */}
      <div className="relative mt-10 overflow-hidden border-y border-line bg-panel/60 py-8">
        <span className="signal-beam" aria-hidden />
        <ul className="container-x flex flex-wrap items-center justify-center gap-3" aria-label="Focus areas">
          {marqueeWords.map((w, i) => (
            <li
              key={w}
              className="signal-chip"
              style={{ "--i": i, "--n": marqueeWords.length } as React.CSSProperties}
            >
              {w}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
