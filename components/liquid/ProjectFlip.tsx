"use client";

/*
 * A project's card, flipped open. The card you clicked lifts off the row, turns over and grows into
 * a bigger one with the whole story on its back; closing plays the same move in reverse.
 *
 * It's a native modal <dialog>, so the page behind is out of reach, Escape closes it, and focus goes
 * back to the card. The front is a copy of the real card (which hides meanwhile). Both faces are laid
 * out at their own size and stretched to match while turning, so nothing reflows mid-flip, and once
 * it lands the back drops out of 3D so its text is sharp and scrolls normally.
 */

import { useEffect, useRef } from "react";
import { ArrowOut } from "./ui";
import { liquid } from "@/lib/liquid/store";
import type { Project } from "@/lib/portfolio";

const EASE = "cubic-bezier(.5,.05,.15,1)";

export default function ProjectFlip({ p, from, media, onClosed }: { p: Project; from: HTMLElement; media: React.ReactNode; onClosed: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const veil = useRef<HTMLDivElement>(null);
  const card = useRef<HTMLDivElement>(null);
  const front = useRef<HTMLDivElement>(null);
  const back = useRef<HTMLDivElement>(null);
  const close = useRef(() => {});
  const closed = useRef(onClosed);
  closed.current = onClosed;

  useEffect(() => {
    const d = dialog.current!;
    const c = card.current!;
    const f = front.current!;
    const root = document.documentElement;
    const still = liquid.reducedMotion;
    let gone = false;
    let closing = false;
    let anims: Animation[] = [];

    const w = from.offsetWidth;
    const h = from.offsetHeight;
    const copy = from.cloneNode(true) as HTMLElement;
    copy.inert = true;
    f.style.cssText = `width:${w}px;height:${h}px;margin:${-h / 2}px 0 0 ${-w / 2}px`;
    f.append(copy);

    root.classList.add("is-locked");
    d.showModal();
    from.style.visibility = "hidden";

    /** Plays the turn between the card in the row and the open one. */
    const turn = (opening: boolean) => {
      c.classList.remove("is-open");
      const a = from.getBoundingClientRect();
      const b = c.getBoundingClientRect();
      const dx = a.left + a.width / 2 - (b.left + b.width / 2);
      const dy = a.top + a.height / 2 - (b.top + b.height / 2);
      const opts: KeyframeAnimationOptions = {
        duration: still ? 1 : opening ? 850 : 650,
        easing: EASE,
        fill: "both",
        direction: opening ? "normal" : "reverse",
      };
      anims = [
        c.animate({ transform: [`translate3d(${dx}px,${dy}px,0) rotateY(0deg)`, "translate3d(0,0,0) rotateY(180deg)"] }, opts),
        f.animate({ transform: [`scale(${a.width / w},${a.height / h})`, `scale(${b.width / w},${b.height / h})`] }, opts),
        back.current!.animate({ transform: [`rotateY(180deg) scale(${a.width / b.width},${a.height / b.height})`, "rotateY(180deg) scale(1)"] }, opts),
        veil.current!.animate({ opacity: [0, 1] }, opts),
      ];
      return Promise.all(anims.map((x) => x.finished));
    };
    const settle = () => {
      c.classList.add("is-open");
      anims.forEach((x) => x.cancel());
      anims = [];
    };

    turn(true).then(() => !gone && !closing && settle(), () => {});
    close.current = () => {
      if (closing) return;
      closing = true;
      // Closed mid-turn, it just turns back from where it is.
      const midway = anims.length > 0;
      if (midway) anims.forEach((x) => x.reverse());
      (midway ? Promise.all(anims.map((x) => x.finished)) : turn(false)).then(() => !gone && closed.current(), () => {});
    };

    return () => {
      gone = true;
      anims.forEach((x) => x.cancel());
      copy.remove();
      from.style.visibility = "";
      root.classList.remove("is-locked");
      d.close();
      // By now the dialog has left the page, so the browser can't hand focus back itself.
      from.querySelector<HTMLElement>(".project-open")?.focus({ preventScroll: true });
    };
  }, [from]);

  const { about, did, tools, facts } = p.details;
  const titleId = `flip-${p.id}`;
  return (
    <dialog
      ref={dialog}
      className="flip"
      aria-labelledby={titleId}
      onCancel={(e) => {
        e.preventDefault();
        close.current();
      }}
    >
      <div className="flip-veil" ref={veil} onClick={() => close.current()} />
      <div className="flip-card" ref={card}>
        <div className="flip-front" ref={front} aria-hidden="true" />
        <div className="flip-back" ref={back}>
          <button type="button" className="flip-close" onClick={() => close.current()} aria-label="Close" autoFocus>
            <svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round">
              <path d="m4 4 8 8M12 4l-8 8" />
            </svg>
          </button>
          <div className="flip-scroll" tabIndex={0} role="region" aria-labelledby={titleId}>
            <div className="flip-side">
              <div className={`project-shot tone-wash-${p.tone}${p.screens ? " has-phones" : ""}`}>{media}</div>
              {facts && (
                <dl className="flip-facts">
                  {facts.map((x) => (
                    <div key={x.label}>
                      <dt>{x.label}</dt>
                      <dd>{x.value}</dd>
                    </div>
                  ))}
                </dl>
              )}
            </div>
            <div className="flip-main">
              <p className="flip-meta">
                {p.year && `${p.year} · `}
                {p.role}
              </p>
              <h3 id={titleId}>{p.title}</h3>
              <h4>what it is</h4>
              <p>{about}</p>
              <h4>what i did</h4>
              <ul className="flip-did">
                {did.map((x) => (
                  <li key={x}>{x}</li>
                ))}
              </ul>
              <h4>what i used</h4>
              <ul className="flip-tools">
                {tools.map((x) => (
                  <li key={x}>{x}</li>
                ))}
              </ul>
              <div className="flip-links">
                {p.links.map((l) => (
                  <a key={l.href} href={l.href} target="_blank" rel="noreferrer" aria-label={`${l.label} for ${p.title} (opens in a new tab)`}>
                    {l.label}
                    <ArrowOut />
                  </a>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </dialog>
  );
}
