import TugOfWarArt from "./TugOfWarArt";
import { ArtFrame, Caption, DIM, HI, LINE, cyc, mono, type V } from "./ProjectArt";

/** Pythakon: an editor where code lines type in and the cursor blinks. */
function Conference() {
  const widths = [90, 140, 116, 60, 128, 96];
  return (
    <>
      <rect x="100" y="48" width="200" height="140" rx="6" fill="#0B111C" stroke={LINE} strokeWidth="1.5" />
      <line x1="100" x2="300" y1="66" y2="66" stroke={LINE} />
      {[0, 1, 2].map((i) => <circle key={i} cx={112 + i * 10} cy="57" r="2.5" fill={i === 0 ? HI : DIM} />)}
      {widths.map((w, i) => (
        <g key={i}>
          <text x="112" y={88 + i * 16} fontSize="8" fill="rgba(148,163,184,.6)" style={mono}>{i + 1}</text>
          <rect x={126 + (i % 3 === 2 ? 12 : 0)} y={82 + i * 16} width={w} height="6" rx="2" fill={i === 1 ? HI : "rgba(148,163,184,.5)"}
            className="pa-appear" style={{ "--i": i * 2 } as V} />
        </g>
      ))}
      <rect x="240" y="161" width="6" height="12" fill={HI} className="pa-blink-hard" />
      <Caption y={222}>{">>> python · emerging tech"}</Caption>
    </>
  );
}

/** B.E. 2021–2024: a timeline fills year by year towards the graduation cap. */
function Degree() {
  const years = [2021, 2022, 2023, 2024];
  return (
    <>
      <line x1="80" x2="320" y1="140" y2="140" stroke={DIM} strokeWidth="2" />
      <line x1="80" x2="320" y1="140" y2="140" stroke={HI} strokeWidth="2" className="pa-draw" />
      {years.map((y, i) => (
        <g key={y}>
          <circle cx={80 + i * 80} cy="140" r="7" fill="#0B111C" />
          <circle cx={80 + i * 80} cy="140" r="7" fill={HI} fillOpacity={0} stroke={LINE} strokeWidth="1.5" {...cyc(i, 4, 0.8)} />
          <text x={80 + i * 80} y="166" textAnchor="middle" fontSize="10" fill="rgba(148,163,184,.8)" style={mono}>{y}</text>
        </g>
      ))}
      {/* graduation cap over the last year */}
      <g className="pa-float">
        <path d="M320 74 L350 86 L320 98 L290 86 Z" fill="#0B111C" stroke={HI} strokeWidth="1.5" strokeLinejoin="round" />
        <path d="M302 91 L302 104 Q320 112 338 104 L338 91" fill="none" stroke={LINE} strokeWidth="1.5" />
        <path d="M346 88 L346 104" stroke={HI} strokeWidth="1.5" />
        <circle cx="346" cy="106" r="2.5" fill={HI} />
      </g>
      <Caption y={210}>Computer Engineering · CGPA 8.75</Caption>
    </>
  );
}


export default function ActivityArt({ index }: { index: number }) {
  // index 1 is the interactive tug of war, which brings its own frame
  if (index % 3 === 1) return <TugOfWarArt />;
  const Scene = index % 3 === 0 ? Conference : Degree;
  return (
    <ArtFrame>
      <Scene />
    </ArtFrame>
  );
}
