/**
 * Proves the grid puzzles of the case "Two Loops" (docs/story-bible.md) are sound.
 * Run: npx tsx tools/puzzle-checks/two-loops.ts
 */
import { countNonogram, countTracks, readGrille } from '../../src/puzzles/solvers';
import { getLogic } from '../../src/puzzles/logic';

let failed = false;
const ok = (name: string, cond: boolean, info = '') => {
  console.log(`${cond ? 'PASS' : 'FAIL'}  ${name}${info ? '  ' + info : ''}`);
  if (!cond) failed = true;
};

/* 1. kolam (rotate): every closed picture reachable by turning ANY tile */
{
  const sol = [['SE', 'EW', 'SW', ''], ['NS', 'SE', 'NESW', 'SW'], ['NE', 'NESW', 'NW', 'NS'], ['', 'NE', 'EW', 'NW']];
  const norm = (t: string) => t.split('').sort().join('');
  const rot = (t: string, k: number) => {
    const m: Record<string, string> = { N: 'E', E: 'S', S: 'W', W: 'N' };
    let s = t;
    for (let i = 0; i < k; i++) s = s.split('').map((c) => m[c]).join('');
    return norm(s);
  };
  const start = [1, 0, 3, 0, 1, 2, 0, 1, 0, 0, 3, 0, 0, 3, 0, 2];
  const cells: [number, number][] = [];
  for (let r = 0; r < 4; r++) for (let c = 0; c < 4; c++) cells.push([r, c]);
  const g: string[][] = [[], [], [], []];
  const pics = new Set<string>();
  const rec = (i: number) => {
    if (i === 16) return void pics.add(g.flat().join('|'));
    const [r, c] = cells[i];
    for (const t of new Set([0, 1, 2, 3].map((k) => rot(sol[r][c], k)))) {
      if ((r === 0 && t.includes('N')) || (c === 0 && t.includes('W')) || (r === 3 && t.includes('S')) || (c === 3 && t.includes('E'))) continue;
      if (c > 0 && g[r][c - 1].includes('E') !== t.includes('W')) continue;
      if (r > 0 && g[r - 1][c].includes('S') !== t.includes('N')) continue;
      g[r][c] = t;
      rec(i + 1);
    }
  };
  rec(0);
  ok('kolam: exactly one closed picture even if every tile turns', pics.size === 1 && [...pics][0] === sol.flat().map(norm).join('|'));
  const startPic = cells.map(([r, c], i) => rot(sol[r][c], start[i])).join('|');
  ok('kolam: start position is not already solved', startPic !== sol.flat().map(norm).join('|'));
  ok('kolam: logic check', getLogic('rotate').check!({ rows: 4, cols: 4, image: { w: 400, h: 400, body: '' }, start }).length === 0);
}

/* 2. sweets (nonogram 8x8): a key */
{
  const rowClues = [[6], [2, 2], [1, 2, 1], [2, 2], [6], [2], [4], [2]];
  const colClues = [[3], [2, 2], [1, 1], [1, 1, 4], [1, 1, 4], [1, 1, 1], [2, 2, 1], [3]];
  ok('sweets: nonogram has exactly one solution', countNonogram(rowClues, colClues) === 1);
  ok('sweets: logic check', getLogic('nonogram').check!({ rowClues, colClues }).length === 0);
}

/* 4. notes (grille 6x6): four readings; the story's question picks PAY SELVAM */
{
  const letters = ['DPRANI', 'ILAVAV', 'YIYSSA', 'EQNLFU', 'EIVOCA', 'ARESTM'];
  const holes: [number, number][] = [[0, 1], [1, 4], [2, 0], [2, 4], [3, 0], [3, 3], [4, 2], [4, 5], [5, 5]];
  const want = ['PAYSELVAM', 'RAVINOCAR', 'DIVYAQUIT', 'NILASFEES'];
  want.forEach((w, t) => ok(`notes: turn ${t} reads ${w}`, readGrille(letters, holes, t) === w));
  ok('notes: logic check (holes cover every cell once)', getLogic('grille').check!({ letters, holes }).length === 0);
  ok('notes: no culprit name anywhere in the letters or readings', !/JAYA/.test(letters.join('') + want.join('')));
  ok('notes: answer is at most 12 letters', 'PAYSELVAM'.length <= 12);
}

/* 5. practice (pick): count the lines in each page of Selvam's book */
{
  type G = string[][];
  const opp: Record<string, string> = { N: 'S', S: 'N', E: 'W', W: 'E' };
  const step: Record<string, [number, number]> = { N: [-1, 0], S: [1, 0], E: [0, 1], W: [0, -1] };
  const pairs = (t: string): [string, string][] => (t === 'NESW' ? [['N', 'S'], ['E', 'W']] : t.length === 2 ? [[t[0], t[1]]] : []);
  /** Strands on a page: closed loops and open lines. A cross tile passes straight through. */
  const lines = (g: G) => {
    const R = g.length, C = g[0].length, seen = new Set<string>();
    const key = (r: number, c: number, p: string[]) => `${r},${c},${[...p].sort().join('')}`;
    const walk = (r: number, c: number, e: string): 'loop' | 'end' => {
      for (;;) {
        const nr = r + step[e][0], nc = c + step[e][1];
        if (nr < 0 || nr >= R || nc < 0 || nc >= C) return 'end';
        const p = pairs(g[nr][nc]).find((q) => q.includes(opp[e]));
        if (!p) return 'end';
        if (seen.has(key(nr, nc, p))) return 'loop';
        seen.add(key(nr, nc, p));
        e = p[0] === opp[e] ? p[1] : p[0];
        r = nr; c = nc;
      }
    };
    let loops = 0, open = 0;
    for (let r = 0; r < R; r++) for (let c = 0; c < C; c++) for (const p of pairs(g[r][c])) {
      if (seen.has(key(r, c, p))) continue;
      seen.add(key(r, c, p));
      if (walk(r, c, p[1]) === 'loop') loops++;
      else { walk(r, c, p[0]); open++; }
    }
    return { loops, open };
  };
  const X = 'NESW', _ = '';
  const pages: Record<string, { g: G; one: boolean }> = {
    p_sat: { one: true, g: [[_, 'ES', 'SW', _], ['ES', X, X, 'SW'], ['NE', 'NW', 'NE', 'NW']] },
    p_sun: { one: true, g: [['ES', 'SW', 'ES', 'SW'], ['NE', X, X, 'NW'], [_, 'NE', 'NW', _]] },
    p_mon: { one: true, g: [['ES', 'SW', 'ES', 'SW'], ['NE', X, X, 'NW'], ['ES', X, X, 'SW'], ['NE', 'NW', 'NE', 'NW']] },
    p_tue: { one: true, g: [[_, 'ES', 'EW', 'SW'], ['ES', X, 'SW', 'NS'], ['NE', X, X, 'NW'], [_, 'NE', 'NW', _]] },
    p_wed: { one: true, g: [['ES', 'SW', _, _], ['NE', X, 'SW', _], ['ES', X, X, 'SW'], ['NE', 'NW', 'NE', 'NW']] },
    p_today: { one: false, g: [['ES', 'EW', 'SW', _], ['NS', 'ES', X, 'SW'], ['NE', X, 'NW', 'NS'], [_, 'NE', 'EW', 'NW']] },
    p_mar: { one: false, g: [[_, 'ES', 'SW', _], ['ES', X, X, 'SW'], ['NE', X, X, 'NW'], [_, 'NE', 'NW', _]] },
    p_apr: { one: false, g: [[_, 'ES', 'SW', _], ['ES', X, X, 'SW'], ['NE', 'NW', 'NE', _]] },
  };
  for (const [id, { g, one }] of Object.entries(pages)) {
    const L = lines(g);
    const isOne = L.loops === 1 && L.open === 0;
    ok(`practice: ${id} ${one ? 'is one closed line' : 'breaks the rule'}`, isOne === one, `loops ${L.loops}, open ${L.open}`);
  }
  ok('practice: p_mar is two loops', lines(pages.p_mar.g).loops === 2 && lines(pages.p_mar.g).open === 0);
  ok('practice: p_apr is one line with loose ends', lines(pages.p_apr.g).loops === 0 && lines(pages.p_apr.g).open === 1);
  const door = [['SE', 'EW', 'SW', ''], ['NS', 'SE', 'NESW', 'SW'], ['NE', 'NESW', 'NW', 'NS'], ['', 'NE', 'EW', 'NW']].map((r) => r.map((t) => t.split('').sort().join('')));
  ok('practice: TODAY page is the doorstep kolam (two loops)', JSON.stringify(pages.p_today.g.map((r) => r.map((t) => t.split('').sort().join('')))) === JSON.stringify(door) && lines(pages.p_today.g).loops === 2);
}

/* 7. wardcall (code): seven-segment elimination */
{
  const SEG: Record<string, string> = { '0': 'abcdef', '1': 'bc', '2': 'abdeg', '3': 'abcdg', '4': 'bcfg', '5': 'acdfg', '6': 'acdefg', '7': 'abc', '8': 'abcdefg', '9': 'abcdfg' };
  const lit = ['b', 'af', 'ade', 'bf', 'bc', 'dg'];
  const list = { Enquiry: '152414', Casualty: '152467', 'Female Ward 7': '156903', Pharmacy: '172915' };
  const fits = Object.entries(list).filter(([, n]) => n.split('').every((d, i) => [...lit[i]].every((s) => SEG[d].includes(s))));
  ok('wardcall: only one listed number fits the lit segments', fits.length === 1 && fits[0][1] === '156903', fits.map((f) => f[0]).join());
}

/* 8. tracker (path 7x7) */
{
  const spec = {
    rows: 7, cols: 7,
    rowCounts: [1, 2, 1, 6, 3, 6, 2],
    colCounts: [2, 5, 3, 2, 3, 3, 3],
    start: [5, 3] as [number, number],
    end: [0, 0] as [number, number],
    blocked: [[2, 0], [2, 2], [2, 3], [2, 4], [2, 6], [4, 5]] as [number, number][],
  };
  ok('tracker: exactly one route', countTracks(spec) === 1);
  ok('tracker: logic check', getLogic('path').check!(spec).length === 0);
  const route = [[5, 3], [5, 4], [6, 4], [6, 5], [5, 5], [5, 6], [4, 6], [3, 6], [3, 5], [3, 4], [3, 3], [3, 2], [4, 2], [5, 2], [5, 1], [4, 1], [3, 1], [2, 1], [1, 1], [1, 0], [0, 0]];
  const rc = Array(7).fill(0), cc = Array(7).fill(0);
  route.forEach(([r, c]) => (rc[r]++, cc[c]++));
  ok('tracker: written route matches the counts', rc.join() === spec.rowCounts.join() && cc.join() === spec.colCounts.join());
  ok('tracker: route never enters the lane (r4c4) or the Thanjavur road (r6c0)', !route.some(([r, c]) => (r === 4 && c === 4) || (r === 6 && c === 0)));
}

/* 10. whose_hand (board): hotspots fit the card, are big enough and spaced; the kolam needs a quarter turn */
{
  type Spot = [string, number, number, number, number];
  const cards: Record<string, Spot[]> = {
    bus_stand: [['charging_board', 14, 60, 70, 56], ['ticket', 14, 150, 76, 56], ['fare_book', 236, 24, 50, 44], ['auto_sticker', 200, 90, 44, 44], ['auto_floor', 196, 156, 76, 46]],
    lane_chat: [['msg_tin', 62, 20, 226, 46], ['msg_police', 62, 78, 150, 40], ['avatar_divya', 10, 130, 40, 40], ['msg_q', 62, 130, 90, 40]],
    tank_lane: [['wall_kolam', 14, 30, 70, 50], ['banner', 96, 20, 190, 40], ['neem_car', 196, 96, 90, 60], ['mandapam', 14, 150, 80, 60], ['gate_chappals', 108, 168, 56, 42]],
    doorstep: [['step_kolam', 60, 30, 150, 130], ['threshold', 60, 172, 140, 40], ['slipper_corner', 222, 160, 64, 50]],
    chit_notice: [['notice_sheet', 70, 16, 160, 130], ['tear_strips', 70, 158, 160, 50]],
    jaya_car: [['mirror_jasmine', 120, 2, 50, 40], ['sticker', 118, 54, 48, 44], ['slip', 118, 110, 48, 40], ['passenger_seat', 20, 92, 84, 56], ['footwell', 20, 162, 84, 48], ['cup_holder', 120, 164, 48, 46]],
    jaya_status: [['status_banner', 30, 20, 240, 40], ['status_gate', 24, 74, 64, 80], ['status_car', 190, 100, 84, 56], ['status_text', 24, 168, 252, 44]],
  };
  const gap = (a: Spot, b: Spot) => Math.max(b[1] - (a[1] + a[3]), a[1] - (b[1] + b[3]), b[2] - (a[2] + a[4]), a[2] - (b[2] + b[4]));
  let fine = true;
  for (const [card, spots] of Object.entries(cards)) {
    for (const s of spots) if (s[3] < 40 || s[4] < 40 || s[1] < 0 || s[2] < 0 || s[1] + s[3] > 300 || s[2] + s[4] > 220) { fine = false; console.log('   bad size/bounds', card, s[0]); }
    for (let i = 0; i < spots.length; i++) for (let j = i + 1; j < spots.length; j++) if (gap(spots[i], spots[j]) < 12) { fine = false; console.log('   too close', card, spots[i][0], spots[j][0]); }
  }
  ok('board: every hotspot is at least 40 units, inside its 300x220 card and 12 apart', fine);
  const locks = [
    { piece: 'two_loops', card: 'jaya_car', spot: 'sticker', turns: [1, 3] },
    { piece: 'attender_stub', card: 'jaya_car', spot: 'slip', turns: [0] },
    { piece: 'divya_home', card: 'jaya_status', spot: 'status_car', turns: [0] },
    { piece: 'gone_before_dawn', card: 'jaya_car', spot: 'footwell', turns: [3] },
  ];
  ok('board: four locks, each on a hotspot that exists', locks.length === 4 && locks.every((l) => cards[l.card].some((s) => s[0] === l.spot)));
  // The kolam picture turned: the sticker is the doorstep kolam turned a quarter.
  const door = [['ES', 'EW', 'SW', ''], ['NS', 'ES', 'NESW', 'SW'], ['NE', 'NESW', 'NW', 'NS'], ['', 'NE', 'EW', 'NW']];
  const m: Record<string, string> = { N: 'E', E: 'S', S: 'W', W: 'N' };
  const rotTile = (t: string) => t.split('').map((c) => m[c]).sort().join('');
  const rotGrid = (g: string[][]) => g[0].map((_, c) => g.map((row) => row[c]).reverse()).map((row) => row.map(rotTile));
  const norm = (g: string[][]) => JSON.stringify(g.map((r) => r.map((t) => t.split('').sort().join(''))));
  const t1 = rotGrid(door), t2 = rotGrid(t1), t3 = rotGrid(t2);
  ok('board: the kolam turned a quarter is a different picture (turn matters)', norm(t1) !== norm(door));
  ok('board: turns 1 and 3 give the same picture, so both lock', norm(t1) === norm(t3) && norm(t2) === norm(door));
}

process.exit(failed ? 1 : 0);
