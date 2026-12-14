"use client";

import { useEffect, useRef, useState } from "react";
import Icon from "./Icon";

/*
 * Interactive hero decorations (wide screens only; hidden below xl). One pointer listener + one rAF loop drive:
 * magnetic cube, shy dot that runs from the cursor, eyes that follow it, and the hand
 * that claps when the cursor comes close. The star, bulb and ring react to hover/click.
 */

type Spring = { x: number; y: number; vx: number; vy: number };

export default function HeroToys() {
  const root = useRef<HTMLDivElement>(null);
  const cube = useRef<HTMLDivElement>(null);
  const dot = useRef<HTMLDivElement>(null);
  const eyes = useRef<HTMLDivElement>(null);
  const pupils = useRef<(HTMLSpanElement | null)[]>([]);
  const hand = useRef<HTMLDivElement>(null);
  const [clapping, setClapping] = useState(false);
  const [surprised, setSurprised] = useState(false);
  const [bulb, setBulb] = useState(false);
  const [stars, setStars] = useState<{ id: number; dx: number; dy: number }[]>([]);
  const [jelly, setJelly] = useState(0);

  useEffect(() => {
    let mx = -9999, my = -9999, raf = 0;
    let clap = false, wow = false;
    const springs = new Map<HTMLElement, Spring>();
    let release = 0;
    const move = (e: PointerEvent) => {
      mx = e.clientX;
      my = e.clientY;
      wake();
      // a finger has no "hover": once it lifts, let everything relax after a moment
      if (e.pointerType !== "mouse") {
        clearTimeout(release);
        release = window.setTimeout(() => (mx = my = -9999), 1400);
      }
    };
    // Wrapper centres are cached and only re-measured on scroll/resize, so a frame never
    // forces layout (reading positions between style writes was the main source of jank).
    let dirty = true;
    const centres = new Map<Element, [number, number]>();
    const centreOf = (el: Element) => {
      if (dirty) {
        centres.clear();
        dirty = false;
      }
      let c = centres.get(el);
      if (!c) {
        const r = el.getBoundingClientRect();
        centres.set(el, (c = [r.left + r.width / 2, r.top + r.height / 2]));
      }
      return c;
    };
    const rel = (el: HTMLElement) => {
      const [cx, cy] = centreOf(el.parentElement!);
      const dx = mx - cx, dy = my - cy;
      return { dx, dy, d: Math.hypot(dx, dy) || 1 };
    };
    const spring = (el: HTMLElement, tx: number, ty: number, extra = "") => {
      const s = springs.get(el) ?? { x: 0, y: 0, vx: 0, vy: 0 };
      s.vx = (s.vx + (tx - s.x) * 0.12) * 0.78;
      s.vy = (s.vy + (ty - s.y) * 0.12) * 0.78;
      s.x += s.vx;
      s.y += s.vy;
      springs.set(el, s);
      el.style.transform = `translate(${s.x.toFixed(1)}px, ${s.y.toFixed(1)}px) ${extra}`;
      return s;
    };

    // The loop sleeps when nothing is moving and wakes on pointer movement.
    let visible = false, running = false, wakeUntil = 0;
    const settled = () => [...springs.values()].every((s) => Math.abs(s.x) + Math.abs(s.y) + Math.abs(s.vx) + Math.abs(s.vy) < 0.3);

    const tick = () => {
      if (cube.current) {
        const { dx, dy, d } = rel(cube.current);
        const s = spring(cube.current, d < 190 ? dx * 0.4 : 0, d < 190 ? dy * 0.4 : 0, "");
        cube.current.style.transform += ` rotate(${(s.x * 0.4).toFixed(1)}deg)`;
      }
      if (dot.current) {
        const { dx, dy, d } = rel(dot.current);
        const push = d < 140 ? (140 - d) * 1.1 : 0;
        spring(dot.current, (-dx / d) * push, (-dy / d) * push);
      }
      if (eyes.current) {
        const { d } = rel(eyes.current);
        const near = d < 130;
        if (near !== wow) setSurprised((wow = near));
        pupils.current.forEach((p) => {
          if (!p) return;
          const [ecx, ecy] = centreOf(p.parentElement!);
          const ex = mx - ecx, ey = my - ecy;
          const k = (Math.min(1, Math.hypot(ex, ey) / 120) * 6) / (Math.hypot(ex, ey) || 1);
          p.style.transform = `translate(${(ex * k).toFixed(1)}px, ${(ey * k).toFixed(1)}px)`;
        });
      }
      if (hand.current) {
        const { dx, dy, d } = rel(hand.current);
        const near = d < 160;
        if (near !== clap) setClapping((clap = near));
        // lean towards the cursor a little
        hand.current.style.transform = near ? `rotate(${Math.max(-25, Math.min(25, Math.atan2(dy, dx) * 8)).toFixed(1)}deg)` : "";
      }
      if (visible && (performance.now() < wakeUntil || !settled())) raf = requestAnimationFrame(tick);
      else running = false;
    };
    const wake = () => {
      wakeUntil = performance.now() + 1500;
      if (visible && !running) {
        running = true;
        raf = requestAnimationFrame(tick);
      }
    };
    const invalidate = () => (dirty = true);

    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      if (visible) wake();
    });
    if (root.current) io.observe(root.current);
    window.addEventListener("scroll", invalidate, { passive: true });
    window.addEventListener("resize", invalidate);
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerdown", move);
    return () => {
      cancelAnimationFrame(raf);
      clearTimeout(release);
      io.disconnect();
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerdown", move);
      window.removeEventListener("scroll", invalidate);
      window.removeEventListener("resize", invalidate);
    };
  }, []);

  const burstStars = () => {
    const now = Date.now();
    const fresh = Array.from({ length: 8 }, (_, i) => {
      const a = (i / 8) * Math.PI * 2 + Math.random() * 0.4;
      const r = 50 + Math.random() * 30;
      return { id: now + i, dx: Math.cos(a) * r, dy: Math.sin(a) * r };
    });
    setStars((s) => [...s, ...fresh]);
    setTimeout(() => setStars((s) => s.filter((x) => !fresh.includes(x))), 900);
  };

  return (
    <div
      ref={root}
      className={
        "pointer-events-none absolute inset-0 hidden xl:block"
      }
      aria-hidden
    >
      {/* 1. Idea bulb: click to switch on */}
      <div className="absolute left-[15%] top-[150px]">
        <button
          onClick={() => setBulb((b) => !b)}
          className="toy group pointer-events-auto relative grid size-16 place-items-center"
          tabIndex={-1}
          title="Click me"
        >
          <span className={`absolute inset-0 rounded-full transition-all duration-500 ${bulb ? "bg-gold/25 blur-xl" : ""}`} />
          <svg viewBox="0 0 24 24" className="relative size-10 origin-top group-hover:animate-sway" fill="none" strokeWidth="1.5" strokeLinecap="round">
            <path d="M9 18h6M10 21h4" stroke="var(--color-muted)" />
            <path
              d="M12 3a6 6 0 0 0-3.5 10.9c.6.4 1 1.1 1 1.8V16h5v-.3c0-.7.4-1.4 1-1.8A6 6 0 0 0 12 3z"
              stroke={bulb ? "var(--color-gold)" : "var(--color-muted)"}
              fill={bulb ? "rgba(251,191,36,.35)" : "transparent"}
              className="transition-all duration-300"
            />
          </svg>
          <span className={`absolute -right-10 -top-2 rounded-full bg-gold px-2 py-0.5 font-title text-[11px] font-bold text-ink transition-all duration-300 ${bulb ? "scale-100 opacity-100" : "scale-50 opacity-0"}`}>
            idea!
          </span>
        </button>
      </div>

      {/* 2. Magnetic glass cube: follows the cursor, jiggles on click */}
      <div className="absolute left-[6%] top-[330px]">
        <div ref={cube}>
          <button
            key={jelly}
            onClick={() => setJelly((j) => j + 1)}
            tabIndex={-1}
            className={`toy pointer-events-auto block size-16 rounded-2xl border border-accent/50 bg-accent/10 backdrop-blur transition-colors hover:bg-accent/25 ${jelly ? "animate-[jelly_.6s_ease]" : ""}`}
          />
        </div>
      </div>

      {/* 3. Eyes that follow the cursor and widen when it gets close */}
      <div className="absolute left-[10%] top-[520px]">
        <div ref={eyes} className={`flex gap-1.5 transition-transform duration-300 ${surprised ? "scale-125" : ""}`}>
          {[0, 1].map((i) => (
            <span key={i} className="toy-eye relative grid size-9 place-items-center rounded-full border border-line bg-cream">
              <span
                ref={(el) => {
                  pupils.current[i] = el;
                }}
                className={`block rounded-full bg-ink transition-[width,height] duration-300 ${surprised ? "size-3" : "size-4"}`}
              />
            </span>
          ))}
        </div>
      </div>

      {/* 4. Shy dot: runs away from the cursor */}
      <div className="absolute left-[16%] top-[700px]">
        <div ref={dot}>
          <div className="size-5 animate-jump rounded-full bg-accent shadow-[0_0_30px_var(--color-accent)]" />
        </div>
      </div>

      {/* 5. Star: spins up on hover, bursts on click */}
      <div className="absolute right-[9%] top-[280px]">
        <button onClick={burstStars} tabIndex={-1} className="toy group pointer-events-auto relative grid size-14 place-items-center">
          <Icon name="star" className="size-12 animate-spin-slow text-gold transition-transform duration-300 group-hover:scale-125 group-hover:[animation-duration:1s]" />
          {stars.map((s) => (
            <span
              key={s.id}
              className="absolute left-1/2 top-1/2 size-2 rounded-full bg-gold"
              style={{ animation: "star-fly .85s ease-out forwards", "--dx": `${s.dx}px`, "--dy": `${s.dy}px` } as React.CSSProperties}
            />
          ))}
        </button>
      </div>

      {/* 6. Charge ring: hover to fill it up */}
      <div className="absolute right-[6%] top-[470px]">
        <div className="toy group pointer-events-auto relative size-24">
          <svg viewBox="0 0 100 100" className="absolute inset-0 size-full animate-spin-slow group-hover:[animation-duration:3s]">
            <circle cx="50" cy="50" r="45" fill="none" stroke="var(--color-line)" strokeWidth="2" strokeDasharray="6 6" />
          </svg>
          <svg viewBox="0 0 100 100" className="absolute inset-0 size-full -rotate-90">
            <circle
              cx="50" cy="50" r="45" fill="none" stroke="var(--color-accent)" strokeWidth="3" strokeLinecap="round"
              strokeDasharray="283" className="transition-[stroke-dashoffset] duration-[1400ms] ease-out [stroke-dashoffset:283] group-hover:[stroke-dashoffset:0]"
            />
          </svg>
          <span className="absolute inset-0 grid place-items-center font-title text-sm font-extrabold text-muted transition-all delay-0 duration-300 group-hover:scale-110 group-hover:text-white group-hover:delay-[1200ms]">
            AI
          </span>
        </div>
      </div>

      {/* 7. Hand: claps when the cursor comes near */}
      <div className="absolute right-[22%] top-[630px]">
        <div ref={hand} className="toy pointer-events-auto relative grid size-20 place-items-center transition-transform duration-200">
          <Icon name="hand" className={`absolute size-9 -scale-x-100 text-accent ${clapping ? "animate-[clap-l_.32s_ease-in-out_infinite]" : "origin-bottom animate-shake"}`} />
          <Icon name="hand" className={`absolute size-9 text-accent transition-opacity ${clapping ? "animate-[clap-r_.32s_ease-in-out_infinite] opacity-100" : "opacity-0"}`} />
          {/* impact lines on each clap */}
          {clapping &&
            [-40, 0, 40].map((a) => (
              <span
                key={a}
                className="absolute left-1/2 top-1 h-2.5 w-0.5 origin-bottom rounded bg-gold"
                style={{ transform: `translateX(-50%) rotate(${a}deg) translateY(-10px)`, animation: "clap-flash .32s ease-in-out infinite" }}
              />
            ))}
          <span className={`absolute -top-7 whitespace-nowrap rounded-full bg-accent px-2.5 py-0.5 font-title text-[11px] font-bold text-white transition-all duration-300 ${clapping ? "translate-y-0 opacity-100" : "translate-y-2 opacity-0"}`}>
            clap clap!
          </span>
        </div>
      </div>
    </div>
  );
}
