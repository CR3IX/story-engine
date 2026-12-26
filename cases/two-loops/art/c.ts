/**
 * Two Loops art, file c: riddles `wardcall`, `tracker`, `timelapse`; story `caller_id`,
 * `register_stub`, `bp_file`, `ward_noon`.
 * Flat screenprint style (docs/art-direction.md). Every countable thing is generated from data that
 * matches tools/puzzle-checks/two-loops-v10.ts.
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
const N_SKY = '#2a2440';
const N_WALL = '#3a3354';
const N_SHADOW = '#1d1930';
const GOLD = '#f4c24f';
const SANS = 'system-ui, sans-serif';
const MONO = 'ui-monospace, Menlo, monospace';

const f = (n: number) => String(Math.round(n * 100) / 100);
const svg = (h: number, body: string) => `<svg viewBox="0 0 300 ${h}" xmlns="http://www.w3.org/2000/svg">${body}</svg>`;
const st = (w: number, c = INK) => `stroke="${c}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`;
const rect = (x: number, y: number, w: number, h: number, fill: string, sw = 3, rx = 0, c = INK) =>
  `<rect x="${f(x)}" y="${f(y)}" width="${f(w)}" height="${f(h)}"${rx ? ` rx="${rx}"` : ''} fill="${fill}"${sw ? ` ${st(sw, c)}` : ''}/>`;
const circ = (x: number, y: number, r: number, fill: string, sw = 3, c = INK) =>
  `<circle cx="${f(x)}" cy="${f(y)}" r="${f(r)}" fill="${fill}"${sw ? ` ${st(sw, c)}` : ''}/>`;
const path = (d: string, fill = 'none', sw = 3, c = INK, extra = '') => `<path d="${d}" fill="${fill}"${sw ? ` ${st(sw, c)}` : ''}${extra}/>`;
const line = (x1: number, y1: number, x2: number, y2: number, sw = 1.5, c = INK, extra = '') =>
  `<line x1="${f(x1)}" y1="${f(y1)}" x2="${f(x2)}" y2="${f(y2)}" ${st(sw, c)}${extra}/>`;
const text = (x: number, y: number, s: string, size = 13, opts: { fill?: string; anchor?: string; weight?: number | string; font?: string; extra?: string } = {}) =>
  `<text x="${f(x)}" y="${f(y)}" font-family="${opts.font ?? SANS}" font-size="${size}"${opts.weight ? ` font-weight="${opts.weight}"` : ''} fill="${opts.fill ?? INK}"${opts.anchor ? ` text-anchor="${opts.anchor}"` : ''}${opts.extra ?? ''}>${s}</text>`;

/* ------------------------------------------------------------------ seven-segment LCD (wardcall) */

const SEG: Record<string, string> = { '0': 'abcdef', '1': 'bc', '2': 'abdeg', '3': 'abcdg', '4': 'bcfg', '5': 'acdfg', '6': 'acdefg', '7': 'abc', '8': 'abcdefg', '9': 'abcdfg' };
const W = { code: '04362', time: '0831', number: '156903', leftCells: [0, 1], dead: { left: 'f', right: 'd' } };
const showOn = (d: string, dead: string) => [...SEG[d]].filter((s) => !dead.includes(s)).join('');
/** Lit bars exactly as the proof's `shown` (code and the two left cells on the left glass). */
export const LCD_LIT = {
  code: [...W.code].map((d) => showOn(d, W.dead.left)),
  time: [...W.time].map((d) => showOn(d, W.dead.right)),
  number: [...W.number].map((d, i) => showOn(d, W.leftCells.includes(i) ? W.dead.left : W.dead.right)),
};

/** One seven-segment cell: every slot drawn, lit = solid ink, unlit = faint outline. */
function segCell(x: number, y: number, w: number, h: number, t: number, lit: string): string {
  const g = 1; // gap at the joints
  const hy = y + h / 2;
  const bars: Record<string, [number, number, number, number]> = {
    a: [x + t / 2 + g, y, w - t - 2 * g, t],
    g: [x + t / 2 + g, hy - t / 2, w - t - 2 * g, t],
    d: [x + t / 2 + g, y + h - t, w - t - 2 * g, t],
    f: [x, y + t / 2 + g, t, h / 2 - t / 2 - 2 * g],
    b: [x + w - t, y + t / 2 + g, t, h / 2 - t / 2 - 2 * g],
    e: [x, hy + g, t, h / 2 - t / 2 - 2 * g],
    c: [x + w - t, hy + g, t, h / 2 - t / 2 - 2 * g],
  };
  return Object.entries(bars)
    .map(([k, [bx, by, bw, bh]]) =>
      lit.includes(k)
        ? `<rect x="${f(bx)}" y="${f(by)}" width="${f(bw)}" height="${f(bh)}" rx="${f(t / 3)}" fill="${INK}"/>`
        : `<rect x="${f(bx + 0.4)}" y="${f(by + 0.4)}" width="${f(bw - 0.8)}" height="${f(bh - 0.8)}" rx="${f(t / 3)}" fill="none" stroke="${INK}" stroke-opacity="0.25" stroke-width="1.5"/>`,
    )
    .join('');
}

const CRACK = 'M150,196 L144,210 L149,220 L132,230 L118,236 L120,250 L116,262 L118,274';
const CRACK_PTS: [number, number][] = [[150, 196], [144, 210], [149, 220], [132, 230], [118, 236], [120, 250], [116, 262], [118, 274]];

/** The cracked caller-ID glass, in scene coordinates (x 50-250, y 196-274). */
function lcd(): string {
  const left = `M54,196 ${CRACK_PTS.map(([x, y]) => `L${x},${y}`).join(' ')} L54,274 Q50,274 50,270 L50,200 Q50,196 54,196 Z`;
  const rightPts = [...CRACK_PTS].reverse().map(([x, y]) => `L${x},${y + 1}`).join(' ');
  const right = `M246,197 Q250,197 250,201 L250,271 Q250,275 246,275 ${rightPts.replace(/^L/, 'L')} Z`;
  let o = '';
  o += path(left, SHADOW, 3);
  o += path(`M150,197 L246,197 Q250,197 250,201 L250,271 Q250,275 246,275 L118,275 ${[...CRACK_PTS].reverse().slice(1).map(([x, y]) => `L${x},${y + 1}`).join(' ')} Z`, SHADOW, 3);
  void right;
  // top row, small cells
  [58, 72, 86, 100, 114].forEach((x, i) => (o += segCell(x, 204, 10, 20, 3, LCD_LIT.code[i])));
  const ty = 205; // right glass sits 1 lower
  [176, 190].forEach((x, i) => (o += segCell(x, ty, 10, 20, 3, LCD_LIT.time[i])));
  o += rect(203.5, ty + 5, 3, 3, INK, 0, 1) + rect(203.5, ty + 12, 3, 3, INK, 0, 1);
  [210, 224].forEach((x, i) => (o += segCell(x, ty, 10, 20, 3, LCD_LIT.time[i + 2])));
  // handset icon (decor)
  o += path('M239,214 q0,-8 6,-9 l2,4 l-3,2 q0,4 3,7 l2,-3 l4,2 q-1,6 -9,6 q-5,-3 -5,-9 z', INK, 0);
  // bottom row, big cells
  [62, 92, 122, 152, 182, 212].forEach((x, i) => (o += segCell(x, i < 2 ? 238 : 239, 20, 30, 4, LCD_LIT.number[i])));
  // crack and splinters
  o += path(CRACK, 'none', 1.5);
  o += line(150, 198, 157, 201) + line(150, 198, 156, 193.5) + line(150, 198, 143, 199);
  return o;
}

/* ------------------------------------------------------------------ wardcall scene */

function clockFace(cx: number, cy: number, r: number, hourDeg: number, minDeg: number): string {
  let o = circ(cx, cy, r, SKY, 3);
  // a tick every minute, heavier every five, so the minute hand's tip can be read to the minute
  for (let i = 0; i < 60; i++) {
    const a = (i * 6 * Math.PI) / 180;
    const five = i % 5 === 0;
    if (five && i % 15 === 0 && i !== 30) continue; // 12, 3, 9 carry numerals
    const r0 = five ? r - 9 : r - 6;
    o += line(cx + Math.sin(a) * r0, cy - Math.cos(a) * r0, cx + Math.sin(a) * (r - 3), cy - Math.cos(a) * (r - 3), five ? 2.2 : 1);
  }
  const nums: [string, number][] = [['12', 0], ['3', 90], ['9', 270]];
  for (const [n, d] of nums) {
    const a = (d * Math.PI) / 180;
    o += text(cx + Math.sin(a) * (r - 12), cy - Math.cos(a) * (r - 12) + 4.6, n, 13, { anchor: 'middle', weight: 700 });
  }
  const hand = (deg: number, len: number, w: number) => {
    const a = (deg * Math.PI) / 180;
    return line(cx, cy, cx + Math.sin(a) * len, cy - Math.cos(a) * len, w);
  };
  o += hand(hourDeg, 17, 4) + hand(minDeg, r - 4, 2.2) + circ(cx, cy, 3, INK, 0);
  return o;
}

function bpCard(x: number, y: number, size: number, lh: number): string {
  // typed card, no handwriting
  const lines = ['CAUVERY DISTRICT', 'HOSPITAL · THANJAVUR', 'STD 04362', 'Enquiry 152414', 'Casualty 152467'];
  const gaps = [0, 1, 2.15, 3.4, 4.55];
  return lines.map((s, i) => text(x, y + gaps[i] * lh, s, size, { weight: 500 })).join('');
}

function redCross(x: number, y: number, s: number): string {
  return path(`M${x - s / 3},${y - s} h${(2 * s) / 3} v${(2 * s) / 3} h${(2 * s) / 3} v${(2 * s) / 3} h-${(2 * s) / 3} v${(2 * s) / 3} h-${(2 * s) / 3} v-${(2 * s) / 3} h-${(2 * s) / 3} v-${(2 * s) / 3} h${(2 * s) / 3} z`, '#c2407a', 1.5);
}

function phoneBody(): string {
  let o = '';
  // body
  o += rect(36, 150, 228, 184, SKY, 3, 8);
  o += path('M39,300 L261,300 L261,326 Q261,331 256,331 L44,331 Q39,331 39,326 Z', SHADOW, 0);
  o += line(39, 300, 261, 300, 1.5);
  // cradle and handset
  o += rect(64, 158, 172, 14, SHADOW, 3, 4);
  o += path('M52,150 Q52,128 74,128 L226,128 Q248,128 248,150 L248,160 Q248,168 238,168 L214,168 Q206,168 206,160 L206,152 Q206,146 198,146 L102,146 Q94,146 94,152 L94,160 Q94,168 86,168 L62,168 Q52,168 52,160 Z', SKY, 3);
  o += line(64, 160, 84, 160) + line(216, 160, 236, 160);
  // coiled cord to the left edge
  let cord = 'M52,156';
  for (let i = 0; i < 6; i++) cord += ` q-4,8 -8,0 q-4,8 -8,4`;
  o += path(cord + ' q-6,10 -10,18 q-4,14 -8,30', 'none', 1.5);
  o += text(150, 188, 'CALLER ID', 13, { anchor: 'middle', font: MONO, weight: 600, fill: '#6b5a52' });
  // keypad (decoration)
  const keys = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '*', '0', '#'];
  keys.forEach((k, i) => {
    const kx = 45 + (i % 6) * 36, ky = i < 6 ? 280 : 304;
    o += rect(kx, ky, 30, 18, '#fffdf8', 1.5, 4) + text(kx + 15, ky + 14, k, 13, { anchor: 'middle', weight: 600 });
  });
  return o;
}

function wardcallScene(): string {
  let o = rect(0, 0, 300, 360, WALL, 0);
  o += rect(0, 300, 300, 60, SHADOW, 0) + line(0, 300, 300, 300, 3);
  // fridge door and BP file
  o += path('M0,0 L196,0 L196,122 Q196,128 190,128 L0,128 Z', SKY, 3);
  o += line(186, 10, 186, 116, 3); // fridge handle groove
  o += rect(6, 20, 176, 104, '#e9eef0', 1.5, 6); // plastic sleeve
  o += rect(10, 22, 170, 98, SKY, 3, 6);
  o += bpCard(18, 40, 13, 16.5);
  o += redCross(164, 35, 8);
  o += circ(100, 14, 8, TURMERIC, 3);
  o += line(8, 114, 14, 122, 1.5, '#9aa7ad') + line(150, 21, 168, 26, 1.5, '#9aa7ad'); // sleeve glints
  // wall clock 8:31
  o += clockFace(250, 58, 34, 255.5, 186);
  // stool
  o += path('M44,334 L36,360 M256,334 L264,360 M150,340 L150,360', 'none', 3);
  o += `<ellipse cx="150" cy="337" rx="122" ry="9" fill="${TURMERIC}" ${st(3)}/>`;
  for (let x = 46; x < 260; x += 16) o += line(x, 333, x + 8, 341, 1.5, '#a8701f');
  // cake box at the right edge
  o += rect(270, 318, 34, 44, SKY, 3, 2) + rect(270, 334, 34, 5, TURMERIC, 0) + line(286, 318, 286, 362, 3, TURMERIC);
  o += phoneBody();
  o += lcd();
  return svg(360, o);
}

/* ------------------------------------------------------------------ story: caller_id (300x200) */

function callerIdStory(): string {
  let o = rect(0, 0, 300, 200, WALL, 0);
  // wall socket with the plug pushed back in, cord running to the phone
  o += rect(6, 70, 30, 40, SKY, 3, 4) + rect(13, 80, 16, 16, SHADOW, 1.5, 2) + rect(16, 84, 10, 14, '#fffdf8', 1.5, 2);
  o += path('M21,98 Q22,150 34,176', 'none', 3);
  // the phone, close; the exact strip of the riddle, shifted up
  o += `<g transform="translate(0,-122)">`;
  o += rect(34, 150, 232, 190, SKY, 3, 10);
  o += path('M37,300 L263,300', 'none', 1.5);
  o += rect(62, 160, 176, 12, SHADOW, 3, 4);
  // the handset jumps on its cradle
  o += `<g transform="rotate(-4 150 150)">`;
  o += path('M44,148 Q44,126 70,126 L230,126 Q256,126 256,148 L256,158 Q256,166 246,166 L216,166 Q208,166 208,158 L208,150 Q208,144 200,144 L100,144 Q92,144 92,150 L92,158 Q92,166 84,166 L54,166 Q44,166 44,158 Z', SKY, 3);
  o += `</g>`;
  o += text(150, 188, 'CALLER ID', 13, { anchor: 'middle', font: MONO, weight: 600, fill: '#6b5a52' });
  o += lcd();
  o += `</g>`;
  // one ring
  o += path('M38,14 q-10,10 -2,22 M28,6 q-16,16 -4,36', 'none', 3);
  o += path('M262,6 q10,10 2,22 M274,0 q16,16 4,36', 'none', 3);
  o += line(150, 0, 150, 6, 3) + line(118, 2, 116, 8, 3) + line(182, 0, 184, 6, 3);
  // foreground: the cane stool's edge
  o += rect(0, 186, 300, 14, TURMERIC, 3);
  for (let x = 6; x < 300; x += 14) o += line(x, 189, x + 7, 197, 1.5, '#a8701f');
  return svg(200, o);
}

/* ------------------------------------------------------------------ story: bp_file (300x200) */

function bpFileStory(): string {
  let o = rect(0, 0, 300, 200, SKY, 0);
  // fridge door edge at the right, a milk card and a temple magnet as company
  o += rect(284, 0, 16, 200, SHADOW, 0) + line(284, 0, 284, 200, 3);
  o += rect(250, 120, 28, 62, '#fffdf8', 1.5, 3);
  for (let i = 0; i < 4; i++) o += line(255, 134 + i * 12, 273, 134 + i * 12, 1.5, '#b9a58a');
  o += path('M255,144 l3,4 l6,-8 M255,156 l3,4 l6,-8', 'none', 1.5, TEAL);
  o += circ(264, 118, 6, '#c2407a', 3);
  // the sleeve and the typed card
  o += rect(8, 20, 236, 170, '#e9eef0', 1.5, 4);
  o += rect(14, 28, 224, 154, '#fffdf8', 3, 8);
  o += text(26, 50, 'OUTPATIENT FILE', 13, { font: MONO, weight: 700, fill: '#6b5a52' });
  o += line(22, 58, 230, 58, 1.5, '#b9a58a');
  o += bpCard(26, 80, 15, 20.5);
  o += redCross(214, 44, 9);
  o += line(14, 176, 34, 186, 1.5, '#9aa7ad') + line(200, 22, 230, 32, 1.5, '#9aa7ad');
  o += circ(126, 22, 11, TURMERIC, 3) + circ(122, 18, 3, '#f6d48e', 0);
  return svg(200, o);
}


/* ------------------------------------------------------------------ tracker scene (300x520) */

type Side = 'N' | 'S' | 'E' | 'W';
/** Piles exactly as the proof (lodges by kerb). Screen positions: the tank ring is drawn 16 units
 * east of the spec (x 136-276), pile 1 at x 64 and the west-side piles at y 300/262/225 (spec 330/280/230),
 * so every signboard has room; topology, headings and all screen reading orders are unchanged. */
const TX = 16;
export const TRACKER_PILES: { x: number; y: number; road: 'NS' | 'EW'; lodges: Partial<Record<Side, string>> }[] = [
  { x: 64, y: 200, road: 'EW', lodges: { N: 'PADMA', S: 'KAMAL' } },
  { x: 230 + TX, y: 360, road: 'EW', lodges: { S: 'INDRA', N: 'TARA' } },
  { x: 190 + TX, y: 360, road: 'EW', lodges: { S: 'LATHA', N: 'NALAN' } },
  { x: 150 + TX, y: 360, road: 'EW', lodges: { S: 'GANGA', N: 'ELITE' } },
  { x: 120 + TX, y: 300, road: 'NS', lodges: { W: 'RANI', E: 'IRAI' } },
  { x: 120 + TX, y: 262, road: 'NS', lodges: { W: 'ISHA', E: 'TULSI' } },
  { x: 120 + TX, y: 225, road: 'NS', lodges: { W: 'MEENA', E: 'AMBAL' } },
  { x: 80, y: 100, road: 'EW', lodges: { S: 'SABARI', N: 'ORIENT' } },
];
export const TRACKER_SIGN_OFFSET: Record<Side, [number, number]> = { N: [0, -26], S: [0, 24.5], E: [29.5, 0], W: [-31, 0] };

function rng(seed: number) {
  let s = seed >>> 0;
  return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);
}

const ROAD = '#8d96a0';
const LAND = '#efe4cf';
const BLOCK = '#e2d2b4';
const XW = 120 + TX, XE = 260 + TX; // west and east sides of the tank ring
/** Half a road: roads are 20 units wide, each lane 10, the moving dots in the middle of their lane.
 * Sign offsets moved off the wider roads without changing any screen reading order of the signboards. */
const RH = 10, LANE = 5;

function roadRects(): [number, number, number, number][] {
  const v = (x: number, y1: number, y2: number): [number, number, number, number] => [x - RH, y1 - RH, 2 * RH, y2 - y1 + 2 * RH];
  const h = (y: number, x1: number, x2: number): [number, number, number, number] => [x1 - RH, y - RH, x2 - x1 + 2 * RH, 2 * RH];
  return [v(30, 200, 480), h(200, 30, XE), v(XE, 200, 360), h(360, XW, XE), v(XW, 100, 360), h(100, 40, XW), v(40, 48, 100), h(480, 30, 310), v(30, 480, 530)];
}

function bed(x: number, y: number): string {
  // tiny bed glyph, 14 x 7
  return path(`M${x},${y + 7} L${x},${y} M${x},${y + 4} L${x + 14},${y + 4} L${x + 14},${y + 7}`, 'none', 1.5) + rect(x + 1.5, y + 0.5, 4, 3, INK, 0, 1);
}

function lodgeSign(cx: number, cy: number, name: string): string {
  const wide = name.length > 5;
  const w = wide ? 46 : 38, h = 27;
  const natural = name.length * 7.9;
  const max = w - 5;
  const tl = natural > max ? ` textLength="${max}" lengthAdjust="spacingAndGlyphs"` : '';
  return rect(cx - w / 2, cy - h / 2, w, h, '#fffdf8', 1.5, 3) + bed(cx - 7, cy - h / 2 + 3) +
    text(cx, cy + h / 2 - 4, name, 13, { anchor: 'middle', font: MONO, weight: 700, extra: tl });
}

function dot(x: number, y: number): string {
  return `<circle cx="${f(x)}" cy="${f(y)}" r="2.5" fill="#ffffff" stroke="${INK}" stroke-width="1.5"/>`;
}

function trackerScene(): string {
  const r = rng(7);
  let o = rect(0, 0, 300, 520, '#12121a', 0);
  o += `<rect x="4" y="34" width="292" height="482" rx="4" fill="${LAND}"/>`;
  // town blocks for texture
  const blocks: [number, number, number, number][] = [[48, 240, 40, 56], [48, 308, 40, 60], [48, 382, 40, 50], [150, 404, 56, 46], [220, 404, 60, 46], [288, 220, 8, 130], [8, 116, 14, 70], [58, 124, 46, 52], [100, 404, 36, 46]];
  for (const [x, y, w, h] of blocks) o += rect(x, y, w, h, BLOCK, 0, 3);
  // roads: outlines, then fills, then dashed centre lines
  const rr = roadRects();
  for (const [x, y, w, h] of rr) o += rect(x, y, w, h, ROAD, 1.5);
  for (const [x, y, w, h] of rr) o += `<rect x="${x + 0.75}" y="${y + 0.75}" width="${w - 1.5}" height="${h - 1.5}" fill="${ROAD}"/>`;
  // faint centre dashes: the dots must read as sitting in one lane, not on a line
  const dash = ` stroke-dasharray="4 7" stroke-opacity="0.4"`;
  const k = RH;
  const centre: [number, number, number, number][] = [[30, 200 + k, 30, 480 - k], [30 + k, 200, XW - k, 200], [XW + k, 200, XE - k, 200], [XE, 200 + k, XE, 360 - k], [XW + k, 360, XE - k, 360], [XW, 100 + k, XW, 200 - k], [XW, 200 + k, XW, 360 - k], [40 + k, 100, XW - k, 100], [40, 52, 40, 100 - k], [30 + k, 480, 296, 480], [30, 480 + k, 30, 516]];
  for (const [a, b, c, d] of centre) o += line(a, b, c, d, 1, '#e8ebee', dash);
  // temple tank: stepped square with water and a small mandapam
  const tx = 170 + TX;
  o += rect(tx, 220, 70, 100, '#cdb48f', 3, 2) + rect(tx + 6, 226, 58, 88, '#bfa47c', 1.5, 1) + rect(tx + 12, 232, 46, 76, '#2e7d7a', 1.5, 1);
  o += path(`M${tx + 20},252 q5,-4 10,0 t10,0 M${tx + 26},290 q5,-4 10,0 t10,0`, 'none', 1.5, '#9fd2cc');
  o += path(`M${tx + 28},276 L${tx + 28},266 L${tx + 35},259 L${tx + 42},266 L${tx + 42},276 Z`, '#cdb48f', 1.5);
  // station: platform roof north of the junction, an auto waiting under it
  o += rect(46, 444, 60, 9, '#c9a46a', 1.5, 2) + line(50, 453, 50, 466, 1.5) + line(102, 453, 102, 466, 1.5);
  o += path('M62,467 L62,458 Q62,454 68,454 L80,454 Q86,454 86,458 L86,467 Z', TURMERIC, 1.5) + circ(74, 467, 2.5, INK, 0);
  o += text(48, 438, 'STATION', 13, { font: MONO, weight: 700 });
  // herring roads: Paati's lane east, the Thanjavur road south
  o += text(128, 464, 'KULAKKARAI ST', 13, { font: MONO, weight: 600 });
  o += path('M272,440 q-10,0 -10,10 q0,8 10,16 q10,-8 10,-16 q0,-10 -10,-10 z', '#fffdf8', 1.5);
  for (const [dx, dy] of [[-3, -3], [3, -3], [-3, 3], [3, 3]]) o += circ(272 + dx, 450 + dy, 1.5, INK, 0);
  o += path('M48,498 l0,14 M44,508 l4,4 l4,-4', 'none', 1.5);
  o += text(56, 511, 'THANJAVUR 40 km', 13, { font: MONO, weight: 600 });
  // Swamimalai stand and gopuram
  o += rect(24, 36, 32, 22, '#d7c6a6', 1.5, 4);
  o += path('M66,60 L66,52 L68,52 L68,46 L70,46 L70,40 L72,40 L72,36 L78,36 L78,40 L80,40 L80,46 L82,46 L82,52 L84,52 L84,60 Z', '#e9c46a', 1.5);
  o += text(90, 56, 'SWAMIMALAI', 13, { font: MONO, weight: 700 });
  // moving dots: in the middle of the left lane for the way he went
  const legs: { a: [number, number]; b: [number, number]; off: [number, number] }[] = [
    { a: [30, 480], b: [30, 200], off: [-LANE, 0] },
    { a: [30, 200], b: [XE, 200], off: [0, -LANE] },
    { a: [XE, 200], b: [XE, 360], off: [LANE, 0] },
    { a: [XE, 360], b: [XW, 360], off: [0, LANE] },
    { a: [XW, 360], b: [XW, 100], off: [-LANE, 0] },
    { a: [XW, 100], b: [40, 100], off: [0, LANE] },
    { a: [40, 100], b: [40, 52], off: [-LANE, 0] },
  ];
  const near = (x: number, y: number) => TRACKER_PILES.some((p) => Math.abs(p.x - x) < 13 && Math.abs(p.y - y) < 13);
  let carry = 10;
  for (const { a, b, off } of legs) {
    const len = Math.hypot(b[0] - a[0], b[1] - a[1]);
    let d = carry;
    for (; d <= len; d += 20) {
      const x = a[0] + ((b[0] - a[0]) * d) / len, y = a[1] + ((b[1] - a[1]) * d) / len;
      if (!near(x, y)) o += dot(x + off[0], y + off[1]);
    }
    carry = d - len;
  }
  // piles: 4-5 dots jittered across the centre line, so position never picks a side
  TRACKER_PILES.forEach((p, i) => {
    const n = i % 2 ? 5 : 4;
    const across = [-4.5, 3.5, -1.5, 4.8, 0.5];
    for (let k = 0; k < n; k++) {
      const a = across[(k + i) % 5], along = (k - (n - 1) / 2) * 4 + (r() - 0.5) * 2;
      o += p.road === 'EW' ? dot(p.x + along, p.y + a) : dot(p.x + a, p.y + along);
    }
  });
  // parked till morning: a blob of 40 dots
  for (let k = 0; k < 40; k++) {
    const ang = r() * Math.PI * 2, rad = Math.sqrt(r()) * 8;
    o += dot(40 + Math.cos(ang) * rad * 1.4, 47 + Math.sin(ang) * rad * 0.9);
  }
  // lodge signboards, facing each other across each pile
  for (const p of TRACKER_PILES) for (const [side, name] of Object.entries(p.lodges) as [Side, string][]) o += lodgeSign(p.x + TRACKER_SIGN_OFFSET[side][0], p.y + TRACKER_SIGN_OFFSET[side][1], name);
  // legend card: the auto from above, heading up, its right-hand doorway barred
  o += rect(152, 66, 138, 104, '#fffdf8', 1.5, 6);
  o += path('M174,80 Q164,80 164,92 L164,120 Q164,126 170,126 L178,126 Q184,126 184,120 L184,92 Q184,80 174,80 Z', TURMERIC, 1.5);
  o += path('M168,94 Q174,88 180,94', 'none', 1.5);
  o += rect(182, 98, 6, 20, INK, 0, 1);
  o += line(174, 76, 174, 68, 1.5) + path('M170,72 L174,68 L178,72', 'none', 1.5);
  o += text(196, 92, 'AUTO', 13, { font: MONO, weight: 700 });
  o += text(196, 108, 'right side', 13, { font: MONO });
  o += text(196, 122, 'barred', 13, { font: MONO });
  o += line(160, 134, 282, 134, 1.5, '#b9a58a');
  o += text(162, 150, 'STOPPED: ±10 m', 13, { font: MONO, weight: 600 });
  o += text(162, 165, 'Fuel 38%', 13, { font: MONO, fill: '#6b5a52' });
  // header
  o += text(150, 15, 'LAST NIGHT · A DOT EVERY 2 MIN', 13, { anchor: 'middle', font: MONO, weight: 700, fill: LIGHT });
  o += text(150, 30, 'MOVING: SNAPPED TO LANE', 13, { anchor: 'middle', font: MONO, weight: 700, fill: LIGHT });
  return svg(520, o);
}

/* ------------------------------------------------------------------ timelapse (seven 300x220 stills) */

type Thing = 'coil' | 'coffee' | 'sketch' | 'battery';
/** As the proof: grid position, screen letter, sky, road, and the two things each still shows. */
export const STILLS: { pos: number; letter: string; moon: 'none' | 'half'; show: Partial<Record<Thing, number>> }[] = [
  { pos: 1, letter: 'S', moon: 'none', show: { sketch: 3, battery: 1 } },
  { pos: 2, letter: 'G', moon: 'none', show: { coil: 2, coffee: 3 } },
  { pos: 3, letter: 'D', moon: 'none', show: { coffee: 1, sketch: 1 } },
  { pos: 4, letter: 'R', moon: 'half', show: { coil: 2.5, coffee: 4 } },
  { pos: 5, letter: 'N', moon: 'none', show: { coil: 3, battery: 3 } },
  { pos: 6, letter: 'E', moon: 'none', show: { coffee: 2, sketch: 2 } },
  { pos: 7, letter: 'I', moon: 'none', show: { coil: 1, battery: 2 } },
];
const SKETCH_STROKES: Record<number, number> = { 1: 2, 2: 6, 3: 11 };
const BATTERY_BARS: Record<number, number> = { 1: 3, 2: 2, 3: 1 };
const COIL_TURNS: Record<number, number> = { 1: 3, 2: 2, 2.5: 1, 3: 0.5 };
const COFFEE_TOP: Record<number, number> = { 1: 146, 2: 160, 3: 170, 4: 176 }; // full, half, low, dregs

/** One-line letters, stroke 4, about 50 tall, centred on (0,0). */
const LETTERS: Record<string, string> = {
  S: 'M15,-19 C9,-27 -15,-27 -15,-12 C-15,2 15,-2 15,13 C15,29 -12,29 -17,18',
  G: 'M15,-17 C8,-27 -16,-27 -16,0 C-16,27 14,28 16,4 L2,4',
  D: 'M-13,25 L-13,-25 C25,-25 25,25 -13,25 Z',
  R: 'M-13,25 L-13,-25 C19,-25 19,2 -13,2 L15,25',
  N: 'M-14,25 L-14,-25 L14,25 L14,-25',
  E: 'M15,-25 L-13,-25 L-13,0 L10,0 L-13,0 L-13,25 L15,25',
  I: 'M-10,-25 L10,-25 L0,-25 L0,25 L-10,25 L10,25',
};

const HAIR = '#1d1418';
const SKIN_D = '#c98f5f';
const DESK = '#4e4468';
const PAGE = '#efe6d6';

function spiral(cx: number, cy: number, r0: number, r1: number, turnsTotal: number, from: number, to: number, ky: number): string {
  // points of an Archimedean spiral between turn fractions [from, to] (0 = centre)
  const pts: string[] = [];
  const steps = Math.max(4, Math.ceil((to - from) * 48));
  for (let k = 0; k <= steps; k++) {
    const t = from + ((to - from) * k) / steps;
    const r = r0 + ((r1 - r0) * t) / turnsTotal;
    const a = t * Math.PI * 2;
    pts.push(`${f(cx + Math.cos(a) * r)},${f(cy + Math.sin(a) * r * ky)}`);
  }
  return 'M' + pts.join(' L');
}

function blob(circles: [number, number, number][], fill: string, edge: string, w: number): string {
  // cut-paper silhouette: a union of circles with one even edge
  return circles.map(([x, y, r]) => circ(x, y, r + w, edge, 0)).join('') + circles.map(([x, y, r]) => circ(x, y, r, fill, 0)).join('');
}

/** One still in its own 300x220 frame. `thumb`: drawn for a 0.48 gallery thumbnail (strokes doubled so they land on 1.5). */
function still(i: number, thumb: boolean): string {
  const S = STILLS[i];
  const O = thumb ? 3.125 : 3, D = thumb ? 3.125 : 1.5, L = thumb ? 6.25 : 4;
  const shows = (t: Thing) => S.show[t] !== undefined;
  const lean = !shows('sketch') && S.moon === 'none';
  const elbow = !shows('coffee') && S.moon === 'none';
  const stretch = S.moon === 'half';
  let o = rect(0, 0, 300, 220, N_WALL, 0);
  // window, facing west over the lane
  o += rect(8, 10, 124, 104, N_SKY, 0);
  if (S.moon === 'half') o += path('M55,12 A9,9 0 0 1 55,30 Z', LIGHT, 0) + path('M55,12 A9,9 0 0 0 55,30', 'none', D, '#8f88b0');
  o += rect(8, 96, 124, 18, '#5d5780', 0) + line(8, 96, 132, 96, D, '#8f88b0'); // the moonlit road
  o += rect(40, 70, 9, 27, N_SHADOW, D, 1, LIGHT);
  o += blob([[44, 52, 16], [30, 58, 11], [58, 58, 11], [34, 44, 10], [54, 42, 10], [44, 40, 8], [44, 66, 10]], N_SHADOW, LIGHT, D);
  o += line(116, 38, 116, 96, D, LIGHT);
  o += circ(116, 34, 5, GOLD, D, LIGHT) + `<circle cx="116" cy="34" r="11" fill="none" stroke="${GOLD}" stroke-opacity="0.35" stroke-width="${D}"/>`;
  for (const x of [39, 70, 101]) o += line(x, 10, x, 114, O, '#15121f');
  o += line(8, 62, 132, 62, O, '#15121f');
  o += rect(8, 10, 124, 104, 'none', O, 2, LIGHT);
  o += rect(4, 114, 132, 5, N_SHADOW, O, 1, LIGHT); // sill
  // desk
  o += rect(-2, 122, 304, 100, DESK, O, 0, LIGHT);
  // laptop
  o += path('M150,112 L286,112 L294,128 L142,128 Z', '#8d8aa0', O, LIGHT);
  o += rect(160, 30, 116, 82, '#12121a', O, 6, LIGHT);
  o += `<path d="${LETTERS[S.letter]}" transform="translate(212,73)" fill="none" stroke="${LIGHT}" stroke-width="${L}" stroke-linejoin="round" stroke-linecap="round"/>`;
  const bars = shows('battery') ? BATTERY_BARS[S.show.battery!] : 3;
  o += rect(238, 37, 28, 14, 'none', D, 2, LIGHT) + rect(266, 41, 3, 6, LIGHT, 0);
  for (let k = 0; k < 3; k++) o += rect(241 + k * 8.2, 40, 6, 8, k < bars ? LIGHT : 'none', k < bars ? 0 : D, 1, LIGHT);
  // sketchbook, open, in front of her
  o += path('M98,136 L138,134 L138,178 L96,180 Z', PAGE, O, INK);
  o += path('M138,134 L180,136 L182,180 L138,178 Z', PAGE, O, INK);
  o += path('M106,168 q6,-22 14,-8 q6,10 12,-12', 'none', D, '#8a8494');
  const n = shows('sketch') ? SKETCH_STROKES[S.show.sketch!] : 11;
  for (let k = 0; k < n; k++) {
    const col = k % 4, row = Math.floor(k / 4);
    const x = 143 + col * 6.6, y = 140 + row * 9;
    o += line(x, y + 7, x + 3, y, D, '#4a4552');
  }
  // tumbler of coffee on a steel davara
  o += `<ellipse cx="206" cy="183" rx="15" ry="4.5" fill="${STEEL}" ${st(D, LIGHT)}/>`;
  o += path('M196,143 L216,143 L214,182 L198,182 Z', '#5a5277', O, LIGHT);
  const top = shows('coffee') ? COFFEE_TOP[S.show.coffee!] : 160;
  const xl = 196 + ((top - 143) / 39) * 2, xr = 216 - ((top - 143) / 39) * 2;
  o += path(`M${f(xl + 1.5)},${top} L${f(xr - 1.5)},${top} L212.6,180.5 L199.4,180.5 Z`, '#a0703f', 0) + line(xl + 1.5, top, xr - 1.5, top, D, LIGHT);
  o += line(xr + 3, top, xr + 8, top, D, LIGHT); // the small tick at the level
  // mosquito coil on a steel plate, seen from above
  o += `<ellipse cx="258" cy="197" rx="37" ry="20" fill="${STEEL}" ${st(O, LIGHT)}/>`;
  const turns = shows('coil') ? COIL_TURNS[S.show.coil!] : 3;
  const TOT = 3.5, r1 = 31;
  o += path(spiral(258, 196, 4, r1, TOT, turns, TOT, 0.55), 'none', D, '#c7c0c4', thumb ? '' : ' stroke-dasharray="3 3"');
  o += path(spiral(258, 196, 4, r1, TOT, 0, turns, 0.55), 'none', O, '#8fd19c');
  const er = 4 + ((r1 - 4) * turns) / TOT, ea = turns * Math.PI * 2;
  o += circ(258 + Math.cos(ea) * er, 196 + Math.sin(ea) * er * 0.55, thumb ? 3.5 : 2.5, '#ff9a5c', 0);
  // blockers
  if (!shows('battery')) o += `<g transform="rotate(6 254 46)">${rect(232, 30, 42, 34, TURMERIC, D, 2, LIGHT)}${path('M262,64 L274,52 L262,52 Z', '#c9871f', 0)}</g>`;
  if (!shows('coil')) {
    o += rect(214, 150, 84, 72, TEAL, O, 3, LIGHT) + rect(214, 158, 84, 8, '#226e6a', 0);
    o += caFinal(256, 194, thumb);
  }
  if (stretch) {
    o += path('M90,134 L188,132 L192,188 L88,192 Z', TEAL, O, LIGHT) + rect(92, 140, 96, 7, '#226e6a', 0);
    o += caFinal(157, 172, thumb, 58);
  }
  o += divya(lean ? 'lean' : stretch ? 'stretch' : 'back', elbow, O, D);
  return o;
}

/** The CA FINAL title: the same text in the stills and the composite (a little larger in the composite). */
function caFinal(x: number, y: number, thumb: boolean, w = 74): string {
  const fit = (n: number) => ` textLength="${n}" lengthAdjust="spacingAndGlyphs"`;
  return thumb
    ? text(x, y + 2, 'CA FINAL', 19, { anchor: 'middle', weight: 800, fill: LIGHT, extra: fit(w) })
    : text(x, y, 'CA FINAL', 13, { anchor: 'middle', weight: 800, fill: LIGHT, extra: w < 66 ? fit(w) : '' });
}

function divya(pose: 'back' | 'lean' | 'stretch', elbow: boolean, O: number, D: number): string {
  let o = '';
  const sleeve = (d: string) => path(d, BLUE, O, LIGHT);
  const head = (x: number, y: number, r: number) =>
    circ(x - r + 1, y + 2, 4, SKIN_D, D, LIGHT) + circ(x + r - 1, y + 2, 4, SKIN_D, D, LIGHT) + circ(x, y, r, HAIR, O, LIGHT) +
    circ(x, y + r - 1, 5.5, HAIR, D, LIGHT) + line(x - r + 1, y - 4, x - r - 4, y - 7, D, LIGHT) + line(x + r - 1, y - 4, x + r + 4, y - 7, D, LIGHT);
  // raised right elbow (hand on her head), the sleeve in front of the tumbler
  const elbowUp = (sx: number, sy: number, hx: number, hy: number) =>
    sleeve(`M${sx - 10},${sy} L188,176 Q186,150 196,138 Q206,128 220,132 Q230,138 226,154 L218,188 L${sx + 14},${sy + 4} Z`) +
    sleeve(`M204,136 Q214,130 222,140 L${hx + 6},${hy + 6} L${hx - 4},${hy - 6} Z`) + circ(hx, hy, 6, SKIN_D, D, LIGHT);
  const hood = (x: number, y: number) => `<ellipse cx="${x}" cy="${y}" rx="21" ry="7" fill="#3d5d8c" ${st(D, LIGHT)}/>`;
  if (pose === 'lean') {
    o += path('M88,224 L100,190 Q110,172 134,170 L172,170 Q196,172 204,190 L216,224 Z', BLUE, O, LIGHT);
    o += hood(153, 175);
    o += head(153, 154, 20);
    if (elbow) o += elbowUp(192, 186, 162, 142);
  } else if (pose === 'back') {
    o += path('M94,226 L100,216 Q108,206 126,205 L174,205 Q192,206 200,216 L206,226 Z', BLUE, O, LIGHT);
    o += hood(150, 208);
    o += head(150, 190, 18);
    if (elbow) o += elbowUp(190, 210, 170, 182);
  } else {
    // stretching: she has stood up in front of the window, seen from behind, elbows out and hands up
    // (the 'cactus' stretch); her upper arms and shoulders hide the whole road through the lower window
    const limb = (d: string, w: number) =>
      `<path d="${d}" fill="none" stroke="${LIGHT}" stroke-width="${f(w + 2 * O)}" stroke-linejoin="round" stroke-linecap="round"/>` +
      `<path d="${d}" fill="none" stroke="${BLUE}" stroke-width="${f(w)}" stroke-linejoin="round" stroke-linecap="round"/>`;
    o += limb('M42,106 L10,103 L18,56', 20) + limb('M104,106 L136,103 L128,56', 20);
    for (const [hx, hy, k] of [[18, 46, -1], [128, 46, 1]] as const) {
      o += path(`M${hx - 7},${hy + 8} L${hx - 7},${hy - 4} Q${hx},${hy - 11} ${hx + 7},${hy - 4} L${hx + 7},${hy + 8} Z`, SKIN_D, D, LIGHT);
      o += line(hx - 7 * k, hy + 2, hx - 11 * k, hy - 3, D, LIGHT); // thumb
    }
    o += path('M22,222 L24,114 Q26,98 46,96 L100,96 Q120,98 122,114 L124,222 Z', BLUE, O, LIGHT);
    o += path('M73,130 L73,222', 'none', D, '#3d5d8c'); // back seam
    o += `<ellipse cx="73" cy="98" rx="19" ry="6" fill="#3d5d8c" ${st(D, LIGHT)}/>`;
    o += head(73, 79, 16);
  }
  return o;
}

function timelapseScene(): string {
  const s = 0.48, tw = 300 * s, th = 220 * s, gap = 8;
  const H = Math.ceil(2 + 4 * th + 3 * gap + 2);
  let o = rect(0, 0, 300, H, '#12121a', 0);
  STILLS.forEach((_, i) => {
    const col = i % 2, row = Math.floor(i / 2);
    const x = i === 6 ? (300 - tw) / 2 : 2 + col * (tw + gap), y = 2 + row * (th + gap);
    o += `<g transform="translate(${f(x)},${f(y)}) scale(${s})">${still(i, true)}</g>`;
    // still number, as in the gallery and the timelapse_1..7 stills
    o += rect(x + 2, y + 2, 17, 17, '#12121a', 1.5, 4, LIGHT) + text(x + 10.5, y + 15.5, String(STILLS[i].pos), 13, { anchor: 'middle', weight: 800, fill: LIGHT });
  });
  return svg(H, o);
}

/* ------------------------------------------------------------------ story: register_stub (300x200) */

/** 5x7 capital hand (as tools/puzzle-checks/two-loops-v8.ts); the tear runs between rows 3 and 4. */
const SCRAWL = 'JAYA';
function scrawlBottom(ch: string, x: number, top: number, c: number): string {
  // pen strokes for the part of each capital below the tear (rows 3-6 of the 5x7 hand)
  const X = (k: number) => x + k * c, Y = (row: number) => top + (row - 3) * c;
  const pen = (d: string) => path(d, 'none', 3, '#2b4fa0');
  if (ch === 'J') return pen(`M${X(3.5)},${Y(3)} L${X(3.4)},${Y(5.6)} Q${X(3)},${Y(6.9)} ${X(1.6)},${Y(6.7)} Q${X(0.4)},${Y(6.4)} ${X(0.6)},${Y(5.4)}`);
  if (ch === 'A') return pen(`M${X(0.5)},${Y(3)} L${X(0.6)},${Y(6.9)} M${X(4.5)},${Y(3)} L${X(4.4)},${Y(6.9)} M${X(0.3)},${Y(3.6)} L${X(4.7)},${Y(3.4)}`);
  if (ch === 'Y') return pen(`M${X(2.5)},${Y(3)} L${X(2.6)},${Y(6.9)}`);
  return '';
}

function zigzag(x1: number, x2: number, y: number, tooth: number, h: number): string {
  let d = `M${x1},${y}`;
  for (let x = x1, k = 0; x < x2; x += tooth / 2, k++) d += ` L${f(Math.min(x + tooth / 2, x2))},${f(k % 2 ? y : y + h)}`;
  return d;
}

function registerStubStory(): string {
  let o = rect(0, 0, 300, 200, '#7a5238', 0);
  for (let y = 12; y < 200; y += 22) o += path(`M0,${y} q75,-6 150,0 t150,0`, 'none', 1.5, '#6a4630');
  // the register page beneath
  o += `<g transform="rotate(-2 150 110)">`;
  o += rect(12, 22, 276, 186, SKY, 3, 3);
  for (let y = 40; y < 205; y += 16) o += line(16, y, 284, y, 1.5, '#cfdbe6');
  // the stub, its top a machine zigzag torn through the lower half of a printed lotus
  const ZY = 50;
  const zz = zigzag(24, 276, ZY, 10, 5);
  o += path(`${zz} L276,196 L24,196 Z`, '#f3e6c8', 3);
  o += path(`M30,${ZY + 34} L30,${ZY + 140} L270,${ZY + 140} L270,${ZY + 34}`, 'none', 1.5, '#5b78b0');
  // lower half of the lotus, cut by the tear
  const lx = 62;
  o += path(`M${lx - 22},${ZY + 6} Q${lx - 18},${ZY + 20} ${lx},${ZY + 22} Q${lx + 18},${ZY + 20} ${lx + 22},${ZY + 6}`, 'none', 1.5, '#5b78b0');
  o += path(`M${lx - 12},${ZY + 5} Q${lx - 8},${ZY + 17} ${lx},${ZY + 18} Q${lx + 8},${ZY + 17} ${lx + 12},${ZY + 5}`, '#dfe6f2', 1.5, '#5b78b0');
  o += path(`M${lx - 26},${ZY + 26} Q${lx},${ZY + 34} ${lx + 26},${ZY + 26}`, 'none', 1.5, '#5b78b0');
  // the bottom halves of four capitals: the scrawl
  [...SCRAWL].forEach((ch, i) => (o += scrawlBottom(ch, 120 + i * 36, ZY + 4, 6)));
  // printed fields, filled by hand
  const P = { font: MONO, weight: 700, fill: '#2a3f6e' };
  const Hd = { font: SANS, weight: 600, fill: '#2b4fa0', extra: ' font-style="italic"' };
  o += text(40, 106, 'FEMALE WARD 7', 13, P) + text(166, 106, 'TIME', 13, P) + text(206, 106, '12:55 AM', 15, Hd);
  o += text(40, 134, 'Relation:', 13, P) + text(120, 134, 'granddaughter', 15, Hd);
  o += text(40, 162, 'Phone:', 13, P) + line(96, 163, 200, 163, 1.5, '#5b78b0', ' stroke-dasharray="2 4"');
  o += text(40, 186, 'ATTENDER STUB', 13, { font: MONO, weight: 700, fill: '#5b78b0' });
  // matron's tea ring
  o += `<circle cx="236" cy="160" r="26" fill="none" stroke="#a0703f" stroke-opacity="0.55" stroke-width="4" stroke-dasharray="120 14"/>`;
  o += `<circle cx="236" cy="160" r="21" fill="none" stroke="#a0703f" stroke-opacity="0.3" stroke-width="1.5"/>`;
  o += `</g>`;
  // phone-photo corners
  o += path('M6,20 L6,6 L20,6 M280,6 L294,6 L294,20 M294,180 L294,194 L280,194 M20,194 L6,194 L6,180', 'none', 3, LIGHT);
  return svg(200, o);
}

/* ------------------------------------------------------------------ story: ward_noon (300x200) */

function wardNoonStory(): string {
  const MAROON = '#7a2333', GREY = '#9a9095', SKIN_P = '#c98f5f', SHEET = '#fbf6ef', BLANKET = '#c9d5ea';
  let o = rect(0, 0, 300, 200, WALL, 0);
  o += rect(0, 162, 300, 38, SHADOW, 0) + line(0, 162, 300, 162, 3);
  // window, hostel blue frame, noon outside
  o += rect(204, 14, 86, 86, '#eaf1f2', 3, 3);
  o += path('M208,100 q8,-22 22,-14 q10,-18 26,-6 q14,-14 28,4 L286,100 Z', '#5e9c6b', 1.5);
  o += line(247, 16, 247, 98, 4, BLUE) + line(206, 57, 288, 57, 4, BLUE);
  o += rect(204, 14, 86, 86, 'none', 4, 3, BLUE) + rect(204, 14, 86, 86, 'none', 1.5, 3);
  o += rect(198, 100, 98, 6, SHADOW, 3, 2);
  // ward plaque and a wall clock at noon
  o += rect(18, 20, 124, 26, BLUE, 3, 4) + text(80, 38, 'FEMALE WARD 7', 13, { anchor: 'middle', font: MONO, weight: 700, fill: LIGHT });
  o += circ(166, 34, 13, SKY, 3) + line(166, 34, 166, 25, 3) + line(166, 34, 166, 27, 1.5) + circ(166, 34, 1.5, INK, 0);
  // drip stand by the window
  o += line(270, 30, 270, 180, 3) + path('M256,186 L270,178 L284,186', 'none', 3);
  o += line(264, 30, 276, 30, 3);
  o += path('M262,34 L278,34 L278,60 Q278,66 270,66 Q262,66 262,60 Z', '#e9eef0', 3) + line(264, 48, 276, 48, 1.5, '#9aa7ad');
  o += path('M270,66 Q268,96 214,104', 'none', 1.5);
  // bed: steel frame, mattress, pillows
  o += rect(240, 82, 10, 96, '#b9c0c6', 3, 2);
  o += line(84, 140, 84, 180, 3) + line(232, 140, 232, 180, 3);
  o += rect(70, 126, 172, 18, SHEET, 3, 4);
  o += path('M206,94 Q236,88 240,100 L240,128 L200,128 Z', SHEET, 3);
  // Paati, sitting up: maroon saree, grey bun, eyebrows raised, a steel tumbler
  o += path('M168,128 L172,104 Q176,96 190,96 Q206,96 210,104 L214,128 Z', MAROON, 3);
  o += path('M176,100 Q190,112 206,98', 'none', 1.5, '#e3a23b'); // saree border
  o += circ(209, 76, 7, GREY, 3); // low bun behind
  o += circ(192, 78, 15, SKIN_P, 3);
  o += path('M177,74 Q178,60 194,61 Q208,62 207,74 Q200,66 186,66 Q180,68 177,74 Z', GREY, 3);
  o += circ(186, 80, 2, INK, 0) + circ(197, 80, 2, INK, 0);
  o += path('M181,76 q3,-4 7,-3 M195,73 q4,-1 7,3', 'none', 1.5); // eyebrows, raised
  o += path('M188,87 q4,2 8,0', 'none', 1.5);
  o += path('M180,90 Q192,108 204,90', 'none', 1.5, '#8d96a0'); // glasses chain
  o += rect(186, 100, 12, 5, 'none', 1.5, 2);
  o += path('M170,104 Q160,108 160,114', 'none', 3) + circ(158, 114, 4, SKIN_P, 1.5);
  o += path('M150,104 L162,104 L160,122 L152,122 Z', '#c7cdd2', 3) + line(151, 108, 161, 108, 1.5, '#8d96a0');
  // blanket over her lap
  o += path('M120,124 Q160,114 214,120 L240,124 L240,146 L120,146 Z', BLANKET, 3);
  o += path('M150,132 l10,0 M188,130 l12,2 M218,134 l10,0', 'none', 1.5, '#8fa3c4');
  // one blue slipper under the bed
  o += `<ellipse cx="150" cy="182" rx="15" ry="6" fill="#3f7cc4" ${st(3)}/>` + path('M142,182 L150,177 L158,182', 'none', 3, '#9fc0e6');
  // Kannu on a stool, seen from behind
  o += path('M64,200 L64,182 M116,200 L116,182', 'none', 3);
  o += `<ellipse cx="90" cy="180" rx="30" ry="7" fill="${TURMERIC}" ${st(3)}/>`;
  o += path('M66,178 L70,146 Q74,136 90,136 Q106,136 110,146 L114,178 Z', TEAL, 3);
  o += circ(90, 122, 15, '#1d1418', 3);
  o += circ(76, 124, 3.5, '#a86f47', 1.5);
  return svg(200, o);
}

export const art: Record<string, string> = {
  register_stub: registerStubStory(),
  ward_noon: wardNoonStory(),
  timelapse: timelapseScene(),
  ...Object.fromEntries(STILLS.map((x, i) => [`timelapse_${x.pos}`, `<svg viewBox="0 0 300 220" xmlns="http://www.w3.org/2000/svg">${still(i, false)}</svg>`])),
  tracker: trackerScene(),
  wardcall: wardcallScene(),
  caller_id: callerIdStory(),
  bp_file: bpFileStory(),
};
