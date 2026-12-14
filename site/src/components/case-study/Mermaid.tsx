"use client";

import { useEffect, useId, useState } from "react";

let initialized = false;

/** Client-side Mermaid render, themed to the site palette. Shows the source if rendering fails. */
export default function Mermaid({ code, caption }: { code: string; caption: string }) {
  const id = "m" + useId().replace(/[^a-zA-Z0-9]/g, "");
  const [svg, setSvg] = useState<string>("");
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let alive = true;
    (async () => {
      try {
        const mermaid = (await import("mermaid")).default;
        if (!initialized) {
          mermaid.initialize({
            startOnLoad: false,
            securityLevel: "strict",
            theme: "base",
            fontFamily: "var(--font-poppins), sans-serif",
            themeVariables: {
              darkMode: true,
              background: "#101622",
              primaryColor: "#171F2E",
              primaryTextColor: "#E2E8F0",
              primaryBorderColor: "#3B82F6",
              secondaryColor: "#273449",
              tertiaryColor: "#101622",
              lineColor: "#60A5FA",
              textColor: "#E2E8F0",
              clusterBkg: "#0D1320",
              clusterBorder: "#273449",
              nodeBorder: "#3B82F6",
              edgeLabelBackground: "#101622",
              actorBkg: "#171F2E",
              actorBorder: "#3B82F6",
              actorTextColor: "#E2E8F0",
              actorLineColor: "#273449",
              signalColor: "#94A3B8",
              signalTextColor: "#E2E8F0",
              labelBoxBkgColor: "#171F2E",
              labelBoxBorderColor: "#3B82F6",
              labelTextColor: "#E2E8F0",
              loopTextColor: "#94A3B8",
              noteBkgColor: "#273449",
              noteTextColor: "#E2E8F0",
              noteBorderColor: "#3B82F6",
              activationBkgColor: "#273449",
              sequenceNumberColor: "#080B12",
              fontSize: "14px",
            },
          });
          initialized = true;
        }
        const out = await mermaid.render(id, code);
        if (alive) setSvg(out.svg);
      } catch {
        if (alive) setFailed(true);
      }
    })();
    return () => {
      alive = false;
    };
  }, [code, id]);

  return (
    <figure className="my-8">
      <div className="overflow-x-auto rounded-2xl border border-line bg-smoke p-4 sm:p-6" data-lenis-prevent-wheel>
        {failed ? (
          <pre className="font-mono text-xs leading-relaxed text-muted">{code}</pre>
        ) : svg ? (
          <div className="mermaid-svg mx-auto min-w-[560px] [&_svg]:mx-auto [&_svg]:h-auto [&_svg]:max-w-full" dangerouslySetInnerHTML={{ __html: svg }} />
        ) : (
          <div className="grid h-48 place-items-center text-sm text-muted">Rendering diagram…</div>
        )}
      </div>
      <figcaption className="mt-3 text-center text-xs text-muted">{caption}</figcaption>
    </figure>
  );
}
