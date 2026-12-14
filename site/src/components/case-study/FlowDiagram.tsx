"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import type { Flow, FlowEdge, FlowNode } from "@/data/case-studies";
import Icon from "../ui/Icon";

// Grid geometry (px in SVG user space)
const CW = 190; // column pitch
const RH = 150; // row pitch
const NW = 152; // node width
const NH = 58; // node height
const PAD = 24; // canvas padding
const GP = 14; // group padding
const GL = 30; // group label band
const STEP_MS = 2400;
const END_HOLD_MS = 3200;

const C = {
  gold: "#FBBF24",
  blue: "#3B82F6",
  blueSoft: "#60A5FA",
  line: "#273449",
  panel: "#171F2E",
  smoke: "#101622",
  cream: "#E2E8F0",
  muted: "#94A3B8",
  dim: "#5B6B82",
};

type Rect = { x: number; y: number; w: number; h: number; cx: number; cy: number };
type State = "idle" | "done" | "active";

const rectOf = (n: FlowNode): Rect => {
  const x = PAD + GP + n.c * CW;
  const y = PAD + GL + n.r * RH;
  return { x, y, w: NW, h: NH, cx: x + NW / 2, cy: y + NH / 2 };
};

/** Polyline with rounded corners. */
function rounded(pts: [number, number][], r = 10) {
  let d = `M ${pts[0][0]} ${pts[0][1]}`;
  for (let i = 1; i < pts.length - 1; i++) {
    const [px, py] = pts[i - 1];
    const [x, y] = pts[i];
    const [nx, ny] = pts[i + 1];
    const d1 = Math.hypot(x - px, y - py);
    const d2 = Math.hypot(nx - x, ny - y);
    const rr = Math.min(r, d1 / 2, d2 / 2);
    const ax = x - ((x - px) / d1) * rr;
    const ay = y - ((y - py) / d1) * rr;
    const bx = x + ((nx - x) / d2) * rr;
    const by = y + ((ny - y) / d2) * rr;
    d += ` L ${ax} ${ay} Q ${x} ${y} ${bx} ${by}`;
  }
  const [lx, ly] = pts[pts.length - 1];
  return d + ` L ${lx} ${ly}`;
}

/** Straight when aligned, otherwise vertical–horizontal–vertical through the gap between rows. */
function edgePath(a: Rect, b: Rect, e: FlowEdge) {
  const o = e.offset ?? 0;
  if (Math.abs(a.cy - b.cy) < 1) {
    const right = b.cx > a.cx;
    return rounded([
      [right ? a.x + a.w : a.x, a.cy + o],
      [right ? b.x : b.x + b.w, b.cy + o],
    ]);
  }
  const down = b.cy > a.cy;
  const sy = down ? a.y + a.h : a.y;
  const ey = down ? b.y : b.y + b.h;
  if (Math.abs(a.cx - b.cx) < 1) return rounded([[a.cx + o, sy], [b.cx + o, ey]]);
  const my = (sy + ey) / 2;
  return rounded([
    [a.cx + o, sy],
    [a.cx + o, my],
    [b.cx + o, my],
    [b.cx + o, ey],
  ]);
}

export default function FlowDiagram({ flow, caption }: { flow: Flow; caption: string }) {
  const { nodes, groups, edges, steps } = flow;
  const total = steps.length;
  const [step, setStep] = useState(0); // === total means "overview" (everything lit)
  const [playing, setPlaying] = useState(true);
  const [inView, setInView] = useState(false);
  const [reduced, setReduced] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  const rects = useMemo(() => Object.fromEntries(nodes.map((n) => [n.id, rectOf(n)])), [nodes]);

  const groupRects = useMemo(
    () =>
      groups.map((g) => {
        const rs = g.nodes.map((id) => rects[id]).filter(Boolean);
        const x = Math.min(...rs.map((r) => r.x)) - GP;
        const y = Math.min(...rs.map((r) => r.y)) - GL;
        const x2 = Math.max(...rs.map((r) => r.x + r.w)) + GP;
        const y2 = Math.max(...rs.map((r) => r.y + r.h)) + GP;
        return { label: g.label, x, y, w: x2 - x, h: y2 - y };
      }),
    [groups, rects],
  );

  const width = Math.max(...groupRects.map((g) => g.x + g.w), ...Object.values(rects).map((r) => r.x + r.w)) + PAD;
  const height = Math.max(...groupRects.map((g) => g.y + g.h), ...Object.values(rects).map((r) => r.y + r.h)) + PAD;

  const stepNodes = useMemo(() => new Set(steps.map((s) => s.node)), [steps]);
  const firstStepOf = useMemo(() => {
    const m: Record<string, number> = {};
    steps.forEach((s, i) => (m[s.node] ??= i));
    return m;
  }, [steps]);

  // Which nodes/edges are lit at the current step
  const { nodeState, edgeState } = useMemo(() => {
    const ns: Record<string, State> = {};
    const es: State[] = edges.map(() => "idle");
    if (step >= total) {
      nodes.forEach((n) => (ns[n.id] = "done"));
      edges.forEach((_, i) => (es[i] = "done"));
      return { nodeState: ns, edgeState: es };
    }
    const visited = new Set(steps.slice(0, step).map((s) => s.node));
    const active = steps[step].node;
    const prev = step > 0 ? steps[step - 1].node : undefined;
    // Non-step nodes light up when a visited/active neighbour touches them
    const touched = new Set<string>();
    edges.forEach((e) => {
      if ((visited.has(e.from) || e.from === active) && !stepNodes.has(e.to)) touched.add(e.to);
    });
    nodes.forEach((n) => {
      ns[n.id] = n.id === active ? "active" : visited.has(n.id) || touched.has(n.id) ? "done" : "idle";
    });
    let incoming = edges.findIndex((e) => e.from === prev && e.to === active);
    if (incoming < 0) incoming = edges.findIndex((e) => e.to === active && visited.has(e.from));
    edges.forEach((e, i) => {
      if (i === incoming) es[i] = "active";
      else if (e.from === active && !stepNodes.has(e.to)) es[i] = "active";
      else if (ns[e.from] !== "idle" && ns[e.to] !== "idle" && e.to !== active) es[i] = "done";
    });
    return { nodeState: ns, edgeState: es };
  }, [step, total, steps, nodes, edges, stepNodes]);

  // Reduced motion: start on the full picture, no autoplay
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      const t = setTimeout(() => {
        setStep(total);
        setPlaying(false);
        setReduced(true);
      }, 0);
      return () => clearTimeout(t);
    }
  }, [total]);

  // Only animate while on screen
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setInView(e.isIntersecting), { threshold: 0.35 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (!playing || !inView) return;
    const t = setTimeout(() => setStep((s) => (s >= total ? 0 : s + 1)), step >= total ? END_HOLD_MS : STEP_MS);
    return () => clearTimeout(t);
  }, [playing, inView, step, total]);

  const go = (s: number) => {
    setPlaying(false);
    setStep(Math.max(0, Math.min(total, s)));
  };

  const current = step < total ? steps[step] : null;
  const currentNode = current ? nodes.find((n) => n.id === current.node) : null;

  return (
    <figure className="my-10" ref={ref}>
      <div className="overflow-hidden rounded-2xl border border-line bg-[#0B111C]">
        <div className="overflow-x-auto" data-lenis-prevent-wheel>
          <svg
            viewBox={`0 0 ${width} ${height}`}
            width="100%"
            style={{ minWidth: Math.min(width, 720) }}
            role="img"
            aria-label={caption}
            className="block select-none"
          >
            <defs>
              {(["idle", "done", "active"] as const).map((s) => (
                <marker key={s} id={`arrow-${s}`} viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
                  <path d="M0 1 L9 5 L0 9 z" fill={s === "active" ? C.gold : s === "done" ? C.blueSoft : C.line} />
                </marker>
              ))}
            </defs>

            {groupRects.map((g) => (
              <rect key={g.label} x={g.x} y={g.y} width={g.w} height={g.h} rx={10} fill="rgba(23,31,46,.35)" stroke={C.line} strokeDasharray="4 4" />
            ))}

            {edges.map((e, i) => {
              const a = rects[e.from];
              const b = rects[e.to];
              if (!a || !b) return null;
              const d = edgePath(a, b, e);
              const s = edgeState[i];
              const color = s === "active" ? C.gold : s === "done" ? C.blueSoft : C.line;
              return (
                <g key={`${e.from}-${e.to}-${i}`}>
                  <path
                    d={d}
                    fill="none"
                    stroke={color}
                    strokeOpacity={s === "done" ? 0.75 : 1}
                    strokeWidth={s === "active" ? 2 : 1.4}
                    // every edge flows source → destination; dash periods are 12 to loop seamlessly with flow-dash
                    strokeDasharray={e.dashed ? "2 4" : "6 6"}
                    markerEnd={`url(#arrow-${s})`}
                    style={{
                      transition: "stroke .4s, stroke-width .4s",
                      animation: `flow-dash ${s === "active" ? 0.8 : 1.6}s linear infinite`,
                    }}
                  />
                  {!reduced &&
                    (s === "active" ? (
                      <circle key={`dot-${step}`} r={4} fill={C.gold}>
                        <animateMotion dur="1.4s" repeatCount="indefinite" path={d} />
                      </circle>
                    ) : (
                      <circle r={2.5} fill={s === "idle" ? C.muted : color} opacity={s === "done" ? 0.9 : 0.45}>
                        <animateMotion dur="2.6s" begin={`${-((i * 0.45) % 2.6)}s`} repeatCount="indefinite" path={d} />
                      </circle>
                    ))}
                </g>
              );
            })}

            {/* Group labels sit above edges so lines never strike through them */}
            {groupRects.map((g) => (
              <g key={`label-${g.label}`}>
                <rect x={g.x + 6} y={g.y + 6} width={g.label.length * 7.3 + 12} height={19} rx={4} fill="#0F1624" />
                <text x={g.x + 12} y={g.y + 19} fill={C.muted} fontSize={12} fontFamily="ui-monospace, monospace">
                  {g.label}
                </text>
              </g>
            ))}

            {nodes.map((n) => {
              const r = rects[n.id];
              const s = nodeState[n.id];
              const isStep = stepNodes.has(n.id);
              const stroke = s === "active" ? C.gold : s === "done" ? C.blue : C.line;
              const fill = s === "active" ? "rgba(251,191,36,.10)" : s === "done" ? C.panel : C.smoke;
              const rx = n.shape === "pill" ? NH / 2 : n.shape === "store" ? 6 : 8;
              return (
                <g
                  key={n.id}
                  onClick={isStep ? () => go(firstStepOf[n.id]) : undefined}
                  style={{ cursor: isStep ? "pointer" : "default", transition: "opacity .4s", opacity: s === "idle" ? 0.55 : 1 }}
                >
                  <rect
                    x={r.x}
                    y={r.y}
                    width={r.w}
                    height={r.h}
                    rx={rx}
                    fill={fill}
                    stroke={stroke}
                    strokeWidth={s === "active" ? 2 : 1.2}
                    strokeDasharray={n.shape === "ghost" ? "4 4" : undefined}
                    style={{ transition: "fill .4s, stroke .4s" }}
                  />
                  {n.shape === "store" && <line x1={r.x} x2={r.x + r.w} y1={r.y + 9} y2={r.y + 9} stroke={stroke} strokeWidth={1} />}
                  {s === "active" && n.shape !== "pill" && <path d={`M ${r.x + r.w - 12} ${r.y} L ${r.x + r.w} ${r.y} L ${r.x + r.w} ${r.y + 12} Z`} fill={C.gold} />}
                  {isStep && (
                    <text x={r.x + (n.shape === "pill" ? 16 : 8)} y={r.y + 13} fill={s === "active" ? C.gold : C.dim} fontSize={10} fontFamily="ui-monospace, monospace">
                      {firstStepOf[n.id] + 1}
                    </text>
                  )}
                  <text
                    x={r.cx}
                    y={r.y + (n.sub ? 29 : 35)}
                    textAnchor="middle"
                    fill={s === "idle" ? C.muted : s === "active" ? "#fff" : C.cream}
                    fontSize={n.label.length > 15 ? 12 : 13}
                    fontWeight={700}
                    style={{ fontFamily: "var(--font-jakarta), sans-serif" }}
                  >
                    {n.label}
                  </text>
                  {n.sub && (
                    <text x={r.cx} y={r.y + 46} textAnchor="middle" fill={s === "active" ? C.gold : C.dim} fontSize={11} style={{ fontFamily: "var(--font-poppins), sans-serif" }}>
                      {n.sub}
                    </text>
                  )}
                </g>
              );
            })}
          </svg>
        </div>

        {/* Caption + controls */}
        <div className="flex flex-col gap-4 border-t border-line px-5 py-4 sm:flex-row sm:items-center">
          <div className="flex shrink-0 items-center gap-1.5">
            <button onClick={() => go(step - 1)} disabled={step === 0} aria-label="Previous step" className="grid size-9 place-items-center rounded-full border border-line text-cream transition-colors hover:border-accent disabled:opacity-40">
              <Icon name="arrow" className="size-4 rotate-180" />
            </button>
            <button
              onClick={() => {
                if (!playing && step >= total) setStep(0);
                setPlaying((p) => !p);
              }}
              aria-label={playing ? "Pause" : "Play"}
              className="grid size-9 place-items-center rounded-full bg-accent text-white transition-colors hover:bg-accent-soft"
            >
              {playing ? (
                <svg viewBox="0 0 24 24" className="size-4" fill="currentColor" aria-hidden><rect x="6" y="5" width="4" height="14" rx="1" /><rect x="14" y="5" width="4" height="14" rx="1" /></svg>
              ) : (
                <Icon name="play" className="size-4 translate-x-px" />
              )}
            </button>
            <button onClick={() => go(step + 1)} disabled={step >= total} aria-label="Next step" className="grid size-9 place-items-center rounded-full border border-line text-cream transition-colors hover:border-accent disabled:opacity-40">
              <Icon name="arrow" className="size-4" />
            </button>
            <span className="ml-2 w-14 font-mono text-xs text-muted">
              {step < total ? `${String(step + 1).padStart(2, "0")} / ${String(total).padStart(2, "0")}` : "All"}
            </span>
          </div>
          <p className="min-h-10 text-sm leading-relaxed text-muted" aria-live="polite">
            {currentNode ? (
              <>
                <span className="font-semibold text-white">{currentNode.label}: </span>
                {current!.text}
              </>
            ) : (
              <span>
                <span className="font-semibold text-white">Full picture. </span>
                Every component in this diagram. Press play to walk through it again.
              </span>
            )}
          </p>
        </div>
        <div className="h-0.5 bg-line">
          <div className="h-full bg-gold transition-[width] duration-500" style={{ width: `${(Math.min(step + 1, total) / total) * 100}%` }} />
        </div>
      </div>
      <figcaption className="mt-3 text-center text-xs text-muted">{caption}</figcaption>
      <ol className="sr-only">
        {steps.map((s, i) => (
          <li key={i}>
            {nodes.find((n) => n.id === s.node)?.label}: {s.text}
          </li>
        ))}
      </ol>
    </figure>
  );
}
