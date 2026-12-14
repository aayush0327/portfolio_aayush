import Icon from "./ui/Icon";

/** Infinite marquee; content is doubled so the -50% loop is seamless. Pauses on hover. */
export default function Marquee({
  items,
  speed = 30,
  reverse = false,
  variant = "star",
  className = "",
}: {
  items: string[];
  speed?: number;
  reverse?: boolean;
  variant?: "star" | "outline";
  className?: string;
}) {
  const row = (aria: boolean) => (
    <ul className="flex shrink-0 items-center" aria-hidden={aria}>
      {items.map((w, i) => (
        <li key={w + i} className="flex items-center">
          <span
            className={
              variant === "star"
                ? "px-6 font-title text-2xl font-bold uppercase text-white sm:text-4xl"
                : "px-8 font-title text-xl font-bold text-muted/70 transition-colors hover:text-white sm:text-2xl"
            }
          >
            {w}
          </span>
          {variant === "star" ? (
            <Icon name="star" className="size-7 animate-spin-slow text-accent" />
          ) : (
            <span className="size-2 rotate-45 bg-accent" />
          )}
        </li>
      ))}
    </ul>
  );

  return (
    <div className={`marquee overflow-hidden ${className}`}>
      <div className={`marquee-track ${reverse ? "reverse" : ""}`} style={{ "--speed": `${speed}s` } as React.CSSProperties}>
        {row(false)}
        {row(true)}
      </div>
    </div>
  );
}
