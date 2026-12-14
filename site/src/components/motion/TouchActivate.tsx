"use client";

import { useEffect, useRef } from "react";

/**
 * Touch screens have no hover, so hover-only animations never play there.
 * On devices without hover, this adds `is-active` to every `selector` match inside
 * the enclosing <section> while it sits in the middle band of the screen.
 * Style it with `.x.is-active` or Tailwind's `group-[.is-active]:` variant.
 */
export default function TouchActivate({ selector }: { selector: string }) {
  const ref = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    if (window.matchMedia("(hover: hover)").matches) return;
    const scope = ref.current?.closest("section") ?? document;
    const els = scope.querySelectorAll(selector);
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.target.classList.toggle("is-active", e.isIntersecting)),
      { rootMargin: "-35% 0px -35% 0px" },
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [selector]);

  return <span ref={ref} hidden />;
}
