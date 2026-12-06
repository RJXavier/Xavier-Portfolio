"use client";

/*
 * A round sticker you peel off: the splash's "welcome to my portfolio" (peel it to get in), and the
 * hero's "see the work" / "contact me" (peel one to be carried to that section).
 *
 * The peel is real paper folding: grab the sticker and drag, and the part between where you grabbed
 * it and a fold line folds back over, showing its white backing. The fold line is the
 * perpendicular bisector between the grabbed edge point P and where it's been pulled to, Q:
 *   - the stuck part is the sticker clipped to the far side of that line,
 *   - the flap is a copy (the backing) clipped to P's side, then mirrored across the line.
 * Hovering curls up the edge nearest the pointer. Pull it past about halfway and let go (or just
 * click it, or press Enter) and it peels right off and flies away, and `onPeeled` runs; let go
 * earlier and it smooths back down. With `resetAfter`, it sticks itself back on after that long.
 */

import { useEffect, useId, useRef, type CSSProperties, type ReactNode } from "react";
import { liquid } from "@/lib/liquid/store";
import { damp, onTick } from "@/lib/liquid/ticker";

type V = { x: number; y: number };

const RIM = 328; // the length of the rim the text runs round: 2π × 53

// The part of the box [0, size]² on one side of the line through m with normal n (side +1 or -1).
function halfPlane(size: number, m: V, n: V, side: 1 | -1) {
  const pts: V[] = [
    { x: 0, y: 0 },
    { x: size, y: 0 },
    { x: size, y: size },
    { x: 0, y: size },
  ];
  const f = (p: V) => side * ((p.x - m.x) * n.x + (p.y - m.y) * n.y);
  const out: V[] = [];
  pts.forEach((a, i) => {
    const b = pts[(i + 1) % pts.length];
    const fa = f(a);
    const fb = f(b);
    if (fa >= 0) out.push(a);
    if (fa >= 0 !== fb >= 0) {
      const t = fa / (fa - fb);
      out.push({ x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t });
    }
  });
  if (out.length < 3) return "polygon(0 0, 0 0, 0 0)";
  return `polygon(${out.map((p) => `${p.x.toFixed(1)}px ${p.y.toFixed(1)}px`).join(", ")})`;
}

// A four-pointed sparkle, unit size, centred on 0,0.
const SPARK = "M0-1C.12-.12.12-.12 1 0C.12.12.12.12 0 1C-.12.12-.12.12-1 0C-.12-.12-.12-.12 0-1Z";
// Without rim text, a few sparkles sit on the rim instead, each turning on the spot: a big one up
// on the left, a small one down on the right, and a tiny one just off it (in the 140 box).
const MARKS = [
  { x: 33, y: 37, s: 11, d: "7s" },
  { x: 106, y: 101, s: 7, d: "9s" },
  { x: 116, y: 80, s: 3.6, d: "5s" },
];

type Props = {
  /** Text that runs round the rim; without it, the rim gets turning sparkles instead. */
  ring?: string;
  label: ReactNode;
  ariaLabel: string;
  onPeeled: () => void;
  ready?: boolean;
  href?: string;
  className?: string;
  style?: CSSProperties;
  resetAfter?: number;
};

export default function PeelSticker({ ring, label, ariaLabel, onPeeled, ready = true, href, className = "", style, resetAfter }: Props) {
  const ref = useRef<HTMLElement>(null);
  const base = useRef<HTMLSpanElement>(null);
  const ringText = useRef<SVGTextElement>(null);
  const flap = useRef<HTMLSpanElement>(null);
  const id = useId();
  const readyRef = useRef(ready);
  readyRef.current = ready;
  const peeledRef = useRef(onPeeled);
  peeledRef.current = onPeeled;

  // The rim's text is stretched to go once round; a long one would be squeezed until its letters
  // touch, so shrink its type until it fits with some air between the letters.
  useEffect(() => {
    if (!ring) return;
    let live = true;
    document.fonts.ready.then(() => {
      const t = ringText.current;
      const ctx = document.createElement("canvas").getContext("2d");
      if (!live || !t || !ctx) return;
      t.style.fontSize = "";
      const cs = getComputedStyle(t);
      ctx.font = `${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`;
      const natural = ctx.measureText(ring.toUpperCase()).width;
      const room = RIM * 0.84;
      if (natural > room) t.style.fontSize = `${((parseFloat(cs.fontSize) * room) / natural).toFixed(2)}px`;
    });
    return () => {
      live = false;
    };
  }, [ring]);

  useEffect(() => {
    const el = ref.current!;
    // P: the grabbed point on the edge. v: how far it's been pulled (Q - P), and where it's heading.
    let P: V = { x: 0, y: 0 };
    const v: V = { x: 0, y: 0 };
    const vt: V = { x: 0, y: 0 };
    let hover = false;
    let grab: { id: number; x: number; y: number; v0: V } | null = null;
    let done = false;
    let lambda = 14;
    let resetTimer = 0;

    const size = () => el.offsetWidth;
    const local = (e: PointerEvent): V => {
      const r = el.getBoundingClientRect();
      return { x: ((e.clientX - r.left) * size()) / r.width, y: ((e.clientY - r.top) * size()) / r.height };
    };
    // The edge point in the direction of `p` from the centre.
    const edge = (p: V) => {
      const r = size() / 2;
      const dx = p.x - r;
      const dy = p.y - r;
      const d = Math.hypot(dx, dy) || 1;
      return { x: r + (dx / d) * r, y: r + (dy / d) * r };
    };
    // Only the round sticker itself counts, not the corners of its box.
    const inside = (p: V) => Math.hypot(p.x - size() / 2, p.y - size() / 2) <= size() / 2 + 2;
    const curl = () => {
      const r = size() / 2;
      return { x: (r - P.x) * 0.24, y: (r - P.y) * 0.24 };
    };

    // Peel it the rest of the way off, towards where it's being pulled (or across the middle).
    const finish = () => {
      if (done) return;
      done = true;
      el.classList.add("is-peeled");
      const len = Math.hypot(v.x, v.y);
      const r = size() / 2;
      const dir = len > 4 ? { x: v.x / len, y: v.y / len } : { x: (r - P.x) / r, y: (r - P.y) / r };
      vt.x = dir.x * size() * 2.3;
      vt.y = dir.y * size() * 2.3;
      lambda = 7;
      el.style.setProperty("--fly-x", `${(dir.x * 46).toFixed(1)}vmax`);
      el.style.setProperty("--fly-y", `${(dir.y * 46 - 12).toFixed(1)}vmax`);
      peeledRef.current();
      if (resetAfter) {
        resetTimer = window.setTimeout(() => {
          done = false;
          lambda = 14;
          v.x = v.y = vt.x = vt.y = 0;
          el.classList.remove("is-peeled");
          el.classList.add("is-restuck");
          window.setTimeout(() => el.classList.remove("is-restuck"), 800);
        }, resetAfter);
      }
    };

    const over = (e: PointerEvent) => {
      if (grab || done || e.pointerType !== "mouse") return;
      const p = local(e);
      if (!inside(p)) {
        leave();
        return;
      }
      hover = true;
      P = edge(p);
      const c = curl();
      vt.x = c.x;
      vt.y = c.y;
    };
    const leave = () => {
      hover = false;
      if (!grab && !done) vt.x = vt.y = 0;
    };
    const down = (e: PointerEvent) => {
      if (!e.isPrimary || e.button > 0 || done || !readyRef.current) return;
      const p = local(e);
      if (!inside(p)) return;
      if (!hover || Math.hypot(v.x, v.y) < 1) {
        P = edge(p);
        const c = curl();
        v.x = vt.x = c.x;
        v.y = vt.y = c.y;
      }
      grab = { id: e.pointerId, x: p.x, y: p.y, v0: { x: vt.x, y: vt.y } };
      el.setPointerCapture(e.pointerId);
      el.classList.add("is-grabbed");
      liquid.dragging = true;
      e.preventDefault();
    };
    const move = (e: PointerEvent) => {
      if (!grab || e.pointerId !== grab.id) {
        over(e);
        return;
      }
      const p = local(e);
      vt.x = grab.v0.x + p.x - grab.x;
      vt.y = grab.v0.y + p.y - grab.y;
    };
    const up = (e: PointerEvent) => {
      if (!grab || e.pointerId !== grab.id) return;
      const pulled = Math.hypot(vt.x - grab.v0.x, vt.y - grab.v0.y);
      grab = null;
      el.classList.remove("is-grabbed");
      liquid.dragging = false;
      // A click (no real pull) or a pull past about halfway peels it off; less smooths it back.
      if (pulled < 6 || Math.hypot(vt.x, vt.y) > size() * 0.85) finish();
      else if (hover) Object.assign(vt, curl());
      else vt.x = vt.y = 0;
    };
    // Pointer clicks are handled above; a click with no pointer (Enter / Space) peels it too.
    const click = (e: MouseEvent) => {
      e.preventDefault();
      if (e.detail === 0 && readyRef.current) finish();
    };

    el.addEventListener("pointerover", over);
    el.addEventListener("pointermove", move);
    el.addEventListener("pointerleave", leave);
    el.addEventListener("pointerdown", down);
    el.addEventListener("pointerup", up);
    el.addEventListener("pointercancel", up);
    el.addEventListener("click", click);

    let drawn = "";
    const stop = onTick((_, dt) => {
      v.x = damp(v.x, vt.x, liquid.reducedMotion ? 40 : lambda, dt);
      v.y = damp(v.y, vt.y, liquid.reducedMotion ? 40 : lambda, dt);
      const len = Math.hypot(v.x, v.y);
      const key = `${v.x.toFixed(1)},${v.y.toFixed(1)}`;
      if (key === drawn) return;
      drawn = key;
      const b = base.current!;
      const f = flap.current!;
      if (len < 0.6) {
        b.style.clipPath = "";
        f.style.visibility = "hidden";
        return;
      }
      const s = size();
      const n = { x: -v.x / len, y: -v.y / len }; // points back towards P
      const m = { x: P.x + v.x / 2, y: P.y + v.y / 2 }; // the fold line goes through here
      b.style.clipPath = halfPlane(s, m, n, -1);
      f.style.visibility = "visible";
      f.style.clipPath = halfPlane(s, m, n, 1);
      // Mirror across the fold line: x' = x - 2((x - m)·n) n.
      const k = 2 * (m.x * n.x + m.y * n.y);
      f.style.transform = `matrix(${1 - 2 * n.x * n.x}, ${-2 * n.x * n.y}, ${-2 * n.x * n.y}, ${1 - 2 * n.y * n.y}, ${k * n.x}, ${k * n.y})`;
      // Shade the backing darker towards the fold, where it curves.
      f.style.setProperty("--fold", `${(Math.atan2(n.y, n.x) * 180) / Math.PI + 90}deg`);
    });

    return () => {
      stop();
      window.clearTimeout(resetTimer);
      el.removeEventListener("pointerover", over);
      el.removeEventListener("pointermove", move);
      el.removeEventListener("pointerleave", leave);
      el.removeEventListener("pointerdown", down);
      el.removeEventListener("pointerup", up);
      el.removeEventListener("pointercancel", up);
      el.removeEventListener("click", click);
      liquid.dragging = false;
    };
  }, [resetAfter]);

  const Tag = href ? "a" : "button";
  return (
    <Tag
      ref={ref as never}
      {...(href ? { href } : { type: "button" as const })}
      className={`peel-sticker ${className}`}
      style={style}
      aria-label={ariaLabel}
      data-lens
    >
      <span className="peel-base" ref={base}>
        {ring ? (
          <svg viewBox="0 0 140 140" aria-hidden="true">
            <defs>
              <path id={id} d="M70,70 m-53,0 a53,53 0 1,1 106,0 a53,53 0 1,1 -106,0" />
            </defs>
            <text ref={ringText}>
              {/* Stretched to go exactly once round the rim (2π × 53). */}
              <textPath href={`#${id}`} textLength={RIM} lengthAdjust="spacing">
                {ring}
              </textPath>
            </text>
          </svg>
        ) : (
          <svg className="peel-marks" viewBox="0 0 140 140" aria-hidden="true">
            {MARKS.map((m) => (
              <g key={m.x} transform={`translate(${m.x} ${m.y}) scale(${m.s})`}>
                <path className="peel-mark" d={SPARK} style={{ animationDuration: m.d }} />
              </g>
            ))}
          </svg>
        )}
        <span className="peel-label" aria-hidden="true">
          {label}
        </span>
      </span>
      <span className="peel-shadow" aria-hidden="true">
        <span className="peel-flap" ref={flap} />
      </span>
    </Tag>
  );
}
