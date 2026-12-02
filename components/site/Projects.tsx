"use client";

import { useState } from "react";
import { PROJECTS, PROJECT_FILTERS, LATEST_COUNT, type Project } from "@/lib/portfolio";
import Reveal from "./Reveal";

type FilterId = (typeof PROJECT_FILTERS)[number]["id"];

function Camera({ p }: { p: Project }) {
  const [flipped, setFlipped] = useState(false);
  const links = p.links.filter((l) => l.href);
  const pending = p.links.filter((l) => !l.href);

  return (
    <article className={`cam tone-${p.tone} ${flipped ? "flipped" : ""}`}>
      <div className="cam-screen" onClick={() => setFlipped((f) => !f)}>
        <div className="cam-flip">
          <div className="face front" aria-hidden={flipped}>
            {p.image ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={p.image} alt={`Screenshot of ${p.title}`} loading="lazy" />
            ) : (
              <span className="shot-label">[ no screenshot yet ]</span>
            )}
            {p.badge && <span className="badge">{p.badge}</span>}
            {p.year && <span className="year-tag">{p.year}</span>}
          </div>
          <div className="face back" aria-hidden={!flipped}>
            <span className="playback">▶ PLAYBACK</span>
            <p>{p.summary}</p>
            <div className="cam-links" onClick={(e) => e.stopPropagation()}>
              {links.map((l) => (
                <a key={l.label} href={l.href} target="_blank" rel="noreferrer" tabIndex={flipped ? 0 : -1}>
                  {l.label} →
                </a>
              ))}
              {pending.map((l) => (
                <span key={l.label} className="soon">
                  {l.label}: coming soon
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>
      <div className="cam-body">
        <h3>{p.title}</h3>
        <p className="cam-stack">{p.stack}</p>
        <p className="cam-role">{p.role}</p>
      </div>
      <div className="cam-controls">
        <span className="knob" aria-hidden="true" />
        <span className="knob" aria-hidden="true" />
        <button type="button" className="play-btn" aria-pressed={flipped} onClick={() => setFlipped((f) => !f)}>
          {flipped ? "◼ back" : "▶ play"}
          <span className="sr-only"> {p.title} details</span>
        </button>
      </div>
    </article>
  );
}

export default function Projects() {
  const [filter, setFilter] = useState<FilterId>("latest");
  const shown =
    filter === "latest"
      ? PROJECTS.slice(0, LATEST_COUNT)
      : filter === "all"
        ? PROJECTS
        : PROJECTS.filter((p) => p.categories.includes(filter));

  return (
    <section id="projects" className="panel-wrap">
      <div className="panel glass">
        <div className="wrap">
          <Reveal>
            <span className="eyebrow s-2"><i aria-hidden="true" />03 · projects</span>
            <h2 className="h2">my projects</h2>
            <p className="lede">
              each project lives on a little digicam. press play to flip it, check out the code.
            </p>
            <span className="hint">↳ click a camera screen to flip it</span>
          </Reveal>

          <div className="filters" role="group" aria-label="Filter projects">
            {PROJECT_FILTERS.map((f) => (
              <button
                key={f.id}
                type="button"
                className={`chip ${filter === f.id ? "on" : ""}`}
                aria-pressed={filter === f.id}
                onClick={() => setFilter(f.id)}
              >
                {f.label}
                {f.id === "all" && <span className="chip-count">{PROJECTS.length}</span>}
              </button>
            ))}
          </div>

          <div className="cam-grid" key={filter}>
            {shown.map((p, i) => (
              <div key={p.id} className="cam-in" style={{ animationDelay: `${(i % 6) * 60}ms` }}>
                <Camera p={p} />
              </div>
            ))}
          </div>

          <p className="more-gh">
            more experiments (C, C++, C# and Android) live on{" "}
            <a href="https://github.com/RJXavier?tab=repositories" target="_blank" rel="noreferrer">
              my GitHub →
            </a>
          </p>
        </div>
      </div>
    </section>
  );
}
