"use client";

import { useEffect, useRef, useState } from "react";
import { PROFILE } from "@/lib/portfolio";
import { replayIntro } from "./Intro";
import { prefersReducedMotion } from "@/lib/motion";

/* A glass top bar: a chrome power button that "switches off" the page and replays the intro,
   the brand, a numbered list of sections that highlights the one you're on, and a menu
   button that folds the list away on smaller screens. */

const TRACKS = [
  { id: "top", label: "home" },
  { id: "stack", label: "stack" },
  { id: "projects", label: "projects" },
  { id: "journey", label: "journey" },
  { id: "certs", label: "certs" },
  { id: "milestones", label: "milestones" },
  { id: "contact", label: "contact" },
];

export default function Nav() {
  const [active, setActive] = useState("top");
  const [open, setOpen] = useState(false);
  const [poweringOff, setPoweringOff] = useState(false);
  const powerTimers = useRef<ReturnType<typeof setTimeout>[]>([]);
  const navRef = useRef<HTMLElement | null>(null);
  const menuBtnRef = useRef<HTMLButtonElement | null>(null);
  useEffect(() => () => powerTimers.current.forEach(clearTimeout), []);

  // While the section menu is open (smaller screens): Escape or a tap anywhere outside the bar closes it.
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      setOpen(false);
      menuBtnRef.current?.focus();
    };
    const onPointer = (e: PointerEvent) => {
      if (!navRef.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onPointer);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", onPointer);
    };
  }, [open]);

  // Power button: the page switches off like an old TV (goes dark, collapses to a line, then a dot),
  // then the intro plays again. The effect is cleared once the intro is covering the screen.
  const powerOff = () => {
    setOpen(false);
    if (prefersReducedMotion()) return replayIntro();
    if (poweringOff) return;
    setPoweringOff(true);
    powerTimers.current.push(setTimeout(replayIntro, 560));
    powerTimers.current.push(setTimeout(() => setPoweringOff(false), 760));
  };

  useEffect(() => {
    if (typeof IntersectionObserver === "undefined") return;
    const els = TRACKS.map((t) => document.getElementById(t.id)).filter(Boolean) as HTMLElement[];
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.isIntersecting && setActive(e.target.id)),
      { rootMargin: "-40% 0px -55% 0px" },
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);

  return (
    <div className="bar-shell">
      <nav ref={navRef} className="bar" aria-label="Main">
        <button type="button" className="power-btn" onClick={powerOff} aria-label="Power off and replay the intro">
          <svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true">
            <path d="M12 3v8" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" />
            <path d="M6.6 6.8a7.5 7.5 0 1 0 10.8 0" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" />
          </svg>
          <span className="power-tip" aria-hidden="true">power off · replay intro</span>
        </button>

        <a href="#top" className="bar-brand" onClick={() => setOpen(false)}>
          <span className="mini-cd" aria-hidden="true" />
          <span>{PROFILE.name.toLowerCase()}.</span>
        </a>

        <ol id="tracklist" className={`tracks ${open ? "open" : ""}`}>
          {TRACKS.slice(1).map((t, i) => (
            <li key={t.id}>
              <a
                href={`#${t.id}`}
                className={`track ${active === t.id ? "active" : ""}`}
                aria-current={active === t.id ? "true" : undefined}
                onClick={() => setOpen(false)}
              >
                <span className="track-no">{String(i + 2).padStart(2, "0")}</span>
                {t.label}
              </a>
            </li>
          ))}
        </ol>

        <button
          ref={menuBtnRef}
          type="button"
          className="tbtn list-btn"
          aria-expanded={open}
          aria-controls="tracklist"
          onClick={() => setOpen((o) => !o)}
        >
          {open ? "✕" : "☰"}
          <span className="sr-only">Sections</span>
        </button>
      </nav>
      {poweringOff && <div className="power-off-fx" aria-hidden="true" />}
    </div>
  );
}
