"use client";

/*
 * A glass bubble with a link inside: the same glass as the portrait (fogGlass.ts, bending the page
 * behind it at the rim) but clear, with its label floating inside. It drifts on its own, can be
 * dragged and flung like the portrait, and clicked (or Enter) it bursts into droplets and carries
 * you down to its section, then blows back up a moment later.
 *
 * On touch screens, or without WebGL2, it's a CSS glass bubble with the same label and the same pop.
 */

import { useEffect, useRef, useState, type CSSProperties } from "react";
import { dragScrollTo } from "./ui";
import { createFogGlass, GLASS_IN, GLASS_MARGIN, paintBackdrop, type FogGlass } from "@/lib/liquid/fogGlass";
import { liquid } from "@/lib/liquid/store";
import { clamp, damp, onTick } from "@/lib/liquid/ticker";

type Props = {
  id: string; // the section it goes to
  lines: string[]; // the label, a word or two a line
  ink: string; // the label's colour
  seed: number; // so two bubbles don't drift in step
  className?: string;
  style?: CSSProperties;
};

const POP_MS = 320;
const BACK_MS = 2200;

export default function GlassBubble({ id, lines, ink, seed, className = "", style }: Props) {
  const wrap = useRef<HTMLAnchorElement>(null);
  const body = useRef<HTMLSpanElement>(null);
  const cv = useRef<HTMLCanvasElement>(null);
  const label = useRef<HTMLSpanElement>(null);
  const popRef = useRef<() => void>(() => {});
  const movedRef = useRef(false);
  const [gl, setGl] = useState(false);

  useEffect(() => {
    const el = wrap.current!;
    const bd = body.current!;
    const gcv = cv.current!;
    let gx: FogGlass | null = null;
    if (window.matchMedia("(pointer: fine)").matches) gx = createFogGlass(gcv);
    setGl(!!gx);
    const scene = document.createElement("canvas");
    const sg = scene.getContext("2d")!;

    // Drag and fling, as the portrait does.
    const drag = { on: false, id: -1, sx: 0, sy: 0, px: 0, py: 0, ox: 0, oy: 0, vx: 0, vy: 0, dx: 0, dy: 0 };
    const down = (e: PointerEvent) => {
      if (!e.isPrimary || e.button > 0) return;
      el.setPointerCapture(e.pointerId);
      drag.on = true;
      drag.id = e.pointerId;
      drag.sx = e.clientX - drag.ox;
      drag.sy = e.clientY - drag.oy;
      drag.dx = e.clientX;
      drag.dy = e.clientY;
      drag.px = drag.ox;
      drag.py = drag.oy;
      movedRef.current = false;
    };
    const move = (e: PointerEvent) => {
      if (!drag.on || e.pointerId !== drag.id) return;
      if (!movedRef.current && Math.hypot(e.clientX - drag.dx, e.clientY - drag.dy) > 6) {
        movedRef.current = true;
        el.classList.add("is-grabbed");
        liquid.dragging = true;
      }
      if (!movedRef.current) return;
      drag.px = e.clientX - drag.sx;
      drag.py = e.clientY - drag.sy;
    };
    const up = (e: PointerEvent) => {
      if (e.pointerId !== drag.id) return;
      drag.on = false;
      drag.id = -1;
      el.classList.remove("is-grabbed");
      liquid.dragging = false;
    };
    el.addEventListener("pointerdown", down);
    el.addEventListener("pointermove", move);
    el.addEventListener("pointerup", up);
    el.addEventListener("pointercancel", up);

    // The burst: swell and vanish, droplets fly off, then the page is carried to the section.
    let popAt = -1;
    popRef.current = () => {
      if (popAt >= 0) return;
      if (liquid.reducedMotion) {
        dragScrollTo(id);
        return;
      }
      popAt = performance.now();
      el.classList.add("is-popping");
      const n = 11;
      for (let i = 0; i < n; i++) {
        const d = document.createElement("i");
        d.className = "bubble-drop";
        const a = (i / n) * Math.PI * 2 + Math.random() * 0.5;
        const r = 0.55 + Math.random() * 0.5;
        d.style.setProperty("--dx", `${(Math.cos(a) * r * 100).toFixed(1)}%`);
        d.style.setProperty("--dy", `${(Math.sin(a) * r * 100 + 30).toFixed(1)}%`);
        d.style.setProperty("--s", (0.5 + Math.random() * 0.9).toFixed(2));
        bd.appendChild(d);
        window.setTimeout(() => d.remove(), 900);
      }
      window.setTimeout(() => dragScrollTo(id), 180);
    };

    let wx = 0;
    let wy = 0;
    const stop = onTick((time, dt) => {
      // drag, glide, stay
      const ox = drag.ox;
      const oy = drag.oy;
      if (drag.on && movedRef.current) {
        drag.ox = damp(drag.ox, drag.px, 24, dt);
        drag.oy = damp(drag.oy, drag.py, 24, dt);
        drag.vx = dt ? (drag.ox - ox) / dt : 0;
        drag.vy = dt ? (drag.oy - oy) / dt : 0;
      } else {
        const fr = Math.exp(-(liquid.reducedMotion ? 30 : 3.2) * dt);
        drag.vx *= fr;
        drag.vy *= fr;
        drag.ox += drag.vx * dt;
        drag.oy += drag.vy * dt;
      }
      const r = el.getBoundingClientRect();
      const size = r.width;
      if (!size) return;
      if (drag.on || Math.hypot(drag.vx, drag.vy) > 2) {
        const minX = -r.left - size * 0.1;
        const maxX = window.innerWidth - r.left - size * 0.9;
        const minY = -r.top - size * 0.1;
        const maxY = window.innerHeight - r.top - size * 0.9;
        if (drag.ox < minX || drag.ox > maxX) drag.vx *= -0.5;
        if (drag.oy < minY || drag.oy > maxY) drag.vy *= -0.5;
        drag.ox = clamp(drag.ox, minX, Math.max(minX, maxX));
        drag.oy = clamp(drag.oy, minY, Math.max(minY, maxY));
      }
      if (!liquid.reducedMotion) {
        wx = 9 * (Math.sin(time * 0.5 + seed) + 0.5 * Math.sin(time * 0.83 + seed * 2.1));
        wy = 11 * (Math.sin(time * 0.41 + seed * 1.7) + 0.5 * Math.sin(time * 0.67 + seed));
      }

      // the burst, and blowing back up
      let pop = 0;
      let grow = 1;
      if (popAt >= 0) {
        const t = performance.now() - popAt;
        pop = clamp(t / POP_MS);
        if (t > BACK_MS) {
          // blown back up where it started
          if (pop >= 1 && !el.classList.contains("is-back")) {
            drag.ox = drag.oy = drag.vx = drag.vy = 0;
            el.classList.remove("is-popping");
            el.classList.add("is-back");
          }
          const k = clamp((t - BACK_MS) / 650);
          pop = 0;
          grow = k < 1 ? 0.15 + 0.85 * (1 - Math.pow(1 - k, 3)) + Math.sin(k * Math.PI) * 0.08 : 1;
          if (k >= 1) {
            popAt = -1;
            el.classList.remove("is-back");
          }
        }
      }

      const speed = Math.hypot(drag.vx, drag.vy);
      const st = liquid.reducedMotion ? 0 : Math.min(speed / 2600, 0.25);
      const ang = Math.atan2(drag.vy, drag.vx);
      bd.style.transform =
        `translate3d(${(drag.ox + wx).toFixed(2)}px,${(drag.oy + wy).toFixed(2)}px,0) scale(${grow.toFixed(4)}) ` +
        `rotate(${ang.toFixed(3)}rad) scale(${(1 + st).toFixed(4)},${(1 - st * 0.7).toFixed(4)}) rotate(${(-ang).toFixed(3)}rad)`;

      if (!gx || !liquid.entered) return;
      const x = r.left + drag.ox + wx;
      const y = r.top + drag.oy + wy;
      const sw = size * (1 + 2 * GLASS_MARGIN);
      const sx = x - size * GLASS_MARGIN;
      const sy = y - size * GLASS_MARGIN;
      if (sx > window.innerWidth || sy > window.innerHeight || sx + sw < 0 || sy + sw < 0) return;
      const n = Math.max(32, Math.min(640, Math.round(sw * Math.min(devicePixelRatio, 2))));
      if (gcv.width !== n) gcv.width = gcv.height = scene.width = scene.height = n;
      paintBackdrop(sg, sx, sy, sw, n);
      // the label, floating inside
      const lb = label.current;
      if (lb && pop < 1) {
        const R = (n / 2) * GLASS_IN;
        const cs = getComputedStyle(lb);
        const fs = R * 0.3;
        sg.save();
        sg.translate(n / 2, n / 2);
        sg.rotate(((seed % 2 ? 1 : -1) * 7 * Math.PI) / 180);
        sg.font = `800 ${fs.toFixed(1)}px ${cs.fontFamily}`;
        sg.textAlign = "center";
        sg.textBaseline = "middle";
        sg.fillStyle = ink;
        const lh = fs * 1.08;
        lines.forEach((t, i) => sg.fillText(t, 0, (i - (lines.length - 1) / 2) * lh));
        sg.restore();
      }
      gx.render(scene, null, false, pop);
    }, 62);

    return () => {
      stop();
      el.removeEventListener("pointerdown", down);
      el.removeEventListener("pointermove", move);
      el.removeEventListener("pointerup", up);
      el.removeEventListener("pointercancel", up);
      liquid.dragging = false;
      gx?.dispose();
    };
  }, [id, ink, lines, seed]);

  return (
    <a
      ref={wrap}
      href={`#${id}`}
      className={`glass-bubble${gl ? " is-gl" : ""} ${className}`}
      style={{ ...style, "--bubble-ink": ink } as CSSProperties}
      aria-label={`${lines.join(" ")}: go to that section`}
      draggable={false}
      onClick={(e) => {
        e.preventDefault();
        if (movedRef.current) {
          movedRef.current = false;
          return;
        }
        popRef.current();
      }}
    >
      <span className="bubble-body" ref={body}>
        <span className="bubble-css" aria-hidden="true" />
        <canvas className="bubble-gl" ref={cv} aria-hidden="true" />
        <span className="bubble-label" ref={label} aria-hidden="true">
          {lines.map((l) => (
            <span key={l}>{l}</span>
          ))}
        </span>
      </span>
    </a>
  );
}
