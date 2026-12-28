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
