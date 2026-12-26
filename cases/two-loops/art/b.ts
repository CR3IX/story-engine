/**
 * Two Loops, art file b: riddles `notes`, `practice` (+ practiceHide), `cake`;
 * story cards `chit_notice`, `selvam_book`, `divya_calls`.
 * Flat screenprint SVG per docs/art-direction.md. Data per docs/riddles-v10.md and
 * tools/puzzle-checks/two-loops-v10.ts.
 */

const INK = '#241820';
const LIGHT = '#f3e9dc';
const CREAM = '#fbf6ef';
const WALL = '#f0e2cc';
const SHADOW = '#d9c3a5';
const TURMERIC = '#e3a23b';
const NSKY = '#2a2440';
const NWALL = '#3a3354';
const NSHADOW = '#1d1930';
const GOLD = '#f4c24f';
const PHONE = '#12121a';
const STEEL = '#7b8794';
const PLUM = '#3d2230';
const BLUEINK = '#1f3a93';
const PENCIL = '#6b6b6b';
const GREY = '#9a9095';
const SANS = 'system-ui, sans-serif';
const MONO = 'ui-monospace, Menlo, monospace';

const f = (n: number) => String(Math.round(n * 100) / 100);
const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const svg = (h: number, body: string) => `<svg viewBox="0 0 300 ${h}" xmlns="http://www.w3.org/2000/svg">${body}</svg>`;

type TOpt = { size?: number; fill?: string; anchor?: 'start' | 'middle' | 'end'; weight?: number | string; font?: string; extra?: string };
function T(x: number, y: number, s: string, o: TOpt = {}): string {
  const { size = 13, fill = INK, anchor = 'start', weight = 400, font = SANS, extra = '' } = o;
  return `<text x="${f(x)}" y="${f(y)}" font-family="${font}" font-size="${size}" font-weight="${weight}" fill="${fill}" text-anchor="${anchor}"${extra ? ' ' + extra : ''}>${esc(s)}</text>`;
}
const R = (x: number, y: number, w: number, h: number, fill: string, stroke = INK, sw = 3, rx = 0, extra = '') =>
  `<rect x="${f(x)}" y="${f(y)}" width="${f(w)}" height="${f(h)}"${rx ? ` rx="${rx}"` : ''} fill="${fill}"${stroke !== 'none' ? ` stroke="${stroke}" stroke-width="${sw}" stroke-linejoin="round"` : ''}${extra ? ' ' + extra : ''}/>`;
const C = (cx: number, cy: number, r: number, fill: string, stroke = INK, sw = 3, extra = '') =>
  `<circle cx="${f(cx)}" cy="${f(cy)}" r="${f(r)}" fill="${fill}"${stroke !== 'none' ? ` stroke="${stroke}" stroke-width="${sw}"` : ''}${extra ? ' ' + extra : ''}/>`;
const E = (cx: number, cy: number, rx: number, ry: number, fill: string, stroke = INK, sw = 3, extra = '') =>
  `<ellipse cx="${f(cx)}" cy="${f(cy)}" rx="${f(rx)}" ry="${f(ry)}" fill="${fill}"${stroke !== 'none' ? ` stroke="${stroke}" stroke-width="${sw}"` : ''}${extra ? ' ' + extra : ''}/>`;
const P = (d: string, fill: string, stroke = INK, sw = 3, extra = '') =>
  `<path d="${d}" fill="${fill}"${stroke !== 'none' ? ` stroke="${stroke}" stroke-width="${sw}" stroke-linejoin="round" stroke-linecap="round"` : ''}${extra ? ' ' + extra : ''}/>`;
const L = (x1: number, y1: number, x2: number, y2: number, stroke = INK, sw = 1.5, extra = '') =>
  `<line x1="${f(x1)}" y1="${f(y1)}" x2="${f(x2)}" y2="${f(y2)}" stroke="${stroke}" stroke-width="${sw}" stroke-linecap="round"${extra ? ' ' + extra : ''}/>`;
const poly = (pts: [number, number][], close = true) => 'M' + pts.map(([x, y]) => `${f(x)} ${f(y)}`).join(' L') + (close ? ' Z' : '');

/** A closed one-line curve (Lissajous a:b), the shape of a sikku kolam line. */
function lissajous(cx: number, cy: number, rx: number, ry: number, a: number, b: number, phase = Math.PI / 2, n = 160): string {
  const pts: [number, number][] = [];
  for (let i = 0; i <= n; i++) {
    const t = (i / n) * Math.PI * 2;
    pts.push([cx + rx * Math.sin(a * t + phase), cy + ry * Math.sin(b * t)]);
  }
  return poly(pts, true);
}
/** Dot positions inside every loop of lissajous(a, b) (face centroids, unit amplitude). */
const FACES: Record<string, [number, number][]> = {
  '3:2': [[-0.611, -0.807], [0.611, -0.807], [0, -0.466], [-0.606, 0], [0.606, 0], [0, 0.466], [-0.611, 0.807], [0.611, 0.807]],
  '3:4': [[-0.89, -0.816], [-0.369, -0.81], [0.369, -0.81], [0.89, -0.816], [0, -0.468], [-0.681, -0.469], [0.681, -0.469], [-0.369, 0], [0.369, 0],
    [-0.888, 0], [0.888, 0], [0, 0.468], [-0.681, 0.469], [0.681, 0.469], [-0.369, 0.81], [0.369, 0.81], [-0.89, 0.816], [0.89, 0.816]],
};
/** A one-line sikku kolam: the closed curve and a dot in each of its loops. */
function oneLine(cx: number, cy: number, r: number, key: '3:2' | '3:4', color: string, sw: number, dotR: number): string {
  const [a, b] = key.split(':').map(Number);
  return P(lissajous(cx, cy, r, r, a, b), 'none', color, sw) + FACES[key].map(([x, y]) => C(cx + x * r, cy + y * r, dotR, color, 'none')).join('');
}
function dotGrid(x0: number, y0: number, cols: number, rows: number, dx: number, dy: number, r: number, fill: string): string {
  let s = '';
  for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) s += C(x0 + i * dx, y0 + j * dy, r, fill, 'none');
  return s;
}

/* =====================================================================================
 * 4. notes: "Who did Paati owe?" (ARTIST), 300x520, day panel, accent turmeric.
 * ===================================================================================== */
const N_HOUSES = ['No. 2', 'No. 3', 'No. 4', 'No. 5', 'No. 6', 'No. 7', 'No. 8', 'No. 9', 'No. 10', 'No. 11', 'No. 12', 'No. 14'];
// v ink tick; o ink tick in a circle; p pencil tick; P pencil tick inked over; . empty (two-loops-v10.ts)
const N_REG = ['ovvv', 'vvvv', 'vvvp', 'v.p.', 'vvov', 'vvvv', 'vvvv', 'vPvv', 'vovv', 'vvvv', 'vvpo', 'vvv.'];
const N_SQUARE = ['BBJH', 'BDNH', 'VPUA', 'VRTI', 'LABC', 'CBIC', 'VILO', 'HLAS', 'LEPA', 'VHHO', 'WHSD', 'RYGT'];

function inkTick(cx: number, cy: number, k = 1, sw = 3): string {
  return P(`M${f(cx - 6 * k)} ${f(cy)} L${f(cx - 2 * k)} ${f(cy + 5 * k)} L${f(cx + 7 * k)} ${f(cy - 6 * k)}`, 'none', BLUEINK, sw);
}
function pencilTick(cx: number, cy: number, k = 1, smudge = true): string {
  const a = `M${f(cx - 6 * k)} ${f(cy + 1 * k)} L${f(cx - 2 * k)} ${f(cy + 5 * k)} L${f(cx + 7.5 * k)} ${f(cy - 5.5 * k)}`;
  const b = `M${f(cx - 5 * k)} ${f(cy + 0.2 * k)} L${f(cx - 1.4 * k)} ${f(cy + 4.4 * k)} L${f(cx + 6.6 * k)} ${f(cy - 6.4 * k)}`;
  return (smudge ? E(cx + 4 * k, cy + 5 * k, 6 * k, 2.6 * k, '#ddd6cb', 'none') : '') + P(a, 'none', PENCIL, 1.5) + P(b, 'none', PENCIL, 1.5, 'opacity="0.7"');
}
function regMark(c: string, cx: number, cy: number, k = 1, inkW = 3): string {
  if (c === 'v') return inkTick(cx, cy, k, inkW);
  if (c === 'o') return C(cx + 0.5 * k, cy, 9 * k, 'none', BLUEINK, 1.5) + inkTick(cx, cy, 0.72 * k, inkW);
  if (c === 'p') return pencilTick(cx, cy, k);
  if (c === 'P') return pencilTick(cx - 2 * k, cy - 3 * k, 1.05 * k, false) + inkTick(cx + 1 * k, cy + 1 * k, k, inkW);
  return '';
}

function notesScene(): string {
  const H = 520;
  let s = R(0, 0, 300, H, SHADOW, 'none');
  // cane weave on the stool top: a hex-ish pattern of small rings
  for (let y = 0; y < H; y += 12) for (let x = (y / 12) % 2 ? 6 : 0; x < 306; x += 12) s += C(x, y, 4.5, 'none', '#c6a982', 1.5);
  // top strip: the stool's wooden rim, glasses, rubber band, pencil stub
  s += P('M-10 30 Q150 2 310 30 L310 -10 L-10 -10 Z', '#a86f47', INK, 3);
  s += P('M-10 30 Q150 2 310 30', 'none', '#c98f5f', 1.5, 'transform="translate(0,-6)"');
  // reading glasses folded
  s += P('M38 26 Q60 14 84 24', 'none', INK, 3) + C(52, 26, 11, '#e9eef0', INK, 3) + C(78, 25, 11, '#e9eef0', INK, 3) + L(63, 24, 67, 24, INK, 3);
  s += L(46, 21, 50, 19, '#ffffff', 1.5) + L(72, 20, 76, 18, '#ffffff', 1.5);
  s += P('M41 29 L100 33', 'none', INK, 3) + P('M89 26 L118 30', 'none', INK, 3);
  // rubber band
  s += E(150, 25, 14, 6, 'none', '#c2407a', 3);
  // pencil stub
  s += P('M200 30 L246 22 L248 32 L202 38 Z', TURMERIC, INK, 3) + P('M246 22 L258 25 L248 32 Z', '#f2cfa9', INK, 3) + P('M254 24 L258 25 L255 28 Z', INK, INK, 1.5);
  s += P('M200 30 L193 31 L195 39 L202 38 Z', '#c2407a', INK, 3);

  // the open chit book
  s += R(10, 48, 286, 382, '#e6d5b8', 'none', 0, 8); // page stack shadow
  s += R(8, 44, 142, 382, CREAM, INK, 3, 6) + R(150, 44, 142, 382, CREAM, INK, 3, 6);
  s += R(142, 46, 16, 378, SHADOW, 'none');
  s += L(150, 45, 150, 425, INK, 1.5);

  // left page: the register
  s += T(14, 62, 'CHIT · MONTHS 5-8', { size: 13, fill: BLUEINK, weight: 700 });
  const colX = [70, 90, 110, 130];
  colX.forEach((x, m) => (s += T(x, 76, String(m + 5), { size: 13, fill: BLUEINK, anchor: 'middle', weight: 700 })));
  // ledger rules
  for (let i = 0; i <= 12; i++) s += L(12, 80 + i * 26, 141, 80 + i * 26, '#a9b6d3', 1.5);
  for (let m = 0; m <= 4; m++) s += L(60 + m * 20, 80, 60 + m * 20, 392, '#a9b6d3', 1.5);
  N_HOUSES.forEach((h, i) => {
    const cy = 93 + i * 26;
    s += T(14, cy + 5, h, { size: 13, fill: BLUEINK });
    [...N_REG[i]].forEach((c, m) => (s += regMark(c, colX[m], cy)));
  });
  s += T(14, 405, 'Month 9:', { size: 13, fill: BLUEINK });
  s += T(14, 419, '2,500 x 12 = 30,000', { size: 13, fill: BLUEINK });

  // right page: PAY THE and the square
  s += T(226, 62, 'PAY THE', { size: 15, fill: BLUEINK, weight: 700, anchor: 'middle' });
  s += P('M190 68 Q226 64 262 68', 'none', BLUEINK, 1.5);
  const sqX = [196, 216, 236, 256];
  N_SQUARE.forEach((row, i) => {
    const cy = 93 + i * 26;
    [...row].forEach((ch, m) => (s += T(sqX[m], cy + 5.5, ch, { size: 15, fill: BLUEINK, weight: 600, anchor: 'middle' })));
  });
  // a dog-ear and the turmeric smear Paati puts on account books
  s += P('M292 426 L292 406 L272 426 Z', WALL, INK, 1.5);
  s += E(272, 396, 9, 5, TURMERIC, 'none', 0, 'opacity="0.85"');

  // zoom frame on rows No. 4 to No. 9 and its leader
  s += R(11, 132, 134, 156, 'none', INK, 1.5, 4);
  s += L(145, 288, 145, 430, INK, 1.5);
  // zoom inset
  s += R(8, 432, 284, 84, CREAM, INK, 3, 7);
  const zRows = [2, 3, 4, 5, 6, 7];
  const block = (bx: number, rows: number[]) => {
    let z = '';
    const cx = [bx + 54, bx + 75, bx + 96, bx + 117];
    cx.forEach((x, m) => (z += T(x, 447, String(m + 5), { size: 13, fill: BLUEINK, anchor: 'middle', weight: 700 })));
    for (let r = 0; r <= 3; r++) z += L(bx + 2, 451 + r * 20, bx + 128, 451 + r * 20, '#a9b6d3', 1.5);
    for (let m = 0; m <= 4; m++) z += L(bx + 43.5 + m * 21, 451, bx + 43.5 + m * 21, 511, '#a9b6d3', 1.5);
    rows.forEach((ri, r) => {
      const cy = 461 + r * 20;
      z += T(bx + 4, cy + 5, N_HOUSES[ri], { size: 13, fill: BLUEINK, weight: 700 });
      [...N_REG[ri]].forEach((c, m) => (z += regMark(c, cx[m], cy, 1.15, 4)));
    });
    return z;
  };
  s += block(12, zRows.slice(0, 3)) + L(150, 438, 150, 512, INK, 1.5) + block(156, zRows.slice(3));
  return svg(H, s);
}

/* =====================================================================================
 * 5. practice: "Her whole page" (GHOST), 300x860, plus practiceHide.
 * ===================================================================================== */
const FONT: Record<string, string[]> = {
  G: ['###', '#..', '#.#', '#.#', '###'], H: ['#.#', '#.#', '###', '#.#', '#.#'], O: ['###', '#.#', '#.#', '#.#', '###'],
  S: ['###', '#..', '###', '..#', '###'], T: ['###', '.#.', '.#.', '.#.', '.#.'],
};
const PLAN: boolean[] = (() => {
  const rows: string[] = ['...'];
  for (const ch of 'GHOST') { rows.push(...FONT[ch]); rows.push('...'); }
  rows.pop();
  return rows.join('').split('').map((c) => c === '#');
})();

const SLAB_BRIGHT = '#8a828e';
const SLAB_DIM = '#3e3843';
const FLOUR = '#fbf6ef';

/** Segments of the diagonal lattice x+y=c, x-y=c inside [m, s-m]^2 (a sikku lattice round n x n dots). */
function lattice(s: number, n: number, m: number): string {
  const d = s / n;
  let out = '';
  const lo = m, hi = s - m;
  for (let k = 0; k < 2 * n; k++) {
    const c = (k + 0.5) * d; // x + y = c
    const x1 = Math.max(lo, c - hi), x2 = Math.min(hi, c - lo);
    if (x2 - x1 > 0.5) out += `M${f(x1)} ${f(c - x1)} L${f(x2)} ${f(c - x2)} `;
    const c2 = (k - n + 0.5) * d; // x - y = c2
    const y1 = Math.max(lo, lo - c2), y2 = Math.min(hi, hi - c2);
    if (y2 - y1 > 0.5) out += `M${f(y1 + c2)} ${f(y1)} L${f(y2 + c2)} ${f(y2)} `;
  }
  return out;
}
function brightTile(s: number, v: number): string {
  const big = s >= 40;
  const sw = big ? 4 : 3;
  let o = R(0, 0, s, s, SLAB_BRIGHT, 'none');
  if (v % 3 === 0) {
    o += P(lattice(s, 5, s * 0.08), 'none', FLOUR, sw);
  } else if (v % 3 === 1) {
    // loops round every dot of a 5x5 grid
    const d = s / 5;
    for (let j = 0; j < 5; j++) for (let i = 0; i < 5; i++) o += C(d * (i + 0.5), d * (j + 0.5), d * 0.42, 'none', FLOUR, big ? 3 : 1.5);
    o += P(lattice(s, 5, s * 0.08), 'none', FLOUR, big ? 3 : 1.5);
  } else {
    // a big eight-petal one-line flower
    o += P(lissajous(s / 2, s / 2, s * 0.42, s * 0.42, 3, 4, Math.PI / 2, 120), 'none', FLOUR, sw);
    o += R(s * 0.06, s * 0.06, s * 0.88, s * 0.88, 'none', FLOUR, 1.5, s * 0.12);
  }
  return o;
}
function dimTile(s: number, v: number): string {
  const r = s * 0.17;
  let o = R(0, 0, s, s, SLAB_DIM, 'none');
  if (v % 2 === 0) o += P(poly([[s / 2, s / 2 - r], [s / 2 + r, s / 2], [s / 2, s / 2 + r], [s / 2 - r, s / 2]]), 'none', FLOUR, 1.5);
  else o += C(s / 2, s / 2, r * 0.8, 'none', FLOUR, 1.5);
  if (s >= 40) o += dotGrid(s / 2 - r * 0.9, s / 2 - r * 0.9, 3, 3, r * 0.9, r * 0.9, 1.6, FLOUR);
  else o += C(s / 2, s / 2, 1.1, FLOUR, 'none');
  return o;
}
function todayTile(s: number): string {
  const big = s >= 40;
  let o = R(0, 0, s, s, SLAB_BRIGHT, 'none');
  const r = s * 0.3;
  o += C(s * 0.37, s * 0.37, r, 'none', FLOUR, big ? 4 : 3) + C(s * 0.63, s * 0.63, r, 'none', FLOUR, big ? 4 : 3);
  if (big) o += dotGrid(s * 0.25, s * 0.25, 3, 3, s * 0.25, s * 0.25, 2.2, FLOUR);
  else o += C(s * 0.37, s * 0.37, 1.4, FLOUR, 'none') + C(s * 0.63, s * 0.63, 1.4, FLOUR, 'none');
  return o;
}
function reelTile(s: number): string {
  const k = s / 24;
  let o = R(0, 0, s, s, '#221d33', 'none');
  // laptop: lid and base, dark
  o += P(poly([[4 * k, 5 * k], [20 * k, 5 * k], [20 * k, 15 * k], [4 * k, 15 * k]]), '#3d2230', 'none');
  o += P(poly([[2 * k, 16 * k], [22 * k, 16 * k], [23 * k, 19 * k], [1 * k, 19 * k]]), '#4a4360', 'none');
  o += R(6 * k, 7 * k, 12 * k, 6 * k, '#4a6fa5', 'none', 0, 0, 'opacity="0.45"');
  // two hands on the keys
  o += E(8.5 * k, 17.2 * k, 3 * k, 1.6 * k, '#8a5f43', 'none') + E(15.5 * k, 17.2 * k, 3 * k, 1.6 * k, '#8a5f43', 'none');
  // play mark in the corner
  const t = s >= 40 ? 1 : 0.9;
  o += P(poly([[s - 9 * k * t, 2.5 * k], [s - 2.5 * k, 5.5 * k * t], [s - 9 * k * t, 8.5 * k * t]]), FLOUR, 'none');
  return o;
}
function tileFor(i: number, s: number): string {
  if (i === 0) return todayTile(s);
  if (i === 1) return reelTile(s);
  const pi = i - 2;
  return PLAN[pi] ? brightTile(s, pi) : dimTile(s, pi);
}
const PR_GRID = { x: 10, y: 46, cols: 3, cell: 24, gap: 2 };
const PR_TILES: string[] = Array.from({ length: 2 + PLAN.length }, (_, i) => tileFor(i, PR_GRID.cell));

export const practiceHide = { grid: { ...PR_GRID }, tiles: PR_TILES };

function selvamHand(x: number, y: number, flip = false): string {
  const tr = flip ? `transform="translate(${x * 2},0) scale(-1,1)"` : '';
  return `<g ${tr}>` +
    P(`M${x - 30} ${y + 40} L${x - 6} ${y + 6} L${x + 14} ${y + 14} L${x - 6} ${y + 50} Z`, '#4a6fa5', INK, 3) +
    P(`M${x - 6} ${y + 6} Q${x + 2} ${y - 6} ${x + 16} ${y - 4} L${x + 28} ${y - 2} Q${x + 32} ${y + 2} ${x + 26} ${y + 5} L${x + 18} ${y + 6} L${x + 20} ${y + 14} Q${x + 8} ${y + 20} ${x + 14} ${y + 14} Z`, '#673d28', INK, 3) +
    C(x + 24, y + 1, 1.8, BLUEINK, 'none') + C(x + 20, y + 4, 1.4, BLUEINK, 'none') +
    `</g>`;
}

function practiceScene(): string {
  const H = 860;
  let s = R(0, 0, 300, H, WALL, 'none');
  // Divya's long screenshot
  s += R(4, 4, 90, 852, PHONE, INK, 3, 8);
  s += T(49, 21, 'onelinekolam', { size: 13, fill: LIGHT, weight: 700, anchor: 'middle' });
  s += T(49, 37, '214k', { size: 13, fill: '#b9b0bd', anchor: 'middle' });
  // the grid area (tiles are drawn by the engine)
  s += R(8, 44, 82, 808, '#1b1b25', 'none', 0, 2);
  // bracket on the first two rows, leader to the zoom
  s += R(7, 43, 84, 54, 'none', GOLD, 1.5, 3);
  s += L(91, 60, 100, 60, GOLD, 1.5);

  // zoom of the first two rows
  s += R(100, 30, 192, 206, PHONE, INK, 3, 8);
  const caps = [['THU', '', 'WED'], ['TUE', 'MON', 'SUN']];
  const zx = [104, 166, 228];
  for (let r = 0; r < 2; r++) for (let c = 0; c < 3; c++) {
    const i = r * 3 + c;
    const x = zx[c], y = r === 0 ? 38 : 136;
    s += `<g transform="translate(${x},${y})">${tileFor(i, 60)}</g>` + R(x, y, 60, 60, 'none', '#000000', 1.5, 0, 'stroke-opacity="0.4"');
    if (i === 1) {
      s += P(poly([[x + 25, y + 66], [x + 35, y + 71.5], [x + 25, y + 77]]), LIGHT, 'none');
      s += T(x + 30, y + 93, '1:40 AM', { size: 13, fill: LIGHT, anchor: 'middle', weight: 700 });
    } else {
      s += T(x + 30, y + 76, caps[r][c], { size: 13, fill: LIGHT, anchor: 'middle', weight: 700 });
      s += T(x + 30, y + 93, '6:02', { size: 13, fill: '#cfc6d2', anchor: 'middle' });
    }
  }

  // Selvam's book open at Wednesday
  const by = 262;
  s += R(104, by + 6, 190, 186, SHADOW, 'none', 0, 6);
  s += R(100, by, 94, 186, CREAM, INK, 3, 5) + R(194, by, 94, 186, CREAM, INK, 3, 5);
  for (let i = 0; i < 9; i++) s += C(194, by + 14 + i * 20, 3.5, WALL, INK, 1.5);
  for (let i = 1; i < 9; i++) s += L(106, by + 12 + i * 20, 188, by + 12 + i * 20, '#d8d0e6', 1.5) + L(200, by + 12 + i * 20, 282, by + 12 + i * 20, '#d8d0e6', 1.5);
  s += T(145, by + 26, 'WED · SMALL', { size: 13, fill: PENCIL, weight: 700, anchor: 'middle' });
  // a small 3x3 one-line plan, in pencil
  s += oneLine(147, by + 92, 30, '3:2', PENCIL, 1.5, 2.2);
  s += T(241, by + 58, 'LAST ONE.', { size: 14, fill: PENCIL, weight: 700, anchor: 'middle' });
  s += T(241, by + 78, 'TOP LEFT.', { size: 14, fill: PENCIL, weight: 700, anchor: 'middle' });
  s += P(`M216 ${by + 86} Q241 ${by + 92} 266 ${by + 85}`, 'none', PENCIL, 1.5);
  // cloth flour pouch on the page corner
  s += P(`M236 ${by + 150} Q232 ${by + 124} 250 ${by + 120} L262 ${by + 120} Q280 ${by + 124} 276 ${by + 150} Q280 ${by + 178} 256 ${by + 180} Q232 ${by + 178} 236 ${by + 150} Z`, '#e7dcc6', INK, 3);
  s += P(`M244 ${by + 124} Q256 ${by + 130} 268 ${by + 124}`, 'none', '#a86f47', 3);
  s += P(`M256 ${by + 128} Q262 ${by + 112} 270 ${by + 110}`, 'none', '#a86f47', 1.5);
  s += C(248, by + 158, 2, '#ffffff', 'none') + C(262, by + 164, 1.6, '#ffffff', 'none') + C(255, by + 150, 1.4, '#ffffff', 'none');

  // the shed floor: concrete, milk crates, his cycle key
  s += R(98, 470, 202, 390, SHADOW, 'none');
  s += L(98, 470, 300, 470, INK, 3);
  for (let i = 0; i < 6; i++) s += L(98, 520 + i * 60, 300, 505 + i * 60, '#c7ae8c', 1.5);
  const crate = (x: number, y: number) => {
    let c = R(x, y, 110, 70, '#4a6fa5', INK, 3, 4);
    for (let i = 0; i < 4; i++) c += R(x + 10 + i * 24, y + 12, 16, 22, '#34548a', INK, 1.5, 3);
    for (let i = 0; i < 4; i++) c += R(x + 10 + i * 24, y + 42, 16, 18, '#34548a', INK, 1.5, 3);
    return c;
  };
  s += crate(170, 640) + crate(164, 578);
  // milk packets peeking out of the top crate
  for (let i = 0; i < 3; i++) s += P(`M${178 + i * 30} 580 Q${186 + i * 30} 560 ${198 + i * 30} 580 Z`, CREAM, INK, 1.5);
  // cycle key on a ring with a tag
  s += C(132, 740, 10, 'none', INK, 3);
  s += P('M138 748 L160 770 L156 774 L152 770 L150 774 L146 770 L134 752 Z', '#c9c2b4', INK, 3);
  s += R(108, 710, 22, 16, TURMERIC, INK, 1.5, 3, 'transform="rotate(-20 119 718)"');
  // his rubber chappals by the door
  const chappal = (x: number, y: number, rot: number) => `<g transform="rotate(${rot} ${x} ${y})">` +
    P(`M${x - 13} ${y - 30} Q${x - 14} ${y - 46} ${x} ${y - 46} Q${x + 14} ${y - 46} ${x + 13} ${y - 30} L${x + 11} ${y + 30} Q${x} ${y + 42} ${x - 11} ${y + 30} Z`, '#2e8c87', INK, 3) +
    P(`M${x - 12} ${y - 6} Q${x} ${y - 30} ${x + 12} ${y - 6}`, 'none', CREAM, 3) + C(x, y - 26, 2, INK, 'none') + `</g>`;
  s += chappal(126, 560, -12) + chappal(154, 566, 8);
  // the back wheel of his cycle at the floor's edge
  s += C(304, 812, 66, 'none', INK, 4) + C(304, 812, 56, 'none', '#7b8794', 3) + C(304, 812, 8, '#7b8794', INK, 3);
  for (let i = 0; i < 12; i++) { const a = (i / 12) * Math.PI * 2; s += L(304, 812, 304 + Math.cos(a) * 56, 812 + Math.sin(a) * 56, INK, 1.5); }
  return svg(H, s);
}

/* =====================================================================================
 * 6. cake: "Surprise tomorrow" (9:33), 300x470, night panel.
 * Photo A: clock hands hour 79.5 deg, minute 234 deg (2:39 as drawn), plug IN.
 * Photo B: hour 73.5 deg, minute 162 deg (2:27 as drawn), plug ON THE FLOOR.
 * Faces: 60 minute ticks, a double tick at 12, no numerals.
 * ===================================================================================== */
const rad = (deg: number) => ((deg - 90) * Math.PI) / 180; // 0 deg = 12 o'clock, clockwise
function hand(cx: number, cy: number, deg: number, len: number, w: number, fill: string, tail = 0.18): string {
  const a = rad(deg), n = a + Math.PI / 2;
  const tip: [number, number] = [cx + Math.cos(a) * len, cy + Math.sin(a) * len];
  const bk: [number, number] = [cx - Math.cos(a) * len * tail, cy - Math.sin(a) * len * tail];
  const hw = w / 2;
  const p1: [number, number] = [bk[0] + Math.cos(n) * hw, bk[1] + Math.sin(n) * hw];
  const p2: [number, number] = [bk[0] - Math.cos(n) * hw, bk[1] - Math.sin(n) * hw];
  const m1: [number, number] = [cx + Math.cos(a) * len * 0.75 + Math.cos(n) * hw * 0.8, cy + Math.sin(a) * len * 0.75 + Math.sin(n) * hw * 0.8];
  const m2: [number, number] = [cx + Math.cos(a) * len * 0.75 - Math.cos(n) * hw * 0.8, cy + Math.sin(a) * len * 0.75 - Math.sin(n) * hw * 0.8];
  return P(poly([p1, m1, tip, m2, p2]), fill, 'none');
}
function tickFace(cx: number, cy: number, r: number, hourDeg: number, minDeg: number, detail: boolean): string {
  let s = C(cx, cy, r, STEEL, PHONE, detail ? 3 : 1.5);
  const ro = r - (detail ? 3.5 : 2.5);
  for (let i = 0; i < 60; i++) {
    if (!detail && i % 5) continue;
    const a = rad(i * 6);
    const len = detail ? (i % 5 === 0 ? 7 : 3.5) : 3;
    if (i === 0) {
      // double tick at 12
      const off = detail ? 2.4 : 1.5;
      s += L(cx - off, cy - ro, cx - off, cy - ro + len, PHONE, 1.5, 'stroke-linecap="butt"') + L(cx + off, cy - ro, cx + off, cy - ro + len, PHONE, 1.5, 'stroke-linecap="butt"');
      continue;
    }
    s += L(cx + Math.cos(a) * ro, cy + Math.sin(a) * ro, cx + Math.cos(a) * (ro - len), cy + Math.sin(a) * (ro - len), PHONE, 1.5, 'stroke-linecap="butt"');
  }
  s += hand(cx, cy, hourDeg, r * 0.52, detail ? 5 : 2.6, PHONE);
  s += hand(cx, cy, minDeg, r * 0.8, detail ? 3.5 : 1.8, PHONE);
  s += C(cx, cy, detail ? 3 : 1.6, PHONE, 'none');
  return s;
}
/** A three-pin socket. */
function socket(cx: number, cy: number, r: number, plate: string): string {
  return C(cx, cy, r, plate, PHONE, 1.5) + C(cx, cy - r * 0.42, r * 0.2, PHONE, 'none') + C(cx - r * 0.38, cy + r * 0.3, r * 0.16, PHONE, 'none') + C(cx + r * 0.38, cy + r * 0.3, r * 0.16, PHONE, 'none');
}
function cakePhoto(oy: number, which: 'A' | 'B'): string {
  const plugIn = which === 'A';
  const clock = which === 'A' ? { h: 79.5, m: 234 } : { h: 73.5, m: 162 };
  const Y = (y: number) => y + oy;
  const id = `cake-clip${which}`;
  let s = `<clipPath id="${id}"><rect x="4" y="${Y(66)}" width="292" height="196" rx="8"/></clipPath><g clip-path="url(#${id})">`;
  // room
  s += R(0, Y(66), 300, 174, NWALL, 'none');
  s += R(0, Y(240), 300, 30, NSHADOW, 'none') + L(0, Y(240), 300, Y(240), INK, 3);
  // wall lamp with halo
  s += C(152, Y(94), 22, GOLD, 'none', 0, 'opacity="0.35"');
  s += P(`M144 ${Y(86)} L160 ${Y(86)} L164 ${Y(100)} L140 ${Y(100)} Z`, GOLD, INK, 3) + L(152, Y(78), 152, Y(86), INK, 3);
  // TV cabinet and TV
  s += R(172, Y(200), 132, 42, PLUM, INK, 3, 3) + L(236, Y(204), 236, Y(238), INK, 1.5) + C(226, Y(220), 2, GOLD, 'none') + C(246, Y(220), 2, GOLD, 'none');
  s += R(236 - 22, Y(198), 44, 6, '#2b2b36', INK, 3, 2);
  s += R(178, Y(86), 118, 114, '#2b2b36', INK, 3, 5);
  s += R(182, Y(90), 110, 106, PHONE, 'none', 0, 2);
  // reflection (flat PLUM and STEEL): the wall behind the camera, left-right reversed
  s += P(`M188 ${Y(94)} L286 ${Y(94)} L286 ${Y(178)} L188 ${Y(182)} Z`, PLUM, 'none');
  s += P(`M268 ${Y(94)} L286 ${Y(94)} L286 ${Y(110)} L244 ${Y(178)} L226 ${Y(179)} Z`, '#4a2a3a', 'none'); // glare
  s += P(`M272 ${Y(100)} L284 ${Y(100)} L284 ${Y(176)} L272 ${Y(177)} Z`, 'none', STEEL, 1.5); // door edge
  s += tickFace(236, Y(116), 15, clock.h, clock.m, false);
  s += R(208, Y(142), 56, 22, STEEL, PHONE, 1.5, 2);
  const sx = [215, 229, 243, 257];
  sx.forEach((x, i) => (s += !(plugIn && i === 0) ? socket(x, Y(154), 5, STEEL) : ''));
  s += L(188, Y(181), 286, Y(177), STEEL, 1.5);
  if (plugIn) {
    s += R(210, Y(148), 10, 12, STEEL, PHONE, 1.5, 2) + P(`M215 ${Y(160)} Q213 ${Y(172)} 204 ${Y(182)} Q198 ${Y(190)} 190 ${Y(196)}`, 'none', STEEL, 1.5);
  } else {
    s += R(206, Y(182), 12, 7, STEEL, PHONE, 1.5, 2) + P(`M206 ${Y(186)} Q196 ${Y(184)} 194 ${Y(190)} Q192 ${Y(196)} 186 ${Y(196)}`, 'none', STEEL, 1.5);
  }
  // highlight ring round the part the inset enlarges
  s += R(203, Y(97), 66, 96, 'none', LIGHT, 1.5, 6, 'stroke-dasharray="4 3"');
  // the stool with the landline, its cord out of the bottom edge at x 150
  s += P(`M136 ${Y(230)} L132 ${Y(266)} M174 ${Y(230)} L178 ${Y(266)} M146 ${Y(232)} L144 ${Y(266)} M164 ${Y(232)} L166 ${Y(266)}`, 'none', '#a86f47', 3);
  s += E(155, Y(228), 24, 6, '#c98f5f', INK, 3);
  s += P(`M138 ${Y(224)} L141 ${Y(208)} L169 ${Y(208)} L172 ${Y(224)} Z`, '#e8dcc0', INK, 3);
  s += P(`M138 ${Y(206)} Q155 ${Y(196)} 172 ${Y(206)} L170 ${Y(210)} Q155 ${Y(202)} 140 ${Y(210)} Z`, '#e8dcc0', INK, 3);
  s += dotGrid(149, Y(214), 3, 2, 6, 5, 1.2, INK);
  let coil = `M139 ${Y(218)}`;
  for (let i = 0; i < 5; i++) coil += ` q-6 4 0 7`;
  s += P(coil, 'none', GREY, 1.5);
  s += P(`M139 ${Y(253)} Q140 ${Y(258)} 146 ${Y(258)} Q150 ${Y(258)} 150 ${Y(270)}`, 'none', GREY, 3);
  // table, then the open cake (A) or the shut box (B)
  s += R(-4, Y(250), 132, 20, '#a86f47', INK, 3);
  if (which === 'A') {
    s += P(`M22 ${Y(214)} L22 ${Y(248)} Q72 ${Y(258)} 122 ${Y(248)} L122 ${Y(214)}`, '#f0d9b8', INK, 3);
    s += E(72, Y(214), 50, 9, CREAM, INK, 3);
    for (let i = 0; i < 9; i++) s += C(30 + i * 10.5, Y(216 + Math.sin(i) * 1.5), 2.2, '#c2407a', 'none');
    s += T(72, Y(235), 'HAPPY 75', { size: 13, weight: 800, anchor: 'middle' });
    s += T(72, Y(249), 'AMMA', { size: 13, weight: 800, anchor: 'middle' });
    s += L(86, Y(204), 86, Y(212), INK, 3) + E(86, Y(201), 2, 3, GOLD, 'none');
  } else {
    s += P(`M30 ${Y(200)} L120 ${Y(200)} L128 ${Y(212)} L22 ${Y(212)} Z`, CREAM, INK, 3);
    s += L(75, Y(200), 75, Y(212), '#c2407a', 3) + L(26, Y(206), 124, Y(206), '#c2407a', 3);
    s += P(`M75 ${Y(206)} q-8 -8 -12 -2 q4 4 12 2 q8 -8 12 -2 q-4 4 -12 2`, 'none', '#c2407a', 1.5);
    s += R(22, Y(212), 106, 56, CREAM, INK, 3);
    s += L(75, Y(212), 75, Y(214), '#c2407a', 3);
    s += E(75, Y(238), 34, 24, GOLD, INK, 3);
    s += T(75, Y(234), 'BAKED', { size: 13, weight: 800, anchor: 'middle' });
    s += T(75, Y(250), '9:12 PM', { size: 13, weight: 800, anchor: 'middle' });
  }
  s += `</g>`;
  s += R(4, Y(66), 292, 196, 'none', LIGHT, 3, 8);

  // zoom inset of the reflection: clock large, switchboard large
  s += R(8, Y(72), 120, 124, PLUM, LIGHT, 3, 7);
  s += tickFace(68, Y(114), 38, clock.h, clock.m, true);
  s += R(20, Y(158), 96, 26, STEEL, PHONE, 1.5, 3);
  const zx = [33, 56, 80, 103];
  zx.forEach((x, i) => (s += !(plugIn && i === 0) ? socket(x, Y(171), 9, STEEL) : ''));
  s += L(12, Y(188), 124, Y(188), STEEL, 1.5);
  if (plugIn) {
    s += R(25, Y(162), 16, 18, STEEL, PHONE, 1.5, 3) + L(29, Y(167), 37, Y(167), PHONE, 1.5) + L(29, Y(172), 37, Y(172), PHONE, 1.5);
    s += P(`M33 ${Y(180)} Q32 ${Y(188)} 24 ${Y(192)} L14 ${Y(195)}`, 'none', STEEL, 3);
  } else {
    s += R(42, Y(186), 18, 8, STEEL, PHONE, 1.5, 2) + P(`M42 ${Y(190)} Q30 ${Y(186)} 26 ${Y(192)} L14 ${Y(194)}`, 'none', STEEL, 3);
  }
  // leader from the inset to the TV
  s += L(128, Y(134), 203, Y(134), LIGHT, 1.5);
  return s;
}
function cakeScene(): string {
  const H = 470;
  let s = R(0, 0, 300, H, NSHADOW, 'none');
  // chat bubble
  s += R(10, 6, 280, 56, LIGHT, INK, 3, 8);
  s += T(20, 22, 'Ravi Mama', { size: 13, weight: 700 });
  s += T(20, 38, 'Cake in fridge. Surprise tomorrow.', { size: 13 });
  s += T(20, 54, "Don't tell Amma.", { size: 13 });
  s += T(280, 54, '9:38 pm', { size: 13, fill: '#6a5a66', anchor: 'end' });
  s += cakePhoto(0, 'A') + cakePhoto(204, 'B');
  return svg(H, s);
}

/* =====================================================================================
 * Story cards
 * ===================================================================================== */

/** chit_notice: a sheet on a green gate (minute one, on No. 9's line). 300x200. */
function chitNotice(): string {
  const H = 200;
  let s = R(0, 0, 300, H, WALL, 'none');
  // the house behind: doorway shade and a strip of step
  s += R(30, 0, 120, 172, SHADOW, 'none') + R(0, 172, 300, 28, '#cbb291', 'none') + L(0, 172, 300, 172, INK, 3);
  s += P('M200 186 q10 -8 20 0 q10 8 20 0 q10 -8 20 0', 'none', CREAM, 3);
  // mango-leaf thoranam over the gate
  s += P('M0 4 Q150 16 300 4', 'none', INK, 1.5);
  for (let i = 0; i < 11; i++) {
    const x = 14 + i * 27, y = 6 + Math.sin((i / 10) * Math.PI) * 5;
    s += P(`M${x} ${y} Q${x + 6} ${y + 8} ${x} ${y + 18} Q${x - 6} ${y + 8} ${x} ${y} Z`, '#5e9c6b', INK, 1.5);
  }
  // green gate: rails and bars with spear tops
  const G = '#5e9c6b';
  for (let i = 0; i < 12; i++) {
    const x = 14 + i * 25;
    s += R(x, 40, 8, 154, G, INK, 3, 2) + P(`M${x - 1} 42 L${x + 4} 31 L${x + 9} 42 Z`, G, INK, 3);
  }
  s += R(4, 50, 292, 10, G, INK, 3, 2) + R(4, 156, 292, 10, G, INK, 3, 2);
  s += P('M16 108 q10 -12 20 0 q-10 12 -20 0 M266 108 q10 -12 20 0 q-10 12 -20 0', 'none', INK, 1.5);
  // a jasmine string tied to a bar
  for (let i = 0; i < 7; i++) s += C(264 + Math.sin(i) * 3, 64 + i * 9, 3.4, CREAM, INK, 1.5);
  // the notice sheet, tied with string
  s += R(50, 40, 200, 140, '#d8c6a4', 'none', 0, 3, 'transform="translate(4,4)"');
  s += R(50, 40, 200, 112, CREAM, INK, 3, 3);
  s += P('M56 44 L46 34 M244 44 L256 34', 'none', '#a86f47', 3) + C(58, 46, 3, '#a86f47', 'none') + C(242, 46, 3, '#a86f47', 'none');
  // turmeric dabs on the corners, as on any auspicious notice
  s += C(64, 140, 5, TURMERIC, 'none') + C(236, 140, 5, TURMERIC, 'none');
  s += T(150, 64, 'KULAKKARAI STREET CHIT', { size: 13, weight: 700, anchor: 'middle' });
  s += L(70, 71, 230, 71, INK, 1.5);
  s += T(150, 94, 'Month 9 draw', { size: 18, weight: 800, anchor: 'middle' });
  s += T(150, 114, 'Thursday 10 am', { size: 14, weight: 600, anchor: 'middle' });
  s += T(150, 134, "at Rukmini Teacher's", { size: 14, anchor: 'middle' });
  // tear-off strips with straight perforations, two torn away
  const sw = 200 / 10;
  for (let i = 0; i < 10; i++) {
    const x = 50 + i * sw;
    if (i === 3 || i === 7) {
      s += P(`M${f(x)} 152 L${f(x + sw * 0.25)} 155 L${f(x + sw * 0.5)} 152 L${f(x + sw * 0.75)} 156 L${f(x + sw)} 152`, 'none', INK, 1.5);
      continue;
    }
    s += R(x, 152, sw, 30, CREAM, INK, 1.5);
    s += P(`M${f(x + sw / 2)} 157 l-3 4 l5 3 l-4 4 l5 3 l-3 4`, 'none', BLUEINK, 1.5);
  }
  s += L(50, 152, 250, 152, INK, 1.5, 'stroke-dasharray="2 3"');
  return svg(H, s);
}

/** selvam_book: his book fanned open on the shed floor: WED, THU and TODAY pages. 300x240. */
function selvamBook(): string {
  const H = 240;
  let s = R(0, 0, 300, H, SHADOW, 'none');
  // tin wall and floor
  s += R(0, 0, 300, 50, '#9aa3ad', 'none');
  for (let x = 0; x < 300; x += 20) s += L(x + 10, 0, x + 10, 50, STEEL, 1.5);
  s += L(0, 50, 300, 50, INK, 3);
  for (let i = 0; i < 4; i++) s += L(0, 100 + i * 40, 300, 90 + i * 40, '#c7ae8c', 1.5);
  const pg = (x: number, y: number, rot: number, body: string) =>
    `<g transform="rotate(${rot} ${x + 48} ${y + 80})">` + R(x, y, 96, 160, CREAM, INK, 3, 4) + body + `</g>`;
  // earlier pages fanned under the left
  for (let k = 4; k >= 1; k--) s += `<g transform="rotate(${-6 - k * 5} 56 140)">` + R(8, 60, 96, 160, CREAM, INK, 1.5, 4) + `</g>`;
  const head = (x: number, y: number, t: string) => T(x + 48, y + 20, t, { size: 13, fill: PENCIL, weight: 700, anchor: 'middle' });
  // WED
  s += pg(6, 58, -7, head(6, 58, 'WED · SMALL') + oneLine(54, 114, 22, '3:2', PENCIL, 1.5, 1.8) +
    T(54, 172, 'LAST ONE.', { size: 13, fill: PENCIL, weight: 700, anchor: 'middle' }) + T(54, 190, 'TOP LEFT.', { size: 13, fill: PENCIL, weight: 700, anchor: 'middle' }));
  // TODAY (last page)
  s += pg(198, 58, 7, head(198, 58, 'TODAY ??') +
    C(234, 124, 21, 'none', PENCIL, 1.5) + C(258, 148, 21, 'none', PENCIL, 1.5) +
    C(228, 118, 1.8, PENCIL, 'none') + C(246, 136, 1.8, PENCIL, 'none') + C(264, 154, 1.8, PENCIL, 'none') +
    T(246, 200, '?', { size: 15, fill: PENCIL, weight: 700, anchor: 'middle' }));
  // THU: the birthday plan, one line
  s += pg(102, 50, 0, head(102, 50, 'THU · BIG') + oneLine(150, 126, 38, '3:4', PENCIL, 1.5, 1.8) +
    T(150, 196, 'PAATI 75', { size: 13, fill: PENCIL, anchor: 'middle' }));
  // flour pouch and a pencil
  s += P('M256 214 Q252 192 268 188 L280 188 Q296 192 292 214 Q296 236 274 238 Q252 236 256 214 Z', '#e7dcc6', INK, 3) + P('M262 192 Q274 198 286 192', 'none', '#a86f47', 3);
  s += C(270, 220, 2, '#ffffff', 'none') + C(282, 212, 1.6, '#ffffff', 'none');
  s += P('M112 226 L172 220 L172 228 L112 234 Z', TURMERIC, INK, 3) + P('M172 220 L184 223 L172 228 Z', '#f2cfa9', INK, 1.5);
  return svg(H, s);
}

/** divya_calls: Divya's lock screen: study mode, two silenced missed calls. 300x240. */
function divyaCalls(): string {
  const H = 240;
  let s = R(0, 0, 300, H, WALL, 'none');
  // window grille behind, morning light
  s += R(204, 12, 88, 118, CREAM, INK, 3, 3);
  for (let i = 1; i < 4; i++) s += L(204 + i * 22, 14, 204 + i * 22, 128, INK, 3);
  s += L(206, 70, 290, 70, INK, 3);
  // a wall calendar
  s += R(10, 24, 40, 56, CREAM, INK, 3, 3) + R(10, 24, 40, 14, TURMERIC, INK, 3, 3);
  for (let j = 0; j < 3; j++) for (let i = 0; i < 3; i++) s += R(15 + i * 11, 44 + j * 11, 8, 8, SHADOW, 'none');
  // sleeves and palms behind the phone
  s += P('M14 240 Q26 206 52 196 L70 214 Q64 230 70 240 Z', STEEL, INK, 3);
  s += P('M286 240 Q276 206 250 194 L232 214 Q238 230 232 240 Z', STEEL, INK, 3);
  s += P('M44 206 Q56 190 76 194 L76 240 L58 240 Z', '#c98f5f', INK, 3);
  s += P('M256 204 Q244 188 224 192 L224 240 L244 240 Z', '#c98f5f', INK, 3);
  // the phone
  s += R(54, 8, 192, 250, INK, INK, 3, 22);
  s += R(62, 16, 176, 240, PHONE, 'none', 0, 16);
  s += R(130, 22, 40, 6, '#2b2b36', 'none', 0, 3);
  // moon and study mode
  s += C(150, 50, 11, GOLD, 'none') + C(156, 45, 10, PHONE, 'none');
  s += T(150, 80, 'Study mode until 6:00', { size: 13, fill: LIGHT, anchor: 'middle', weight: 600 });
  const note = (y: number, time: string) => {
    let n = R(70, y, 160, 56, '#2b2635', 'none', 0, 10);
    n += C(86, y + 17, 9, GOLD, 'none');
    n += P(`M81 ${y + 14} q2 -3 4 -1 l-1 3 q2 4 5 5 l2 -2 q3 1 0 4 q-8 1 -10 -9 Z`, PHONE, 'none');
    n += T(101, y + 22, 'Paati', { size: 13, fill: LIGHT, weight: 700 });
    n += T(222, y + 22, time, { size: 13, fill: '#cfc6d2', anchor: 'end' });
    n += T(78, y + 44, 'Missed call', { size: 13, fill: LIGHT });
    n += T(222, y + 44, 'silenced', { size: 13, fill: '#cfc6d2', anchor: 'end' });
    return n;
  };
  s += note(96, '9:52 pm') + note(160, '9:54 pm');
  // her fingers round the left edge, thumb on the right edge, below the text
  for (let i = 0; i < 3; i++) s += R(42, 198 + i * 13, 24, 12, '#c98f5f', INK, 3, 6);
  s += R(232, 218, 26, 13, '#c98f5f', INK, 3, 6.5, 'transform="rotate(-24 245 224)"');
  return svg(H, s);
}

export const art: Record<string, string> = {
  notes: notesScene(),
  practice: practiceScene(),
  cake: cakeScene(),
  chit_notice: chitNotice(),
  selvam_book: selvamBook(),
  divya_calls: divyaCalls(),
};
