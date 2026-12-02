"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import ChromeVideo from "./ChromeVideo";
import PolaroidPrint from "./PolaroidPrint";
import { markPrintDeveloped, prefersReducedMotion, trapTab } from "@/lib/motion";

/*
 * Opening screen: your polaroid drops in over the chrome video and develops, like a fresh
 * instant photo. Tapping the photo, or pressing Enter / Space / Escape, switches the site on like
 * an old TV: the splash cuts to black, a bright dot stretches into a line, the line opens up
 * into the (briefly overexposed, flickering) site, and the hero text rises in.
 * Shown once per browser tab session.
 */

const KEY = "xavier-intro-seen";
type Phase = "off" | "boot" | "ready" | "leaving" | "gone";
const LEAVE_MS = 1300;

const REPLAY_EVENT = "xavier:replay-intro";

// Where keyboard focus goes back to once a replayed intro is dismissed (the power button that started it).
let returnFocus: HTMLElement | null = null;

/** Brings the intro screen back (used by the power button in the top bar). */
export function replayIntro() {
  const active = document.activeElement;
  returnFocus = active instanceof HTMLElement && active !== document.body ? active : null;
  window.dispatchEvent(new Event(REPLAY_EVENT));
}

export default function Intro() {
  const [phase, setPhase] = useState<Phase>("off");
  const rootRef = useRef<HTMLDivElement | null>(null);
  const startRef = useRef<HTMLButtonElement | null>(null);
  const phaseRef = useRef<Phase>(phase);
  const leaveTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  useEffect(() => {
    phaseRef.current = phase;
  }, [phase]);
  useEffect(() => () => clearTimeout(leaveTimer.current), []);

  const finish = useCallback(() => {
    try {
      sessionStorage.setItem(KEY, "1");
    } catch {}
    // The print already developed here, so the hero polaroid shouldn't develop it again.
    markPrintDeveloped();
    const html = document.documentElement;
    html.classList.add("intro-seen");
    // Hand over: the picture is on, so the hero text rises in.
    html.classList.remove("intro-handoff");
    html.classList.add("intro-arrived");
    window.setTimeout(() => html.classList.remove("intro-arrived"), 1600);
    document.body.style.overflow = "";
    setPhase("gone");
    // After a replay, put focus back on the control that started it instead of losing it to the page.
    const back = returnFocus;
    returnFocus = null;
    if (back?.isConnected) window.requestAnimationFrame(() => back.focus({ preventScroll: true }));
  }, []);

  const start = useCallback(() => {
    const p = phaseRef.current;
    if (p !== "ready" && p !== "boot") return;
    phaseRef.current = "leaving"; // block repeat presses before the re-render lands
    const reduce = prefersReducedMotion();
    // While the TV switches on: the page flickers in overexposed, and the hero text waits to rise in.
    if (!reduce) document.documentElement.classList.add("intro-handoff");
    setPhase("leaving");
    leaveTimer.current = setTimeout(finish, reduce ? 0 : LEAVE_MS);
  }, [finish]);

  // Show the intro and let the print develop, then wait for a tap / key.
  const bootTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const boot = useCallback(() => {
    document.body.style.overflow = "hidden";
    phaseRef.current = "boot";
    setPhase("boot");
    clearTimeout(bootTimer.current);
    bootTimer.current = setTimeout(() => setPhase((p) => (p === "boot" ? "ready" : p)), 3200);
  }, []);
  useEffect(() => () => clearTimeout(bootTimer.current), []);

  // First visit this session: play it. Otherwise stay hidden.
  useEffect(() => {
    let seen = false;
    try {
      seen = sessionStorage.getItem(KEY) === "1";
    } catch {}
    if (seen || document.documentElement.classList.contains("intro-seen")) {
      setPhase("gone");
      return;
    }
    boot();
  }, [boot]);

  // "Replay intro" (see replayIntro above): bring the splash back, with the page reset to the top behind it.
  useEffect(() => {
    const replay = () => {
      if (phaseRef.current !== "gone") return;
      document.documentElement.classList.remove("intro-seen");
      window.scrollTo({ top: 0, behavior: "instant" });
      boot();
    };
    window.addEventListener(REPLAY_EVENT, replay);
    return () => window.removeEventListener(REPLAY_EVENT, replay);
  }, [boot]);

  useEffect(() => {
    if (phase === "ready") startRef.current?.focus();
  }, [phase]);

  useEffect(() => {
    if (phase !== "boot" && phase !== "ready") return;
    const onKey = (e: KeyboardEvent) => {
      // It's a modal: Tab cycles through the intro's own controls instead of wandering into the page behind.
      trapTab(e, rootRef.current);
      if (e.key === "Enter" || e.key === " " || e.key === "Escape") {
        e.preventDefault();
        start();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [phase, start]);

  if (phase === "gone") return null;

  return (
    <div ref={rootRef} className={`intro intro-${phase}`} role="dialog" aria-modal="true" aria-label="Welcome screen">
      {/* looping liquid-chrome video, graded dark violet */}
      <div className="scene" aria-hidden="true">
        <ChromeVideo variant="splash" />
        <div className="scene-dust" />
        <div className="scene-vignette" />
      </div>

      <div className="intro-stage">
        <div className="intro-polaroid">
          <span className="washi washi-l" aria-hidden="true" />
          <span className="washi washi-r" aria-hidden="true" />
          <button ref={startRef} type="button" className="polaroid" onClick={start} aria-label="Enter the site">
            <PolaroidPrint developing />
          </button>
          <span className="intro-shake" aria-hidden="true">shake it ↕</span>
        </div>
        <p className="intro-hint">
          welcome to my portfolio. tap the photo or press <kbd>enter</kbd>
        </p>
      </div>
    </div>
  );
}
