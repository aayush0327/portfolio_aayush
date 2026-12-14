import { useId } from "react";

/**
 * Logo mark: an "A" drawn as a tiny node graph (two base nodes, a gold apex node)
 * on a blue tile. The same drawing is the browser-tab icon (src/app/icon.svg).
 */
export default function Logo({ className = "" }: { className?: string }) {
  const id = useId().replace(/:/g, "");
  return (
    <svg viewBox="0 0 40 40" className={className} aria-hidden>
      <defs>
        <linearGradient id={`lg-${id}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#3B82F6" />
          <stop offset="1" stopColor="#1E3A8A" />
        </linearGradient>
      </defs>
      <rect width="40" height="40" rx="11" fill={`url(#lg-${id})`} />
      <path d="M11 30 L20 10 L29 30" fill="none" stroke="#fff" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M14.6 23 H25.4" stroke="#fff" strokeWidth="2.2" strokeLinecap="round" />
      <circle cx="11" cy="30" r="2.6" fill="#fff" />
      <circle cx="29" cy="30" r="2.6" fill="#fff" />
      <circle cx="20" cy="10" r="3.4" fill="#FBBF24" className="logo-apex" />
    </svg>
  );
}
