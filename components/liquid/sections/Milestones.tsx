"use client";

/*
 * Milestones: cards pin one after another and pile up; the ones underneath shrink back and dim
 * as the next card slides over them.
 */

import { useEffect, useRef, type CSSProperties } from "react";
import Glass from "../Glass";
import { SectionHead } from "../ui";
import { MILESTONES } from "@/lib/portfolio";
import { liquid } from "@/lib/liquid/store";
import { clamp, onTick } from "@/lib/liquid/ticker";

export default function Milestones() {
  const list = useRef<HTMLOListElement>(null);

  useEffect(() => {
    return onTick(() => {
      const ol = list.current;
      if (!ol || liquid.reducedMotion) return;
      const items = [...ol.children] as HTMLElement[];
      items.forEach((item, i) => {
        const card = item.firstElementChild as HTMLElement | null;
        if (!card) return;
        // How far the cards after this one have slid over it.
        let covered = 0;
        for (let j = i + 1; j < items.length; j++) {
          const r = items[j].getBoundingClientRect();
          covered += clamp(1 - (r.top - item.getBoundingClientRect().top) / (window.innerHeight * 0.6));
        }
        // The glass stays faintly visible as a stacked edge; its words fade out so they don't show
        // through the clear card on top.
        const scale = 1 - covered * 0.05;
        card.style.transform = `scale(${scale.toFixed(4)})`;
        card.style.opacity = String(clamp(1 - covered * 0.55, 0.4, 1));
        card.style.setProperty("--cover", clamp(covered * 1.4).toFixed(3));
      });
    });
  }, []);

  return (
    <section id="milestones" className="section milestones" data-palette="milestones">
      <SectionHead title="proud moments">
        <p>In the order they happened, oldest first.</p>
      </SectionHead>
      <ol className="ms-list" ref={list}>
        {MILESTONES.map((m, i) => (
          <li key={m.id} className="ms-item" style={{ "--i": i } as CSSProperties}>
            <Glass className="ms-card" tint={0.3}>
              <div className="ms-figure">
                <span className="ms-label">{m.line[0]}</span>
                <span className={`ms-value${m.line[1].length > 5 ? " is-long" : ""}`}>{m.line[1]}</span>
              </div>
              <div className="ms-text">
                <p className="ms-store">
                  {m.store} · {m.year}
                </p>
                <h3>{m.title}</h3>
                <p>{m.story}</p>
              </div>
            </Glass>
          </li>
        ))}
      </ol>
    </section>
  );
}
