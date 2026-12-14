"use client";

import { useEffect, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";
import Icon from "./Icon";

/** Lightbox-style popup (the reference uses Magnific Popup for this). */
export default function Modal({
  open,
  onClose,
  title,
  children,
  wide = true,
  className = "",
}: {
  open: boolean;
  onClose: () => void;
  title?: string;
  children: React.ReactNode;
  wide?: boolean;
  className?: string;
}) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    document.documentElement.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.documentElement.style.overflow = "";
    };
  }, [open, onClose]);

  const mounted = useSyncExternalStore(
    () => () => {},
    () => true,
    () => false,
  );
  if (!mounted) return null;

  return createPortal(
    <div
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={title}
      className={`fixed inset-0 z-[90] grid place-items-center bg-black/80 p-4 backdrop-blur-sm transition-opacity duration-400 ${
        open ? "opacity-100" : "pointer-events-none opacity-0"
      }`}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        data-lenis-prevent
        className={`thin-scroll relative max-h-[88vh] w-full overflow-y-auto rounded-3xl border border-line bg-smoke p-6 sm:p-10 transition-all duration-500 ease-[cubic-bezier(.2,.8,.2,1)] ${
          wide ? "max-w-4xl" : "max-w-lg"
        } ${className} ${open ? "translate-y-0 scale-100" : "translate-y-8 scale-95"}`}
      >
        <button
          onClick={onClose}
          aria-label="Close"
          className="absolute right-4 top-4 grid size-10 place-items-center rounded-full bg-accent text-white transition-transform hover:rotate-90"
        >
          <Icon name="close" />
        </button>
        {title && <h3 className="mb-6 pr-12 text-2xl font-bold">{title}</h3>}
        {children}
      </div>
    </div>,
    document.body,
  );
}
