"use client";

import { useEffect, useState } from "react";
import { scrollToTarget } from "./motion/MotionProvider";
import Icon from "./ui/Icon";

const R = 22;
const C = 2 * Math.PI * R;

/** Back-to-top button whose ring fills as the page scrolls. */
export default function BackToTop() {
  const [p, setP] = useState(0);

  useEffect(() => {
    const onScroll = () => {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      setP(max > 0 ? window.scrollY / max : 0);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <button
      onClick={() => scrollToTarget(0)}
      aria-label="Back to top"
      className={`fixed bottom-6 right-6 z-40 grid size-14 place-items-center rounded-full bg-panel text-white shadow-xl transition-all duration-500 hover:text-accent ${
        p > 0.05 ? "translate-y-0 opacity-100" : "pointer-events-none translate-y-6 opacity-0"
      }`}
    >
      <svg viewBox="0 0 50 50" className="absolute inset-0 -rotate-90">
        <circle cx="25" cy="25" r={R} fill="none" stroke="var(--color-line)" strokeWidth="2" />
        <circle cx="25" cy="25" r={R} fill="none" stroke="var(--color-accent)" strokeWidth="2" strokeDasharray={C} strokeDashoffset={C * (1 - p)} />
      </svg>
      <Icon name="arrow" className="size-5 -rotate-90" />
    </button>
  );
}
