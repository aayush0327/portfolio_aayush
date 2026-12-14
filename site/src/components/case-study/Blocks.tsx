import type { Block } from "@/data/case-studies";
import Inline from "./Inline";
import Mermaid from "./Mermaid";
import FlowDiagram from "./FlowDiagram";

/** Renders a section's content blocks with a consistent editorial style. */
export default function Blocks({ blocks }: { blocks: Block[] }) {
  return (
    <>
      {blocks.map((b, i) => (
        <BlockView key={i} b={b} />
      ))}
    </>
  );
}

function BlockView({ b }: { b: Block }) {
  switch (b.type) {
    case "p":
      return (
        <p className="my-5 text-[16px] leading-[1.8] text-muted">
          <Inline text={b.text} />
        </p>
      );
    case "h3":
      return <h3 className="mb-3 mt-12 text-xl font-bold text-white">{b.text}</h3>;
    case "list": {
      const Tag = b.ordered ? "ol" : "ul";
      return (
        <Tag className="my-6 space-y-3">
          {b.items.map((it, i) => (
            <li key={i} className="flex gap-3 text-[16px] leading-[1.75] text-muted">
              <span className="mt-[0.7em] size-1.5 shrink-0 rounded-full bg-accent" aria-hidden />
              <span>
                <Inline text={it} />
              </span>
            </li>
          ))}
        </Tag>
      );
    }
    case "table":
      return (
        <figure className="my-8">
          <div className="overflow-x-auto rounded-2xl border border-line" data-lenis-prevent-wheel>
            <table className="w-full min-w-[520px] border-collapse text-left text-sm">
              <thead className="bg-panel">
                <tr>
                  {b.head.map((h, i) => (
                    <th key={i} scope="col" className="border-b border-line px-5 py-3 font-title font-semibold text-white">
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {b.rows.map((r, i) => (
                  <tr key={i} className="transition-colors hover:bg-panel/50">
                    {r.map((c, j) => (
                      <td key={j} className={`border-b border-line/60 px-5 py-3 align-top leading-relaxed ${j === 0 ? "font-medium text-cream" : "text-muted"}`}>
                        <Inline text={c} />
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {b.caption && <figcaption className="mt-3 text-xs text-muted">{b.caption}</figcaption>}
        </figure>
      );
    case "mermaid":
      return <Mermaid code={b.code} caption={b.caption} />;
    case "flow":
      return <FlowDiagram flow={b.flow} caption={b.caption} />;
    case "callout":
      return (
        <aside
          className={`my-8 rounded-2xl border-l-2 p-5 ${b.tone === "honest" ? "border-gold bg-gold/[0.06]" : "border-accent bg-accent/[0.07]"}`}
        >
          {b.title && <p className={`font-title text-sm font-semibold ${b.tone === "honest" ? "text-gold" : "text-accent-soft"}`}>{b.title}</p>}
          <p className="mt-1.5 text-sm leading-relaxed text-cream/90">
            <Inline text={b.text} />
          </p>
        </aside>
      );
    case "decision":
      return (
        <article id={b.id} className="my-6 scroll-mt-28 rounded-2xl border border-line bg-panel/60 p-6 transition-colors hover:border-accent/40 sm:p-7">
          <h3 className="text-lg font-bold text-white">{b.title}</h3>
          <dl className="mt-4 space-y-3 text-sm leading-relaxed">
            <Row label="Problem" text={b.problem} />
            {b.alternatives && <Row label="Tried / considered" text={b.alternatives} />}
            <Row label="Chosen" text={b.chosen} />
            <Row label="Why" text={b.why} />
          </dl>
          <div className="mt-5 grid gap-4 border-t border-line pt-5 sm:grid-cols-2">
            <ProsCons title="Pros" items={b.pros} good />
            <ProsCons title="Cons" items={b.cons} />
          </div>
        </article>
      );
    case "challenge":
      return (
        <article id={b.id} className="my-6 scroll-mt-28 rounded-2xl border border-line bg-panel/60 p-6 sm:p-7">
          <h3 className="text-lg font-bold text-white">{b.title}</h3>
          <ol className="mt-5 grid gap-5 md:grid-cols-3">
            {[
              ["Why it happened", b.cause],
              ["What I did", b.fix],
              ["Outcome", b.outcome],
            ].map(([k, v], i) => (
              <li key={k} className="relative pl-4">
                <span className={`absolute left-0 top-1 h-[calc(100%-4px)] w-px ${i === 2 ? "bg-success/60" : "bg-line"}`} />
                <p className="font-title text-xs font-semibold uppercase tracking-wider text-accent-soft">{k}</p>
                <p className="mt-1.5 text-sm leading-relaxed text-muted">
                  <Inline text={v} />
                </p>
              </li>
            ))}
          </ol>
        </article>
      );
    case "facts":
      return (
        <dl className="my-8 grid grid-cols-1 gap-px overflow-hidden rounded-2xl border border-line bg-line sm:grid-cols-2 lg:grid-cols-3">
          {b.items.map((f) => (
            <div key={f.label} className="flex flex-col items-start bg-smoke p-5">
              <dt className="order-2 mt-1 text-sm text-muted">{f.label}</dt>
              <dd className="order-1 font-title text-3xl font-bold text-white">{f.value}</dd>
              <dd className="order-3 mt-3 rounded-full border border-line px-2.5 py-0.5 text-[11px] text-muted">{f.kind}</dd>
            </div>
          ))}
        </dl>
      );
    case "screenshot":
      return (
        <figure className="my-8">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={b.src} alt={b.alt} loading="lazy" className="w-full rounded-2xl border border-line" />
          <figcaption className="mt-3 text-center text-xs text-muted">{b.caption}</figcaption>
        </figure>
      );
  }
}

function Row({ label, text }: { label: string; text: string }) {
  return (
    <div className="grid gap-1 sm:grid-cols-[150px_1fr] sm:gap-4">
      <dt className="font-title text-xs font-semibold uppercase tracking-wider text-accent-soft sm:pt-0.5">{label}</dt>
      <dd className="text-muted">
        <Inline text={text} />
      </dd>
    </div>
  );
}

function ProsCons({ title, items, good }: { title: string; items: string[]; good?: boolean }) {
  return (
    <div>
      <p className={`font-title text-xs font-semibold uppercase tracking-wider ${good ? "text-success" : "text-error"}`}>{title}</p>
      <ul className="mt-2 space-y-1.5">
        {items.map((it) => (
          <li key={it} className="flex gap-2 text-sm text-muted">
            <span aria-hidden className={good ? "text-success" : "text-error"}>{good ? "+" : "−"}</span>
            {it}
          </li>
        ))}
      </ul>
    </div>
  );
}
