/*
 * Turns a shape mask into the bevelled height map the liquid-metal shader reads.
 * The algorithm is parseLogoImage() from paper-design/liquid-logo (PolyForm Shield 1.0.0), moved
 * into a worker and onto typed arrays so it doesn't stall the page:
 *   1. pixels with alpha are "inside",
 *   2. inside pixels touching the outside are the boundary,
 *   3. solve the Poisson equation  Δu = -C  with u = 0 on the boundary (300 Jacobi iterations),
 *   4. normalise, apply a power curve, and write it out as grey: white outside, darker toward the middle.
 */

type Job = { id: number; width: number; height: number; alpha: Uint8ClampedArray };

const ctx = self as unknown as {
  onmessage: (e: MessageEvent<Job>) => void;
  postMessage: (msg: unknown, transfer: Transferable[]) => void;
};

ctx.onmessage = (e) => {
  const { id, width: w, height: h, alpha } = e.data;
  const n = w * h;
  const inside = new Uint8Array(n);
  for (let i = 0; i < n; i++) inside[i] = alpha[i] > 8 ? 1 : 0;

  const free = new Uint8Array(n); // inside and not on the boundary: the cells we solve
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const i = y * w + x;
      if (!inside[i]) continue;
      let edge = x === 0 || y === 0 || x === w - 1 || y === h - 1;
      for (let dy = -1; dy <= 1 && !edge; dy++)
        for (let dx = -1; dx <= 1 && !edge; dx++) if (!inside[i + dy * w + dx]) edge = true;
      free[i] = edge ? 0 : 1;
    }
  }

  let u = new Float32Array(n);
  let next = new Float32Array(n);
  const C = 0.01;
  for (let iter = 0; iter < 300; iter++) {
    for (let y = 1; y < h - 1; y++) {
      const row = y * w;
      for (let x = 1; x < w - 1; x++) {
        const i = row + x;
        next[i] = free[i] ? (C + u[i + 1] + u[i - 1] + u[i + w] + u[i - w]) * 0.25 : 0;
      }
    }
    const t = u;
    u = next;
    next = t;
  }

  let max = 0;
  for (let i = 0; i < n; i++) if (u[i] > max) max = u[i];
  const out = new Uint8ClampedArray(n * 4);
  for (let i = 0; i < n; i++) {
    const g = inside[i] && max > 0 ? 255 * (1 - Math.pow(u[i] / max, 2)) : 255;
    out[i * 4] = g;
    out[i * 4 + 1] = g;
    out[i * 4 + 2] = g;
    out[i * 4 + 3] = 255;
  }
  ctx.postMessage({ id, data: out }, [out.buffer]);
};
