"use client";

import { useEffect, useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";

gsap.registerPlugin(ScrollTrigger, SplitText);

type Props = {
  eyebrow: string;
  title: string;
  align?: "left" | "center";
  className?: string;
  children?: React.ReactNode;
};

/** Eyebrow + heading whose characters flip up into place when scrolled into view. */
export default function SectionTitle({ eyebrow, title, align = "left", className = "", children }: Props) {
  const ref = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let tween: gsap.core.Tween | undefined;
    const split = SplitText.create(el, {
      type: "lines,words,chars",
      linesClass: "split-line",
      autoSplit: true,
      onSplit(self) {
        tween?.scrollTrigger?.kill();
        tween = gsap.from(self.chars, {
          yPercent: 90,
          rotateX: -40,
          opacity: 0,
          stagger: 0.02,
          duration: 0.8,
          ease: "back.out(1.6)",
          scrollTrigger: { trigger: el, start: "top 88%" },
        });
        return tween;
      },
    });
    return () => {
      tween?.scrollTrigger?.kill();
      split.revert();
    };
  }, [title]);

  return (
    <div className={`${align === "center" ? "mx-auto text-center" : ""} max-w-2xl ${className}`}>
      <span className="eyebrow" data-reveal="fade-up">{eyebrow}</span>
      <h2
        ref={ref}
        className="mt-4 text-[34px] font-extrabold leading-[1.1] tracking-tight sm:text-5xl [perspective:600px]"
      >
        {title}
      </h2>
      {children && (
        <div className="mt-5 text-base leading-relaxed" data-reveal="fade-up" style={{ "--d": "150ms" } as React.CSSProperties}>
          {children}
        </div>
      )}
    </div>
  );
}
