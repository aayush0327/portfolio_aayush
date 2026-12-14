/** Renders `code` and **bold** inside plain content strings. */
export default function Inline({ text }: { text: string }) {
  const parts = text.split(/(`[^`]+`|\*\*[^*]+\*\*)/g).filter(Boolean);
  return (
    <>
      {parts.map((p, i) => {
        if (p.startsWith("`"))
          return (
            <code key={i} className="rounded-md border border-line bg-smoke px-1.5 py-0.5 font-mono text-[0.86em] text-accent-soft">
              {p.slice(1, -1)}
            </code>
          );
        if (p.startsWith("**")) return <strong key={i} className="font-semibold text-white">{p.slice(2, -2)}</strong>;
        return <span key={i}>{p}</span>;
      })}
    </>
  );
}
