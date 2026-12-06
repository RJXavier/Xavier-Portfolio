/*
 * Shared, mutable state for the liquid effects. Read every frame by the gradient, the glass layer
 * and the scroll effects, so it lives outside React on purpose.
 */

import { clamp, damp, onTick } from "./ticker";

export type Palette = readonly [string, string, string];

/** Gradient colours for each part of the page. The background eases between them as you scroll. */
// "White sterling": white paper with a whisper of sage, oat and silver, so the page reads as white.
export const PALETTES = {
  splash: ["#ffffff", "#eef4ef", "#f8f5ef"],
  hero: ["#eef4ef", "#f8f5ef", "#edf0f1"],
  stack: ["#f8f5ef", "#edf0f1", "#ffffff"],
  projects: ["#edf0f1", "#ffffff", "#eef4ef"],
  journey: ["#ffffff", "#eef4ef", "#f8f5ef"],
  certs: ["#eef4ef", "#f8f5ef", "#edf0f1"],
  milestones: ["#f8f5ef", "#edf0f1", "#ffffff"],
  contact: ["#edf0f1", "#ffffff", "#eef4ef"],
} satisfies Record<string, Palette>;

export type PaletteName = keyof typeof PALETTES;

export const liquid = {
  /** Window scroll position, its smoothed velocity in px/s, and progress through the whole page (0–1). */
  scrollY: 0,
  velocity: 0,
  progress: 0,
  /** Pointer position in px, and normalised to -1..1 from the centre of the screen. */
  pointer: { x: -999, y: -999, nx: 0, ny: 0 },
  /** The palette the background is easing toward. */
  palette: PALETTES.splash as Palette,
  /** The colour the background is showing right now (its third stop), as 0–1 RGB. Tints the liquid metal. */
  tint: [0.4, 0.4, 1] as [number, number, number],
  /** The gradient's WebGL canvas, which the glass layer samples every frame. */
  gradientCanvas: null as HTMLCanvasElement | null,
  /** False while the splash screen is up. */
  entered: false,
  /** True while something is being dragged (the portrait, a sticker), so a swipe doesn't count as "enter". */
  dragging: false,
  reducedMotion: false,
};

export function setPalette(name: PaletteName) {
  liquid.palette = PALETTES[name];
}

export function hexToRgb(hex: string): [number, number, number] {
  const n = parseInt(hex.slice(1), 16);
  return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255];
}

let started = false;

/** Starts tracking scroll and pointer. Safe to call more than once. */
export function startLiquidStore() {
  if (started || typeof window === "undefined") return;
  started = true;
  liquid.reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  liquid.scrollY = window.scrollY;

  window.addEventListener(
    "pointermove",
    (e) => {
      liquid.pointer.x = e.clientX;
      liquid.pointer.y = e.clientY;
      liquid.pointer.nx = (e.clientX / window.innerWidth) * 2 - 1;
      liquid.pointer.ny = (e.clientY / window.innerHeight) * 2 - 1;
    },
    { passive: true },
  );

  onTick((_, dt) => {
    const y = window.scrollY;
    const raw = (y - liquid.scrollY) / Math.max(dt, 1 / 240);
    liquid.velocity = damp(liquid.velocity, raw, 8, dt);
    liquid.scrollY = y;
    const max = document.documentElement.scrollHeight - window.innerHeight;
    liquid.progress = max > 0 ? clamp(y / max) : 0;
  }, -10);
}
