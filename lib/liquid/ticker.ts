/*
 * One requestAnimationFrame loop for every animated thing on the page, so they run in a fixed order:
 * scroll state first (order -10), then anything that writes styles (0), then the glass layer, which
 * reads element positions and draws (100).
 */

type TickFn = (time: number, dt: number) => void;
type Sub = { fn: TickFn; order: number };

let subs: Sub[] = [];
let raf = 0;
let last = 0;

function loop(now: number) {
  const dt = Math.min(0.064, last ? (now - last) / 1000 : 1 / 60);
  last = now;
  for (const s of subs.slice()) s.fn(now / 1000, dt);
  raf = subs.length ? requestAnimationFrame(loop) : 0;
}

export function onTick(fn: TickFn, order = 0) {
  const sub = { fn, order };
  subs.push(sub);
  subs.sort((a, b) => a.order - b.order);
  if (!raf) {
    last = 0;
    raf = requestAnimationFrame(loop);
  }
  return () => {
    subs = subs.filter((s) => s !== sub);
  };
}

/** Frame-rate independent exponential smoothing: move `from` toward `to` at `rate` per second. */
export function damp(from: number, to: number, rate: number, dt: number) {
  return from + (to - from) * (1 - Math.exp(-rate * dt));
}

export const clamp = (v: number, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, v));
