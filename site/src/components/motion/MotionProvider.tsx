"use client";

import { useEffect } from "react";
import Lenis from "lenis";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

let lenisInstance: Lenis | null = null;

/** Smooth-scroll to an anchor or a pixel offset, used by nav links and back-to-top. */
export function scrollToTarget(target: string | number) {
  if (lenisInstance) lenisInstance.scrollTo(target, { offset: typeof target === "string" ? -80 : 0 });
  else if (typeof target === "number") window.scrollTo({ top: target, behavior: "smooth" });
  else document.querySelector(target)?.scrollIntoView({ behavior: "smooth" });
}

/**
 * Global motion layer:
 *  - Lenis smooth scrolling synced with GSAP ScrollTrigger
 *  - AOS-style reveals for any [data-reveal] element
 *  - mouse parallax for [data-parallax-wrap] > [data-depth]
 *  - scroll parallax ([data-speed]) and scroll zoom ([data-zoom])
 */
export default function MotionProvider() {
  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    // Smooth scroll
    if (!reduced) {
      lenisInstance = new Lenis({ lerp: 0.1, smoothWheel: true, anchors: { offset: -80 } });
      lenisInstance.on("scroll", ScrollTrigger.update);
      const tick = (time: number) => lenisInstance?.raf(time * 1000);
      gsap.ticker.add(tick);
      gsap.ticker.lagSmoothing(0);
    }

    // Reveal on scroll (re-scans when new nodes mount, e.g. project filter)
    const io = new IntersectionObserver(
      (entries) =>
        entries.forEach((e) => {
          if (e.isIntersecting) {
            e.target.classList.add("is-in");
            io.unobserve(e.target);
          }
        }),
      { threshold: 0.15, rootMargin: "0px 0px -40px 0px" },
    );
    const scan = () => document.querySelectorAll("[data-reveal]:not(.is-in)").forEach((el) => io.observe(el));
    scan();
    const mo = new MutationObserver(scan);
    mo.observe(document.body, { childList: true, subtree: true });

    // Mouse parallax
    const wraps = Array.from(document.querySelectorAll<HTMLElement>("[data-parallax-wrap]"));
    const cleanups: (() => void)[] = [];
    if (!reduced) {
      wraps.forEach((wrap) => {
        const layers = wrap.querySelectorAll<HTMLElement>("[data-depth]");
        const move = (e: MouseEvent) => {
          const r = wrap.getBoundingClientRect();
          const x = (e.clientX - r.left) / r.width - 0.5;
          const y = (e.clientY - r.top) / r.height - 0.5;
          layers.forEach((l) => {
            const d = Number(l.dataset.depth || 20);
            gsap.to(l, { x: x * d, y: y * d, duration: 0.6, ease: "power2.out" });
          });
        };
        const leave = () => gsap.to(layers, { x: 0, y: 0, duration: 0.8, ease: "power2.out" });
        wrap.addEventListener("mousemove", move);
        wrap.addEventListener("mouseleave", leave);
        cleanups.push(() => {
          wrap.removeEventListener("mousemove", move);
          wrap.removeEventListener("mouseleave", leave);
        });
      });
    }

    // Scroll parallax + zoom
    const ctx = gsap.context(() => {
      if (reduced) return;
      gsap.utils.toArray<HTMLElement>("[data-speed]").forEach((el) => {
        gsap.to(el, {
          yPercent: Number(el.dataset.speed) * -20,
          ease: "none",
          scrollTrigger: { trigger: el, start: "top bottom", end: "bottom top", scrub: true },
        });
      });
      gsap.utils.toArray<HTMLElement>("[data-zoom]").forEach((el) => {
        gsap.fromTo(
          el,
          { scale: 1.25 },
          { scale: 1, ease: "none", scrollTrigger: { trigger: el, start: "top bottom", end: "bottom top", scrub: true } },
        );
      });
    });

    return () => {
      io.disconnect();
      mo.disconnect();
      cleanups.forEach((c) => c());
      ctx.revert();
      lenisInstance?.destroy();
      lenisInstance = null;
    };
  }, []);

  return null;
}
