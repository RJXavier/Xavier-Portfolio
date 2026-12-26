"use client";

/*
 * Work: the section pins to the screen and vertical scrolling slides a track of glass cards
 * sideways. Cards swell as they pass the middle and lean with scroll speed. On narrow screens it
 * becomes a normal swipeable row. Clicking a card flips it open (ProjectFlip.tsx).
 */

import { useEffect, useMemo, useRef, useState, type CSSProperties } from "react";
import Glass from "../Glass";
import ProjectFlip from "../ProjectFlip";
import { ArrowOut, SectionHead, SlidingPill } from "../ui";
import { LATEST_COUNT, PROJECT_FILTERS, PROJECTS, type Project } from "@/lib/portfolio";
import { liquid } from "@/lib/liquid/store";
import { clamp, damp, onTick } from "@/lib/liquid/ticker";

type FilterId = (typeof PROJECT_FILTERS)[number]["id"];

const CATEGORY_LABEL: Record<string, string> = {
  apps: "app",
  games: "game",
  ai: "ai",
  web: "web",
  papers: "paper",
};

function pick(filter: FilterId): Project[] {
  if (filter === "all") return PROJECTS;
  if (filter === "latest") return [...PROJECTS].sort((a, b) => Number(b.year ?? 0) - Number(a.year ?? 0)).slice(0, LATEST_COUNT);
  return PROJECTS.filter((p) => p.categories.includes(filter));
}

function Shot({ p }: { p: Project }) {
  if (p.screens?.length) {
    return (
      <div className="shot-phones">
        {p.screens.slice(0, 2).map((src, i) => (
          // eslint-disable-next-line @next/next/no-img-element
          <img key={src} src={src} alt={i === 0 ? `${p.title} app screens` : ""} width={540} height={1200} loading="lazy" decoding="async" />
        ))}
      </div>
    );
  }
  if (p.image) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        className={p.imageFit === "contain" ? "is-contain" : undefined}
        src={p.image}
        alt={`${p.title} screenshot`}
        width={1280}
        height={800}
        loading="lazy"
        decoding="async"
      />
    );
  }
  return <span className={`shot-empty tone-${p.tone}`} />;
}

export default function Projects() {
  const [filter, setFilter] = useState<FilterId>("latest");
  const list = useMemo(() => pick(filter), [filter]);
  const section = useRef<HTMLElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const bar = useRef<HTMLDivElement>(null);
  const [count, setCount] = useState(1);
  const countRef = useRef(1);
  const [open, setOpen] = useState<{ p: Project; from: HTMLElement } | null>(null);

  // Size the section so its scroll length equals the track's overflow.
  useEffect(() => {
    const size = () => {
      const s = section.current;
      const t = track.current;
      if (!s || !t) return;
      if (window.innerWidth < 820 || liquid.reducedMotion) {
        s.style.height = "";
        return;
      }
      const overflow = Math.max(0, t.scrollWidth - window.innerWidth);
      s.style.height = `${overflow + window.innerHeight * 1.15}px`;
    };
    size();
    const t = window.setTimeout(size, 400);
    window.addEventListener("resize", size);
    return () => {
      window.clearTimeout(t);
      window.removeEventListener("resize", size);
    };
  }, [list]);

  useEffect(() => {
    let x = 0;
    let lean = 0;
    return onTick((_, dt) => {
      const s = section.current;
      const t = track.current;
      if (!s || !t) return;
      const pinned = window.innerWidth >= 820 && !liquid.reducedMotion;
      const vw = window.innerWidth;
      if (pinned) {
        const rect = s.getBoundingClientRect();
        const span = s.offsetHeight - window.innerHeight;
        const p = span > 0 ? clamp(-rect.top / span) : 0;
        const overflow = Math.max(0, t.scrollWidth - vw);
        x = damp(x, -p * overflow, 12, dt);
        lean = damp(lean, clamp(liquid.velocity / 2200, -1, 1), 5, dt);
        t.style.transform = `translate3d(${x.toFixed(2)}px,0,0)`;
        if (bar.current) bar.current.style.transform = `scaleX(${Math.max(0.04, p)})`;
      } else {
        t.style.transform = "";
      }
      // Cards near the middle of the screen swell; all of them lean with scroll speed.
      const cards = t.children;
      let nearest = 0;
      let best = Infinity;
      for (let i = 0; i < cards.length; i++) {
        const c = cards[i] as HTMLElement;
        const r = c.getBoundingClientRect();
        const d = (r.left + r.width / 2 - vw / 2) / vw;
        if (Math.abs(d) < best) {
          best = Math.abs(d);
          nearest = i;
        }
        if (!pinned) {
          c.style.transform = "";
          continue;
        }
        const scale = 1 - Math.min(Math.abs(d), 1) * 0.1;
        const y = lean * 22 * (i % 2 ? 1 : -1) + Math.abs(d) * 34;
        c.style.transform = `translate3d(0,${y.toFixed(2)}px,0) scale(${scale.toFixed(4)})`;
      }
      if (nearest + 1 !== countRef.current) {
        countRef.current = nearest + 1;
        setCount(nearest + 1);
      }
    });
  }, []);

  return (
    <section id="projects" ref={section} className="projects" data-palette="projects">
      <div className="projects-pin">
        <div className="projects-head">
          <SectionHead title="things i've built" />
          <div className="projects-controls">
            <SlidingPill
              items={PROJECT_FILTERS.map((f) => ({ id: f.id, label: f.label }))}
              active={filter}
              onPick={(id) => setFilter(id)}
              className="filters"
              label="Filter projects"
            />
            <p className="projects-count" aria-live="polite">
              <b>{String(count).padStart(2, "0")}</b> / {String(list.length).padStart(2, "0")}
            </p>
          </div>
        </div>

        <div className="projects-track" ref={track}>
          {list.map((p, i) => (
            <article key={`${filter}-${p.id}`} className="project" data-glass-fade style={{ "--i": i } as CSSProperties}>
              <Glass className="project-card" tint={0.26} strength={0.9}>
                <div className={`project-shot tone-wash-${p.tone}${p.screens ? " has-phones" : ""}`}>
                  <Shot p={p} />
                  {p.badge && <span className="project-badge">{p.badge}</span>}
                  <span className="project-turn" aria-hidden="true">
                    <svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M4 12a8 8 0 0 1 14-5.3L20 9M20 4v5h-5M20 12a8 8 0 0 1-14 5.3L4 15M4 20v-5h5" />
                    </svg>
                    flip
                  </span>
                </div>
                <div className="project-body">
                  <div className="project-meta">
                    {p.year && <span className="project-year">{p.year}</span>}
                    {p.categories.map((c) => (
                      <span key={c} className="project-cat">
                        {CATEGORY_LABEL[c]}
                      </span>
                    ))}
                  </div>
                  {/* The button's hit area is stretched over the whole card in CSS. */}
                  <h3>
                    <button
                      type="button"
                      className="project-open"
                      aria-haspopup="dialog"
                      onClick={(e) => setOpen({ p, from: e.currentTarget.closest<HTMLElement>(".project-card")! })}
                    >
                      {p.title}
                      <span className="sr-only">, see details</span>
                    </button>
                  </h3>
                  <p className="project-summary">{p.summary}</p>
                  <p className="project-stack">{p.stack}</p>
                  <div className="project-foot">
                    <p className="project-role">{p.role}</p>
                    <div className="project-links">
                      {p.links.map((l) => (
                        <Glass
                          key={l.href}
                          as="a"
                          href={l.href}
                          target="_blank"
                          rel="noreferrer"
                          className="btn btn-small"
                          radius="pill"
                          tint={0.5}
                          warp={0.4}
                          aria-label={`${l.label} for ${p.title} (opens in a new tab)`}
                        >
                          {l.label}
                          <ArrowOut />
                        </Glass>
                      ))}
                    </div>
                  </div>
                </div>
              </Glass>
            </article>
          ))}
        </div>

        <div className="projects-progress" aria-hidden="true">
          <Glass className="projects-progress-track" radius="pill" tint={0.2}>
            <div className="projects-progress-fill" ref={bar} />
          </Glass>
        </div>
      </div>

      {open && <ProjectFlip key={open.p.id} p={open.p} from={open.from} media={<Shot p={open.p} />} onClosed={() => setOpen(null)} />}
    </section>
  );
}
