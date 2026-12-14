"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { nav, profile, projects, skills } from "@/data/site";
import { caseStudies } from "@/data/case-studies";
import Icon from "./ui/Icon";
import Logo from "./ui/Logo";
import { scrollToTarget } from "./motion/MotionProvider";

const toHref = (h: string) => (h.startsWith("#") ? "/" + h : h);

/** Section anchors scroll on the homepage and navigate home from other pages; routes navigate normally. */
function useGo() {
  const pathname = usePathname();
  const router = useRouter();
  return useCallback(
    (e: React.MouseEvent, href: string, after?: () => void) => {
      e.preventDefault();
      after?.();
      if (href.startsWith("#")) {
        if (pathname === "/") scrollToTarget(href);
        else router.push("/" + href);
      } else router.push(href);
    },
    [pathname, router],
  );
}

export default function Header() {
  const go = useGo();
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [active, setActive] = useState("#home");
  const [mobile, setMobile] = useState(false);
  const [side, setSide] = useState(false);
  const [search, setSearch] = useState(false);

  // Sticky header: solid after 80px, hides on scroll down, returns on scroll up
  useEffect(() => {
    let last = 0;
    const onScroll = () => {
      const y = window.scrollY;
      setScrolled(y > 80);
      setHidden(y > 400 && y > last);
      last = y;
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Active menu item follows the section in view
  useEffect(() => {
    const ids = ["home", "about", "experience", "featured", "projects", "skills", "contact"];
    const io = new IntersectionObserver(
      (es) => es.forEach((e) => e.isIntersecting && setActive(`#${e.target.id}`)),
      { rootMargin: "-45% 0px -50% 0px" },
    );
    ids.forEach((id) => {
      const el = document.getElementById(id);
      if (el) io.observe(el);
    });
    return () => io.disconnect();
  }, []);

  // Keyboard: "/" opens search, Esc closes overlays
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setSearch(false);
        setSide(false);
        setMobile(false);
      }
      if (e.key === "/" && !(e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement)) {
        e.preventDefault();
        setSearch(true);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const current = pathname.startsWith("/projects") ? "/projects" : active;
  const isActive = (href: string, children?: { href: string }[]) =>
    current === href || !!children?.some((c) => c.href === current);

  return (
    <>
      <header
        className={`fixed inset-x-0 top-0 z-50 transition-all duration-500 ${
          scrolled ? "border-b border-line bg-ink/80 py-3 backdrop-blur-xl" : "py-5"
        } ${hidden && !mobile ? "-translate-y-full" : ""}`}
      >
        <div className="container-x flex items-center justify-between gap-4">
          <Link href="/" onClick={(e) => pathname === "/" && go(e, "#home")} className="group flex items-center gap-2.5">
            <Logo className="size-10 shadow-[0_8px_24px_-8px_var(--color-accent)] transition-transform duration-500 group-hover:rotate-[-8deg] group-hover:scale-105" />
            <span className="font-title text-xl font-extrabold text-white">
              {profile.first}
              <span className="text-accent">.</span>
            </span>
          </Link>

          <nav className="hidden lg:block">
            <ul className="flex items-center gap-1">
              {nav.map((item) => (
                <li key={item.label} className="group relative">
                  <a
                    href={toHref(item.href)}
                    onClick={(e) => go(e, item.href)}
                    className={`flex items-center gap-1 px-4 py-2 font-title text-[15px] font-semibold transition-colors hover:text-accent ${
                      isActive(item.href, item.children) ? "text-accent" : "text-white"
                    }`}
                  >
                    {item.label}
                    {item.children && <Icon name="chevron" className="size-4 transition-transform group-hover:rotate-180" />}
                  </a>
                  {item.children && (
                    <ul className="invisible absolute left-0 top-full min-w-52 origin-top -translate-y-2 scale-y-90 rounded-2xl border border-line bg-panel p-2 opacity-0 shadow-2xl transition-all duration-300 group-hover:visible group-hover:translate-y-0 group-hover:scale-y-100 group-hover:opacity-100">
                      {item.children.map((c) => (
                        <li key={c.label}>
                          <a
                            href={toHref(c.href)}
                            onClick={(e) => go(e, c.href)}
                            className="flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm text-muted transition-all hover:bg-panel-2 hover:pl-6 hover:text-white"
                          >
                            <span className="size-1.5 rounded-full bg-accent" />
                            {c.label}
                          </a>
                        </li>
                      ))}
                    </ul>
                  )}
                </li>
              ))}
            </ul>
          </nav>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setSearch(true)}
              aria-label="Search"
              className="grid size-11 place-items-center rounded-full border border-line text-white transition-colors hover:border-accent hover:bg-accent"
            >
              <Icon name="search" />
            </button>
            <a href={profile.resume} target="_blank" className="btn btn-ghost hidden !px-5 !py-2.5 text-sm sm:inline-flex">
              <Icon name="download" className="size-4" /> Resume
            </a>
            <Link href="/#contact" onClick={(e) => go(e, "#contact")} className="btn hidden !px-5 !py-2.5 text-sm md:inline-flex">
              Let&apos;s Talk
            </Link>
            <button
              onClick={() => setSide(true)}
              aria-label="Open info panel"
              className="hidden size-11 place-items-center rounded-full bg-panel-2 text-white transition-colors hover:bg-accent lg:grid"
            >
              <Icon name="grid" />
            </button>
            <button
              onClick={() => setMobile(true)}
              aria-label="Open menu"
              className="grid size-11 place-items-center rounded-full bg-accent text-white lg:hidden"
            >
              <Icon name="menu" />
            </button>
          </div>
        </div>
      </header>

      <MobileMenu open={mobile} onClose={() => setMobile(false)} active={current} />
      <SidePanel open={side} onClose={() => setSide(false)} />
      <SearchPopup open={search} onClose={() => setSearch(false)} />
    </>
  );
}

function Overlay({ open, onClose }: { open: boolean; onClose: () => void }) {
  return (
    <div
      onClick={onClose}
      className={`fixed inset-0 z-[60] bg-black/70 backdrop-blur-sm transition-opacity duration-500 ${
        open ? "opacity-100" : "pointer-events-none opacity-0"
      }`}
    />
  );
}

/** Off-canvas mobile menu with accordion sub-menus. */
function MobileMenu({ open, onClose, active }: { open: boolean; onClose: () => void; active: string }) {
  const go = useGo();
  const [sub, setSub] = useState<string | null>(null);
  return (
    <>
      <Overlay open={open} onClose={onClose} />
      <aside
        data-lenis-prevent
        className={`fixed inset-y-0 left-0 z-[70] w-[min(320px,85vw)] overflow-y-auto border-r border-line bg-smoke p-6 transition-transform duration-500 ease-[cubic-bezier(.7,0,.3,1)] ${
          open ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="flex items-center justify-between">
          <span className="font-title text-xl font-extrabold text-white">
            {profile.first}
            <span className="text-accent">.</span>
          </span>
          <button onClick={onClose} aria-label="Close menu" className="grid size-10 place-items-center rounded-full bg-accent text-white transition-transform hover:rotate-90">
            <Icon name="close" />
          </button>
        </div>
        <ul className="mt-8 divide-y divide-line border-y border-line">
          {nav.map((item) => (
            <li key={item.label}>
              <div className="flex items-center justify-between">
                <a
                  href={toHref(item.href)}
                  onClick={(e) => go(e, item.href, onClose)}
                  className={`block flex-1 py-3.5 font-title font-semibold ${active === item.href ? "text-accent" : "text-white"}`}
                >
                  {item.label}
                </a>
                {item.children && (
                  <button
                    aria-label={`Toggle ${item.label}`}
                    onClick={() => setSub(sub === item.label ? null : item.label)}
                    className="grid size-8 place-items-center rounded-full bg-panel-2 text-white"
                  >
                    <Icon name={sub === item.label ? "close" : "plus"} className="size-4" />
                  </button>
                )}
              </div>
              {item.children && (
                <div className={`grid transition-[grid-template-rows] duration-400 ${sub === item.label ? "grid-rows-[1fr]" : "grid-rows-[0fr]"}`}>
                  <ul className="overflow-hidden pl-4">
                    {item.children.map((c) => (
                      <li key={c.label}>
                        <a href={toHref(c.href)} onClick={(e) => go(e, c.href, onClose)} className="block py-2.5 text-sm text-muted hover:text-accent">
                          {c.label}
                        </a>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </li>
          ))}
        </ul>
        <a href={profile.resume} target="_blank" className="btn mt-8 w-full">
          <Icon name="download" className="size-4" /> Download Resume
        </a>
      </aside>
    </>
  );
}

/** Right-hand info panel (desktop), like the reference's side menu. */
function SidePanel({ open, onClose }: { open: boolean; onClose: () => void }) {
  const go = useGo();
  return (
    <>
      <Overlay open={open} onClose={onClose} />
      <aside
        data-lenis-prevent
        className={`fixed inset-y-0 right-0 z-[70] w-[min(420px,90vw)] overflow-y-auto border-l border-line bg-smoke p-10 transition-transform duration-600 ease-[cubic-bezier(.7,0,.3,1)] ${
          open ? "translate-x-0" : "translate-x-full"
        }`}
      >
        <button onClick={onClose} aria-label="Close panel" className="absolute right-6 top-6 grid size-11 place-items-center rounded-full bg-accent text-white transition-transform hover:rotate-90">
          <Icon name="close" />
        </button>
        <span className="font-title text-2xl font-extrabold text-white">
          {profile.name}
          <span className="text-accent">.</span>
        </span>
        <p className="mt-4 text-sm leading-relaxed">{profile.summary}</p>

        <h4 className="mt-10 text-lg font-bold">Recent work</h4>
        <ul className="mt-4 space-y-4">
          {projects.slice(0, 3).map((p) => (
            <li key={p.slug} className="group flex gap-4">
              <span
                className="grid size-16 shrink-0 place-items-center rounded-xl font-title text-lg font-extrabold text-white transition-transform group-hover:scale-95"
                style={{ background: `linear-gradient(135deg, hsl(${p.hue} 65% 45%), hsl(${p.hue + 30} 40% 14%))` }}
              >
                {p.title.slice(0, 2)}
              </span>
              <div>
                <Link
                  href="/#projects"
                  onClick={(e) => go(e, "#projects", onClose)}
                  className="font-title font-bold text-white transition-colors group-hover:text-accent"
                >
                  {p.title}
                </Link>
                <p className="text-xs">{p.tagline}</p>
              </div>
            </li>
          ))}
        </ul>

        <h4 className="mt-10 text-lg font-bold">Get in touch</h4>
        <ul className="mt-4 space-y-3 text-sm">
          <li className="flex items-center gap-3"><Icon name="mail" className="size-4 text-accent" /><a className="link-line" href={`mailto:${profile.email}`}>{profile.email}</a></li>
          <li className="flex items-center gap-3"><Icon name="phone" className="size-4 text-accent" /><a className="link-line" href={`tel:${profile.phone.replace(/\s/g, "")}`}>{profile.phone}</a></li>
          <li className="flex items-center gap-3"><Icon name="pin" className="size-4 text-accent" />{profile.location}</li>
        </ul>
        <a href={profile.linkedin} target="_blank" rel="noreferrer" className="btn mt-8">
          <Icon name="linkedin" className="size-4" /> LinkedIn
        </a>
      </aside>
    </>
  );
}

/** Full-screen search over projects and skills. */
function SearchPopup({ open, onClose }: { open: boolean; onClose: () => void }) {
  const go = useGo();
  const [q, setQ] = useState("");
  const results = useMemo(() => {
    const s = q.trim().toLowerCase();
    if (!s) return [];
    const cs = caseStudies
      .filter((x) => [x.title, x.subtitle, x.summary, ...x.tags].join(" ").toLowerCase().includes(s))
      .map((x) => ({ label: `${x.title} case study`, sub: x.subtitle, href: `/projects/${x.slug}` }));
    const p = projects
      .filter((x) => [x.title, x.tagline, x.summary, ...x.stack].join(" ").toLowerCase().includes(s))
      .map((x) => ({ label: x.title, sub: x.tagline, href: "#projects" }));
    const k = skills.flatMap((g) =>
      g.items.filter((i) => i.toLowerCase().includes(s)).map((i) => ({ label: i, sub: g.group, href: "#skills" })),
    );
    return [...cs, ...p, ...k].slice(0, 8);
  }, [q]);

  return (
    <div
      onClick={onClose}
      className={`fixed inset-0 z-[80] grid place-items-start bg-ink/95 px-4 pt-[18vh] backdrop-blur transition-all duration-500 ${
        open ? "opacity-100" : "pointer-events-none opacity-0"
      }`}
    >
      <div onClick={(e) => e.stopPropagation()} className={`mx-auto w-full max-w-2xl transition-transform duration-500 ${open ? "translate-y-0" : "-translate-y-10"}`}>
        <label className="flex items-center gap-3 border-b-2 border-accent pb-3">
          <Icon name="search" className="size-6 text-accent" />
          <input
            key={String(open)}
            autoFocus={open}
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search projects, skills… (try “RAG” or “SAP”)"
            className="w-full bg-transparent font-title text-xl text-white outline-none placeholder:text-muted/60 sm:text-2xl"
          />
        </label>
        <ul className="mt-4 space-y-1">
          {results.map((r, i) => (
            <li key={r.label + i}>
              <a
                href={toHref(r.href)}
                onClick={(e) => go(e, r.href, onClose)}
                className="flex items-center justify-between rounded-xl px-4 py-3 transition-colors hover:bg-panel"
              >
                <span className="font-title font-semibold text-white">{r.label}</span>
                <span className="text-xs">{r.sub}</span>
              </a>
            </li>
          ))}
          {q && !results.length && <li className="px-4 py-3 text-sm">No matches.</li>}
        </ul>
        <p className="mt-6 text-xs text-muted/70">Press Esc to close · “/” to open</p>
      </div>
      <button onClick={onClose} aria-label="Close search" className="fixed right-6 top-6 grid size-12 place-items-center rounded-full bg-accent text-white transition-transform hover:rotate-90">
        <Icon name="close" />
      </button>
    </div>
  );
}
