import { useId } from "react";

/*
 * Animated architecture preview: the project's pipeline as connected nodes.
 * Cards and phones: 3 per row, snaking (left→right, then right→left).
 * Large (case-study hero) from sm up: one row.
 * Every edge flows source → destination; a pulse travels the whole pipeline and lights
 * each node as it arrives.
 */

const STEP = 0.9; // seconds per node
const CH = 7.4; // monospace char width at 12px
const NH = 34;
const GAP = 44;
const ROW = 86;

function Pipeline({ nodes, per, className }: { nodes: string[]; per: number; className: string }) {
  const uid = useId().replace(/:/g, "");
  const rows = Math.ceil(nodes.length / per);
  const w = nodes.map((n) => n.length * CH + 28);

  // row widths → centred x positions; odd rows run right→left
  const rowW = Array.from({ length: rows }, (_, r) => {
    const ws = w.slice(r * per, r * per + per);
    return ws.reduce((a, b) => a + b, 0) + GAP * (ws.length - 1);
  });
  const VW = Math.max(...rowW) + 60;
  const VH = rows * ROW + 40;
  const pos = nodes.map((_, i) => {
    const r = Math.floor(i / per), k = i % per;
    const ws = w.slice(r * per, r * per + per);
    let x = (VW - rowW[r]) / 2;
    const order = r % 2 ? [...ws.keys()].reverse() : [...ws.keys()];
    for (const j of order) {
      if (j === k) break;
      x += ws[j] + GAP;
    }
    return { x, y: 20 + r * ROW + (ROW - NH) / 2 - 6, w: w[i], r };
  });

  // edge i → i+1
  const edges = nodes.slice(0, -1).map((_, i) => {
    const a = pos[i], b = pos[i + 1];
    const cyA = a.y + NH / 2, cyB = b.y + NH / 2;
    if (a.r === b.r) {
      const ltr = b.x > a.x;
      return ltr ? `M${a.x + a.w} ${cyA} H${b.x - 3}` : `M${a.x} ${cyA} H${b.x + b.w + 3}`;
    }
    const x1 = a.x + a.w / 2, x2 = b.x + b.w / 2, mid = (a.y + NH + b.y) / 2;
    return `M${x1} ${a.y + NH} V${mid} H${x2} V${b.y - 3}`;
  });

  // one continuous path through every node centre, for the travelling pulse
  const centres = pos.map((p) => [p.x + p.w / 2, p.y + NH / 2] as const);
  const route = centres.map(([x, y], i) => {
    if (!i) return `M${x} ${y}`;
    const [px, py] = centres[i - 1];
    return py === y ? `L${x} ${y}` : `L${px} ${(py + y) / 2} L${x} ${(py + y) / 2} L${x} ${y}`;
  }).join(" ");
  // fraction of route length at each node, so the pulse reaches node i at time i * STEP
  const seg = centres.slice(1).map(([x, y], i) => Math.abs(x - centres[i][0]) + Math.abs(y - centres[i][1]));
  const totalLen = seg.reduce((a, b) => a + b, 0) || 1;
  const at = [0];
  seg.forEach((s) => at.push(at[at.length - 1] + s / totalLen));
  const n = nodes.length;
  const dur = (n + 1) * STEP;
  const keyTimes = [...at.map((_, i) => i / (n + 1)), 1].map((v) => +v.toFixed(4)).join(";");
  const keyPoints = [...at, 1].map((v) => +v.toFixed(4)).join(";");
  // node i is reached at time i / (n + 1): snap on, then fade over ~12% of the loop
  const glow = (i: number) => {
    const a = i / (n + 1);
    return [0, Math.max(0, a - 0.005), a, Math.min(1, a + 0.12), 1].map((v) => +v.toFixed(4)).join(";");
  };

  return (
    <svg viewBox={`0 0 ${VW} ${VH}`} className={className} preserveAspectRatio="xMidYMid meet">
        <defs>
          <marker id={`ah-${uid}`} viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto">
            <path d="M0 1 L9 5 L0 9 z" fill="#60A5FA" />
          </marker>
        </defs>

        {edges.map((d, i) => (
          <path key={i} d={d} fill="none" stroke="#60A5FA" strokeOpacity=".7" strokeWidth="1.4" strokeDasharray="6 6" markerEnd={`url(#ah-${uid})`} className="pa-dash" />
        ))}

        {pos.map((p, i) => (
          <g key={nodes[i]}>
            <rect x={p.x} y={p.y} width={p.w} height={NH} rx="8" fill="#171F2E" stroke="#273449" strokeWidth="1.2" />
            {/* lights up as the pulse arrives: SMIL, so it shares the dot's clock and can't drift */}
            <rect x={p.x} y={p.y} width={p.w} height={NH} rx="8" fill="#3B82F6" fillOpacity="0" stroke="#3B82F6" strokeOpacity="0" strokeWidth="1.5">
              <animate attributeName="fill-opacity" dur={`${dur}s`} repeatCount="indefinite" values="0;0;.28;0;0" keyTimes={glow(i)} />
              <animate attributeName="stroke-opacity" dur={`${dur}s`} repeatCount="indefinite" values="0;0;1;0;0" keyTimes={glow(i)} />
            </rect>
            <text x={p.x + p.w / 2} y={p.y + NH / 2 + 4} textAnchor="middle" fontSize="12" fill="#E2E8F0" style={{ fontFamily: "ui-monospace, SFMono-Regular, Menlo, monospace" }}>
              {nodes[i]}
            </text>
          </g>
        ))}

        <circle r="4.5" fill="#FBBF24" style={{ filter: "drop-shadow(0 0 6px #FBBF24)" }}>
          <animateMotion dur={`${dur}s`} repeatCount="indefinite" path={route} keyPoints={keyPoints} keyTimes={keyTimes} calcMode="linear" />
        </circle>
    </svg>
  );
}

export default function ArchPreview({ nodes, large = false }: { nodes: string[]; large?: boolean }) {
  return (
    <div
      className="relative flex size-full items-center justify-center overflow-hidden bg-smoke"
      style={{ backgroundImage: "radial-gradient(rgba(148,163,184,.12) 1px, transparent 1px)", backgroundSize: "18px 18px" }}
      aria-hidden
    >
      {large ? (
        <>
          {/* one row of six is too small to read on a phone, so phones get the snaking layout */}
          <Pipeline nodes={nodes} per={3} className="h-full w-full p-3 sm:hidden" />
          <Pipeline nodes={nodes} per={nodes.length} className="hidden h-auto w-full max-w-4xl px-4 sm:block" />
        </>
      ) : (
        <Pipeline nodes={nodes} per={3} className="h-full w-full p-3" />
      )}
    </div>
  );
}
