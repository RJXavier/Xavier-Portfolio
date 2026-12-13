/*
 * Liquid metal, from paper-design/liquid-logo (github.com/paper-design/liquid-logo).
 * Licensed under PolyForm Shield 1.0.0, which allows use in a personal portfolio.
 *
 * The fragment shader is the original liquid-frag.ts with two additions: the dark stripes take on
 * u_tint (the colour the background gradient is showing), so the chrome reflects the page, and wide
 * canvases are mapped onto a band of the square pattern so words don't turn into dense stripes.
 */

export const metalVert = `#version 300 es
precision mediump float;
in vec2 a_position;
out vec2 vUv;
void main() {
  vUv = .5 * (a_position + 1.);
  gl_Position = vec4(a_position, 0.0, 1.0);
}`;

export const metalFrag = `#version 300 es
precision mediump float;

in vec2 vUv;
out vec4 fragColor;

uniform sampler2D u_image_texture;
uniform float u_time;
uniform float u_ratio;
uniform float u_img_ratio;
uniform float u_patternScale;
uniform float u_refraction;
uniform float u_edge;
uniform float u_patternBlur;
uniform float u_band;
uniform float u_liquid;
uniform vec3 u_tint;
uniform float u_tintMix;

#define TWO_PI 6.28318530718
#define PI 3.14159265358979323846

vec3 mod289(vec3 x) { return x - floor(x * (1. / 289.)) * 289.; }
vec2 mod289(vec2 x) { return x - floor(x * (1. / 289.)) * 289.; }
vec3 permute(vec3 x) { return mod289(((x*34.)+1.)*x); }
float snoise(vec2 v) {
  const vec4 C = vec4(0.211324865405187, 0.366025403784439, -0.577350269189626, 0.024390243902439);
  vec2 i = floor(v + dot(v, C.yy));
  vec2 x0 = v - i + dot(i, C.xx);
  vec2 i1;
  i1 = (x0.x > x0.y) ? vec2(1., 0.) : vec2(0., 1.);
  vec4 x12 = x0.xyxy + C.xxzz;
  x12.xy -= i1;
  i = mod289(i);
  vec3 p = permute(permute(i.y + vec3(0., i1.y, 1.)) + i.x + vec3(0., i1.x, 1.));
  vec3 m = max(0.5 - vec3(dot(x0, x0), dot(x12.xy, x12.xy), dot(x12.zw, x12.zw)), 0.);
  m = m*m;
  m = m*m;
  vec3 x = 2. * fract(p * C.www) - 1.;
  vec3 h = abs(x) - 0.5;
  vec3 ox = floor(x + 0.5);
  vec3 a0 = x - ox;
  m *= 1.79284291400159 - 0.85373472095314 * (a0*a0 + h*h);
  vec3 g;
  g.x = a0.x * x0.x + h.x * x0.y;
  g.yz = a0.yz * x12.xz + h.yz * x12.yw;
  return 130. * dot(m, g);
}

vec2 get_img_uv() {
  vec2 img_uv = vUv;
  img_uv -= .5;
  if (u_ratio > u_img_ratio) {
    img_uv.x = img_uv.x * u_ratio / u_img_ratio;
  } else {
    img_uv.y = img_uv.y * u_img_ratio / u_ratio;
  }
  img_uv += .5;
  img_uv.y = 1. - img_uv.y;
  return img_uv;
}
vec2 rotate(vec2 uv, float th) {
  return mat2(cos(th), sin(th), -sin(th), cos(th)) * uv;
}
float get_color_channel(float c1, float c2, float stripe_p, vec3 w, float extra_blur, float b) {
  float ch = c2;
  float border = 0.;
  float blur = u_patternBlur + extra_blur;
  ch = mix(ch, c1, smoothstep(.0, blur, stripe_p));
  border = w[0];
  ch = mix(ch, c2, smoothstep(border - blur, border + blur, stripe_p));
  b = smoothstep(.2, .8, b);
  border = w[0] + .4 * (1. - b) * w[1];
  ch = mix(ch, c1, smoothstep(border - blur, border + blur, stripe_p));
  border = w[0] + .5 * (1. - b) * w[1];
  ch = mix(ch, c2, smoothstep(border - blur, border + blur, stripe_p));
  border = w[0] + w[1];
  ch = mix(ch, c1, smoothstep(border - blur, border + blur, stripe_p));
  float gradient_t = (stripe_p - w[0] - w[1]) / w[2];
  float gradient = mix(c1, c2, smoothstep(0., 1., gradient_t));
  ch = mix(ch, gradient, smoothstep(border - blur, border + blur, stripe_p));
  return ch;
}
float get_img_frame_alpha(vec2 uv, float img_frame_width) {
  float img_frame_alpha = smoothstep(0., img_frame_width, uv.x) * smoothstep(1., 1. - img_frame_width, uv.x);
  img_frame_alpha *= smoothstep(0., img_frame_width, uv.y) * smoothstep(1., 1. - img_frame_width, uv.y);
  return img_frame_alpha;
}

void main() {
  vec2 uv = vUv;
  uv.y = 1. - uv.y;
  uv.x *= u_ratio;
  // Added: for wide canvases (words), map onto a horizontal band through the middle of the
  // square the original pattern was designed for, so the stripes don't repeat across the word.
  // With u_band set (long strips), the band is only that wide, and repeats along the strip,
  // mirrored each time so there's no seam.
  if (u_ratio > 1.) {
    if (u_band > 0.) {
      float xx = vUv.x * u_ratio / u_band;
      uv.x = 1. - abs(fract(xx * .5) * 2. - 1.);
      uv.y = .5 + (uv.y - .5) / u_band;
    } else {
      uv.x /= u_ratio;
      uv.y = .5 + (uv.y - .5) / u_ratio;
    }
  }
  float diagonal = uv.x - uv.y;
  float t = .001 * u_time;
  vec2 img_uv = get_img_uv();
  vec4 img = texture(u_image_texture, img_uv);
  vec3 color = vec3(0.);
  float opacity = 1.;
  vec3 color1 = vec3(.98, 0.98, 1.);
  vec3 color2 = vec3(.1, .1, .1 + .1 * smoothstep(.7, 1.3, uv.x + uv.y));
  color2 = mix(color2, u_tint * .55, u_tintMix);
  float edge = img.r;
  vec2 grad_uv = uv;
  grad_uv -= .5;
  float dist = length(grad_uv + vec2(0., .2 * diagonal));
  grad_uv = rotate(grad_uv, (.25 - .2 * diagonal) * PI);
  float bulge = pow(1.8 * dist, 1.2);
  bulge = 1. - bulge;
  bulge *= pow(uv.y, .3);
  float cycle_width = u_patternScale;
  float thin_strip_1_ratio = .12 / cycle_width * (1. - .4 * bulge);
  float thin_strip_2_ratio = .07 / cycle_width * (1. + .4 * bulge);
  float wide_strip_ratio = (1. - thin_strip_1_ratio - thin_strip_2_ratio);
  float thin_strip_1_width = cycle_width * thin_strip_1_ratio;
  float thin_strip_2_width = cycle_width * thin_strip_2_ratio;
  opacity = 1. - smoothstep(.9 - .5 * u_edge, 1. - .5 * u_edge, edge);
  opacity *= get_img_frame_alpha(img_uv, 0.01);
  float noise = snoise(uv - t);
  edge += (1. - edge) * u_liquid * noise;
  float refr = 0.;
  refr += (1. - bulge);
  refr = clamp(refr, 0., 1.);
  float dir = grad_uv.x;
  dir += diagonal;
  dir -= 2. * noise * diagonal * (smoothstep(0., 1., edge) * smoothstep(1., 0., edge));
  bulge *= clamp(pow(uv.y, .1), .3, 1.);
  dir *= (.1 + (1.1 - edge) * bulge);
  dir *= smoothstep(1., .7, edge);
  dir += .18 * (smoothstep(.1, .2, uv.y) * smoothstep(.4, .2, uv.y));
  dir += .03 * (smoothstep(.1, .2, 1. - uv.y) * smoothstep(.4, .2, 1. - uv.y));
  dir *= (.5 + .5 * pow(uv.y, 2.));
  dir *= cycle_width;
  dir -= t;
  float refr_r = refr;
  refr_r += .03 * bulge * noise;
  float refr_b = 1.3 * refr;
  refr_r += 5. * (smoothstep(-.1, .2, uv.y) * smoothstep(.5, .1, uv.y)) * (smoothstep(.4, .6, bulge) * smoothstep(1., .4, bulge));
  refr_r -= diagonal;
  refr_b += (smoothstep(0., .4, uv.y) * smoothstep(.8, .1, uv.y)) * (smoothstep(.4, .6, bulge) * smoothstep(.8, .4, bulge));
  refr_b -= .2 * edge;
  refr_r *= u_refraction;
  refr_b *= u_refraction;
  vec3 w = vec3(thin_strip_1_width, thin_strip_2_width, wide_strip_ratio);
  w[1] -= .02 * smoothstep(.0, 1., edge + bulge);
  float stripe_r = mod(dir + refr_r, 1.);
  float r = get_color_channel(color1.r, color2.r, stripe_r, w, 0.02 + .03 * u_refraction * bulge, bulge);
  float stripe_g = mod(dir, 1.);
  float g = get_color_channel(color1.g, color2.g, stripe_g, w, 0.01 / (1. - diagonal), bulge);
  float stripe_b = mod(dir - refr_b, 1.);
  float b = get_color_channel(color1.b, color2.b, stripe_b, w, .01, bulge);
  color = vec3(r, g, b);
  color *= opacity;
  fragColor = vec4(color, opacity);
}`;

/** liquid-logo's default parameters. */
export const METAL_DEFAULTS = {
  patternScale: 2,
  refraction: 0.015,
  edge: 0.4,
  patternBlur: 0.005,
  liquid: 0.07,
  speed: 0.3,
};

export type MaskSource =
  | { kind: "svg"; svg: string; size?: number }
  | { kind: "text"; text: string; font: string; weight?: number; height?: number }; // a line break in text splits lines, centred

export type HeightMap = { width: number; height: number; data: Uint8ClampedArray };

const cache = new Map<string, Promise<HeightMap>>();
let worker: Worker | null = null;
let jobId = 0;

// The worker bevels one shape at a time. Jobs wait here rather than in the worker's own queue so
// the splash's (`first`) can jump ahead of the long strips further down the page.
type Job = { id: number; width: number; height: number; alpha: Uint8ClampedArray; first: boolean; done: (data: Uint8ClampedArray) => void };
const queue: Job[] = [];
let running: Job | null = null;

function getWorker() {
  if (!worker) {
    worker = new Worker(new URL("./poisson.worker.ts", import.meta.url));
    worker.onmessage = (e: MessageEvent<{ id: number; data: Uint8ClampedArray }>) => {
      running?.done(e.data.data);
      running = null;
      next();
    };
  }
  return worker;
}

function next() {
  if (running || !queue.length) return;
  const i = Math.max(0, queue.findIndex((j) => j.first));
  running = queue.splice(i, 1)[0];
  const { id, width, height, alpha } = running;
  getWorker().postMessage({ id, width, height, alpha }, [alpha.buffer]);
}

/** Draws the source as a shape, then bevels it in the worker. Results are cached by source.
 * `first` puts it ahead of the other waiting shapes (for what's on screen straight away). */
export function loadHeightMap(src: MaskSource, first = false): Promise<HeightMap> {
  const key = JSON.stringify(src);
  const hit = cache.get(key);
  if (hit) return hit;
  const job = (async () => {
    const canvas = document.createElement("canvas");
    const ctx = canvas.getContext("2d", { willReadFrequently: true })!;
    if (src.kind === "svg") {
      const size = src.size ?? 560;
      canvas.width = canvas.height = size;
      const img = new Image();
      img.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(src.svg)}`;
      await img.decode();
      ctx.drawImage(img, 0, 0, size, size);
    } else {
      const weight = src.weight ?? 800;
      const fontPx = src.height ?? 240;
      const font = `${weight} ${fontPx}px ${src.font}`;
      await document.fonts.load(font, src.text);
      ctx.font = font;
      const lines = src.text.split("\n");
      const ms = lines.map((l) => ctx.measureText(l));
      const widths = ms.map((m) => m.actualBoundingBoxLeft + m.actualBoundingBoxRight);
      const asc = Math.max(...ms.map((m) => m.actualBoundingBoxAscent));
      const desc = Math.max(...ms.map((m) => m.actualBoundingBoxDescent));
      const gap = Math.round(fontPx * 0.06);
      const lineH = asc + desc + gap;
      const maxW = Math.max(...widths);
      const pad = Math.round(fontPx * 0.12);
      canvas.width = Math.ceil(maxW) + pad * 2;
      canvas.height = Math.ceil(lineH * lines.length - gap) + pad * 2;
      ctx.font = font;
      ctx.fillStyle = "#000";
      lines.forEach((l, i) => {
        ctx.fillText(l, pad + (maxW - widths[i]) / 2 + ms[i].actualBoundingBoxLeft, pad + i * lineH + asc);
      });
    }
    const { width, height } = canvas;
    const rgba = ctx.getImageData(0, 0, width, height).data;
    const alpha = new Uint8ClampedArray(width * height);
    for (let i = 0; i < alpha.length; i++) alpha[i] = rgba[i * 4 + 3];
    const data = await new Promise<Uint8ClampedArray>((done) => {
      queue.push({ id: ++jobId, width, height, alpha, first, done });
      next();
    });
    return { width, height, data };
  })();
  cache.set(key, job);
  return job;
}
