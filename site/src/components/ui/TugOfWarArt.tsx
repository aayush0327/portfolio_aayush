"use client";

import { useEffect, useRef, useState } from "react";
import { ArtFrame, Caption, DIM, HI, LINE } from "./ProjectArt";

/*
 * Interactive tug of war. The rope is a Verlet chain pinned at every player's hands;
 * the side the cursor is on pulls harder. When the flag crosses a mark the other
 * team falls forward, then everyone gets up and it starts again.
 */

const GROUND = 168;
const MARK = 30; // flag offset that wins
const N = 40; // rope points
const LEFT = [88, 116, 144]; // feet x, outer → inner
const RIGHT = [312, 284, 256];
const PINS_L = [0, 4, 8];
const PINS_R = [N - 1, N - 5, N - 9];
const FLAG = Math.floor(N / 2);

type P = { x: number; y: number };
type Pose = { hip: P; sh: P; head: P; hand: P; feet: [P, P] };

/** Keep a point (minus a radius) above the ground, so fallen players lie on it. */
const floor = (q: P, r = 0): P => ({ x: q.x, y: Math.min(q.y, GROUND - r) });

/** Stick figure facing the centre. dir = +1 left team, -1 right team; theta < 0 leans back. */
function pose(fx: number, dir: 1 | -1, theta: number, lift: number, step: number): Pose {
  const s = Math.sin(theta), c = Math.cos(theta);
  // rotate a local point (forward = +x) about the hip, then mirror for the right team
  const rot = (o: P, lx: number, ly: number): P => ({ x: o.x + dir * (lx * c - ly * s), y: o.y + lx * s + ly * c });
  const base = { x: fx, y: GROUND - lift };
  const hip = rot(base, 0, -26);
  const sh = rot(hip, 0, -20);
  return {
    hip,
    sh,
    head: floor(rot(hip, 0, -29), 7),
    hand: floor(rot(sh, 15, 8)),
    feet: [
      { x: fx - dir * (4 + step), y: GROUND - lift },
      { x: fx + dir * (12 - step), y: GROUND - lift },
    ],
  };
}

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const clamp = (v: number, a = -1, b = 1) => Math.max(a, Math.min(b, v));
const ease = (t: number) => (t < 0.5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2);

type Sim = {
  x: number; v: number; noise: number; bias: number | null;
  phase: "play" | "won"; winner: -1 | 1; t: number; time: number;
  rope: { p: P[]; o: P[] };
  poses: { L: Pose[]; R: Pose[] };
};

function initialPoses(x: number, thL: number, thR: number, liftL = 0, liftR = 0, stepL = 0, stepR = 0) {
  return {
    L: LEFT.map((fx) => pose(fx + x, 1, thL, liftL, stepL)),
    R: RIGHT.map((fx) => pose(fx + x, -1, thR, liftR, stepR)),
  };
}

// slack middle span: 1% longer than the gap between the two inner players' hands at rest
const REST = initialPoses(0, -0.42, -0.42);
const INNER = Math.hypot(REST.R[2].hand.x - REST.L[2].hand.x, REST.R[2].hand.y - REST.L[2].hand.y) * 1.01;

function makeSim(): Sim {
  const poses = initialPoses(0, -0.42, -0.42);
  const a = poses.L[0].hand, b = poses.R[0].hand;
  const p = Array.from({ length: N }, (_, i) => ({ x: lerp(a.x, b.x, i / (N - 1)), y: lerp(a.y, b.y, i / (N - 1)) }));
  return { x: 0, v: 0, noise: 0, bias: null, phase: "play", winner: 1, t: 0, time: 0, rope: { p, o: p.map((q) => ({ ...q })) }, poses };
}

function stepSim(s: Sim) {
  s.time += 1 / 60;
  s.noise = s.noise * 0.95 + (Math.random() - 0.5) * 0.35;
  let thL = -0.42, thR = -0.42, liftL = 0, liftR = 0, stepL = 0, stepR = 0;

  if (s.phase === "play") {
    const f = s.bias === null ? -0.004 * s.x : Math.sign(s.bias) * Math.max(0.35, Math.abs(s.bias)) * 0.035;
    s.v = (s.v + f + s.noise * 0.012) * 0.92;
    s.x += s.v;
    const k = clamp(s.v / 0.4);
    thL = -0.42 + 0.3 * k; // moving left (k < 0) → left team leans further back
    thR = -0.42 - 0.3 * k;
    const drag = Math.sin(s.time * 14) * Math.abs(k) * 4; // losing feet scrabble
    if (k > 0) stepL = drag; else stepR = drag;
    if (Math.abs(s.x) > MARK) {
      s.phase = "won";
      s.winner = s.x > 0 ? 1 : -1;
      s.t = 0;
    }
  } else {
    s.t += 1 / 60;
    const down = ease(clamp(s.t / 0.5, 0, 1));
    const up = ease(clamp((s.t - 2.2) / 0.7, 0, 1));
    const fall = down * (1 - up);
    if (s.t < 0.5) s.x += s.winner * 0.25 * (1 - down);
    if (s.t > 2.2) s.x = lerp(s.x, 0, 0.08);
    const hop = s.t < 1.4 ? Math.abs(Math.sin(s.t * 9)) * 7 * (1 - s.t / 1.4) : 0;
    const loserTheta = lerp(-0.42, 1.2, fall);
    const winTheta = lerp(-0.42, -0.65, fall);
    if (s.winner === 1) { thR = winTheta; liftR = hop; thL = loserTheta; }
    else { thL = winTheta; liftL = hop; thR = loserTheta; }
    if (s.t > 3) { s.phase = "play"; s.v = 0; s.x = 0; }
  }

  s.poses = initialPoses(s.x, thL, thR, liftL, liftR, stepL, stepR);

  // Verlet rope: integrate, then satisfy segment lengths with hands pinned
  const { p, o } = s.rope;
  for (let i = 0; i < N; i++) {
    const vx = (p[i].x - o[i].x) * 0.98, vy = (p[i].y - o[i].y) * 0.98;
    o[i].x = p[i].x; o[i].y = p[i].y;
    p[i].x += vx; p[i].y += vy + 0.12;
  }
  const pins: [number, P][] = [
    ...PINS_L.map((idx, k) => [idx, s.poses.L[k].hand] as [number, P]),
    ...PINS_R.map((idx, k) => [idx, s.poses.R[k].hand] as [number, P]),
  ];
  const spanLen = (i: number) => {
    // rest length of segment i→i+1: taut between a player's hands, slack in the middle
    const inner = i >= PINS_L[2] && i < PINS_R[2];
    const a = inner ? s.poses.L[2].hand : i < PINS_L[2] ? s.poses.L[0].hand : s.poses.R[2].hand;
    const b = inner ? s.poses.R[2].hand : i < PINS_L[2] ? s.poses.L[2].hand : s.poses.R[0].hand;
    const gap = inner ? PINS_R[2] - PINS_L[2] : 8;
    return (inner ? INNER : Math.hypot(b.x - a.x, b.y - a.y)) / gap;
  };
  for (let it = 0; it < 30; it++) {
    for (let i = 0; i < N - 1; i++) {
      const a = p[i], b = p[i + 1];
      const dx = b.x - a.x, dy = b.y - a.y;
      const d = Math.hypot(dx, dy) || 1e-6;
      const diff = ((d - spanLen(i)) / d) * 0.5;
      a.x += dx * diff; a.y += dy * diff;
      b.x -= dx * diff; b.y -= dy * diff;
    }
    for (const [idx, h] of pins) { p[idx].x = h.x; p[idx].y = h.y; }
  }
  // the rope can't sink through the ground
  for (const q of p) if (q.y > GROUND) q.y = GROUND;
}

function Figure({ q }: { q: Pose }) {
  const d = `M${q.feet[0].x} ${q.feet[0].y} L${q.hip.x} ${q.hip.y} L${q.feet[1].x} ${q.feet[1].y} M${q.hip.x} ${q.hip.y} L${q.sh.x} ${q.sh.y} L${q.hand.x} ${q.hand.y}`;
  return (
    <g stroke={LINE} strokeWidth="1.6" fill="none" strokeLinecap="round" strokeLinejoin="round">
      <path d={d} />
      <circle cx={q.head.x} cy={q.head.y} r="7" fill="#0B111C" />
    </g>
  );
}

export default function TugOfWarArt() {
  const sim = useRef<Sim>(null as unknown as Sim);
  if (!sim.current) sim.current = makeSim();
  const box = useRef<HTMLDivElement>(null);
  const [, tick] = useState(0);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let raf = 0, visible = false;
    const loop = () => {
      stepSim(sim.current);
      tick((n) => n + 1);
      raf = requestAnimationFrame(loop);
    };
    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      cancelAnimationFrame(raf);
      if (visible) raf = requestAnimationFrame(loop);
    });
    if (box.current) io.observe(box.current);
    return () => { io.disconnect(); cancelAnimationFrame(raf); };
  }, []);

  const s = sim.current;
  const onMove = (e: React.PointerEvent) => {
    const r = e.currentTarget.getBoundingClientRect();
    s.bias = ((e.clientX - r.left) / r.width - 0.5) * 2;
  };
  const rope = s.rope.p.map((q, i) => `${i ? "L" : "M"}${q.x.toFixed(1)} ${q.y.toFixed(1)}`).join(" ");
  const flag = s.rope.p[FLAG];
  const caption =
    s.phase === "won"
      ? `${s.winner === 1 ? "right" : "left"} team wins!`
      : s.bias === null ? "move your cursor to pick a side" : `pulling ${s.bias > 0 ? "right →" : "← left"}`;

  return (
    <div ref={box} className="size-full" onPointerMove={onMove} onPointerDown={onMove} onPointerLeave={() => (s.bias = null)}>
      <ArtFrame>
        <line x1="200" x2="200" y1="60" y2={GROUND + 8} stroke={DIM} strokeDasharray="4 4" />
        {[-MARK, MARK].map((m) => (
          <line key={m} x1={200 + m} x2={200 + m} y1={GROUND - 10} y2={GROUND + 6} stroke={HI} strokeOpacity=".6" strokeWidth="1.5" />
        ))}
        <line x1="40" x2="360" y1={GROUND} y2={GROUND} stroke={DIM} />
        <path d={rope} fill="none" stroke="rgba(226,232,240,.8)" strokeWidth="2" strokeLinecap="round" />
        <path d={`M${flag.x} ${flag.y} L${flag.x} ${flag.y + 14} L${flag.x + 11} ${flag.y + 7} Z`} fill={HI} />
        {s.poses.L.map((q, i) => <Figure key={`l${i}`} q={q} />)}
        {s.poses.R.map((q, i) => <Figure key={`r${i}`} q={q} />)}
        <Caption y={214}>{caption}</Caption>
      </ArtFrame>
    </div>
  );
}
