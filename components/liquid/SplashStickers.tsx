"use client";

/*
 * The splash's role stickers, stuck around the name.
 *
 *  - Drag: grab one and move it anywhere; it swings with the speed it's moved at, and stays where
 *    it's dropped (useDrag).
 *  - Hand-off: on enter each sticker lifts and flies to its own spot on the hero poster. While
 *    they fly, html.handoff hides the hero's copies; html.handoff-done shows them, without their
 *    usual pop-in, the moment these land.
 */

import { useEffect, useRef, type CSSProperties } from "react";
import { useDrag } from "./ui";
import { liquid } from "@/lib/liquid/store";
import { PROFILE } from "@/lib/portfolio";

const ROLES = PROFILE.role.split(" · ");
const E = "cubic-bezier(.65,0,.35,1)"; // the same curve the name flies on

export default function SplashStickers({ leaving }: { leaving: boolean }) {
  const ref = useRef<HTMLUListElement>(null);
  useDrag(ref, ".drag-sticker", () => !liquid.entered);

  // The hand-off to the hero poster.
  useEffect(() => {
    if (!leaving || liquid.reducedMotion) return;
    const root = document.documentElement;
    const items = [...ref.current!.querySelectorAll<HTMLElement>(".drag-sticker")];
    const targets = [...document.querySelectorAll<HTMLElement>("#top .sticker")];
    if (targets.length !== items.length) return;
    root.classList.add("handoff");
    const timers: number[] = [];
    // First every sticker lifts, one after another...
    items.forEach((el, i) => timers.push(window.setTimeout(() => el.classList.add("is-dragging"), i * 80)));
    // ...then each flies to its spot. The page is still sliding up into place (main's translateY),
    // so aim for where the targets will be once it settles.
    timers.push(
      window.setTimeout(() => {
        const main = document.querySelector("main");
        const shift = main ? new DOMMatrix(getComputedStyle(main).transform).m42 : 0;
        items.forEach((el, i) => {
          const face = el.firstElementChild as HTMLElement;
          const t = targets[i];
          const a = face.getBoundingClientRect();
          const b = t.getBoundingClientRect();
          const dx = b.left + b.width / 2 - (a.left + a.width / 2);
          const dy = b.top - shift + b.height / 2 - (a.top + a.height / 2);
          const scale = t.offsetWidth / face.offsetWidth;
          const pos = t.closest(".sticker-pos") as HTMLElement | null;
          const rot = pos ? getComputedStyle(pos).rotate : "none";
          const delay = i * 100;
          // translate is the outermost transform, so the move happens in screen space; scale and
          // rotate both turn about the centre, so they don't shift it.
          const [x0 = 0, y0 = 0] = (el.style.translate || "0px").split(" ").map(parseFloat);
          el.classList.remove("is-dragging");
          el.style.transition = ["translate", "rotate", "scale"].map((p) => `${p} 1100ms ${E} ${delay}ms`).join(", ");
          el.style.translate = `${x0 + dx}px ${y0 + dy}px`;
          el.style.scale = String(scale);
          el.style.rotate = rot === "none" ? "0deg" : rot;
        });
      }, 380),
    );
    // ...and the moment they land, the hero's own stickers take over.
    timers.push(
      window.setTimeout(() => {
        root.classList.remove("handoff");
        root.classList.add("handoff-done");
        if (ref.current) ref.current.style.visibility = "hidden";
      }, 380 + 1100 + items.length * 100 + 30),
    );
    return () => timers.forEach(clearTimeout);
  }, [leaving]);

  return (
    <ul className="splash-stickers" ref={ref} aria-label="Roles">
      {ROLES.map((role, i) => (
        <li key={role} className={`drag-sticker drag-sticker-${i}`} style={{ "--d": i } as CSSProperties}>
          <span className="sticker">
            <i aria-hidden="true" />
            {role}
          </span>
          {i === 0 && (
            <span className="splash-tag drag-hint" aria-hidden="true">
              drag me <b>↘</b>
            </span>
          )}
        </li>
      ))}
    </ul>
  );
}
