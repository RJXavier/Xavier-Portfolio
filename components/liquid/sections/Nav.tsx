"use client";

import { useEffect, useState } from "react";
import Glass from "../Glass";
import { SlidingPill } from "../ui";

const LINKS = [
  { id: "stack", label: "toolkit" },
  { id: "projects", label: "work" },
  { id: "journey", label: "journey" },
  { id: "certs", label: "certs" },
  { id: "contact", label: "contact" },
];

export default function Nav() {
  const [active, setActive] = useState<string | null>(null);
  const [compact, setCompact] = useState(false);

  useEffect(() => {
    const onSection = (e: Event) => {
      const id = (e as CustomEvent<string>).detail;
      // Milestones sit between certs and contact; keep certs lit through them.
      setActive(id === "milestones" ? "certs" : LINKS.some((l) => l.id === id) ? id : null);
    };
    const onScroll = () => setCompact(window.scrollY > 80);
    window.addEventListener("liquid:section", onSection);
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    return () => {
      window.removeEventListener("liquid:section", onSection);
      window.removeEventListener("scroll", onScroll);
    };
  }, []);

  return (
    <>
      {/* A frosted band across the top, so what scrolls under the nav fades out instead of clipping. */}
      <div className={`nav-veil${compact ? " is-on" : ""}`} aria-hidden="true" />
      <header className={`nav${compact ? " is-compact" : ""}`} data-glass-fade data-glass-overlay>
        <Glass as="nav" className="nav-bar" radius="pill" tint={0.3} strength={0.9} aria-label="Sections">
          <a className="nav-icon nav-home" href="#top" aria-label="Back to the top" title="Back to the top">
            <svg
              viewBox="0 0 24 24"
              width="18"
              height="18"
              aria-hidden="true"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.4"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M4 11.5 12 5l8 6.5" />
              <path d="M6.5 10v8.5h11V10" />
            </svg>
          </a>
          <SlidingPill as="a" items={LINKS} active={active} className="nav-links" label="Sections" />
          <ReplayButton className="nav-icon nav-replay" />
        </Glass>
      </header>
    </>
  );
}

/** Takes the visitor back to the splash screen. */
export function ReplayButton({ className, label }: { className?: string; label?: string }) {
  return (
    <button
      type="button"
      className={className}
      onClick={() => window.dispatchEvent(new Event("liquid:replay"))}
      aria-label={label ? undefined : "Replay the intro"}
      title="Replay the intro"
    >
      <svg
        viewBox="0 0 24 24"
        width="18"
        height="18"
        aria-hidden="true"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M4 12a8 8 0 1 0 2.4-5.7" />
        <path d="M4 4v4.5h4.5" />
      </svg>
      {label && <span>{label}</span>}
    </button>
  );
}
