"use client";

/*
 * Page-wide plumbing for the liquid design:
 *  - the background (Backdrop.tsx) and the shared glass layers above it,
 *  - the splash screen, and the "actor" (the liquid-metal name) that is
 *    shared between the splash and the hero: entering flies them from their splash spots to their
 *    hero spots, so the splash turns into the page instead of being swapped for it,
 *  - section tracking (background palette + nav highlight) and scroll reveals,
 *  - a small glass lens that trails the pointer on desktop.
 */

import { useCallback, useEffect, useRef, useState } from "react";
import Backdrop from "./Backdrop";
import { useGlass } from "./Glass";
import LiquidMetal from "./LiquidMetal";
import PeelSticker from "./PeelSticker";
import SplashStickers from "./SplashStickers";
import { createFogGlass, GLASS_IN, GLASS_MARGIN, paintBackdrop, type FogGlass } from "@/lib/liquid/fogGlass";
import { startGlassLayer } from "@/lib/liquid/glass";
import { liquid, setPalette, startLiquidStore, type PaletteName } from "@/lib/liquid/store";
import { clamp, damp, onTick } from "@/lib/liquid/ticker";
import { PROFILE } from "@/lib/portfolio";

const SEEN_KEY = "xavier-splash-seen";

/** The full name, split over two lines for the metal lettering. */
const NAME_LINES = "raj xavier\nrozario.";

export default function LiquidShell({ children }: { children: React.ReactNode }) {
  const glassHost = useRef<HTMLDivElement>(null);
  const glassTop = useRef<HTMLDivElement>(null);
  const [entered, setEntered] = useState(false);
  const [splashGone, setSplashGone] = useState(false);
  const [nameReady, setNameReady] = useState(false);
  // True when the splash was brought back from the site, so it can offer a way back.
  const [replayed, setReplayed] = useState(false);
  const [mounted, setMounted] = useState(false);
  const leaveTimer = useRef(0);

  // Start the store and the glass layers, and decide whether the splash plays.
  useEffect(() => {
    startLiquidStore();
    setMounted(true);
    const stopBase = glassHost.current ? startGlassLayer(glassHost.current, "base") : () => {};
    const stopTop = glassTop.current ? startGlassLayer(glassTop.current, "overlay") : () => {};
    const root = document.documentElement;
    if (root.classList.contains("splash-seen") || liquid.reducedMotion) {
      liquid.entered = true;
      root.classList.add("entered");
      setEntered(true);
      setSplashGone(true);
      setPalette("hero");
      window.dispatchEvent(new Event("liquid:enter"));
    }
    return () => {
      stopBase();
      stopTop();
    };
  }, []);

  const enter = useCallback(() => {
    if (liquid.entered) return;
    liquid.entered = true;
    // Jump (not the page's smooth scroll) so a replay doesn't glide up through every section.
    window.scrollTo({ top: 0, behavior: "instant" as ScrollBehavior });
    document.documentElement.classList.add("entered");
    setEntered(true);
    setPalette("hero");
    window.dispatchEvent(new Event("liquid:enter"));
    try {
      sessionStorage.setItem(SEEN_KEY, "1");
    } catch {}
    window.clearTimeout(leaveTimer.current);
    leaveTimer.current = window.setTimeout(() => setSplashGone(true), 2300);
  }, []);

  // Back to the splash: the name flies back to the middle and the page sinks away.
  const replay = useCallback(() => {
    if (!liquid.entered) return;
    window.clearTimeout(leaveTimer.current);
    const root = document.documentElement;
    // splash-seen switches the transitions off (for repeat visits); the replay needs them.
    root.classList.remove("splash-seen");
    liquid.entered = false;
    setReplayed(true);
    setSplashGone(false);
    setEntered(false);
    setPalette("splash");
    requestAnimationFrame(() => {
      root.classList.remove("entered", "handoff", "handoff-done");
      window.dispatchEvent(new Event("liquid:leave"));
    });
  }, []);

  useEffect(() => {
    window.addEventListener("liquid:replay", replay);
    return () => window.removeEventListener("liquid:replay", replay);
  }, [replay]);

  // Escape always leaves the splash.
  useEffect(() => {
    if (entered) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && enter();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [entered, enter]);

  // The first time, the way in is peeling the welcome sticker (or skipping). Back on the splash after a
  // replay, scrolling (either way), a swipe or a key takes you back to the site.
  useEffect(() => {
    if (entered || !replayed) return;
    let touchY = 0;
    const onWheel = (e: WheelEvent) => Math.abs(e.deltaY) > 8 && nameReady && enter();
    const onKey = (e: KeyboardEvent) => ["Enter", " ", "ArrowUp", "ArrowDown", "PageUp", "PageDown"].includes(e.key) && nameReady && enter();
    const onTouchStart = (e: TouchEvent) => (touchY = e.touches[0].clientY);
    const onTouchMove = (e: TouchEvent) => !liquid.dragging && Math.abs(touchY - e.touches[0].clientY) > 30 && nameReady && enter();
    window.addEventListener("wheel", onWheel, { passive: true });
    window.addEventListener("keydown", onKey);
    window.addEventListener("touchstart", onTouchStart, { passive: true });
    window.addEventListener("touchmove", onTouchMove, { passive: true });
    return () => {
      window.removeEventListener("wheel", onWheel);
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("touchstart", onTouchStart);
      window.removeEventListener("touchmove", onTouchMove);
    };
  }, [entered, replayed, nameReady, enter]);

  // Section tracking: palette + nav highlight + reveals.
  useEffect(() => {
    const sections = document.querySelectorAll<HTMLElement>("[data-palette]");
    const sectionIO = new IntersectionObserver(
      (items) => {
        for (const it of items) {
          if (!it.isIntersecting || !liquid.entered) continue;
          const el = it.target as HTMLElement;
          setPalette(el.dataset.palette as PaletteName);
          window.dispatchEvent(new CustomEvent("liquid:section", { detail: el.id }));
        }
      },
      { rootMargin: "-45% 0px -45% 0px" },
    );
    sections.forEach((s) => sectionIO.observe(s));

    const revealIO = new IntersectionObserver(
      (items) => {
        for (const it of items) {
          if (it.isIntersecting) {
            it.target.classList.add("is-in");
            revealIO.unobserve(it.target);
          }
        }
      },
      { threshold: 0.12, rootMargin: "0px 0px -6% 0px" },
    );
    const watch = () => document.querySelectorAll("[data-reveal]:not(.is-in)").forEach((el) => revealIO.observe(el));
    watch();
    // Sections that render more items later (filters) add new [data-reveal] nodes.
    const mo = new MutationObserver(watch);
    mo.observe(document.body, { childList: true, subtree: true });
    return () => {
      sectionIO.disconnect();
      revealIO.disconnect();
      mo.disconnect();
    };
  }, []);

  return (
    <>
      <Backdrop ready={nameReady} />
      <div ref={glassHost} className="glass-host" aria-hidden="true" />
      <div ref={glassTop} className="glass-host glass-host-top" aria-hidden="true" />

      {!splashGone && <Splash entered={entered} ready={nameReady} replayed={replayed} onEnter={enter} />}

      <Actors onNameReady={() => setNameReady(true)} />
      <FaceActor />

      <CursorLens />

      {/* While the splash is up the page behind it is out of reach of the keyboard too. */}
      <div className="site" inert={mounted && !entered}>
        {children}
      </div>
    </>
  );
}

/* -------------------------------------------------------------------------------------------- */
/* Actors                                                                                        */
/* -------------------------------------------------------------------------------------------- */

const easeInOut = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

/**
 * The name lives once (as does the portrait, FaceActor below), fixed to the viewport, and copies the position of an empty "slot" every
 * frame: the splash slot before entering, the hero slot after, and a blend of the two in between.
 * Because the hero slot is read live, it also scrolls and parallaxes with the hero.
 */
function Actors({ onNameReady }: { onNameReady: () => void }) {
  const name = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = document.documentElement;
    let p = root.classList.contains("entered") ? 1 : 0;
    let from = p;
    let target = p;
    let start = 0;
    const go = (to: number) => () => {
      from = p;
      target = to;
      start = performance.now();
    };
    const onEnter = go(1);
    const onLeave = go(0);
    window.addEventListener("liquid:enter", onEnter);
    window.addEventListener("liquid:leave", onLeave);

    let base = 0;
    const stop = onTick(() => {
      const el = name.current;
      if (!el) return;
      const dur = target === 1 ? 1500 : 1100;
      const k = start && !liquid.reducedMotion ? clamp((performance.now() - start) / dur) : 1;
      p = from + (target - from) * easeInOut(k);

      const a = document.getElementById("splash-name-slot")?.getBoundingClientRect();
      const b = document.getElementById("hero-name-slot")?.getBoundingClientRect();
      const ra = a && a.width ? a : b;
      const rb = b && b.width ? b : a;
      if (!ra || !rb) {
        el.style.visibility = "hidden";
        return;
      }
      el.style.visibility = "";
      // Drawn at the bigger of the two sizes and scaled down, so it stays sharp.
      const want = Math.max(ra.width, rb.width);
      if (want > base * 1.04 || want < base * 0.8) {
        base = want;
        el.style.width = `${want}px`;
      }
      const x = ra.left + (rb.left - ra.left) * p;
      const y = ra.top + (rb.top - ra.top) * p;
      const sc = (ra.width + (rb.width - ra.width) * p) / base;
      // Mid-flight it stretches a little along its path, like a drop in motion.
      const st = Math.sin(Math.PI * p) * 0.05;
      el.style.transform = `translate3d(${x.toFixed(2)}px,${y.toFixed(2)}px,0) scale(${(sc * (1 + st)).toFixed(4)},${(sc * (1 - st * 0.8)).toFixed(4)})`;
    }, 60);
    return () => {
      stop();
      window.removeEventListener("liquid:enter", onEnter);
      window.removeEventListener("liquid:leave", onLeave);
    };
  }, []);

  return (
    <div className="actor actor-name" ref={name} aria-hidden="true">
      <LiquidMetal
        source={{ kind: "text", text: NAME_LINES, font: "Unbounded", weight: 800, height: 240 }}
        play
        first
        delay={0.15}
        tintMix={0.22}
        params={{ patternScale: 2.4, refraction: 0.018 }}
        onReady={() => {
          // Share the lettering's proportions with both slots.
          const span = name.current?.firstElementChild as HTMLElement | null;
          if (span?.offsetHeight) {
            document.documentElement.style.setProperty("--name-ar", String(span.offsetWidth / span.offsetHeight));
          }
          onNameReady();
        }}
      />
    </div>
  );
}

/**
 * The portrait: a pebble of fogged glass with the photo behind it. The glass frosts whatever is
 * behind it (backdrop-filter), and the photo is misted over: rub it with the cursor (or a finger) to
 * wipe it clear, as on a fogged-up window, and it slowly mists over again. It drifts around its spot
 * on its own; with a mouse you can grab it and drop or fling it anywhere, where it glides to a stop
 * and stays. Like the name it flies between its splash and hero slots.
 *
 * The mist is drawn on a small canvas: a blurred, whitened copy of the photo, cut by a mask that the
 * rubbing erases and that slowly fills back in.
 */
const FOG = 320; // the mist canvas's size, in pixels

function FaceActor() {
  const face = useRef<HTMLDivElement>(null);
  const fog = useRef<HTMLCanvasElement>(null);
  const glass = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const el = face.current!;
    const cv = fog.current!;
    const out = cv.getContext("2d");
    if (!out) return;
    cv.width = cv.height = FOG;

    // With a mouse, the real thing: WebGL glass that bends what's behind it (see fogGlass.ts). On
    // touch screens, or without WebGL2, the CSS glass (.face-glass) stays.
    const gcv = glass.current!;
    let gx: FogGlass | null = null;
    if (window.matchMedia("(pointer: fine)").matches) gx = createFogGlass(gcv);
    if (gx) el.classList.add("is-gl");
    const scene = document.createElement("canvas");
    const sg = scene.getContext("2d")!;
    const shot = document.createElement("canvas"); // the photo, greyscale, cut round

    // The mist: the photo blurred and whitened, with a scatter of fine droplets.
    const mist = document.createElement("canvas");
    mist.width = mist.height = FOG;
    const mg = mist.getContext("2d")!;
    const img = new Image();
    img.src = PROFILE.photo;
    img.onload = () => {
      shot.width = shot.height = 400;
      const pg = shot.getContext("2d")!;
      pg.beginPath();
      pg.arc(200, 200, 200, 0, Math.PI * 2);
      pg.clip();
      pg.filter = "grayscale(1) contrast(1.05)";
      pg.drawImage(img, 0, 0, 400, 400);
      mg.filter = "blur(6px) grayscale(1) brightness(1.08) contrast(0.85)";
      mg.drawImage(img, -12, -12, FOG + 24, FOG + 24);
      mg.filter = "none";
      mg.fillStyle = "rgba(246, 248, 246, 0.34)";
      mg.fillRect(0, 0, FOG, FOG);
      for (let i = 0; i < 150; i++) {
        const r = Math.random() * 2.4 + 0.4;
        mg.fillStyle = `rgba(255,255,255,${0.12 + Math.random() * 0.22})`;
        mg.beginPath();
        mg.arc(Math.random() * FOG, Math.random() * FOG, r, 0, Math.PI * 2);
        mg.fill();
      }
      dirty = true;
    };
    // The mask: opaque where it's misted. Rubbing erases it; it fills back in over time.
    const mask = document.createElement("canvas");
    mask.width = mask.height = FOG;
    const kg = mask.getContext("2d")!;
    kg.fillStyle = "#000";
    kg.fillRect(0, 0, FOG, FOG);
    let dirty = true;
    let mistChanged = true;
    let clearAmount = 0; // how much is wiped clear (rough), so it only redraws while it matters
    let last: { x: number; y: number } | null = null;
    const wipe = (e: PointerEvent) => {
      const r = el.getBoundingClientRect();
      const x = ((e.clientX - r.left) / r.width) * FOG;
      const y = ((e.clientY - r.top) / r.height) * FOG;
      if (Math.hypot(x - FOG / 2, y - FOG / 2) > FOG / 2) {
        last = null;
        return;
      }
      const from = last ?? { x, y };
      const steps = Math.max(1, Math.ceil(Math.hypot(x - from.x, y - from.y) / 6));
      kg.globalCompositeOperation = "destination-out";
      for (let i = 1; i <= steps; i++) {
        const px = from.x + ((x - from.x) * i) / steps;
        const py = from.y + ((y - from.y) * i) / steps;
        const g = kg.createRadialGradient(px, py, 0, px, py, FOG * 0.1);
        g.addColorStop(0, "rgba(0,0,0,0.55)");
        g.addColorStop(1, "rgba(0,0,0,0)");
        kg.fillStyle = g;
        kg.fillRect(px - FOG * 0.1, py - FOG * 0.1, FOG * 0.2, FOG * 0.2);
      }
      kg.globalCompositeOperation = "source-over";
      last = { x, y };
      clearAmount = 1;
      dirty = mistChanged = true;
      document.documentElement.classList.add("face-rubbed");
    };

    // Dragging (mouse) and rubbing: a mouse rubs by hovering and drags by holding; a finger rubs.
    const drag = { on: false, id: -1, sx: 0, sy: 0, px: 0, py: 0, ox: 0, oy: 0, vx: 0, vy: 0 };
    const down = (e: PointerEvent) => {
      if (!e.isPrimary || e.button > 0) return;
      e.preventDefault();
      el.setPointerCapture(e.pointerId);
      if (e.pointerType !== "mouse") {
        drag.id = e.pointerId;
        wipe(e);
        return;
      }
      drag.on = true;
      drag.id = e.pointerId;
      drag.sx = e.clientX - drag.ox;
      drag.sy = e.clientY - drag.oy;
      drag.px = drag.ox;
      drag.py = drag.oy;
      el.classList.add("is-grabbed");
      liquid.dragging = true;
    };
    const move = (e: PointerEvent) => {
      if (drag.on && e.pointerId === drag.id) {
        drag.px = e.clientX - drag.sx;
        drag.py = e.clientY - drag.sy;
        return;
      }
      if (e.pointerType === "mouse" || e.pointerId === drag.id) wipe(e);
    };
    const up = (e: PointerEvent) => {
      if (e.pointerId !== drag.id) return;
      drag.id = -1;
      last = null;
      if (!drag.on) return;
      drag.on = false;
      el.classList.remove("is-grabbed");
      liquid.dragging = false;
    };
    const leave = () => (last = null);
    el.addEventListener("pointerdown", down);
    el.addEventListener("pointermove", move);
    el.addEventListener("pointerup", up);
    el.addEventListener("pointercancel", up);
    el.addEventListener("pointerleave", leave);

    // Flying between the slots, as the name does.
    let p = document.documentElement.classList.contains("entered") ? 1 : 0;
    let from = p;
    let target = p;
    let start = 0;
    const go = (to: number) => () => {
      from = p;
      target = to;
      start = performance.now();
    };
    const onEnter = go(1);
    const onLeave = go(0);
    window.addEventListener("liquid:enter", onEnter);
    window.addEventListener("liquid:leave", onLeave);

    // What's behind the glass, as the page draws it: the gradient, the grid paper, the name, and the
    // photo inside. Built each frame for the square the glass canvas covers on screen.
    const drawGlass = (g: FogGlass, x: number, y: number, size: number) => {
      const sw = size * (1 + 2 * GLASS_MARGIN);
      const sx = x - size * GLASS_MARGIN;
      const sy = y - size * GLASS_MARGIN;
      if (sx > window.innerWidth || sy > window.innerHeight || sx + sw < 0 || sy + sw < 0) return;
      const n = Math.max(32, Math.min(720, Math.round(sw * Math.min(devicePixelRatio, 2))));
      if (gcv.width !== n) gcv.width = gcv.height = scene.width = scene.height = n;
      paintBackdrop(sg, sx, sy, sw, n);
      if (shot.width) {
        const pr = (n / 2) * GLASS_IN * 0.66;
        sg.drawImage(shot, n / 2 - pr, n / 2 - pr, pr * 2, pr * 2);
      }
      g.render(scene, mask, mistChanged);
      mistChanged = false;
    };

    let base = 0;
    let wx = 0;
    let wy = 0;
    const stop = onTick((time, dt) => {
      const dur = target === 1 ? 1500 : 1100;
      const k = start && !liquid.reducedMotion ? clamp((performance.now() - start) / dur) : 1;
      p = from + (target - from) * easeInOut(k);
      const flying = k < 1;

      const a = document.getElementById("splash-face-slot")?.getBoundingClientRect();
      const b = document.getElementById("hero-face-slot")?.getBoundingClientRect();
      const ra = a && a.width ? a : b;
      const rb = b && b.width ? b : a;
      if (!ra || !rb) {
        el.style.visibility = "hidden";
        return;
      }
      el.style.visibility = "";
      const want = Math.max(ra.width, rb.width);
      if (want > base * 1.04 || want < base * 0.8) {
        base = want;
        el.style.width = `${want}px`;
      }
      const fx = ra.left + (rb.left - ra.left) * p;
      const fy = ra.top + (rb.top - ra.top) * p;
      const fs = (ra.width + (rb.width - ra.width) * p) / base;
      const size = base * fs;

      const ox = drag.ox;
      const oy = drag.oy;
      if (drag.on) {
        drag.ox = damp(drag.ox, drag.px, 24, dt);
        drag.oy = damp(drag.oy, drag.py, 24, dt);
        drag.vx = dt ? (drag.ox - ox) / dt : 0;
        drag.vy = dt ? (drag.oy - oy) / dt : 0;
      } else if (flying) {
        drag.ox = damp(drag.ox, 0, 5, dt);
        drag.oy = damp(drag.oy, 0, 5, dt);
        drag.vx = drag.vy = 0;
      } else {
        // Let go: it glides on, slowing like something floating on water, and stays where it stops.
        const fr = Math.exp(-(liquid.reducedMotion ? 30 : 3.2) * dt);
        drag.vx *= fr;
        drag.vy *= fr;
        drag.ox += drag.vx * dt;
        drag.oy += drag.vy * dt;
      }
      if (drag.on || Math.hypot(drag.vx, drag.vy) > 2) {
        const minX = -fx - size * 0.1;
        const maxX = window.innerWidth - fx - size * 0.9;
        const minY = -fy - size * 0.1;
        const maxY = window.innerHeight - fy - size * 0.9;
        if (drag.ox < minX || drag.ox > maxX) drag.vx *= -0.5;
        if (drag.oy < minY || drag.oy > maxY) drag.vy *= -0.5;
        drag.ox = clamp(drag.ox, minX, Math.max(minX, maxX));
        drag.oy = clamp(drag.oy, minY, Math.max(minY, maxY));
      }
      // Drifting on its own: slow, overlapping waves, so the path never quite repeats.
      if (!liquid.reducedMotion) {
        const ax = Math.min(70, window.innerWidth * 0.05);
        const ay = Math.min(44, window.innerHeight * 0.05);
        wx = (ax * (Math.sin(time * 0.23) + 0.6 * Math.sin(time * 0.41 + 1.3))) / 1.6;
        wy = (ay * (Math.sin(time * 0.19 + 0.7) + 0.6 * Math.sin(time * 0.33 + 2.1))) / 1.6;
      }
      const speed = Math.hypot(drag.vx, drag.vy);
      const st = liquid.reducedMotion ? 0 : Math.min(speed / 2600, 0.25) + Math.sin(Math.PI * p) * 0.06;
      const ang = Math.atan2(drag.vy, drag.vx);
      const h = base / 2;
      el.style.transform =
        `translate3d(${(fx + drag.ox + wx).toFixed(2)}px,${(fy + drag.oy + wy).toFixed(2)}px,0) scale(${fs.toFixed(4)}) ` +
        `translate(${h}px,${h}px) rotate(${ang.toFixed(3)}rad) scale(${(1 + st).toFixed(4)},${(1 - st * 0.7).toFixed(4)}) rotate(${(-ang).toFixed(3)}rad) translate(${-h}px,${-h}px)`;

      // The mist creeps back over what's been wiped (fully in about 20 seconds).
      if (clearAmount > 0) {
        kg.fillStyle = `rgba(0,0,0,${Math.min(1, dt * 0.12).toFixed(4)})`;
        kg.fillRect(0, 0, FOG, FOG);
        clearAmount = Math.max(0, clearAmount - dt / 22);
        dirty = mistChanged = true;
      }
      if (gx) {
        drawGlass(gx, fx + drag.ox + wx, fy + drag.oy + wy, size);
        return;
      }
      if (dirty) {
        dirty = false;
        out.clearRect(0, 0, FOG, FOG);
        out.globalCompositeOperation = "source-over";
        out.drawImage(mask, 0, 0);
        out.globalCompositeOperation = "source-in";
        out.drawImage(mist, 0, 0);
        out.globalCompositeOperation = "source-over";
      }
    }, 61);

    return () => {
      stop();
      el.removeEventListener("pointerdown", down);
      el.removeEventListener("pointermove", move);
      el.removeEventListener("pointerup", up);
      el.removeEventListener("pointercancel", up);
      el.removeEventListener("pointerleave", leave);
      window.removeEventListener("liquid:enter", onEnter);
      window.removeEventListener("liquid:leave", onLeave);
      liquid.dragging = false;
      gx?.dispose();
    };
  }, []);

  return (
    <div className="actor actor-face" ref={face} aria-hidden="true" title="Rub the glass, or drag it anywhere">
      <span className="face-glass">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img className="face-photo" src={PROFILE.photo} alt="" width={480} height={480} draggable={false} />
        <canvas className="face-fog" ref={fog} />
        <span className="face-shine" />
      </span>
      <canvas className="face-gl" ref={glass} />
    </div>
  );
}

/* -------------------------------------------------------------------------------------------- */
/* Splash                                                                                        */
/* -------------------------------------------------------------------------------------------- */

function Splash({
  entered,
  ready,
  replayed,
  onEnter,
}: {
  entered: boolean;
  ready: boolean;
  replayed: boolean;
  onEnter: () => void;
}) {
  // Let the first frame paint before things rise in, so a replay animates like the first visit.
  const [shown, setShown] = useState(false);
  useEffect(() => {
    const id = requestAnimationFrame(() => requestAnimationFrame(() => setShown(true)));
    return () => cancelAnimationFrame(id);
  }, []);
  const live = ready && shown;
  const state = `${entered ? " is-leaving" : ""}${live ? " is-ready" : ""}`;
  return (
    <>
      {/* Behind the name: grid paper (the hero's own) and two strips of tape. */}
      <div className={`splash-back${state}`} aria-hidden="true">
        <div className="grid-paper" />
        <div className="tape tape-tools">
          <Tape items={ABOUT_ME} />
        </div>
        <div className="tape tape-about">
          <Tape items={WELCOME} />
        </div>
      </div>
      <div className={`splash${state}`} role="dialog" aria-label="Welcome">
        <div className="splash-inner">
          <div className="splash-face-wrap">
            {/* Back on the splash after a replay: scroll (either way) to return. */}
            {replayed && (
              <button type="button" className="scroll-cue splash-scroll splash-fade" onClick={onEnter} disabled={!ready} aria-label="Back to the site">
                scroll <b aria-hidden="true">↑</b>
              </button>
            )}
            <div id="splash-face-slot" className="face-slot" />
            <span className="splash-tag face-hint splash-fade" aria-hidden="true">
              rub the glass <b>→</b>
            </span>
          </div>
          <h1 className="sr-only">
            {PROFILE.name}, {PROFILE.role}
          </h1>
          <div className="splash-stage">
            <div id="splash-name-slot" className="name-slot splash-name-slot" />
          </div>
        </div>
        {/* The way in, stuck on the middle of the bottom tape (the same on a replay). */}
        <div className="splash-peel">
          <PeelSticker
            className="badge-metal"
            metal
            ring="welcome to my portfolio ✦"
            label={
              <>
                peel
                <br />
                me
              </>
            }
            ariaLabel="Peel me: enter the portfolio"
            ready={ready}
            onPeeled={onEnter}
          />
        </div>
        <SplashStickers leaving={entered} />
        {/* For anyone in a hurry: there from the first paint, before the lettering is ready. */}
        {!replayed && (
          <button type="button" className="splash-skip" onClick={onEnter}>
            skip intro <b aria-hidden="true">→</b>
          </button>
        )}
      </div>
    </>
  );
}

// The two tapes: me in a few words, and a welcome.
const ABOUT_ME = PROFILE.facts;
const WELCOME = Array(4).fill("welcome to my portfolio");

function Tape({ items }: { items: string[] }) {
  // Long enough to run past both edges of a wide screen, then doubled for a seamless loop.
  const run = items.length < 10 ? [...items, ...items] : items;
  return (
    <div className="tape-track">
      {[0, 1].map((copy) => (
        <p key={copy}>
          {run.map((text, i) => (
            <span key={i}>
              {text}
              <i>✦</i>
            </span>
          ))}
        </p>
      ))}
    </div>
  );
}

/* -------------------------------------------------------------------------------------------- */
/* Cursor lens                                                                                   */
/* -------------------------------------------------------------------------------------------- */

/** A glass droplet that trails the pointer and swells over links and buttons. */
function CursorLens() {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!window.matchMedia("(pointer: fine)").matches || liquid.reducedMotion) return;
    const el = ref.current!;
    let x = -100,
      y = -100,
      size = 0,
      hover = false;
    const over = (e: PointerEvent) => {
      hover = !!(e.target as Element).closest?.("a, button, [data-lens]");
    };
    window.addEventListener("pointerover", over, { passive: true });
    const stop = onTick((_, dt) => {
      const px = liquid.pointer.x;
      const py = liquid.pointer.y;
      if (px < -500) return;
      x = x < -50 ? px : damp(x, px, 14, dt);
      y = y < -50 ? py : damp(y, py, 14, dt);
      size = damp(size, hover ? 86 : 38, 9, dt);
      // Stretch along the direction of travel, like a drop (the glass layer follows the scaled box).
      const sx = 1 + Math.min(Math.abs(px - x) / 90, 0.6);
      const sy = 1 + Math.min(Math.abs(py - y) / 90, 0.6);
      el.style.width = `${size}px`;
      el.style.height = `${size}px`;
      el.style.transform = `translate(${x - size / 2}px, ${y - size / 2}px) scale(${sx / Math.sqrt(sy)}, ${sy / Math.sqrt(sx)})`;
    }, 50);
    return () => {
      stop();
      window.removeEventListener("pointerover", over);
    };
  }, []);
  useGlass(ref, { radius: "circle", warp: 1, tint: 0.04, strength: 1.6, blur: 2 });
  return <div ref={ref} className="glass cursor-lens" aria-hidden="true" />;
}
