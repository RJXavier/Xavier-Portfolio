"use client";

/*
 * Journey, in two timelines read oldest to newest: education & work, then volunteering &
 * extracurriculars. In each, a glass rail fills as you scroll, the year sticks beside its stops,
 * and each stop grows out of a droplet into a card.
 */

import { useEffect, useRef, type CSSProperties } from "react";
import Glass from "../Glass";
import { SectionHead } from "../ui";
import { JOURNEY, NEXT_STEP, type Step } from "@/lib/portfolio";
import { clamp, damp, onTick } from "@/lib/liquid/ticker";

type Year = { year: string; steps: Step[] };

/** Keeps the years that have steps matching `keep`, oldest year first. */
function only(keep: (s: Step) => boolean): Year[] {
  return JOURNEY.map((y) => ({ year: y.year, steps: y.steps.filter(keep) }))
    .filter((y) => y.steps.length > 0)
    .sort((a, b) => Number(a.year) - Number(b.year));
}

const WORK = only((s) => s.status !== "side");
const SIDE = only((s) => s.status === "side");

export default function Journey() {
  return (
    <section id="journey" className="section journey" data-palette="journey">
      <SectionHead title="how i got here" />
      <Timeline id="journey-work" title="education & work" years={WORK} next />
      <Timeline id="journey-side" title="volunteering & extracurriculars" years={SIDE} />
    </section>
  );
}

function Timeline({ id, title, years, next }: { id: string; title: string; years: Year[]; next?: boolean }) {
  const timeline = useRef<HTMLDivElement>(null);
  const fill = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let p = 0;
    return onTick((_, dt) => {
      const t = timeline.current;
      if (!t || !fill.current) return;
      const r = t.getBoundingClientRect();
      const target = clamp((window.innerHeight * 0.55 - r.top) / r.height);
      p = damp(p, target, 8, dt);
      fill.current.style.transform = `scaleY(${p.toFixed(4)})`;
    });
  }, []);

  return (
    <section className="timeline-block" aria-labelledby={id}>
      <h3 className="timeline-title" id={id} data-reveal>
        {title}
        <span>
          {years[0]?.year} – {years[years.length - 1]?.year}
        </span>
      </h3>
      <div className="timeline" ref={timeline}>
        <div className="timeline-rail" aria-hidden="true">
          <Glass className="rail" radius="pill" tint={0.18} />
          <div className="rail-fill" ref={fill} />
        </div>

        <ol className="years">
          {years.map((y) => (
            <li key={y.year} className="year-row">
              <div className="year" data-reveal>
                <span>{y.year}</span>
              </div>
              <ol className="steps">
                {y.steps.map((s, i) => (
                  <li key={s.title} className="blob-reveal" data-reveal style={{ "--i": i } as CSSProperties}>
                    <Glass className={`step step-${s.status}`} tint={s.status === "now" ? 0.42 : 0.26}>
                      <div className="step-top">
                        {s.when && <span className="step-when">{s.when}</span>}
                        {s.status === "now" && (
                          <span className="step-tag">
                            <span className="now-dot" aria-hidden="true" />
                            current
                          </span>
                        )}
                      </div>
                      <h4>{s.title}</h4>
                      {s.where && <p className="step-where">{s.where}</p>}
                      {s.description && <p className="step-desc">{s.description}</p>}
                    </Glass>
                  </li>
                ))}
              </ol>
            </li>
          ))}
          {next && (
            <li className="year-row is-next">
              <div className="year" data-reveal>
                <span>next</span>
              </div>
              <ol className="steps">
                <li className="blob-reveal" data-reveal>
                  <Glass className="step step-next" tint={0.12} warp={0.35} strength={1.3}>
                    <h4>{NEXT_STEP.title}</h4>
                    <p className="step-where">{NEXT_STEP.where.replace(" ✦", "")}</p>
                  </Glass>
                </li>
              </ol>
            </li>
          )}
        </ol>
      </div>
    </section>
  );
}
