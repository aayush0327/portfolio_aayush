"use client";

import { useEffect, useState } from "react";
import Logo from "./ui/Logo";

const COUNT_MS = 1600; // matches .preload-count in globals.css

/**
 * Percentage preloader around the logo; exits with a split-curtain slide.
 * The count and bar run in CSS, so they move before JavaScript has loaded, and a CSS
 * fallback fades the whole overlay out even if JavaScript never runs.
 */
export default function Preloader() {
  const [done, setDone] = useState(false);
  const [gone, setGone] = useState(false);

  useEffect(() => {
    // Only play once per browser session
    let seen = false;
    try {
      seen = !!sessionStorage.getItem("preloader-seen");
    } catch {
      /* storage blocked: just play it */
    }
    if (seen) {
      const t = setTimeout(() => setGone(true), 0);
      return () => clearTimeout(t);
    }
    // let the CSS count reach 100%, counted from page start
    const t = setTimeout(() => {
      try {
        sessionStorage.setItem("preloader-seen", "1");
      } catch {}
      setDone(true);
    }, Math.max(250, COUNT_MS + 150 - performance.now()));
    return () => clearTimeout(t);
  }, []);

  useEffect(() => {
    if (!done) return;
    const t = setTimeout(() => setGone(true), 1100);
    return () => clearTimeout(t);
  }, [done]);

  if (gone) return null;

  return (
    <div className="preload-failsafe fixed inset-0 z-[100] pointer-events-auto" aria-hidden={done}>
      <div
        className="absolute inset-x-0 top-0 h-1/2 bg-smoke transition-transform duration-1000 ease-[cubic-bezier(.7,0,.3,1)]"
        style={{ transform: done ? "translateY(-100%)" : "none" }}
      />
      <div
        className="absolute inset-x-0 bottom-0 h-1/2 bg-smoke transition-transform duration-1000 ease-[cubic-bezier(.7,0,.3,1)]"
        style={{ transform: done ? "translateY(100%)" : "none" }}
      />
      <div className={`absolute inset-0 grid place-items-center transition-opacity duration-300 ${done ? "opacity-0" : ""}`}>
        <div className="text-center">
          <div className="relative mx-auto grid size-28 place-items-center">
            <span className="absolute inset-0 rounded-full border-2 border-line border-t-accent animate-spin" />
            <span className="absolute inset-3 rounded-full border border-line border-b-accent animate-spin-rev" />
            <Logo className="size-12" />
          </div>
          <div className="preload-count mt-6 font-title text-5xl font-extrabold tabular-nums text-white" />
          <div className="mx-auto mt-4 h-[2px] w-48 overflow-hidden rounded bg-line">
            <div className="preload-bar h-full bg-accent" />
          </div>
        </div>
      </div>
    </div>
  );
}
