import type { SectionId } from "@/data/case-studies/types";

/*
 * Small animated badge beside each case-study section heading, in the same line-art
 * style as the project covers (classes from "Project art" in globals.css).
 */

const LINE = "rgba(148,163,184,.6)";
const DIM = "rgba(148,163,184,.25)";
const HI = "var(--color-accent-soft)";
type V = React.CSSProperties & Record<`--${string}`, string | number>;
const cyc = (i: number, n: number, step = 0.5) => ({ className: "pa-cycle", style: { "--i": i, "--n": n, "--step": `${step}s` } as V });

const scenes: Record<SectionId, () => React.ReactElement> = {
  // a page being scanned by a magnifier
  overview: () => (
    <>
      <rect x="34" y="10" width="34" height="44" rx="3" fill="#0B111C" stroke={LINE} strokeWidth="1.3" />
      {[0, 1, 2, 3, 4].map((i) => <line key={i} x1="40" x2={i % 2 ? 56 : 62} y1={19 + i * 7} y2={19 + i * 7} stroke={DIM} strokeWidth="1.5" />)}
      <g className="sa-peek">
        <circle cx="62" cy="30" r="9" fill="rgba(96,165,250,.12)" stroke={HI} strokeWidth="1.6" />
        <line x1="68.5" y1="36.5" x2="76" y2="44" stroke={HI} strokeWidth="2" strokeLinecap="round" />
      </g>
    </>
  ),
  // warning sign with a ripple
  problem: () => (
    <>
      <circle cx="56" cy="34" r="10" fill="none" stroke="var(--color-error)" className="pa-ripple" />
      <path d="M56 14 L76 50 H36 Z" fill="#0B111C" stroke="var(--color-error)" strokeWidth="1.6" strokeLinejoin="round" />
      <line x1="56" y1="26" x2="56" y2="38" stroke="var(--color-error)" strokeWidth="2.2" strokeLinecap="round" className="pa-blink-hard" />
      <circle cx="56" cy="44" r="1.5" fill="var(--color-error)" className="pa-blink-hard" />
    </>
  ),
  // three people, the middle one is me
  role: () => (
    <>
      {[30, 56, 82].map((x, i) => (
        <g key={x} stroke={i === 1 ? HI : LINE} strokeWidth="1.4" fill="#0B111C">
          <circle cx={x} cy={i === 1 ? 24 : 27} r={i === 1 ? 7 : 5.5} />
          <path d={i === 1 ? `M${x - 12} 50 Q${x} 30 ${x + 12} 50` : `M${x - 9} 50 Q${x} 34 ${x + 9} 50`} />
        </g>
      ))}
      <circle cx="56" cy="24" r="7" fill="none" stroke={HI} className="pa-ripple" />
    </>
  ),
  // three components with data flowing between them
  architecture: () => (
    <>
      <path d="M32 21 H47 M65 21 H80 M56 28 V40" fill="none" stroke={HI} strokeWidth="1.3" strokeDasharray="3 3" className="pa-dash" />
      {[[14, 14, 14], [47, 14, 14], [80, 14, 14], [47, 40, 12]].map(([x, y, h], i) => (
        <rect key={i} x={x} y={y} width="18" height={h} rx="3" fill={HI} fillOpacity={0} stroke={LINE} strokeWidth="1.3" {...cyc(i, 4, 0.6)} />
      ))}
      <circle r="2.5" fill="var(--color-gold)">
        <animateMotion dur="2.4s" repeatCount="indefinite" path="M32 21 H47 L65 21 H80" />
      </circle>
    </>
  ),
  // a fork: one branch is taken, the other stays dim
  decisions: () => (
    <>
      <path d="M18 32 H46" stroke={LINE} strokeWidth="1.4" />
      <path d="M46 32 C60 32 62 16 84 16" fill="none" stroke={HI} strokeWidth="1.5" strokeDasharray="3 3" className="pa-dash" />
      <path d="M46 32 C60 32 62 48 84 48" fill="none" stroke={DIM} strokeWidth="1.4" />
      <circle cx="46" cy="32" r="3.5" fill="#0B111C" stroke={LINE} strokeWidth="1.3" />
      <circle cx="88" cy="16" r="4" fill={HI} className="pa-blink" />
      <path d="M85 45 L91 51 M91 45 L85 51" stroke={DIM} strokeWidth="1.4" />
      <circle r="2.5" fill="var(--color-gold)">
        <animateMotion dur="2.2s" repeatCount="indefinite" path="M18 32 H46 C60 32 62 16 84 16" />
      </circle>
    </>
  ),
  // climbing a mountain to the flag
  challenges: () => {
    const climb = "M22 52 L40 34 L48 40 L62 20";
    return (
      <>
        <path d="M14 54 L40 26 L50 36 L62 18 L90 54 Z" fill="#0B111C" stroke={LINE} strokeWidth="1.3" strokeLinejoin="round" />
        <path d={climb} fill="none" stroke={HI} strokeWidth="1.2" strokeDasharray="2 3" className="pa-dash" />
        <line x1="62" y1="18" x2="62" y2="6" stroke={LINE} strokeWidth="1.3" />
        <path d="M62 6 L72 9 L62 12 Z" fill={HI} className="pa-blink" />
        <circle r="2.5" fill="var(--color-gold)">
          <animateMotion dur="2.6s" repeatCount="indefinite" path={climb} />
        </circle>
      </>
    );
  },
  // brackets with lines typing in
  implementation: () => (
    <>
      <path d="M30 18 L20 32 L30 46 M82 18 L92 32 L82 46" fill="none" stroke={HI} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
      {[[38, 30], [44, 20], [38, 24]].map(([x, w], i) => (
        <rect key={i} x={x} y={22 + i * 8} width={w} height="4" rx="2" fill={i === 1 ? HI : "rgba(148,163,184,.55)"} className="pa-appear" style={{ "--i": i * 3 } as V} />
      ))}
      <rect x="72" y="37" width="2.5" height="8" fill={HI} className="pa-blink-hard" />
    </>
  ),
  // a checklist ticking itself off
  results: () => (
    <>
      {[0, 1, 2].map((i) => (
        <g key={i}>
          <rect x="32" y={13 + i * 14} width="10" height="10" rx="2" fill="#0B111C" stroke={LINE} strokeWidth="1.2" />
          <path d={`M34.5 ${18 + i * 14} L36.5 ${20.5 + i * 14} L40 ${15.5 + i * 14}`} fill="none" stroke="var(--color-success)" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className="pa-appear" style={{ "--i": i * 4 } as V} />
          <rect x="48" y={16 + i * 14} width={i === 1 ? 22 : 30} height="4" rx="2" fill={DIM} />
        </g>
      ))}
    </>
  ),
  // a bulb that glows
  learned: () => (
    <>
      {[-50, -25, 0, 25, 50].map((a) => (
        <line key={a} x1="56" y1="8" x2="56" y2="3" stroke="var(--color-gold)" strokeWidth="1.5" strokeLinecap="round" transform={`rotate(${a} 56 28)`} className="pa-blink" />
      ))}
      <path d="M56 14 a12 12 0 0 0 -7 21.8 c1.2 .8 2 2.2 2 3.6 V42 h10 v-2.6 c0-1.4 .8-2.8 2-3.6 A12 12 0 0 0 56 14z" fill="rgba(251,191,36,.2)" stroke="var(--color-gold)" strokeWidth="1.5" className="pa-blink" />
      <path d="M51 47 h10 M53 52 h6" stroke={LINE} strokeWidth="1.5" strokeLinecap="round" />
    </>
  ),
  // a stack of layers lighting in turn
  technologies: () => (
    <>
      {[0, 1, 2].map((i) => (
        <path key={i} d={`M56 ${12 + i * 12} L80 ${22 + i * 12} L56 ${32 + i * 12} L32 ${22 + i * 12} Z`} fill={HI} fillOpacity={0} stroke={LINE} strokeWidth="1.3" strokeLinejoin="round" {...cyc(2 - i, 3, 0.6)} />
      ))}
    </>
  ),
  // an open book with a link arrow
  reading: () => (
    <>
      <path d="M56 18 C48 13 36 13 28 16 V48 C36 45 48 45 56 50 C64 45 76 45 84 48 V16 C76 13 64 13 56 18 Z M56 18 V50" fill="#0B111C" stroke={LINE} strokeWidth="1.3" strokeLinejoin="round" />
      {[0, 1, 2].map((i) => (
        <g key={i}>
          <line x1="33" x2="51" y1={24 + i * 7} y2={23 + i * 7} stroke={DIM} strokeWidth="1.3" />
          <line x1="61" x2="79" y1={23 + i * 7} y2={24 + i * 7} stroke={HI} strokeWidth="1.3" className="pa-appear" style={{ "--i": i * 3 } as V} />
        </g>
      ))}
      <path d="M86 12 L96 4 M90 4 H96 V10" fill="none" stroke={HI} strokeWidth="1.5" strokeLinecap="round" className="sa-nudge" />
    </>
  ),
};

export default function SectionArt({ id }: { id: SectionId }) {
  const Scene = scenes[id];
  return (
    <div className="project-art relative h-16 w-28 shrink-0 overflow-hidden rounded-xl border border-line" aria-hidden>
      <svg viewBox="0 0 112 64" className="absolute inset-0 size-full">
        <Scene />
      </svg>
      <span className="absolute left-1.5 top-1.5 size-2 border-l border-t border-accent" />
      <span className="absolute bottom-1.5 right-1.5 size-2 border-b border-r border-accent" />
    </div>
  );
}
