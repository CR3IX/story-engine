// Painting helpers for tools/art/paint.mjs scenes (Canvas 2D, run in headless Chromium).
// Plain script: everything here is a global for the scene that follows it.
/* eslint-disable no-unused-vars */
const TAU = Math.PI * 2;

/** Seeded random 0..1 (mulberry32). */
function rng(seed) {
  let a = seed >>> 0 || 1;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const lerp = (a, b, t) => a + (b - a) * t;
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));

function canvas(w, h) {
  const c = document.createElement('canvas');
  c.width = Math.max(1, Math.round(w));
  c.height = Math.max(1, Math.round(h));
  return c;
}

/** "#rrggbb" + alpha -> rgba(). */
function rgba(hex, a = 1) {
  const h = hex.replace('#', '');
  return `rgba(${parseInt(h.slice(0, 2), 16)},${parseInt(h.slice(2, 4), 16)},${parseInt(h.slice(4, 6), 16)},${a})`;
}
/** Mixes two "#rrggbb" colours. */
function mix(c1, c2, t) {
  const a = [1, 3, 5].map((i) => parseInt(c1.slice(i, i + 2), 16));
  const b = [1, 3, 5].map((i) => parseInt(c2.slice(i, i + 2), 16));
  return '#' + a.map((v, i) => Math.round(lerp(v, b[i], t)).toString(16).padStart(2, '0')).join('');
}

/**
 * Fractal value noise as a grey canvas (cheap: random grids scaled up with smoothing, fine to coarse).
 * scale: size of the coarsest cell in px. stretch: [sx, sy] squashes the cells (wood grain, rain).
 */
function fbm(w, h, { scale = 256, octaves = 6, seed = 1, stretch = [1, 1], gain = 0.5 } = {}) {
  const out = canvas(w, h);
  const o = out.getContext('2d');
  o.fillStyle = '#808080';
  o.fillRect(0, 0, w, h);
  const r = rng(seed);
  const cells = [];
  for (let k = 0; k < octaves; k++) cells.push(scale / 2 ** k);
  cells.reverse(); // fine first, coarse last (coarse ends up strongest)
  for (const cell of cells) {
    const gw = Math.ceil(w / (cell * stretch[0])) + 2;
    const gh = Math.ceil(h / (cell * stretch[1])) + 2;
    const g = canvas(gw, gh);
    const gx = g.getContext('2d');
    const img = gx.createImageData(gw, gh);
    for (let i = 0; i < gw * gh; i++) {
      const v = Math.floor(r() * 256);
      img.data[i * 4] = img.data[i * 4 + 1] = img.data[i * 4 + 2] = v;
      img.data[i * 4 + 3] = 255;
    }
    gx.putImageData(img, 0, 0);
    o.globalAlpha = gain;
    o.imageSmoothingEnabled = true;
    o.imageSmoothingQuality = 'high';
    const ox = -r() * cell * stretch[0];
    const oy = -r() * cell * stretch[1];
    o.drawImage(g, ox, oy, gw * cell * stretch[0], gh * cell * stretch[1]);
  }
  o.globalAlpha = 1;
  return out;
}

/** Raises a grey canvas' contrast around mid-grey (in place). */
function contrast(c, k = 2, bias = 0) {
  const x = c.getContext('2d');
  const d = x.getImageData(0, 0, c.width, c.height);
  for (let i = 0; i < d.data.length; i += 4) {
    const v = clamp(((d.data[i] / 255 - 0.5) * k + 0.5 + bias)) * 255;
    d.data[i] = d.data[i + 1] = d.data[i + 2] = v;
  }
  x.putImageData(d, 0, 0);
  return c;
}

/** Turns a grey canvas into an alpha mask of one colour (white = opaque). */
function tintMask(c, hex, a = 1, gamma = 1) {
  const x = c.getContext('2d');
  const d = x.getImageData(0, 0, c.width, c.height);
  const rr = parseInt(hex.slice(1, 3), 16), gg = parseInt(hex.slice(3, 5), 16), bb = parseInt(hex.slice(5, 7), 16);
  for (let i = 0; i < d.data.length; i += 4) {
    const v = d.data[i] / 255;
    d.data[i] = rr;
    d.data[i + 1] = gg;
    d.data[i + 2] = bb;
    d.data[i + 3] = clamp(v ** gamma * a) * 255;
  }
  x.putImageData(d, 0, 0);
  return c;
}

function path(ctx, pts, close = true) {
  ctx.beginPath();
  pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
  if (close) ctx.closePath();
}
function fillPoly(ctx, pts, style) {
  path(ctx, pts);
  ctx.fillStyle = style;
  ctx.fill();
}
function lg(ctx, x0, y0, x1, y1, stops) {
  const g = ctx.createLinearGradient(x0, y0, x1, y1);
  for (const [o, c] of stops) g.addColorStop(o, c);
  return g;
}
function rg(ctx, x, y, r, stops, x1 = x, y1 = y, r0 = 0) {
  const g = ctx.createRadialGradient(x1, y1, r0, x, y, Math.max(1, r));
  for (const [o, c] of stops) g.addColorStop(o, c);
  return g;
}

/** A soft light: a radial falloff of colour, added (lighter) or screened over what is there. */
function glow(ctx, x, y, r, hex, a = 1, mode = 'lighter', squash = 1) {
  ctx.save();
  ctx.globalCompositeOperation = mode;
  ctx.translate(x, y);
  ctx.scale(1, squash);
  ctx.fillStyle = rg(ctx, 0, 0, r, [
    [0, rgba(hex, a)],
    [0.25, rgba(hex, a * 0.45)],
    [0.6, rgba(hex, a * 0.12)],
    [1, rgba(hex, 0)],
  ]);
  ctx.fillRect(-r, -r, r * 2, r * 2);
  ctx.restore();
}

/** Draws with `fn` on a scratch canvas, then lays it over ctx only where ctx already has paint. */
function atop(ctx, fn, mode = 'source-over', alpha = 1) {
  const { width: w, height: h } = ctx.canvas;
  const t = canvas(w, h);
  const x = t.getContext('2d');
  fn(x, w, h);
  x.globalCompositeOperation = 'destination-in';
  x.drawImage(ctx.canvas, 0, 0);
  ctx.save();
  ctx.globalCompositeOperation = mode;
  ctx.globalAlpha = alpha;
  ctx.drawImage(t, 0, 0);
  ctx.restore();
}

/** Draws with `fn` on a scratch canvas, then composites it blurred. */
function blurred(ctx, px, fn, mode = 'source-over', alpha = 1) {
  const { width: w, height: h } = ctx.canvas;
  const t = canvas(w, h);
  fn(t.getContext('2d'), w, h);
  ctx.save();
  ctx.filter = px > 0 ? `blur(${px}px)` : 'none';
  ctx.globalCompositeOperation = mode;
  ctx.globalAlpha = alpha;
  ctx.drawImage(t, 0, 0);
  ctx.restore();
}

/** Blurs the whole canvas in place (depth of field for a foreground or far layer). */
function blurAll(ctx, px) {
  const { width: w, height: h } = ctx.canvas;
  const t = canvas(w, h);
  t.getContext('2d').drawImage(ctx.canvas, 0, 0);
  ctx.save();
  ctx.clearRect(0, 0, w, h);
  ctx.filter = `blur(${px}px)`;
  ctx.drawImage(t, 0, 0);
  ctx.restore();
}

/** Lays a noise texture over existing paint (overlay / multiply / soft-light), at an alpha. */
function texture(ctx, noise, mode = 'overlay', alpha = 0.3) {
  atop(ctx, (x, w, h) => x.drawImage(noise, 0, 0, w, h), mode, alpha);
}

/** Bloom: the bright parts blurred and added back, for practical lights. */
function bloom(ctx, px, amount = 0.6, threshold = 0.6) {
  const { width: w, height: h } = ctx.canvas;
  const s = 4;
  const t = canvas(w / s, h / s);
  const x = t.getContext('2d');
  x.drawImage(ctx.canvas, 0, 0, t.width, t.height);
  const d = x.getImageData(0, 0, t.width, t.height);
  for (let i = 0; i < d.data.length; i += 4) {
    const l = (0.3 * d.data[i] + 0.59 * d.data[i + 1] + 0.11 * d.data[i + 2]) / 255;
    const k = clamp((l - threshold) / (1 - threshold));
    d.data[i] *= k;
    d.data[i + 1] *= k;
    d.data[i + 2] *= k;
  }
  x.putImageData(d, 0, 0);
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  ctx.globalAlpha = amount;
  ctx.filter = `blur(${px}px)`;
  ctx.drawImage(t, 0, 0, w, h);
  ctx.globalAlpha = amount * 0.6;
  ctx.filter = `blur(${px * 3}px)`;
  ctx.drawImage(t, 0, 0, w, h);
  ctx.restore();
}

/** Fine grain baked into the paint (keeps big gradients from banding). */
function dither(ctx, amount = 6, seed = 3) {
  const { width: w, height: h } = ctx.canvas;
  const d = ctx.getImageData(0, 0, w, h);
  const r = rng(seed);
  for (let i = 0; i < d.data.length; i += 4) {
    if (!d.data[i + 3]) continue;
    const n = (r() - 0.5) * amount;
    d.data[i] += n;
    d.data[i + 1] += n;
    d.data[i + 2] += n;
  }
  ctx.putImageData(d, 0, 0);
}

/** Simple 1-point perspective camera: world X right, Y up, Z forward (metres). */
function camera({ w, h, f, cx, hy, eye }) {
  const P = (X, Y, Z) => [cx + (f * X) / Z, hy + (f * (eye - Y)) / Z];
  return { P, w, h, f, cx, hy, eye };
}
