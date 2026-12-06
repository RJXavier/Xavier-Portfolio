"use client";

/*
 * Hero, as a gig poster on grid paper: the full name in liquid metal, blown up past both edges of
 * the screen, the fogged-glass portrait over it, the three roles stuck on in its gaps as glass
 * stickers you can drag around, a pair of glass bubbles under it that pop and carry you to the work
 * and to contact, and a glass ribbon of skills scrolling along the bottom.
 *
 * The name and the portrait are drawn by LiquidShell's "actors", which fly in from the splash
 * screen; here there are only their slots (#hero-name-slot, #hero-face-slot).
 *
 * Stacking: the actors sit at z-index 30 above the page, so everything that must cover the name
 * (stickers) lives in .poster-top at z-index 31. That is also why the stickers are plain CSS
 * glass: the WebGL glass layer is drawn underneath the actors.
 */

import { useEffect, useId, useRef, type CSSProperties } from "react";
import GlassBubble from "../GlassBubble";
import { useDrag } from "../ui";
import { HANDHELD_STATS, PROFILE, SKILLS } from "@/lib/portfolio";
import { liquid } from "@/lib/liquid/store";
import { clamp, damp, onTick } from "@/lib/liquid/ticker";

const ROLES = PROFILE.role.split(" · ");

// Where each role sticker starts, in % of the name's box (its top-left corner), its tilt, and how
// fast it drifts when you scroll (parallax). Scattered, but only in gaps in the lettering: above
// "xavier" between the dots of the j and the i, and in the band between the two lines either side
// of the portrait.
const STICKERS = [
  { x: 34, y: -1.5, r: -7, speed: -10 },
  { x: 73, y: 44.5, r: 9, speed: -18 },
  { x: 10, y: 51.5, r: -10, speed: -6 },
];

// The two glass bubbles, under the name and just above the ribbon, off to either side of the
// scroll hint and not quite level (x is the left edge from the middle of the screen; dy nudges it
// down). Pop one and the page is carried down to its section.
const LINKS = [
  { id: "projects", lines: ["see my", "work"], ink: "#6e4f36", x: "-29vw", dy: "-8px" },
  { id: "contact", lines: ["contact", "me"], ink: "#1f5a3d", x: "18vw", dy: "-20px" },
];

// The ribbon: the degree, then a handful of tools from each part of the toolkit.
const RIBBON = [HANDHELD_STATS.level, ...SKILLS.map((s) => s.items.slice(0, 4).join(" · "))];

export default function Hero() {
  const ref = useRef<HTMLElement>(null);
  const top = useRef<HTMLDivElement>(null);
  useDrag(top, ".sticker-pos", () => liquid.entered);

  // Scroll parallax: the poster sinks and shrinks as you scroll away; stickers drift apart.
  useEffect(() => {
    let p = 0;
    return onTick((_, dt) => {
      const el = ref.current;
      if (!el) return;
      const target = liquid.reducedMotion ? 0 : clamp(window.scrollY / window.innerHeight, 0, 1.2);
      p = damp(p, target, 10, dt);
      el.style.setProperty("--hp", p.toFixed(4));
    });
  }, []);

  return (
    <section id="top" ref={ref} className="hero" data-palette="hero">
      <h1 className="sr-only">
        {PROFILE.name}, {PROFILE.role}
      </h1>

      <p className="hero-meta" aria-hidden="true">
        portfolio <i /> {new Date().getFullYear()}
      </p>

      <div className="poster">
        <div id="hero-name-slot" className="name-slot" />
        <div id="hero-face-slot" className="face-slot poster-face" />
        <p className="hero-noscript" aria-hidden="true">
          {PROFILE.name.toLowerCase()}.
        </p>

        <div className="poster-top" ref={top}>
          <ul className="stickers" aria-label="Roles">
            {ROLES.map((role, i) => {
              const s = STICKERS[i % STICKERS.length];
              return (
                <li
                  key={role}
                  className="sticker-pos pop"
                  style={{ "--x": `${s.x}%`, "--y": `${s.y}%`, "--r": `${s.r}deg`, "--sp": s.speed, "--i": i } as CSSProperties}
                >
                  <span className="sticker-bob">
                    <span className="sticker">
                      <i aria-hidden="true" />
                      {role}
                    </span>
                  </span>
                </li>
              );
            })}
          </ul>

          <div className="poster-links">
            {LINKS.map((l, i) => (
              <div key={l.id} className="badge-pos pop" style={{ "--x": l.x, "--dy": l.dy, "--r": "0deg", "--i": 3 + i } as CSSProperties}>
                <GlassBubble id={l.id} lines={l.lines} ink={l.ink} seed={i * 2.3 + 1} />
              </div>
            ))}
            {PROFILE.resume && (
              <a href={PROFILE.resume} className="poster-badge badge-paper pop" style={{ "--x": "-31vw", "--r": "-6deg", "--i": 5 } as CSSProperties} download>
                <BadgeFace ring="download ✦ download ✦ download ✦ " label="resume" />
              </a>
            )}
          </div>
        </div>
      </div>

      {/* A quiet nudge to scroll; it fades out as soon as the page moves. */}
      <div className="hero-scroll pop" style={{ "--i": 6 } as CSSProperties} aria-hidden="true">
        <span className="scroll-mouse is-down">
          <i />
        </span>
      </div>

      <div className="ribbon pop" style={{ "--i": 5 } as CSSProperties}>
        <div className="ribbon-track">
          {[0, 1].map((copy) => (
            <p key={copy} aria-hidden={copy > 0 || undefined}>
              {RIBBON.map((item) => (
                <span key={item}>
                  {item}
                  <i aria-hidden="true">✦</i>
                </span>
              ))}
            </p>
          ))}
        </div>
      </div>
    </section>
  );
}

/** A round sticker's face: a line of text turning round the rim, and a label in the middle. */
function BadgeFace({ ring, label }: { ring: string; label: string }) {
  const id = useId();
  return (
    <>
      <svg viewBox="0 0 140 140" aria-hidden="true">
        <defs>
          <path id={id} d="M70,70 m-55,0 a55,55 0 1,1 110,0 a55,55 0 1,1 -110,0" />
        </defs>
        <text>
          {/* Stretched to go exactly once round the rim (2π × 55). */}
          <textPath href={`#${id}`} textLength={340} lengthAdjust="spacing">
            {ring}
          </textPath>
        </text>
      </svg>
      <span>{label}</span>
    </>
  );
}
