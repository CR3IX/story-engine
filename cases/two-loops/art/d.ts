/**
 * Two Loops art, file d: the finale board cards `bus_stand`, `tank_lane`, `car_interior`,
 * `midnight_status`; the board question `doorstep`; `car_reveal_pre` (before the answer) and the reveal `car_reveal`; the ten piece tiles
 * `tile_<pieceId>`; story `tin_found`, `epilogue_step`; library `cover`.
 * Flat screenprint style (docs/art-direction.md). Every detail sits inside its rect from
 * docs/riddles-v10.md section 10.2 (exported as `boardDetails`). Kolams are generated from the
 * tile model in tools/puzzle-checks/two-loops-v10.ts (DOOR, its quarter turn, WALL, ONE_LINE) and the
 * attender's name from the 5x7 hand in two-loops-v8.ts.
 */

const INK = '#241820';
const LIGHT = '#f3e9dc';
const SKY = '#fbf6ef';
const WALL = '#f0e2cc';
const SHADOW = '#d9c3a5';
const TURMERIC = '#e3a23b';
const TEAL = '#2e8c87';
const BLUE = '#4a6fa5';
const STEEL = '#7b8794';
const GREEN = '#5e9c6b';
const MAGENTA = '#c2407a';
const N_SKY = '#2a2440';
const N_WALL = '#3a3354';
const N_SHADOW = '#1d1930';
const GOLD = '#f4c24f';
const FLOUR = '#fbf6ef';
const KUMKUM = '#b3262e';
const SILVER = '#d6d9de';
const PEN = '#2c4a9a';
const SLIP = '#cfe6c8';
const STUB = '#f3ead6';
const SANS = 'system-ui, sans-serif';
const MONO = 'ui-monospace, Menlo, monospace';

const f = (n: number) => String(Math.round(n * 100) / 100);
const svg = (h: number, body: string, w = 300) =>
  `<svg viewBox="0 0 ${w} ${h}" xmlns="http://www.w3.org/2000/svg"><g stroke-linejoin="round" stroke-linecap="round">${body}</g></svg>`;
const st = (w: number, c = INK) => `stroke="${c}" stroke-width="${w}"`;
const rect = (x: number, y: number, w: number, h: number, fill: string, sw = 3, rx = 0, c = INK) =>
  `<rect x="${f(x)}" y="${f(y)}" width="${f(w)}" height="${f(h)}"${rx ? ` rx="${rx}"` : ''} fill="${fill}"${sw ? ` ${st(sw, c)}` : ''}/>`;
const circ = (x: number, y: number, r: number, fill: string, sw = 3, c = INK) =>
  `<circle cx="${f(x)}" cy="${f(y)}" r="${f(r)}" fill="${fill}"${sw ? ` ${st(sw, c)}` : ''}/>`;
const ell = (x: number, y: number, rx: number, ry: number, fill: string, sw = 3, c = INK, extra = '') =>
  `<ellipse cx="${f(x)}" cy="${f(y)}" rx="${f(rx)}" ry="${f(ry)}" fill="${fill}"${sw ? ` ${st(sw, c)}` : ''}${extra}/>`;
const path = (d: string, fill = 'none', sw = 3, c = INK, extra = '') => `<path d="${d}" fill="${fill}"${sw ? ` ${st(sw, c)}` : ''}${extra}/>`;
const line = (x1: number, y1: number, x2: number, y2: number, sw = 1.5, c = INK, extra = '') =>
  `<line x1="${f(x1)}" y1="${f(y1)}" x2="${f(x2)}" y2="${f(y2)}" ${st(sw, c)}${extra}/>`;
const text = (x: number, y: number, s: string, size = 13, o: { fill?: string; anchor?: string; weight?: number | string; font?: string; extra?: string } = {}) =>
  `<text x="${f(x)}" y="${f(y)}" font-family="${o.font ?? SANS}" font-size="${size}"${o.weight ? ` font-weight="${o.weight}"` : ''} fill="${o.fill ?? INK}"${o.anchor ? ` text-anchor="${o.anchor}"` : ''}${o.extra ?? ''}>${s}</text>`;
const g = (inner: string, tr: string) => `<g transform="${tr}">${inner}</g>`;
const poly = (pts: number[][]) => 'M' + pts.map((p) => `${f(p[0])} ${f(p[1])}`).join(' L') + ' Z';

/* ------------------------------------------------------------------ kolam tile model (from the proof) */

type Grid = string[][];
/** Today's doorstep (two loops of eight slabs, rings top-left to bottom-right). */
export const DOOR: Grid = [['ES', 'EW', 'SW', ''], ['NS', 'ES', 'NESW', 'SW'], ['NE', 'NESW', 'NW', 'NS'], ['', 'NE', 'EW', 'NW']];
const turnMap: Record<string, string> = { N: 'E', E: 'S', S: 'W', W: 'N' };
/** A quarter turn clockwise, exactly as the proof's rot(). */
const rot = (gr: Grid): Grid => gr[0].map((_, c) => gr.map((row) => row[c]).reverse()).map((row) => row.map((t) => t.split('').map((ch) => turnMap[ch]).sort().join('')));
export const STICKER: Grid = rot(DOOR);
const ONE_LINE: Grid = [['ES', 'SW', 'ES', 'SW'], ['NE', 'NESW', 'NESW', 'NW'], ['ES', 'NESW', 'NESW', 'SW'], ['NE', 'NW', 'NE', 'NW']];

/** Path for a tile kolam: strands join edge midpoints; corners are quarter arcs round the slab corner. */
function kolamPath(gr: Grid, x: number, y: number, s: number): string {
  let d = '';
  const mid = (r: number, c: number, e: string): [number, number] =>
    e === 'N' ? [x + c * s + s / 2, y + r * s] : e === 'S' ? [x + c * s + s / 2, y + (r + 1) * s] : e === 'E' ? [x + (c + 1) * s, y + r * s + s / 2] : [x + c * s, y + r * s + s / 2];
  gr.forEach((row, r) => row.forEach((t, c) => {
    if (!t) return;
    const seg = (a: string, b: string) => { const p = mid(r, c, a), q = mid(r, c, b); d += `M${f(p[0])} ${f(p[1])} L${f(q[0])} ${f(q[1])} `; };
    if (t.length === 4) { seg('N', 'S'); seg('E', 'W'); return; }
    const [a, b] = t.split('');
    if ((a === 'N' && b === 'S') || (a === 'S' && b === 'N') || (a === 'E' && b === 'W') || (a === 'W' && b === 'E')) { seg(a, b); return; }
    const cx = x + (t.includes('E') ? c + 1 : c) * s, cy = y + (t.includes('S') ? r + 1 : r) * s;
    const p = mid(r, c, a), q = mid(r, c, b);
    const cross = (p[0] - cx) * (q[1] - cy) - (p[1] - cy) * (q[0] - cx);
    d += `M${f(p[0])} ${f(p[1])} A${f(s / 2)} ${f(s / 2)} 0 0 ${cross > 0 ? 1 : 0} ${f(q[0])} ${f(q[1])} `;
  }));
  return d;
}
/** Dots: every slab corner that some corner arc goes round. */
function kolamDots(gr: Grid, x: number, y: number, s: number): [number, number][] {
  const out = new Map<string, [number, number]>();
  gr.forEach((row, r) => row.forEach((t, c) => {
    if (t.length !== 2 || t === 'NS' || t === 'EW' || t === 'SN' || t === 'WE') return;
    const cx = x + (t.includes('E') ? c + 1 : c) * s, cy = y + (t.includes('S') ? r + 1 : r) * s;
    out.set(`${cx},${cy}`, [cx, cy]);
  }));
  return [...out.values()];
}
function kolam(gr: Grid, x: number, y: number, s: number, o: { color?: string; sw?: number; dot?: number; shadow?: string } = {}): string {
  const color = o.color ?? FLOUR, sw = o.sw ?? 3, dr = o.dot ?? s / 9;
  const d = kolamPath(gr, x, y, s);
  let out = '';
  if (o.shadow) out += path(d, 'none', sw === 1.5 ? 3 : 4, o.shadow, ' transform="translate(1 1.5)"');
  out += path(d, 'none', sw, color);
  if (dr > 0) for (const [cx, cy] of kolamDots(gr, x, y, s)) out += circ(cx, cy, dr, color, 0);
  return out;
}

/** A sikku kolam on R x C dots with every joint a crossing (one line when gcd(R, C) = 1): diamonds round
 * every dot, joined straight through the joints, with a round cap round each outer dot. */
function sikku(R: number, C: number, x: number, y: number, p: number, o: { color?: string; sw?: number; dot?: number } = {}): string {
  const color = o.color ?? FLOUR, sw = o.sw ?? 3, h = p / 2;
  let d = '';
  const outer = (r: number, c: number, v: string) => (v === 'N' && r === 0) || (v === 'S' && r === R - 1) || (v === 'W' && c === 0) || (v === 'E' && c === C - 1);
  const V: Record<string, [number, number]> = { N: [0, -h], E: [h, 0], S: [0, h], W: [-h, 0] };
  const sides: [string, string][] = [['N', 'E'], ['E', 'S'], ['S', 'W'], ['W', 'N']];
  for (let r = 0; r < R; r++) for (let c = 0; c < C; c++) {
    const cx = x + c * p, cy = y + r * p;
    const pt = (v: string): [number, number] => [cx + V[v][0], cy + V[v][1]];
    for (const [a, b] of sides) {
      let A = pt(a), B = pt(b);
      const A0 = A, B0 = B;
      if (outer(r, c, a)) A = [A0[0] + 0.4 * (B0[0] - A0[0]), A0[1] + 0.4 * (B0[1] - A0[1])];
      if (outer(r, c, b)) B = [B0[0] + 0.4 * (A0[0] - B0[0]), B0[1] + 0.4 * (A0[1] - B0[1])];
      d += `M${f(A[0])} ${f(A[1])} L${f(B[0])} ${f(B[1])} `;
    }
    for (const v of ['N', 'E', 'S', 'W']) {
      if (!outer(r, c, v)) continue;
      const P = pt(v);
      const nb = sides.filter((s2) => s2.includes(v)).map((s2) => pt(s2[0] === v ? s2[1] : s2[0]));
      const A1 = [P[0] + 0.4 * (nb[0][0] - P[0]), P[1] + 0.4 * (nb[0][1] - P[1])];
      const A2 = [P[0] + 0.4 * (nb[1][0] - P[0]), P[1] + 0.4 * (nb[1][1] - P[1])];
      const k = 1.1;
      d += `M${f(A1[0])} ${f(A1[1])} C${f(A1[0] + k * (P[0] - nb[0][0]))} ${f(A1[1] + k * (P[1] - nb[0][1]))} ${f(A2[0] + k * (P[0] - nb[1][0]))} ${f(A2[1] + k * (P[1] - nb[1][1]))} ${f(A2[0])} ${f(A2[1])} `;
    }
  }
  let out = path(d, 'none', sw, color);
  for (let r = 0; r < R; r++) for (let c = 0; c < C; c++) out += circ(x + c * p, y + r * p, o.dot ?? p / 10, color, 0);
  return out;
}
/** A one-line eight-petal kolam (a rose curve), dots between the petals. */
function rose(cx: number, cy: number, r: number, color: string, sw: number): string {
  let d = '';
  for (let i = 0; i <= 240; i++) { const t = (i / 240) * Math.PI * 2, rr = r * Math.cos(4 * t); d += `${i ? 'L' : 'M'}${f(cx + rr * Math.cos(t))} ${f(cy + rr * Math.sin(t))} `; }
  let o = path(d + 'Z', 'none', sw, color) + circ(cx, cy, r * 0.09, color, 0);
  for (let k = 0; k < 8; k++) { const t = ((k + 0.5) * Math.PI) / 4; o += circ(cx + r * 0.72 * Math.cos(t), cy + r * 0.72 * Math.sin(t), r * 0.07, color, 0); }
  return o;
}
/** A top-down rubber chappal: sole and V strap, toe up. */
const chappal = (x: number, y: number, a: number, sole: string, strap: string, len = 13, sw = 3) => {
  const k = len / 13;
  return g(path(`M0 ${-13 * k} Q${5.5 * k} ${-13 * k} ${5.5 * k} ${-5 * k} L${4.5 * k} ${8 * k} Q${4.5 * k} ${13 * k} 0 ${13 * k} Q${-4.5 * k} ${13 * k} ${-4.5 * k} ${8 * k} L${-5.5 * k} ${-5 * k} Q${-5.5 * k} ${-13 * k} 0 ${-13 * k} Z`, sole, sw)
    + path(`M${-5 * k} ${1 * k} L0 ${-8 * k} L${5 * k} ${1 * k}`, 'none', sw === 3 ? 3 : 1.5, strap), `translate(${x} ${y}) rotate(${a})`);
};

/* ------------------------------------------------------------------ the attender's hand and the pass */

const FONT: Record<string, string> = {
  A: '.###.#...##...#######...##...##...#',
  J: '..###...#....#....#....#.#..#..##..',
  Y: '#...##...#.#.#...#....#....#....#..',
};
/** Pen strokes for a 5x7 capital: joins neighbouring cells (diagonals where no square path exists). */
function glyph(ch: string, x: number, y: number, cell: number, rows: [number, number], sw: number, color = PEN, tearY?: number): string {
  const G = FONT[ch];
  const on = (r: number, c: number) => r >= 0 && r < 7 && c >= 0 && c < 5 && G[r * 5 + c] === '#';
  const px = (c: number) => x + c * cell, py = (r: number) => y + r * cell;
  let d = '';
  const inRows = (r: number) => r >= rows[0] && r <= rows[1];
  const seg = (r1: number, c1: number, r2: number, c2: number) => {
    const a = inRows(r1), b = inRows(r2);
    if (!a && !b) return;
    let x1 = px(c1), y1 = py(r1), x2 = px(c2), y2 = py(r2);
    if (a !== b && tearY !== undefined) {
      const t = (tearY - y1) / (y2 - y1);
      const xm = x1 + (x2 - x1) * t;
      if (a) { x2 = xm; y2 = tearY; } else { x1 = xm; y1 = tearY; }
    } else if (a !== b) return;
    d += `M${f(x1)} ${f(y1)} L${f(x2)} ${f(y2)} `;
  };
  for (let r = 0; r < 7; r++) for (let c = 0; c < 5; c++) {
    if (!on(r, c)) continue;
    let linked = false;
    if (on(r, c + 1)) { seg(r, c, r, c + 1); linked = true; }
    if (on(r + 1, c)) { seg(r, c, r + 1, c); linked = true; }
    if (on(r + 1, c + 1) && !on(r, c + 1) && !on(r + 1, c)) { seg(r, c, r + 1, c + 1); linked = true; }
    if (on(r + 1, c - 1) && !on(r, c - 1) && !on(r + 1, c)) { seg(r, c, r + 1, c - 1); linked = true; }
    if (!linked && !on(r - 1, c) && !on(r, c - 1) && !on(r - 1, c - 1) && !on(r - 1, c + 1) && inRows(r)) d += `M${f(px(c))} ${f(py(r))} l0.01 0 `;
  }
  return d ? path(d, 'none', sw, color) : '';
}
const NAME = 'JAYA';
function name(x: number, y: number, cell: number, advance: number, rows: [number, number], sw: number, tearY?: number): string {
  return [...NAME].map((ch, i) => glyph(ch, x + i * advance, y, cell, rows, sw, PEN, tearY)).join('');
}
/** Zigzag points from x1 to x2 at height y. */
function zig(x1: number, x2: number, y: number, amp: number, step: number): number[][] {
  const pts: number[][] = [];
  const n = Math.max(2, Math.round(Math.abs(x2 - x1) / step));
  for (let i = 0; i <= n; i++) pts.push([x1 + ((x2 - x1) * i) / n, y + (i % 2 ? amp : -amp)]);
  return pts;
}
/** A printed lotus (outline print, magenta), centred on cy = the tear line. */
function lotusPrint(cx: number, cy: number, r: number, sw = 1.5): string {
  const k = r / 10;
  const p = (pts: number[][]) => 'M' + pts.map(([a, b]) => `${f(cx + a * k)} ${f(cy + b * k)}`).join(' ');
  let d = '';
  d += p([[0, 6], [-4, -1], [0, -10], [4, -1], [0, 6]]);
  d += ' ' + p([[0, 6], [-9, 1], [-8, -6], [-3, -2]]);
  d += ' ' + p([[0, 6], [9, 1], [8, -6], [3, -2]]);
  d += ' ' + p([[-10, 7], [10, 7]]);
  d += ' ' + p([[-6, 10], [6, 10]]);
  return path(d, 'none', sw, MAGENTA);
}

/** Indistinct blue pen marks where the name runs over a tear: soft smears, no letter shapes (the name is read
 * only in `car_reveal`, after the answer). One smear per capital, `w` wide, centred on `y`. */
function penSmears(x: number, y: number, advance: number, w: number, h: number): string {
  const wob = [[0, 0.2, 1.05, -8], [0.35, -0.25, 0.8, 12], [-0.2, 0.1, 1.15, 4], [0.15, -0.15, 0.7, -14]];
  return [...NAME].map((_, i) => {
    const [dx, dy, k, a] = wob[i], cx = x + i * advance + dx * h, cy = y + dy * h, rot = ` transform="rotate(${a} ${f(cx)} ${f(cy)})"`;
    return ell(cx, cy, (w * k) / 2, h / 2, PEN, 0, INK, ` opacity="0.4"${rot}`) + ell(cx - w * 0.15, cy + h * 0.1, w * 0.22 * k, h * 0.32, PEN, 0, INK, ` opacity="0.3"${rot}`);
  }).join('');
}
/** A Lissajous one-line kolam (3:2 = a small 3x3 plan, as in Selvam's book), a dot in each loop. */
function oneLineSmall(cx: number, cy: number, r: number, color: string, sw: number, dotR: number): string {
  let d = '';
  for (let i = 0; i <= 160; i++) { const t = (i / 160) * Math.PI * 2; d += `${i ? 'L' : 'M'}${f(cx + r * Math.sin(3 * t + Math.PI / 2))} ${f(cy + r * Math.sin(2 * t))} `; }
  const faces = [[-0.611, -0.807], [0.611, -0.807], [0, -0.466], [-0.606, 0], [0.606, 0], [0, 0.466], [-0.611, 0.807], [0.611, 0.807]];
  return path(d + 'Z', 'none', sw, color) + faces.map(([a, b]) => circ(cx + a * r, cy + b * r, dotR, color, 0)).join('');
}

/* ------------------------------------------------------------------ people bits */

const eye = (x: number, y: number) => circ(x, y, 1.6, INK, 0);

/* ================================================================== car_interior (300x220) */

/** The hatchback from the back seat (right-hand drive, centre cluster). `small` drops text for the reveal. */
function carBody(small = false): string {
  let o = '';
  // outside, through the windscreen: the lane in morning light
  o += rect(0, 0, 300, 70, SKY, 0);
  o += rect(18, 30, 120, 34, WALL, 1.5) + rect(30, 40, 16, 24, SHADOW, 1.5) + rect(64, 40, 22, 12, SHADOW, 1.5) + rect(100, 40, 22, 12, SHADOW, 1.5);
  o += rect(184, 34, 100, 30, WALL, 1.5) + rect(238, 42, 20, 22, GREEN, 1.5);
  o += path('M150 0 Q170 14 196 8 Q214 18 236 8 Q258 18 282 6 L300 4 L300 0 Z', GREEN, 1.5);
  // roof liner and pillars
  o += path('M0 0 L300 0 L300 7 Q150 13 0 7 Z', '#6b6274', 3);
  o += path('M0 5 L16 6 L5 66 L0 66 Z', '#4a4252', 3);
  o += path('M300 5 L286 6 L295 66 L300 66 Z', '#4a4252', 3);
  // rear-view mirror with a small Ganesha (herring)
  o += line(82, 8, 82, 11, 3);
  o += rect(62, 10, 40, 13, '#7b8794', 3, 4) + rect(66, 13, 32, 7, '#e8eef0', 1.5, 2);
  o += line(82, 23, 82, 28, 1.5);
  o += ell(76.5, 33, 3.5, 5, TURMERIC, 1.5) + ell(87.5, 33, 3.5, 5, TURMERIC, 1.5);
  o += circ(82, 32, 4.5, TURMERIC, 1.5);
  o += path('M82 34 Q82 39 78.5 40', 'none', 1.5);
  o += ell(82, 41, 5, 3.5, TURMERIC, 1.5);
  o += eye(80.5, 31) + eye(83.5, 31);
  // dark lower cabin
  o += rect(0, 98, 300, 122, '#2a2430', 0);
  // dash
  o += path('M0 58 Q150 50 300 58 L300 104 L0 104 Z', '#4a4252', 3);
  o += rect(18, 70, 38, 10, '#352f3c', 1.5, 3) + line(24, 75, 50, 75, 1.5, '#6b6274');
  o += path('M64 68 L96 68 L96 98 L64 98 Z', '#433b4b', 1.5);
  // centre stack and the cluster pod on top of the dash
  o += rect(118, 66, 68, 34, '#352f3c', 3, 4);
  o += rect(126, 72, 52, 10, '#241820', 1.5, 2) + circ(134, 91, 4, '#6b6274', 1.5) + circ(170, 91, 4, '#6b6274', 1.5) + rect(146, 87, 12, 8, '#6b6274', 1.5, 2);
  o += path('M120 62 L120 26 Q120 16 130 16 L174 16 Q184 16 184 26 L184 62 Z', '#352f3c', 3);
  o += rect(125, 21, 54, 36, '#12121a', 1.5, 4);
  if (!small) {
    o += text(152, 35, 'TRIP A', 13, { anchor: 'middle', font: MONO, weight: 700, fill: LIGHT });
    o += text(152, 51, '81.6 km', 13, { anchor: 'middle', font: MONO, weight: 700, fill: LIGHT });
  } else {
    o += rect(132, 28, 40, 5, LIGHT, 0, 1) + rect(132, 42, 40, 7, LIGHT, 0, 1);
  }
  // console tunnel, gear lever with a kumkum smudge, cup holder with a steel bottle
  o += path('M106 104 L206 104 L216 220 L96 220 Z', '#352f3c', 3);
  o += ell(128, 184, 15, 6, INK, 0);
  o += rect(125, 158, 6, 26, SILVER, 1.5, 2);
  o += circ(128, 156, 12, '#e8e2d6', 3);
  o += path('M120 151 Q122 146 127 147 Q129 151 125 154 Q121 155 120 151 Z', KUMKUM, 0);
  o += path('M129 150 Q133 148 135 152 Q134 156 130 155 Z', KUMKUM, 0);
  o += circ(126, 160, 1.6, KUMKUM, 0);
  o += ell(188, 200, 17, 8, INK, 3);
  o += rect(180, 172, 16, 30, SILVER, 3, 4) + rect(181.5, 167, 13, 8, STEEL, 3, 2) + line(185, 178, 185, 196, 1.5, '#ffffff');
  o += path('M171 200 A17 8 0 0 0 205 200', 'none', 3);
  // passenger seat: a cloth bag and a coiled stethoscope
  o += path('M2 70 Q2 60 12 60 L20 60 Q28 60 28 70 L30 132 L2 132 Z', '#9e8f8a', 3);
  o += rect(2, 104, 50, 28, '#9e8f8a', 3, 6);
  o += path('M8 78 L27 78 L29 104 L6 104 Z', WALL, 3) + path('M11 78 Q17 66 24 78', 'none', 1.5) + line(7, 92, 28, 92, 1.5, TURMERIC);
  o += path('M16 112 Q16 104 28 104 Q42 104 42 112 Q42 121 28 121 Q18 121 18 114 Q19 108 29 108 Q37 108 37 113', 'none', 4);
  o += path('M16 112 L10 106 M16 112 L13 103', 'none', 1.5);
  o += circ(10, 106, 1.8, SILVER, 1.5) + circ(13, 102.5, 1.8, SILVER, 1.5);
  o += circ(41, 118, 5, SILVER, 3);
  // passenger footwell: one blue slipper, a safety pin through its strap
  o += rect(52, 166, 44, 50, '#3d3644', 3, 4) + line(58, 176, 90, 176, 1.5, '#2a2430') + line(58, 206, 90, 206, 1.5, '#2a2430');
  o += g(path('M0 -21 Q12 -21 12 -8 L10 13 Q10 21 0 21 Q-10 21 -10 13 L-12 -8 Q-12 -21 0 -21 Z', BLUE, 3) + path('M-11 2 Q-4 -8 0 -14 Q4 -8 11 2 L9 6 Q3 -3 0 -8 Q-3 -3 -9 6 Z', '#2f4f80', 1.5)
    + line(-10, -1, -1, 7, 4) + line(-10, -1, -1, 7, 1.5, SILVER) + circ(-11, -2, 2, 'none', 1.5), 'translate(73 191) rotate(-12)');
  // steering wheel with rice-flour smudges on the rim
  o += path('M190 104 L206 104 L204 112 L192 112 Z', '#352f3c', 1.5);
  o += ell(198, 112, 25, 31, '#5c5466', 3) + ell(198, 112, 17, 23, '#2a2430', 1.5);
  o += rect(181, 110, 34, 6, '#5c5466', 1.5, 2) + rect(195, 114, 6, 20, '#5c5466', 1.5, 2) + ell(198, 114, 7, 6, '#433b4b', 1.5);
  o += path('M175 99 Q176 93 180 91 L182 95 Q178 98 178 102 Z', FLOUR, 0);
  o += path('M183 86 Q187 83 191 82 L191 86 Q187 87 185 89 Z', FLOUR, 0);
  o += path('M219 104 Q222 110 222 116 L218 116 Q218 111 216 106 Z', FLOUR, 0);
  o += circ(206, 84, 1.8, FLOUR, 0) + circ(177, 108, 1.6, FLOUR, 0);
  // Jaya at the wheel, door open: back half-turned, phone to her ear, a hand raised
  o += path('M238 110 L290 110 L300 150 L230 150 Z', TURMERIC, 3);
  o += path('M268 110 L300 128 L300 112 Z', '#c98a2e', 1.5);
  o += path('M242 116 L234 84', 'none', 4) + path('M242 116 L234 84', 'none', 3, '#e2b07f');
  o += circ(234, 79, 6, '#e2b07f', 3) + line(230, 74, 229, 70, 1.5) + line(234, 73, 234, 69, 1.5) + line(238, 74, 239, 70, 1.5);
  o += circ(262, 92, 16, '#e2b07f', 3);
  o += path('M249 84 Q252 74 264 75 Q279 77 278 92 Q278 104 266 108 Q256 106 254 98 Q256 90 249 84 Z', '#1d1418', 3);
  o += path('M262 106 L264 124', 'none', 4, '#1d1418');
  o += eye(251, 93) + path('M247 87 Q250 85 254 87', 'none', 1.5);
  o += circ(255, 99, 1.6, GOLD, 0);
  o += rect(276, 82, 8, 16, '#12121a', 1.5, 2) + path('M276 98 Q282 106 288 110', 'none', 4) + path('M276 98 Q282 106 288 110', 'none', 3, '#e2b07f');
  o += path('M226 132 Q226 122 238 122 L292 122 Q300 122 300 132 L300 220 L226 220 Z', '#9e8f8a', 3);
  // the sticker on the dash in front of her (the doorstep kolam on a quarter turn), and the slip behind it
  o += path(poly([[232, 24], [296, 24], ...zig(296, 232, 51, 2.5, 5)]), SLIP, 3);
  o += line(250, 30, 290, 30, 1.5, '#8db58a') + line(250, 35, 284, 35, 1.5, '#8db58a');
  o += penSmears(253, 47.6, 8.5, 6, 3);
  o += lotusPrint(290, 50.5, 5.5, 1.5);
  o += rect(208, 20, 36, 36, '#3d3644', 3, 3);
  o += kolam(STICKER, 211, 23, 7.5, { sw: 1.5, dot: 0 });
  return o;
}

/* ================================================================== bus_stand (300x220) */

function busStand(): string {
  let o = rect(0, 0, 300, 220, SKY, 0);
  o += circ(60, 14, 30, '#f8dcae', 0);
  o += rect(0, 166, 300, 54, SHADOW, 0) + line(0, 166, 300, 166, 3);
  // the overnight bus, back view
  o += rect(70, 6, 160, 162, WALL, 3, 8);
  o += rect(80, 14, 140, 52, '#3a3354', 3, 4) + rect(70, 76, 160, 10, TEAL, 3);
  o += rect(78, 120, 14, 18, GOLD, 3, 2) + rect(208, 120, 14, 18, GOLD, 3, 2);
  // tea stall: awning, the charging board, phones, a steel kettle
  o += rect(4, 30, 4, 136, '#8a5a2b', 1.5) + rect(92, 30, 4, 136, '#8a5a2b', 1.5);
  o += rect(6, 34, 88, 84, WALL, 3);
  o += path('M0 4 L100 4 L100 30 Q93 38 86 30 Q79 38 72 30 Q65 38 58 30 Q51 38 44 30 Q37 38 30 30 Q23 38 16 30 Q9 38 2 30 L0 30 Z', TEAL, 3);
  o += line(0, 16, 100, 16, 1.5, '#1f6b67');
  o += rect(16, 62, 66, 18, FLOUR, 3, 3);
  for (let i = 0; i < 4; i++) {
    const x = 22 + i * 15;
    o += rect(x, 66, 9, 10, SHADOW, 1.5, 2) + rect(x + 1.5, 64, 6, 8, INK, 0, 1);
    o += path(`M${x + 4.5} 76 Q${x + 2} 86 ${x + 4} ${92 + (i % 2) * 2}`, 'none', 1.5);
  }
  o += rect(18, 92, 10, 18, '#12121a', 1.5, 2) + rect(48, 94, 10, 16, '#12121a', 1.5, 2) + rect(64, 92, 11, 18, '#12121a', 1.5, 2);
  o += circ(38.5, 101, 11, GOLD, 0, INK) + `<circle cx="38.5" cy="101" r="11" fill="${GOLD}" opacity="0.35"/>`;
  o += rect(33, 91, 11, 19, '#12121a', 1.5, 2) + rect(35, 94, 7, 12, '#3a3354', 0, 1) + rect(36.5, 98, 4, 5, GOLD, 0);
  o += rect(14, 110, 72, 5, '#8a5a2b', 1.5);
  o += rect(0, 118, 100, 48, '#c98f5f', 3) + rect(0, 118, 100, 8, TEAL, 3);
  o += path('M84 118 Q82 106 88 102 L96 102 Q100 108 98 118 Z', SILVER, 3) + path('M85 110 L78 104', 'none', 3) + rect(89, 98, 6, 4, SILVER, 1.5, 1) + path('M88 102 Q92 92 96 102', 'none', 1.5);
  // Kannu's hand with the bus ticket (zigzag tear, half a bus-wheel logo)
  const tk = path(poly([[0, 0], [58, 0], ...zig(58, 58, 0, 0, 1).slice(0, 0), [58, 0], [62, 5], [58, 10], [62, 15], [58, 20], [62, 25], [58, 30], [62, 35], [58, 40], [0, 40]]), FLOUR, 3)
    + path('M58 9 A11 11 0 0 0 58 31', 'none', 3) + path('M58 20 L49 20 M58 20 L50.5 14.5 M58 20 L50.5 25.5', 'none', 1.5) + circ(58, 20, 3, 'none', 1.5)
    + line(7, 9, 36, 9, 1.5, '#8a7e74') + line(7, 16, 30, 16, 1.5, '#8a7e74') + line(7, 30, 26, 30, 1.5, '#8a7e74');
  o += g(tk, 'translate(22 156) rotate(-6)');
  o += path('M0 220 L0 186 Q10 180 24 182 L36 190 Q40 196 34 200 L30 220 Z', '#a86f47', 3);
  o += path('M24 182 Q32 178 38 182 Q40 188 34 190 L26 190 Z', '#a86f47', 3);
  // the auto, rear-right three-quarter view: rear face, then its right side running to the nose
  // canopy: rounded black hood over the rear face, roof running forward over the side
  o += path('M126 100 L126 46 Q126 18 156 16 L196 16 Q204 16 206 22 L206 100 Z', '#2b2430', 3);
  o += path('M206 22 Q210 14 222 14 L280 16 Q292 18 296 30 L298 40 L206 40 Z', '#2b2430', 3);
  o += rect(136, 28, 60, 70, '#e3e9ea', 3, 10);
  o += rect(161, 90, 4, 8, INK, 0);
  o += rect(144, 62, 38, 34, INK, 3, 3) + rect(148, 65, 30, 28, '#3d2230', 0, 2);
  o += text(163, 77, 'TRIP', 13, { anchor: 'middle', font: MONO, weight: 700, fill: GOLD });
  o += text(163, 91, '34.0', 13, { anchor: 'middle', font: MONO, weight: 700, fill: GOLD });
  // yellow rear panel, tail lamps (left cracked and dark), bumper
  o += path('M124 100 L208 100 L206 150 Q204 162 192 162 L138 162 Q126 162 126 150 Z', GOLD, 3);
  o += rect(131, 108, 14, 16, INK, 3, 3) + path('M133 110 L139 116 L136 122 M139 116 L144 112', 'none', 1.5, '#9aa3ad');
  o += rect(187, 108, 14, 16, KUMKUM, 3, 3);
  o += line(148, 140, 184, 140, 1.5) + line(152, 148, 180, 148, 1.5);
  o += rect(130, 160, 74, 8, INK, 0, 3);
  // right side: rear quarter with the kolam sticker, the doorway (its bar across), the floor, the nose
  o += rect(206, 40, 32, 60, '#2b2430', 3);
  o += path('M206 100 L238 100 L238 184 L206 184 Z', GOLD, 3);
  o += rect(238, 40, 52, 120, '#6e625a', 3);
  o += path('M238 96 L262 96 L262 132 L238 132 Z', '#2b2430', 1.5);
  o += path('M276 40 L290 40 L290 120 L280 120 Z', '#4e443e', 0);
  o += path(poly([[250, 30], [280, 30], [280, 48], [275, 51], [279, 55], [273, 58], [277, 62], [250, 62]]), FLOUR, 3) + line(255, 38, 272, 38, 1.5, '#8a7e74') + line(255, 45, 268, 45, 1.5, '#8a7e74') + line(255, 52, 266, 52, 1.5, '#8a7e74');
  o += path('M236 148 L292 148 L292 184 L236 184 Z', '#9a93a3', 3);
  o += chappal(252, 166, -12, '#4a3426', '#d9a35a', 13) + chappal(269, 167, 10, '#4a3426', '#d9a35a', 13);
  o += rect(234, 104, 60, 6, SILVER, 3, 3);
  o += path('M290 30 L300 34 L300 186 L290 184 Z', GOLD, 3);
  o += rect(202, 182, 98, 8, INK, 0, 2);
  o += circ(203 + 16, 94 + 16, 16, FLOUR, 3);
  o += rose(219, 110, 12.5, INK, 1.5);
  o += circ(222, 198, 14, INK, 3) + circ(222, 198, 5, STEEL, 1.5);
  o += circ(146, 194, 13, INK, 3) + circ(146, 194, 4.5, STEEL, 1.5);
  o += path('M284 186 A14 14 0 0 1 300 196 L300 212 L284 212 Z', INK, 0);
  return o;
}

/* ================================================================== tank_lane (300x220) */

function tankLane(): string {
  let o = rect(0, 0, 300, 220, SKY, 0);
  // the temple wall with a painted two-ring kolam, gopuram tip behind
  o += path('M30 22 L36 14 L40 14 L42 6 L64 6 L66 14 L70 14 L76 22 Z', SHADOW, 3) + line(38, 18, 68, 18, 1.5) + line(44, 10, 62, 10, 1.5) + circ(53, 4, 2.5, GOLD, 1.5);
  o += rect(0, 22, 98, 128, WALL, 3);
  for (let x = 6; x < 96; x += 14) o += rect(x, 96, 7, 50, '#c9714f', 0);
  o += rect(14, 32, 70, 46, FLOUR, 3, 3);
  for (const cx of [34, 64]) {
    o += circ(cx, 55, 13, 'none', 3, '#a8432f');
    for (const [dx, dy] of [[-5, -5], [5, -5], [-5, 5], [5, 5]]) o += circ(cx + dx, 55 + dy, 1.6, '#a8432f', 0);
    for (let k = 0; k < 8; k++) { const a = (k * Math.PI) / 4; o += circ(cx + Math.cos(a) * 17, 55 + Math.sin(a) * 17, 1.3, '#a8432f', 0); }
  }
  // low houses down the lane
  o += rect(96, 64, 204, 92, WALL, 3) + path('M96 64 L300 64 L300 58 L96 58 Z', '#c9714f', 3);
  o += rect(104, 76, 14, 18, SHADOW, 1.5) + rect(132, 76, 14, 18, SHADOW, 1.5);
  // the banner, gate post to neem
  o += path('M240 0 Q262 18 300 10 L300 0 Z', GREEN, 0);
  o += circ(268, 34, 28, GREEN, 3) + circ(292, 54, 24, GREEN, 3) + circ(236, 30, 18, GREEN, 3);
  o += rect(276, 60, 10, 96, '#6b4a33', 3);
  o += line(100, 26, 98, 22, 1.5) + line(284, 26, 286, 22, 1.5);
  o += rect(100, 24, 184, 32, FLOUR, 3, 2) + rect(104, 28, 176, 24, 'none', 1.5, 1, TURMERIC);
  o += text(192, 46, 'HAPPY 75th PAATI', 15, { anchor: 'middle', weight: 800 });
  // Paati's green gate with a small crowd (not a detail)
  o += rect(172, 100, 24, 48, GREEN, 3);
  for (let x = 178; x < 194; x += 6) o += line(x, 102, x, 146, 1.5);
  o += circ(176, 108, 5, '#8a5437', 1.5) + circ(186, 104, 5, '#e2b07f', 1.5);
  o += path('M170 116 Q176 110 182 116 L182 130 L170 130 Z', MAGENTA, 1.5) + path('M180 112 Q186 106 192 112 L192 128 L180 128 Z', BLUE, 1.5);
  // Selvam's cycle: milk crates on the carrier, a cloth flour pouch on the handlebar
  o += circ(122, 152, 11, 'none', 3) + circ(156, 152, 11, 'none', 3);
  o += path('M122 152 L134 132 L148 132 L156 152 M134 132 L140 152 L148 132 M140 152 L122 152', 'none', 3);
  o += line(134, 132, 131, 114, 3) + path('M124 112 L138 114', 'none', 3) + line(146, 128, 152, 128, 3);
  o += rect(142, 110, 22, 18, BLUE, 3, 2) + line(142, 119, 164, 119, 1.5) + rect(145, 98, 18, 12, BLUE, 3, 2);
  o += path('M120 114 Q116 116 116 124 Q114 140 124 142 Q134 142 134 128 Q134 118 128 114 Z', FLOUR, 3);
  o += path('M120 114 Q124 110 128 114', 'none', 1.5) + line(119, 120, 133, 120, 1.5, TURMERIC);
  o += circ(122, 135, 1.5, SHADOW, 0) + circ(128, 130, 1.5, SHADOW, 0);
  // Jaya's grey hatchback under the neem at 6:50
  o += path('M202 150 L202 132 Q204 126 212 126 L224 112 Q228 108 236 108 L262 108 Q270 108 274 116 L280 128 Q284 130 284 136 L284 150 Z', '#8e8e96', 3);
  o += path('M228 114 L246 114 L246 126 L220 126 Z', '#c9d3dc', 1.5) + path('M250 114 L264 114 Q268 114 270 120 L272 126 L250 126 Z', '#c9d3dc', 1.5);
  o += circ(220, 150, 8, INK, 3) + circ(266, 150, 8, INK, 3) + circ(220, 150, 3, STEEL, 0) + circ(266, 150, 3, STEEL, 0);
  // the tank steps, the mandapam with a rolled towel, chappals heaped at the temple gate
  o += rect(0, 152, 300, 68, SHADOW, 3);
  o += line(0, 172, 300, 172, 1.5) + line(0, 192, 300, 192, 1.5) + line(0, 210, 300, 210, 1.5);
  o += rect(14, 160, 80, 6, '#bfa98a', 3) + rect(18, 166, 8, 40, '#bfa98a', 3) + rect(82, 166, 8, 40, '#bfa98a', 3) + rect(14, 204, 80, 6, '#bfa98a', 3);
  o += path('M16 156 L54 146 L92 156 Z', '#bfa98a', 3);
  o += g(rect(-14, -6, 28, 12, TEAL, 3, 6) + line(-6, -6, -6, 6, 1.5) + line(2, -6, 2, 6, 1.5) + ell(14, 0, 2.5, 6, LIGHT, 1.5), 'translate(54 197)');
  const heap: [number, number, number, string][] = [[118, 196, 70, '#6b4a33'], [133, 201, -60, MAGENTA], [147, 196, 20, BLUE], [156, 202, 85, '#6b4a33'], [126, 186, -20, TEAL], [141, 186, 55, INK], [154, 184, -75, MAGENTA], [116, 205, 10, GOLD]];
  for (const [x, y, a, c] of heap) o += chappal(x, y, a, c, '#f0e2cc', 9, 1.5);
  return o;
}

/* ================================================================== midnight_status (300x220) */

function midnightStatus(): string {
  let o = rect(0, 0, 300, 220, '#12121a', 0);
  o += rect(8, 6, 284, 3, '#55515f', 0, 1) + rect(8, 6, 140, 3, LIGHT, 0, 1);
  // the photo (taken at 9:15 from Jaya's step, posted at midnight)
  o += rect(8, 14, 284, 148, N_SKY, 0);
  o += rect(8, 82, 284, 64, N_WALL, 0) + line(8, 82, 292, 82, 1.5, N_SHADOW);
  o += rect(100, 96, 14, 14, GOLD, 1.5) + rect(130, 96, 14, 14, N_SHADOW, 1.5);
  o += rect(8, 144, 284, 18, N_SHADOW, 0);
  // neem and the grey hatchback beneath it
  o += circ(244, 66, 30, '#2f4a3a', 3, '#0d0b14') + circ(272, 84, 22, '#2f4a3a', 3, '#0d0b14') + circ(214, 78, 18, '#2f4a3a', 3, '#0d0b14');
  o += rect(256, 86, 9, 60, '#3b2a22', 3, 0, '#0d0b14');
  o += path('M194 152 L194 134 Q196 128 204 128 L216 114 Q220 110 228 110 L252 110 Q260 110 264 118 L270 130 Q274 132 274 138 L274 152 Z', '#7a7a86', 3, '#0d0b14');
  o += path('M220 116 L236 116 L236 128 L212 128 Z', '#4a5468', 1.5, '#0d0b14') + path('M240 116 L254 116 Q258 116 260 122 L262 128 L240 128 Z', '#4a5468', 1.5, '#0d0b14');
  o += circ(212, 152, 8, '#0d0b14', 0) + circ(258, 152, 8, '#0d0b14', 0) + circ(212, 152, 3, STEEL, 0) + circ(258, 152, 3, STEEL, 0);
  // streetlight with its halo
  o += rect(150, 70, 4, 80, '#55515f', 0);
  o += `<circle cx="152" cy="70" r="18" fill="${GOLD}" opacity="0.35"/>` + circ(152, 70, 6, GOLD, 1.5, '#0d0b14');
  // the banner
  o += line(34, 30, 30, 24, 1.5, LIGHT) + line(266, 30, 270, 24, 1.5, LIGHT);
  o += rect(34, 26, 232, 30, LIGHT, 3, 2, '#0d0b14') + rect(38, 30, 224, 22, 'none', 1.5, 1, TURMERIC);
  o += text(150, 47, 'HAPPY 75th PAATI', 15, { anchor: 'middle', weight: 800 });
  // Paati's green gate, Ravi arriving with the cake box (string in a cross, round sticker)
  o += rect(28, 86, 56, 62, '#3f6b4a', 3, 0, '#0d0b14');
  for (let x = 36; x < 82; x += 8) o += line(x, 88, x, 146, 1.5, '#0d0b14');
  o += path('M44 122 Q46 106 60 106 Q74 106 76 122 L78 150 L42 150 Z', '#9fb6d8', 3, '#0d0b14');
  o += path('M66 112 L72 112 L74 124 L66 124 Z', '#7f98bd', 0);
  o += circ(60, 96, 10, '#a86f47', 3, '#0d0b14');
  o += path('M53 90 Q56 86 62 86 Q69 87 70 95 Q70 102 66 105 Q60 104 56 100 Q52 96 53 90 Z', '#3b2418', 0);
  o += path('M51 99 Q53 101 56 100', 'none', 1.5, '#3b2418') + circ(53, 94, 1.4, '#0d0b14', 0);
  o += path('M48 118 L42 130 L50 134', 'none', 4, '#0d0b14') + path('M48 118 L42 130 L50 134', 'none', 3, '#a86f47');
  o += rect(36, 124, 34, 20, '#f7f1e6', 3, 2, '#0d0b14');
  o += line(53, 124, 53, 144, 1.5) + line(36, 134, 70, 134, 1.5) + circ(62, 129, 3.4, TURMERIC, 1.5, '#0d0b14');
  // status chrome (not a detail)
  o += circ(24, 176, 9, TURMERIC, 1.5, LIGHT) + circ(24, 176, 3, LIGHT, 0);
  o += text(40, 181, 'Jaya', 13, { weight: 700, fill: LIGHT }) + text(74, 181, '12:00 am', 13, { fill: '#a9a3b5' });
  o += text(16, 198, 'Happy 75th, Rukmini Teacher.', 13, { fill: LIGHT });
  o += text(16, 214, 'My first maths teacher.', 13, { fill: LIGHT });
  return o;
}

/* ================================================================== doorstep (300x200) */

/** Riddle 1's doorstep exactly (art/a.ts kolam scene): pale slabs, ink joints, the line in white, no dots. */
const SLAB = SHADOW;
function stepKolam(x: number, y: number, s: number, gr: Grid = DOOR): string {
  return kolam(gr, x, y, s, { sw: 4, dot: 0, color: '#ffffff' });
}
function doorstep(): string {
  let o = rect(0, 0, 300, 200, '#c9b08f', 0);
  for (let i = 0; i < 14; i++) o += circ(14 + ((i * 53) % 280), 12 + ((i * 37) % 170), 1.5, '#a8906f', 0);
  // Paati's potted jasmine at the left edge
  o += circ(42, 54, 20, '#c9714f', 3) + circ(42, 54, 14, '#6b4a33', 1.5);
  for (let k = 0; k < 6; k++) { const a = (k * Math.PI) / 3; o += ell(42 + Math.cos(a) * 9, 54 + Math.sin(a) * 9, 7, 4, GREEN, 1.5, INK, ` transform="rotate(${f((a * 180) / Math.PI)} ${f(42 + Math.cos(a) * 9)} ${f(54 + Math.sin(a) * 9)})"`); }
  o += circ(36, 50, 2.5, FLOUR, 1.5) + circ(48, 58, 2.5, FLOUR, 1.5) + circ(44, 46, 2.5, FLOUR, 1.5);
  // the 4x4 slabs and the brass threshold (door side at the bottom)
  o += rect(78, 6, 160, 160, SLAB, 3);
  for (let i = 1; i < 4; i++) o += line(78 + i * 40, 6, 78 + i * 40, 166, 3) + line(78, 6 + i * 40, 238, 6 + i * 40, 3);
  // footprints scuffing five slabs
  const foot = (x: number, y: number, a: number) => g(ell(0, 0, 5, 9, '#b39a7c', 0) + ell(0, 11, 4, 4, '#b39a7c', 0), `translate(${x} ${y}) rotate(${a})`);
  o += foot(213, 18, 20) + foot(226, 30, 30) + foot(92, 140, -10) + foot(104, 152, -20) + foot(224, 98, 10) + foot(186, 150, 50) + foot(88, 60, -30);
  o += stepKolam(78, 6, 40);
  o += rect(74, 166, 168, 14, '#c8962e', 3) + line(78, 173, 238, 173, 1.5, '#8a6a1f');
  o += rect(62, 180, 192, 24, '#8e3b2a', 3) + rect(62, 180, 14, 24, '#6b4a33', 3) + rect(240, 180, 14, 24, '#6b4a33', 3);
  // the crowd's feet at the edges, under twenty pairs of feet
  const feet = (x: number, y: number, a: number, skin: string, c: string) => g(chappal(-6, 0, 0, c, '#f0e2cc', 12, 3) + chappal(6, 0, 0, c, '#f0e2cc', 12, 3) + ell(-6, -4, 4, 6, skin, 1.5) + ell(6, -4, 4, 6, skin, 1.5), `translate(${x} ${y}) rotate(${a})`);
  o += feet(268, 40, 100, '#a86f47', BLUE) + feet(272, 118, 80, '#e2b07f', MAGENTA) + feet(30, 150, -95, '#8a5437', '#6b4a33');
  o += ell(258, 168, 4, 2.5, TURMERIC, 1.5) + ell(54, 112, 4, 2.5, TURMERIC, 1.5);
  return o;
}

/* ================================================================== car_reveal (300x300) */

function carReveal(): string {
  let o = rect(0, 0, 300, 300, LIGHT, 0);
  // the car, close
  const sc = 0.6, ox = 4, oy = 4;
  o += `<clipPath id="car_reveal-clip"><rect x="0" y="0" width="300" height="220"/></clipPath>`;
  o += `<g transform="translate(${ox} ${oy}) scale(${sc})"><g clip-path="url(#car_reveal-clip)">${carBody(true)}</g></g>`;
  o += rect(ox, oy, 300 * sc, 220 * sc, 'none', 4, 4);
  // seven pinned chips, numbered from the left (seat, footwell, gear knob, trip meter, wheel, sticker, slip)
  const at: [number, number][] = [[26, 120], [72, 158], [128, 186], [152, 72], [198, 150], [226, 72], [278, 72]];
  at.forEach(([x, y], i) => { const cx = ox + x * sc, cy = oy + y * sc; o += circ(cx, cy, 8.5, GOLD, 3) + text(cx, cy + 4.6, String(i + 1), 13, { anchor: 'middle', weight: 800 }); });
  // the slip and the stub joined: the lotus whole, ATTENDER PASS / FEMALE WARD 7 across them
  const px = 190, pw = 106, tear = 50;
  o += path(poly([[px, 4], [px + pw, 4], ...zig(px + pw, px, tear, 2.5, 6)]), SLIP, 3);
  o += path(poly([[px, 96], [px + pw, 96], ...zig(px + pw, px, tear, 2.5, 6)]), STUB, 3);
  o += text(px + 10, 20, 'ATTENDER', 13, { weight: 800, fill: '#2f5a33' }) + text(px + 10, 34, 'PASS', 13, { weight: 800, fill: '#2f5a33' });
  o += text(px + 10, 77, 'FEMALE', 13, { weight: 800, fill: '#6b4a33' }) + text(px + 10, 91, 'WARD 7', 13, { weight: 800, fill: '#6b4a33' });
  o += lotusPrint(px + 86, tear, 10, 1.5);
  o += name(px + 10, tear - 2.5 * 2, 2, 12, [0, 6], 1.5);
  // zoom of the name across the perforation
  const zx = 96, zy = 102, zw = 200, zh = 90, zt = zy + 45;
  o += line(px + 30, tear + 9, zx + 60, zy, 1.5) + circ(px + 30, tear + 1, 9, 'none', 1.5);
  o += `<clipPath id="car_reveal-zoom"><rect x="${zx}" y="${zy}" width="${zw}" height="${zh}" rx="8"/></clipPath>`;
  o += `<g clip-path="url(#car_reveal-zoom)">${rect(zx, zy, zw, zh, STUB, 0)}${path(poly([[zx, zy], [zx + zw, zy], ...zig(zx + zw, zx, zt, 4, 10)]), SLIP, 3)}${lotusPrint(zx + 172, zt, 20, 3)}${name(zx + 14, zt - 2.5 * 6.2, 6.2, 36, [0, 6], 4)}</g>`;
  o += rect(zx, zy, zw, zh, 'none', 3, 8);
  // the caption strip, in the order the chips sit
  const caps = ['CHIT BOOK: NILAS FEES', 'AHEAD OF THE KOLAM', 'FRESH KUMKUM', 'FEMALE WARD 7, 40 KM', 'GHOST: NOT HIS HAND', 'NOT ONE LINE', 'COUNTERPART MISSING'];
  o += rect(4, 196, 292, 100, FLOUR, 3, 6);
  caps.forEach((c, i) => {
    const y = 211 + i * 13.4;
    o += text(14, y, String(i + 1), 13, { weight: 800, anchor: 'middle', fill: '#8a6a1f' });
    o += text(26, y, c, 13, { weight: 700 });
  });
  return o;
}

/* ================================================================== car_reveal_pre (300x300) */

/** The seven chips' spots on car_interior, left to right (seat, footwell, gear knob, trip meter, wheel, sticker, slip). */
const CHIP_AT: [number, number][] = [[26, 120], [72, 158], [128, 186], [152, 72], [198, 150], [226, 72], [278, 72]];
/** A tile's own picture, small, for the caption strip (ids inside renamed so they never clash with the tray). */
function tileIcon(tileSvg: string, x: number, y: number, s: number, key: string): string {
  const inner = tileSvg.replace('<svg ', `<svg x="${f(x)}" y="${f(y)}" width="${f(s)}" height="${f(s)}" `).replace(/tile_attender_stub-c/g, `crp-${key}-c`);
  return inner + rect(x, y, s, s, 'none', 1.5, 2);
}

/** Shown when the board passes, before the answer: the car with the seven chips numbered by seat, and the
 * captions in story order, each beside its tile's picture. No stub on the slip, no name zoom, no seat numbers
 * on the captions: the player numbers them by seat. */
function carRevealPre(): string {
  let o = rect(0, 0, 300, 300, LIGHT, 0);
  const sc = 0.75, ox = 37.5, oy = 4;
  o += `<clipPath id="car_reveal_pre-clip"><rect x="0" y="0" width="300" height="220"/></clipPath>`;
  o += `<g transform="translate(${ox} ${oy}) scale(${sc})"><g clip-path="url(#car_reveal_pre-clip)">${carBody(true)}</g></g>`;
  o += rect(ox, oy, 300 * sc, 220 * sc, 'none', 4, 4);
  CHIP_AT.forEach(([x, y], i) => { const cx = ox + x * sc, cy = oy + y * sc; o += circ(cx, cy, 8.5, GOLD, 3) + text(cx, cy + 4.6, String(i + 1), 13, { anchor: 'middle', weight: 800 }); });
  // the captions in the order the story gave them
  const caps: [string, string][] = [
    [tileTwoLoops(), 'NOT ONE LINE'], [tileKumkum(), 'FRESH KUMKUM'], [tileSlipper(), 'AHEAD OF THE KOLAM'], [tileNotes(), 'CHIT BOOK: NILAS FEES'],
    [tileNotSelvam(), 'GHOST: NOT HIS HAND'], [tileWard7(), 'FEMALE WARD 7, 40 KM'], [tileStub(), 'COUNTERPART MISSING'],
  ];
  const top = oy + 220 * sc + 6, pitch = 16.5;
  o += rect(4, top, 292, 296 - top, FLOUR, 3, 6);
  caps.forEach(([t, c], i) => {
    const y = top + 5 + i * pitch;
    o += tileIcon(t, 13, y, 15, String(i));
    o += text(36, y + 11.5, c, 13, { weight: 700 });
  });
  return o;
}

/* ================================================================== piece tiles (120x120) */

const tile = (body: string, bg = SKY) => svg(120, rect(0, 0, 120, 120, bg, 0) + body, 120);

function tileTwoLoops(): string {
  let o = rect(8, 8, 104, 104, SHADOW, 3);
  for (let i = 1; i < 4; i++) o += line(8 + i * 26, 8, 8 + i * 26, 112, 1.5) + line(8, 8 + i * 26, 112, 8 + i * 26, 1.5);
  o += kolam(DOOR, 8, 8, 26, { sw: 4, dot: 0, color: '#ffffff' });
  return tile(o, '#c9b08f');
}
function tileKumkum(): string {
  let o = rect(8, 18, 104, 92, '#8a5a2b', 3, 6);
  o += rect(16, 26, 88, 76, '#6b4a33', 3, 4);
  o += rect(22, 32, 36, 30, KUMKUM, 3, 3) + rect(62, 32, 36, 30, TURMERIC, 3, 3);
  o += rect(22, 66, 76, 30, '#5a3d2a', 3, 3);
  o += path('M60 72 Q60 66 64 66 Q68 66 68 72 L68 76', 'none', 3, '#c9a23b');
  o += circ(64, 80, 3, '#c9a23b', 1.5);
  o += circ(54, 78, 1.8, KUMKUM, 0) + circ(72, 84, 1.5, KUMKUM, 0) + circ(58, 88, 1.5, KUMKUM, 0) + circ(76, 74, 1.5, KUMKUM, 0) + circ(50, 86, 1.2, KUMKUM, 0);
  o += path('M8 30 Q10 24 16 24', 'none', 1.5);
  o += path('M86 18 Q92 12 100 14 Q104 18 98 22 Q92 24 86 18 Z', KUMKUM, 0);
  o += path('M8 14 L112 14', 'none', 0);
  return tile(o, '#efe3cf');
}
function tileSlipper(): string {
  const o = g(path('M0 -48 Q26 -48 26 -18 L22 30 Q22 48 0 48 Q-22 48 -22 30 L-26 -18 Q-26 -48 0 -48 Z', BLUE, 3)
    + path('M-24 6 Q-9 -16 0 -32 Q9 -16 24 6 L20 14 Q7 -6 0 -20 Q-7 -6 -20 14 Z', '#2f4f80', 3) + circ(0, -30, 4, '#2f4f80', 3)
    + line(-22, -4, -4, 14, 4) + line(-22, -4, -4, 14, 1.5, SILVER) + circ(-24, -6, 4, 'none', 3) + rect(-6, 10, 6, 7, SILVER, 1.5, 1), 'translate(60 62) rotate(-14)');
  return tile(o, '#cfc6bb');
}

function tileNotes(): string {
  let o = rect(8, 14, 104, 92, '#fbf3e2', 3, 4);
  for (let y = 30; y < 104; y += 14) o += line(14, y, 106, y, 1.5, '#d9c9ae');
  o += line(24, 14, 24, 106, 1.5, '#e2a0a0');
  o += text(62, 66, 'NILAS FEES', 15, { anchor: 'middle', weight: 700, fill: '#1f3a93', font: 'ui-rounded, system-ui, sans-serif' });
  return tile(o, '#e8dcc6');
}
function tileNotSelvam(): string {
  let o = rect(6, 16, 108, 90, '#fbf3e2', 3, 4) + line(60, 16, 60, 106, 3);
  o += text(12, 36, 'WED', 13, { weight: 700, fill: '#6b6274' });
  o += oneLineSmall(87, 44, 9, '#6b6274', 1.5, 1.2);
  o += text(12, 76, 'LAST', 13, { weight: 800, fill: '#55515f' }) + text(12, 92, 'ONE.', 13, { weight: 800, fill: '#55515f' });
  o += text(66, 86, 'TOP', 13, { weight: 800, fill: '#55515f' }) + text(66, 101, 'LEFT.', 13, { weight: 800, fill: '#55515f' });
  return tile(o, '#d9c3a5');
}

function tileCake(): string {
  let o = rect(0, 0, 120, 120, '#2a2430', 0);
  o += rect(-2, -2, 124, 40, '#12121a', 3);
  o += path('M10 32 L60 32', 'none', 1.5, '#3a3354') + path('M66 30 Q76 24 86 28', 'none', 1.5, '#6b6274') + rect(86, 25, 9, 6, '#6b6274', 1.5, 1) + line(95, 26, 99, 26, 1.5, '#6b6274') + line(95, 30, 99, 30, 1.5, '#6b6274');
  o += rect(0, 96, 120, 24, '#8a5a2b', 3);
  o += rect(8, 44, 104, 62, '#fbf6ef', 3, 3);
  o += line(40, 44, 40, 106, 3) + line(8, 66, 112, 66, 3);
  o += circ(78, 82, 27, GOLD, 3);
  o += text(78, 80, 'BAKED', 13, { anchor: 'middle', weight: 800 }) + text(78, 95, '9:12 PM', 13, { anchor: 'middle', weight: 800, extra: ' textLength="46" lengthAdjust="spacingAndGlyphs"' });
  return tile(o);
}

function tileWard7(): string {
  let o = rect(6, 26, 108, 68, '#cbbf9f', 3, 6);
  o += rect(14, 36, 92, 48, '#a9b59a', 3, 3);
  const segs = (x: number, y: number, lit: string) => {
    let o2 = '';
    const S: Record<string, number[]> = { a: [1.5, 0, 7, 2.5], b: [8.5, 1.5, 2.5, 9], c: [8.5, 13.5, 2.5, 9], d: [1.5, 22, 7, 2.5], e: [0, 13.5, 2.5, 9], f: [0, 1.5, 2.5, 9], g: [1.5, 11, 7, 2.5] };
    for (const k of 'abcdefg') { const [a2, b2, w, h] = S[k]; o2 += rect(x + a2, y + b2, w, h, lit.includes(k) ? INK : '#97a387', 0, 1); }
    return o2;
  };
  ['bc', 'acdg', 'acefg', 'abcfg', 'abcef', 'abcg'].forEach((lit, i) => { o += segs(19 + i * 14.5, 48, lit); });
  o += path('M46 36 L50 50 L44 62 L52 74 L48 84', 'none', 1.5, INK);
  return tile(o, '#e8dcc6');
}
function tileStub(): string {
  let o = path(poly([[8, 112], [8, 26], ...zig(8, 112, 26, 3, 8), [112, 112]]), STUB, 3);
  o += circ(90, 92, 15, 'none', 3, '#d2b48c');
  o += `<clipPath id="tile_attender_stub-c"><rect x="0" y="26" width="120" height="94"/></clipPath>`;
  o += `<g clip-path="url(#tile_attender_stub-c)">${lotusPrint(92, 26, 12, 1.5)}${penSmears(22, 28.5, 15, 9, 5)}</g>`;
  o += text(14, 60, 'WARD 7', 13, { font: MONO, weight: 700 }) + text(68, 60, '12:55', 13, { font: MONO, weight: 700 });
  o += text(14, 80, 'Relation:', 13, { fill: '#55515f' }) + text(14, 97, 'granddaughter', 13, { fill: PEN, extra: ' textLength="92" lengthAdjust="spacingAndGlyphs"' });
  return tile(o, '#d9c3a5');
}

function tileTracker(): string {
  let o = rect(6, 6, 108, 108, '#12121a', 3, 8) + rect(12, 12, 96, 96, '#e9eef0', 1.5, 4);
  o += circ(56, 54, 20, '#9cc7d6', 3);
  o += path('M18 100 L44 72', 'none', 3, '#c9c9cc') + path('M76 34 L100 16', 'none', 3, '#c9c9cc');
  for (let k = 0; k < 18; k++) { const a = (k / 18) * Math.PI * 2 + 2.3; o += circ(56 + Math.cos(a) * 28, 54 + Math.sin(a) * 28, 2.2, MAGENTA, 0); }
  for (let k = 0; k < 4; k++) o += circ(38 - k * 6, 78 + k * 6, 2.2, MAGENTA, 0);
  o += circ(96, 22, 6, MAGENTA, 1.5);
  o += text(102, 104, '34 km', 13, { anchor: 'end', weight: 800 });
  return tile(o, '#2c1824');
}
function tileDivyaHome(): string {
  let o = rect(0, 0, 120, 120, N_SKY, 0);
  o += circ(66, 40, 26, '#2f4a3a', 3, '#0d0b14') + circ(92, 54, 20, '#2f4a3a', 3, '#0d0b14');
  o += rect(78, 56, 8, 44, '#3b2a22', 3, 0, '#0d0b14');
  o += rect(0, 92, 120, 28, '#4a4566', 0) + line(0, 92, 120, 92, 1.5, '#0d0b14');
  o += ell(68, 104, 30, 6, '#5d5880', 0);
  for (let x = 6; x < 120; x += 22) o += line(x, 0, x, 120, 3, '#0d0b14');
  o += rect(6, 6, 108, 22, '#12121a', 0, 4) + text(60, 22, '23:30 &gt; 01:30', 13, { anchor: 'middle', font: MONO, weight: 700, fill: LIGHT });
  return tile(o);
}

/* ================================================================== story: tin_found, epilogue_step, cover */

function tinFound(): string {
  let o = rect(0, 0, 300, 200, '#cdbfa8', 0);
  for (let x = 0; x < 300; x += 24) o += line(x, 26, x, 160, 1.5, '#b5a68e');
  o += path('M0 0 L300 0 L300 24 L0 32 Z', STEEL, 3);
  for (let x = 10; x < 300; x += 14) o += line(x, 0, x, 30 - x / 40, 1.5, '#5d6772');
  o += path('M196 32 L262 30 L300 200 L176 200 Z', '#e8dcc6', 0);
  o += rect(0, 160, 300, 40, '#a89478', 0) + line(0, 160, 300, 160, 3);
  // blue milk crates
  const crate = (x: number, y: number) => rect(x, y, 70, 34, BLUE, 3, 3) + rect(x + 8, y + 8, 14, 10, '#2f4f80', 1.5, 2) + rect(x + 28, y + 8, 14, 10, '#2f4f80', 1.5, 2) + rect(x + 48, y + 8, 14, 10, '#2f4f80', 1.5, 2);
  o += crate(92, 158) + crate(166, 158) + crate(128, 124);
  // the chit tin, lid up, empty, padlock with the key in it, rice-flour prints on the lid
  o += path('M112 124 L112 94 L218 94 L218 124 Z', '#b9bec6', 3);
  o += path('M150 94 Q156 104 152 116', 'none', 1.5, '#7b8794');
  o += path('M118 94 L126 82 L222 82 L214 94 Z', '#2a2430', 3);
  o += path('M126 82 L116 30 Q115 26 119 26 L219 26 Q223 26 222 30 L222 82 Z', '#8e949c', 3);
  o += line(126, 82, 222, 82, 3) + path('M186 40 Q194 48 190 60', 'none', 1.5, '#6f747c');
  const print = (x: number, y: number, a: number) => g(ell(0, 0, 5, 7, FLOUR, 0) + path('M-2.5 -2 Q0 -4.5 2.5 -2 M-3 1.5 Q0 -1 3 1.5', 'none', 1.5, '#c2c6cc'), `translate(${x} ${y}) rotate(${a})`);
  o += print(140, 50, -12) + print(154, 44, -4) + print(168, 43, 4) + print(182, 46, 12) + print(134, 66, -40) + print(196, 64, 30);
  o += rect(159, 98, 12, 8, '#7b8794', 1.5, 1);
  o += path('M160 110 L160 104 Q165 96 170 104 L170 110', 'none', 3);
  o += rect(156, 108, 18, 16, '#c9a23b', 3, 3) + circ(165, 115, 2, INK, 0);
  o += line(165, 117, 165, 132, 3, '#c9a23b') + rect(160, 130, 10, 7, '#c9a23b', 1.5, 2);
  // a cycle wheel at the edge
  o += circ(292, 150, 40, 'none', 4) + circ(292, 150, 5, STEEL, 1.5);
  for (let k = 0; k < 8; k++) { const a = (k * Math.PI) / 4; o += line(292, 150, 292 + Math.cos(a) * 38, 150 + Math.sin(a) * 38, 1.5); }
  return o;
}

function selvam(x: number, y: number): string {
  // crouched, facing right, flour pouch in the left hand, pinch of flour in the right
  let o = '';
  o += path(`M${x - 6} ${y + 36} Q${x - 8} ${y + 54} ${x + 4} ${y + 58} L${x + 24} ${y + 58} L${x + 20} ${y + 46} L${x + 8} ${y + 44} Z`, '#3f4a6b', 3);
  o += path(`M${x - 14} ${y + 8} Q${x - 14} ${y - 4} ${x} ${y - 4} Q${x + 14} ${y - 2} ${x + 16} ${y + 12} L${x + 12} ${y + 44} L${x - 10} ${y + 44} Z`, '#7a2e3a', 3);
  o += path(`M${x + 12} ${y + 8} L${x + 30} ${y + 34}`, 'none', 4) + path(`M${x + 12} ${y + 8} L${x + 30} ${y + 34}`, 'none', 3, '#7a2e3a');
  o += circ(x + 31, y + 36, 4, '#673d28', 1.5);
  o += path(`M${x - 6} ${y + 12} L${x + 6} ${y + 30}`, 'none', 4) + path(`M${x - 6} ${y + 12} L${x + 6} ${y + 30}`, 'none', 3, '#7a2e3a');
  o += path(`M${x} ${y + 26} Q${x - 2} ${y + 40} ${x + 8} ${y + 40} Q${x + 16} ${y + 40} ${x + 14} ${y + 28} Z`, FLOUR, 3);
  o += circ(x + 2, y - 18, 14, '#673d28', 3);
  o += path(`M${x - 12} ${y - 22} Q${x - 10} ${y - 34} ${x + 2} ${y - 33} Q${x + 15} ${y - 32} ${x + 16} ${y - 20} Q${x + 8} ${y - 26} ${x - 2} ${y - 24} Q${x - 8} ${y - 22} ${x - 12} ${y - 22} Z`, '#1d1418', 3);
  o += eye(x + 10, y - 17) + path(`M${x + 6} ${y - 22} Q${x + 10} ${y - 24} ${x + 14} ${y - 22}`, 'none', 1.5);
  return o;
}

function epilogueStep(): string {
  let o = rect(0, 0, 300, 200, '#f6d9b4', 0);
  // house front: upstairs window with the old phone taped to its grille
  o += rect(0, 0, 300, 120, WALL, 3);
  o += rect(170, 12, 90, 64, '#3a3354', 3, 2);
  o += rect(171, 13, 88, 20, '#7a6a9a', 0);
  for (let x = 182; x < 260; x += 12) o += line(x, 12, x, 76, 3);
  o += line(170, 44, 260, 44, 3);
  o += rect(202, 27, 18, 30, '#12121a', 3, 3) + circ(211, 33, 2.5, '#55515f', 1.5) + rect(205, 38, 12, 14, '#2e3a5a', 0, 1);
  o += rect(198, 23, 26, 5, '#e8dcc6', 1.5, 1) + rect(198, 55, 26, 5, '#e8dcc6', 1.5, 1);
  o += rect(160, 76, 110, 6, SHADOW, 3);
  // door and the green gate post
  o += rect(30, 40, 56, 80, '#8e3b2a', 3) + rect(38, 48, 18, 30, '#6b2c20', 1.5) + rect(60, 48, 18, 30, '#6b2c20', 1.5);
  o += rect(96, 30, 8, 90, GREEN, 3);
  // the step from the front, the new one-line kolam on it
  o += path('M0 120 L300 120 L300 200 L0 200 Z', '#8f857b', 3);
  o += line(0, 140, 300, 140, 1.5, '#6f655c') + line(0, 166, 300, 166, 1.5, '#6f655c');
  o += `<g transform="translate(150 160) scale(1 0.5) translate(-150 -160)">${sikku(3, 4, 108, 132, 28, { sw: 4, dot: 2.6 })}</g>`;
  o += path('M200 150 Q197 155 194 158', 'none', 1.5, FLOUR);
  o += g(selvam(232, 112), 'translate(464 0) scale(-1 1)');
  return o;
}

function cover(): string {
  let o = rect(0, 0, 300, 200, N_SKY, 0);
  o += rect(0, 84, 300, 68, '#3f3458', 0) + rect(0, 100, 300, 52, '#6b3f5a', 0) + rect(0, 112, 300, 40, '#c9714f', 0);
  for (const [x, y] of [[20, 20], [52, 44], [34, 86], [262, 24], [284, 70], [246, 96], [12, 60], [292, 40]]) o += circ(x, y, 1.6, LIGHT, 0);
  // the two loops, huge, rising over the lane like a moon
  o += kolam(DOOR, 88, 10, 32, { sw: 4, dot: 2.2, color: TURMERIC }) + kolam(DOOR, 86, 8, 32, { sw: 4, dot: 2.2, color: LIGHT });
  // the lane in silhouette: houses, the temple tower, the neem, Paati's gate
  const sil = '#1d1930';
  o += path('M0 152 L0 120 L30 120 L30 110 L58 110 L58 124 L70 124 L74 92 L80 92 L82 80 L104 80 L106 92 L112 92 L116 124 L150 124 L150 114 L196 114 L196 126 L220 126 L220 152 Z', sil, 0);
  o += circ(244, 104, 22, sil, 0) + circ(266, 92, 24, sil, 0) + circ(288, 108, 20, sil, 0) + rect(262, 104, 8, 48, sil, 0) + rect(220, 118, 80, 34, sil, 0);
  o += rect(160, 126, 26, 26, '#2f4a3a', 1.5, 0, sil);
  for (let x = 166; x < 186; x += 6) o += line(x, 128, x, 150, 1.5, sil);
  o += rect(40, 128, 10, 10, GOLD, 0) + rect(124, 132, 10, 10, GOLD, 0) + rect(204, 132, 8, 8, GOLD, 0);
  // the lane, a streetlight, and a small figure walking away into the dark
  o += rect(0, 152, 300, 48, '#3a3354', 0) + line(0, 152, 300, 152, 3, sil);
  o += rect(26, 100, 4, 52, '#55515f', 0) + `<circle cx="28" cy="100" r="16" fill="${GOLD}" opacity="0.35"/>` + circ(28, 100, 5, GOLD, 1.5, sil);
  o += path('M222 158 Q226 150 232 150 Q238 150 240 160 L244 182 L218 182 Z', '#7a2e3a', 3, sil);
  o += path('M232 150 L244 170', 'none', 3, '#9a3c4a');
  o += circ(232, 143, 7, '#9a9095', 3, sil) + circ(236, 147, 3.5, '#9a9095', 1.5, sil);
  o += line(224, 182, 222, 190, 3, sil) + line(238, 182, 240, 190, 3, sil);
  o += ell(231, 192, 18, 3, '#2a2440', 0);
  return o;
}

/* ================================================================== exports */

export const art: Record<string, string> = {
  bus_stand: svg(220, busStand()),
  tank_lane: svg(220, tankLane()),
  car_interior: svg(220, carBody()),
  midnight_status: svg(220, midnightStatus()),
  doorstep: svg(200, doorstep()),
  car_reveal_pre: svg(300, carRevealPre()),
  car_reveal: svg(300, carReveal()),
  tile_two_loops: tileTwoLoops(),
  tile_kumkum: tileKumkum(),
  tile_gone_before_dawn: tileSlipper(),
  tile_paatis_notes: tileNotes(),
  tile_not_selvam: tileNotSelvam(),
  tile_line_pulled: tileCake(),
  tile_ward7: tileWard7(),
  tile_attender_stub: tileStub(),
  tile_swamimalai: tileTracker(),
  tile_divya_home: tileDivyaHome(),
  tin_found: svg(200, tinFound()),
  epilogue_step: svg(200, epilogueStep()),
  cover: svg(200, cover()),
};

/** Tap targets per board card, exactly as docs/riddles-v10.md section 10.2 (x, y, w, h in 300x220). */
export const boardDetails: Record<string, { id: string; x: number; y: number; w: number; h: number }[]> = {
  bus_stand: [
    { id: 'charging_board', x: 14, y: 60, w: 70, h: 56 },
    { id: 'ticket', x: 14, y: 150, w: 76, h: 56 },
    { id: 'fare_book', x: 236, y: 24, w: 50, h: 44 },
    { id: 'auto_sticker', x: 200, y: 90, w: 44, h: 44 },
    { id: 'auto_floor', x: 196, y: 156, w: 76, h: 46 },
    { id: 'auto_meter', x: 140, y: 60, w: 44, h: 40 },
  ],
  tank_lane: [
    { id: 'wall_kolam', x: 14, y: 30, w: 70, h: 50 },
    { id: 'banner', x: 96, y: 20, w: 190, h: 40 },
    { id: 'flour_pouch', x: 108, y: 96, w: 56, h: 56 },
    { id: 'neem_car', x: 196, y: 96, w: 90, h: 60 },
    { id: 'mandapam', x: 14, y: 150, w: 80, h: 60 },
    { id: 'gate_chappals', x: 108, y: 168, w: 56, h: 42 },
  ],
  car_interior: [
    { id: 'passenger_seat', x: 4, y: 70, w: 44, h: 56 },
    { id: 'footwell', x: 50, y: 170, w: 44, h: 44 },
    { id: 'gear_knob', x: 108, y: 140, w: 40, h: 40 },
    { id: 'trip_meter', x: 132, y: 20, w: 40, h: 40 },
    { id: 'steering_wheel', x: 172, y: 80, w: 52, h: 64 },
    { id: 'sticker', x: 206, y: 16, w: 40, h: 40 },
    { id: 'slip', x: 258, y: 16, w: 40, h: 40 },
    { id: 'mirror', x: 60, y: 4, w: 44, h: 40 },
    { id: 'cup_holder', x: 168, y: 170, w: 40, h: 40 },
  ],
  midnight_status: [
    { id: 'status_banner', x: 30, y: 20, w: 240, h: 40 },
    { id: 'status_gate', x: 24, y: 74, w: 64, h: 80 },
    { id: 'status_car', x: 190, y: 100, w: 84, h: 56 },
  ],
};
