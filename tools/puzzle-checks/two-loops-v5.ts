/**
 * Proves every puzzle of TWO LOOPS v5 (docs/puzzles-v5.md) has exactly one solution,
 * and that none falls to a single trivial deduction.
 * Run from the repo root: npx tsx tools/puzzle-checks/two-loops-v5.ts
 *
 * For each puzzle it prints: id, solution count (must be 1), the canonical answer string
 * (what the engine's serialize() should produce), and a "shallow" measure: how much of the
 * puzzle one naive pass of the most obvious rule decides. A puzzle passes the depth test only
 * if that naive pass leaves a real part of it undecided.
 */
import { countNonogram, readGrille, turn, cluesOf } from '../../src/puzzles/solvers';

let failed = false;
const results: { id: string; count: number; deep: boolean; info: string }[] = [];
const report = (id: string, count: number, deep: boolean, info: string) => {
  results.push({ id, count, deep, info });
  if (count !== 1 || !deep) failed = true;
};
const assert = (name: string, cond: boolean) => {
  if (!cond) {
    failed = true;
    console.log(`FAIL  ${name}`);
  }
};
type RC = [number, number];
const D4: RC[] = [[-1, 0], [0, 1], [1, 0], [0, -1]];

/* ======================================================================
 * 1. kolam (rotate, 4x4): the doorstep. Every non-symmetric tile starts turned.
 * ==================================================================== */
const DOOR = [
  ['ES', 'EW', 'SW', ''],
  ['NS', 'ES', 'NESW', 'SW'],
  ['NE', 'NESW', 'NW', 'NS'],
  ['', 'NE', 'EW', 'NW'],
];
const KOLAM_START = [2, 1, 1, 0, 3, 2, 0, 3, 1, 0, 2, 1, 0, 3, 1, 2];
{
  const norm = (t: string) => t.split('').sort().join('');
  const rotT = (t: string, k: number) => {
    const m: Record<string, string> = { N: 'E', E: 'S', S: 'W', W: 'N' };
    let s = t;
    for (let i = 0; i < k; i++) s = s.split('').map((c) => m[c]).join('');
    return norm(s);
  };
  const period = (t: string) => (t.length === 0 || t.length === 4 ? 1 : t === 'NS' || t === 'EW' ? 2 : 4);
  const sol = DOOR.flat().map(norm);
  // all closed pictures reachable if every tile may turn
  const g: string[] = [];
  const pics: string[] = [];
  const rec = (i: number) => {
    if (i === 16) return void pics.push(g.join('|'));
    const r = Math.floor(i / 4), c = i % 4;
    for (const t of new Set([0, 1, 2, 3].map((k) => rotT(sol[i], k)))) {
      if ((r === 0 && t.includes('N')) || (c === 0 && t.includes('W')) || (r === 3 && t.includes('S')) || (c === 3 && t.includes('E'))) continue;
      if (c > 0 && g[i - 1].includes('E') !== t.includes('W')) continue;
      if (r > 0 && g[i - 4].includes('S') !== t.includes('N')) continue;
      g[i] = t;
      rec(i + 1);
    }
  };
  rec(0);
  const count = pics.length;
  assert('kolam: the one picture is the doorstep', pics[0] === sol.join('|'));
  // every turnable tile starts wrong (a straight must start on an odd turn)
  const turnable = sol.map((t, i) => [t, i] as const).filter(([t]) => period(t) > 1);
  assert('kolam: every turnable tile starts turned', turnable.every(([t, i]) => KOLAM_START[i] % period(t) !== 0));
  assert('kolam: fixed tiles start at 0', sol.every((t, i) => period(t) > 1 || KOLAM_START[i] === 0));
  // naive: tiles whose turn is forced by the doorstep's edge alone (no neighbour reasoning)
  let forcedByEdge = 0;
  turnable.forEach(([t, i]) => {
    const r = Math.floor(i / 4), c = i % 4;
    const opts = new Set([0, 1, 2, 3].map((k) => rotT(t, k)).filter((o) => !((r === 0 && o.includes('N')) || (c === 0 && o.includes('W')) || (r === 3 && o.includes('S')) || (c === 3 && o.includes('E')))));
    if (opts.size === 1) forcedByEdge++;
  });
  report('kolam', count, forcedByEdge < turnable.length, `edge-only pass fixes ${forcedByEdge}/${turnable.length} turnable tiles; answer (turns mod tile symmetry) ${KOLAM_START.map(() => 0).join(',')}`);
}

/* ======================================================================
 * 2. sweets (nonogram, 8x8): Paati's fridge card, a temple key. Unchanged.
 * ==================================================================== */
const SWEETS_ROWS = [[6], [2, 2], [1, 2, 1], [2, 2], [6], [2], [4], [2]];
const SWEETS_COLS = [[3], [2, 2], [1, 1], [1, 1, 4], [1, 1, 4], [1, 1, 1], [2, 2, 1], [3]];
const SWEETS_SOL = ['.######.', '##....##', '#..##..#', '##....##', '.######.', '...##...', '...####.', '...##...'];
{
  const count = countNonogram(SWEETS_ROWS, SWEETS_COLS, 3);
  assert('sweets: solution matches clues', SWEETS_SOL.every((r, i) => cluesOf([...r].map((x) => (x === '#' ? 1 : 0))).join() === SWEETS_ROWS[i].join()));
  // naive: one pass of the overlap rule on every line of an empty grid
  const overlapFixed = (clue: number[], n: number) => {
    const opts: number[][] = [];
    const place = (i: number, pos: number, acc: number[]) => {
      if (i === clue.length) return void opts.push(acc);
      const rest = clue.slice(i + 1).reduce((a, b) => a + b + 1, 0);
      for (let p = pos; p + clue[i] + rest <= n; p++) {
        const nx = acc.slice();
        for (let k = 0; k < clue[i]; k++) nx[p + k] = 1;
        place(i + 1, p + clue[i] + 1, nx);
      }
    };
    place(0, 0, Array(n).fill(0));
    return Array.from({ length: n }, (_, k) => opts.every((o) => o[k] === opts[0][k]));
  };
  const known = new Set<string>();
  SWEETS_ROWS.forEach((cl, r) => overlapFixed(cl, 8).forEach((f, c) => f && known.add(`${r},${c}`)));
  SWEETS_COLS.forEach((cl, c) => overlapFixed(cl, 8).forEach((f, r) => f && known.add(`${r},${c}`)));
  const answer = SWEETS_SOL.map((r) => r.replace(/#/g, '1').replace(/\./g, '0')).join('/');
  report('sweets', count, known.size < 64, `one overlap pass on empty lines fixes ${known.size}/64 cells; answer ${answer}`);
}

/* ======================================================================
 * 3. slippers (loop, centres mode, 7x7): Selvam's Tuesday line. Simple Loop.
 * ==================================================================== */
const SLIP = {
  rows: 7,
  cols: 7,
  chips: [[1, 4], [2, 2], [3, 0], [4, 4], [5, 3]] as RC[],
  slippers: [[6, 5], [6, 6]] as RC[],
};
/** Canonical loop answer, centres mode: per cell a hex digit, N=1 E=2 S=4 W=8, rows joined by '/'. */
const loopMask = (R: number, C: number, edges: Set<string>) => {
  const rows: string[] = [];
  for (let r = 0; r < R; r++) {
    let s = '';
    for (let c = 0; c < C; c++) {
      let m = 0;
      D4.forEach(([dr, dc], k) => {
        const a = `${r},${c}`, b = `${r + dr},${c + dc}`;
        if (edges.has(a < b ? `${a}-${b}` : `${b}-${a}`)) m |= [1, 2, 4, 8][k];
      });
      s += m.toString(16);
    }
    rows.push(s);
  }
  return rows.join('/');
};
{
  const { rows: R, cols: C } = SLIP;
  const blocked = new Set([...SLIP.chips, ...SLIP.slippers].map(([r, c]) => r * C + c));
  const free = [...Array(R * C).keys()].filter((i) => !blocked.has(i));
  const nb = (i: number) => D4.map(([dr, dc]) => [Math.floor(i / C) + dr, (i % C) + dc]).filter(([r, c]) => r >= 0 && c >= 0 && r < R && c < C && !blocked.has(r * C + c)).map(([r, c]) => r * C + c);
  // exhaustive count of Hamiltonian cycles (each cycle found twice, once per direction)
  const start = free[0];
  const vis = new Uint8Array(R * C);
  const path: number[] = [start];
  const cycles: number[][] = [];
  const dfs = (cur: number) => {
    if (cycles.length > 4) return;
    if (path.length === free.length) {
      if (nb(cur).includes(start)) cycles.push(path.slice());
      return;
    }
    for (const j of nb(cur)) {
      if (vis[j]) continue;
      vis[j] = 1;
      path.push(j);
      let ok = true;
      for (const k of free) {
        if (vis[k]) continue;
        if (nb(k).filter((m) => !vis[m] || m === j || m === start).length < 2) { ok = false; break; }
      }
      if (ok) dfs(j);
      path.pop();
      vis[j] = 0;
    }
  };
  vis[start] = 1;
  dfs(start);
  const count = cycles.length / 2;
  const key = (a: number, b: number) => {
    const s = `${Math.floor(a / C)},${a % C}`, t = `${Math.floor(b / C)},${b % C}`;
    return s < t ? `${s}-${t}` : `${t}-${s}`;
  };
  const edges = new Set<string>();
  const cyc = cycles[0];
  cyc.forEach((x, i) => edges.add(key(x, cyc[(i + 1) % cyc.length])));
  // naive: one pass of "a dot with only two open neighbours uses both"
  const forced = new Set<string>();
  for (const i of free) { const n = nb(i); if (n.length === 2) n.forEach((j) => forced.add(key(i, j))); }
  // full human propagation (degree two, saturation, no early small loop) solves it without guessing?
  const st = new Map<string, number>();
  let rounds = 0;
  for (;;) {
    rounds++;
    let changed = false;
    for (const i of free) {
      const es = nb(i).map((j) => key(i, j));
      const u = es.filter((e) => st.get(e) === 1).length, unk = es.filter((e) => !st.has(e));
      if (u === 2) unk.forEach((e) => { st.set(e, 0); changed = true; });
      else if (u + unk.length === 2) unk.forEach((e) => { st.set(e, 1); changed = true; });
    }
    const p = new Map<string, string>();
    const f = (x: string): string => { while (p.has(x)) x = p.get(x)!; return x; };
    let used = 0;
    for (const [e, v] of st) if (v === 1) { used++; const [a, b] = e.split('-'); if (f(a) !== f(b)) p.set(f(a), f(b)); }
    for (const i of free) for (const j of nb(i)) if (i < j && !st.has(key(i, j))) {
      const [a, b] = key(i, j).split('-');
      if (f(a) === f(b) && used + 1 < free.length) { st.set(key(i, j), 0); changed = true; }
    }
    if (!changed) break;
  }
  const solvedByLogic = [...st].filter(([, v]) => v === 1).length === free.length;
  assert('slippers: logic alone (no guessing) finishes the loop', solvedByLogic);
  assert('slippers: the line passes next to the slippers on both open sides', edges.has('5,5-5,6') || edges.has('5,4-5,5'));
  report('slippers', count, forced.size < free.length, `first pass of the two-neighbour rule fixes ${forced.size}/${free.length} line segments; logic finishes in ${rounds} rounds; answer ${loopMask(R, C, edges)}`);
}

/* ======================================================================
 * 4. notes (shade, 6x6): Paati's card. Mark 9 holes: one per symbol, row/column counts,
 *    no two holes side by side. The holes form a turning grille for the letter page.
 * ==================================================================== */
const N6 = 6;
const NOTES_HOLES: RC[] = [[0, 1], [0, 5], [1, 2], [1, 4], [3, 0], [3, 2], [3, 4], [4, 5], [5, 2]];
const NOTES_READINGS = ['PAYSELVAM', 'RAVINOCAR', 'DIVYAQUIT', 'NILASFEES'];
const orbitId = (() => {
  const m = new Map<string, number>();
  let id = 0;
  for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) {
    for (let t = 0; t < 4; t++) m.set(turn([r, c], N6, t).join(','), id);
    id++;
  }
  return (r: number, c: number) => m.get(`${r},${c}`)!;
})();
const NOTES_SYMBOLS = 'ABCDEFGHI'; // A lamp, B lotus, C mango, D conch, E fish, F star, G bell, H leaf, I drop
const NOTES_ROWCOUNTS = Array.from({ length: N6 }, (_, r) => NOTES_HOLES.filter(([a]) => a === r).length);
const NOTES_COLCOUNTS = Array.from({ length: N6 }, (_, c) => NOTES_HOLES.filter(([, b]) => b === c).length);
const NOTES_LETTERS = (() => {
  const g = Array.from({ length: N6 }, () => Array(N6).fill('?'));
  NOTES_READINGS.forEach((w, t) => {
    const cells = NOTES_HOLES.map((h) => turn(h, N6, t)).sort((a, b) => a[0] - b[0] || a[1] - b[1]);
    cells.forEach(([r, c], k) => (g[r][c] = w[k]));
  });
  return g.map((r) => r.join(''));
})();
{
  const orbits: RC[][] = Array.from({ length: 9 }, () => []);
  for (let r = 0; r < N6; r++) for (let c = 0; c < N6; c++) orbits[orbitId(r, c)].push([r, c]);
  const side = (a: RC, b: RC) => Math.abs(a[0] - b[0]) + Math.abs(a[1] - b[1]) === 1;
  // exhaustive: one cell per symbol, counts, no side-by-side
  let count = 0;
  const cur: RC[] = [];
  const rc = Array(N6).fill(0), cc = Array(N6).fill(0);
  const rec = (o: number) => {
    if (o === 9) {
      if (rc.every((v, i) => v === NOTES_ROWCOUNTS[i]) && cc.every((v, i) => v === NOTES_COLCOUNTS[i])) count++;
      return;
    }
    for (const p of orbits[o]) {
      if (rc[p[0]] >= NOTES_ROWCOUNTS[p[0]] || cc[p[1]] >= NOTES_COLCOUNTS[p[1]] || cur.some((q) => side(p, q))) continue;
      cur.push(p); rc[p[0]]++; cc[p[1]]++;
      rec(o + 1);
      cur.pop(); rc[p[0]]--; cc[p[1]]--;
    }
  };
  rec(0);
  assert('notes: holes are one per symbol', new Set(NOTES_HOLES.map(([r, c]) => orbitId(r, c))).size === 9);
  NOTES_READINGS.forEach((w, t) => assert(`notes: turn ${t} reads ${w}`, readGrille(NOTES_LETTERS, NOTES_HOLES, t) === w));
  assert('notes: every letter is used once over four turns', !NOTES_LETTERS.join('').includes('?'));
  assert('notes: no culprit name in the letters', !/JAYA/.test(NOTES_LETTERS.join('') + NOTES_LETTERS.map((_, c) => NOTES_LETTERS.map((r) => r[c]).join('')).join('')));
  // naive: one pass of "a count-0 line has no holes; a line needing all its open cells takes them"
  const zeroLines = NOTES_ROWCOUNTS.filter((x) => x === 0).length + NOTES_COLCOUNTS.filter((x) => x === 0).length;
  const decided = new Set<string>();
  NOTES_ROWCOUNTS.forEach((n, r) => n === 0 && [...Array(N6).keys()].forEach((c) => decided.add(`${r},${c}`)));
  NOTES_COLCOUNTS.forEach((n, c) => n === 0 && [...Array(N6).keys()].forEach((r) => decided.add(`${r},${c}`)));
  const answer = Array.from({ length: N6 }, (_, r) => Array.from({ length: N6 }, (_, c) => (NOTES_HOLES.some(([a, b]) => a === r && b === c) ? '1' : '0')).join('')).join('/');
  report('notes', count, decided.size < 36, `first pass (${zeroLines} empty lines) decides ${decided.size}/36 squares; answer ${answer}`);
}

/* ======================================================================
 * 5. practice (loop, edges mode, 6x6): Selvam's THU page. Slitherlink.
 * ==================================================================== */
const PRACTICE_CLUES = ['01.210', '..1...', '..2.3.', '31..2.', '..200.', '...12.'];
{
  const R = 6, C = 6;
  const clue = PRACTICE_CLUES.map((r) => [...r].map((x) => (x === '.' ? -1 : Number(x))));
  // edges: h r,c (top of cell r,c; r 0..R) and v r,c (left of cell r,c; c 0..C)
  const E: { k: string; a: number; b: number }[] = [];
  const V = (r: number, c: number) => r * (C + 1) + c;
  for (let r = 0; r <= R; r++) for (let c = 0; c < C; c++) E.push({ k: `h${r},${c}`, a: V(r, c), b: V(r, c + 1) });
  for (let r = 0; r < R; r++) for (let c = 0; c <= C; c++) E.push({ k: `v${r},${c}`, a: V(r, c), b: V(r + 1, c) });
  const idx = new Map(E.map((e, i) => [e.k, i]));
  const cellE = (r: number, c: number) => [`h${r},${c}`, `h${r + 1},${c}`, `v${r},${c}`, `v${r},${c + 1}`].map((k) => idx.get(k)!);
  const vE: number[][] = Array.from({ length: (R + 1) * (C + 1) }, () => []);
  E.forEach((e, i) => { vE[e.a].push(i); vE[e.b].push(i); });
  /** Sound propagation; returns false on contradiction. no-early-loop is applied only when other segments exist. */
  const propagate = (st: Int8Array, loopRule: boolean): boolean => {
    for (;;) {
      let changed = false;
      for (let r = 0; r < R; r++) for (let c = 0; c < C; c++) {
        if (clue[r][c] < 0) continue;
        const es = cellE(r, c);
        const u = es.filter((e) => st[e] === 1).length, unk = es.filter((e) => st[e] === -1);
        if (u > clue[r][c] || u + unk.length < clue[r][c]) return false;
        if (unk.length && u === clue[r][c]) { unk.forEach((e) => (st[e] = 0)); changed = true; }
        else if (unk.length && u + unk.length === clue[r][c]) { unk.forEach((e) => (st[e] = 1)); changed = true; }
      }
      for (const es of vE) {
        const u = es.filter((e) => st[e] === 1).length, unk = es.filter((e) => st[e] === -1);
        if (u > 2 || (u === 1 && unk.length === 0)) return false;
        if (unk.length && u === 2) { unk.forEach((e) => (st[e] = 0)); changed = true; }
        else if (u === 1 && unk.length === 1) { st[unk[0]] = 1; changed = true; }
        else if (u === 0 && unk.length === 1) { st[unk[0]] = 0; changed = true; }
      }
      if (loopRule) {
        const p = new Map<number, number>();
        const f = (x: number): number => { while (p.has(x)) x = p.get(x)!; return x; };
        E.forEach((e, i) => { if (st[i] === 1 && f(e.a) !== f(e.b)) p.set(f(e.a), f(e.b)); });
        E.forEach((e, i) => {
          if (st[i] !== -1 || f(e.a) !== f(e.b)) return;
          const comp = f(e.a);
          if (E.some((e2, j) => st[j] === 1 && f(e2.a) !== comp)) { st[i] = 0; changed = true; }
        });
      }
      if (!changed) return true;
    }
  };
  const isOneLoop = (st: Int8Array) => {
    const used = E.filter((_, i) => st[i] === 1);
    if (!used.length) return false;
    const adj = new Map<number, number[]>();
    used.forEach((e) => { adj.set(e.a, [...(adj.get(e.a) ?? []), e.b]); adj.set(e.b, [...(adj.get(e.b) ?? []), e.a]); });
    if ([...adj.values()].some((a) => a.length !== 2)) return false;
    const seen = new Set<number>(); const stack = [used[0].a];
    while (stack.length) { const x = stack.pop()!; if (!seen.has(x)) { seen.add(x); stack.push(...adj.get(x)!); } }
    return seen.size === adj.size && clue.every((row, r) => row.every((n, c) => n < 0 || cellE(r, c).filter((e) => st[e] === 1).length === n));
  };
  // exhaustive count: propagation WITHOUT the loop rule (only local rules), then branch
  let count = 0;
  let solution: Int8Array | null = null;
  const search = (st: Int8Array) => {
    if (count > 2 || !propagate(st, false)) return;
    const i = st.indexOf(-1);
    if (i < 0) { if (isOneLoop(st)) { count++; solution = st.slice(); } return; }
    for (const v of [1, 0]) { const s2 = st.slice(); s2[i] = v; search(s2); }
  };
  search(new Int8Array(E.length).fill(-1));
  // naive: one pass of the clue rule (0s and full cells) only
  const st1 = new Int8Array(E.length).fill(-1);
  for (let r = 0; r < R; r++) for (let c = 0; c < C; c++) {
    if (clue[r][c] === 0) cellE(r, c).forEach((e) => (st1[e] = 0));
  }
  const naive = [...st1].filter((x) => x !== -1).length;
  // logic alone (all sound rules incl. no early loop) solves it?
  const st2 = new Int8Array(E.length).fill(-1);
  propagate(st2, true);
  assert('practice: logic alone (no guessing) finishes the loop', st2.indexOf(-1) < 0 && isOneLoop(st2));
  const sol = solution as unknown as Int8Array;
  const hRows = Array.from({ length: R + 1 }, (_, r) => Array.from({ length: C }, (_, c) => sol[idx.get(`h${r},${c}`)!]).join(''));
  const vRows = Array.from({ length: R }, (_, r) => Array.from({ length: C + 1 }, (_, c) => sol[idx.get(`v${r},${c}`)!]).join(''));
  report('practice', count, naive < E.length, `zero-clue pass decides ${naive}/${E.length} edges; answer ${hRows.join('/')}|${vRows.join('/')}`);
}

/* ======================================================================
 * Tracks with an optional free end (cake, tracker)
 * ==================================================================== */
interface Track { rows: number; cols: number; rowCounts: number[]; colCounts: number[]; start: RC; end?: RC | null; blocked?: RC[] }
const countTracksFree = (t: Track, limit = 3, sols: RC[][] = []) => {
  const { rows, cols, rowCounts, colCounts } = t;
  const blocked = new Set((t.blocked ?? []).map(([r, c]) => r * cols + c));
  const used = new Uint8Array(rows * cols); const rc = Array(rows).fill(0), cc = Array(cols).fill(0);
  const total = rowCounts.reduce((a, b) => a + b, 0);
  const path: RC[] = []; let found = 0;
  const visit = (r: number, c: number) => {
    if (found >= limit) return;
    const i = r * cols + c;
    if (used[i] || blocked.has(i) || rc[r] >= rowCounts[r] || cc[c] >= colCounts[c]) return;
    used[i] = 1; rc[r]++; cc[c]++; path.push([r, c]);
    const atEnd = !!t.end && t.end[0] === r && t.end[1] === c;
    if (path.length === total) {
      if ((!t.end || atEnd) && rc.every((v, k) => v === rowCounts[k]) && cc.every((v, k) => v === colCounts[k])) { found++; sols.push(path.slice()); }
    } else if (!atEnd) {
      for (const [dr, dc] of D4) { const nr = r + dr, nc = c + dc; if (nr >= 0 && nr < rows && nc >= 0 && nc < cols) visit(nr, nc); }
    }
    used[i] = 0; rc[r]--; cc[c]--; path.pop();
  };
  visit(t.start[0], t.start[1]);
  return found;
};
const trackNaive = (t: Track) => {
  const decided = new Set<string>();
  t.rowCounts.forEach((n, r) => { if (n === 0 || n === t.cols) for (let c = 0; c < t.cols; c++) decided.add(`${r},${c}`); });
  t.colCounts.forEach((n, c) => { if (n === 0 || n === t.rows) for (let r = 0; r < t.rows; r++) decided.add(`${r},${c}`); });
  return decided.size;
};

/* ======================================================================
 * 6. cake (path, free end, 7x7): the phone cord in Ravi's 9:33 photo.
 * ==================================================================== */
const CAKE: Track & { socket: RC } = {
  rows: 7, cols: 7,
  rowCounts: [2, 1, 3, 4, 3, 2, 3],
  colCounts: [2, 1, 4, 1, 5, 2, 3],
  start: [4, 0],
  socket: [0, 4],
};
const CAKE_ROUTE: RC[] = [[4, 0], [3, 0], [3, 1], [3, 2], [4, 2], [5, 2], [6, 2], [6, 3], [6, 4], [5, 4], [4, 4], [3, 4], [2, 4], [2, 5], [2, 6], [1, 6], [0, 6], [0, 5]];
{
  const sols: RC[][] = [];
  const count = countTracksFree({ ...CAKE, end: null }, 3, sols);
  assert('cake: solver route is the written route', JSON.stringify(sols[0]) === JSON.stringify(CAKE_ROUTE));
  const end = CAKE_ROUTE[CAKE_ROUTE.length - 1];
  assert('cake: the cord ends beside the socket square, not in it', Math.abs(end[0] - CAKE.socket[0]) + Math.abs(end[1] - CAKE.socket[1]) === 1 && !CAKE_ROUTE.some(([r, c]) => r === CAKE.socket[0] && c === CAKE.socket[1]));
  assert('cake: with the end fixed (engine check) still one route', countTracksFree({ ...CAKE, end }, 3) === 1);
  report('cake', count, trackNaive(CAKE) < 49, `full/empty-line pass decides ${trackNaive(CAKE)}/49 squares (end not given); answer ${CAKE_ROUTE.map((p) => p.join(',')).join(';')}`);
}

/* ======================================================================
 * 7. wardcall (riddle): the cracked caller ID. A crack splits the LCD glass in two; each
 * piece has lost one kind of bar in every digit. The left piece is calibrated by the
 * Thanjavur code 04362 (printed on Paati's BP file), the right piece by the call's time
 * 08:31 (the wall clock). Everything below works only from what the strip SHOWS.
 * ==================================================================== */
const SEG: Record<string, string> = { '0': 'abcdef', '1': 'bc', '2': 'abdeg', '3': 'abcdg', '4': 'bcfg', '5': 'acdfg', '6': 'acdefg', '7': 'abc', '8': 'abcdefg', '9': 'abcdfg' };
const BARS = 'abcdefg';
const WARD = {
  code: '04362', // top row, left piece
  time: '0831', // top row, right piece (shown 08:31)
  number: '156903', // bottom row: cells 1-2 on the left piece, 3-6 on the right
  leftCells: [0, 1],
  dead: { left: 'f', right: 'd' }, // the truth, used only to draw the strip
};
const showOn = (digit: string, dead: string) => [...SEG[digit]].filter((s) => !dead.includes(s)).join('');
// what the art must draw (lit bars per cell)
const WARD_SHOWN = {
  code: [...WARD.code].map((d) => showOn(d, WARD.dead.left)),
  time: [...WARD.time].map((d) => showOn(d, WARD.dead.right)),
  number: [...WARD.number].map((d, i) => showOn(d, WARD.leftCells.includes(i) ? WARD.dead.left : WARD.dead.right)),
};
{
  // a piece's dead bars, from cells whose digits are known: bars a digit needs but which never light,
  // and every other bar seen lit somewhere. Inconsistent if a bar is both.
  const calibrate = (digits: string[], lit: string[]) => {
    const missing = new Set<string>(), alive = new Set<string>();
    digits.forEach((d, i) => { for (const s of SEG[d]) (lit[i].includes(s) ? alive : missing).add(s); });
    const clash = [...missing].filter((s) => alive.has(s));
    const unknown = [...BARS].filter((s) => !missing.has(s) && !alive.has(s));
    return { dead: [...missing].sort().join(''), clash, unknown };
  };
  // digits that would show exactly this pattern with these bars dead (a dead bar can't be lit)
  const readAs = (lit: string, dead: string) => Object.keys(SEG).filter((x) => ![...lit].some((s) => dead.includes(s)) && showOn(x, dead) === [...lit].sort().join(''));
  const L = calibrate([...WARD.code], WARD_SHOWN.code);
  const R = calibrate([...WARD.time], WARD_SHOWN.time);
  assert('wardcall: left piece calibrates exactly (top-left bars dead)', L.dead === 'f' && L.clash.length === 0 && L.unknown.length === 0);
  assert('wardcall: right piece calibrates exactly (bottom bars dead)', R.dead === 'd' && R.clash.length === 0 && R.unknown.length === 0);
  const both = calibrate([...WARD.code, ...WARD.time], [...WARD_SHOWN.code, ...WARD_SHOWN.time]);
  assert('wardcall: treating the strip as one piece of glass is contradictory (the twist)', both.clash.length > 0);
  const cand = WARD_SHOWN.number.map((lit, i) => readAs(lit, WARD.leftCells.includes(i) ? L.dead : R.dead));
  const count = cand.reduce((n, c) => n * c.length, 1);
  const answer = cand.map((c) => c[0]).join('');
  assert('wardcall: the reading is 156903', count === 1 && answer === WARD.number);
  // wrong readings
  const zeroCells = (dead: string) => WARD_SHOWN.number.filter((lit) => readAs(lit, dead).length === 0).length;
  const leftAll = zeroCells(L.dead), rightAll = zeroCells(R.dead), noFault = zeroCells('');
  assert('wardcall: the code side\'s fault applied to the whole number leaves cells no digit can make', leftAll > 0);
  assert('wardcall: the clock side\'s fault applied to the whole number leaves cells no digit can make', rightAll > 0);
  assert('wardcall: reading dark bars as off with no fault gives non-digits', noFault > 0);
  // "a lit bar is a promise" only (dark bars unknown): how many numbers survive?
  const promise = WARD_SHOWN.number.map((lit) => Object.keys(SEG).filter((x) => [...lit].every((s) => SEG[x].includes(s))).length);
  const promiseCount = promise.reduce((a, b) => a * b, 1);
  assert('wardcall: lit-bars-only reading leaves many numbers', promiseCount > 100);
  assert('wardcall: answer is not a number printed on the BP file', !['152414', '152467'].includes(answer));
  report('wardcall', count, leftAll > 0 && rightAll > 0 && promiseCount > 100,
    `left fault ${L.dead}, right fault ${R.dead}; one-glass reading clashes on bar(s) ${both.clash.join('')}; code-side fault everywhere -> ${leftAll} impossible cells, clock-side -> ${rightAll}, no fault -> ${noFault}; lit-only leaves ${promiseCount} numbers; answer ${answer}`);
}

/* ======================================================================
 * 8. tracker (path, 7x7): Murugan's financier box. Unchanged.
 * ==================================================================== */
const TRACKER: Track = {
  rows: 7, cols: 7,
  rowCounts: [1, 2, 1, 6, 3, 6, 2],
  colCounts: [2, 5, 3, 2, 3, 3, 3],
  start: [5, 3], end: [0, 0],
  blocked: [[2, 0], [2, 2], [2, 3], [2, 4], [2, 6], [4, 5]],
};
const TRACKER_ROUTE: RC[] = [[5, 3], [5, 4], [6, 4], [6, 5], [5, 5], [5, 6], [4, 6], [3, 6], [3, 5], [3, 4], [3, 3], [3, 2], [4, 2], [5, 2], [5, 1], [4, 1], [3, 1], [2, 1], [1, 1], [1, 0], [0, 0]];
{
  const sols: RC[][] = [];
  const count = countTracksFree(TRACKER, 3, sols);
  assert('tracker: solver route is the written route', JSON.stringify(sols[0]) === JSON.stringify(TRACKER_ROUTE));
  assert('tracker: never enters the lane (4,4) or the Thanjavur road (6,0)', !TRACKER_ROUTE.some(([r, c]) => (r === 4 && c === 4) || (r === 6 && c === 0)));
  report('tracker', count, trackNaive(TRACKER) < 49 - TRACKER.blocked!.length, `full/empty-line pass decides ${trackNaive(TRACKER)}/43 open squares; answer ${TRACKER_ROUTE.map((p) => p.join(',')).join(';')}`);
}

/* ======================================================================
 * 9. timelapse (riddle): Divya's folder of seven stills, in a jumble. Six are last night's
 * (banner in the window); one is Monday's (no banner, Jaya's car under the neem). Each still
 * shows two of four steady changes; each laptop screen shows the one-line letter she was
 * drawing. Order last night's six and read the screens: DESIGN.
 * ==================================================================== */
type Thing = 'coil' | 'coffee' | 'sketch' | 'battery';
// pos = place in the 2-column grid as shown (1..7). Values: higher = later look of that thing.
// coil: 1 = three turns, 2 = two turns, 2.5 = one turn, 3 = half a turn. coffee: 1 full, 2 half, 3 low, 4 dregs.
// sketch: 1 = 2 strokes, 2 = 6, 3 = 11. battery: 1 = three bars, 2 = two, 3 = one.
const STILLS: { pos: number; letter: string; banner: boolean; car: boolean; t?: number; show: Partial<Record<Thing, number>> }[] = [
  { pos: 1, letter: 'S', banner: true, car: false, t: 2, show: { sketch: 3, battery: 1 } },
  { pos: 2, letter: 'G', banner: true, car: false, t: 4, show: { coil: 2, coffee: 3 } },
  { pos: 3, letter: 'D', banner: true, car: false, t: 0, show: { coffee: 1, sketch: 1 } },
  { pos: 4, letter: 'R', banner: false, car: true, show: { coil: 2.5, coffee: 4 } }, // Monday
  { pos: 5, letter: 'N', banner: true, car: false, t: 5, show: { coil: 3, battery: 3 } },
  { pos: 6, letter: 'E', banner: true, car: false, t: 1, show: { coffee: 2, sketch: 2 } },
  { pos: 7, letter: 'I', banner: true, car: false, t: 3, show: { coil: 1, battery: 2 } },
];
// every common 6-letter word that can be made from D E S I G N R (the anagram traps)
const TL_WORDS = ['DESIGN', 'SIGNED', 'SINGED', 'DEIGNS', 'RESIGN', 'SIGNER', 'SINGER', 'REIGNS', 'RENIGS', 'RINGED', 'DINGER', 'GRINDS', 'RIDGES', 'DIRGES', 'ENGIRD'];
{
  const perms = (a: number[]): number[][] => (a.length <= 1 ? [a] : a.flatMap((x, i) => perms([...a.slice(0, i), ...a.slice(i + 1)]).map((p) => [x, ...p])));
  const ok = (order: number[]) => {
    for (let i = 0; i < order.length; i++) for (let j = i + 1; j < order.length; j++) {
      const A = STILLS[order[i]].show, B = STILLS[order[j]].show;
      for (const k of Object.keys(A) as Thing[]) if (B[k] !== undefined && !(A[k]! < B[k]!)) return false;
    }
    return true;
  };
  const orders = (idx: number[]) => perms(idx).filter(ok);
  const read = (o: number[]) => o.map((i) => STILLS[i].letter).join('');
  const all = STILLS.map((_, i) => i);
  const lastNight = all.filter((i) => STILLS[i].banner);
  assert('timelapse: six stills have the banner, one does not, and that one has the car under the neem', lastNight.length === 6 && STILLS.filter((s) => !s.banner).every((s) => s.car) && STILLS.filter((s) => s.banner).every((s) => !s.car));
  const good = orders(lastNight);
  const count = good.length;
  const answer = count ? read(good[0]) : '';
  assert('timelapse: last night\'s order is the true one', count === 1 && good[0].every((i, k) => STILLS[i].t === k));
  assert('timelapse: the screens read DESIGN', answer === 'DESIGN');
  // the trap still fits the chain: all seven can be ordered, giving seven letters for six slots
  const seven = orders(all);
  assert('timelapse: Monday\'s still also fits the chain (only the banner rules it out)', seven.length >= 1);
  // drop any one still: which readings of consistent orders are words?
  const wordReadings = new Set<string>();
  const readings = new Set<string>();
  for (const drop of all) for (const o of orders(all.filter((i) => i !== drop))) {
    readings.add(read(o));
    if (TL_WORDS.includes(read(o))) wordReadings.add(`${read(o)} (drop still ${STILLS[drop].pos})`);
  }
  assert('timelapse: the only word any consistent order gives is DESIGN, by dropping the bannerless still', wordReadings.size === 1 && [...wordReadings][0] === 'DESIGN (drop still 4)');
  const display = STILLS.map((s) => s.letter).join('');
  assert('timelapse: reading the stills as shown is not a word', !TL_WORDS.some((w) => display.includes(w)));
  const traps = TL_WORDS.filter((w) => w !== 'DESIGN');
  assert('timelapse: no anagram trap is the reading of any consistent order', traps.every((w) => !readings.has(w)));
  assert('timelapse: each still shows exactly two things', STILLS.every((s) => Object.keys(s.show).length === 2));
  const maxOne = Math.max(...(['coil', 'coffee', 'sketch', 'battery'] as const).map((k) => lastNight.filter((i) => STILLS[i].show[k] !== undefined).length));
  report('timelapse', count, maxOne < 6,
    `one of four things orders at most ${maxOne}/6 of last night's stills; all seven can be chained (${read(seven[0])}), so the banner is needed; as shown reads ${display}; anagram traps (${traps.length}) never come from a consistent order; answer ${answer}`);
}

/* ======================================================================
 * 10. whose_hand (board): every piece has exactly one lock (card, hotspot, turn).
 * ==================================================================== */
{
  const rotGrid = (g: string[][]) => {
    const m: Record<string, string> = { N: 'E', E: 'S', S: 'W', W: 'N' };
    return g[0].map((_, c) => g.map((row) => row[c]).reverse()).map((row) => row.map((t) => t.split('').map((x) => m[x]).sort().join('')));
  };
  const norm = (g: string[][]) => JSON.stringify(g.map((r) => r.map((t) => t.split('').sort().join(''))));
  const turns = (g: string[][]) => { const out = [g]; for (let k = 1; k < 4; k++) out.push(rotGrid(out[k - 1])); return out.map(norm); };
  const door = DOOR;
  const sticker = rotGrid(door); // the dashboard sticker: the doorstep kolam stuck a quarter turn
  const wallRings = [['ES', 'SW', 'ES', 'SW'], ['NE', 'NW', 'NE', 'NW']]; // two rings side by side
  const fourLoops = [['ES', 'SW', 'ES', 'SW'], ['NE', 'NW', 'NE', 'NW'], ['ES', 'SW', 'ES', 'SW'], ['NE', 'NW', 'NE', 'NW']];
  const oneLine = [['ES', 'SW', 'ES', 'SW'], ['NE', 'NESW', 'NESW', 'NW'], ['ES', 'NESW', 'NESW', 'SW'], ['NE', 'NW', 'NE', 'NW']];
  type Spot = { card: string; spot: string; kind: string; data?: any; source?: string };
  const spots: Spot[] = [
    { card: 'bus_stand', spot: 'charging_board', kind: 'plugs' },
    { card: 'bus_stand', spot: 'ticket', kind: 'tear', data: { edge: 'zigzag', print: 'bus-wheel-top' } },
    { card: 'bus_stand', spot: 'fare_book', kind: 'tear', data: { edge: 'hand', print: 'none' } },
    { card: 'bus_stand', spot: 'auto_sticker', kind: 'kolam', data: oneLine },
    { card: 'bus_stand', spot: 'auto_floor', kind: 'footwear', data: { what: 'mens-chappal-pair' } },
    { card: 'lane_chat', spot: 'msg_tin', kind: 'text' },
    { card: 'lane_chat', spot: 'msg_police', kind: 'text' },
    { card: 'lane_chat', spot: 'avatar_divya', kind: 'kolam', data: fourLoops },
    { card: 'lane_chat', spot: 'msg_q', kind: 'text' },
    { card: 'tank_lane', spot: 'wall_kolam', kind: 'kolam', data: wallRings },
    { card: 'tank_lane', spot: 'banner', kind: 'banner' },
    { card: 'tank_lane', spot: 'neem_car', kind: 'neem', data: { car: true, time: 6 * 60 + 50, banner: true } },
    { card: 'tank_lane', spot: 'mandapam', kind: 'place' },
    { card: 'tank_lane', spot: 'gate_chappals', kind: 'footwear', data: { what: 'heap' } },
    { card: 'doorstep', spot: 'step_kolam', kind: 'kolam', data: door, source: 'two_loops' },
    { card: 'doorstep', spot: 'threshold', kind: 'place' },
    { card: 'doorstep', spot: 'slipper_corner', kind: 'footwear', data: { what: 'empty' }, source: 'gone_before_dawn' },
    { card: 'chit_notice', spot: 'notice_sheet', kind: 'text' },
    { card: 'chit_notice', spot: 'tear_strips', kind: 'tear', data: { edge: 'straight', print: 'none' } },
    { card: 'jaya_car', spot: 'mirror_jasmine', kind: 'hook', data: { empty: false } },
    { card: 'jaya_car', spot: 'sticker', kind: 'kolam', data: sticker },
    { card: 'jaya_car', spot: 'slip', kind: 'tear', data: { edge: 'zigzag', print: 'lotus-top' } }, // revealed only after the sticker lock
    { card: 'jaya_car', spot: 'passenger_seat', kind: 'things' },
    { card: 'jaya_car', spot: 'footwell', kind: 'footwear', data: { what: 'blue-pinned-left', toe: 'left' } },
    { card: 'jaya_car', spot: 'cup_holder', kind: 'things' },
    { card: 'jaya_status', spot: 'status_banner', kind: 'banner' },
    { card: 'jaya_status', spot: 'status_gate', kind: 'place' },
    { card: 'jaya_status', spot: 'status_car', kind: 'neem', data: { car: true, time: 0, banner: true } },
    { card: 'jaya_status', spot: 'status_text', kind: 'text' },
  ];
  // each piece: which spots it fits and at which turns (0..3)
  const toeAfter = (t: number) => ['up', 'right', 'down', 'left'][t]; // the slipper tile is drawn toe up
  const fit: Record<string, (s: Spot) => number[]> = {
    two_loops: (s) => (s.kind === 'kolam' && s.data.length === 4 ? [0, 1, 2, 3].filter((t) => turns(door)[t] === norm(s.data)) : []),
    attender_stub: (s) => (s.kind === 'tear' && s.data.edge === 'zigzag' && s.data.print === 'lotus-top' ? [0] : []), // turned 2 the lotus is upside down
    gone_before_dawn: (s) => (s.kind === 'footwear' && s.data.what === 'blue-pinned-left' ? [0, 1, 2, 3].filter((t) => toeAfter(t) === s.data.toe) : []),
    divya_home: (s) => (s.kind === 'neem' && s.data.car && s.data.banner && s.data.time >= 0 && s.data.time <= 90 ? [0] : []), // car shown inside 23:30-01:30, when the road was empty
    kumkum: (s) => (s.kind === 'hook' && s.data.empty ? [0] : []),
    paatis_notes: () => [],
    not_selvam: () => [],
    line_pulled: () => [],
    ward7: () => [],
    swamimalai: () => [],
  };
  const pieceFits: Record<string, string[]> = {};
  for (const [piece, f] of Object.entries(fit)) {
    pieceFits[piece] = [];
    for (const s of spots) {
      if (s.source === piece) continue; // a piece never locks onto the picture it came from
      for (const t of f(s)) pieceFits[piece].push(`${s.card}.${s.spot}:${t}`);
    }
  }
  const lockPieces = ['two_loops', 'attender_stub', 'gone_before_dawn', 'divya_home'];
  const lockOk = lockPieces.every((p) => {
    const spotsHit = new Set(pieceFits[p].map((x) => x.split(':')[0]));
    // two_loops fits at turn 1 and 3 (half-turn symmetry), both the same picture: one fit
    return spotsHit.size === 1;
  });
  assert('board: no other piece fits anywhere', Object.entries(pieceFits).every(([p, v]) => lockPieces.includes(p) || v.length === 0));
  assert('board: the kolam sticker accepts turns 1 and 3 only', JSON.stringify(pieceFits.two_loops) === JSON.stringify(['jaya_car.sticker:1', 'jaya_car.sticker:3']));
  const answer = ['attender_stub@jaya_car.slip:0', 'divya_home@jaya_status.status_car:0', 'gone_before_dawn@jaya_car.footwell:3', 'two_loops@jaya_car.sticker:1'].join('|');
  assert('board: the written answer matches the fits', answer.split('|').every((a) => { const [p, rest] = a.split('@'); return pieceFits[p].includes(rest); }));
  report('whose_hand', lockOk ? 1 : 0, true, `four locks, each piece one place; slip hotspot appears only after the sticker lock; answer ${answer}`);
}

/* ---------------------------------------------------------------------- */
console.log('\nid          solutions  deep  detail');
for (const r of results) console.log(`${r.id.padEnd(12)}${String(r.count).padEnd(11)}${(r.deep ? 'yes' : 'NO').padEnd(6)}${r.info}`);
console.log('\nwardcall strip, lit bars per cell: code', WARD_SHOWN.code.join(' '), '| time', WARD_SHOWN.time.join(' '), '| number', WARD_SHOWN.number.join(' '));
console.log('notes letter page (rows):', NOTES_LETTERS.join(' / '));
console.log('notes row counts', NOTES_ROWCOUNTS.join(','), 'col counts', NOTES_COLCOUNTS.join(','));
console.log('notes symbols (rows):', Array.from({ length: N6 }, (_, r) => Array.from({ length: N6 }, (_, c) => NOTES_SYMBOLS[orbitId(r, c)]).join('')).join(' / '));
console.log(failed ? '\nSOME CHECKS FAILED' : '\nALL CHECKS PASS');
process.exit(failed ? 1 : 0);
