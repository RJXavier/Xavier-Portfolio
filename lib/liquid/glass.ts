/*
 * Liquid glass, ported from liquid-glass-js (github.com/dashersw/liquid-glass-js, MIT).
 *
 * The original gives every glass element its own WebGL canvas and refracts a one-off html2canvas
 * screenshot of the page. Here the background moves, and browsers cap WebGL contexts at ~16, so:
 *  - one fixed, full-screen canvas sits between the gradient and the page content (plus a second
 *    one above the content for fixed UI such as the nav, which content scrolls under),
 *  - each frame it copies the live gradient canvas into a texture,
 *  - then draws every registered glass element that is on screen, at its current position, size,
 *    corner radius and opacity (read from the DOM, so CSS transitions and transforms just work).
 * The shader keeps the original's model: a signed-distance shape (rounded rect, pill or circle),
 * edge / rim / base refraction along the surface normal, corner boost, rim ripple, a Gaussian blur
 * and a white-to-grey tint. Added: chromatic fringing at the rim, a specular highlight, and a
 * magnifying "warp" for lenses.
 */

import { liquid } from "./store";
import { onTick } from "./ticker";

export type GlassOptions = {
  /** Corner radius in px, or "pill" / "circle". Leave out to follow the element's CSS border-radius. */
  radius?: number | "pill" | "circle";
  /** How much white is mixed in (0–1). Default 0.22. */
  tint?: number;
  /** 0–1: magnifies the middle like a lens (the original's "warp"). */
  warp?: number;
  /** Multiplies the edge refraction. Default 1. */
  strength?: number;
  /** Blur radius in px. Default 6. */
  blur?: number;
};

type Entry = {
  el: HTMLElement;
  opts: GlassOptions;
  depth: number;
  /** Ancestors whose opacity fades this glass too: [data-reveal] and [data-glass-fade]. */
  fades: HTMLElement[];
  clip: HTMLElement | null;
  /** Inside [data-glass-overlay]: drawn on the canvas above the page (for fixed UI like the nav). */
  overlay: boolean;
};

const entries = new Set<Entry>();
let version = 0;

function depthOf(el: HTMLElement) {
  let d = 0;
  for (let n: HTMLElement | null = el; n; n = n.parentElement) d++;
  return d;
}

export function registerGlass(el: HTMLElement, opts: GlassOptions) {
  const entry: Entry = {
    el,
    opts,
    depth: depthOf(el),
    fades: [],
    clip: el.parentElement?.closest<HTMLElement>("[data-glass-clip]") ?? null,
    overlay: !!el.closest("[data-glass-overlay]"),
  };
  for (let n = el.parentElement; n; n = n.parentElement) {
    if (n.hasAttribute("data-reveal") || n.hasAttribute("data-glass-fade")) entry.fades.push(n);
  }
  entries.add(entry);
  version++;
  return () => {
    entries.delete(entry);
    version++;
  };
}

const VERT = `
attribute vec2 a_pos;
varying vec2 v_coord;
void main() {
  v_coord = vec2(a_pos.x * 0.5 + 0.5, 0.5 - a_pos.y * 0.5); // y = 0 at the top, like the DOM
  gl_Position = vec4(a_pos, 0.0, 1.0);
}`;

const FRAG = `
precision highp float;
uniform sampler2D u_image;
uniform float u_hasImage;
uniform vec2 u_resolution;   // element size, CSS px
uniform vec2 u_center;       // element centre in the viewport, CSS px
uniform vec2 u_viewport;     // viewport size, CSS px
uniform float u_radius;
uniform float u_blur;
uniform float u_tint;
uniform float u_alpha;
uniform float u_warp;
uniform float u_strength;
uniform float u_time;
varying vec2 v_coord;

// Signed distance to a rounded rectangle (pill and circle are special cases), and its outward normal.
float sdShape(vec2 p, vec2 halfSize, float r, out vec2 n) {
  vec2 q = abs(p) - halfSize + r;
  vec2 s = vec2(p.x < 0.0 ? -1.0 : 1.0, p.y < 0.0 ? -1.0 : 1.0);
  if (q.x > 0.0 && q.y > 0.0) n = normalize(q) * s;
  else if (q.x > q.y) n = vec2(s.x, 0.0);
  else n = vec2(0.0, s.y);
  return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - r;
}

vec3 sampleBg(vec2 px) {
  vec2 uv = clamp(px / u_viewport, 0.001, 0.999);
  return texture2D(u_image, vec2(uv.x, 1.0 - uv.y)).rgb;
}

vec3 blurred(vec2 px, float radius) {
  vec3 acc = vec3(0.0);
  float wsum = 0.0;
  for (float i = -2.0; i <= 2.0; i += 1.0) {
    for (float j = -2.0; j <= 2.0; j += 1.0) {
      float d2 = i * i + j * j;
      float w = exp(-d2 / 4.5);
      acc += sampleBg(px + vec2(i, j) * radius * 0.5) * w;
      wsum += w;
    }
  }
  return acc / wsum;
}

void main() {
  vec2 size = u_resolution;
  vec2 p = (v_coord - 0.5) * size;            // px from the centre
  vec2 n;
  float sd = sdShape(p, size * 0.5, u_radius, n);
  float mask = 1.0 - smoothstep(-1.0, 1.0, sd);
  if (mask <= 0.0) discard;

  float d = max(-sd, 0.0);                     // px inside the edge

  // liquid-glass-js's intensity model (edge / rim / base), with its default distances.
  float edgeI = exp(-d * 0.15);
  float rimI = exp(-d * 0.8);
  float baseI = 1.0 - exp(-d * 0.1);
  float cornerD = min(min(v_coord.x, 1.0 - v_coord.x) * size.x, min(v_coord.y, 1.0 - v_coord.y) * size.y);
  float corner = exp(-cornerD * 0.3);

  // Refraction pulls the background inward from the rim; offsets are in px.
  float s = u_strength * min(size.x, size.y);
  float bend = (edgeI * 0.09 + rimI * 0.12 + corner * 0.05) * s;
  vec2 perp = vec2(-n.y, n.x);
  float ripple = sin(d * 0.35 - u_time * 1.6) * rimI * 0.08 * s;

  vec2 px = u_center + p;
  // Warp: magnify toward the centre like a lens.
  px = u_center + p * mix(1.0, 0.62, u_warp * baseI);
  vec2 offset = -n * bend + perp * ripple;

  vec3 col;
  if (u_hasImage > 0.5) {
    // Chromatic fringing: red and blue bend by slightly different amounts at the rim.
    float ca = rimI * 0.18 + edgeI * 0.06;
    col.r = blurred(px + offset * (1.0 + ca), u_blur).r;
    col.g = blurred(px + offset, u_blur).g;
    col.b = blurred(px + offset * (1.0 - ca), u_blur).b;
  } else {
    col = vec3(0.85, 0.85, 0.95);
  }

  // The original's vertical white-to-grey tint.
  vec3 tint = mix(vec3(1.0), vec3(0.78, 0.78, 0.84), v_coord.y);
  col = mix(col, tint, u_tint);

  // Light from the top-left: a bright rim there, a soft shade bottom-right.
  float light = dot(n, normalize(vec2(-0.6, -0.8)));
  col += rimI * max(light, 0.0) * 0.55;
  col += edgeI * 0.06;
  col -= rimI * max(-light, 0.0) * 0.12;
  col = clamp(col, 0.0, 1.0);

  float a = mask * u_alpha;
  gl_FragColor = vec4(col * a, a);
}`;

/**
 * Creates a glass canvas inside `host` and starts drawing. There are two: "base" sits under the page
 * content; "overlay" sits above it, for fixed UI that content scrolls beneath. Returns a cleanup.
 */
export function startGlassLayer(host: HTMLElement, layer: "base" | "overlay" = "base") {
  const isOverlay = layer === "overlay";
  let sorted: Entry[] = [];
  let seen = -1;
  const canvas = document.createElement("canvas");
  canvas.className = "glass-layer";
  canvas.setAttribute("aria-hidden", "true");
  host.appendChild(canvas);

  const gl = canvas.getContext("webgl", { premultipliedAlpha: true, alpha: true, antialias: false });
  if (!gl) {
    document.documentElement.classList.add("no-glass");
    canvas.remove();
    return () => {};
  }

  const compile = (type: number, src: string) => {
    const sh = gl.createShader(type)!;
    gl.shaderSource(sh, src);
    gl.compileShader(sh);
    if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) console.error(gl.getShaderInfoLog(sh));
    return sh;
  };
  const program = gl.createProgram()!;
  gl.attachShader(program, compile(gl.VERTEX_SHADER, VERT));
  gl.attachShader(program, compile(gl.FRAGMENT_SHADER, FRAG));
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    console.error(gl.getProgramInfoLog(program));
    document.documentElement.classList.add("no-glass");
    return () => canvas.remove();
  }
  gl.useProgram(program);
  document.documentElement.classList.add("has-glass");

  const buf = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buf);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
  const aPos = gl.getAttribLocation(program, "a_pos");
  gl.enableVertexAttribArray(aPos);
  gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0);

  const U = (name: string) => gl.getUniformLocation(program, name);
  const loc = {
    image: U("u_image"),
    hasImage: U("u_hasImage"),
    resolution: U("u_resolution"),
    center: U("u_center"),
    viewport: U("u_viewport"),
    radius: U("u_radius"),
    blur: U("u_blur"),
    tint: U("u_tint"),
    alpha: U("u_alpha"),
    warp: U("u_warp"),
    strength: U("u_strength"),
    time: U("u_time"),
  };

  const texture = gl.createTexture();
  gl.activeTexture(gl.TEXTURE0);
  gl.bindTexture(gl.TEXTURE_2D, texture);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  gl.uniform1i(loc.image, 0);

  gl.enable(gl.BLEND);
  gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);

  let dpr = 1;
  const resize = () => {
    dpr = Math.min(window.devicePixelRatio || 1, 1.75);
    canvas.width = Math.round(window.innerWidth * dpr);
    canvas.height = Math.round(window.innerHeight * dpr);
  };
  resize();
  window.addEventListener("resize", resize);

  const stop = onTick((time) => {
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    if (canvas.width !== Math.round(vw * dpr)) resize();
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.disable(gl.SCISSOR_TEST);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);
    if (!entries.size) return;

    const src = liquid.gradientCanvas;
    let hasImage = 0;
    if (src && src.width > 0) {
      try {
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, src);
        hasImage = 1;
      } catch {
        hasImage = 0;
      }
    }
    gl.uniform1f(loc.hasImage, hasImage);
    gl.uniform2f(loc.viewport, vw, vh);
    gl.uniform1f(loc.time, time);

    if (seen !== version) {
      sorted = [...entries].filter((e) => e.overlay === isOverlay).sort((a, b) => a.depth - b.depth);
      seen = version;
    }
    if (!sorted.length) return;

    for (const e of sorted) {
      const r = e.el.getBoundingClientRect();
      if (r.width < 2 || r.height < 2 || r.bottom < -40 || r.top > vh + 40 || r.right < -40 || r.left > vw + 40) continue;
      const cs = getComputedStyle(e.el);
      if (cs.visibility === "hidden" || cs.display === "none") continue;
      let alpha = parseFloat(cs.opacity);
      for (const f of e.fades) alpha *= parseFloat(getComputedStyle(f).opacity);
      if (alpha < 0.01) continue;

      // getBoundingClientRect includes transforms; scale the CSS radius by the same amount.
      const scale = e.el.offsetWidth ? r.width / e.el.offsetWidth : 1;
      const o = e.opts;
      let radius: number;
      if (o.radius === "pill") radius = Math.min(r.width, r.height) / 2;
      else if (o.radius === "circle") radius = Math.min(r.width, r.height) / 2;
      else if (typeof o.radius === "number") radius = o.radius * scale;
      else radius = (parseFloat(cs.borderTopLeftRadius) || 0) * scale;
      radius = Math.min(radius, r.width / 2, r.height / 2);

      if (e.clip) {
        const c = e.clip.getBoundingClientRect();
        gl.enable(gl.SCISSOR_TEST);
        gl.scissor(Math.floor(c.left * dpr), Math.floor((vh - c.bottom) * dpr), Math.ceil(c.width * dpr), Math.ceil(c.height * dpr));
      } else gl.disable(gl.SCISSOR_TEST);

      gl.viewport(Math.round(r.left * dpr), Math.round((vh - r.bottom) * dpr), Math.round(r.width * dpr), Math.round(r.height * dpr));
      gl.uniform2f(loc.resolution, r.width, r.height);
      gl.uniform2f(loc.center, r.left + r.width / 2, r.top + r.height / 2);
      gl.uniform1f(loc.radius, radius);
      gl.uniform1f(loc.blur, o.blur ?? 6);
      gl.uniform1f(loc.tint, o.tint ?? 0.22);
      gl.uniform1f(loc.alpha, Math.min(1, alpha));
      gl.uniform1f(loc.warp, o.warp ?? 0);
      gl.uniform1f(loc.strength, o.strength ?? 1);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    }
  }, 100);

  return () => {
    stop();
    window.removeEventListener("resize", resize);
    canvas.remove();
    document.documentElement.classList.remove("has-glass");
  };
}
