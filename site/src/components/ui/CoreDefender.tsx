"use client";

import { useEffect, useRef, useState } from "react";

/*
 * Core Defender — hero mini game. Bugs (red) and skill tokens (blue) fly at the AP core.
 * Steer the shield with the mouse/finger: block bugs, let skills through. 3 lives,
 * difficulty ramps. Before the first click the shield is AI-driven (attract mode).
 */

const BUGS = ["bug", "500", "timeout", "OOM", "hallucination", "deadlock", "null", "race"];
const TOKENS = ["LLM", "RAG", "MCP", "vLLM", "Agents", "OCR", "SAP", "Qdrant"];
const ARC = 0.62; // half-width of the shield, radians
const BEST_KEY = "core-defender-best";

const C = { accent: "#3b82f6", soft: "#60a5fa", error: "#f87171", success: "#34d399", line: "#273449", muted: "#94a3b8", gold: "#fbbf24" };

type Ent = { a: number; r: number; v: number; bug: boolean; label: string; crossed: boolean };
type Spark = { x: number; y: number; vx: number; vy: number; life: number; c: string };
type Float = { x: number; y: number; text: string; life: number; c: string };

const angDiff = (a: number, b: number) => Math.atan2(Math.sin(a - b), Math.cos(a - b));
const readBest = () => {
  try {
    return Number(localStorage.getItem(BEST_KEY)) || 0;
  } catch {
    return 0;
  }
};

export default function CoreDefender() {
  const wrap = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const [phase, setPhase] = useState<"attract" | "play" | "over">("attract");
  const [result, setResult] = useState({ score: 0, best: 0 });
  const phaseRef = useRef(phase);
  useEffect(() => {
    phaseRef.current = phase;
  }, [phase]);
  const start = useRef<() => void>(() => {});

  useEffect(() => {
    const cv = canvas.current!, box = wrap.current!;
    const ctx = cv.getContext("2d")!;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const font = getComputedStyle(document.body).fontFamily;
    let W = 0, H = 0, S = 1; // S = scale relative to a 520px tall stage
    let raf = 0, visible = false, last = 0;

    // game state
    let ents: Ent[] = [], sparks: Spark[] = [], floats: Float[] = [];
    let shield = -Math.PI / 2, target = shield;
    let score = 0, lives = 3, combo = 0, t = 0, spawnIn = 0, hurt = 0, glow = 0, rot = 0;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      W = box.clientWidth;
      H = box.clientHeight;
      S = H / 520;
      cv.width = W * dpr;
      cv.height = H * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    const ro = new ResizeObserver(resize);
    ro.observe(box);
    resize();

    const R = () => ({ core: 62 * S, shield: 112 * S, spawn: Math.hypot(W, H) / 2 + 30 });

    const reset = () => {
      ents = []; sparks = []; floats = [];
      score = 0; lives = 3; combo = 0; t = 0; spawnIn = 0.6; hurt = 0;
    };
    start.current = () => {
      reset();
      phaseRef.current = "play";
      setPhase("play");
    };

    const burst = (x: number, y: number, c: string, n = 14) => {
      for (let i = 0; i < n; i++) {
        const a = Math.random() * Math.PI * 2, s = (60 + Math.random() * 160) * S;
        sparks.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, life: 1, c });
      }
    };
    const say = (x: number, y: number, text: string, c: string) => floats.push({ x, y, text, life: 1, c });

    const spawn = () => {
      const bug = Math.random() < 0.62;
      const list = bug ? BUGS : TOKENS;
      const speed = (70 + Math.min(t, 90) * 1.6 + Math.random() * 30) * S;
      ents.push({ a: Math.random() * Math.PI * 2, r: R().spawn, v: speed, bug, label: list[(Math.random() * list.length) | 0], crossed: false });
    };

    const update = (dt: number) => {
      const play = phaseRef.current === "play";
      t += dt;
      rot += dt * 0.15;
      hurt = Math.max(0, hurt - dt * 2);
      glow = Math.max(0, glow - dt * 2);

      // attract mode: the shield chases the nearest bug
      if (!play) {
        const threat = ents.filter((e) => e.bug && !e.crossed).sort((a, b) => a.r - b.r)[0];
        if (threat) target = threat.a;
      }
      shield += angDiff(target, shield) * Math.min(1, dt * (play ? 18 : 6));

      spawnIn -= dt;
      if (spawnIn <= 0) {
        spawn();
        spawnIn = Math.max(0.38, 1.3 - t * 0.012) * (0.7 + Math.random() * 0.6);
      }

      const { core, shield: rs } = R();
      const cx = W / 2, cy = H / 2;
      for (const e of ents) {
        const prev = e.r;
        e.r -= e.v * dt;
        const x = cx + Math.cos(e.a) * e.r, y = cy + Math.sin(e.a) * e.r;
        // crossing the shield ring this frame?
        if (!e.crossed && prev > rs && e.r <= rs) {
          e.crossed = true;
          if (Math.abs(angDiff(e.a, shield)) < ARC) {
            e.r = -1; // removed
            if (e.bug) {
              combo++;
              const pts = 10 + Math.min(combo, 10) * 2;
              if (play) score += pts;
              burst(x, y, C.error);
              say(x, y - 14 * S, play ? `+${pts}` : "blocked", C.soft);
            } else {
              combo = 0;
              burst(x, y, C.muted, 8);
              say(x, y - 14 * S, "let skills in!", C.muted);
            }
          }
        }
        if (e.r > 0 && e.r <= core) {
          e.r = -1;
          if (e.bug) {
            combo = 0;
            hurt = 1;
            burst(x, y, C.error, 22);
            if (play) {
              lives--;
              say(cx, cy - core - 18 * S, "-1 life", C.error);
              if (lives <= 0) {
                const best = Math.max(readBest(), score);
                try {
                  localStorage.setItem(BEST_KEY, String(best));
                } catch {}
                setResult({ score, best });
                phaseRef.current = "over";
                setPhase("over");
              }
            }
          } else {
            glow = 1;
            if (play) score += 5;
            burst(x, y, C.soft, 10);
            say(cx, cy - core - 18 * S, play ? `+5 ${e.label}` : e.label, C.success);
          }
        }
      }
      ents = ents.filter((e) => e.r > 0);
      for (const s of sparks) {
        s.x += s.vx * dt; s.y += s.vy * dt; s.vx *= 0.94; s.vy *= 0.94; s.life -= dt * 1.6;
      }
      sparks = sparks.filter((s) => s.life > 0);
      for (const f of floats) { f.y -= 30 * S * dt; f.life -= dt * 1.1; }
      floats = floats.filter((f) => f.life > 0);
    };

    const pill = (x: number, y: number, text: string, bug: boolean) => {
      ctx.font = `700 ${Math.round(12 * S + 1)}px ${font}`;
      const w = ctx.measureText(text).width + 20 * S, h = 26 * S;
      ctx.beginPath();
      ctx.roundRect(x - w / 2, y - h / 2, w, h, h / 2);
      ctx.fillStyle = bug ? "rgba(248,113,113,.14)" : "rgba(59,130,246,.18)";
      ctx.fill();
      ctx.strokeStyle = bug ? C.error : C.soft;
      ctx.lineWidth = 1.2;
      ctx.stroke();
      ctx.fillStyle = "#fff";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(text, x, y + 0.5);
    };

    const draw = () => {
      const { core, shield: rs } = R();
      const shake = hurt * 6 * S;
      const cx = W / 2 + (Math.random() - 0.5) * shake, cy = H / 2 + (Math.random() - 0.5) * shake;
      ctx.clearRect(0, 0, W, H);

      // orbit rings
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(rot);
      ctx.setLineDash([3, 7]);
      ctx.strokeStyle = C.line;
      ctx.lineWidth = 1;
      for (const r of [rs + 70 * S, rs + 150 * S]) {
        ctx.beginPath();
        ctx.arc(0, 0, r, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.restore();
      ctx.setLineDash([]);

      // shield track + shield
      ctx.strokeStyle = "rgba(59,130,246,.18)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(cx, cy, rs, 0, Math.PI * 2);
      ctx.stroke();
      // glow = a wide translucent arc under the shield (canvas shadowBlur is too slow per frame)
      ctx.lineCap = "round";
      ctx.strokeStyle = "rgba(59,130,246,.22)";
      ctx.lineWidth = 20 * S;
      ctx.beginPath();
      ctx.arc(cx, cy, rs, shield - ARC, shield + ARC);
      ctx.stroke();
      ctx.strokeStyle = C.soft;
      ctx.lineWidth = 7 * S;
      ctx.beginPath();
      ctx.arc(cx, cy, rs, shield - ARC, shield + ARC);
      ctx.stroke();

      // core
      const g = ctx.createRadialGradient(cx - core * 0.4, cy - core * 0.4, core * 0.1, cx, cy, core);
      g.addColorStop(0, hurt > 0 ? C.error : C.soft);
      g.addColorStop(1, hurt > 0 ? "#7f1d1d" : "#1e3a8a");
      // halo as a radial gradient instead of shadowBlur
      const halo = ctx.createRadialGradient(cx, cy, core * 0.8, cx, cy, core * (2.1 + glow * 0.6));
      halo.addColorStop(0, hurt > 0 ? "rgba(248,113,113,.45)" : "rgba(59,130,246,.4)");
      halo.addColorStop(1, "rgba(59,130,246,0)");
      ctx.fillStyle = halo;
      ctx.beginPath();
      ctx.arc(cx, cy, core * (2.1 + glow * 0.6), 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(cx, cy, core * (1 + glow * 0.06), 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#fff";
      ctx.font = `800 ${Math.round(40 * S)}px ${font}`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText("AP", cx, cy + 2 * S);

      // entities
      for (const e of ents) pill(cx + Math.cos(e.a) * e.r, cy + Math.sin(e.a) * e.r, e.label, e.bug);
      for (const s of sparks) {
        ctx.globalAlpha = Math.max(0, s.life);
        ctx.fillStyle = s.c;
        ctx.fillRect(s.x - 1.5, s.y - 1.5, 3, 3);
      }
      ctx.font = `700 ${Math.round(13 * S + 1)}px ${font}`;
      for (const f of floats) {
        ctx.globalAlpha = Math.max(0, f.life);
        ctx.fillStyle = f.c;
        ctx.fillText(f.text, f.x, f.y);
      }
      ctx.globalAlpha = 1;

      // HUD
      if (phaseRef.current === "play") {
        ctx.textAlign = "left";
        ctx.font = `700 ${Math.round(14 * S + 2)}px ${font}`;
        ctx.fillStyle = "#fff";
        ctx.fillText(`Score ${score}`, 16, 22);
        ctx.fillStyle = combo >= 3 ? C.gold : C.muted;
        ctx.fillText(`Combo ×${combo}`, 16, 44);
        for (let i = 0; i < 3; i++) {
          ctx.beginPath();
          ctx.arc(W - 22 - i * 20, 22, 6, 0, Math.PI * 2);
          ctx.fillStyle = i < lives ? C.error : C.line;
          ctx.fill();
        }
      }
    };

    const loop = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000 || 0);
      last = now;
      update(dt);
      draw();
      raf = requestAnimationFrame(loop);
    };

    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      cancelAnimationFrame(raf);
      if (visible) {
        last = performance.now();
        raf = requestAnimationFrame(loop);
      }
    });
    if (reduce) draw();
    else io.observe(box);

    const aim = (e: PointerEvent) => {
      const r = cv.getBoundingClientRect();
      target = Math.atan2(e.clientY - r.top - H / 2, e.clientX - r.left - W / 2);
    };
    cv.addEventListener("pointermove", aim);
    cv.addEventListener("pointerdown", aim);
    // keyboard: arrows rotate the shield
    const key = (e: KeyboardEvent) => {
      if (phaseRef.current !== "play") return;
      if (e.key === "ArrowLeft") { target -= 0.35; e.preventDefault(); }
      if (e.key === "ArrowRight") { target += 0.35; e.preventDefault(); }
    };
    box.addEventListener("keydown", key);

    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      ro.disconnect();
      cv.removeEventListener("pointermove", aim);
      cv.removeEventListener("pointerdown", aim);
      box.removeEventListener("keydown", key);
    };
  }, []);

  return (
    <div ref={wrap} tabIndex={0} className={`relative h-[380px] w-full outline-none sm:h-[520px] ${phase === "play" ? "touch-none" : ""}`} aria-label="Core Defender mini game">
      <canvas ref={canvas} className={`absolute inset-0 size-full ${phase === "play" ? "cursor-crosshair" : ""}`} />

      {phase !== "play" && (
        <div className="absolute inset-x-0 bottom-4 flex justify-center px-4">
          <div className="flex max-w-md flex-col items-center gap-3 rounded-2xl border border-line bg-ink/90 px-5 py-4 text-center">
            {phase === "over" ? (
              <p className="font-title text-sm font-bold text-white">
                Core down! Score {result.score} · <span className="text-gold">Best {result.best}</span>
              </p>
            ) : (
              <p className="text-sm">
                <span className="font-title font-bold text-white">Core Defender</span> · move the shield to block{" "}
                <span className="font-semibold text-error">bugs</span> and let <span className="font-semibold text-accent-soft">skills</span> through.
              </p>
            )}
            <button onClick={() => start.current()} className="btn py-2.5! text-sm">
              {phase === "over" ? "Play again" : "Play"}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
