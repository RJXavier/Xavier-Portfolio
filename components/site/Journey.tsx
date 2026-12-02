"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { JOURNEY, NEXT_STEP, type Step } from "@/lib/portfolio";
import Reveal from "./Reveal";

type Stop = Omit<Step, "status"> & { year: string; status: Step["status"] | "next"; zone: boolean };

// One stop per milestone, oldest first, with the "next" stop at the end of the line.
const STOPS: Stop[] = [
  ...JOURNEY.flatMap((y) => y.steps.map((s, i) => ({ ...s, year: y.year, zone: i === 0 }))),
  { ...NEXT_STEP, year: "NEXT", status: "next", zone: true },
];

const STATUS: Record<Stop["status"], string> = { done: "cleared", now: "in progress", side: "side quest", next: "next stop" };
const isSide = (s: Stop) => s.status === "side";
const pad = (n: number) => String(n).padStart(2, "0");

// Side quests that sit within a few stops of each other share one branch off the main line.
const BRANCHES = STOPS.reduce<number[][]>((groups, s, k) => {
  if (!isSide(s)) return groups;
  const last = groups.at(-1);
  if (last && k - last[last.length - 1] < 4) last.push(k);
  else groups.push([k]);
  return groups;
}, []);

function gel(d: string, color: string, w: number) {
  return (
    <>
      <path d={d} fill="none" stroke={color} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" />
      <path d={d} fill="none" stroke="rgba(255,255,255,0.6)" strokeWidth={Math.max(2, w * 0.25)} strokeLinecap="round" transform={`translate(-${w * 0.18} 0)`} />
    </>
  );
}

function Sign({ side, size }: { side: boolean; size?: "sm" }) {
  return (
    <span className={`route-sign ${side ? "side" : "main"} ${size ?? ""}`} aria-hidden="true">
      {side ? "S" : "M"}
    </span>
  );
}

export default function Journey() {
  const rowsRef = useRef<HTMLDivElement | null>(null);
  const dotRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const [selected, setSelected] = useState(STOPS.length - 2); // the latest milestone
  const [paths, setPaths] = useState<{ main: string; next: string; branches: string[] } | null>(null);

  // Draw both lines from where the stops actually landed, so they always line up with the dots.
  const draw = useCallback(() => {
    const box = rowsRef.current?.getBoundingClientRect();
    if (!box) return;
    const pos = dotRefs.current.map((d) => {
      const r = d?.getBoundingClientRect();
      return r ? { x: r.left + r.width / 2 - box.left, y: r.top + r.height / 2 - box.top } : { x: 0, y: 0 };
    });
    const mainIdx = STOPS.map((s, k) => (!isSide(s) && s.status !== "next" ? k : -1)).filter((k) => k >= 0);
    const mx = pos[mainIdx[0]].x;
    const bx = pos[BRANCHES[0]?.[0] ?? 0].x;
    const yEnd = pos[mainIdx[mainIdx.length - 1]].y;
    const lead = 22;
    setPaths({
      main: `M${mx} ${pos[0].y} L${mx} ${yEnd}`,
      next: `M${mx} ${yEnd + 12} L${mx} ${pos[pos.length - 1].y}`,
      branches: BRANCHES.map((g) => {
        const a = pos[g[0]].y;
        const b = pos[g[g.length - 1]].y;
        return `M${mx} ${a - lead - 10} C${mx} ${a - lead + 4} ${bx} ${a - lead + 4} ${bx} ${a - 6} L${bx} ${b + 6} C${bx} ${b + lead - 4} ${mx} ${b + lead - 4} ${mx} ${b + lead + 10}`;
      }),
    });
  }, []);

  useEffect(() => {
    draw();
    const el = rowsRef.current;
    if (!el || typeof ResizeObserver === "undefined") return;
    const ro = new ResizeObserver(draw);
    ro.observe(el);
    document.fonts?.ready.then(draw);
    return () => ro.disconnect();
  }, [draw]);

  const cur = STOPS[selected];
  const curSide = isSide(cur);

  return (
    <section id="journey" className="panel-wrap">
      <div className="panel glass">
        <div className="wrap" style={{ maxWidth: 1080 }}>
          <Reveal>
            <span className="eyebrow s-3"><i aria-hidden="true" />04 · journey</span>
            <h2 className="h2">my journey so far</h2>
            <p className="lede">every role. every degree. every stop in my life, all laid out.</p>
            <span className="hint">↳ click a stop to see what happened</span>
          </Reveal>

          <div className="transit">
            <div className="transit-map">
              <div className="transit-key">
                <div className="key main">
                  <Sign side={false} />
                  <div><b>Main line</b><span>study and work</span></div>
                </div>
                <div className="key side">
                  <Sign side />
                  <div><b>Side quest line</b><span>extra-curriculars</span></div>
                </div>
              </div>

              <div className="transit-heads" aria-hidden="true">
                <span />
                <Sign side={false} size="sm" />
                <Sign side size="sm" />
                <span className="cap">{JOURNEY[0].year} → next</span>
              </div>

              <div className="transit-rows" ref={rowsRef}>
                {paths && (
                  <svg className="transit-lines" aria-hidden="true">
                    {paths.branches.map((d) => <g key={d}>{gel(d, "#c65fa6", 7)}</g>)}
                    {gel(paths.main, "#2fa9db", 10)}
                    <path d={paths.next} fill="none" stroke="#7486ec" strokeWidth={5} strokeDasharray="2 8" strokeLinecap="round" />
                  </svg>
                )}
                <ol className="transit-stops" aria-label="Journey stops">
                  {STOPS.map((s, k) => (
                    <li key={s.year + s.title + (s.where ?? "")} className={`transit-row ${s.zone ? "zone" : ""}`}>
                      <span className="transit-yr">{s.zone ? s.year : ""}</span>
                      <button
                        type="button"
                        className={`transit-stop ${isSide(s) ? "side" : "main"} ${s.status}`}
                        aria-pressed={k === selected}
                        onClick={() => setSelected(k)}
                      >
                        <span className="transit-dot" ref={(el) => { dotRefs.current[k] = el; }} />
                        <span className="transit-name">
                          <span className="t">{s.title}</span>
                          {isSide(s) && <span className="tag">side quest</span>}
                          <span className="sr-only">, {isSide(s) ? "side quest line" : "main line"}, {STATUS[s.status]}</span>
                        </span>
                      </button>
                    </li>
                  ))}
                </ol>
              </div>
            </div>

            <div aria-live="polite">
              <div key={selected} className={`ticket ${cur.status}`}>
                <div className="ticket-main">
                  <div className="ticket-line">
                    <Sign side={curSide} size="sm" />
                    <span>{curSide ? "side quest line" : "main line"} · stop {pad(selected + 1)}</span>
                  </div>
                  <h3>{cur.title}</h3>
                  {cur.where && (
                    <dl className="ticket-facts">
                      <div><dt>platform</dt><dd>{cur.where}</dd></div>
                    </dl>
                  )}
                  <dl className="ticket-facts">
                    <div><dt>when</dt><dd>{cur.when ?? cur.year}</dd></div>
                    <div><dt>status</dt><dd>{STATUS[cur.status]}</dd></div>
                  </dl>
                  {cur.description && <p className="ticket-desc">{cur.description}</p>}
                  <div className="ticket-barcode" aria-hidden="true" />
                </div>
                <div className="ticket-stub" aria-hidden="true">
                  <span>year</span>
                  <b>{cur.year === "NEXT" ? "→" : `’${cur.year.slice(2)}`}</b>
                  <span>admit one</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
