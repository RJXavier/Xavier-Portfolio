"use client";

import { useEffect, useRef, useState } from "react";
import { MILESTONES, type Receipt } from "@/lib/portfolio";
import Reveal from "./Reveal";
import { trapTab } from "@/lib/motion";

const TILTS = ["-2deg", "1.5deg", "-1deg", "2deg", "-1.5deg", "1deg"];
const DROPS = ["0px", "20px", "0px", "12px", "0px", "18px"];

function ReceiptModal({ r, index, onClose }: { r: Receipt; index: number; onClose: () => void }) {
  const closeRef = useRef<HTMLButtonElement | null>(null);
  const modalRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const opener = document.activeElement as HTMLElement | null;
    closeRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") return onClose();
      trapTab(e, modalRef.current); // keep Tab inside the popup
    };
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
      opener?.focus();
    };
  }, [onClose]);

  return (
    <div className="modal-back" onClick={onClose}>
      <div ref={modalRef} className="modal" role="dialog" aria-modal="true" aria-labelledby="receipt-title" onClick={(e) => e.stopPropagation()}>
        <button ref={closeRef} type="button" className="gel small pink close" onClick={onClose}>
          close ✕
        </button>
        <p style={{ margin: 0 }}>{r.store.toUpperCase()}</p>
        <p style={{ margin: 0, color: "var(--pink-deep)" }}>*** RECEIPT {String(index + 1).padStart(2, "0")} ***</p>
        <h2 id="receipt-title">{r.title}</h2>
        <p style={{ margin: 0, display: "flex", justifyContent: "space-between" }}>
          <span>{r.line[0]}</span>
          <span>{r.line[1]}</span>
        </p>
        <p className="story">{r.story}</p>
        {r.link && (
          <a className="gel small" href={r.link.href} target="_blank" rel="noreferrer">
            {r.link.label} →
          </a>
        )}
        <p className="thanks">THANK YOU FOR VISITING ✦</p>
      </div>
    </div>
  );
}

export default function Milestones() {
  const [open, setOpen] = useState<number | null>(null);

  return (
    <section id="milestones" className="panel-wrap">
      <div className="panel glass receipts-panel">
        <div className="wrap center">
          <Reveal>
            <span className="eyebrow s-5"><i aria-hidden="true" />06 · milestones</span>
            <h2 className="h2">
              my milestones.
            </h2>
            <p className="lede">awards and wins, and i got receipts for all of &apos;em.</p>
          </Reveal>
        </div>
        <div className="receipt-row" tabIndex={0} aria-label="Milestones, scroll sideways for more">
          {MILESTONES.map((r, i) => (
            <div key={r.id} className="receipt" style={{ ["--tilt" as string]: TILTS[i % TILTS.length], ["--drop" as string]: DROPS[i % DROPS.length] }}>
              <p className="store">{r.store}</p>
              <p className="no">*** RECEIPT {String(i + 1).padStart(2, "0")} ***</p>
              <p className="item">{r.title}</p>
              <p className="line">
                <span>{r.line[0]}</span>
                <span aria-hidden="true" />
                <span>{r.line[1]}</span>
              </p>
              <button type="button" className="open-btn" onClick={() => setOpen(i)}>
                open ↗<span className="sr-only"> {r.title}</span>
              </button>
            </div>
          ))}
        </div>
      </div>
      {open !== null && <ReceiptModal r={MILESTONES[open]} index={open} onClose={() => setOpen(null)} />}
    </section>
  );
}
