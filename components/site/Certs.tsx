"use client";

import { useState } from "react";
import { CERTS, type Cert } from "@/lib/portfolio";
import Reveal from "./Reveal";

function CaseArt({ c }: { c: Cert }) {
  return (
    <div className="cd-case">
      <span className="cd-rings" aria-hidden="true" />
      {c.date && <span className="cd-badge">{c.date.toUpperCase()}</span>}
      <div className="cd-text">
        <p className="cd-artist">{c.artist}</p>
        <p className="cd-title">{c.title}</p>
      </div>
      <span className="cd-barcode" aria-hidden="true" />
      <p className="cd-meta">
        {c.tracks.length} {c.tracks.length === 1 ? "TRACK" : "TRACKS"}
      </p>
    </div>
  );
}

export default function Certs() {
  const [selected, setSelected] = useState(CERTS[0].id);
  const current = CERTS.find((c) => c.id === selected) ?? CERTS[0];

  return (
    <section id="certs" className="panel-wrap">
      <div className="panel glass certs-panel">
        <div className="wrap">
          <Reveal>
            <span className="eyebrow s-4"><i aria-hidden="true" />05 · certs</span>
            <h2 className="h2">my certifications</h2>
            <p className="lede">
              my certificates, collected like CDs. go ahead, play one.
            </p>
            <span className="hint">↳ click a case to load it</span>
          </Reveal>

          {/* Announce just the newly loaded certificate's name, not the whole track list. */}
          <p className="sr-only" aria-live="polite">
            Now showing: {current.title}
          </p>
          <div className={`feature tone-${current.tone}`}>
            <div className="cd-stage">
              <span key={current.id} className="disc" aria-hidden="true" />
              <CaseArt c={current} />
            </div>
            <div className="tracklist">
              {current.description && <p className="cert-desc">{current.description}</p>}
              <h3>{current.tracksLabel}</h3>
              <ol>
                {current.tracks.map((t) => (
                  <li key={t.name}>
                    {t.href ? (
                      <a href={t.href} target="_blank" rel="noreferrer">
                        {t.name} <span aria-hidden="true">↗</span>
                      </a>
                    ) : (
                      t.name
                    )}
                  </li>
                ))}
              </ol>
              {current.credentialId && <p className="cred-id">CREDENTIAL ID · {current.credentialId}</p>}
              {current.verify && (
                <a className="pearl-pill" href={current.verify} target="_blank" rel="noreferrer">
                  verify certificate <span aria-hidden="true">→</span>
                </a>
              )}
            </div>
          </div>

          <div className="shelf">
            {CERTS.map((c) => (
              <button
                key={c.id}
                type="button"
                className={`cd-btn tone-${c.tone}`}
                aria-pressed={c.id === selected}
                onClick={() => setSelected(c.id)}
              >
                <CaseArt c={c} />
              </button>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
