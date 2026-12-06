"use client";

import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode, type RefObject } from "react";
import Glass from "./Glass";
import { liquid } from "@/lib/liquid/store";
import { clamp, damp, onTick } from "@/lib/liquid/ticker";

/**
 * Magnetic pieces: every element matching `selector` inside `ref` leans toward the pointer when it
 * comes within `reach` × its own width, by `pull` of the distance. Fine pointers only. The lean is
 * written to the `translate` property, so keep other motion on a wrapper.
 */
export function useMagnetic(ref: RefObject<HTMLElement | null>, selector: string, pull = 0.32, reach = 1.1) {
  useEffect(() => {
    if (!window.matchMedia("(pointer: fine)").matches) return;
    const pos = new Map<HTMLElement, { x: number; y: number }>();
    return onTick((_, dt) => {
      const wrap = ref.current;
      if (!wrap || liquid.reducedMotion) return;
      wrap.querySelectorAll<HTMLElement>(selector).forEach((el) => {
        const r = el.getBoundingClientRect();
        const cur = pos.get(el) ?? { x: 0, y: 0 };
        const dx = liquid.pointer.x - (r.left + r.width / 2 - cur.x);
        const dy = liquid.pointer.y - (r.top + r.height / 2 - cur.y);
        const near = Math.hypot(dx, dy) < r.width * reach;
        cur.x = damp(cur.x, near ? dx * pull : 0, 9, dt);
        cur.y = damp(cur.y, near ? dy * pull : 0, 9, dt);
        pos.set(el, cur);
        el.style.translate = `${cur.x.toFixed(2)}px ${cur.y.toFixed(2)}px`;
      });
    });
  }, [ref, selector, pull, reach]);
}

/**
 * Draggable pieces: every element matching `selector` inside `ref` can be picked up and dropped
 * anywhere on screen, where it stays. While held it follows the pointer with a little lag and
 * swings with the speed it's moved at (written to --tilt; the offset goes to `translate`).
 * `active` can switch dragging off, e.g. while something else is animating the pieces.
 */
export function useDrag(ref: RefObject<HTMLElement | null>, selector: string, active: () => boolean = () => true) {
  useEffect(() => {
    const root = ref.current;
    if (!root) return;
    const items = [...root.querySelectorAll<HTMLElement>(selector)];
    const st = items.map(() => ({ x: 0, y: 0, tx: 0, ty: 0, on: false, id: -1, sx: 0, sy: 0, tilt: 0, box: new DOMRect() }));
    const timers: number[] = [];
    const offs = items.map((el, i) => {
      const s = st[i];
      const down = (e: PointerEvent) => {
        if (!e.isPrimary || e.button > 0 || !active()) return;
        s.on = true;
        s.id = e.pointerId;
        s.sx = e.clientX - s.x;
        s.sy = e.clientY - s.y;
        s.tx = s.x;
        s.ty = s.y;
        // Where the piece would be with no offset, to keep it on screen.
        const r = el.getBoundingClientRect();
        s.box = new DOMRect(r.left - s.x, r.top - s.y, r.width, r.height);
        el.setPointerCapture(e.pointerId);
        el.classList.remove("is-dropped");
        el.classList.add("is-dragging");
        liquid.dragging = true;
        e.preventDefault();
      };
      const move = (e: PointerEvent) => {
        if (!s.on || e.pointerId !== s.id) return;
        const b = s.box;
        s.tx = clamp(e.clientX - s.sx, -b.left + 4, window.innerWidth - b.right - 4);
        s.ty = clamp(e.clientY - s.sy, -b.top + 4, window.innerHeight - b.bottom - 4);
      };
      const up = (e: PointerEvent) => {
        if (!s.on || e.pointerId !== s.id) return;
        s.on = false;
        liquid.dragging = false;
        el.classList.remove("is-dragging");
        el.classList.add("is-dropped", "was-moved");
        timers.push(window.setTimeout(() => el.classList.remove("is-dropped"), 500));
      };
      el.addEventListener("pointerdown", down);
      el.addEventListener("pointermove", move);
      el.addEventListener("pointerup", up);
      el.addEventListener("pointercancel", up);
      return () => {
        el.removeEventListener("pointerdown", down);
        el.removeEventListener("pointermove", move);
        el.removeEventListener("pointerup", up);
        el.removeEventListener("pointercancel", up);
      };
    });
    const stop = onTick((_, dt) => {
      if (!active()) return;
      items.forEach((el, i) => {
        const s = st[i];
        if (!s.on && Math.abs(s.tilt) < 0.01 && s.x === s.tx && s.y === s.ty) return;
        const px = s.x;
        s.x = damp(s.x, s.tx, 26, dt);
        s.y = damp(s.y, s.ty, 26, dt);
        if (Math.abs(s.x - s.tx) < 0.05) s.x = s.tx;
        if (Math.abs(s.y - s.ty) < 0.05) s.y = s.ty;
        const vx = dt ? (s.x - px) / dt : 0;
        // Like paper hanging off a finger: it swings with the direction it's dragged in.
        s.tilt = damp(s.tilt, s.on && !liquid.reducedMotion ? clamp(vx * 0.025, -16, 16) : 0, 8, dt);
        if (Math.abs(s.tilt) < 0.01) s.tilt = 0;
        el.style.translate = `${s.x.toFixed(1)}px ${s.y.toFixed(1)}px`;
        el.style.setProperty("--tilt", `${s.tilt.toFixed(2)}deg`);
      });
    });
    return () => {
      stop();
      offs.forEach((off) => off());
      timers.forEach(clearTimeout);
      liquid.dragging = false;
    };
    // `active` is read live; it doesn't need to restart the effect.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ref, selector]);
}

/**
 * Scrolls to a section as if the page were being dragged there: it gives a little first (pulled
 * back against the direction of travel), then runs and settles just past the spot before
 * easing onto it. Takes about a second and a half; instant with reduced motion.
 */
export function dragScrollTo(id: string) {
  const el = document.getElementById(id);
  if (!el) return;
  const root = document.documentElement;
  const from = window.scrollY;
  const to = el.getBoundingClientRect().top + from;
  if (liquid.reducedMotion) {
    window.scrollTo({ top: to, behavior: "instant" as ScrollBehavior });
    return;
  }
  // The page's CSS smooth scrolling would fight the per-frame jumps.
  root.style.scrollBehavior = "auto";
  const dist = to - from;
  const dur = clamp(900 + Math.abs(dist) * 0.12, 1100, 1700);
  // easeInOutBack: a small pull-back at the start and overshoot at the end.
  const c = 1.1 * 1.525;
  const ease = (t: number) =>
    t < 0.5 ? (Math.pow(2 * t, 2) * ((c + 1) * 2 * t - c)) / 2 : (Math.pow(2 * t - 2, 2) * ((c + 1) * (t * 2 - 2) + c) + 2) / 2;
  const start = performance.now();
  const stop = onTick(() => {
    const t = clamp((performance.now() - start) / dur);
    window.scrollTo({ top: from + dist * ease(t), behavior: "instant" as ScrollBehavior });
    if (t >= 1) {
      stop();
      root.style.scrollBehavior = "";
      history.replaceState(null, "", `#${id}`);
    }
  }, -20);
}

/** True once the visitor is past the splash screen. */
export function useEntered() {
  const [entered, setEntered] = useState(false);
  useEffect(() => {
    if (liquid.entered) return setEntered(true);
    const on = () => setEntered(true);
    window.addEventListener("liquid:enter", on);
    return () => window.removeEventListener("liquid:enter", on);
  }, []);
  return entered;
}

/** True once the element has scrolled into view (stays true). */
export function useInViewOnce<T extends Element>(margin = "0px 0px -15% 0px") {
  const ref = useRef<T>(null);
  const [seen, setSeen] = useState(false);
  useEffect(() => {
    if (!ref.current) return;
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) {
        setSeen(true);
        io.disconnect();
      }
    }, { rootMargin: margin });
    io.observe(ref.current);
    return () => io.disconnect();
  }, [margin]);
  return [ref, seen] as const;
}

/** Splits text into letters that rise in one after another when their [data-reveal] parent comes into view. */
export function SplitText({ text, offset = 0 }: { text: string; offset?: number }) {
  let n = offset;
  return (
    <span className="split" aria-label={text}>
      {text.split(" ").map((word, w) => (
        <span className="word" key={w} aria-hidden="true">
          {[...word].map((ch, i) => (
            <span className="ch" key={i} style={{ "--i": n++ } as CSSProperties}>
              {ch}
            </span>
          ))}
        </span>
      ))}
    </span>
  );
}

export function SectionHead({ title, children }: { title: string; children?: ReactNode }) {
  return (
    <header className="section-head" data-reveal>
      <h2>
        <SplitText text={title} />
      </h2>
      {children}
    </header>
  );
}

/** Tracks a media query (false during the server render). */
export function useMedia(query: string) {
  const [match, setMatch] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia(query);
    const on = () => setMatch(mq.matches);
    on();
    mq.addEventListener("change", on);
    return () => mq.removeEventListener("change", on);
  }, [query]);
  return match;
}

/**
 * A row of options with a glass droplet that slides to the active one. Its leading edge moves
 * first and the trailing edge catches up, so it stretches like liquid on the way.
 */
export function SlidingPill<T extends string>({
  items,
  active,
  onPick,
  className,
  as = "button",
  label,
}: {
  items: { id: T; label: string }[];
  active: T | null;
  onPick?: (id: T) => void;
  className?: string;
  as?: "button" | "a";
  label: string;
}) {
  const wrap = useRef<HTMLDivElement>(null);
  const prev = useRef<{ left: number; right: number } | null>(null);
  const [blob, setBlob] = useState<CSSProperties>({ opacity: 0 });

  useLayoutEffect(() => {
    const measure = () => {
      const root = wrap.current;
      const el = root?.querySelector<HTMLElement>(`[data-id="${active}"]`);
      if (!root || !el) {
        setBlob((b) => ({ ...b, opacity: 0 }));
        return;
      }
      const left = el.offsetLeft;
      const right = root.clientWidth - (el.offsetLeft + el.offsetWidth);
      const p = prev.current;
      const movingRight = p ? left > p.left : true;
      const fast = "0.32s cubic-bezier(.3,.7,.2,1)";
      const slow = "0.62s cubic-bezier(.5,0,.15,1.25)";
      setBlob({
        left,
        right,
        opacity: 1,
        transition: p
          ? `left ${movingRight ? slow : fast}, right ${movingRight ? fast : slow}, opacity .3s`
          : "opacity .3s",
      });
      prev.current = { left, right };
    };
    measure();
    window.addEventListener("resize", measure);
    return () => window.removeEventListener("resize", measure);
  }, [active, items.length]);

  const Tag = as;
  return (
    <div ref={wrap} className={`sliding ${className ?? ""}`} role={as === "button" ? "tablist" : undefined} aria-label={label}>
      <Glass className="sliding-blob" radius="pill" tint={0.55} warp={0.35} strength={0.8} style={blob} />
      {items.map((it) => (
        <Tag
          key={it.id}
          data-id={it.id}
          className={`sliding-item${active === it.id ? " is-active" : ""}`}
          {...(as === "a"
            ? { href: `#${it.id}`, "aria-current": active === it.id ? "true" : undefined }
            : { type: "button", role: "tab", "aria-selected": active === it.id, onClick: () => onPick?.(it.id) })}
        >
          {it.label}
        </Tag>
      ))}
    </div>
  );
}

/** The small "opens elsewhere" arrow used on outbound links. */
export function ArrowOut() {
  return (
    <svg viewBox="0 0 16 16" width="12" height="12" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M5 11 11 5M6 5h5v5" />
    </svg>
  );
}
