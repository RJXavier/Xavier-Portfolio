"use client";

/*
 * A shape or a word rendered in liquid metal (the liquid-logo shader, see lib/liquid/metal.ts).
 * When `play` turns true the metal "pours in": the shader's edge threshold sweeps from the shape's
 * spine out to its outline while the liquid wobble settles.
 */

import { useEffect, useRef, useState } from "react";
import { liquid } from "@/lib/liquid/store";
import { onTick } from "@/lib/liquid/ticker";
import { loadHeightMap, metalFrag, metalVert, METAL_DEFAULTS, type HeightMap, type MaskSource } from "@/lib/liquid/metal";

type Props = {
  source: MaskSource;
  className?: string;
  /** Starts the pour-in. Leave undefined to show straight away. */
  play?: boolean;
  delay?: number;
  tintMix?: number;
  params?: Partial<typeof METAL_DEFAULTS>;
  /** Called once the height map is ready and the first frame is drawn. */
  onReady?: () => void;
  /** Extra wobble added on top of the resting liquid amount, read every frame (e.g. while dragged). */
  stir?: { current: number };
  /** For long strips: how wide (as a multiple of the height) one run of the metal's pattern is
   * before it repeats. Without it, one run is stretched across the whole width. */
  band?: number;
  /** Bevel this one before shapes that asked earlier (it's on screen straight away). */
  first?: boolean;
};

const easeOut = (t: number) => 1 - Math.pow(1 - t, 3);

export default function LiquidMetal({ source, className, play, delay = 0, tintMix = 0.35, params, onReady, stir, band = 0, first = false }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [map, setMap] = useState<HeightMap | null>(null);
  const [failed, setFailed] = useState(false);
  const playRef = useRef(play);
  playRef.current = play;
  const key = JSON.stringify(source);

  useEffect(() => {
    let live = true;
    loadHeightMap(source, first)
      .then((m) => live && setMap(m))
      .catch(() => live && setFailed(true));
    return () => {
      live = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !map) return;
    const gl = canvas.getContext("webgl2", { antialias: true, alpha: true, premultipliedAlpha: true });
    if (!gl) {
      setFailed(true);
      return;
    }
    const compile = (type: number, src: string) => {
      const s = gl.createShader(type)!;
      gl.shaderSource(s, src);
      gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) console.error(gl.getShaderInfoLog(s));
      return s;
    };
    const program = gl.createProgram()!;
    gl.attachShader(program, compile(gl.VERTEX_SHADER, metalVert));
    gl.attachShader(program, compile(gl.FRAGMENT_SHADER, metalFrag));
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      setFailed(true);
      return;
    }
    gl.useProgram(program);
    const u: Record<string, WebGLUniformLocation | null> = {};
    for (const name of [
      "u_image_texture", "u_time", "u_ratio", "u_img_ratio", "u_patternScale", "u_refraction",
      "u_edge", "u_patternBlur", "u_liquid", "u_tint", "u_tintMix", "u_band",
    ]) u[name] = gl.getUniformLocation(program, name);

    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    const pos = gl.getAttribLocation(program, "a_position");
    gl.enableVertexAttribArray(pos);
    gl.vertexAttribPointer(pos, 2, gl.FLOAT, false, 0, 0);

    const tex = gl.createTexture();
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, map.width, map.height, 0, gl.RGBA, gl.UNSIGNED_BYTE, map.data);
    gl.uniform1i(u.u_image_texture, 0);
    gl.uniform1f(u.u_img_ratio, map.width / map.height);

    const p = { ...METAL_DEFAULTS, ...params };
    gl.uniform1f(u.u_patternScale, p.patternScale);
    gl.uniform1f(u.u_refraction, p.refraction);
    gl.uniform1f(u.u_patternBlur, p.patternBlur);
    gl.uniform1f(u.u_tintMix, tintMix);
    gl.uniform1f(u.u_band, band);

    let visible = true;
    const io = new IntersectionObserver(([e]) => (visible = e.isIntersecting), { rootMargin: "100px" });
    io.observe(canvas);

    let elapsed = 0;
    let pourStart = -1;
    let readySent = false;
    const stop = onTick((time, dt) => {
      if (!visible || document.hidden) return;
      const w = Math.round(canvas.clientWidth * Math.min(devicePixelRatio, 2));
      const h = Math.round(canvas.clientHeight * Math.min(devicePixelRatio, 2));
      if (!w || !h) return;
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
      }
      gl.viewport(0, 0, w, h);
      gl.uniform1f(u.u_ratio, w / h);

      // Pour-in: edge sweeps 2 → default, liquid wobble settles.
      let edge = p.edge;
      let wobble = p.liquid;
      if (playRef.current === false) {
        edge = 2;
      } else if (playRef.current === true && !liquid.reducedMotion) {
        if (pourStart < 0) pourStart = time + delay;
        const k = easeOut(Math.min(1, Math.max(0, (time - pourStart) / 1.9)));
        edge = 2 + (p.edge - 2) * k;
        wobble = 0.55 + (p.liquid - 0.55) * k;
      }
      gl.uniform1f(u.u_edge, edge);
      gl.uniform1f(u.u_liquid, wobble + (stir?.current ?? 0));

      elapsed += dt * 1000 * (liquid.reducedMotion ? 0.05 : p.speed);
      gl.uniform1f(u.u_time, elapsed);
      gl.uniform3f(u.u_tint, liquid.tint[0], liquid.tint[1], liquid.tint[2]);
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      if (!readySent) {
        readySent = true;
        onReady?.();
      }
    });

    return () => {
      stop();
      io.disconnect();
      gl.deleteTexture(tex);
      gl.deleteProgram(program);
      // Give the context back once the canvas has really gone (the splash's sticker comes and goes
      // with every replay, and browsers only allow so many live contexts). Checked a tick later so
      // a remount on the same canvas (React's strict mode) keeps it.
      const lose = gl.getExtension("WEBGL_lose_context");
      window.setTimeout(() => !canvas.isConnected && lose?.loseContext());
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [map]);

  // Without WebGL it shows plain text instead, which is ready as soon as it's there.
  useEffect(() => {
    if (failed) onReady?.();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [failed]);

  const ratio = map ? `${map.width} / ${map.height}` : undefined;
  return (
    <span className={`metal ${className ?? ""}`} style={ratio ? { aspectRatio: ratio } : undefined} aria-hidden="true">
      {failed ? (
        <span className="metal-fallback">{source.kind === "text" ? source.text : ""}</span>
      ) : (
        <canvas ref={canvasRef} />
      )}
    </span>
  );
}
