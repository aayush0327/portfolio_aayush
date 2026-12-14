"use client";

import { useEffect, useState } from "react";
import Icon from "../ui/Icon";

type Item = { id: string; title: string };

/** Sticky table of contents with scroll-spy (desktop) and a collapsible bar (mobile). */
export default function Toc({ items }: { items: Item[] }) {
  const [active, setActive] = useState(items[0]?.id);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const io = new IntersectionObserver(
      (es) => es.forEach((e) => e.isIntersecting && setActive(e.target.id)),
      { rootMargin: "-20% 0px -70% 0px" },
    );
    items.forEach((i) => {
      const el = document.getElementById(i.id);
      if (el) io.observe(el);
    });
    return () => io.disconnect();
  }, [items]);

  const activeIndex = Math.max(0, items.findIndex((i) => i.id === active));
  const list = (onClick?: () => void) => (
    <ol className="space-y-0.5">
      {items.map((it, n) => (
        <li key={it.id}>
          <a
            href={`#${it.id}`}
            onClick={onClick}
            aria-current={active === it.id ? "true" : undefined}
            className={`flex gap-3 rounded-lg border-l-2 py-1.5 pl-3 text-sm transition-colors ${
              active === it.id ? "border-accent font-medium text-white" : "border-transparent text-muted hover:text-cream"
            }`}
          >
            <span className="w-5 shrink-0 font-mono text-xs leading-5 opacity-60">{String(n + 1).padStart(2, "0")}</span>
            {it.title}
          </a>
        </li>
      ))}
    </ol>
  );

  return (
    <>
      {/* Desktop */}
      <nav aria-label="Table of contents" className="sticky top-28 hidden lg:block">
        <p className="mb-3 font-title text-xs font-semibold uppercase tracking-wider text-muted">On this page</p>
        {list()}
        <div className="mt-5 h-1 overflow-hidden rounded-full bg-line">
          <div className="h-full bg-accent transition-[width] duration-300" style={{ width: `${((activeIndex + 1) / items.length) * 100}%` }} />
        </div>
      </nav>

      {/* Mobile */}
      <nav aria-label="Table of contents" className="sticky top-0 z-30 -mx-4 border-y border-line bg-ink/90 px-4 backdrop-blur-xl lg:hidden">
        <button
          onClick={() => setOpen((o) => !o)}
          aria-expanded={open}
          className="flex w-full items-center justify-between py-3 text-left text-sm"
        >
          <span>
            <span className="text-muted">On this page: </span>
            <span className="font-medium text-white">{items[activeIndex]?.title}</span>
          </span>
          <Icon name="chevron" className={`size-4 text-muted transition-transform ${open ? "rotate-180" : ""}`} />
        </button>
        {open && <div className="max-h-[60vh] overflow-y-auto pb-4" data-lenis-prevent>{list(() => setOpen(false))}</div>}
      </nav>
    </>
  );
}
