"use client";

/*
 * The page's background, in two steps:
 *  1. A still gradient on a tiny 2D canvas, stretched over the screen. It's there at once, eases
 *     between the section palettes, and gives the glass something to refract.
 *  2. On computers, the moving 3D gradient (GradientCanvas.tsx) fades in over it. That needs
 *     three.js, by far the biggest script on the site, so it's only fetched once the splash's
 *     lettering is done and the browser is idle. Phones, data savers and reduced motion stay on 1.
 */

import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";
import { hexToRgb, liquid } from "@/lib/liquid/store";
import { damp, onTick } from "@/lib/liquid/ticker";

const GradientCanvas = dynamic(() => import("./GradientCanvas"), { ssr: false });

const W = 96;
const H = 96;

export default function Backdrop({ ready }: { ready: boolean }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const [moving, setMoving] = useState(false);

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;
    const c = liquid.palette.flatMap(hexToRgb);
    let drawn = "";
    const rgba = (i: number, a: number) => `rgba(${c.slice(i, i + 3).map((v) => Math.round(v * 255)).join(",")},${a})`;
    const blob = (x: number, y: number, r: number, i: number) => {
      const g = ctx.createRadialGradient(x * W, y * H, 0, x * W, y * H, r * W);
      g.addColorStop(0, rgba(i, 1));
      g.addColorStop(1, rgba(i, 0));
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, W, H);
    };
    const stop = onTick((_, dt) => {
      if (!liquid.gradientCanvas) liquid.gradientCanvas = canvas;
      if (liquid.gradientCanvas !== canvas) return; // the moving one has taken over
      const target = liquid.palette.flatMap(hexToRgb);
      for (let i = 0; i < 9; i++) c[i] = damp(c[i], target[i], 1.6, dt);
      liquid.tint = [c[3], c[4], c[5]];
      const p = liquid.reducedMotion ? 0 : liquid.progress;
      const key = `${rgba(0, 1)}${rgba(3, 1)}${rgba(6, 1)}${p.toFixed(3)}`;
      if (key === drawn) return;
      drawn = key;
      ctx.fillStyle = rgba(0, 1);
      ctx.fillRect(0, 0, W, H);
      blob(0.1 + p * 0.7, 0.25, 0.75, 3);
      blob(0.9 - p * 0.6, 0.85, 0.8, 6);
    });
    return () => {
      stop();
      if (liquid.gradientCanvas === canvas) liquid.gradientCanvas = null;
    };
  }, []);

  useEffect(() => {
    const saveData = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData;
    if (!ready || saveData || !window.matchMedia("(min-width: 820px) and (pointer: fine) and (prefers-reduced-motion: no-preference)").matches) return;
    const go = () => setMoving(true);
    if (!window.requestIdleCallback) {
      const t = window.setTimeout(go, 1500);
      return () => window.clearTimeout(t);
    }
    const id = window.requestIdleCallback(go, { timeout: 4000 });
    return () => window.cancelIdleCallback(id);
  }, [ready]);

  return (
    <>
      <canvas ref={ref} className="bg-still" width={W} height={H} aria-hidden="true" />
      {moving && <GradientCanvas />}
    </>
  );
}
