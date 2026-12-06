"use client";

/*
 * Certifications: a list on the left and one glass panel on the right that shows the chosen
 * certificate. On narrow screens the panel opens in place, under the certificate you tapped.
 *
 * (The old version grew the clicked card to two columns, which pushed it onto a new row and
 * reshuffled the grid, so the details seemed to jump away from where you clicked.)
 */

import { useState, type CSSProperties } from "react";
import Glass from "../Glass";
import { ArrowOut, SectionHead, useMedia } from "../ui";
import { CERTS, type Cert } from "@/lib/portfolio";

export default function Certs() {
  const wide = useMedia("(min-width: 900px)");
  // Wide screens always show one certificate; narrow ones start with all of them closed.
  const [picked, setPicked] = useState<string | null>(null);
  const current = picked ?? (wide ? CERTS[0].id : null);
  const cert = CERTS.find((c) => c.id === current) ?? null;

  const choose = (id: string) => setPicked(!wide && current === id ? null : id);

  return (
    <section id="certs" className="section certs" data-palette="certs">
      <SectionHead title="always learning">
        <p>{CERTS.length} certificates and memberships, newest first. Pick one to see what it covered.</p>
      </SectionHead>

      <div className="cert-layout">
        <ul className="cert-list">
          {CERTS.map((c, i) => {
            const isOpen = current === c.id;
            return (
              <li key={c.id} className="blob-reveal" data-reveal style={{ "--i": Math.min(i, 6) } as CSSProperties}>
                <Glass className={`cert-row${isOpen ? " is-open" : ""}`} tint={isOpen ? 0.5 : 0.22}>
                  <button
                    type="button"
                    className="cert-head"
                    aria-expanded={isOpen}
                    aria-controls={wide ? "cert-panel" : `cert-${c.id}`}
                    onClick={() => choose(c.id)}
                  >
                    <span className={`tone tone-${c.tone}`} aria-hidden="true" />
                    <span className="cert-title">{c.title}</span>
                    <span className="cert-sub">
                      {c.artist} · {c.date}
                    </span>
                    <svg className="cert-chev" viewBox="0 0 16 16" width="14" height="14" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
                      <path d="m6 3 5 5-5 5" />
                    </svg>
                  </button>
                </Glass>
                {!wide && isOpen && (
                  <Glass className="cert-panel is-inline" tint={0.34} id={`cert-${c.id}`}>
                    <CertDetail cert={c} />
                  </Glass>
                )}
              </li>
            );
          })}
        </ul>

        {wide && cert && (
          <div className="cert-aside">
            <Glass className="cert-panel" tint={0.34} strength={1} id="cert-panel" aria-live="polite">
              <CertDetail key={cert.id} cert={cert} big />
            </Glass>
          </div>
        )}
      </div>
    </section>
  );
}

function CertDetail({ cert: c, big }: { cert: Cert; big?: boolean }) {
  return (
    <div className="cert-detail">
      <p className="cert-detail-meta">
        <span className={`tone tone-${c.tone}`} aria-hidden="true" />
        {c.artist} · {c.date}
      </p>
      {big && <h3>{c.title}</h3>}
      {c.description && <p className="cert-desc">{c.description}</p>}
      <p className="cert-label">{c.tracksLabel}</p>
      <ul className="cert-tracks">
        {c.tracks.map((t) => (
          <li key={t.name}>{t.name}</li>
        ))}
      </ul>
      <div className="cert-foot">
        {c.credentialId && (
          <span className="cert-id">
            Credential ID <b>{c.credentialId}</b>
          </span>
        )}
        {c.verify ? (
          <Glass
            as="a"
            href={c.verify}
            target="_blank"
            rel="noreferrer"
            className="btn btn-solid"
            radius="pill"
            tint={0.7}
            warp={0.45}
            aria-label={`Verify ${c.title} (opens in a new tab)`}
          >
            verify credential
            <ArrowOut />
          </Glass>
        ) : (
          <span className="cert-noverify">No public verification link</span>
        )}
      </div>
    </div>
  );
}
