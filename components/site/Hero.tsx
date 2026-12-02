"use client";

import { useEffect, useRef, useState } from "react";
import { PROFILE, HANDHELD_STATS } from "@/lib/portfolio";
import PolaroidPrint from "./PolaroidPrint";
import { markPrintDeveloped, printDeveloped, scrollToSection as go } from "@/lib/motion";

/*
 * The hero's "this is me" object: a taped-up polaroid of you. Tap it to flip it over;
 * the back has your stats and the "view work" / "say hi" buttons.
 * The print "develops" (fades up from murky grey) once per visit, right after the intro screen goes away.
 */
export default function Hero() {
  const [flipped, setFlipped] = useState(false);
  const [developing, setDeveloping] = useState(false);
  const frontRef = useRef<HTMLButtonElement | null>(null);
  const backRef = useRef<HTMLButtonElement | null>(null);
  const firstRender = useRef(true);

  // Develop the print once the intro is out of the way (the intro adds "intro-seen" to <html> when it leaves),
  // unless it already developed this visit (on the intro screen, or before a reload), in which case it's a finished photo.
  useEffect(() => {
    const html = document.documentElement;
    const develop = () => {
      if (printDeveloped()) return;
      markPrintDeveloped();
      setDeveloping(true);
    };
    if (html.classList.contains("intro-seen")) {
      develop();
      return;
    }
    const watch = new MutationObserver(() => {
      if (html.classList.contains("intro-seen")) {
        watch.disconnect();
        develop();
      }
    });
    watch.observe(html, { attributes: true, attributeFilter: ["class"] });
    return () => watch.disconnect();
  }, []);

  // Keep keyboard focus on the side that's showing after a flip.
  useEffect(() => {
    if (firstRender.current) {
      firstRender.current = false;
      return;
    }
    const t = setTimeout(() => (flipped ? backRef : frontRef).current?.focus(), 300);
    return () => clearTimeout(t);
  }, [flipped]);

  return (
    <header id="top" className="panel-wrap hero-wrap">
      <div className="panel glass hero">
        <div className="wrap hero-grid">
          <figure className="hero-polaroid">
            <div className={`polaroid-card${flipped ? " flipped" : ""}`}>
              {/* front: the photo */}
              <div className="polaroid-face polaroid-front" inert={flipped}>
                <span className="washi washi-l" aria-hidden="true" />
                <span className="washi washi-r" aria-hidden="true" />
                <button
                  ref={frontRef}
                  type="button"
                  className="polaroid"
                  onClick={() => setFlipped(true)}
                  aria-label={`Polaroid photo of ${PROFILE.name}. Flip it over for more about me.`}
                >
                  <PolaroidPrint developing={developing} />
                </button>
              </div>

              {/* back: the dark back of the print */}
              <div className="polaroid-face polaroid-back" inert={!flipped}>
                <span className="pb-stamp">{PROFILE.name.toUpperCase()} · 2026</span>
                <p className="pb-title">about me</p>
                <dl className="pb-stats">
                  <div><dt>CLASS</dt><dd>{HANDHELD_STATS.className}</dd></div>
                  <div><dt>LEVEL</dt><dd>{HANDHELD_STATS.level}</dd></div>
                  <div><dt>ITEMS</dt><dd>{HANDHELD_STATS.items.join(" · ")}</dd></div>
                  <div><dt>QUEST</dt><dd>{HANDHELD_STATS.quest}</dd></div>
                </dl>
                <div className="pb-actions">
                  <button type="button" className="pearl-pill tone-aqua" onClick={() => go("projects")}>
                    view work <span aria-hidden="true">→</span>
                  </button>
                  <button type="button" className="pearl-pill tone-pink" onClick={() => go("contact")}>
                    say hi <span aria-hidden="true">✦</span>
                  </button>
                </div>
                <button ref={backRef} type="button" className="pb-flip" onClick={() => setFlipped(false)}>
                  ↻ flip back
                </button>
              </div>
            </div>
            <figcaption>this is me ✦ tap to flip</figcaption>
          </figure>

          <div className="hero-copy">
            <span className="status">
              <span className="dot" aria-hidden="true" />
              {PROFILE.status}
            </span>
            <h1>
              hi, i&apos;m {PROFILE.short}.<span className="sr-only"> ({PROFILE.name})</span>
            </h1>
            <p>{PROFILE.intro}</p>
            <div className="cta-row">
              <a href="#projects" className="pearl-pill tone-aqua">
                view my work <span aria-hidden="true">→</span>
              </a>
              <a href="#contact" className="pearl-pill tone-pink">
                say hi <span aria-hidden="true">✦</span>
              </a>
              {PROFILE.resume && (
                <a href={PROFILE.resume} className="pearl-pill tone-lime" download>
                  resume.pdf <span aria-hidden="true">↓</span>
                </a>
              )}
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}
