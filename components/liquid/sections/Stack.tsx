"use client";

import { useEffect, useRef, type CSSProperties } from "react";
import Glass from "../Glass";
import LiquidMetal from "../LiquidMetal";
import { SectionHead, useInViewOnce } from "../ui";
import { SKILL_FAMILIES, SKILLS } from "@/lib/portfolio";
import { liquid } from "@/lib/liquid/store";
import { damp, onTick } from "@/lib/liquid/ticker";

// The bands show the headline names only: the first few of each group.
const ROW_A = SKILLS.flatMap((g) => g.items.slice(0, 4));
// The second band is liquid metal: one strip of the shorter names, drawn twice so it can loop.
const ROW_B = SKILLS.flatMap((g) => g.items.slice(4, 8))
  .filter((s) => s.length <= 14)
  .slice(0, 8);
const METAL_ROW = { kind: "text" as const, text: `${ROW_B.join(" · ")} ·`, font: "Unbounded", weight: 800, height: 170 };

export default function Stack() {
  const a = useRef<HTMLDivElement>(null);
  const b = useRef<HTMLDivElement>(null);
  const [band, seen] = useInViewOnce<HTMLDivElement>("0px 0px -10% 0px");

  // Two bands of names drift in opposite directions; scrolling speeds them up and tilts them.
  useEffect(() => {
    let x = 0;
    let boost = 0;
    let skew = 0;
    return onTick((_, dt) => {
      if (!a.current || !b.current || liquid.reducedMotion) return;
      boost = damp(boost, liquid.velocity / 6, 4, dt);
      skew = damp(skew, Math.max(-12, Math.min(12, liquid.velocity / 160)), 6, dt);
      x += dt * (40 + Math.abs(boost));
      const wa = a.current.scrollWidth / 2;
      const wb = b.current.scrollWidth / 2;
      a.current.style.transform = `translate3d(${-(x % wa)}px,0,0) skewX(${-skew}deg)`;
      b.current.style.transform = `translate3d(${(x % wb) - wb}px,0,0) skewX(${skew}deg)`;
    });
  }, []);

  return (
    <section id="stack" className="section stack" data-palette="stack">
      <SectionHead title="tools i reach for">
        <p>Grouped by the kind of work: building software, making sense of data, and supporting the people and systems in between.</p>
      </SectionHead>

      <div className="marquee" aria-hidden="true" ref={band}>
        <div className="marquee-row" ref={a}>
          {[...ROW_A, ...ROW_A].map((s, i) => (
            <span key={i}>{s}<i /></span>
          ))}
        </div>
        <div className="marquee-row is-metal" ref={b}>
          {[0, 1].map((copy) => (
            <LiquidMetal key={copy} className="marquee-metal" source={METAL_ROW} play={seen} delay={copy * 0.15} tintMix={0.2} band={3} params={{ patternScale: 2.2, refraction: 0.016, edge: 0.12 }} />
          ))}
        </div>
      </div>

      <div className="stack-grid">
        {SKILL_FAMILIES.map((f, i) => (
          <div key={f.title} className="blob-reveal" data-reveal style={{ "--i": i } as CSSProperties}>
            <Glass className="stack-card" tint={0.26}>
              <h3>
                <span className={`tone tone-${f.tone}`} aria-hidden="true" />
                {f.title}
                <span className="stack-count">{f.groups.reduce((n, g) => n + g.items.length, 0)}</span>
              </h3>
              <p className="stack-blurb">{f.blurb}</p>
              {f.groups.map((g) => (
                <div key={g.title} className="stack-group">
                  <h4>{g.title}</h4>
                  <ul>
                    {g.items.map((it) => (
                      <li key={it}>{it}</li>
                    ))}
                  </ul>
                </div>
              ))}
            </Glass>
          </div>
        ))}
      </div>
    </section>
  );
}
