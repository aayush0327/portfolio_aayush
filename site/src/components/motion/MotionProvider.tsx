"use client";

import { useEffect } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

/** Smooth-scroll to an anchor (80px below the fixed header) or a pixel offset; used by nav links and back-to-top. */
export function scrollToTarget(target: string | number) {
  const el = typeof target === "string" ? document.querySelector(target) : null;
  const top = typeof target === "number" ? target : el ? el.getBoundingClientRect().top + window.scrollY - 80 : null;
  if (top !== null) window.scrollTo({ top, behavior: "smooth" });
}

/**
 * Global motion layer:
 *  - native scrolling (a JS smooth-scroll library made wheel scrolling feel laggy)
 *  - AOS-style reveals for any [data-reveal] element
 *  - mouse parallax for [data-parallax-wrap] > [data-depth]
 *  - scroll parallax ([data-speed]) and scroll zoom ([data-zoom])
 *  - pausing looping CSS/SVG animations in anything off-screen
 */

// Containers whose looping animations should stop while off-screen
const ANIM_SCOPES = ".project-art, .marquee, figure, .skill-wall, [data-anim-scope]";
export default function MotionProvider() {
  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    // Reveal on scroll (re-scans when new nodes mount, e.g. project filter)
    const io = new IntersectionObserver(
      (entries) =>
        entries.forEach((e) => {
          if (e.isIntersecting) {
            e.target.classList.add("is-in");
            io.unobserve(e.target);
          }
        }),
      { threshold: 0.1, rootMargin: "0px 0px -20px 0px" },
    );
    // Off-screen containers get .anim-off (CSS pauses their animations) and their SVG timelines paused
    const pause = new IntersectionObserver(
      (entries) =>
        entries.forEach((e) => {
          const off = !e.isIntersecting;
          e.target.classList.toggle("anim-off", off);
          const svgs = e.target instanceof SVGSVGElement ? [e.target] : Array.from(e.target.querySelectorAll("svg"));
          svgs.forEach((s) => (off ? s.pauseAnimations() : s.unpauseAnimations()));
        }),
      { rootMargin: "150px 0px" },
    );

    const scan = () => {
      document.querySelectorAll("[data-reveal]:not(.is-in)").forEach((el) => io.observe(el));
      document.querySelectorAll(ANIM_SCOPES).forEach((el) => pause.observe(el));
    };
    scan();
    // re-scan when new nodes mount, at most once per frame
    let pending = 0;
    const mo = new MutationObserver(() => {
      if (!pending) pending = requestAnimationFrame(() => ((pending = 0), scan()));
    });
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
      pause.disconnect();
      mo.disconnect();
      cancelAnimationFrame(pending);
      cleanups.forEach((c) => c());
      ctx.revert();
    };
  }, []);

  return null;
}
