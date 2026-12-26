/**
 * TWO LOOPS art, file a: riddles `kolam`, `sweets`, `slippers`; story `sikku_demo`, `kumkum_box`, `lane_chat`.
 * Flat screenprint style (docs/art-direction.md). Data matches tools/puzzle-checks/two-loops-v10.ts.
 */

type P = [number, number];

const INK = '#241820';
const CHALK = '#e9efe8';
const SLATE = '#2f3b36';
const PAPER = '#fbf6ef';
const WALL = '#f0e2cc';
const SHADOW = '#d9c3a5';
const TURMERIC = '#e3a23b';
const GREEN = '#5e9c6b';
const BLUE = '#4a6fa5';
const GOLD = '#f4c24f';
const SANS = 'system-ui, sans-serif';
const MONO = 'ui-monospace, Menlo, monospace';

const n = (v: number) => String(Math.round(v * 10) / 10);
const pt = (p: P) => `${n(p[0])} ${n(p[1])}`;
const wrap = (h: number, bg: string, body: string) =>
  `<svg viewBox="0 0 300 ${h}" xmlns="http://www.w3.org/2000/svg"><rect width="300" height="${h}" fill="${bg}"/>${body}</svg>`;
const text = (x: number, y: number, s: string, o: { size?: number; fill?: string; weight?: number | string; anchor?: string; font?: string; extra?: string } = {}) =>
  `<text x="${n(x)}" y="${n(y)}" font-family="${o.font ?? SANS}" font-size="${o.size ?? 13}" font-weight="${o.weight ?? 400}" fill="${o.fill ?? INK}"${o.anchor ? ` text-anchor="${o.anchor}"` : ''}${o.extra ?? ''}>${s}</text>`;

/** Catmull-Rom spline through points, as cubic path data. */
export function smooth(pts: P[], closed = true): string {
  const m = pts.length;
  const get = (i: number): P => (closed ? pts[(i + m) % m] : pts[Math.max(0, Math.min(m - 1, i))]);
  let d = `M${pt(pts[0])}`;
  const last = closed ? m : m - 1;
  for (let i = 0; i < last; i++) {
    const p0 = get(i - 1), p1 = get(i), p2 = get(i + 1), p3 = get(i + 2);
    const c1: P = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6];
    const c2: P = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
    d += `C${pt(c1)} ${pt(c2)} ${pt(p2)}`;
  }
  return d + (closed ? 'Z' : '');
}

/* ------------------------------------------------------------------ sikku kolam geometry */
/**
 * Draws an R x C sikku kolam (model as in two-loops-v10.ts): round every dot four arcs (0 NE, 1 SE, 2 SW, 3 NW);
 * each joint between neighbouring dots is X (cross, straight on) or | (bounce: both strands turn back round their
 * own dot, with a 4-unit gap). Outer dots wrap with a cap. `flat` joints are crossings drawn very flat.
 */
export function sikku(o: { R: number; C: number; x0: number; y0: number; pitch: number; H: string; V: string; flat?: string[]; steep?: string[]; s?: number; sFlat?: number; sSteep?: number; gap?: number; cap?: number }): string {
  const { R, C, x0, y0, pitch } = o;
  const H = o.H.split('/'), V = o.V.split('/');
  const h = pitch / 2, s = o.s ?? 0.62, sF = o.sFlat ?? 0.3, g = o.gap ?? 3.5, cap = o.cap ?? pitch * 0.41;
  const flat = new Set(o.flat ?? []), steep = new Set(o.steep ?? []), sS = o.sSteep ?? 1.7;
  const norm = (d: P): P => { const l = Math.hypot(d[0], d[1]); return [d[0] / l, d[1] / l]; };
  type Port = { p: P; d: P };
  // side: N E S W; toward: the other end's side of the same arc (decides the sign along the side)
  const port = (r: number, c: number, side: string, toward: string): Port => {
    const x = x0 + c * pitch, y = y0 + r * pitch;
    const sx = toward === 'E' ? 1 : -1; // used for N/S sides
    const sy = toward === 'S' ? 1 : -1; // used for E/W sides
    if (side === 'N' || side === 'S') {
      const up = side === 'N';
      const edge = up ? r === 0 : r === R - 1;
      const kind = edge ? 'cap' : up ? V[r - 1][c] : V[r][c];
      const tag = up ? `V${r - 1}${c}` : `V${r}${c}`;
      const k = flat.has(tag) ? sF : steep.has(tag) ? sS : s;
      const dy = up ? 1 : -1; // inward (toward the dot row)
      if (kind === 'cap') return { p: [x, y + (up ? -cap : cap)], d: [sx, 0] };
      if (kind === '|') return { p: [x, y + (up ? -h + g : h - g)], d: [sx, 0] };
      return { p: [x, y + (up ? -h : h)], d: norm([sx, dy * k]) };
    }
    const right = side === 'E';
    const edge = right ? c === C - 1 : c === 0;
    const kind = edge ? 'cap' : right ? H[r][c] : H[r][c - 1];
    const dx = right ? -1 : 1;
    if (kind === 'cap') return { p: [x + (right ? cap : -cap), y], d: [0, sy] };
    if (kind === '|') return { p: [x + (right ? h - g : -h + g), y], d: [0, sy] };
    return { p: [x + (right ? h : -h), y], d: norm([dx * s, sy]) };
  };
  const arcs: [string, string][] = [['N', 'E'], ['E', 'S'], ['S', 'W'], ['W', 'N']];
  let d = '';
  for (let r = 0; r < R; r++) for (let c = 0; c < C; c++) for (const [a, b] of arcs) {
    const A = port(r, c, a, b), B = port(r, c, b, a);
    const L = Math.hypot(B.p[0] - A.p[0], B.p[1] - A.p[1]) * 0.42;
    d += `M${pt(A.p)}C${pt([A.p[0] + A.d[0] * L, A.p[1] + A.d[1] * L])} ${pt([B.p[0] + B.d[0] * L, B.p[1] + B.d[1] * L])} ${pt(B.p)}`;
  }
  return d;
}

const star = (cx: number, cy: number, r: number) => {
  const p: P[] = [];
  for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + (i * Math.PI) / 5; const rr = i % 2 ? r * 0.45 : r; p.push([cx + rr * Math.cos(a), cy + rr * Math.sin(a)]); }
  return `M${p.map(pt).join('L')}Z`;
};

/* ------------------------------------------------------------------ 1. kolam_scene (300x520) */
/** V00 (below the star) is drawn as a shallow touching pair that looks like the bounces above it; V01-V03 are clear X's */
const KOLAM = { R: 3, C: 4, H: '||X/XX|/XXX', V: 'XXXX/XXXX', flat: ['V00'], steep: ['V01', 'V02', 'V03'] };
const KX = [84, 128, 172, 216], KY = [116, 160, 204];
const KCAP = 17;

/** today's doorstep (tile model, unchanged since v5): strand ends per slab; NESW = crossing */
const DOOR = [['ES', 'EW', 'SW', ''], ['NS', 'ES', 'NESW', 'SW'], ['NE', 'NESW', 'NW', 'NS'], ['', 'NE', 'EW', 'NW']];

/** the doorstep tile kolam on a slab grid at (x0, y0), slab size sz */
export function doorKolam(x0: number, y0: number, sz: number, stroke: string, sw = 3): string {
  let d = '';
  const hs = sz / 2;
  DOOR.forEach((row, r) => row.forEach((t, c) => {
    const x = x0 + c * sz, y = y0 + r * sz;
    const mid: Record<string, P> = { N: [x + hs, y], E: [x + sz, y + hs], S: [x + hs, y + sz], W: [x, y + hs] };
    if (t === 'NESW') { d += `M${pt(mid.N)}L${pt(mid.S)}M${pt(mid.W)}L${pt(mid.E)}`; return; }
    if (t === 'EW' || t === 'NS') { d += `M${pt(mid[t[0]])}L${pt(mid[t[1]])}`; return; }
    if (t.length === 2) {
      const a = mid[t[0]], b = mid[t[1]];
      const corner: P = [t.includes('E') ? x + sz : x, t.includes('S') ? y + sz : y];
      // quarter circle centred on the corner the two edges share
      const sweep = (a[0] - corner[0]) * (b[1] - corner[1]) - (a[1] - corner[1]) * (b[0] - corner[0]) > 0 ? 1 : 0;
      d += `M${pt(a)}A${n(hs)} ${n(hs)} 0 0 ${sweep} ${pt(b)}`;
    }
  }));
  return `<path d="${d}" fill="none" stroke="${stroke}" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round"/>`;
}

function kolamScene(): string {
  const H = 530;
  let b = '';
  // backdrop: wall above, step below
  b += `<rect x="0" y="0" width="300" height="330" fill="${WALL}"/>`;
  b += `<rect x="0" y="330" width="300" height="200" fill="#c9b08f"/>`;
  // Paati's green gate
  b += `<g stroke="${INK}" stroke-width="3" fill="${GREEN}">`;
  for (let x = 4; x <= 280; x += 23) b += `<rect x="${x}" y="6" width="12" height="318" rx="3"/>`;
  b += `<rect x="0" y="6" width="300" height="12" rx="3"/><rect x="0" y="304" width="300" height="14" rx="3"/>`;
  b += `</g>`;
  // gate latch (herring)
  b += `<rect x="252" y="296" width="34" height="14" rx="3" fill="#b9bcc2" stroke="${INK}" stroke-width="3"/><circle cx="279" cy="303" r="3" fill="${INK}"/>`;
  // slate hung on the bars
  b += `<path d="M60 4 L40 16 M240 4 L260 16" stroke="${INK}" stroke-width="3" stroke-linecap="round"/>`;
  b += `<rect x="10" y="16" width="280" height="276" rx="8" fill="${SLATE}" stroke="${INK}" stroke-width="4"/>`;
  b += `<rect x="16" y="22" width="268" height="264" rx="5" fill="none" stroke="#3e4c46" stroke-width="1.5"/>`;
  // header in chalk
  b += text(26, 42, 'Kannu - from my star,', { size: 15, fill: CHALK, weight: 600, extra: ' font-style="italic"' });
  b += text(26, 61, 'round my line, home again.', { size: 15, fill: CHALK, weight: 600, extra: ' font-style="italic"' });
  b += text(272, 280, '- P', { size: 14, fill: CHALK, weight: 600, anchor: 'end', extra: ' font-style="italic"' });
  // the kolam
  const kd = sikku({ ...KOLAM, x0: KX[0], y0: KY[0], pitch: 44, cap: KCAP });
  b += `<path d="${kd}" fill="none" stroke="${CHALK}" stroke-width="3" stroke-linecap="round"/>`;
  for (const x of KX) for (const y of KY) b += `<circle cx="${x}" cy="${y}" r="3" fill="${CHALK}"/>`;
  // letters round the edge (caps numbered as in the proof)
  const off = 37;
  const top = ['E', 'O', 'I', 'S'], bot = ['T', 'D', 'F', 'A'], right = ['U', 'R', ''], left = ['', 'G', 'P'];
  top.forEach((c, i) => { b += text(KX[i], KY[0] - off + 6, c, { size: 17, fill: CHALK, anchor: 'middle', weight: 800 }); });
  bot.forEach((c, i) => { b += text(KX[i], KY[2] + off + 6, c, { size: 17, fill: CHALK, anchor: 'middle', weight: 800 }); });
  right.forEach((c, i) => { if (c) b += text(KX[3] + off, KY[i] + 6, c, { size: 17, fill: CHALK, anchor: 'middle', weight: 800 }); });
  left.forEach((c, i) => { if (c) b += text(KX[0] - off, KY[i] + 6, c, { size: 17, fill: CHALK, anchor: 'middle', weight: 800 }); });
  // Paati's star on the left wrap of the top-left dot, and the arrowhead on the wrap pointing down
  const sx = KX[0] - 28, sy = KY[0];
  b += `<path d="${star(sx, sy, 7)}" fill="${CHALK}" stroke="${CHALK}" stroke-width="1.5" stroke-linejoin="round"/>`;
  const ax = KX[0] - KCAP, ay = KY[0] + 4;
  b += `<path d="M${ax - 5} ${ay - 4} L${ax} ${ay + 3} L${ax + 5} ${ay - 4}" fill="none" stroke="${CHALK}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>`;
  // chalk-dust leader from the star's corner down to the magnifier
  b += `<path d="M${sx - 4} ${sy + 12} L26 150 L24 268" fill="none" stroke="${CHALK}" stroke-width="1.5" stroke-dasharray="1.5 4" stroke-linecap="round" opacity="0.7"/>`;
  // magnifier: string from the slate's bottom-left corner, handle, brass rim, lens at 2x
  const lx = 54, ly = 314, lr = 44, zx = 77, zy = 130, z = 1.6; // lens shows (zx, zy) at 2x
  b += `<path d="M14 288 Q6 300 ${lx - 28} ${ly - 33}" fill="none" stroke="${INK}" stroke-width="1.5"/>`;
  b += `<rect x="-7" y="0" width="14" height="40" rx="6" transform="translate(${lx - 29} ${ly + 29}) rotate(42)" fill="#9b6a3c" stroke="${INK}" stroke-width="3"/>`;
  b += `<rect x="-8" y="-4" width="16" height="10" rx="3" transform="translate(${lx - 29} ${ly + 29}) rotate(42)" fill="#c8962e" stroke="${INK}" stroke-width="3"/>`;
  b += `<defs><clipPath id="kolam-lens"><circle cx="${lx}" cy="${ly}" r="${lr}"/></clipPath></defs>`;
  b += `<circle cx="${lx}" cy="${ly}" r="${lr}" fill="${SLATE}"/>`;
  const kz = sikku({ ...KOLAM, x0: lx + (KX[0] - zx) * z, y0: ly + (KY[0] - zy) * z, pitch: 44 * z, cap: KCAP * z });
  b += `<g clip-path="url(#kolam-lens)">`;
  b += `<path d="${kz}" fill="none" stroke="${CHALK}" stroke-width="3" stroke-linecap="round"/>`;
  for (const x of KX) for (const y of KY) b += `<circle cx="${n(lx + (x - zx) * z)}" cy="${n(ly + (y - zy) * z)}" r="4.5" fill="${CHALK}"/>`;
  b += `<path d="${star(lx + (sx - zx) * z, ly + (sy - zy) * z, 12)}" fill="${CHALK}"/>`;
  const azx = lx + (ax - zx) * z, azy = ly + (ay - zy) * z;
  b += `<path d="M${n(azx - 8)} ${n(azy - 6)} L${n(azx)} ${n(azy + 5)} L${n(azx + 8)} ${n(azy - 6)}" fill="none" stroke="${CHALK}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>`;
  b += `</g>`;
  b += `<circle cx="${lx}" cy="${ly}" r="${lr}" fill="none" stroke="#c8962e" stroke-width="4"/>`;
  b += `<circle cx="${lx}" cy="${ly}" r="${lr + 2.5}" fill="none" stroke="${INK}" stroke-width="1.5"/>`;
  b += `<circle cx="${lx}" cy="${ly}" r="${lr - 2.5}" fill="none" stroke="${INK}" stroke-width="1.5"/>`;
  // doorstep from above: 4x4 slabs, door side at the bottom, brass threshold
  const dx = 70, dy = 360, sz = 40;
  b += `<rect x="${dx}" y="${dy}" width="${sz * 4}" height="${sz * 4}" fill="${SHADOW}"/>`;
  b += `<rect x="${dx - 4}" y="${dy + sz * 4}" width="${sz * 4 + 8}" height="9" fill="#c8962e" stroke="${INK}" stroke-width="3"/>`;
  b += `<g stroke="${INK}" stroke-width="3" fill="none">`;
  for (let i = 0; i <= 4; i++) b += `<path d="M${dx + i * sz} ${dy} V${dy + sz * 4} M${dx} ${dy + i * sz} H${dx + sz * 4}"/>`;
  b += `</g>`;
  b += doorKolam(dx, dy, sz, '#ffffff', 4);
  // marigold petals (herring)
  b += `<path d="M88 452 q6 -6 10 2 q-4 6 -10 -2z M196 372 q7 -4 9 4 q-6 5 -9 -4z" fill="${TURMERIC}" stroke="${INK}" stroke-width="1.5"/>`;
  // Selvam's cycle wheel and a milk crate at the right edge (herrings)
  b += `<rect x="238" y="346" width="70" height="44" rx="4" fill="${BLUE}" stroke="${INK}" stroke-width="3"/>`;
  b += `<g stroke="${INK}" stroke-width="1.5">`;
  for (let x = 250; x < 300; x += 12) b += `<path d="M${x} 352 V384"/>`;
  b += `<path d="M238 368 H300"/></g>`;
  b += `<circle cx="296" cy="452" r="44" fill="none" stroke="${INK}" stroke-width="4"/>`;
  b += `<circle cx="296" cy="452" r="38" fill="none" stroke="#7b8794" stroke-width="3"/>`;
  b += `<g stroke="${INK}" stroke-width="1.5">`;
  for (let a = 0; a < 360; a += 30) { const r = (a * Math.PI) / 180; b += `<path d="M296 452 L${n(296 + 38 * Math.cos(r))} ${n(452 + 38 * Math.sin(r))}"/>`; }
  b += `</g><circle cx="296" cy="452" r="5" fill="${INK}"/>`;
  return wrap(H, WALL, b);
}

/* ------------------------------------------------------------------ 2. sweets_scene (300x460) */
type Kind = 'single' | 'pyr2' | 'ridge' | 'eaten3' | 'eaten2';
const FRONT: Record<Kind, { rows: number[]; crumbs: boolean }> = {
  single: { rows: [1], crumbs: false },
  pyr2: { rows: [2, 1], crumbs: false },
  ridge: { rows: [3, 2], crumbs: false },
  eaten3: { rows: [3, 2], crumbs: true },
  eaten2: { rows: [2], crumbs: true },
};
const PLATES: Kind[][] = [
  ['pyr2', 'single', 'pyr2'], ['eaten3', 'ridge'], ['eaten3'],
  ['single', 'ridge', 'single', 'single'], ['ridge', 'eaten3'], ['eaten2', 'ridge', 'single'],
];
const LADDU = '#e9c46a';
const laddu = (x: number, y: number, r = 7) =>
  `<circle cx="${n(x)}" cy="${n(y)}" r="${r}" fill="${LADDU}" stroke="${INK}" stroke-width="1.5"/>` +
  `<circle cx="${n(x - r * 0.35)}" cy="${n(y - r * 0.25)}" r="${n(r * 0.13)}" fill="${INK}"/><circle cx="${n(x + r * 0.3)}" cy="${n(y - r * 0.05)}" r="${n(r * 0.13)}" fill="${INK}"/><circle cx="${n(x - r * 0.05)}" cy="${n(y + r * 0.38)}" r="${n(r * 0.13)}" fill="${INK}"/>`;
const stackW = (k: Kind) => 14 * Math.max(...FRONT[k].rows);
/** a stack drawn strictly front-on: rows bottom to top, each 12 above the last, sitting in the hollows */
function stack(k: Kind, cx: number, base: number, bg: string): string {
  const { rows, crumbs } = FRONT[k];
  let o = '';
  rows.forEach((cnt, i) => { for (let j = 0; j < cnt; j++) o += laddu(cx + (j - (cnt - 1) / 2) * 14, base - i * 12); });
  if (crumbs) {
    const topY = base - (rows.length - 1) * 12;
    const tc = rows[rows.length - 1];
    // a bite-shaped dent in the right-hand top laddu
    const bx = cx + ((tc - 1) / 2) * 14 + 3.5, by = topY - 5.5;
    o += `<circle cx="${n(bx)}" cy="${n(by)}" r="3.2" fill="${bg}"/><path d="M${n(bx - 3)} ${n(by + 1.2)} A3.2 3.2 0 0 0 ${n(bx + 2.6)} ${n(by + 1.9)}" fill="none" stroke="${INK}" stroke-width="1.5"/>`;
    // five crumbs heaped where the eaten top laddu sat
    const hy = topY - 9;
    for (const [dx, dy] of [[-5, 2], [0, 2.5], [5, 2], [-2.5, -2], [2.5, -2]] as P[]) o += `<circle cx="${n(cx + dx)}" cy="${n(hy + dy)}" r="2.5" fill="#8a5a2b" stroke="${INK}" stroke-width="1.5"/>`;
  }
  return o;
}
const plate = (cx: number, cy: number, rx: number, ry: number) =>
  `<ellipse cx="${n(cx)}" cy="${n(cy)}" rx="${rx}" ry="${ry}" fill="#aeb4bd" stroke="${INK}" stroke-width="3"/><ellipse cx="${n(cx)}" cy="${n(cy - 1)}" rx="${n(rx - 8)}" ry="${n(Math.max(1, ry - 5))}" fill="#cfd4da"/>`;

function topView(kind: 'pyr2' | 'ridge', cx: number, cy: number): string {
  // circles r 5.5, pitch 11: base layer, then the upper layer in the hollows
  const r = 5.5, pch = 11;
  const [w, d] = kind === 'pyr2' ? [2, 2] : [3, 2];
  let o = '';
  for (let i = 0; i < w; i++) for (let j = 0; j < d; j++) o += laddu(cx + (i - (w - 1) / 2) * pch, cy + (j - (d - 1) / 2) * pch, r);
  for (let i = 0; i < w - 1; i++) for (let j = 0; j < d - 1; j++) o += laddu(cx + (i - (w - 2) / 2) * pch, cy + (j - (d - 2) / 2) * pch, r + 0.5);
  return o;
}

function sweetsScene(): string {
  const H = 460;
  const CARD = PAPER;
  let b = '';
  // fridge door
  b += `<rect x="292" y="0" width="8" height="${H}" fill="${SHADOW}"/><path d="M292 0 V${H}" stroke="${INK}" stroke-width="3"/>`;
  // herrings along the top of the door
  b += `<rect x="6" y="6" width="58" height="40" rx="4" fill="#ffffff" stroke="${INK}" stroke-width="3"/>` + text(12, 22, 'MILK', { size: 13, font: MONO, weight: 700 });
  for (let i = 0; i < 4; i++) b += `<rect x="${12 + i * 12}" y="28" width="9" height="9" fill="none" stroke="${INK}" stroke-width="1.5"/>` + (i < 3 ? `<path d="M${13.5 + i * 12} 32 l3 3 l5 -6" fill="none" stroke="${INK}" stroke-width="1.5"/>` : '');
  b += `<rect x="70" y="4" width="136" height="42" rx="3" fill="#ffffff" stroke="${INK}" stroke-width="3"/><rect x="70" y="4" width="136" height="13" rx="3" fill="#c2407a" stroke="${INK}" stroke-width="3"/>`;
  b += text(77, 37, 'THU - KANNU 7 AM', { size: 13, weight: 600 });
  b += `<path d="M216 8 L210 20 H222 Z M211 20 H221 V40 H211 Z" fill="${TURMERIC}" stroke="${INK}" stroke-width="1.5" stroke-linejoin="round"/><path d="M213 26 H219 M213 32 H219" stroke="${INK}" stroke-width="1.5"/>`;
  b += `<rect x="228" y="2" width="60" height="46" rx="3" fill="#dfe8ec" stroke="${INK}" stroke-width="1.5"/><rect x="233" y="8" width="50" height="36" fill="#ffffff" stroke="${INK}" stroke-width="1.5"/>`;
  b += `<path d="M235 16 H270 M235 23 H276 M235 30 H262 M235 37 H272" stroke="#9a9095" stroke-width="1.5"/><circle cx="256" cy="6" r="6" fill="${TURMERIC}" stroke="${INK}" stroke-width="1.5"/>`;
  // Paati's card: squared paper
  const cx0 = 10, cy0 = 52, cw = 280, ch = 402;
  b += `<rect x="${cx0}" y="${cy0}" width="${cw}" height="${ch}" rx="6" fill="${CARD}" stroke="${INK}" stroke-width="3"/>`;
  b += `<g stroke="#e7dccb" stroke-width="1.5">`;
  for (let x = cx0 + 14; x < cx0 + cw; x += 14) b += `<path d="M${x} ${cy0 + 2} V${cy0 + ch - 2}"/>`;
  for (let y = cy0 + 14; y < cy0 + ch; y += 14) b += `<path d="M${cx0 + 2} ${y} H${cx0 + cw - 2}"/>`;
  b += `</g>`;
  b += `<circle cx="272" cy="62" r="14" fill="${TURMERIC}" stroke="${INK}" stroke-width="3"/><circle cx="268" cy="58" r="4" fill="#f3c46b"/>`;
  const hand = { size: 14, weight: 600, fill: '#2b3a67', extra: ' font-style="italic"' };
  b += text(20, 76, 'Kannu. Solve before you eat.', hand);
  b += text(20, 93, "Then you'll know where the good", hand);
  b += text(20, 110, 'sweets are.', hand);
  // worked examples: front-on stack, its view from above, its letter
  const ex = (kind: 'pyr2' | 'ridge', sx: number, lx: number, tx: number, letter: string) => {
    let o = plate(sx, 164, stackW(kind) / 2 + 10, 7);
    o += stack(kind, sx, 158, CARD);
    o += `<path d="M${sx + stackW(kind) / 2 + 2} ${kind === 'pyr2' ? 140 : 138} L${lx - 23} ${138}" stroke="${INK}" stroke-width="1.5" stroke-dasharray="3 3"/>`;
    o += `<circle cx="${lx}" cy="138" r="24" fill="#efe6d6" stroke="${INK}" stroke-width="3"/>` + topView(kind, lx, 138);
    o += text(lx, 178, 'from above', { size: 13, anchor: 'middle', fill: '#2b3a67', extra: ' font-style="italic"' });
    o += text(tx, 145, `= ${letter}`, { size: 17, weight: 800, fill: '#2b3a67' });
    return o;
  };
  // a tiny third example after "sweets are.": a lone laddu is one laddu (from above, one circle) = A
  b += plate(136, 119, 13, 3.5) + laddu(136, 113, 6);
  b += `<path d="M145 112 L162 110" stroke="${INK}" stroke-width="1.5" stroke-dasharray="3 3"/>`;
  b += `<circle cx="173" cy="109" r="10" fill="#efe6d6" stroke="${INK}" stroke-width="3"/>` + laddu(173, 109, 5);
  b += text(189, 115, '= A', { size: 15, weight: 800, fill: '#2b3a67' });
  b += ex('pyr2', 40, 92, 121, 'E');
  b += ex('ridge', 172, 224, 253, 'H');
  b += `<path d="M20 188 H280" stroke="#2b3a67" stroke-width="1.5" stroke-dasharray="6 4"/>`;
  // six plates
  PLATES.forEach((p, i) => {
    const col = i < 3 ? 0 : 1, row = i % 3;
    const top = 192 + row * 87, cx = col ? 222 : 78;
    b += plate(cx, top + 66, 63, 15);
    const w = p.reduce((s2, k) => s2 + stackW(k), 0) + 12 * (p.length - 1);
    let x = cx - w / 2;
    for (const k of p) { b += stack(k, x + stackW(k) / 2, top + 60, FRONT[k].rows.length > 1 ? CARD : '#cfd4da'); x += stackW(k) + 12; }
    b += text(cx - 60, top + 16, String(i + 1), { size: 16, weight: 800, fill: '#2b3a67' });
  });
  return wrap(H, '#ece6da', b);
}

/* ------------------------------------------------------------------ 3. slippers_scene (300x640) */
type Post = { day: string; bends: string[]; onTop: string[]; comment: string; handle: string; likes: string; dots: P[] };
const POSTS: Post[] = [
  { day: 'SUN', bends: ['jasmine', 'slippers', 'cat'], onTop: ['milk', 'paper'], comment: 'BEAUTIFUL', handle: 'meena.dots', likes: '1.2k', dots: [[54, 50], [70, 50], [86, 50], [54, 66], [70, 66], [86, 66]] },
  { day: 'MON', bends: ['jasmine', 'slippers'], onTop: ['milk'], comment: 'CHARMING', handle: 'rekha_s', likes: '', dots: [[58, 46], [78, 46], [68, 56], [58, 66], [78, 66]] },
  { day: 'TUE', bends: ['jasmine', 'slippers', 'cat', 'dog'], onTop: ['milk'], comment: 'SUPERB', handle: 'praveen_m', likes: '968', dots: [[56, 48], [72, 48], [88, 48], [64, 58], [80, 58], [56, 68], [72, 68]] },
  { day: 'WED', bends: ['jasmine', 'slippers', 'dog'], onTop: ['milk', 'paper'], comment: 'CLASSY', handle: 'anitha_r', likes: '1.5k', dots: [[60, 50], [76, 50], [60, 66], [76, 66]] },
  { day: 'THU', bends: ['jasmine', 'cat'], onTop: ['milk', 'paper'], comment: 'ODD??', handle: 'harini.v', likes: '4.1k', dots: [[58, 54], [74, 54], [58, 68], [74, 68]] },
];
const STONE = '#8e8072';
const FLOUR = '#fdfbf7';

/** the flour line of one morning: clockwise round the step, bending round what sat on it when it was drawn */
function photoLine(bends: string[]): string {
  const has = (k: string) => bends.includes(k);
  const pts: P[] = [[36, 84]];
  pts.push(...(has('jasmine') ? ([[34, 66], [27, 70], [16, 70], [7, 64], [3, 52], [7, 40], [16, 34], [27, 34], [34, 38]] as P[]) : ([[36, 52]] as P[])));
  pts.push(has('dog') ? [37, 34] : [38, 36]);
  // the dog's bend: a dog lying side-on facing left (paws, snout, pointed ear, back, tail up), then a straight run to the cat
  if (has('dog')) pts.push([36, 29], [29, 27], [19, 26], [12, 25], [10, 21], [14, 18], [23, 16], [26, 6], [32, 13], [36, 16], [45, 18], [53, 18], [57, 16], [59, 10], [61, 5], [65, 7], [63, 15], [62, 24], [63, 32], [66, 33.5]);
  else pts.push([54, 32]);
  pts.push([78, 33]);
  if (has('cat')) pts.push([86, 32], [83, 24], [84, 15], [86, 4], [92, 9], [96, 2], [101, 9], [110, 9], [117, 13], [120, 21], [118, 29], [114, 34]);
  else pts.push([100, 32]);
  pts.push(...(has('cat') ? ([[113, 42], [108, 52]] as P[]) : ([[104, 34], [107, 42], [107, 52]] as P[])));
  if (has('slippers')) pts.push([106, 61], [117, 60], [126, 64], [127, 79], [125, 93], [115, 97], [100, 97], [90, 95], [86, 88]);
  else pts.push([111, 70], [113, 84], [100, 85]);
  pts.push([66, 83], [48, 85]);
  return `<path d="${smooth(pts)}" fill="none" stroke="${FLOUR}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>` + borderDots(pts);
}
/** a row of small flour dots just inside the line (her kolam border); skipped where a bend is too tight for them */
function borderDots(pts: P[]): string {
  const m = pts.length, smp: P[] = [];
  for (let i = 0; i < m; i++) {
    const p0 = pts[(i - 1 + m) % m], p1 = pts[i], p2 = pts[(i + 1) % m], p3 = pts[(i + 2) % m];
    const c1: P = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6], c2: P = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
    for (let k = 0; k < 24; k++) {
      const t = k / 24, u = 1 - t;
      smp.push([u * u * u * p1[0] + 3 * u * u * t * c1[0] + 3 * u * t * t * c2[0] + t * t * t * p2[0], u * u * u * p1[1] + 3 * u * u * t * c1[1] + 3 * u * t * t * c2[1] + t * t * t * p2[1]]);
    }
  }
  const OFF = 4, STEP = 5;
  let o = '', run = STEP / 2;
  for (let i = 0; i < smp.length; i++) {
    const a = smp[i], b = smp[(i + 1) % smp.length];
    const len = Math.hypot(b[0] - a[0], b[1] - a[1]);
    run += len;
    if (run < STEP || len === 0) continue;
    run = 0;
    const q: P = [a[0] - ((b[1] - a[1]) / len) * OFF, a[1] + ((b[0] - a[0]) / len) * OFF];
    if (smp.some((c) => Math.hypot(c[0] - q[0], c[1] - q[1]) < OFF - 0.6)) continue;
    o += `<circle cx="${n(q[0])}" cy="${n(q[1])}" r="0.9" fill="${FLOUR}"/>`;
  }
  return `<g opacity="0.85">${o}</g>`;
}
const jasmine = () => {
  let o = `<circle cx="18" cy="52" r="10" fill="#c0703f" stroke="${INK}" stroke-width="1.5"/><circle cx="18" cy="52" r="7" fill="#5a3b2a"/>`;
  for (const [x, y, rx, ry, a] of [[18, 43, 4, 6, 0], [18, 61, 4, 6, 0], [11, 50, 5, 3.5, 30], [25, 50, 5, 3.5, -30], [13, 57, 4.5, 3, -35], [23, 57, 4.5, 3, 35], [18, 52, 3.5, 3.5, 0]] as number[][])
    o += `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" transform="rotate(${a} ${x} ${y})" fill="${GREEN}" stroke="${INK}" stroke-width="1.5"/>`;
  for (const [x, y] of [[16, 45], [21, 56], [13, 53]] as P[]) o += `<circle cx="${x}" cy="${y}" r="1.8" fill="#ffffff" stroke="${INK}" stroke-width="1"/>`.replace('stroke-width="1"', 'stroke-width="1.5"');
  return o;
};
const slipperShape = (x: number, mirror: boolean) => {
  // top-down rubber slipper in a 13x26 box at (x, 66)
  const sole = `M${x + 6.5} 66 C${x + 12} 66 ${x + 13} 72 ${x + 12.5} 78 C${x + 12} 85 ${x + 11} 92 ${x + 6.5} 92 C${x + 2} 92 ${x + 1} 85 ${x + 0.5} 78 C${x} 72 ${x + 1} 66 ${x + 6.5} 66Z`;
  const strap = mirror ? `M${x + 1.5} 79 L${x + 7} 71 L${x + 11.5} 79` : `M${x + 1.5} 79 L${x + 6} 71 L${x + 11.5} 79`;
  return `<path d="${sole}" fill="${BLUE}" stroke="${INK}" stroke-width="1.5"/><path d="${strap}" fill="none" stroke="#2e4672" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>`;
};
const slippers = () =>
  slipperShape(93, false) + slipperShape(108, true) +
  // the safety pin through the left one's strap
  `<path d="M95 74 L101 69" stroke="#d7d9dd" stroke-width="1.5" stroke-linecap="round"/><circle cx="101.5" cy="68.5" r="1.6" fill="none" stroke="#d7d9dd" stroke-width="1.5"/>`;
const milk = () => {
  // two pillow sachets lying sideways across the line: crimped ends, a printed blue drop and MILK, no band
  let o = '';
  for (const [x, y, a] of [[58, 82, -8], [77, 81, 7]] as number[][]) {
    o += `<g transform="rotate(${a} ${x} ${y})">`;
    o += `<path d="M${x - 9} ${y - 5} L${x + 9} ${y - 5} L${x + 9} ${y + 5} L${x - 9} ${y + 5} Z" fill="#dfe6ee" stroke="${INK}" stroke-width="1.5" stroke-linejoin="round"/>`;
    o += `<path d="M${x - 6} ${y - 6} C${x - 2} ${y - 7.5} ${x + 2} ${y - 7.5} ${x + 6} ${y - 6} L${x + 7} ${y} L${x + 6} ${y + 6} C${x + 2} ${y + 7.5} ${x - 2} ${y + 7.5} ${x - 6} ${y + 6} L${x - 7} ${y} Z" fill="#ffffff" stroke="${INK}" stroke-width="1.5" stroke-linejoin="round"/>`;
    for (const sx of [-1, 1]) o += `<path d="M${x + sx * 8} ${y - 4.5} V${y + 4.5}" stroke="#9aa6b2" stroke-width="1.5" stroke-dasharray="1 1"/>`;
    o += `<path d="M${x - 3.6} ${y - 3.5} C${x - 5.4} ${y - 0.8} ${x - 5.4} ${y + 1.8} ${x - 3.6} ${y + 1.8} C${x - 1.8} ${y + 1.8} ${x - 1.8} ${y - 0.8} ${x - 3.6} ${y - 3.5} Z" fill="${BLUE}"/>`;
    o += `<text x="${x + 1.8}" y="${y + 1.3}" font-family="${SANS}" font-size="3.6" font-weight="800" fill="${BLUE}" text-anchor="middle">MILK</text>`;
    o += `</g>`;
  }
  return o;
};
const paper = () => `<g transform="rotate(-14 105 51)"><rect x="92" y="44" width="26" height="14" rx="1.5" fill="#c9c5c0" stroke="${INK}" stroke-width="1.5"/><path d="M96 48 H114 M96 51.5 H110 M96 55 H112" stroke="#8b8580" stroke-width="1.5"/></g>`;

function photo(p: Post): string {
  let o = `<rect width="130" height="100" fill="${STONE}"/>`;
  o += `<path d="M0 1.5 H130" stroke="#6f6358" stroke-width="3"/>`;
  o += photoLine(p.bends);
  if (p.day === 'THU') o += `<path d="${smooth([[50, 46], [66, 40], [84, 46], [88, 60], [82, 74], [66, 78], [50, 74], [44, 60]])}" fill="none" stroke="${FLOUR}" stroke-width="3"/>`;
  for (const d of p.dots) o += `<circle cx="${d[0]}" cy="${d[1]}" r="2" fill="${FLOUR}"/>`;
  o += jasmine();
  if (p.bends.includes('slippers')) o += slippers();
  if (p.onTop.includes('milk')) o += milk();
  if (p.onTop.includes('paper')) o += paper();
  return o;
}
const heart = (x: number, y: number) => `<path d="M${x} ${y + 4} C${x - 7} ${y - 1} ${x - 3} ${y - 7} ${x} ${y - 3} C${x + 3} ${y - 7} ${x + 7} ${y - 1} ${x} ${y + 4}Z" fill="#c2407a"/>`;

function slippersScene(): string {
  const H = 640, ROW0 = 92, RH = 108;
  const GREY = '#6b5f66';
  let b = `<rect x="3" y="3" width="294" height="${H - 6}" rx="8" fill="${PAPER}"/>`;
  // header
  b += `<circle cx="20" cy="18" r="10" fill="#2a2440" stroke="${INK}" stroke-width="1.5"/><path d="${smooth([[20, 11], [27, 18], [20, 25], [13, 18]])}" fill="none" stroke="${FLOUR}" stroke-width="1.5"/><circle cx="20" cy="18" r="1.5" fill="${FLOUR}"/>`;
  b += text(36, 23, '@onelinekolam · 214k', { size: 14, weight: 700 });
  b += `<path d="M3 32 H297" stroke="#e2d6c4" stroke-width="1.5"/>`;
  // pinned comment
  b += `<rect x="8" y="36" width="284" height="52" rx="6" fill="#f3ead9"/>`;
  b += `<path d="M18 44 l6 6 m-3 -3 l-5 5 m3 -9 l6 6 l-2 2 l-6 -6z" fill="${GREY}" stroke="${GREY}" stroke-width="1.5" stroke-linejoin="round"/>`;
  b += text(32, 51, 'kolam.quiz · pinned', { size: 13, fill: GREY });
  b += text(16, 67, 'Game of the day: count what her line went', { size: 13 });
  b += text(16, 83, "round. That's your letter of the top comment.", { size: 13 });
  // five posts
  POSTS.forEach((p, i) => {
    const y = ROW0 + i * RH;
    b += `<defs><clipPath id="slippers-ph${i}"><rect x="6" y="${y}" width="130" height="100" rx="4"/></clipPath></defs>`;
    b += `<g clip-path="url(#slippers-ph${i})"><g transform="translate(6 ${y})">${photo(p)}</g></g>`;
    b += `<rect x="6" y="${y}" width="130" height="100" rx="4" fill="none" stroke="${INK}" stroke-width="3"/>`;
    b += text(146, y + 18, `${p.day} 6:00`, { size: 14, weight: 700 });
    b += text(146, y + 42, p.handle, { size: 13, fill: GREY });
    if (p.likes) { b += heart(150, y + 85); b += text(160, y + 90, p.likes, { size: 13, fill: GREY }); }
    b += text(146, y + 68, p.comment, { size: 17, weight: 800 });
  });
  // loupe on Monday's milk: the sachet lies across the line (inside the frame, under CHARMING)
  const my = ROW0 + RH, lx = 228, ly = my + 89, lr = 18, z = 1.3, fx = 51, fy = 83;
  b += `<path d="M${n(lx - lr * 0.6)} ${n(ly + lr * 0.8)} V${my + 104} H${6 + fx} V${my + fy + 11}" fill="none" stroke="${INK}" stroke-width="1.5" stroke-dasharray="3 3"/>`;
  b += `<circle cx="${6 + fx}" cy="${my + fy}" r="11" fill="none" stroke="${INK}" stroke-width="1.5" stroke-dasharray="3 2"/>`;
  b += `<defs><clipPath id="slippers-loupe"><circle cx="${lx}" cy="${ly}" r="${lr}"/></clipPath></defs>`;
  b += `<g clip-path="url(#slippers-loupe)"><g transform="translate(${n(lx - fx * z)} ${n(ly - fy * z)}) scale(${z})">${photo(POSTS[1])}</g></g>`;
  b += `<circle cx="${lx}" cy="${ly}" r="${lr}" fill="none" stroke="${INK}" stroke-width="3"/>`;
  return wrap(H, '#12121a', b);
}

/* ------------------------------------------------------------------ story: sikku_demo (300x200) */
const chevron = (x: number, y: number, dir: 'E' | 'W' | 'S' | 'N', c = GOLD) => {
  const r = { E: 0, S: 90, W: 180, N: 270 }[dir];
  return `<path d="M-5 -6 L4 0 L-5 6" transform="translate(${x} ${y}) rotate(${r})" fill="none" stroke="${INK}" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>` +
    `<path d="M-5 -6 L4 0 L-5 6" transform="translate(${x} ${y}) rotate(${r})" fill="none" stroke="${c}" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>`;
};
function sikkuDemo(): string {
  let b = '';
  // swept, wetted step
  b += `<rect x="0" y="0" width="300" height="200" fill="${STONE}"/>`;
  b += `<path d="M0 186 H300" stroke="#6f6358" stroke-width="3"/><rect x="0" y="188" width="300" height="12" fill="#c8962e"/>`;
  // Paati's one line round four dots: one bounce (right column), everything else crosses
  const x0 = 120, y0 = 66, pitch = 60, cap = 25;
  b += `<path d="${sikku({ R: 2, C: 2, H: 'X/X', V: 'X|', x0, y0, pitch, cap })}" fill="none" stroke="${FLOUR}" stroke-width="4" stroke-linecap="round"/>`;
  for (const x of [x0, x0 + pitch]) for (const y of [y0, y0 + pitch]) b += `<circle cx="${x}" cy="${y}" r="4" fill="${FLOUR}"/>`;
  // direction of travel (traced from the model): west over the top-left dot, down the right of the top-right, east under the bottom-right
  b += chevron(x0, y0 - cap - 10, 'W');
  b += chevron(x0 + pitch + cap + 10, y0, 'S');
  b += chevron(x0 + pitch, y0 + pitch + cap + 10, 'E');
  // Selvam's cloth flour pouch, a little spilt
  b += `<path d="M30 160 C22 140 28 118 42 112 L62 112 C76 118 80 140 72 160 Z" fill="#efe3c8" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>`;
  b += `<path d="M40 112 Q52 104 64 112" fill="none" stroke="${TURMERIC}" stroke-width="3" stroke-linecap="round"/><path d="M58 108 l10 -8" stroke="${TURMERIC}" stroke-width="3" stroke-linecap="round"/>`;
  b += `<path d="M66 162 q12 -2 22 4 q-12 6 -24 0z" fill="${FLOUR}"/><circle cx="94" cy="168" r="1.5" fill="${FLOUR}"/><circle cx="99" cy="163" r="1.5" fill="${FLOUR}"/>`;
  // Selvam's hand from the right, pointing at the line (ink on his fingers)
  b += `<path d="M300 126 L264 124 L262 172 L300 174 Z" fill="#2b3a67" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>`;
  b += `<path d="M264 128 C254 126 246 128 240 132 L210 132 C203 132 203 141 210 141 L236 141 C234 146 234 152 238 156 C236 160 238 166 246 168 L264 168 Z" fill="#673d28" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>`;
  b += `<path d="M238 156 C244 154 252 155 254 158 M236 148 C242 146 250 147 252 150" fill="none" stroke="${INK}" stroke-width="1.5" stroke-linecap="round"/>`;
  b += `<path d="M246 128 C240 122 230 122 226 126 C232 128 238 131 240 133" fill="#7a4a31" stroke="${INK}" stroke-width="1.5" stroke-linejoin="round"/>`;
  b += `<circle cx="212" cy="134" r="2" fill="${BLUE}"/><circle cx="218" cy="138" r="1.5" fill="${BLUE}"/>`;
  b += `<path d="M268 128 V170" stroke="#1f2b52" stroke-width="3"/>`;
  return wrap(200, STONE, b);
}

/* ------------------------------------------------------------------ story: kumkum_box (300x200) */
function kumkumBox(): string {
  const WOOD = '#9b6a3c', DARK = '#6a4325', KUM = '#b8322a';
  let b = '';
  b += `<rect x="0" y="0" width="300" height="200" fill="${WALL}"/><rect x="0" y="176" width="300" height="24" fill="${SHADOW}"/><path d="M0 176 H300" stroke="${INK}" stroke-width="3"/>`;
  // brass lamp and marigolds on the pooja shelf
  b += `<path d="M14 176 L18 160 H34 L38 176 Z" fill="#c8962e" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/><path d="M10 160 Q26 168 42 160 Q26 152 10 160Z" fill="#c8962e" stroke="${INK}" stroke-width="3"/>`;
  b += `<path d="M36 156 C34 146 40 140 40 134 C44 142 46 150 40 157Z" fill="${GOLD}" stroke="${INK}" stroke-width="1.5"/>`;
  for (const [x, y] of [[272, 168], [284, 172], [262, 172]] as P[]) b += `<circle cx="${x}" cy="${y}" r="6" fill="${TURMERIC}" stroke="${INK}" stroke-width="1.5"/><circle cx="${x}" cy="${y}" r="2" fill="#c2407a"/>`;
  // open lid behind, with the chit book in its pocket
  b += `<rect x="56" y="8" width="188" height="66" rx="4" fill="${WOOD}" stroke="${INK}" stroke-width="3"/>`;
  b += `<rect x="64" y="14" width="172" height="54" rx="3" fill="${DARK}"/>`;
  for (let x = 70; x <= 232; x += 9) b += `<circle cx="${x}" cy="11" r="1.5" fill="${DARK}"/>`;
  b += `<rect x="112" y="18" width="76" height="46" rx="2" fill="#f0e2cc" stroke="${INK}" stroke-width="1.5"/>`;
  b += `<rect x="124" y="12" width="52" height="50" rx="2" fill="${BLUE}" stroke="${INK}" stroke-width="3"/><rect x="132" y="24" width="36" height="17" fill="${PAPER}"/>` + text(150, 37, 'CHIT', { size: 13, weight: 800, anchor: 'middle', font: MONO });
  b += `<path d="M64 46 H236 V66 H64 Z" fill="#c79a60" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/><path d="M72 56 H228" stroke="${INK}" stroke-width="1.5" stroke-dasharray="4 3"/>`;
  // box: inside seen from above
  b += `<rect x="48" y="74" width="204" height="80" rx="4" fill="${WOOD}" stroke="${INK}" stroke-width="3"/>`;
  b += `<rect x="56" y="80" width="188" height="70" rx="3" fill="${DARK}"/>`;
  b += `<path d="M106 80 V150 M200 80 V150" stroke="${WOOD}" stroke-width="4"/>`;
  // kumkum and turmeric cups
  b += `<circle cx="81" cy="98" r="15" fill="#c7cbd1" stroke="${INK}" stroke-width="3"/><circle cx="81" cy="98" r="10" fill="${KUM}"/>`;
  b += `<circle cx="81" cy="132" r="15" fill="#c7cbd1" stroke="${INK}" stroke-width="3"/><circle cx="81" cy="132" r="10" fill="${TURMERIC}"/>`;
  // the adhirasam packet
  b += `<rect x="112" y="84" width="82" height="62" rx="3" fill="${PAPER}" stroke="${INK}" stroke-width="3" transform="rotate(-3 153 115)"/>`;
  b += `<g transform="rotate(-3 153 115)">` + text(153, 108, 'KANNU.', { size: 15, weight: 800, anchor: 'middle', fill: '#2b3a67' }) + text(153, 128, 'NOT DIVYA.', { size: 14, weight: 800, anchor: 'middle', fill: '#2b3a67' }) + `<path d="M124 134 H182" stroke="#2b3a67" stroke-width="1.5"/></g>`;
  b += `<ellipse cx="128" cy="86" rx="12" ry="5" fill="#8a4f22" stroke="${INK}" stroke-width="1.5"/>`;
  // the bare brass hook, kumkum dust round it
  for (const [x, y, r] of [[214, 106, 1.8], [220, 116, 2], [229, 112, 1.5], [233, 122, 1.8], [218, 126, 1.5], [226, 102, 1.5], [236, 108, 1.2]] as number[][]) b += `<circle cx="${x}" cy="${y}" r="${r}" fill="${KUM}"/>`;
  b += `<rect x="218" y="88" width="14" height="6" rx="2" fill="#c8962e" stroke="${INK}" stroke-width="1.5"/>`;
  b += `<path d="M225 94 V108 C225 116 215 116 215 108" fill="none" stroke="${INK}" stroke-width="4" stroke-linecap="round"/><path d="M225 94 V108 C225 116 215 116 215 108" fill="none" stroke="${GOLD}" stroke-width="1.5" stroke-linecap="round"/>`;
  // carved front face
  b += `<rect x="42" y="150" width="216" height="30" rx="4" fill="${WOOD}" stroke="${INK}" stroke-width="3"/>`;
  b += `<g fill="none" stroke="${DARK}" stroke-width="1.5">`;
  for (let x = 56; x < 250; x += 20) b += `<path d="M${x} 165 L${x + 8} 157 L${x + 16} 165 L${x + 8} 173 Z"/><circle cx="${x + 18}" cy="165" r="1.5"/>`;
  b += `</g>`;
  return wrap(200, WALL, b);
}

/* ------------------------------------------------------------------ story: lane_chat (300x240) */
function laneChat(): string {
  const GREY = '#6b5f66';
  let b = `<rect x="6" y="4" width="288" height="232" rx="10" fill="#efe6d6"/>`;
  // group header (turmeric)
  b += `<path d="M6 14 Q6 4 16 4 H284 Q294 4 294 14 V48 H6 Z" fill="${TURMERIC}"/><path d="M6 48 H294" stroke="${INK}" stroke-width="3"/>`;
  b += `<path d="M22 20 L14 27 L22 34" fill="none" stroke="${INK}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>`;
  b += `<circle cx="44" cy="27" r="14" fill="${PAPER}" stroke="${INK}" stroke-width="3"/><path d="${smooth([[44, 18], [53, 27], [44, 36], [35, 27]])}" fill="none" stroke="${INK}" stroke-width="1.5"/><circle cx="44" cy="27" r="2" fill="${INK}"/>`;
  b += text(66, 25, 'Kulakkarai Street', { size: 15, weight: 800 }) + text(66, 41, 'lane group', { size: 13, fill: '#4a3424' });
  // avatars
  const av = (cx: number, cy: number, inner: string, bg: string) => `<circle cx="${cx}" cy="${cy}" r="13" fill="${bg}" stroke="${INK}" stroke-width="3"/>${inner}`;
  const jas = `<circle cx="26" cy="84" r="4.5" fill="${PAPER}" stroke="${INK}" stroke-width="1.5"/><circle cx="20" cy="78" r="3" fill="${PAPER}" stroke="${INK}" stroke-width="1.5"/><circle cx="32" cy="79" r="3" fill="${PAPER}" stroke="${INK}" stroke-width="1.5"/><circle cx="21" cy="90" r="3" fill="${PAPER}" stroke="${INK}" stroke-width="1.5"/>`;
  const scooter = `<path d="M17 154 H29 L33 146 M27 146 H35" fill="none" stroke="${INK}" stroke-width="1.5" stroke-linecap="round"/><path d="M16 154 Q16 147 23 148 L29 148 L29 154Z" fill="${BLUE}" stroke="${INK}" stroke-width="1.5"/><circle cx="18" cy="156" r="3" fill="${INK}"/><circle cx="33" cy="156" r="3" fill="${INK}"/>`;
  let loops = '';
  for (const [x, y] of [[21, 200], [31, 200], [21, 210], [31, 210]] as P[]) loops += `<circle cx="${x}" cy="${y}" r="5" fill="none" stroke="${FLOUR}" stroke-width="1.5"/>`;
  b += av(26, 84, jas, GREEN);
  b += av(26, 152, scooter, '#f3c46b');
  b += av(26, 205, loops, '#2a2440');
  // bubbles
  const bubble = (x: number, y: number, w: number, h: number) => `<path d="M${x} ${y + 8} Q${x} ${y} ${x + 8} ${y} H${x + w - 8} Q${x + w} ${y} ${x + w} ${y + 8} V${y + h - 8} Q${x + w} ${y + h} ${x + w - 8} ${y + h} H${x + 8} Q${x} ${y + h} ${x} ${y + h - 8} V${y + 14} L${x - 7} ${y + 8} Z" fill="#ffffff" stroke="${INK}" stroke-width="1.5" stroke-linejoin="round"/>`;
  b += bubble(48, 58, 226, 68);
  b += text(58, 76, 'No. 9', { size: 13, weight: 800, fill: '#c2407a' });
  b += text(58, 95, 'Rukmini teacher left at dawn', { size: 14 }) + text(58, 113, 'with the chit tin.', { size: 14 });
  b += text(264, 118, '6:15', { size: 13, fill: GREY, anchor: 'end' });
  b += bubble(48, 136, 150, 48);
  b += text(58, 154, 'No. 14', { size: 13, weight: 800, fill: BLUE });
  b += text(58, 173, 'Police at 10.', { size: 14 }) + text(190, 176, '6:16', { size: 13, fill: GREY, anchor: 'end' });
  b += bubble(48, 192, 82, 30);
  b += text(58, 213, '??', { size: 15, weight: 800 }) + text(122, 214, '6:17', { size: 13, fill: GREY, anchor: 'end' });
  return wrap(240, '#12121a', b);
}

export const art: Record<string, string> = {
  kolam: kolamScene(),
  sweets: sweetsScene(),
  slippers: slippersScene(),
  sikku_demo: sikkuDemo(),
  kumkum_box: kumkumBox(),
  lane_chat: laneChat(),
};
