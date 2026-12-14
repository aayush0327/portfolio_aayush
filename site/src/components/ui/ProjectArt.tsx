import type { Project } from "@/data/site";

/*
 * Animated line-art cover per project (no image files). Each scene sketches what the
 * project actually does; one accent highlight moves through it. Animations are CSS
 * (see "Project art" in globals.css), so prefers-reduced-motion stills them.
 */

export const LINE = "rgba(148,163,184,.55)";
export const DIM = "rgba(148,163,184,.25)";
export const HI = "var(--color-accent-soft)";
export const mono = { fontFamily: "ui-monospace, SFMono-Regular, Menlo, monospace" };

export type V = React.CSSProperties & Record<`--${string}`, string | number>;
/** Props for an element that lights up when its turn comes in a cycle of n. */
export const cyc = (i: number, n: number, step = 0.5) => ({
  className: "pa-cycle",
  style: { "--i": i, "--n": n, "--step": `${step}s` } as V,
});
/** SMIL motion along a path; children of the moving shape. */
const Travel = ({ d, dur = 3, delay = 0 }: { d: string; dur?: number; delay?: number }) => (
  <animateMotion dur={`${dur}s`} begin={`${-delay}s`} repeatCount="indefinite" path={d} />
);

export function Caption({ children, x = 200, y = 228 }: { children: React.ReactNode; x?: number; y?: number }) {
  return (
    <text x={x} y={y} textAnchor="middle" fill="rgba(148,163,184,.75)" fontSize="10" style={mono}>
      {children}
    </text>
  );
}

function Doc({ x, y, w = 70, h = 90, lines = 6 }: { x: number; y: number; w?: number; h?: number; lines?: number }) {
  return (
    <g>
      <rect x={x} y={y} width={w} height={h} rx="3" fill="#0B111C" stroke={LINE} strokeWidth="1.5" />
      {Array.from({ length: lines }).map((_, i) => (
        <line key={i} x1={x + 10} x2={x + w - (i % 3 === 2 ? 26 : 10)} y1={y + 16 + i * ((h - 26) / lines)} y2={y + 16 + i * ((h - 26) / lines)} stroke={LINE} />
      ))}
    </g>
  );
}

const Arrow = ({ x1, x2, y }: { x1: number; x2: number; y: number }) => (
  <g stroke={LINE} strokeWidth="1.5" fill="none">
    <line x1={x1} x2={x2} y1={y} y2={y} />
    <path d={`M${x2 - 6} ${y - 5} L${x2} ${y} L${x2 - 6} ${y + 5}`} />
  </g>
);

/** BodhaIQ: a large tool index, a few tools retrieved, turned into a step plan. */
function Bodhaiq() {
  const picks = [7, 15, 20, 26];
  return (
    <>
      {Array.from({ length: 30 }).map((_, k) => {
        const c = k % 6, r = Math.floor(k / 6);
        const p = picks.indexOf(k);
        return (
          <rect key={k} x={52 + c * 20} y={52 + r * 20} width="13" height="13" rx="2" stroke={p >= 0 ? LINE : DIM} fill={p >= 0 ? HI : "none"} fillOpacity={0}
            {...(p >= 0 ? cyc(p, 4, 0.6) : {})} />
        );
      })}
      <path d="M175 100 C 205 100, 205 120, 235 120" fill="none" stroke={HI} strokeWidth="1.5" strokeDasharray="4 4" className="pa-dash" />
      {[0, 1, 2, 3].map((i) => (
        <g key={i}>
          <rect x="245" y={72 + i * 24} width="16" height="16" rx="3" fill="#0B111C" stroke={LINE} />
          <text x="253" y={84 + i * 24} textAnchor="middle" fontSize="9" fill="rgba(148,163,184,.8)" style={mono}>{i + 1}</text>
          <rect x="268" y={72 + i * 24} width="80" height="16" rx="3" fill={HI} fillOpacity={0} stroke={LINE} {...cyc(i, 4, 0.6)} />
        </g>
      ))}
      <Caption>1000s of tools → top-k → plan</Caption>
    </>
  );
}

/** SAP Copilot: a question is routed either to a workflow or to text-to-SQL. */
function SapCopilot() {
  const up = "M150 125 L180 125 L200 105 L200 70 L250 70";
  const down = "M150 125 L180 125 L200 145 L200 170 L250 170";
  return (
    <>
      <rect x="62" y="100" width="88" height="50" rx="10" fill="#0B111C" stroke={LINE} strokeWidth="1.5" />
      <path d="M80 150 L76 162 L92 150" fill="#0B111C" stroke={LINE} strokeWidth="1.5" strokeLinejoin="round" />
      {[114, 126, 138].map((y, i) => <line key={y} x1="74" x2={i === 2 ? 112 : 138} y1={y} y2={y} stroke={LINE} />)}
      <path d={up} fill="none" stroke={DIM} strokeWidth="1.5" />
      <path d={down} fill="none" stroke={DIM} strokeWidth="1.5" />
      <rect x="171" y="116" width="18" height="18" transform="rotate(45 180 125)" fill="#0B111C" stroke={HI} strokeWidth="1.5" />
      {/* workflow */}
      {[0, 1, 2].map((i) => (
        <g key={i}>
          {i > 0 && <line x1={252 + (i - 1) * 36 + 8} x2={252 + i * 36 - 8} y1="70" y2="70" stroke={LINE} />}
          <circle cx={258 + i * 36} cy="70" r="8" fill={HI} fillOpacity={0} stroke={LINE} strokeWidth="1.5" {...cyc(i, 6, 0.5)} />
        </g>
      ))}
      {/* result table */}
      {Array.from({ length: 12 }).map((_, k) => (
        <rect key={k} x={252 + (k % 4) * 26} y={152 + Math.floor(k / 4) * 13} width="26" height="13" fill={HI} fillOpacity={0} stroke={LINE}
          {...(k === 6 ? cyc(4, 6, 0.5) : {})} />
      ))}
      <circle r="3.5" fill={HI}><Travel d={up} /></circle>
      <circle r="3.5" fill={HI}><Travel d={down} delay={1.5} /></circle>
      <Caption>workflow ↑ · text-to-SQL ↓</Caption>
    </>
  );
}

/** MyBotGenie: crawled pages become chunks; a query pulls its nearest neighbours. */
function MyBotGenie() {
  const pts: [number, number][] = [[262, 70], [300, 62], [338, 84], [250, 118], [322, 120], [354, 150], [270, 168], [300, 182], [342, 186], [236, 150], [362, 112], [284, 92]];
  const near = [11, 4, 6];
  const q: [number, number] = [292, 134];
  return (
    <>
      <Doc x={46} y={62} w={56} h={74} lines={5} />
      <Doc x={56} y={72} w={56} h={74} lines={5} />
      <Doc x={66} y={82} w={56} h={74} lines={5} />
      <Arrow x1={134} x2={160} y={119} />
      {[0, 1, 2, 3, 4].map((i) => (
        <rect key={i} x="172" y={88 + i * 13} width="34" height="8" rx="2" fill={HI} fillOpacity={0} stroke={LINE} {...cyc(i, 5, 0.45)} />
      ))}
      {pts.map(([x, y], k) => <circle key={k} cx={x} cy={y} r="3.5" fill={near.includes(k) ? HI : "rgba(148,163,184,.5)"} />)}
      {near.map((k) => (
        <line key={k} x1={q[0]} y1={q[1]} x2={pts[k][0]} y2={pts[k][1]} stroke={HI} strokeWidth="1.2" strokeDasharray="3 3" className="pa-dash" />
      ))}
      <circle cx={q[0]} cy={q[1]} r="6" fill={HI} />
      <circle cx={q[0]} cy={q[1]} r="6" fill="none" stroke={HI} className="pa-ripple" />
      <Caption>crawl → chunk → hybrid search → rerank</Caption>
    </>
  );
}

/** DPR Appraisal: LLM inference anatomy — prefill, token-by-token decode, KV cache filling. */
function Dpr() {
  return (
    <g style={mono}>
      <text x="100" y="62" fontSize="10" fill="rgba(148,163,184,.8)">prefill</text>
      <text x="232" y="62" fontSize="10" fill="rgba(148,163,184,.8)">decode</text>
      <rect x="100" y="70" width="122" height="18" rx="2" fill={HI} className="pa-blink" />
      {Array.from({ length: 12 }).map((_, i) => (
        <rect key={i} x={232 + i * 10} y={70 + (i % 3) * 4} width="6" height={18 - (i % 3) * 4} rx="1" fill="rgba(226,232,240,.85)" className="pa-appear" style={{ "--i": i } as V} />
      ))}
      <text x="100" y="134" fontSize="10" fill="rgba(148,163,184,.8)">kv cache</text>
      {Array.from({ length: 22 }).map((_, i) => (
        <rect key={i} x={100 + i * 11} y="142" width="8" height="12" rx="1" fill={i < 10 ? HI : DIM} className={i < 10 ? undefined : "pa-appear"} style={{ "--i": i - 10 } as V} />
      ))}
      <Caption>TTFT · throughput · KV-cache · GPU memory</Caption>
    </g>
  );
}

/** Policy: a changed clause ripples through the dependency graph. */
function Policy() {
  const nodes: [number, number][] = [];
  for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) nodes.push([240 + c * 40, 75 + r * 40]);
  const order = [4, 1, 3, 5, 7, 0, 2, 6, 8];
  return (
    <>
      <Doc x={70} y={62} w={74} h={96} lines={6} />
      <rect x="76" y="94" width="62" height="12" fill="none" stroke={HI} strokeWidth="1.5" />
      <path d="M144 100 C 180 100, 190 115, 228 115" fill="none" stroke={HI} strokeWidth="1.5" strokeDasharray="4 4" className="pa-dash" />
      {[0, 1, 3, 4, 6, 7].map((k) => <line key={`h${k}`} x1={nodes[k][0]} y1={nodes[k][1]} x2={nodes[k + 1][0]} y2={nodes[k + 1][1]} stroke={LINE} />)}
      {[0, 1, 2, 3, 4, 5].map((k) => <line key={`v${k}`} x1={nodes[k][0]} y1={nodes[k][1]} x2={nodes[k + 3][0]} y2={nodes[k + 3][1]} stroke={LINE} />)}
      {nodes.map(([x, y], k) => (
        <circle key={k} cx={x} cy={y} r="6" fill={k === 4 ? HI : "#0B111C"} stroke={k === 4 ? HI : "rgba(226,232,240,.8)"} strokeWidth="1.5"
          {...(k === 4 ? {} : cyc(order.indexOf(k), 9, 0.35))} />
      ))}
      <circle cx={nodes[4][0]} cy={nodes[4][1]} r="6" fill="none" stroke={HI} className="pa-ripple" />
      <Caption>clause change → impacted clauses</Caption>
    </>
  );
}

/** AP Invoice: the invoice is scanned and its fields fill one by one. */
function ApInvoice() {
  return (
    <>
      <Doc x={82} y={50} w={78} h={110} lines={7} />
      <rect x="82" y="50" width="78" height="2" fill={HI} className="pa-scan" />
      <Arrow x1={180} x2={214} y={105} />
      {[0, 1, 2, 3].map((i) => (
        <g key={i}>
          <rect x="230" y={68 + i * 22} width="26" height="12" fill="rgba(148,163,184,.18)" />
          <rect x="262" y={66 + i * 22} width="62" height="16" rx="2" fill={HI} fillOpacity={0} stroke={LINE} strokeWidth="1.5" {...cyc(i, 4, 0.6)} />
        </g>
      ))}
      <Caption>PO · GRN · invoice → 3-way match → SAP</Caption>
    </>
  );
}

/** Logistics ERP: a shipment moves depot → yard → customer. */
function Logistics() {
  const route = "M96 150 L150 150 L180 96 L250 96 L280 150 L318 150";
  return (
    <>
      <path d={route} fill="none" stroke={LINE} strokeWidth="1.5" strokeDasharray="4 5" />
      <rect x="70" y="134" width="26" height="32" rx="2" fill="#0B111C" stroke={LINE} strokeWidth="1.5" />
      <path d="M70 140 L83 130 L96 140" fill="none" stroke={LINE} strokeWidth="1.5" />
      {/* container yard */}
      {Array.from({ length: 8 }).map((_, k) => (
        <rect key={k} x={190 + (k % 4) * 15} y={58 + Math.floor(k / 4) * 13} width="12" height="10" rx="1" fill={HI} fillOpacity={0} stroke={LINE}
          {...cyc(k, 8, 0.4)} />
      ))}
      <rect x="318" y="134" width="26" height="32" rx="2" fill="#0B111C" stroke={LINE} strokeWidth="1.5" />
      <rect x="326" y="150" width="10" height="16" fill="none" stroke={LINE} />
      <rect x="-7" y="-5" width="14" height="10" rx="2" fill={HI}><Travel d={route} dur={4} /></rect>
      <Caption>order → transport → yard → gate → billing</Caption>
    </>
  );
}

const scenes: Record<string, () => React.ReactElement> = {
  bodhaiq: Bodhaiq,
  "sap-copilot": SapCopilot,
  mybotgenie: MyBotGenie,
  "dpr-appraisal": Dpr,
  "policy-impact": Policy,
  "ap-invoice": ApInvoice,
  "logistics-erp": Logistics,
};

/** Dotted backdrop, corner brackets and a 400×250 canvas for a line-art scene. */
export function ArtFrame({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return (
    <div className={`project-art relative size-full ${className}`}>
      <svg viewBox="0 0 400 250" className="absolute inset-0 size-full" preserveAspectRatio="xMidYMid meet" aria-hidden>
        {children}
      </svg>
      <span className="absolute left-3 top-3 size-3 border-l border-t border-accent" aria-hidden />
      <span className="absolute bottom-3 right-3 size-3 border-b border-r border-accent" aria-hidden />
    </div>
  );
}

export default function ProjectArt({ p, className = "" }: { p: Project; className?: string }) {
  const Scene = scenes[p.slug] ?? Bodhaiq;
  return (
    <ArtFrame className={className}>
      <Scene />
    </ArtFrame>
  );
}
