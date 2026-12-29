// Sparrow, opening film "Thirteen Steps": painted layers for the cinematic mock (shots street, door,
// hall, phone). Run: node tools/art/paint.mjs tools/art/scenes/sparrow-opening.js cases/sparrow/assets/art
// Night, rain, Thursday 23:41, 14 Wren Steps. Low-key, deep shadow, warm tungsten against night blue,
// one accent: Lamplight violet #7a5cff. No faces, no body, no country markers.
/* global rng, lerp, clamp, canvas, rgba, mix, fbm, contrast, tintMask, path, fillPoly, lg, rg, glow, atop, blurred, blurAll, texture, bloom, dither, camera */

const W = 1152;
const H = 2048;
const WARM = '#ffb25e';
const SODIUM = '#ff9442';
const FOG = '#232a38';
const memo = {};
const once = (k, f) => memo[k] ?? (memo[k] = f());

/* ------------------------------------------------------------------ street (shot 1) */

const ST = (() => {
  const cam = camera({ w: W, h: H, f: 1210, cx: W * 0.5, hy: H * 0.6, eye: 1.7 });
  const RISE = 0.15;
  const RUN = 0.3;
  const Z0 = 3;
  const N = 150;
  const ground = (Z) => (Z < Z0 ? 0 : Math.floor((Z - Z0) / RUN) * RISE + RISE);
  const lamps = [5.5, 13.2, 21, 28.8, 36.5, 44].map((Z) => ({ X: -1.95, Y: ground(Z) + 3.9, Z }));
  const atm = (hex, Z, k = 26) => mix(hex, FOG, clamp(1 - Math.exp(-Z / k)) * 0.7);
  // light falling on a point from the lamps (inverse square, soft)
  const lit = (X, Y, Z, k = 1) => {
    let s = 0;
    for (const L of lamps) {
      const d2 = (X - L.X) ** 2 + (Y - L.Y) ** 2 + (Z - L.Z) ** 2;
      s += 7 / (1 + d2 * 2.2);
    }
    return clamp(s * k, 0, 1.4);
  };
  const right = [];
  for (let i = 0; i < 10; i++) right.push({ X: 2.15, z0: 2.4 + i * 4.2, z1: 2.4 + (i + 1) * 4.2, i });
  const left = [];
  for (let i = 0; i < 10; i++) left.push({ X: -2.35, z0: 1.2 + i * 4.6, z1: 1.2 + (i + 1) * 4.6, i });
  return { cam, RISE, RUN, Z0, N, ground, lamps, atm, lit, right, left };
})();

const FACADES = ['#14141a', '#111722', '#121a1c', '#18161a', '#15151f', '#161518', '#10171f', '#171518', '#13171c', '#161619'];

function quad(ctx, a, b, c, d, style) {
  fillPoly(ctx, [a, b, c, d], style);
}

/** A window in a facade plane at x = X (sideways to the camera), from z a..b, y lo..hi. */
function sideWindow(ctx, P, X, za, zb, ylo, yhi, { lit = 0, glass = '#0d1016', frame = '#2e2c28', Zatm = 10, curtain = false, seed = 1 } = {}) {
  const r = rng(seed);
  const a = P(X, yhi, za), b = P(X, yhi, zb), c = P(X, ylo, zb), d = P(X, ylo, za);
  // reveal (the recess) and frame
  quad(ctx, a, b, c, d, ST.atm(frame, Zatm));
  const inset = 0.08;
  const A = P(X, yhi - inset, za + inset), B = P(X, yhi - inset, zb - inset), C = P(X, ylo + inset, zb - inset), D = P(X, ylo + inset, za + inset);
  if (lit > 0) {
    const g = lg(ctx, A[0], A[1], D[0], D[1], [
      [0, mix('#ffd08a', '#ff9a4a', 0.4)],
      [0.6, '#ffb062'],
      [1, '#d9772f'],
    ]);
    quad(ctx, A, B, C, D, g);
    if (curtain) {
      // half-drawn curtains: dark folds at both sides
      const mid = lerp(za, zb, 0.5);
      for (const [p, q] of [[za + inset, lerp(za, mid, 0.55)], [lerp(mid, zb, 0.5), zb - inset]]) {
        quad(ctx, P(X, yhi - inset, p), P(X, yhi - inset, q), P(X, ylo + inset, q), P(X, ylo + inset, p), 'rgba(90,40,18,0.75)');
      }
    }
  } else {
    quad(ctx, A, B, C, D, ST.atm('#06080b', Zatm, 40));
    // a faint reflection of the sky / the lamps opposite
    ctx.save();
    path(ctx, [A, B, C, D]);
    ctx.clip();
    ctx.globalCompositeOperation = 'lighter';
    ctx.fillStyle = lg(ctx, A[0], A[1], D[0], D[1], [
      [0, 'rgba(90,100,130,0.18)'],
      [0.5 + r() * 0.3, 'rgba(255,170,90,0.08)'],
      [1, 'rgba(0,0,0,0)'],
    ]);
    ctx.fillRect(Math.min(A[0], D[0]) - 5, Math.min(A[1], B[1]) - 5, Math.abs(B[0] - A[0]) + 10, Math.abs(D[1] - A[1]) + 10);
    ctx.restore();
  }
  // glazing bars
  ctx.strokeStyle = ST.atm(frame, Zatm);
  ctx.lineWidth = Math.max(1, 120 / Math.max(3, Zatm) / 6);
  const m1 = P(X, (ylo + yhi) / 2, za), m2 = P(X, (ylo + yhi) / 2, zb);
  ctx.beginPath();
  ctx.moveTo(m1[0], m1[1]);
  ctx.lineTo(m2[0], m2[1]);
  const v1 = P(X, yhi, (za + zb) / 2), v2 = P(X, ylo, (za + zb) / 2);
  ctx.moveTo(v1[0], v1[1]);
  ctx.lineTo(v2[0], v2[1]);
  ctx.stroke();
  // sill catching light
  const s1 = P(X - Math.sign(X) * 0.08, ylo, za - 0.05), s2 = P(X - Math.sign(X) * 0.08, ylo, zb + 0.05);
  ctx.strokeStyle = rgba('#c9b89a', 0.35 * clamp(1.2 - Zatm / 40));
  ctx.lineWidth = Math.max(1, 400 / Zatm / 20);
  ctx.beginPath();
  ctx.moveTo(s1[0], s1[1]);
  ctx.lineTo(s2[0], s2[1]);
  ctx.stroke();
}

function house(ctx, h, side) {
  const { P } = ST.cam;
  const { X, z0, z1, i } = h;
  const yb = ST.ground(z0) - 0.4;
  const top = yb + 7.4 + ((i * 37) % 5) * 0.18;
  const Zm = (z0 + z1) / 2;
  const base = FACADES[(i * 3 + (side > 0 ? 1 : 5)) % FACADES.length];
  // facade
  const a = P(X, top, z0), b = P(X, top, z1), c = P(X, yb, z1), d = P(X, yb, z0);
  const nearT = ST.atm(base, z0), farT = ST.atm(base, z1);
  quad(ctx, a, b, c, d, lg(ctx, a[0], 0, b[0], 0, [
    [0, nearT],
    [1, farT],
  ]));
  // lamp light washing the facade: brightest at the lamp's height, falling off up and down
  ctx.save();
  path(ctx, [a, b, c, d]);
  ctx.clip();
  for (const L of ST.lamps) {
    if (Math.abs(L.Z - Zm) > 12) continue;
    const p = P(X, L.Y - 0.6, L.Z);
    const k = side > 0 ? 0.75 : 1.0;
    glow(ctx, p[0], p[1], (ST.cam.f * 3.6) / L.Z, WARM, (k * 0.42) / (1 + L.Z / 22), 'lighter', 1.3);
  }
  // rain sheen running down the stone: faint vertical streaks
  const r = rng(i * 17 + side * 5);
  ctx.globalCompositeOperation = 'lighter';
  for (let k = 0; k < 18; k++) {
    const zz = lerp(z0, z1, r());
    const t = P(X, top - r() * 2, zz), btm = P(X, yb + r() * 2, zz);
    ctx.strokeStyle = `rgba(150,160,185,${0.012 + r() * 0.02})`;
    ctx.lineWidth = Math.max(1, 30 / zz);
    ctx.beginPath();
    ctx.moveTo(t[0], t[1]);
    ctx.lineTo(btm[0], btm[1]);
    ctx.stroke();
  }
  ctx.restore();
  // string course and cornice
  for (const [yy, wdt, col] of [[yb + 3.0, 0.12, '#4a4640'], [top - 0.25, 0.25, '#3b3833']]) {
    quad(ctx, P(X, yy + wdt, z0), P(X, yy + wdt, z1), P(X, yy, z1), P(X, yy, z0), ST.atm(col, Zm));
  }
  // the house's party wall facing us above the previous, lower roof (the street climbs)
  const nxt = P(X + side * 9, top, z0);
  const prevTop = z0 < 3 ? top - 2 : ST.ground(z0 - 4.2) - 0.4 + 7.4 + (((i - 1) * 37) % 5) * 0.18;
  if (prevTop < top) quad(ctx, P(X, top, z0), nxt, P(X + side * 9, prevTop, z0), P(X, prevTop, z0), ST.atm(mix(base, '#000000', 0.25), z0));
  // chimney stack with pots on the party wall
  const cz = z0 + 0.05;
  const cx0 = X + side * 1.2, cx1 = X + side * 2.4;
  quad(ctx, P(cx0, top + 1.5, cz), P(cx1, top + 1.5, cz), P(cx1, top, cz), P(cx0, top, cz), ST.atm('#2a2421', z0));
  for (let k = 0; k < 3; k++) {
    const px0 = lerp(cx0, cx1, 0.15 + k * 0.28), px1 = px0 + side * 0.22;
    quad(ctx, P(px0, top + 2.0, cz), P(px1, top + 2.0, cz), P(px1, top + 1.5, cz), P(px0, top + 1.5, cz), ST.atm('#3a2a22', z0));
  }
  // windows and door
  const is14 = side > 0 && i === 1;
  const litSeed = (i * 7 + (side > 0 ? 3 : 11)) % 9;
  const dz = side > 0 ? 0.55 : 2.6;
  const wz = side > 0 ? 2.1 : 0.5;
  // door with fanlight
  const doorZa = z0 + dz, doorZb = doorZa + 1.05;
  const doorCol = is14 ? '#3d5872' : ['#3b2422', '#22302a', '#2a2a33', '#3a3226'][i % 4];
  quad(ctx, P(X, yb + 2.75, doorZa), P(X, yb + 2.75, doorZb), P(X, yb + 0.45, doorZb), P(X, yb + 0.45, doorZa), ST.atm(doorCol, z0));
  const fan = (is14 || litSeed === 2) ? 1 : 0;
  sideWindow(ctx, P, X, doorZa, doorZb, yb + 2.8, yb + 3.25, { lit: fan, Zatm: Zm, seed: i });
  if (is14) {
    // the frosted glass panel in the door, lit from the hall
    const g = P(X, yb + 2.45, doorZa + 0.22), g2 = P(X, yb + 2.45, doorZb - 0.22), g3 = P(X, yb + 1.55, doorZb - 0.22), g4 = P(X, yb + 1.55, doorZa + 0.22);
    quad(ctx, g, g2, g3, g4, '#e3a25a');
    const n = P(X, yb + 1.9, doorZa + 0.52);
    ctx.fillStyle = '#d8c39a';
    ctx.font = `${Math.round(ST.cam.f * 0.16 / Zm)}px serif`;
    void n;
  }
  // ground floor bay window
  sideWindow(ctx, P, X, z0 + wz, z0 + wz + 1.35, yb + 1.0, yb + 2.6, { lit: litSeed === 5 ? 1 : 0, Zatm: Zm, seed: i + 30, curtain: true });
  // first floor, two windows
  for (const k of [0, 1]) {
    const za = z0 + 0.6 + k * 1.9;
    sideWindow(ctx, P, X, za, za + 1.1, yb + 3.5, yb + 5.0, { lit: litSeed === k ? 1 : 0, Zatm: Zm, seed: i * 5 + k, curtain: true });
  }
  // top floor: the box room (lit at number 14)
  sideWindow(ctx, P, X, z0 + 1.5, z0 + 2.5, yb + 5.6, yb + 6.75, { lit: is14 || litSeed === 7 ? 1 : 0, Zatm: Zm, seed: i * 9, curtain: is14 });
  // downpipe at the party wall, wet and catching a line of light
  const dp0 = P(X - side * 0.05, top - 0.2, z0 + 0.12), dp1 = P(X - side * 0.05, yb, z0 + 0.12);
  ctx.strokeStyle = ST.atm('#141414', z0);
  ctx.lineWidth = Math.max(1, ST.cam.f * 0.1 / z0);
  ctx.beginPath();
  ctx.moveTo(dp0[0], dp0[1]);
  ctx.lineTo(dp1[0], dp1[1]);
  ctx.stroke();
  ctx.strokeStyle = rgba('#ffc890', 0.25 * ST.lit(X, 3, z0));
  ctx.lineWidth = Math.max(1, ST.cam.f * 0.025 / z0);
  ctx.beginPath();
  ctx.moveTo(dp0[0] + 2, dp0[1]);
  ctx.lineTo(dp1[0] + 2, dp1[1]);
  ctx.stroke();
}

function steps(ctx) {
  const { P } = ST.cam;
  const items = [];
  for (let s = ST.N; s >= -8; s--) {
    const Z = ST.Z0 + s * ST.RUN;
    const Y = s < 0 ? 0 : s * ST.RISE;
    items.push({ s, Z, Y });
  }
  const stone = fbm(W, H, { scale: 90, octaves: 5, seed: 71, stretch: [3, 0.5] });
  for (const { s, Z, Y } of items) {
    if (Z <= 0.6) continue;
    const half = 1.6;
    const light = ST.lit(0, Y, Z);
    if (s >= 0) {
      // riser: vertical face from Y to Y + RISE
      const a = P(-half, Y + ST.RISE, Z), b = P(half, Y + ST.RISE, Z), c = P(half, Y, Z), d = P(-half, Y, Z);
      const base = ST.atm(mix('#0b0e15', '#7a5434', clamp(light * 0.8)), Z);
      quad(ctx, a, b, c, d, lg(ctx, d[0], 0, c[0], 0, [
        [0, base],
        [0.5, mix(base, '#000000', -0.05)],
        [1, mix(base, '#000000', 0.22)],
      ]));
    }
    // tread (visible while below eye level): wet, reflecting the sky and the lamps
    const Yt = s < 0 ? 0 : Y + ST.RISE;
    if (Yt < ST.cam.eye) {
      const a = P(-half, Yt, Z + ST.RUN), b = P(half, Yt, Z + ST.RUN), c = P(half, Yt, Z), d = P(-half, Yt, Z);
      const col = ST.atm(mix('#111722', '#9a7048', clamp(light * 0.75)), Z);
      quad(ctx, a, b, c, d, col);
    }
    // the worn, wet nosing: a bright line where the lamp catches the edge
    if (s >= 0) {
      const p1 = P(-half, Y + ST.RISE, Z), p2 = P(half, Y + ST.RISE, Z);
      const k = clamp(light * 0.9) * (0.55 + 0.45 * Math.exp(-Z / 25));
      ctx.strokeStyle = `rgba(255,${Math.round(190 + 40 * (1 - k))},${Math.round(130 + 60 * (1 - k))},${0.05 + 0.75 * k * k})`;
      ctx.lineWidth = Math.max(0.8, ST.cam.f * 0.022 / Z);
      ctx.beginPath();
      ctx.moveTo(p1[0], p1[1]);
      ctx.lineTo(p2[0], p2[1]);
      ctx.stroke();
    }
  }
  // stone texture across the flight
  const tex = canvas(W, H);
  tex.getContext('2d').drawImage(stone, 0, 0);
  contrast(tex, 1.6);
  texture(ctx, tex, 'overlay', 0.18);
  // wet treads: each lamp's reflection smeared down the flight below it
  const { P: PP } = ST.cam;
  for (const L of ST.lamps) {
    const [x, y] = PP(L.X + 0.6, ST.ground(L.Z), L.Z);
    const s = ST.cam.f / L.Z;
    atop(ctx, (x2) => {
      x2.save();
      x2.translate(x, y + s * 0.9);
      x2.scale(0.28, 1);
      x2.fillStyle = rg(x2, 0, 0, s * 2.2, [[0, rgba(WARM, 0.5)], [0.4, rgba(SODIUM, 0.18)], [1, rgba(SODIUM, 0)]]);
      x2.fillRect(-s * 3, -s * 3, s * 6, s * 6);
      x2.restore();
    }, 'lighter', 0.9);
  }
}

function handrail(ctx) {
  const { P } = ST.cam;
  const X = -1.32;
  ctx.lineCap = 'round';
  // posts every 2 m
  for (let Z = 44; Z >= 2.4; Z -= 2) {
    const g = ST.ground(Z);
    const a = P(X, g, Z), b = P(X, g + 0.98, Z);
    ctx.strokeStyle = ST.atm('#0b0b0c', Z, 45);
    ctx.lineWidth = Math.max(1, ST.cam.f * 0.05 / Z);
    ctx.beginPath();
    ctx.moveTo(a[0], a[1]);
    ctx.lineTo(b[0], b[1]);
    ctx.stroke();
  }
  // the rail: dark iron with a warm highlight along its top
  const pts = [];
  for (let Z = 44; Z >= 1.6; Z -= 0.25) pts.push(P(X, Math.max(0, (Z - ST.Z0) * (ST.RISE / ST.RUN)) + 1.0, Z));
  ctx.strokeStyle = '#0a0a0b';
  ctx.lineWidth = 7;
  ctx.beginPath();
  pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
  ctx.stroke();
  for (let i = 1; i < pts.length; i++) {
    const Z = 44 - i * 0.25;
    const k = ST.lit(X, ST.ground(Z) + 1, Z);
    ctx.strokeStyle = `rgba(255,196,130,${0.08 + 0.55 * clamp(k)})`;
    ctx.lineWidth = Math.max(1, ST.cam.f * 0.012 / Z);
    ctx.beginPath();
    ctx.moveTo(pts[i - 1][0], pts[i - 1][1] - 1.5);
    ctx.lineTo(pts[i][0], pts[i][1] - 1.5);
    ctx.stroke();
  }
}

function lampPost(ctx, L, { lantern = true } = {}) {
  const { P } = ST.cam;
  const g = ST.ground(L.Z);
  const a = P(L.X, g, L.Z), b = P(L.X, L.Y - 0.35, L.Z);
  const wdt = Math.max(1.5, ST.cam.f * 0.12 / L.Z);
  ctx.strokeStyle = ST.atm('#0c0c0d', L.Z, 50);
  ctx.lineWidth = wdt;
  ctx.beginPath();
  ctx.moveTo(a[0], a[1]);
  ctx.lineTo(b[0], b[1]);
  ctx.stroke();
  // base collar
  ctx.lineWidth = wdt * 1.8;
  const c = P(L.X, g + 0.5, L.Z);
  ctx.beginPath();
  ctx.moveTo(a[0], a[1]);
  ctx.lineTo(c[0], c[1]);
  ctx.stroke();
  if (!lantern) return;
  // lantern: a tapered glass box with a cap
  const s = ST.cam.f / L.Z;
  const [x, y] = P(L.X, L.Y, L.Z);
  ctx.fillStyle = ST.atm('#0e0d0c', L.Z, 50);
  fillPoly(ctx, [[x - 0.26 * s, y - 0.42 * s], [x + 0.26 * s, y - 0.42 * s], [x + 0.05 * s, y - 0.6 * s], [x - 0.05 * s, y - 0.6 * s]], ctx.fillStyle);
  fillPoly(ctx, [[x - 0.2 * s, y - 0.38 * s], [x + 0.2 * s, y - 0.38 * s], [x + 0.14 * s, y + 0.1 * s], [x - 0.14 * s, y + 0.1 * s]], '#ffd08c');
  fillPoly(ctx, [[x - 0.15 * s, y + 0.1 * s], [x + 0.15 * s, y + 0.1 * s], [x + 0.06 * s, y + 0.22 * s], [x - 0.06 * s, y + 0.22 * s]], ST.atm('#0e0d0c', L.Z, 50));
}

function paintStreetMain(ctx) {
  const items = [];
  for (const h of ST.right) items.push({ z: h.z0, draw: () => house(ctx, h, 1) });
  for (const h of ST.left) items.push({ z: h.z0, draw: () => house(ctx, h, -1) });
  items.sort((a, b) => b.z - a.z);
  for (const it of items) it.draw();
  steps(ctx);
  handrail(ctx);
  for (const L of [...ST.lamps].sort((a, b) => b.Z - a.Z)) if (L.Z > 3) lampPost(ctx, L);
  // a whisper of haze up the hill: far things sink into the sodium-lit rain
  ctx.save();
  ctx.globalCompositeOperation = 'source-atop';
  ctx.fillStyle = lg(ctx, 0, H * 0.2, 0, H * 0.62, [
    [0, rgba('#3a3538', 0.55)],
    [0.6, rgba('#2a2a32', 0.2)],
    [1, rgba('#2a2c36', 0)],
  ]);
  ctx.fillRect(0, 0, W, H);
  ctx.restore();
  dither(ctx, 5, 9);
}

const street = () => once('street', () => {
  const c = canvas(W, H);
  paintStreetMain(c.getContext('2d'));
  return c;
});

function streetLights(ctx) {
  const { P, f } = ST.cam;
  // lamp lanterns: hot core, halo, bloom; brighter and bigger near the camera
  for (const L of ST.lamps) {
    if (L.Z < 3) continue;
    const [x, y] = P(L.X, L.Y - 0.12, L.Z);
    const s = f / L.Z;
    glow(ctx, x, y, s * 0.35, '#fff1d6', 0.95);
    glow(ctx, x, y, s * 1.4, WARM, 0.55);
    glow(ctx, x, y, s * 4.5, SODIUM, 0.22);
    // light falling down onto the steps under the lamp
    const g = P(L.X + 0.9, ST.ground(L.Z) + 0.1, L.Z + 0.3);
    glow(ctx, g[0], g[1], s * 2.6, WARM, 0.18, 'lighter', 0.38);
  }
  // number 14: fanlight, door glass and the box-room window, with their spill into the rain
  const h = ST.right[1];
  const yb = ST.ground(h.z0) - 0.4;
  const Zm = (h.z0 + h.z1) / 2;
  const fan = P(h.X, yb + 3.0, h.z0 + 1.07);
  glow(ctx, fan[0], fan[1], f * 0.9 / Zm, WARM, 0.5);
  const glass = P(h.X, yb + 2.0, h.z0 + 1.07);
  glow(ctx, glass[0], glass[1], f * 0.7 / Zm, WARM, 0.35);
  const box = P(h.X, yb + 6.2, h.z0 + 2.0);
  glow(ctx, box[0], box[1], f * 1.6 / Zm, '#ffa850', 0.38);
  // other lit windows up the street: small far glows
  for (const side of [ST.right, ST.left])
    for (const hh of side) {
      const lit = (hh.i * 7 + (side === ST.right ? 3 : 11)) % 9;
      if (lit === 2 || lit === 5 || lit === 7 || lit < 2) {
        const ybb = ST.ground(hh.z0) - 0.4;
        const yy = lit === 5 ? ybb + 1.8 : lit === 7 ? ybb + 6.2 : lit === 2 ? ybb + 3 : ybb + 4.2;
        const zz = hh.z0 + (lit === 5 ? 2.8 : lit === 7 ? 2 : lit === 2 ? 1 : 1.2 + lit * 1.9);
        const p = P(hh.X, yy, zz);
        if (!(side === ST.right && hh.i === 1)) glow(ctx, p[0], p[1], f * 1.1 / zz, '#ffa850', 0.22);
      }
    }
}


/* ------------------------------------------------------------------ door (shot 2) */

// Number 14's door seen from two steps below, a little to the left: frame space, px of a 1152 x 2048 canvas.
const DR = {
  door: { x: 330, y: 760, w: 470, h: 1080 },
  glass: { x: 400, y: 840, w: 330, h: 380 },
  fan: { cx: 565, cy: 700, r: 250 },
  step: 1840,
};

function stoneWall(ctx, seed) {
  ctx.fillStyle = '#121214';
  ctx.fillRect(0, 0, W, H);
  const r = rng(seed);
  // ashlar blocks, each a slightly different value, wet at the bottom
  const rowH = 118;
  for (let y = -20, row = 0; y < H; y += rowH, row++) {
    let x = (row % 2) * -160 - r() * 60;
    while (x < W) {
      const bw = 260 + r() * 120;
      const v = 0.75 + r() * 0.4;
      const col = mix('#1a1a1d', '#2a2824', r() * 0.6);
      ctx.fillStyle = col;
      ctx.globalAlpha = v;
      ctx.fillRect(x + 4, y + 4, bw - 8, rowH - 8);
      x += bw;
    }
  }
  ctx.globalAlpha = 1;
  const n = contrast(fbm(W, H, { scale: 70, octaves: 5, seed: seed + 1 }), 1.8);
  texture(ctx, n, 'overlay', 0.18);
  // rain running down: darker, glossier lower down
  ctx.fillStyle = lg(ctx, 0, 0, 0, H, [[0, 'rgba(0,0,0,0)'], [0.7, 'rgba(0,0,0,0.25)'], [1, 'rgba(0,0,0,0.5)']]);
  ctx.fillRect(0, 0, W, H);
}

function doorLayer(ctx) {
  const { door: D, glass: G, fan: F } = DR;
  stoneWall(ctx, 301);
  // the recess around the door: deep shadow
  ctx.fillStyle = 'rgba(0,0,0,0.75)';
  ctx.fillRect(D.x - 60, D.y - 300, D.w + 120, D.h + 300);
  // pilasters and the fanlight arch in pale painted stone
  const stone = '#3a3833';
  ctx.fillStyle = lg(ctx, D.x - 110, 0, D.x - 60, 0, [[0, mix(stone, '#000000', 0.2)], [1, stone]]);
  ctx.fillRect(D.x - 110, D.y - 300, 60, D.h + 300);
  ctx.fillStyle = lg(ctx, D.x + D.w + 60, 0, D.x + D.w + 110, 0, [[0, stone], [1, mix(stone, '#000000', 0.5)]]);
  ctx.fillRect(D.x + D.w + 60, D.y - 300, 50, D.h + 300);
  ctx.beginPath();
  ctx.arc(F.cx, F.cy, F.r + 60, Math.PI, 0);
  ctx.arc(F.cx, F.cy, F.r + 8, 0, Math.PI, true);
  ctx.closePath();
  ctx.fillStyle = stone;
  ctx.fill();
  // keystone
  fillPoly(ctx, [[F.cx - 34, F.cy - F.r - 70], [F.cx + 34, F.cy - F.r - 70], [F.cx + 24, F.cy - F.r - 4], [F.cx - 24, F.cy - F.r - 4]], mix(stone, '#ffffff', 0.08));
  // fanlight: dark glazing bars (the glow comes from the light layer)
  ctx.save();
  ctx.beginPath();
  ctx.arc(F.cx, F.cy, F.r, Math.PI, 0);
  ctx.closePath();
  ctx.clip();
  ctx.fillStyle = '#2a1a0e';
  ctx.fillRect(F.cx - F.r, F.cy - F.r, F.r * 2, F.r);
  ctx.strokeStyle = '#16110d';
  ctx.lineWidth = 9;
  for (let k = 1; k < 8; k++) {
    const a = Math.PI + (k * Math.PI) / 8;
    ctx.beginPath();
    ctx.moveTo(F.cx + Math.cos(a) * 60, F.cy + Math.sin(a) * 60);
    ctx.lineTo(F.cx + Math.cos(a) * F.r, F.cy + Math.sin(a) * F.r);
    ctx.stroke();
  }
  ctx.beginPath();
  ctx.arc(F.cx, F.cy, 60, Math.PI, 0);
  ctx.stroke();
  ctx.restore();
  // transom bar under the fanlight
  ctx.fillStyle = '#2c2a26';
  ctx.fillRect(D.x - 10, F.cy - 6, D.w + 20, 46);
  // the door: faded blue paint, raised panels, the frosted glass panel above
  ctx.fillStyle = lg(ctx, D.x, 0, D.x + D.w, 0, [[0, '#22354a'], [0.5, '#22374b'], [1, '#121e2a']]);
  ctx.fillRect(D.x, D.y, D.w, D.h);
  const n = contrast(fbm(W, H, { scale: 40, octaves: 4, seed: 9, stretch: [0.3, 3] }), 2);
  ctx.save();
  ctx.beginPath();
  ctx.rect(D.x, D.y, D.w, D.h);
  ctx.clip();
  ctx.globalCompositeOperation = 'overlay';
  ctx.globalAlpha = 0.14;
  ctx.drawImage(n, 0, 0);
  ctx.restore();
  // panels: shadow below, highlight above (the light comes from the glass and the lamp on the left)
  const panel = (x, y, w, h) => {
    ctx.fillStyle = 'rgba(0,0,0,0.35)';
    ctx.fillRect(x, y, w, h);
    ctx.fillStyle = lg(ctx, x, y, x, y + h, [[0, 'rgba(255,220,170,0.06)'], [1, 'rgba(0,0,0,0.25)']]);
    ctx.fillRect(x + 14, y + 14, w - 28, h - 28);
    ctx.strokeStyle = 'rgba(255,210,160,0.12)';
    ctx.lineWidth = 3;
    ctx.strokeRect(x + 14, y + 14, w - 28, h - 28);
  };
  panel(D.x + 48, D.y + 560, 170, 430);
  panel(D.x + D.w - 218, D.y + 560, 170, 430);
  // glass recess (beading)
  ctx.fillStyle = '#0d0905';
  ctx.fillRect(G.x - 10, G.y - 10, G.w + 20, G.h + 20);
  // letterbox, knocker and the number 14 in brass, catching the light
  const brass = (x, y, w, h) => {
    ctx.fillStyle = lg(ctx, x, y, x, y + h, [[0, '#d8b26a'], [0.5, '#7a5a2a'], [1, '#3a2a14']]);
    ctx.fillRect(x, y, w, h);
  };
  brass(D.x + D.w / 2 - 110, D.y + 470, 220, 46);
  ctx.fillStyle = '#0a0806';
  ctx.fillRect(D.x + D.w / 2 - 92, D.y + 484, 184, 16);
  ctx.beginPath();
  ctx.arc(D.x + D.w / 2, D.y + 300 + 160, 0, 0, 0);
  ctx.fill();
  ctx.font = 'bold 76px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillStyle = lg(ctx, 0, D.y + 1050 - 70, 0, D.y + 1050, [[0, '#e2c27e'], [1, '#6a4b22']]);
  ctx.fillText('14', F.cx, F.cy - 40);
  // knob
  ctx.fillStyle = rg(ctx, D.x + 70, D.y + 520, 26, [[0, '#f0d090'], [0.5, '#8a6530'], [1, '#2a1c0c']], D.x + 62, D.y + 512, 2);
  ctx.beginPath();
  ctx.arc(D.x + 70, D.y + 520, 22, 0, Math.PI * 2);
  ctx.fill();
  // the step: worn stone, wet, rain-pocked
  ctx.fillStyle = lg(ctx, 0, DR.step - 20, 0, H, [[0, '#4a4640'], [0.06, '#26241f'], [1, '#121110']]);
  ctx.fillRect(D.x - 170, DR.step - 20, D.w + 340, H - DR.step + 20);
  ctx.fillStyle = 'rgba(255,230,190,0.18)';
  ctx.fillRect(D.x - 170, DR.step - 22, D.w + 340, 5);
  // a downpipe on the right, black and wet
  ctx.fillStyle = lg(ctx, 980, 0, 1040, 0, [[0, '#050505'], [0.35, '#2a2b2e'], [0.5, '#0b0b0c'], [1, '#030303']]);
  ctx.fillRect(980, 0, 60, H);
  // lamp light from the left grazing the wall and the door's left edge; cold sky fill from the right
  atop(ctx, (x) => {
    glow(x, -150, 900, 1100, WARM, 0.45, 'source-over', 1.4);
  }, 'lighter', 0.8);
  atop(ctx, (x) => {
    x.fillStyle = lg(x, W, 0, W * 0.55, 0, [[0, 'rgba(70,100,150,0.25)'], [1, 'rgba(70,100,150,0)']]);
    x.fillRect(0, 0, W, H);
  }, 'lighter', 1);
  // spill from the frosted glass onto the door and the step
  atop(ctx, (x) => {
    glow(x, G.x + G.w / 2, G.y + G.h / 2, 520, WARM, 0.35, 'source-over');
    glow(x, F.cx, DR.step + 30, 520, WARM, 0.3, 'source-over', 0.3);
  }, 'lighter', 1);
  // low-key: everything away from the glass falls off into shadow
  ctx.save();
  ctx.globalCompositeOperation = 'multiply';
  ctx.fillStyle = rg(ctx, G.x + G.w / 2, G.y + G.h * 0.4, 1150, [[0, '#ffffff'], [0.3, '#b8b0a8'], [0.65, '#4a4650'], [1, '#141420']]);
  ctx.fillRect(0, 0, W, H);
  ctx.restore();
  dither(ctx, 5, 4);
}

function doorGlass(ctx, { chain = true } = {}) {
  const { glass: G, fan: F } = DR;
  ctx.fillStyle = '#000';
  ctx.fillRect(0, 0, W, H);
  // frosted glass lit from the hall: uneven, brighter low and left where the pendant is
  ctx.save();
  ctx.beginPath();
  ctx.rect(G.x, G.y, G.w, G.h);
  ctx.clip();
  ctx.fillStyle = lg(ctx, 0, G.y, 0, G.y + G.h, [[0, '#7a4a1c'], [0.5, '#d88a3a'], [1, '#f2b062']]);
  ctx.fillRect(G.x, G.y, G.w, G.h);
  glow(ctx, G.x + G.w * 0.4, G.y + G.h * 0.75, 300, '#ffe0a8', 0.45);
  const n = contrast(fbm(G.w, G.h, { scale: 5, octaves: 2, seed: 7 }), 1.6);
  ctx.globalCompositeOperation = 'multiply';
  ctx.globalAlpha = 0.18;
  ctx.drawImage(n, G.x, G.y);
  ctx.globalAlpha = 1;
  ctx.globalCompositeOperation = 'source-over';
  if (chain) {
    // the door chain across the inside, blurred by the frosting
    blurred(ctx, 5, (x) => {
      x.strokeStyle = 'rgba(20,10,4,0.95)';
      x.lineWidth = 16;
      x.lineCap = 'round';
      x.beginPath();
      x.lineWidth = 11;
      x.moveTo(G.x + G.w * 0.18, G.y + G.h * 0.36);
      x.quadraticCurveTo(G.x + G.w * 0.55, G.y + G.h * 0.47, G.x + G.w - 26, G.y + G.h * 0.38);
      x.stroke();
      x.fillStyle = 'rgba(20,10,4,0.95)';
      x.fillRect(G.x + G.w - 34, G.y + G.h * 0.3, 22, 90);
      x.fillRect(G.x + G.w * 0.14, G.y + G.h * 0.33, 26, 26);
    });
  }
  ctx.restore();
  // fanlight glow between the bars
  ctx.save();
  ctx.beginPath();
  ctx.arc(F.cx, F.cy, F.r - 4, Math.PI, 0);
  ctx.closePath();
  ctx.clip();
  ctx.fillStyle = rg(ctx, F.cx, F.cy, F.r, [[0, '#ffd49a'], [0.6, '#d88438'], [1, '#6a3a14']]);
  ctx.fillRect(F.cx - F.r, F.cy - F.r, F.r * 2, F.r);
  ctx.strokeStyle = '#000';
  ctx.lineWidth = 12;
  for (let k = 1; k < 8; k++) {
    const a = Math.PI + (k * Math.PI) / 8;
    ctx.beginPath();
    ctx.moveTo(F.cx + Math.cos(a) * 60, F.cy + Math.sin(a) * 60);
    ctx.lineTo(F.cx + Math.cos(a) * F.r, F.cy + Math.sin(a) * F.r);
    ctx.stroke();
  }
  ctx.beginPath();
  ctx.arc(F.cx, F.cy, 60, Math.PI, 0);
  ctx.stroke();
  ctx.restore();
  // the light spilling out into the rain: halo and bloom
  glow(ctx, G.x + G.w / 2, G.y + G.h / 2, 620, WARM, 0.22);
  glow(ctx, F.cx, F.cy - 80, 520, WARM, 0.2);
  bloom(ctx, 10, 0.7, 0.45);
}

function railings(ctx, sharp) {
  // spear-headed railings guarding the basement well, close to the lens, bottom right
  const r = rng(77);
  const base = H + 40;
  for (let k = 0; k < 6; k++) {
    const x = 560 + k * 150 + r() * 10;
    const top = 1260 + k * 60 + r() * 20;
    const w = 46 - k * 1.5;
    ctx.fillStyle = lg(ctx, x - w / 2, 0, x + w / 2, 0, [[0, '#050505'], [0.25, '#3a2b1d'], [0.35, '#0b0a09'], [1, '#020202']]);
    ctx.fillRect(x - w / 2, top, w, base - top);
    // spearhead
    fillPoly(ctx, [[x, top - 78], [x + w * 0.62, top + 4], [x + w * 0.3, top], [x + w * 0.3, top + 22], [x - w * 0.3, top + 22], [x - w * 0.3, top], [x - w * 0.62, top + 4]], '#060606');
    // warm rim from the lamp, cold sheen of rain
    ctx.strokeStyle = 'rgba(255,190,120,0.55)';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(x - w / 2 + 3, top + 40);
    ctx.lineTo(x - w / 2 + 3, base);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(x, top - 76);
    ctx.lineTo(x - w * 0.6, top + 3);
    ctx.stroke();
    // a drop hanging from the spear's tip and one on the shaft
    if (sharp) {
      for (const [dx, dy, rr] of [[w * 0.6, top + 14, 8], [-w / 2 + 6, top + 260 + r() * 300, 7]]) {
        ctx.fillStyle = rg(ctx, x + dx, dy, rr, [[0, 'rgba(255,240,215,0.95)'], [0.4, 'rgba(255,190,120,0.5)'], [1, 'rgba(0,0,0,0)']], x + dx - rr * 0.3, dy - rr * 0.3, 0);
        ctx.beginPath();
        ctx.arc(x + dx, dy, rr, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }
  // top rail
  ctx.fillStyle = '#060606';
  ctx.fillRect(480, 1560, W, 22);
  ctx.fillStyle = 'rgba(255,190,120,0.35)';
  ctx.fillRect(480, 1560, W, 3);
}

/* ------------------------------------------------------------------ hall (shot 3) */

const HL = (() => {
  const cam = camera({ w: W, h: H, f: 900, cx: W * 0.56, hy: H * 0.78, eye: 0.35 });
  const RISE = 0.205;
  const RUN = 0.235;
  const Z0 = 1.05;
  const tread = (i) => ({ Z: Z0 + i * RUN, Y: (i + 1) * RISE });
  const pendant = { X: 0.0, Y: 2.7, Z: 1.0 };
  const lit = (X, Y, Z) => clamp(1.5 / (1 + ((X - pendant.X) ** 2 + (Y - pendant.Y) ** 2 * 0.6 + (Z - pendant.Z) ** 2) * 3.2));
  return { cam, RISE, RUN, Z0, tread, pendant, lit };
})();

function hallScene(ctx, { lightOnly = false } = {}) {
  const { P, f } = HL.cam;
  const XL = -0.5, XR = 0.52;
  const shade = (base, lightCol, k) => (lightOnly ? mix('#000000', lightCol, clamp(k * 1.7)) : mix(mix(base, '#000000', 0.25), mix(base, lightCol, 0.4), clamp(k * 0.35)));
  ctx.fillStyle = '#000';
  ctx.fillRect(0, 0, W, H);
  // the dark top of the stairwell, a faint cold landing window high up
  if (!lightOnly) {
    ctx.fillStyle = lg(ctx, 0, 0, 0, H * 0.5, [[0, '#06070a'], [1, '#0c0b0b']]);
    ctx.fillRect(0, 0, W, H);
    glow(ctx, W * 0.42, H * 0.1, 220, '#4a5a7a', 0.18);
  }
  // right wall: dark damask wallpaper above a dado rail, receding up the stairs
  for (let i = 18; i >= -4; i--) {
    const Z = HL.Z0 + i * HL.RUN;
    const g = i < 0 ? 0 : (i + 1) * HL.RISE;
    const Zb = Z + HL.RUN;
    const a = P(XR, g + 3.2, Z), b = P(XR, g + 3.2, Zb), c = P(XR, g - 0.25, Zb), d = P(XR, g - 0.25, Z);
    const k = HL.lit(XR, g + 1, Z + 0.1);
    fillPoly(ctx, [a, b, c, d], shade('#140f0e', '#ffb468', k * 0.7));
  }
  if (!lightOnly) {
    // wallpaper pattern on the right wall: a faint damask
    const n = contrast(fbm(W, H, { scale: 26, octaves: 3, seed: 61, stretch: [0.6, 1.4] }), 2.4);
    ctx.save();
    ctx.beginPath();
    ctx.rect(P(XR, 0, 0.6)[0] - 2000, 0, 4000, H);
    ctx.clip();
    ctx.restore();
    void n;
  }
  // dado rail along the right wall, one line climbing with the stairs
  {
    const pts = [];
    for (let i = -4; i <= 18; i++) pts.push(P(XR - 0.01, (i < 0 ? 0 : (i + 1) * HL.RISE) + 0.95, HL.Z0 + i * HL.RUN));
    ctx.strokeStyle = lightOnly ? rgba('#ffc890', 0.25) : '#21190f';
    ctx.lineWidth = 9;
    ctx.beginPath();
    pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
    ctx.stroke();
  }
  // left wall beyond the banister (dimmer)
  for (let i = 18; i >= -4; i--) {
    const Z = HL.Z0 + i * HL.RUN;
    const g = i < 0 ? 0 : (i + 1) * HL.RISE;
    const Zb = Z + HL.RUN;
    const a = P(XL - 0.6, g + 3.2, Z), b = P(XL - 0.6, g + 3.2, Zb), c = P(XL - 0.6, g - 1, Zb), d = P(XL - 0.6, g - 1, Z);
    fillPoly(ctx, [a, b, c, d], shade('#0c0a09', '#ff9a50', HL.lit(XL - 0.6, g + 1, Z) * 0.35));
  }
  // the thirteen treads: riser, tread, the worn runner, a brass rod at each riser
  for (let i = 15; i >= -1; i--) {
    const Z = HL.Z0 + i * HL.RUN;
    const Y = i < 0 ? 0 : i * HL.RISE;
    const top = i < 0 ? 0 : Y + HL.RISE;
    const k = HL.lit(0, top, Z + HL.RUN / 2);
    const dark = i > 12 ? 0.25 : 1;
    if (i >= 0) {
      const a = P(XL, top, Z), b = P(XR, top, Z), c = P(XR, Y, Z), d = P(XL, Y, Z);
      fillPoly(ctx, [a, b, c, d], shade('#120d0b', '#d58a4a', k * 0.7 * dark));
      // runner on the riser
      const ra = P(-0.3, top, Z), rb = P(0.3, top, Z), rc = P(0.3, Y, Z), rd = P(-0.3, Y, Z);
      fillPoly(ctx, [ra, rb, rc, rd], shade('#2a0f0d', '#c0603a', k * 0.75 * dark));
    }
    if (top < HL.cam.eye + 0.4 || i < 3) {
      const a = P(XL, top, Z + HL.RUN), b = P(XR, top, Z + HL.RUN), c = P(XR, top, Z), d = P(XL, top, Z);
      const pale = i === 3 ? 0.35 : 0;
      fillPoly(ctx, [a, b, c, d], shade(mix('#1c1511', '#4a3a2c', pale), '#ffbf7a', k * dark));
      const ra = P(-0.3, top, Z + HL.RUN), rb = P(0.3, top, Z + HL.RUN), rc = P(0.3, top, Z), rd = P(-0.3, top, Z);
      fillPoly(ctx, [ra, rb, rc, rd], shade(mix('#33110e', '#5a2a20', pale * 1.5), '#e07a4a', k * dark));
    }
    // nosing edge and brass rod
    if (i >= 0) {
      const n1 = P(XL, top, Z), n2 = P(XR, top, Z);
      ctx.strokeStyle = lightOnly ? rgba('#ffd090', 0.6 * k * dark) : rgba(i === 3 ? '#b49a7a' : '#6a5440', 0.5 + 0.5 * k * dark);
      ctx.lineWidth = Math.max(1, f * 0.014 / Z);
      ctx.beginPath();
      ctx.moveTo(n1[0], n1[1]);
      ctx.lineTo(n2[0], n2[1]);
      ctx.stroke();
      const r1 = P(-0.31, Y + 0.012, Z - 0.01), r2 = P(0.31, Y + 0.012, Z - 0.01);
      ctx.strokeStyle = rgba('#ffd890', (lightOnly ? 0.9 : 0.35) * clamp(k * 1.3) * dark);
      ctx.lineWidth = Math.max(1, f * 0.012 / Z);
      ctx.beginPath();
      ctx.moveTo(r1[0], r1[1]);
      ctx.lineTo(r2[0], r2[1]);
      ctx.stroke();
    }
  }
  // hall floor: old boards in front of the first step
  for (let Z = HL.Z0; Z > 0.35; Z -= 0.12) {
    const a = P(-1.2, 0, Z), b = P(1.2, 0, Z), c = P(1.2, 0, Z - 0.12), d = P(-1.2, 0, Z - 0.12);
    fillPoly(ctx, [a, b, c, d], shade(Z * 31 % 2 > 1 ? '#17110d' : '#1a130f', '#d0884a', HL.lit(0, 0, Z) * 0.8));
  }
  // banister on the left: handrail climbing into the dark
  const rail = [];
  for (let i = -1; i <= 15; i++) rail.push(P(XL, (i + 1) * HL.RISE + 0.95, HL.Z0 + i * HL.RUN));
  ctx.strokeStyle = lightOnly ? rgba('#ffc080', 0.5) : '#1b100a';
  ctx.lineWidth = 24;
  ctx.beginPath();
  rail.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
  ctx.stroke();
  if (!lightOnly) {
    ctx.strokeStyle = rgba('#ffcf98', 0.4);
    ctx.lineWidth = 3;
    ctx.beginPath();
    rail.slice(0, 7).forEach(([x, y], i) => (i ? ctx.lineTo(x, y - 9) : ctx.moveTo(x, y - 9)));
    ctx.stroke();
  }
  // spindles (two per tread) between the treads and the rail
  for (let i = 14; i >= 0; i--) {
    for (const off of [0.06, 0.17]) {
      const Z = HL.Z0 + i * HL.RUN + off;
      const g = (i + 1) * HL.RISE;
      const a = P(XL + 0.02, g, Z), b = P(XL + 0.02, g + 0.95 - 0.05, Z);
      ctx.strokeStyle = shade('#0d0806', '#a8683a', HL.lit(XL, g + 0.5, Z) * 0.6);
      ctx.lineWidth = Math.max(2, f * 0.03 / Z);
      ctx.beginPath();
      ctx.moveTo(a[0], a[1]);
      ctx.lineTo(b[0], b[1]);
      ctx.stroke();
    }
  }
}

function hallGlass(ctx) {
  // the broken wine glass on treads 2-3: the stem lying, a curved shard catching light, dark drops of wine
  const { P, f } = HL.cam;
  const t2 = HL.tread(1);
  const [sx, sy] = P(-0.08, t2.Y + 0.01, t2.Z + 0.1);
  const s = f / t2.Z;
  // wine drops and a smear
  ctx.fillStyle = 'rgba(40,4,8,0.9)';
  for (const [dx, dy, r] of [[-0.12, 0.02, 0.035], [0.05, 0.04, 0.02], [0.18, 0.01, 0.026], [-0.2, 0.05, 0.015], [0.24, 0.06, 0.012]]) {
    ctx.beginPath();
    ctx.ellipse(sx + dx * s, sy + dy * s, r * s, r * s * 0.4, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = 'rgba(70,8,14,0.85)';
  ctx.beginPath();
  ctx.moveTo(sx - 0.06 * s, sy + 0.05 * s);
  ctx.quadraticCurveTo(sx + 0.02 * s, sy + 0.02 * s, sx + 0.12 * s, sy + 0.07 * s);
  ctx.lineTo(sx + 0.13 * s, sy + 0.09 * s);
  ctx.quadraticCurveTo(sx, sy + 0.06 * s, sx - 0.06 * s, sy + 0.07 * s);
  ctx.fill();
  // stem and foot, lying on its side
  ctx.strokeStyle = 'rgba(220,235,245,0.55)';
  ctx.lineWidth = 0.012 * s;
  ctx.beginPath();
  ctx.moveTo(sx - 0.02 * s, sy - 0.01 * s);
  ctx.lineTo(sx + 0.16 * s, sy - 0.03 * s);
  ctx.stroke();
  ctx.beginPath();
  ctx.ellipse(sx + 0.17 * s, sy - 0.03 * s, 0.012 * s, 0.045 * s, 0.1, 0, Math.PI * 2);
  ctx.stroke();
  // the bowl's curved shard
  ctx.lineWidth = 0.008 * s;
  ctx.beginPath();
  ctx.arc(sx - 0.1 * s, sy - 0.06 * s, 0.07 * s, Math.PI * 0.95, Math.PI * 1.8);
  ctx.stroke();
  // specular glints
  for (const [dx, dy, r] of [[-0.14, -0.1, 0.02], [0.12, -0.03, 0.012], [-0.04, -0.09, 0.008]]) glow(ctx, sx + dx * s, sy + dy * s, r * s * 3, '#fff6e8', 0.9);
  // small shards scattered on tread 3
  const r = rng(5);
  for (let k = 0; k < 10; k++) {
    const x = sx + (r() - 0.5) * 0.5 * s, y = sy - (0.06 + r() * 0.06) * s;
    ctx.fillStyle = `rgba(230,240,255,${0.25 + r() * 0.4})`;
    fillPoly(ctx, [[x, y], [x + r() * 8 + 3, y + r() * 3], [x + r() * 4, y + r() * 5 + 2]], ctx.fillStyle);
  }
}

/* ------------------------------------------------------------------ phone (shot 4) */

const PH = { cx: 566, cy: 1150, w: 420, h: 860, rot: -0.2, r: 64 };

function floorboards(ctx) {
  const plank = 150;
  const grain = fbm(W, H, { scale: 120, octaves: 6, seed: 21, stretch: [0.12, 4] });
  for (let x = -40, k = 0; x < W; x += plank, k++) {
    const r = rng(k + 3);
    ctx.fillStyle = mix('#22160e', '#3e2a19', r());
    ctx.fillRect(x, 0, plank, H);
    // board ends
    const cut = 300 + r() * 1400;
    ctx.fillStyle = 'rgba(0,0,0,0.6)';
    ctx.fillRect(x, cut, plank, 5);
    // nails
    for (const yy of [cut - 40, cut + 40]) {
      ctx.fillStyle = 'rgba(10,8,6,0.9)';
      ctx.beginPath();
      ctx.arc(x + 30, yy, 6, 0, Math.PI * 2);
      ctx.arc(x + plank - 30, yy, 6, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = 'rgba(0,0,0,0.75)';
    ctx.fillRect(x + plank - 4, 0, 4, H);
  }
  texture(ctx, contrast(grain, 1.8), 'overlay', 0.3);
  // wear: a paler track where people walk to the stairs, dust in the gaps
  atop(ctx, (x) => {
    x.fillStyle = lg(x, W * 0.2, 0, W * 0.8, 0, [[0, 'rgba(120,90,60,0)'], [0.5, 'rgba(120,90,60,0.12)'], [1, 'rgba(120,90,60,0)']]);
    x.fillRect(0, 0, W, H);
  }, 'lighter', 1);
  // the bottom tread's edge across the top: runner and a brass rod
  ctx.fillStyle = lg(ctx, 0, 0, 0, 230, [[0, '#14090a'], [0.8, '#2a1210'], [1, '#0a0505']]);
  ctx.fillRect(0, 0, W, 230);
  ctx.fillStyle = lg(ctx, 0, 230, 0, 290, [[0, 'rgba(0,0,0,0.9)'], [1, 'rgba(0,0,0,0)']]);
  ctx.fillRect(0, 230, W, 60);
  ctx.fillStyle = lg(ctx, 0, 200, 0, 222, [[0, '#f0cc80'], [0.5, '#8a6028'], [1, '#2a1a08']]);
  ctx.fillRect(220, 200, 700, 22);
  // light: warm from the hall pendant above the top of frame, falling off; the rest goes cold and dark
  ctx.fillStyle = lg(ctx, 0, 0, 0, H, [[0, 'rgba(0,0,0,0)'], [0.45, 'rgba(0,0,0,0.35)'], [1, 'rgba(0,4,12,0.85)']]);
  ctx.fillRect(0, 0, W, H);
  atop(ctx, (x) => glow(x, W * 0.45, 120, 1300, '#ffb46a', 0.3, 'source-over', 0.9), 'lighter', 1);
  // the phone's shadow on the boards (soft, under it)
  ctx.save();
  ctx.translate(PH.cx + 18, PH.cy + 26);
  ctx.rotate(PH.rot);
  ctx.filter = 'blur(26px)';
  ctx.fillStyle = 'rgba(0,0,0,0.85)';
  ctx.fillRect(-PH.w / 2, -PH.h / 2, PH.w, PH.h);
  ctx.restore();
  dither(ctx, 6, 8);
}

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function phoneBody(ctx) {
  ctx.save();
  ctx.translate(PH.cx, PH.cy);
  ctx.rotate(PH.rot);
  const { w, h, r } = PH;
  // violet case
  roundRect(ctx, -w / 2, -h / 2, w, h, r);
  ctx.fillStyle = lg(ctx, -w / 2, 0, w / 2, 0, [[0, '#3a2a7a'], [0.08, '#6a50d8'], [0.5, '#5a44c0'], [0.92, '#3c2c88'], [1, '#22184a']]);
  ctx.fill();
  // warm rim from the pendant on the upper edge
  ctx.strokeStyle = 'rgba(255,200,150,0.35)';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(-w / 2 + r, -h / 2 + 2);
  ctx.lineTo(w / 2 - r, -h / 2 + 2);
  ctx.stroke();
  // screen glass (dark), reflecting the pendant as a soft smear
  roundRect(ctx, -w / 2 + 22, -h / 2 + 22, w - 44, h - 44, r - 18);
  ctx.fillStyle = '#05050a';
  ctx.fill();
  ctx.save();
  ctx.clip();
  ctx.fillStyle = lg(ctx, -w / 2, -h / 2, w / 2, h / 2, [[0, 'rgba(255,220,170,0.10)'], [0.35, 'rgba(255,220,170,0.02)'], [1, 'rgba(255,255,255,0)']]);
  ctx.fillRect(-w / 2, -h / 2, w, h);
  glow(ctx, -w * 0.18, -h * 0.36, 130, '#ffd8a0', 0.12, 'lighter', 0.6);
  ctx.restore();
  // camera dot and buttons
  ctx.fillStyle = '#000';
  ctx.beginPath();
  ctx.arc(0, -h / 2 + 52, 11, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#2a1e5a';
  ctx.fillRect(w / 2 - 2, -h * 0.22, 8, 120);
  ctx.restore();
}

function phoneScreen(ctx) {
  ctx.save();
  ctx.translate(PH.cx, PH.cy);
  ctx.rotate(PH.rot);
  const { w, h, r } = PH;
  roundRect(ctx, -w / 2 + 22, -h / 2 + 22, w - 44, h - 44, r - 18);
  ctx.clip();
  ctx.fillStyle = lg(ctx, 0, -h / 2, 0, h / 2, [[0, '#241a5c'], [0.55, '#191243'], [1, '#0c0a22']]);
  ctx.fillRect(-w / 2, -h / 2, w, h);
  glow(ctx, 0, -h * 0.1, 360, '#7a5cff', 0.35);
  ctx.fillStyle = '#f2eeff';
  ctx.textAlign = 'center';
  ctx.font = '500 30px -apple-system, "Helvetica Neue", Arial, sans-serif';
  ctx.fillText('Thursday 10 December', 0, -h / 2 + 170);
  ctx.font = '600 150px -apple-system, "Helvetica Neue", Arial, sans-serif';
  ctx.fillText('23:47', 0, -h / 2 + 320);
  // notification card
  const cy = -h / 2 + 430;
  roundRect(ctx, -w / 2 + 44, cy, w - 88, 150, 30);
  ctx.fillStyle = 'rgba(255,255,255,0.16)';
  ctx.fill();
  roundRect(ctx, -w / 2 + 70, cy + 34, 76, 76, 18);
  ctx.fillStyle = '#7a5cff';
  ctx.fill();
  // the Lamplight lamp glyph
  ctx.fillStyle = '#fff';
  fillPoly(ctx, [[-w / 2 + 92, cy + 62], [-w / 2 + 124, cy + 62], [-w / 2 + 118, cy + 50], [-w / 2 + 98, cy + 50]], '#fff');
  ctx.fillRect(-w / 2 + 106, cy + 62, 4, 26);
  ctx.fillRect(-w / 2 + 96, cy + 88, 24, 4);
  ctx.textAlign = 'left';
  ctx.fillStyle = 'rgba(255,255,255,0.7)';
  ctx.font = '600 22px -apple-system, "Helvetica Neue", Arial, sans-serif';
  ctx.fillText('LAMPLIGHT', -w / 2 + 166, cy + 52);
  ctx.textAlign = 'right';
  ctx.fillText('now', w / 2 - 70, cy + 52);
  ctx.textAlign = 'left';
  ctx.fillStyle = '#fff';
  ctx.font = '700 32px -apple-system, "Helvetica Neue", Arial, sans-serif';
  ctx.fillText('Sparrow', -w / 2 + 166, cy + 92);
  ctx.fillStyle = 'rgba(255,255,255,0.85)';
  ctx.font = '400 26px -apple-system, "Helvetica Neue", Arial, sans-serif';
  ctx.fillText('1 new message', -w / 2 + 166, cy + 126);
  // home bar
  ctx.fillStyle = 'rgba(255,255,255,0.75)';
  roundRect(ctx, -70, h / 2 - 60, 140, 8, 4);
  ctx.fill();
  // glass sheen
  ctx.fillStyle = lg(ctx, -w / 2, -h / 2, w / 2, h / 2, [[0, 'rgba(255,255,255,0.08)'], [0.3, 'rgba(255,255,255,0)'], [1, 'rgba(255,255,255,0)']]);
  ctx.fillRect(-w / 2, -h / 2, w, h);
  ctx.restore();
}

function sleeve(ctx) {
  // the edge of a grey-lilac knitted cardigan sleeve in the bottom-left corner (no hand)
  ctx.save();
  ctx.translate(-60, H - 120);
  ctx.rotate(-0.5);
  ctx.fillStyle = lg(ctx, 0, -200, 0, 200, [[0, '#3a3440'], [0.5, '#2a2530'], [1, '#121015']]);
  ctx.beginPath();
  ctx.ellipse(0, 0, 420, 190, 0, 0, Math.PI * 2);
  ctx.fill();
  // ribbed cuff
  ctx.strokeStyle = 'rgba(0,0,0,0.5)';
  ctx.lineWidth = 8;
  for (let k = -360; k < 360; k += 22) {
    ctx.beginPath();
    ctx.moveTo(k, -170);
    ctx.lineTo(k + 10, 170);
    ctx.stroke();
  }
  ctx.restore();
  atop(ctx, (x) => glow(x, 360, H - 420, 300, '#ffc080', 0.25, 'source-over'), 'lighter', 1);
}

/* ------------------------------------------------------------------ layers */

const LAYERS = {
  /** Low cloud lit orange-grey from the city below; deep blue-black above. */
  sp_cs_st_sky: {
    w: W / 2,
    h: H / 2,
    paint(ctx, w, h) {
      ctx.fillStyle = lg(ctx, 0, 0, 0, h, [
        [0, '#04060b'],
        [0.25, '#0b0d14'],
        [0.42, '#231c1c'],
        [0.52, '#4a3326'],
        [0.62, '#5a3a24'],
        [1, '#2a1d16'],
      ]);
      ctx.fillRect(0, 0, w, h);
      const n = contrast(fbm(w, h, { scale: 220, octaves: 6, seed: 5, stretch: [2.4, 1] }), 1.7);
      const dark = tintMask(n, '#05060a', 0.75, 1.6);
      ctx.globalAlpha = 0.9;
      ctx.drawImage(dark, 0, 0);
      const n2 = contrast(fbm(w, h, { scale: 160, octaves: 5, seed: 8, stretch: [2, 1] }), 1.5);
      const litc = tintMask(n2, '#c9814a', 0.35, 2.2);
      ctx.globalCompositeOperation = 'lighter';
      ctx.save();
      ctx.beginPath();
      ctx.rect(0, h * 0.3, w, h * 0.5);
      ctx.clip();
      ctx.drawImage(litc, 0, 0);
      ctx.restore();
      ctx.globalCompositeOperation = 'source-over';
      ctx.globalAlpha = 1;
      dither(ctx, 4, 2);
    },
  },
  /** The top of the hill: chimneys and roofs of the next streets, sunk in sodium haze. */
  sp_cs_st_far: {
    w: W,
    h: H,
    paint(ctx) {
      const r = rng(42);
      const yTop = ST.cam.P(0, ST.ground(46) + 0.2, 46)[1];
      // two ranks of roofs, the farther paler
      for (const [rank, col, alpha, base] of [[0, '#5d4c47', 0.85, yTop - 120], [1, '#3a302f', 0.95, yTop - 40]]) {
        ctx.fillStyle = rgba(col, alpha);
        ctx.beginPath();
        ctx.moveTo(0, H);
        let x = -20;
        let y = base;
        while (x < W + 40) {
          const wdt = 30 + r() * 70;
          const hh = r() * 40 - 10;
          ctx.lineTo(x, y - hh);
          ctx.lineTo(x + wdt, y - hh);
          if (r() < 0.4) {
            // chimney
            const cx = x + r() * wdt * 0.6;
            ctx.lineTo(cx, y - hh);
            ctx.lineTo(cx, y - hh - 18 - r() * 14);
            ctx.lineTo(cx + 10 + r() * 8, y - hh - 18 - r() * 14);
            ctx.lineTo(cx + 12 + r() * 8, y - hh);
          }
          x += wdt;
          y = base + (rank ? 0 : r() * 6);
        }
        ctx.lineTo(W + 40, H);
        ctx.closePath();
        ctx.fill();
      }
      // far street lamps as glows in the haze
      for (let k = 0; k < 9; k++) glow(ctx, r() * W, yTop - 60 - r() * 60, 30 + r() * 30, SODIUM, 0.25);
      blurAll(ctx, 2.5);
    },
  },
  /** Wren Steps: the flight, the terraces, number 14 halfway up on the right, the lamps. */
  sp_cs_st_main: {
    w: W,
    h: H,
    paint(ctx) {
      ctx.drawImage(street(), 0, 0);
    },
  },
  /** Light only (screen): lanterns, lit windows, number 14's fanlight and box room, with bloom. */
  sp_cs_st_glow: {
    w: W,
    h: H,
    paint(ctx) {
      ctx.fillStyle = '#000';
      ctx.fillRect(0, 0, W, H);
      streetLights(ctx);
    },
  },
  /** Foreground: the iron lamp post right by the lens on the left, out of focus, warm rim. */
  sp_cs_st_post: {
    w: W / 2,
    h: H / 2,
    paint(ctx, w, h) {
      const x = w * 0.08;
      ctx.fillStyle = lg(ctx, x - 70, 0, x + 70, 0, [[0, '#030303'], [0.6, '#0b0a09'], [0.82, '#5a3b1e'], [0.9, '#140e09'], [1, '#050505']]);
      ctx.fillRect(x - 70, -10, 140, h + 20);
      // collar rings
      for (const y of [h * 0.62, h * 0.66]) {
        ctx.fillStyle = '#050505';
        ctx.fillRect(x - 86, y, 172, 26);
        ctx.fillStyle = 'rgba(255,170,90,0.4)';
        ctx.fillRect(x + 60, y, 20, 26);
      }
      // rain drops beading on the iron, catching the lamp
      const r = rng(4);
      for (let k = 0; k < 30; k++) glow(ctx, x + 30 + r() * 40, r() * h, 6 + r() * 6, '#ffd0a0', 0.5);
      blurAll(ctx, 9);
    },
  },
  /** Foreground bottom: the wet street at the foot of the steps, a puddle reflecting the lamps and the flight. */
  sp_cs_st_puddle: {
    w: W,
    h: H,
    paint(ctx) {
      // a foreground plane: the wet street at the foot of the steps, low and close (the crane rises off it)
      const y0 = H * 0.66;
      ctx.fillStyle = '#08090b';
      ctx.fillRect(0, y0, W, H - y0);
      const r = rng(12);
      for (let y = y0; y < H + 60; y += 14 + (y - y0) * 0.09) {
        const rowH = 12 + (y - y0) * 0.09;
        for (let x = -r() * 60; x < W + 60; x += rowH * 1.7) {
          ctx.fillStyle = mix('#111216', '#24221e', r() * 0.8);
          ctx.beginPath();
          ctx.ellipse(x, y, rowH * 0.8, rowH * 0.42, 0, 0, Math.PI * 2);
          ctx.fill();
          // wet highlight on each cobble's far edge
          ctx.strokeStyle = `rgba(255,190,120,${0.05 + r() * 0.12})`;
          ctx.lineWidth = 1.5;
          ctx.beginPath();
          ctx.ellipse(x, y, rowH * 0.8, rowH * 0.42, 0, Math.PI * 1.1, Math.PI * 1.9);
          ctx.stroke();
        }
      }
      // the puddle: the flight, the terraces and the lamps mirrored in black water
      ctx.save();
      ctx.beginPath();
      ctx.ellipse(W * 0.5, y0 + 430, W * 0.72, 360, 0.03, 0, Math.PI * 2);
      ctx.clip();
      ctx.fillStyle = '#030406';
      ctx.fillRect(0, y0, W, H - y0);
      ctx.translate(0, y0 + 40);
      ctx.scale(1, -0.62);
      ctx.translate(0, -H * 0.62);
      ctx.filter = 'blur(3px) brightness(0.7)';
      ctx.drawImage(street(), 0, 0);
      ctx.restore();
      // the nearest lamp's long warm reflection
      const L = ST.lamps[0];
      const [lx] = ST.cam.P(L.X, L.Y, L.Z);
      ctx.save();
      ctx.translate(lx + 30, y0 + 360);
      ctx.scale(0.22, 1);
      glow(ctx, 0, 0, 420, WARM, 0.5);
      ctx.restore();
      // soft top edge
      ctx.save();
      ctx.globalCompositeOperation = 'destination-out';
      ctx.fillStyle = lg(ctx, 0, y0 - 4, 0, y0 + 60, [[0, 'rgba(0,0,0,1)'], [1, 'rgba(0,0,0,0)']]);
      ctx.fillRect(0, y0 - 10, W, 70);
      ctx.restore();
      dither(ctx, 5, 13);
    },
  },

  /* door */
  sp_cs_dr_wall: { w: W, h: H, paint: doorLayer },
  sp_cs_dr_glass: { w: W, h: H, paint: (ctx) => doorGlass(ctx) },
  /** A dark shape passing behind the frosted glass (someone in the hall), on its own for a multiply pass. */
  sp_cs_dr_figure: {
    w: 330,
    h: 380,
    paint(ctx, w, h) {
      blurred(ctx, 22, (x) => {
        x.fillStyle = 'rgba(20,10,6,0.85)';
        x.beginPath();
        x.ellipse(w * 0.5, h * 0.3, w * 0.14, h * 0.16, 0, 0, Math.PI * 2);
        x.fill();
        x.beginPath();
        x.ellipse(w * 0.5, h * 0.95, w * 0.3, h * 0.6, 0, 0, Math.PI * 2);
        x.fill();
      });
    },
  },
  sp_cs_dr_rail: { w: W, h: H, paint: (ctx) => railings(ctx, true) },
  sp_cs_dr_rail_soft: {
    w: W / 2,
    h: H / 2,
    paint(ctx) {
      ctx.scale(0.5, 0.5);
      railings(ctx, false);
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      blurAll(ctx, 8);
    },
  },

  /* hall */
  sp_cs_hl_stairs: {
    w: W,
    h: H,
    paint(ctx) {
      hallScene(ctx);
      const n = contrast(fbm(W, H, { scale: 14, octaves: 3, seed: 33, stretch: [0.5, 1.5] }), 1.8);
      texture(ctx, n, 'overlay', 0.1);
      dither(ctx, 6, 5);
    },
  },
  /** The pendant's light on its own (screen): it swings with the lamp. */
  sp_cs_hl_light: {
    w: W,
    h: H,
    paint(ctx) {
      hallScene(ctx, { lightOnly: true });
      const { P } = HL.cam;
      const p = P(0, 0.4, 1.3);
      glow(ctx, p[0], p[1], 900, '#ffb066', 0.22, 'lighter', 0.8);
      // the banister's spindles throw long slanting bars of shadow across the treads and up the wall
      ctx.save();
      ctx.globalCompositeOperation = 'destination-out';
      ctx.filter = 'blur(7px)';
      for (let k = -6; k < 14; k++) {
        const x0 = 120 + k * 105;
        ctx.fillStyle = 'rgba(0,0,0,0.72)';
        fillPoly(ctx, [[x0, H], [x0 + 46, H], [x0 + 46 + 900, H - 1500], [x0 + 900 + 8, H - 1500]], ctx.fillStyle);
      }
      ctx.restore();
      bloom(ctx, 14, 0.5, 0.5);
    },
  },
  sp_cs_hl_glass: { w: W, h: H, paint: hallGlass },
  /** Foreground: two banister spindles right by the lens, out of focus. */
  sp_cs_hl_spindles: {
    w: W / 2,
    h: H / 2,
    paint(ctx, w, h) {
      for (const [x, k] of [[w * 0.1, 1], [w * 0.36, 0.85]]) {
        const sw = 70 * k;
        ctx.fillStyle = lg(ctx, x - sw, 0, x + sw, 0, [[0, '#030202'], [0.55, '#140b06'], [0.75, '#6a3a1a'], [0.85, '#1a0e08'], [1, '#030202']]);
        // turned profile: swellings and rings
        ctx.beginPath();
        ctx.moveTo(x - sw * 0.6, h);
        for (let y = h; y > -10; y -= 8) {
          const t = y / h;
          const prof = 0.55 + 0.25 * Math.sin(t * 9) ** 8 + 0.2 * Math.exp(-(((t - 0.5) / 0.06) ** 2));
          ctx.lineTo(x - sw * prof, y);
        }
        for (let y = -10; y < h; y += 8) {
          const t = y / h;
          const prof = 0.55 + 0.25 * Math.sin(t * 9) ** 8 + 0.2 * Math.exp(-(((t - 0.5) / 0.06) ** 2));
          ctx.lineTo(x + sw * prof, y);
        }
        ctx.closePath();
        ctx.fill();
      }
      blurAll(ctx, 10);
    },
  },

  /* phone */
  sp_cs_ph_floor: { w: W, h: H, paint: floorboards },
  sp_cs_ph_sleeve: {
    w: W / 2,
    h: H / 2,
    paint(ctx) {
      ctx.scale(0.5, 0.5);
      sleeve(ctx);
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      blurAll(ctx, 9);
    },
  },
  sp_cs_ph_phone: { w: W, h: H, paint: phoneBody },
  sp_cs_ph_screen: { w: W, h: H, paint: phoneScreen },
  /** The screen's violet light on the boards (screen blend). */
  sp_cs_ph_spill: {
    w: W / 2,
    h: H / 2,
    paint(ctx, w, h) {
      ctx.fillStyle = '#000';
      ctx.fillRect(0, 0, w, h);
      glow(ctx, PH.cx / 2, PH.cy / 2, 520, '#7a5cff', 0.5, 'lighter', 1.25);
      glow(ctx, PH.cx / 2, PH.cy / 2, 260, '#9d86ff', 0.35, 'lighter', 1.5);
    },
  },
};

/* ================================================================== the finished film (Dec 29, 2026) */
// Shots box room (new: who Ruth is and what Lamplight is), opened, landing and office, in the approved style.

/* ------------------------------------------------------------------ box room (shot 2) */

// Ruth's box room, seen from the doorway (Daniel's side of the wall, on a second viewing): a small desk under a
// rainy sash window, the brass desk lamp still on, her chair pushed back and empty, the Lamplight card by the
// window. The work phone and her mug are gone: she took them downstairs at 23:31.
const BX = (() => {
  const cam = camera({ w: W, h: H, f: 1300, cx: W * 0.5, hy: H * 0.47, eye: 1.42 });
  const lamp = { X: -0.42, Y: 1.12, Z: 2.55 };
  const lit = (X, Y, Z, k = 1) => clamp((1.25 / (1 + ((X - lamp.X) ** 2 + (Y - lamp.Y) ** 2 * 1.4 + (Z - lamp.Z) ** 2) * 2.4)) * k);
  return { cam, lamp, lit, XL: -1.05, XR: 1.05, ZB: 3.0, CEIL: 2.5 };
})();

function bxShade(base, k, light = '#ffb262') {
  return mix(mix(base, '#000000', 0.35), mix(base, light, 0.55), clamp(k));
}

function boxRoom(ctx) {
  const { P } = BX.cam;
  const { XL, XR, ZB, CEIL } = BX;
  ctx.fillStyle = '#050507';
  ctx.fillRect(0, 0, W, H);
  // back wall, side walls, floor, ceiling: flat paint, then the lamp's light laid over (no cells, no seams)
  fillPoly(ctx, [P(XL, CEIL, ZB), P(XR, CEIL, ZB), P(XR, 0, ZB), P(XL, 0, ZB)], '#1c1715');
  fillPoly(ctx, [P(XL, CEIL, 0.6), P(XL, CEIL, ZB), P(XL, 0, ZB), P(XL, 0, 0.6)], '#161211');
  fillPoly(ctx, [P(XR, CEIL, 0.6), P(XR, CEIL, ZB), P(XR, 0, ZB), P(XR, 0, 0.6)], '#141110');
  fillPoly(ctx, [P(XL, 0, ZB), P(XR, 0, ZB), P(XR, 0, 0.6), P(XL, 0, 0.6)], '#1d140f');
  fillPoly(ctx, [P(XL, CEIL, 0.6), P(XR, CEIL, 0.6), P(XR, CEIL, ZB), P(XL, CEIL, ZB)], '#100d0c');
  // faded striped wallpaper on the back wall
  ctx.save();
  path(ctx, [P(XL, CEIL, ZB), P(XR, CEIL, ZB), P(XR, 0, ZB), P(XL, 0, ZB)]);
  ctx.clip();
  for (let X = XL; X < XR; X += 0.09) {
    const a = P(X, CEIL, ZB), b = P(X + 0.03, 0, ZB);
    ctx.fillStyle = 'rgba(60,45,38,0.35)';
    ctx.fillRect(a[0], a[1], b[0] - a[0], b[1] - a[1]);
  }
  ctx.restore();
  // the lamp's light: warm pool on the wall behind it, falling off across the room; the corners stay black
  {
    const L = BX.lamp;
    const wl = P(L.X, L.Y + 0.15, ZB);
    atop(ctx, (x) => {
      glow(x, wl[0], wl[1], 760, '#ffae5e', 0.5, 'source-over', 0.9);
      const fl = P(L.X + 0.2, 0, 2.0);
      glow(x, fl[0], fl[1], 700, '#ff9c4e', 0.28, 'lighter', 0.45);
    }, 'lighter', 1);
    ctx.fillStyle = rg(ctx, wl[0], wl[1] + 120, 1100, [[0, 'rgba(0,0,0,0)'], [0.5, 'rgba(0,0,0,0.35)'], [1, 'rgba(0,0,0,0.9)']]);
    ctx.fillRect(0, 0, W, H);
  }
  // corner lines where the walls meet catch a little light
  ctx.strokeStyle = 'rgba(0,0,0,0.6)';
  ctx.lineWidth = 4;
  for (const X of [XL, XR]) {
    const a = P(X, CEIL, ZB), b = P(X, 0, ZB);
    ctx.beginPath();
    ctx.moveTo(a[0], a[1]);
    ctx.lineTo(b[0], b[1]);
    ctx.stroke();
  }
  // floorboards' seams and a worn rug under the chair
  ctx.strokeStyle = 'rgba(0,0,0,0.45)';
  ctx.lineWidth = 2;
  for (let X = XL; X <= XR; X += 0.14) {
    const a = P(X, 0, 0.6), b = P(X, 0, ZB);
    ctx.beginPath();
    ctx.moveTo(a[0], a[1]);
    ctx.lineTo(b[0], b[1]);
    ctx.stroke();
  }
  fillPoly(ctx, [P(-0.75, 0.002, 2.4), P(0.65, 0.002, 2.4), P(0.75, 0.002, 1.0), P(-0.85, 0.002, 1.0)], rgba('#3a1a1e', 0.55));
  // skirting
  fillPoly(ctx, [P(XL, 0.1, ZB), P(XR, 0.1, ZB), P(XR, 0, ZB), P(XL, 0, ZB)], '#191210');
  // the sash window: night outside, rain running on the glass, distant lights blurred
  const wx0 = -0.38, wx1 = 0.62, wy0 = 1.05, wy1 = 2.2;
  const A = P(wx0, wy1, ZB), Bp = P(wx1, wy1, ZB), C = P(wx1, wy0, ZB), D = P(wx0, wy0, ZB);
  fillPoly(ctx, [[A[0] - 26, A[1] - 26], [Bp[0] + 26, Bp[1] - 26], [C[0] + 26, C[1] + 40], [D[0] - 26, D[1] + 40]], bxShade('#3a322c', 0.35));
  {
    const ww = C[0] - A[0], wh = C[1] - A[1];
    const night = canvas(ww, wh);
    const n = night.getContext('2d');
    n.fillStyle = lg(n, 0, 0, 0, wh, [[0, '#070a12'], [0.6, '#0c1220'], [1, '#141625']]);
    n.fillRect(0, 0, ww, wh);
    const r = rng(77);
    // the terrace opposite: dark roofs, two lit windows, a far lamp
    n.fillStyle = '#05070c';
    n.fillRect(0, wh * 0.55, ww, wh);
    for (const [x, y, rad, col, a] of [[0.2, 0.68, 40, '#ffa850', 0.5], [0.72, 0.62, 30, '#ffb060', 0.4], [0.5, 0.9, 80, SODIUM, 0.35]]) glow(n, x * ww, y * wh, rad, col, a);
    // rain on the glass: runs and beads
    for (let k = 0; k < 70; k++) {
      const x = r() * ww, y = r() * wh, len = 20 + r() * 110;
      n.strokeStyle = `rgba(190,205,235,${0.08 + r() * 0.18})`;
      n.lineWidth = 1 + r() * 2;
      n.beginPath();
      n.moveTo(x, y);
      n.quadraticCurveTo(x + (r() - 0.5) * 8, y + len / 2, x + (r() - 0.5) * 6, y + len);
      n.stroke();
      glow(n, x, y + len, 5 + r() * 4, '#cfd8ff', 0.35);
    }
    ctx.save();
    ctx.filter = 'blur(1.2px)';
    ctx.drawImage(night, A[0], A[1]);
    ctx.restore();
    // glazing bars: a two-over-two sash
    ctx.fillStyle = bxShade('#2e2722', 0.3);
    ctx.fillRect(A[0], A[1] + wh * 0.5 - 9, ww, 18);
    ctx.fillRect(A[0] + ww * 0.5 - 6, A[1], 12, wh);
    // the lamp reflected in the glass
    glow(ctx, A[0] + ww * 0.16, A[1] + wh * 0.82, 70, '#ffc27a', 0.35);
  }
  // curtains half drawn, heavy, the left one lit by the lamp
  for (const [x0, x1, kk] of [[wx0 - 0.3, wx0 + 0.02, 0.9], [wx1 - 0.02, wx1 + 0.28, 0.35]]) {
    for (let k = 0; k < 6; k++) {
      const xa = lerp(x0, x1, k / 6), xb = lerp(x0, x1, (k + 1) / 6);
      const fold = 0.5 + 0.5 * Math.sin(k * 1.7);
      const pa = P(xa, CEIL - 0.1, ZB - 0.03), pb = P(xb + 0.002, 0.98, ZB - 0.03);
      const c1 = bxShade(mix('#3b1d22', '#1a0c10', fold), BX.lit((xa + xb) / 2, 1.5, ZB) * kk);
      const c2 = bxShade(mix('#3b1d22', '#1a0c10', 1 - fold), BX.lit((xa + xb) / 2, 1.5, ZB) * kk);
      ctx.fillStyle = lg(ctx, pa[0], 0, pb[0], 0, [[0, c1], [1, c2]]);
      ctx.fillRect(pa[0], pa[1], pb[0] - pa[0], pb[1] - pa[1]);
    }
  }
  // the Lamplight card propped in the window corner: violet, the white lamp, the name
  {
    const c0 = P(0.3, 1.38, ZB - 0.06), c1 = P(0.56, 1.06, ZB - 0.06);
    const cw = c1[0] - c0[0], ch = c1[1] - c0[1];
    ctx.save();
    ctx.translate(c0[0], c0[1]);
    ctx.rotate(-0.04);
    ctx.fillStyle = bxShade('#7a5cff', 0.35, '#ffd2a0');
    roundRect(ctx, 0, 0, cw, ch, 6);
    ctx.fill();
    ctx.fillStyle = 'rgba(245,240,255,0.92)';
    fillPoly(ctx, [[cw * 0.4, ch * 0.2], [cw * 0.6, ch * 0.2], [cw * 0.66, ch * 0.42], [cw * 0.34, ch * 0.42]], ctx.fillStyle);
    ctx.fillRect(cw * 0.48, ch * 0.42, cw * 0.04, ch * 0.2);
    ctx.fillRect(cw * 0.4, ch * 0.6, cw * 0.2, ch * 0.04);
    ctx.font = `700 ${Math.round(ch * 0.13)}px "Archivo", -apple-system, "Helvetica Neue", Arial, sans-serif`;
    ctx.textAlign = 'center';
    ctx.fillText('LAMPLIGHT', cw / 2, ch * 0.83);
    ctx.restore();
  }
  // the desk: top, front apron, legs; the notebook, a pen, an empty charging cable, the lamp
  const dx0 = -0.72, dx1 = 0.72, dz0 = 2.25, dz1 = 2.95, dy = 0.76;
  const kd = (X, Z) => BX.lit(X, dy, Z);
  for (let i = 0; i < 16; i++)
    for (let j = 0; j < 8; j++) {
      const X0 = lerp(dx0, dx1, i / 16), X1 = lerp(dx0, dx1, (i + 1) / 16) + 0.002, Z0 = lerp(dz0, dz1, j / 8), Z1 = lerp(dz0, dz1, (j + 1) / 8) + 0.002;
      fillPoly(ctx, [P(X0, dy, Z1), P(X1, dy, Z1), P(X1, dy, Z0), P(X0, dy, Z0)], bxShade('#4a2e1c', kd((X0 + X1) / 2, (Z0 + Z1) / 2) * 1.15, '#ffbe78'));
    }
  for (let i = 0; i < 16; i++) {
    const X0 = lerp(dx0, dx1, i / 16), X1 = lerp(dx0, dx1, (i + 1) / 16) + 0.002;
    fillPoly(ctx, [P(X0, dy, dz0), P(X1, dy, dz0), P(X1, dy - 0.1, dz0), P(X0, dy - 0.1, dz0)], bxShade('#2a190f', kd((X0 + X1) / 2, dz0) * 0.55));
  }
  ctx.strokeStyle = rgba('#ffd6a0', 0.35);
  ctx.lineWidth = 3;
  {
    const a = P(dx0, dy, dz0), b = P(dx1, dy, dz0);
    ctx.beginPath();
    ctx.moveTo(a[0], a[1]);
    ctx.lineTo(b[0], b[1]);
    ctx.stroke();
  }
  for (const X of [dx0 + 0.04, dx1 - 0.08]) fillPoly(ctx, [P(X, dy - 0.1, dz0 + 0.02), P(X + 0.05, dy - 0.1, dz0 + 0.02), P(X + 0.05, 0, dz0 + 0.02), P(X, 0, dz0 + 0.02)], '#140c08');
  // grain of the desk top
  {
    const g = contrast(fbm(W, H, { scale: 90, octaves: 5, seed: 404, stretch: [3, 0.15] }), 1.6);
    const top = canvas(W, H);
    const tx = top.getContext('2d');
    fillPoly(tx, [P(dx0, dy, dz1), P(dx1, dy, dz1), P(dx1, dy, dz0), P(dx0, dy, dz0)], '#fff');
    tx.globalCompositeOperation = 'source-in';
    tx.drawImage(g, 0, 0);
    ctx.save();
    ctx.globalCompositeOperation = 'overlay';
    ctx.globalAlpha = 0.35;
    ctx.drawImage(top, 0, 0);
    ctx.restore();
  }
  // the notebook open on the desk, a pen across it
  {
    const nb = [P(0.02, dy + 0.004, 2.62), P(0.38, dy + 0.004, 2.64), P(0.4, dy + 0.004, 2.4), P(0.0, dy + 0.004, 2.38)];
    fillPoly(ctx, nb, bxShade('#d9cdb4', kd(0.2, 2.5) * 1.1, '#ffd29a'));
    ctx.strokeStyle = 'rgba(60,50,40,0.35)';
    ctx.lineWidth = 1.5;
    for (let k = 1; k < 9; k++) {
      const a = P(0.04, dy + 0.005, lerp(2.4, 2.62, k / 9)), b = P(0.37, dy + 0.005, lerp(2.42, 2.64, k / 9));
      ctx.beginPath();
      ctx.moveTo(a[0], a[1]);
      ctx.lineTo(b[0], b[1]);
      ctx.stroke();
    }
    const s1 = P(0.2, dy + 0.004, 2.64), s2 = P(0.21, dy + 0.004, 2.39);
    ctx.strokeStyle = 'rgba(0,0,0,0.35)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(s1[0], s1[1]);
    ctx.lineTo(s2[0], s2[1]);
    ctx.stroke();
    const p1 = P(0.1, dy + 0.012, 2.47), p2 = P(0.34, dy + 0.012, 2.58);
    ctx.strokeStyle = '#141018';
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.moveTo(p1[0], p1[1]);
    ctx.lineTo(p2[0], p2[1]);
    ctx.stroke();
  }
  // a white charging cable with nothing on it, curling off the desk edge
  {
    ctx.strokeStyle = bxShade('#d8d4cc', kd(0.5, 2.3), '#ffd8a8');
    ctx.lineWidth = 4;
    ctx.beginPath();
    const pts = [[0.62, dy + 0.004, 2.9], [0.55, dy + 0.004, 2.6], [0.47, dy + 0.004, 2.42], [0.55, dy + 0.004, 2.3], [0.5, dy + 0.004, 2.26]].map(([x, y, z]) => P(x, y, z));
    pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
    ctx.stroke();
  }
  // the brass desk lamp: base, arm, cream shade (light comes from under the shade)
  {
    const L = BX.lamp;
    const b0 = P(L.X, dy, L.Z + 0.05);
    const s = BX.cam.f / L.Z;
    ctx.fillStyle = '#3a2810';
    ctx.beginPath();
    ctx.ellipse(b0[0], b0[1], 0.09 * s, 0.025 * s, 0, 0, TAU);
    ctx.fill();
    const top = P(L.X + 0.03, L.Y + 0.14, L.Z + 0.05);
    ctx.strokeStyle = lg(ctx, b0[0] - 10, 0, b0[0] + 10, 0, [[0, '#2a1c08'], [0.5, '#c79a4a'], [1, '#2a1c08']]);
    ctx.lineWidth = 0.018 * s;
    ctx.beginPath();
    ctx.moveTo(b0[0], b0[1]);
    ctx.lineTo(top[0], top[1]);
    ctx.stroke();
    const sh = P(L.X, L.Y + 0.1, L.Z);
    ctx.fillStyle = lg(ctx, sh[0] - 0.14 * s, 0, sh[0] + 0.14 * s, 0, [[0, '#6a5a3a'], [0.4, '#e8d6a8'], [1, '#5a4a30']]);
    fillPoly(ctx, [[sh[0] - 0.07 * s, sh[1] - 0.06 * s], [sh[0] + 0.07 * s, sh[1] - 0.06 * s], [sh[0] + 0.15 * s, sh[1] + 0.07 * s], [sh[0] - 0.15 * s, sh[1] + 0.07 * s]], ctx.fillStyle);
  }
  // her chair: pushed back from the desk and turned a little towards the door, empty
  {
    const cx = 0.08, cz = 1.75, seat = 0.46, back = 0.95, hw = 0.22, hd = 0.21, rot = 0.35;
    const R = (x, z) => [cx + x * Math.cos(rot) - z * Math.sin(rot), cz + x * Math.sin(rot) + z * Math.cos(rot)];
    const Q = (x, y, z) => {
      const [X, Z] = R(x, z);
      return P(X, y, Z);
    };
    const wood = (k) => bxShade('#24160d', k * 0.35, '#ffb878');
    // back legs and back rest
    for (const x of [-hw, hw]) fillPoly(ctx, [Q(x - 0.02, back, hd), Q(x + 0.02, back, hd), Q(x + 0.02, 0, hd), Q(x - 0.02, 0, hd)], wood(0.25));
    for (const y of [back - 0.06, back - 0.2]) fillPoly(ctx, [Q(-hw, y + 0.05, hd), Q(hw, y + 0.05, hd), Q(hw, y, hd), Q(-hw, y, hd)], wood(0.35));
    // seat
    fillPoly(ctx, [Q(-hw, seat, hd), Q(hw, seat, hd), Q(hw, seat, -hd), Q(-hw, seat, -hd)], wood(0.55));
    fillPoly(ctx, [Q(-hw, seat, -hd), Q(hw, seat, -hd), Q(hw, seat - 0.04, -hd), Q(-hw, seat - 0.04, -hd)], wood(0.2));
    // front legs
    for (const x of [-hw, hw]) fillPoly(ctx, [Q(x - 0.02, seat - 0.04, -hd), Q(x + 0.02, seat - 0.04, -hd), Q(x + 0.02, 0, -hd), Q(x - 0.02, 0, -hd)], wood(0.18));
    // warm rim on the top rail and the seat's back edge, from the lamp behind it
    ctx.strokeStyle = rgba('#ffc890', 0.55);
    ctx.lineWidth = 3;
    for (const [a, b] of [[Q(-hw, back + 0.05 - 0.06, hd), Q(hw, back + 0.05 - 0.06, hd)], [Q(-hw, seat, hd), Q(hw, seat, hd)]]) {
      ctx.beginPath();
      ctx.moveTo(a[0], a[1] - 1);
      ctx.lineTo(b[0], b[1] - 1);
      ctx.stroke();
    }
    // its shadow on the rug
    ctx.save();
    ctx.globalAlpha = 0.5;
    ctx.filter = 'blur(18px)';
    fillPoly(ctx, [Q(-hw, 0.003, hd + 0.3), Q(hw, 0.003, hd + 0.3), Q(hw + 0.1, 0.003, -hd - 0.1), Q(-hw, 0.003, -hd - 0.1)], '#000');
    ctx.restore();
  }
  texture(ctx, contrast(fbm(W, H, { scale: 18, octaves: 3, seed: 91 }), 1.8), 'overlay', 0.08);
  dither(ctx, 6, 19);
}

/** The lamp's light alone (screen): a hot shade, a pool on the desk and the wall, bloom. */
function boxRoomLight(ctx) {
  const { P, f } = BX.cam;
  const L = BX.lamp;
  ctx.fillStyle = '#000';
  ctx.fillRect(0, 0, W, H);
  const s = f / L.Z;
  const sh = P(L.X, L.Y + 0.1, L.Z);
  glow(ctx, sh[0], sh[1] + 0.06 * s, 0.12 * s, '#fff2d8', 0.9);
  glow(ctx, sh[0], sh[1] + 0.05 * s, 0.45 * s, '#ffb866', 0.45);
  const pool = P(L.X + 0.1, 0.77, L.Z - 0.1);
  glow(ctx, pool[0], pool[1], 0.7 * s, '#ffa850', 0.32, 'lighter', 0.32);
  const wall = P(L.X, 1.3, BX.ZB);
  glow(ctx, wall[0], wall[1], 0.9 * s, '#ff9a48', 0.16, 'lighter', 1.1);
  bloom(ctx, 16, 0.5, 0.4);
}

/** Foreground: the doorframe at the left edge, close and out of focus, a sliver of landing dark beyond it. */
function boxRoomFrame(ctx, w, h) {
  ctx.fillStyle = lg(ctx, 0, 0, w * 0.16, 0, [[0, '#020202'], [0.7, '#0b0806'], [0.86, '#3a2614'], [1, 'rgba(10,6,4,0)']]);
  ctx.fillRect(0, 0, w * 0.16, h);
  ctx.fillStyle = lg(ctx, w * 0.84, 0, w, 0, [[0, 'rgba(0,0,0,0)'], [0.3, '#060505'], [1, '#020202']]);
  ctx.fillRect(w * 0.84, 0, w * 0.16, h);
  blurAll(ctx, 12);
}

Object.assign(LAYERS, {
  sp_cs_bx_room: { w: W, h: H, paint: boxRoom },
  sp_cs_bx_light: { w: W / 2, h: H / 2, paint(ctx) { ctx.scale(0.5, 0.5); boxRoomLight(ctx); } },
  sp_cs_bx_frame: { w: W / 2, h: H / 2, paint: boxRoomFrame },
});

/* ------------------------------------------------------------------ opened (shot: the screen, macro) */

// The Lamplight conversation on the work phone, so close the pixels show: Ruth's last voice reply (23:21), then
// Sparrow's "are you still there ruth" (23:47) and, under it, "Opened 23:48". Shallow focus: only the last bubble
// and the stamp are sharp. The stamp is its own layer so it can appear on the beat.
const OP = { rot: -0.044, cx: W / 2, cy: H * 0.48 };
const UI = '-apple-system, "SF Pro Text", "Helvetica Neue", "Liberation Sans", Arial, sans-serif';

function opTransform(ctx) {
  ctx.translate(OP.cx, OP.cy);
  ctx.rotate(OP.rot);
  ctx.translate(-OP.cx, -OP.cy);
}

function openedScreen(ctx) {
  ctx.fillStyle = lg(ctx, 0, 0, 0, H, [[0, '#0d0b16'], [0.5, '#0a0912'], [1, '#050409']]);
  ctx.fillRect(0, 0, W, H);
  glow(ctx, W * 0.35, H * 0.5, 900, '#7a5cff', 0.12);
  const sharp = canvas(W, H), soft = canvas(W, H), softer = canvas(W, H);
  const draw = (c, fn) => {
    const x = c.getContext('2d');
    x.save();
    opTransform(x);
    fn(x);
    x.restore();
  };
  // far (out of focus): the header and Ruth's voice reply
  draw(softer, (x) => {
    x.fillStyle = 'rgba(255,255,255,0.06)';
    x.fillRect(-200, 0, W + 400, 250);
    x.fillStyle = '#7a5cff';
    x.beginPath();
    x.arc(200, 150, 58, 0, TAU);
    x.fill();
    x.fillStyle = '#f4f0ff';
    x.font = `600 60px ${UI}`;
    x.fillText('Sparrow', 290, 150);
    x.fillStyle = 'rgba(244,240,255,0.55)';
    x.font = `400 38px ${UI}`;
    x.fillText('caller · anonymous', 290, 205);
  });
  draw(soft, (x) => {
    x.fillStyle = 'rgba(244,240,255,0.5)';
    x.font = `400 40px ${UI}`;
    x.fillText('do you ever think about leaving', 150, 420);
    // Ruth's voice reply, violet, right-aligned
    roundRect(x, 330, 520, 660, 170, 85);
    x.fillStyle = lg(x, 330, 520, 990, 690, [[0, '#8a6dff'], [1, '#6a4cf0']]);
    x.fill();
    x.fillStyle = '#fff';
    x.beginPath();
    x.arc(430, 605, 50, 0, TAU);
    x.fill();
    x.fillStyle = '#6a4cf0';
    fillPoly(x, [[415, 580], [452, 605], [415, 630]], '#6a4cf0');
    const r = rng(23);
    for (let k = 0; k < 22; k++) {
      const hh = 12 + r() * 60;
      x.fillStyle = k < 9 ? '#fff' : 'rgba(255,255,255,0.6)';
      roundRect(x, 510 + k * 15, 605 - hh / 2, 8, hh, 4);
      x.fill();
    }
    x.fillStyle = 'rgba(255,255,255,0.85)';
    x.font = `500 38px ${UI}`;
    x.fillText('0:09', 900, 620);
    x.fillStyle = 'rgba(244,240,255,0.45)';
    x.font = `400 34px ${UI}`;
    x.textAlign = 'right';
    x.fillText('Ruth · 23:21', 990, 745);
    x.textAlign = 'left';
    // the reply bar at the bottom
    roundRect(x, 80, 1820, 990, 140, 70);
    x.fillStyle = 'rgba(255,255,255,0.08)';
    x.fill();
    x.fillStyle = 'rgba(244,240,255,0.4)';
    x.font = `400 44px ${UI}`;
    x.fillText('Hold to reply', 160, 1905);
  });
  // in focus: Sparrow's last message
  draw(sharp, (x) => {
    x.fillStyle = 'rgba(244,240,255,0.6)';
    x.font = `500 38px ${UI}`;
    x.fillText('Sparrow', 165, 900);
    roundRect(x, 130, 935, 800, 250, 70);
    x.fillStyle = '#2b2933';
    x.fill();
    x.fillStyle = '#f3f1f7';
    x.font = `400 76px ${UI}`;
    x.fillText('are you still there', 200, 1040);
    x.fillText('ruth', 200, 1135);
    x.fillStyle = 'rgba(243,241,247,0.45)';
    x.font = `400 36px ${UI}`;
    x.fillText('23:47', 800, 1140);
  });
  ctx.save();
  ctx.filter = 'blur(9px)';
  ctx.drawImage(softer, 0, 0);
  ctx.filter = 'blur(4px)';
  ctx.drawImage(soft, 0, 0);
  ctx.restore();
  // focus falls off above and below the bubble
  ctx.drawImage(sharp, 0, 0);
  // the screen's subpixels (moire up close) and a faint scan of the backlight
  {
    const px = canvas(6, 6);
    const p = px.getContext('2d');
    p.fillStyle = 'rgba(255,40,70,0.06)';
    p.fillRect(0, 0, 2, 6);
    p.fillStyle = 'rgba(40,255,100,0.05)';
    p.fillRect(2, 0, 2, 6);
    p.fillStyle = 'rgba(40,90,255,0.07)';
    p.fillRect(4, 0, 2, 6);
    p.fillStyle = 'rgba(0,0,0,0.25)';
    p.fillRect(0, 5, 6, 1);
    ctx.save();
    opTransform(ctx);
    ctx.fillStyle = ctx.createPattern(px, 'repeat');
    ctx.fillRect(-300, -300, W + 600, H + 600);
    ctx.restore();
  }
  // glass: a warm smear of the hall pendant reflected top right, a dust speck, a fingerprint whorl
  glow(ctx, W * 0.78, H * 0.2, 520, '#ffb070', 0.13, 'lighter', 0.7);
  const r = rng(61);
  ctx.strokeStyle = 'rgba(255,230,200,0.018)';
  ctx.lineWidth = 3;
  for (let k = 0; k < 14; k++) {
    ctx.beginPath();
    ctx.ellipse(W * 0.66, H * 0.72, 60 + k * 14, 40 + k * 10, 0.6, 0, TAU * 0.8);
    ctx.stroke();
  }
  for (let k = 0; k < 6; k++) glow(ctx, r() * W, r() * H, 6 + r() * 8, '#ffffff', 0.15);
  ctx.fillStyle = rg(ctx, W * 0.45, H * 0.53, 1300, [[0, 'rgba(0,0,0,0)'], [0.55, 'rgba(0,0,0,0.2)'], [1, 'rgba(0,0,0,0.8)']]);
  ctx.fillRect(0, 0, W, H);
  dither(ctx, 5, 31);
}

function openedStamp(ctx) {
  opTransform(ctx);
  ctx.fillStyle = '#a7a3b3';
  ctx.font = `500 46px ${UI}`;
  ctx.fillText('Opened 23:48', 165, 1260);
}

/** A hand's shadow reaching across the screen from the top right (someone picking the phone up). No skin. */
function openedShadow(ctx, w, h) {
  ctx.scale(w / W, h / H);
  ctx.translate(-40, 380);
  ctx.fillStyle = '#0b0712';
  ctx.filter = 'blur(70px)';
  ctx.globalAlpha = 0.55;
  ctx.beginPath();
  ctx.ellipse(1230, 520, 480, 700, 0, 0, TAU);
  ctx.fill();
  ctx.filter = 'blur(26px)';
  ctx.globalAlpha = 0.95;
  ctx.beginPath();
  ctx.moveTo(1100, -250);
  ctx.lineTo(1550, -250);
  ctx.lineTo(1550, 1250);
  ctx.quadraticCurveTo(1280, 1080, 1130, 940);
  ctx.quadraticCurveTo(1000, 540, 1100, -250);
  ctx.fill();
  ctx.lineCap = 'round';
  ctx.strokeStyle = '#0b0712';
  for (const [x0, y0, x1, y1, cx, cy, wdt] of [
    [1100, 380, 520, 660, 780, 470, 82],
    [1140, 540, 560, 880, 820, 690, 86],
    [1160, 720, 650, 1080, 900, 890, 80],
    [1170, 900, 790, 1210, 960, 1060, 70],
    [1020, 100, 700, 360, 860, 170, 92],
  ]) {
    ctx.lineWidth = wdt;
    ctx.beginPath();
    ctx.moveTo(x0, y0);
    ctx.quadraticCurveTo(cx, cy, x1, y1);
    ctx.stroke();
  }
}

Object.assign(LAYERS, {
  sp_cs_opened_screen: { w: W, h: H, paint: openedScreen },
  sp_cs_opened_stamp: { w: W, h: H, paint: openedStamp },
  sp_cs_opened_shadow: { w: W / 2, h: H / 2, paint: openedShadow },
});

/* ------------------------------------------------------------------ landing (shot: the light goes off) */

// From the hall floor, up the thirteen steps to the landing: the pendant over the stairwell, the bedroom door
// ajar and dark on the left, the box-room door ajar on the right with Ruth's lamp still on behind it (a slit of warm
// light). Two passes: `dark` (after 23:50, only the slit) and `light` (the pendant's light alone, for a screen
// layer that switches off). A third layer is the shadow of whoever crosses in front of the slit.
const LD = (() => {
  const cam = camera({ w: W, h: H, f: 1150, cx: W * 0.52, hy: H * 0.86, eye: 1.2 });
  const RISE = 0.205, RUN = 0.235, Z0 = 1.2;
  const top = 13 * RISE;
  const ZL = Z0 + 13 * RUN;
  const ZB = 5.4;
  const pend = { X: -0.02, Y: 4.25, Z: 3.1 };
  const slit = { X: 0.3, Y: 3.7, Z: ZB - 0.1 };
  const litP = (X, Y, Z) => clamp(1.6 / (1 + ((X - pend.X) ** 2 + (Y - pend.Y) ** 2 * 0.9 + (Z - pend.Z) ** 2) * 1.6));
  const litS = (X, Y, Z) => clamp(0.45 / (1 + ((X - slit.X) ** 2 * 3 + (Y - slit.Y) ** 2 * 0.8 + (Z - slit.Z) ** 2 * 2) * 3));
  return { cam, RISE, RUN, Z0, top, ZL, ZB, pend, slit, litP, litS, XL: -0.5, XR: 0.52, XW: -1.1, CEIL: 5.05 };
})();

function landingScene(ctx, mode) {
  const { P, f } = LD.cam;
  const { XL, XR, XW, ZB, CEIL, top } = LD;
  const light = mode === 'light';
  // base colour lit by the pendant (light pass) or by the box room's slit only (dark pass)
  const sh = (base, X, Y, Z, k = 1) => {
    if (light) return mix('#000000', mix(base, '#ffb468', 0.65), clamp(LD.litP(X, Y, Z) * k * 0.9));
    const s = LD.litS(X, Y, Z) * k;
    return mix(mix(base, '#000000', 0.7), mix(base, '#ff9c50', 0.6), clamp(s));
  };
  ctx.fillStyle = '#000';
  ctx.fillRect(0, 0, W, H);
  const strip = (pts, base, at, k) => fillPoly(ctx, pts, sh(base, ...at, k));
  // ceiling, landing wall and side walls: flat paint, then light laid over them (no cells)
  const flat = (pts, base) => fillPoly(ctx, pts, light ? '#000000' : mix(base, '#000000', 0.8));
  const surf = canvas(W, H);
  const sx = surf.getContext('2d');
  const plane = (pts) => fillPoly(sx, pts, '#fff');
  flat([P(XW, CEIL, 0.6), P(XR, CEIL, 0.6), P(XR, CEIL, ZB), P(XW, CEIL, ZB)], '#1a1614');
  flat([P(XW, CEIL, ZB), P(XR, CEIL, ZB), P(XR, top, ZB), P(XW, top, ZB)], '#241c18');
  flat([P(XR, CEIL, 0.6), P(XR, CEIL, ZB), P(XR, 0, ZB), P(XR, 0, 0.6)], '#1d1714');
  flat([P(XW, CEIL, 0.6), P(XW, CEIL, ZB), P(XW, 0, ZB), P(XW, 0, 0.6)], '#16120f');
  plane([P(XW, CEIL, 0.6), P(XR, CEIL, 0.6), P(XR, CEIL, ZB), P(XW, CEIL, ZB)]);
  plane([P(XW, CEIL, ZB), P(XR, CEIL, ZB), P(XR, top, ZB), P(XW, top, ZB)]);
  plane([P(XR, CEIL, 0.6), P(XR, CEIL, ZB), P(XR, 0, ZB), P(XR, 0, 0.6)]);
  plane([P(XW, CEIL, 0.6), P(XW, CEIL, ZB), P(XW, 0, ZB), P(XW, 0, 0.6)]);
  {
    const lights = canvas(W, H);
    const lx = lights.getContext('2d');
    if (light) {
      const [px, py] = P(LD.pend.X, LD.pend.Y, LD.pend.Z);
      glow(lx, px, py, 900, '#ffa858', 0.42, 'lighter', 1.25);
      glow(lx, px, py + 400, 700, '#ff9a50', 0.18, 'lighter', 1);
      const w2 = P(0, top + 1.2, ZB);
      glow(lx, w2[0], w2[1], 420, '#ffb468', 0.2, 'lighter', 1);
    } else {
      const sl = P(LD.slit.X - 0.25, LD.slit.Y - 0.3, ZB);
      glow(lx, sl[0], sl[1], 330, '#ff9c50', 0.24, 'lighter', 1.3);
      const cl = P(0.05, CEIL, ZB - 0.4);
      glow(lx, cl[0], cl[1], 300, '#ff9c50', 0.08, 'lighter', 0.6);
    }
    lx.globalCompositeOperation = 'destination-in';
    lx.drawImage(surf, 0, 0);
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    ctx.drawImage(lights, 0, 0);
    ctx.restore();
  }
  // faint stripes of old wallpaper on the right wall, catching the light at a grazing angle
  ctx.save();
  path(ctx, [P(XR, CEIL, 0.6), P(XR, CEIL, ZB), P(XR, 0, ZB), P(XR, 0, 0.6)]);
  ctx.clip();
  ctx.globalAlpha = light ? 0.12 : 0.05;
  for (let Z = 0.7; Z < ZB; Z += 0.16) {
    const p0 = P(XR, CEIL, Z), p1 = P(XR, 0, Z);
    ctx.strokeStyle = '#000';
    ctx.lineWidth = (f * 0.02) / Z;
    ctx.beginPath();
    ctx.moveTo(p0[0], p0[1]);
    ctx.lineTo(p1[0], p1[1]);
    ctx.stroke();
  }
  ctx.restore();
  // the bedroom door (left), ajar: a black gap; the box-room door (right), ajar: a slit of lamplight
  const door = (x0, x1, base, k = 1) => {
    strip([P(x0 - 0.06, top + 2.08, ZB - 0.01), P(x1 + 0.06, top + 2.08, ZB - 0.01), P(x1 + 0.06, top, ZB - 0.01), P(x0 - 0.06, top, ZB - 0.01)], '#3a3029', [(x0 + x1) / 2, top + 1.2, ZB], k);
    strip([P(x0, top + 2.02, ZB - 0.02), P(x1, top + 2.02, ZB - 0.02), P(x1, top, ZB - 0.02), P(x0, top, ZB - 0.02)], base, [(x0 + x1) / 2, top + 1.2, ZB], k);
    // panels
    for (const [a, b] of [[top + 1.15, top + 1.9], [top + 0.15, top + 1.0]]) {
      const p = [P(x0 + 0.1, b, ZB - 0.025), P(x1 - 0.1, b, ZB - 0.025), P(x1 - 0.1, a, ZB - 0.025), P(x0 + 0.1, a, ZB - 0.025)];
      ctx.strokeStyle = light ? 'rgba(0,0,0,0.5)' : 'rgba(0,0,0,0.7)';
      ctx.lineWidth = 3;
      path(ctx, p);
      ctx.stroke();
    }
  };
  door(-0.98, -0.2, '#2c2420');
  // bedroom: open into black
  fillPoly(ctx, [P(-0.98, top + 2.02, ZB - 0.03), P(-0.82, top + 2.02, ZB - 0.03), P(-0.82, top, ZB - 0.03), P(-0.98, top, ZB - 0.03)], '#010101');
  door(0.02, 0.5, '#2e2622', light ? 1 : 0.25);
  // the box-room door stands in its own shadow: the lamp is behind it
  if (!light) {
    // the slit of warm light down the box-room door's edge and its spill on the frame
    const a = P(0.02, top + 2.02, ZB - 0.03), b = P(0.07, top, ZB - 0.03);
    ctx.fillStyle = lg(ctx, 0, a[1], 0, b[1], [[0, '#ffc07a'], [0.6, '#ffae5e'], [1, '#ff9a48']]);
    ctx.fillRect(a[0], a[1], Math.max(6, b[0] - a[0]), b[1] - a[1]);
    glow(ctx, a[0] + 4, (a[1] + b[1]) / 2, 200, '#ffa050', 0.25, 'lighter', 2.6);
  }
  // dado rail on the right wall climbing with the stairs, then level along the landing
  {
    const pts = [];
    for (let i = 0; i <= 13; i++) pts.push(P(XR - 0.01, i * LD.RISE + 0.95, LD.Z0 + i * LD.RUN));
    pts.push(P(XR - 0.01, top + 0.95, ZB));
    ctx.strokeStyle = light ? rgba('#ffc890', 0.12) : '#0e0a08';
    ctx.lineWidth = 5;
    ctx.beginPath();
    pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
    ctx.stroke();
  }
  // the thirteen treads, top first (the fourth from the bottom pale and worn: the step that sings)
  for (let i = 12; i >= 0; i--) {
    const Z = LD.Z0 + i * LD.RUN;
    const Y = i * LD.RISE, T = Y + LD.RISE;
    strip([P(XL, T, Z), P(XR, T, Z), P(XR, Y, Z), P(XL, Y, Z)], '#120d0b', [0, T, Z], 0.75);
    strip([P(-0.3, T, Z - 0.001), P(0.3, T, Z - 0.001), P(0.3, Y, Z - 0.001), P(-0.3, Y, Z - 0.001)], '#2a0f0d', [0, T, Z], 0.8);
    if (T < LD.cam.eye) {
      const pale = i === 3 ? 0.4 : 0;
      strip([P(XL, T, Z + LD.RUN), P(XR, T, Z + LD.RUN), P(XR, T, Z), P(XL, T, Z)], mix('#1c1511', '#4a3a2c', pale), [0, T, Z + 0.1], 1);
      strip([P(-0.3, T, Z + LD.RUN), P(0.3, T, Z + LD.RUN), P(0.3, T, Z), P(-0.3, T, Z)], mix('#33110e', '#5a2a20', pale * 1.5), [0, T, Z + 0.1], 1);
    }
    const n1 = P(XL, T, Z), n2 = P(XR, T, Z);
    ctx.strokeStyle = light ? rgba('#ffd090', 0.55 * LD.litP(0, T, Z)) : rgba('#3a2a1c', 0.6);
    ctx.lineWidth = Math.max(1.5, (f * 0.014) / Z);
    ctx.beginPath();
    ctx.moveTo(n1[0], n1[1]);
    ctx.lineTo(n2[0], n2[1]);
    ctx.stroke();
  }
  // banister: the rail climbing on the left, spindles, then turning along the landing edge
  const rail = [];
  for (let i = -1; i <= 13; i++) rail.push(P(XL, (i + 1) * LD.RISE + 0.92, LD.Z0 + i * LD.RUN));
  ctx.strokeStyle = light ? rgba('#ffc080', 0.45) : '#070504';
  ctx.lineWidth = 20;
  ctx.beginPath();
  rail.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
  ctx.stroke();
  for (let i = 12; i >= 0; i--)
    for (const off of [0.06, 0.17]) {
      const Z = LD.Z0 + i * LD.RUN + off;
      const g = (i + 1) * LD.RISE;
      const a = P(XL + 0.02, g, Z), b = P(XL + 0.02, g + 0.88, Z);
      ctx.strokeStyle = sh('#0d0806', XL, g + 0.5, Z, 0.8);
      ctx.lineWidth = Math.max(2, (f * 0.026) / Z);
      ctx.beginPath();
      ctx.moveTo(a[0], a[1]);
      ctx.lineTo(b[0], b[1]);
      ctx.stroke();
    }
  // the pendant: cord, shade; its bulb only burns in the light pass
  {
    const { X, Y, Z } = LD.pend;
    const c0 = P(X, CEIL, Z), c1 = P(X, Y + 0.18, Z);
    ctx.strokeStyle = light ? 'rgba(255,200,140,0.25)' : '#060504';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(c0[0], c0[1]);
    ctx.lineTo(c1[0], c1[1]);
    ctx.stroke();
    const s = f / Z;
    const [px, py] = P(X, Y, Z);
    ctx.fillStyle = light ? lg(ctx, px - 0.2 * s, 0, px + 0.2 * s, 0, [[0, '#6a4a2a'], [0.5, '#f0d2a0'], [1, '#6a4a2a']]) : '#0b0807';
    fillPoly(ctx, [[px - 0.06 * s, py - 0.16 * s], [px + 0.06 * s, py - 0.16 * s], [px + 0.19 * s, py + 0.03 * s], [px - 0.19 * s, py + 0.03 * s]], ctx.fillStyle);
    if (light) {
      glow(ctx, px, py + 0.05 * s, 0.1 * s, '#fff4dc', 1);
      glow(ctx, px, py + 0.1 * s, 0.6 * s, '#ffb866', 0.5);
      glow(ctx, px, py + 0.6 * s, 2.6 * s, '#ff9c50', 0.22, 'lighter', 0.8);
    }
  }
  if (light) bloom(ctx, 14, 0.45, 0.45);
  else {
    texture(ctx, contrast(fbm(W, H, { scale: 18, octaves: 3, seed: 92 }), 1.8), 'overlay', 0.08);
  }
  dither(ctx, 5, light ? 71 : 72);
}

/** The shadow of whoever crosses the landing in front of the slit (multiply). */
function landingFigure(ctx, w, h) {
  blurred(ctx, 14, (x) => {
    x.fillStyle = 'rgba(6,3,2,0.95)';
    x.beginPath();
    x.ellipse(w * 0.5, h * 0.2, w * 0.17, h * 0.12, 0, 0, TAU);
    x.fill();
    x.beginPath();
    x.moveTo(w * 0.12, h * 1.05);
    x.quadraticCurveTo(w * 0.1, h * 0.38, w * 0.5, h * 0.33);
    x.quadraticCurveTo(w * 0.9, h * 0.38, w * 0.88, h * 1.05);
    x.fill();
  });
}

/** Foreground: the newel post and the end of the rail, right by the lens on the right. */
function landingNewel(ctx, w, h) {
  const x = w * 0.97;
  ctx.fillStyle = lg(ctx, x - 80, 0, x + 80, 0, [[0, '#020101'], [0.3, '#24140a'], [0.42, '#0e0805'], [1, '#010101']]);
  ctx.fillRect(x - 80, h * 0.5, 160, h);
  ctx.fillRect(x - 100, h * 0.47, 200, 50);
  ctx.beginPath();
  ctx.ellipse(x, h * 0.46, 60, 34, 0, 0, TAU);
  ctx.fill();
  blurAll(ctx, 11);
}

Object.assign(LAYERS, {
  sp_cs_landing: { w: W, h: H, paint: (ctx) => landingScene(ctx, 'dark') },
  sp_cs_landing_light: { w: W, h: H, paint: (ctx) => landingScene(ctx, 'light') },
  sp_cs_landing_figure: { w: 300, h: 520, paint: landingFigure },
  sp_cs_landing_banister: { w: W / 2, h: H / 2, paint: landingNewel },
});

/* ------------------------------------------------------------------ office (last shot: Saturday, 21:40) */

// The detective's office, two nights later: a tall window on the river city in rain (bridges, lights in the
// water), a plain desk in the dark, the phone face up. Nothing personal. The phone's screen is its own layer.
const OF = { phone: { cx: 640, cy: 1560, w: 250, h: 500, rot: 0.12 }, deskY: 1250 };

function officeWindow(ctx) {
  // night sky low and heavy, lit from below by the city
  ctx.fillStyle = lg(ctx, 0, 0, 0, H, [[0, '#05070d'], [0.35, '#0c1220'], [0.5, '#1c2032'], [0.56, '#2a2630'], [0.6, '#0a0c12'], [1, '#05060a']]);
  ctx.fillRect(0, 0, W, H);
  const r = rng(808);
  const sky = contrast(fbm(W, H * 0.6, { scale: 260, octaves: 5, seed: 81, stretch: [2.2, 1] }), 1.5);
  ctx.save();
  ctx.globalAlpha = 0.5;
  ctx.drawImage(tintMask(sky, '#2a3048', 0.6, 1.4), 0, 0);
  ctx.restore();
  const horizon = H * 0.56;
  // far skyline: three ranks of blocks, the farther lost in rain haze
  for (const [rank, col, hmax, lights] of [[0, '#1a1c28', 260, 0.12], [1, '#11131c', 380, 0.2], [2, '#0a0b11', 470, 0.3]]) {
    let x = -30;
    while (x < W + 30) {
      const bw = 40 + r() * 110;
      const bh = 60 + r() * hmax * (0.4 + 0.6 * Math.abs(Math.sin(x * 0.004 + rank)));
      ctx.fillStyle = col;
      ctx.fillRect(x, horizon - bh, bw, bh + 4);
      // lit windows
      for (let y = horizon - bh + 12; y < horizon - 8; y += 16)
        for (let xx = x + 6; xx < x + bw - 6; xx += 13)
          if (r() < lights) {
            ctx.fillStyle = rgba(r() < 0.8 ? '#ffc27a' : '#cfe0ff', 0.25 + r() * 0.4 - rank * 0.05);
            ctx.fillRect(xx, y, 5, 7);
          }
      x += bw + r() * 8;
    }
  }
  // the river: black water, broken reflections of the lights
  ctx.fillStyle = '#04050a';
  ctx.fillRect(0, horizon, W, H * 0.12);
  for (let k = 0; k < 140; k++) {
    const x = r() * W, y = horizon + 10 + r() * H * 0.1;
    ctx.fillStyle = rgba(r() < 0.75 ? '#ffb468' : '#9fb8ff', 0.08 + r() * 0.2);
    ctx.fillRect(x, y, 2 + r() * 10, 2);
  }
  // a bridge across the river: a low arch and its chain of lamps
  ctx.strokeStyle = '#0c0d14';
  ctx.lineWidth = 16;
  ctx.beginPath();
  ctx.moveTo(-40, horizon + 40);
  ctx.quadraticCurveTo(W * 0.5, horizon - 30, W + 40, horizon + 30);
  ctx.stroke();
  for (let k = 0; k <= 18; k++) {
    const t = k / 18, x = lerp(-40, W + 40, t), y = (1 - t) ** 2 * (horizon + 40) + 2 * (1 - t) * t * (horizon - 30) + t * t * (horizon + 30) - 14;
    glow(ctx, x, y, 14, '#ffd08a', 0.7);
    glow(ctx, x, y + 70, 10, '#ffb060', 0.18, 'lighter', 4);
  }
  // window frame: mullions and transom, dark
  ctx.fillStyle = '#07080b';
  for (const x of [0, W * 0.5 - 14, W - 28]) ctx.fillRect(x, 0, 28, H);
  ctx.fillRect(0, H * 0.24, W, 22);
  ctx.fillRect(0, OF.deskY - 70, W, 70);
  // rain on the glass: runs, beads, a fogged lower pane
  for (let k = 0; k < 160; k++) {
    const x = r() * W, y = r() * (OF.deskY - 80), len = 20 + r() * 140;
    ctx.strokeStyle = `rgba(200,212,240,${0.05 + r() * 0.15})`;
    ctx.lineWidth = 1 + r() * 2.2;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.quadraticCurveTo(x + (r() - 0.5) * 10, y + len / 2, x + (r() - 0.5) * 8, y + len);
    ctx.stroke();
    if (r() < 0.5) glow(ctx, x, y + len, 4 + r() * 5, '#dfe6ff', 0.35);
  }
  ctx.fillStyle = lg(ctx, 0, H * 0.4, 0, OF.deskY, [[0, 'rgba(60,70,90,0)'], [1, 'rgba(60,70,90,0.22)']]);
  ctx.fillRect(0, H * 0.4, W, OF.deskY - H * 0.4);
  // the room's dark wall below the sill
  ctx.fillStyle = '#040405';
  ctx.fillRect(0, OF.deskY - 8, W, H);
  dither(ctx, 5, 83);
}

function officeDesk(ctx) {
  const y = OF.deskY;
  // desk top seen from above at a low angle: dark wood, cold window light on its far edge
  fillPoly(ctx, [[-60, y + 10], [W + 60, y + 10], [W + 200, H + 40], [-200, H + 40]], lg(ctx, 0, y, 0, H, [[0, '#2a2628'], [0.15, '#17140f'], [1, '#070605']]));
  texture(ctx, contrast(fbm(W, H, { scale: 140, octaves: 5, seed: 84, stretch: [4, 0.12] }), 1.6), 'overlay', 0.25);
  ctx.strokeStyle = 'rgba(150,170,210,0.35)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(-60, y + 11);
  ctx.lineTo(W + 60, y + 11);
  ctx.stroke();
  // reflection of the window's lights in the desk varnish
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  const r = rng(85);
  for (let k = 0; k < 40; k++) glow(ctx, r() * W, y + 40 + r() * 120, 14 + r() * 20, '#ffb468', 0.05, 'lighter', 0.3);
  ctx.restore();
  // closed laptop, left
  fillPoly(ctx, [[60, y + 150], [470, y + 130], [520, y + 330], [40, y + 360]], '#121317');
  ctx.strokeStyle = 'rgba(160,175,210,0.3)';
  ctx.lineWidth = 2;
  path(ctx, [[60, y + 150], [470, y + 130], [520, y + 330], [40, y + 360]]);
  ctx.stroke();
  // a notebook and pen, right of it
  fillPoly(ctx, [[820, y + 160], [1100, y + 175], [1130, y + 420], [800, y + 410]], '#2a2720');
  ctx.strokeStyle = '#0a0908';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(840, y + 300);
  ctx.lineTo(1080, y + 340);
  ctx.stroke();
  // a cold coffee in a plain white cup, far right
  ctx.fillStyle = lg(ctx, 960, 0, 1070, 0, [[0, '#8a8c94'], [0.35, '#c9c6c0'], [0.7, '#5a5a60'], [1, '#202024']]);
  ctx.fillRect(960, y + 30, 110, 120);
  ctx.beginPath();
  ctx.ellipse(1015, y + 30, 55, 14, 0, 0, TAU);
  ctx.fill();
  ctx.fillStyle = '#1a120c';
  ctx.beginPath();
  ctx.ellipse(1015, y + 32, 46, 10, 0, 0, TAU);
  ctx.fill();
  // the phone face up, dark glass, its shadow
  const { cx, cy, w, h, rot } = OF.phone;
  ctx.save();
  ctx.translate(cx + 14, cy + 20);
  ctx.rotate(rot);
  ctx.scale(1, 0.55);
  ctx.filter = 'blur(18px)';
  ctx.fillStyle = 'rgba(0,0,0,0.8)';
  ctx.fillRect(-w / 2, -h / 2, w, h);
  ctx.restore();
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(rot);
  ctx.scale(1, 0.55);
  roundRect(ctx, -w / 2, -h / 2, w, h, 36);
  ctx.fillStyle = '#16171c';
  ctx.fill();
  roundRect(ctx, -w / 2 + 10, -h / 2 + 10, w - 20, h - 20, 28);
  ctx.fillStyle = '#050507';
  ctx.fill();
  ctx.restore();
  // the far side of the room sinks into black
  ctx.fillStyle = lg(ctx, 0, y, 0, H, [[0, 'rgba(0,0,0,0)'], [1, 'rgba(0,0,0,0.6)']]);
  ctx.fillRect(0, y, W, H - y);
  dither(ctx, 5, 86);
}

function officeScreen(ctx) {
  const { cx, cy, w, h, rot } = OF.phone;
  ctx.fillStyle = '#000';
  ctx.fillRect(0, 0, W, H);
  // its light on the desk
  glow(ctx, cx, cy, 420, '#9fb4ff', 0.22, 'lighter', 0.5);
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(rot);
  ctx.scale(1, 0.55);
  roundRect(ctx, -w / 2 + 10, -h / 2 + 10, w - 20, h - 20, 28);
  ctx.clip();
  ctx.fillStyle = lg(ctx, 0, -h / 2, 0, h / 2, [[0, '#2a3350'], [1, '#141828']]);
  ctx.fillRect(-w / 2, -h / 2, w, h);
  ctx.fillStyle = 'rgba(255,255,255,0.75)';
  ctx.textAlign = 'center';
  ctx.font = `500 20px ${UI}`;
  ctx.fillText('incoming call', 0, -h / 2 + 60);
  ctx.fillStyle = '#7a5cff';
  ctx.beginPath();
  ctx.arc(0, -h / 2 + 130, 44, 0, TAU);
  ctx.fill();
  ctx.fillStyle = '#fff';
  ctx.font = `600 34px ${UI}`;
  ctx.fillText('AM', 0, -h / 2 + 142);
  ctx.font = `600 34px ${UI}`;
  ctx.fillText('Agnes Mbeki', 0, -h / 2 + 225);
  ctx.fillStyle = 'rgba(255,255,255,0.7)';
  ctx.font = `400 22px ${UI}`;
  ctx.fillText('Lamplight', 0, -h / 2 + 260);
  for (const [x, col] of [[-62, '#ff453a'], [62, '#30d158']]) {
    ctx.fillStyle = col;
    ctx.beginPath();
    ctx.arc(x, h / 2 - 90, 34, 0, TAU);
    ctx.fill();
  }
  ctx.restore();
  bloom(ctx, 10, 0.4, 0.5);
}

Object.assign(LAYERS, {
  sp_cs_office_window: { w: W, h: H, paint: officeWindow },
  sp_cs_office_desk: { w: W, h: H, paint: officeDesk },
  sp_cs_office_screen: { w: W, h: H, paint: officeScreen },
});
