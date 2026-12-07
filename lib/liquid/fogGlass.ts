/*
 * The portrait's fogged glass, in WebGL: a dome of glass that bends what's behind it (the gradient,
 * the grid, the name) at its rim, and is frosted wherever the mist mask says so (rubbing clears it).
 * Draws into its own canvas, transparent outside the dome apart from a soft shadow underneath.
 * Returns null where WebGL2 isn't available, so the caller can keep the CSS glass instead.
 */

import { liquid } from "./store";

const VERT = `#version 300 es
in vec2 a; void main(){ gl_Position = vec4(a, 0., 1.); }`;

const FRAG = `#version 300 es
precision highp float;
uniform sampler2D u_scene, u_mist;
uniform vec2 u_res;
uniform vec3 u_c;   // centre x, y, radius (canvas pixels, y down)
uniform float u_fog; // 1 where the mist mask applies (the portrait), 0 for clear glass (bubbles)
uniform float u_pop; // 0..1 as a bubble bursts: it swells and vanishes
out vec4 o;

vec3 S(vec2 p) { return texture(u_scene, p / u_res).rgb; }
float sdf(vec2 p) { return length(p - u_c.xy) - u_c.z; }

void main() {
  vec2 p = vec2(gl_FragCoord.x, u_res.y - gl_FragCoord.y);
  float R = max(u_c.z, 8.);
  vec2 c = u_c.xy;
  float d = sdf(p);
  // a soft shadow, a little below
  float sh = .2 * smoothstep(R * .45, -R * .2, sdf(p - vec2(0., R * .14))) * (1. - u_pop);
  vec4 outside = vec4(0., 0., 0., sh);
  if (d > 1.5) { o = outside; return; }

  vec2 n = normalize(p - c + 1e-6);
  float depth = clamp(-d / (R * .6), 0., 1.);
  float slope = 1. - depth;
  float z = sqrt(max(0., 1. - slope * slope));
  // Near the rim the glass bends in what's just outside it, squeezed; in the middle it magnifies.
  vec2 off = n * pow(slope, 1.8) * R * .28 + (c - p) * .084 * z;
  vec2 mu = (p - (c - R)) / (2. * R);
  float frost = u_fog * texture(u_mist, mu).a;

  vec3 col;
  if (frost > .01) {
    // misted: blur over a small disc, the more fog the wider
    vec3 acc = vec3(0.);
    float rr = frost * R * .12;
    for (int i = 0; i < 16; i++) {
      float an = float(i) * 2.39996, ra = sqrt(float(i) / 16.) * rr;
      acc += S(p + off + vec2(cos(an), sin(an)) * ra);
    }
    col = mix(acc / 16., vec3(.94, .96, .95), frost * .38);
  } else {
    float k = 1. + .1 * slope;
    col = vec3(S(p + off).r, S(p + off * k).g, S(p + off * k * k).b);
  }

  // a glancing rim, a highlight up on the left, light coming through low on the right
  vec3 N = normalize(vec3(n * slope, z));
  vec3 L = normalize(vec3(-.55, -.65, .7));
  float spec = pow(max(dot(N, normalize(L + vec3(0., 0., 1.))), 0.), 60.);
  float through = max(dot(n, normalize(vec2(.6, .75))), 0.) * pow(slope, 2.);
  col = mix(col, vec3(1.), pow(slope, 3.) * .1);
  col += spec * .75;
  col += vec3(1., .99, .95) * through * .14;
  col *= 1. - smoothstep(.86, 1., slope) * .1;
  col = mix(col, vec3(1.), .03);
  // bursting: the skin thins to a ring of light, then is gone
  col = mix(col, vec3(1.), u_pop * pow(slope, 2.) * .6);
  float a = smoothstep(1.2, -1.2, d) * (1. - u_pop) * (1. - u_pop * depth * .7);
  o = mix(outside, vec4(col, 1.), a);
}`;

export type FogGlass = {
  /** Draw a frame. `scene` is what's behind the glass (canvas-sized); `mist` is the fog mask, alpha = misted. */
  render(scene: HTMLCanvasElement, mist: HTMLCanvasElement | null, mistChanged: boolean, pop?: number): void;
  dispose(): void;
};

export function createFogGlass(canvas: HTMLCanvasElement): FogGlass | null {
  const gl = canvas.getContext("webgl2", { antialias: false, alpha: true, premultipliedAlpha: true });
  if (!gl) return null;
  const sh = (type: number, src: string) => {
    const s = gl.createShader(type)!;
    gl.shaderSource(s, src);
    gl.compileShader(s);
    return gl.getShaderParameter(s, gl.COMPILE_STATUS) ? s : null;
  };
  const vs = sh(gl.VERTEX_SHADER, VERT);
  const fs = sh(gl.FRAGMENT_SHADER, FRAG);
  if (!vs || !fs) return null;
  const pr = gl.createProgram()!;
  gl.attachShader(pr, vs);
  gl.attachShader(pr, fs);
  gl.linkProgram(pr);
  if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) return null;
  gl.useProgram(pr);

  const buf = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buf);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
  const loc = gl.getAttribLocation(pr, "a");
  gl.enableVertexAttribArray(loc);
  gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
  const U = (n: string) => gl.getUniformLocation(pr, n);
  const tex = (unit: number) => {
    const t = gl.createTexture();
    gl.activeTexture(gl.TEXTURE0 + unit);
    gl.bindTexture(gl.TEXTURE_2D, t);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    return t;
  };
  const sceneTex = tex(0);
  const mistTex = tex(1);
  gl.uniform1i(U("u_scene"), 0);
  gl.uniform1i(U("u_mist"), 1);
  const uRes = U("u_res");
  const uC = U("u_c");
  const uFog = U("u_fog");
  const uPop = U("u_pop");
  let mistReady = false;

  return {
    render(scene, mist, mistChanged, pop = 0) {
      const w = canvas.width;
      const h = canvas.height;
      gl.viewport(0, 0, w, h);
      // Texture rows go top-down here, matching the shader's y-down coordinates.
      gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, sceneTex);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, scene);
      if (mist && (mistChanged || !mistReady)) {
        mistReady = true;
        gl.activeTexture(gl.TEXTURE1);
        gl.bindTexture(gl.TEXTURE_2D, mistTex);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, mist);
      }
      gl.uniform2f(uRes, w, h);
      // The dome fills the middle of the canvas; the margin around it is room for the shadow.
      gl.uniform3f(uC, w / 2, h / 2, (w / 2) * GLASS_IN * (1 + pop * 0.3));
      gl.uniform1f(uFog, mist ? 1 : 0);
      gl.uniform1f(uPop, pop);
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    },
    // Free what we made but keep the context: React Strict Mode remounts on the same canvas, and
    // getContext() would hand back a lost one.
    dispose() {
      gl.deleteTexture(sceneTex);
      gl.deleteTexture(mistTex);
      gl.deleteBuffer(buf);
      gl.deleteProgram(pr);
      gl.deleteShader(vs);
      gl.deleteShader(fs);
    },
  };
}

/** The canvas overhangs the face by this much on every side (as a fraction of the face's size). */
export const GLASS_MARGIN = 0.25;
/** So the dome's radius is this fraction of half the canvas. */
export const GLASS_IN = 1 / (1 + 2 * GLASS_MARGIN);

/**
 * Paint what the page shows behind a square of the screen (sx, sy, side sw, in CSS pixels) into an
 * n×n canvas: the gradient, the hero's grid paper, and the liquid-metal name.
 */
export function paintBackdrop(sg: CanvasRenderingContext2D, sx: number, sy: number, sw: number, n: number) {
  const k = n / sw;
  sg.globalAlpha = 1;
  sg.fillStyle = "#fff";
  sg.fillRect(0, 0, n, n);
  const gc = liquid.gradientCanvas;
  if (gc && gc.width) {
    const kx = gc.width / window.innerWidth;
    const ky = gc.height / window.innerHeight;
    sg.drawImage(gc, sx * kx, sy * ky, sw * kx, sw * ky, 0, 0, n, n);
  }
  // The grid: the hero's (the splash's is lined up with it).
  const hero = document.querySelector<HTMLElement>(".hero");
  if (hero) {
    const hr = hero.getBoundingClientRect();
    const hp = parseFloat(hero.style.getPropertyValue("--hp")) || 0;
    const ox = hr.left + hr.width / 2;
    const oy = hr.top + 24 - hp * 60;
    const lw = Math.max(1, k);
    sg.fillStyle = "rgba(22, 36, 28, 0.07)";
    for (let x = ox + Math.floor((sx - ox) / 48) * 48; x < sx + sw; x += 48) sg.fillRect((x - sx) * k, 0, lw, n);
    for (let y = oy + Math.floor((sy - oy) / 48) * 48; y < sy + sw; y += 48) sg.fillRect(0, (y - sy) * k, n, lw);
  }
  const nc = document.querySelector<HTMLCanvasElement>(".actor-name canvas");
  if (nc && nc.width) {
    const r = nc.getBoundingClientRect();
    if (r.right > sx && r.left < sx + sw && r.bottom > sy && r.top < sy + sw)
      sg.drawImage(nc, (r.left - sx) * k, (r.top - sy) * k, r.width * k, r.height * k);
  }
}
