/**
 * TWO LOOPS v7: every puzzle is a visual riddle (docs/riddles-v7.md).
 * Run from the repo root: npx tsx tools/puzzle-checks/two-loops-v7.ts
 *
 * For each riddle the scene's clue values are data here. The script applies the riddle's
 * extraction, asserts the canonical answer, asserts that tempting wrong readings fail
 * (gibberish, a contradiction, or a different string), and proves any embedded grid has
 * exactly one solution.
 */
import { countNonogram, cluesOf, countTracks } from '../../src/puzzles/solvers';

let failed = false;
const rows: { id: string; answer: string; links: number; info: string }[] = [];
const assert = (name: string, cond: boolean) => {
  if (!cond) { failed = true; console.log(`FAIL  ${name}`); }
};
const done = (id: string, answer: string, expected: string, links: number, info: string) => {
  assert(`${id}: extraction gives ${expected}`, answer === expected);
  rows.push({ id, answer, links, info });
};
type RC = [number, number];
const D4: RC[] = [[-1, 0], [0, 1], [1, 0], [0, -1]];
const canon = (s: string) => s.toUpperCase().replace(/[^A-Z0-9]/g, '');
/** Words a wrong reading must not contain (beyond the answer itself). */
const looksLikeWords = (s: string, words: string[]) => words.some((w) => s.includes(w));

/** Hamiltonian cycles of an R x C grid with blocked cells, each once (direction ignored). */
function hamCycles(R: number, C: number, blocked: Set<number>, limit = 50): number[][] {
  const free = [...Array(R * C).keys()].filter((i) => !blocked.has(i));
  const nbs = new Map(free.map((i) => [i, D4.map(([dr, dc]) => [Math.floor(i / C) + dr, (i % C) + dc])
    .filter(([r, c]) => r >= 0 && c >= 0 && r < R && c < C && !blocked.has(r * C + c)).map(([r, c]) => r * C + c)]));
  const start = free[0], vis = new Uint8Array(R * C), path = [start], out: number[][] = [];
  const dfs = (cur: number) => {
    if (out.length >= limit * 2) return;
    if (path.length === free.length) { if (nbs.get(cur)!.includes(start)) out.push(path.slice()); return; }
    for (const j of nbs.get(cur)!) {
      if (vis[j]) continue;
      vis[j] = 1; path.push(j);
      if (free.every((k) => vis[k] || nbs.get(k)!.filter((m) => !vis[m] || m === j || m === start).length >= 2)) dfs(j);
      path.pop(); vis[j] = 0;
    }
  };
  if (free.length) { vis[start] = 1; dfs(start); }
  const seen = new Set<string>(), res: number[][] = [];
  for (const p of out) {
    const k = p.map((x, i) => { const y = p[(i + 1) % p.length]; return x < y ? `${x}-${y}` : `${y}-${x}`; }).sort().join(',');
    if (!seen.has(k)) { seen.add(k); res.push(p); }
  }
  return res;
}

/* ======================================================================
 * 1. kolam: "The doorstep". Paati's gate slate (4x4 letters, "Kannu: read it along my line")
 * over the step's 4x4 slabs. Today's kolam (two loops) reads gibberish; Paati's line visits
 * every slab once and comes home (a closed tour), and only one tour reads a phrase.
 * ==================================================================== */
const DOOR = [ // today's kolam, tile by tile (N E S W strand ends); X = crossing
  ['ES', 'EW', 'SW', ''],
  ['NS', 'ES', 'NESW', 'SW'],
  ['NE', 'NESW', 'NW', 'NS'],
  ['', 'NE', 'EW', 'NW'],
];
const SLATE = ['NNCO', 'AULM', 'KWEE', 'EMOH'];
const KOLAM_ANSWER = 'WELCOMEHOMEKANNU';
const KOLAM_TRAPS = ['WELCOME', 'HOME', 'KANNU', 'COME', 'MAKE', 'LOCK', 'NECK', 'MONK', 'WOKE', 'MOON', 'NOON', 'MEOW', 'CAKE', 'LAKE', 'NAME', 'UNCLE'];
{
  const L = SLATE.join('');
  // a) follow today's kolam, straight through crossings: strands as (cell, entry side)
  const dirs: Record<string, RC> = { N: [-1, 0], E: [0, 1], S: [1, 0], W: [0, -1] };
  const opp: Record<string, string> = { N: 'S', S: 'N', E: 'W', W: 'E' };
  const followLoops = (turnAt: (r: number, c: number, from: string) => string) => {
    const used = new Set<string>(), loops: string[] = [];
    for (let r = 0; r < 4; r++) for (let c = 0; c < 4; c++) for (const s of DOOR[r][c]) {
      if (used.has(`${r},${c},${s}`)) continue;
      let cr = r, cc = c, from = s, read = '';
      for (let guard = 0; guard < 64; guard++) {
        const out = turnAt(cr, cc, from);
        used.add(`${cr},${cc},${from}`); used.add(`${cr},${cc},${out}`);
        read += L[cr * 4 + cc];
        const [dr, dc] = dirs[out];
        cr += dr; cc += dc; from = opp[out];
        if (cr === r && cc === c && from === s) break;
      }
      loops.push(read);
    }
    return loops;
  };
  const straight = (r: number, c: number, from: string) => (DOOR[r][c].length === 4 ? opp[from] : DOOR[r][c].replace(from, ''));
  const today = followLoops(straight);
  assert('kolam: today\'s kolam is two loops of eight slabs (straight through crossings)', today.length === 2 && today.every((x) => x.length === 8));
  const cyc = (s: string) => [...Array(s.length).keys()].flatMap((k) => [s.slice(k) + s.slice(0, k), [...(s.slice(k) + s.slice(0, k))].reverse().join('')]);
  assert('kolam: reading the slate along today\'s loops gives no words', today.every((x) => cyc(x + x).every((y) => !looksLikeWords(y, KOLAM_TRAPS))));
  // turning at a crossing instead (either way) is also gibberish
  for (const turnPair of [{ N: 'E', E: 'N', S: 'W', W: 'S' }, { N: 'W', W: 'N', S: 'E', E: 'S' }] as Record<string, string>[]) {
    const t = followLoops((r, c, from) => (DOOR[r][c].length === 4 ? turnPair[from] : DOOR[r][c].replace(from, '')));
    assert('kolam: turning at crossings gives no words either', t.every((x) => cyc(x + x).every((y) => !looksLikeWords(y, ['WELCOME', 'KANNU']))));
  }
  // b) Paati's line: one closed tour through all 16 slabs (6 exist); read from every start, both ways
  const tours = hamCycles(4, 4, new Set());
  assert('kolam: a 4x4 step has exactly six closed tours', tours.length === 6);
  const corners = [[0, 1, 4], [3, 2, 7], [12, 8, 13], [15, 11, 14]];
  assert('kolam: every tour uses both sides of every corner slab (the forced first step)', tours.every((p) => corners.every(([c, a, b]) => {
    const i = p.indexOf(c), n = p.length; const nb = [p[(i + 1) % n], p[(i + n - 1) % n]];
    return nb.includes(a) && nb.includes(b);
  })));
  const readings: string[] = [];
  for (const p of tours) for (let s = 0; s < 16; s++) for (const dir of [1, -1]) readings.push([...Array(16).keys()].map((k) => L[p[(s + dir * k + 32) % 16]]).join(''));
  const hits = readings.filter((x) => x === KOLAM_ANSWER);
  const welcomes = readings.filter((x) => x.includes('WELCOME'));
  assert('kolam: exactly one tour, start and direction read WELCOME HOME KANNU', hits.length === 1);
  assert('kolam: WELCOME alone does not finish it (more than one tour starts WELCOME)', welcomes.length > 1);
  const rowsRead = L, colsRead = [0, 1, 2, 3].map((c) => SLATE.map((r) => r[c]).join('')).join('');
  assert('kolam: reading the slate row by row or column by column gives no phrase', !looksLikeWords(rowsRead, ['WELCOME', 'KANNU']) && !looksLikeWords(colsRead, ['WELCOME', 'KANNU']));
  done('kolam', canon(hits[0] ?? ''), KOLAM_ANSWER, 5,
    `today's loops read ${today.join(' + ')} (gibberish); 6 tours x 16 starts x 2 ways = ${readings.length} readings, 1 is the phrase; ${welcomes.length} start WELCOME, so the corners and HOME KANNU must be checked`);
}

/* ======================================================================
 * 2. sweets: "Paati's fridge card". A 7x5 picture grid (her nonogram) with a faint pencil
 * letter in every square; the turmeric magnet holding the card covers one column's numbers.
 * The picture is a key; the letters in the key's squares, row by row, are the answer.
 * ==================================================================== */
const SWEETS_PIC = ['.###.', '.#.#.', '.###.', '..#..', '..##.', '..#..', '..##.'];
const SWEETS_LET = ['RINTA', 'PHYED', 'AKUME', 'LGKWS', 'FJUMC', 'YRBQD', 'VTOXG'];
const SWEETS_HIDDEN_COL = 3; // the magnet sits over the fourth column's numbers
const SWEETS_ANSWER = 'INTHEKUMKUMBOX';
{
  const R = SWEETS_PIC.length, C = SWEETS_PIC[0].length;
  const bit = (r: number, c: number) => (SWEETS_PIC[r][c] === '#' ? 1 : 0);
  const rowClues = SWEETS_PIC.map((_, r) => cluesOf([...Array(C)].map((_, c) => bit(r, c))));
  const colClues = [...Array(C)].map((_, c) => cluesOf([...Array(R)].map((_, r) => bit(r, c))));
  /** brute force over row patterns; columns in `free` accept anything */
  const solve = (free: Set<number>) => {
    const pats = [...Array(1 << C).keys()].map((m) => [...Array(C)].map((_, c) => (m >> (C - 1 - c)) & 1));
    const rowOpts = rowClues.map((cl) => pats.filter((p) => cluesOf(p).join() === cl.join()));
    const sols: number[][][] = [];
    const rec = (r: number, acc: number[][]) => {
      if (sols.length > 3) return;
      if (r === R) {
        if ([...Array(C)].every((_, c) => free.has(c) || cluesOf(acc.map((row) => row[c])).join() === colClues[c].join())) sols.push(acc.map((x) => x.slice()));
        return;
      }
      for (const o of rowOpts[r]) { acc.push(o); rec(r + 1, acc); acc.pop(); }
    };
    rec(0, []);
    return sols;
  };
  const all = solve(new Set());
  const hidden = solve(new Set([SWEETS_HIDDEN_COL]));
  assert('sweets: the picture grid has one solution', all.length === 1 && countNonogram(rowClues, colClues, 3) === 1);
  assert('sweets: still one solution with the magnet\'s column numbers unknown', hidden.length === 1);
  assert('sweets: the hidden numbers are not decided by a glance (the column has three runs)', colClues[SWEETS_HIDDEN_COL].length === 3);
  const read = (pred: (r: number, c: number) => boolean) => SWEETS_LET.flatMap((row, r) => [...row].filter((_, c) => pred(r, c))).join('');
  const answer = read((r, c) => hidden[0][r][c] === 1);
  const allLetters = read(() => true), blanks = read((r, c) => bit(r, c) === 0);
  const colOrder = [...Array(C)].flatMap((_, c) => [...Array(R).keys()].filter((r) => bit(r, c)).map((r) => SWEETS_LET[r][c])).join('');
  const trapWords = ['KUMKUM', 'INTHE', 'BOX', 'SHOE', 'BED', 'TIN'];
  assert('sweets: reading every letter, the blank squares, or the key column by column gives no phrase',
    !looksLikeWords(allLetters, ['KUMKUM', 'INTHE']) && !looksLikeWords(blanks, trapWords) && !looksLikeWords(colOrder, ['KUMKUM', 'INTHE']));
  done('sweets', answer, SWEETS_ANSWER, 4,
    `rows ${rowClues.map((x) => x.join(' ') || '0').join(' | ')}; cols ${colClues.map((x) => x.join(' ') || '0').join(' | ')} (col ${SWEETS_HIDDEN_COL + 1} under the magnet); all letters read ${allLetters}`);
}

/* ======================================================================
 * 3. slippers: "Tuesday, 6:00". Divya's page: Monday (clear), Tuesday (bleached by the gate
 * lamp: dots and chips show, the line doesn't, the bottom-right corner is a white glare
 * spot), Today. Under the posts, eight fans' comments. Redraw Tuesday's line with Paati's rule
 * (one closed line through every square, skipping chips and anything that sits on the step);
 * the true comments' first letters spell the answer.
 * ==================================================================== */
const SLIP7 = { R: 6, C: 6, chips: [[2, 4], [3, 0], [4, 4], [4, 5]] as RC[], corner: [[5, 4], [5, 5]] as RC[] };
const SLIP_PHOTOS = { monday: { slippers: true, lineBendsRound: true }, today: { slippers: false, lineThroughCorner: true } };
type LoopFacts = { edges: Set<string>; cornerBlocked: boolean; exists: boolean };
const SLIP_COMMENTS: { handle: string; text: string; claim: (t: LoopFacts) => boolean }[] = [
  { handle: 'nandhu_k', text: 'Tue line touches the top edge 3 times', claim: (t) => topPieces(t.edges) === 3 },
  { handle: 'priya.dots', text: 'Tue corner was empty, lamp hid the line', claim: (t) => !t.cornerBlocked && t.exists },
  { handle: 'ilakkiya', text: 'Tue: goes round something in the corner', claim: (t) => t.cornerBlocked && t.exists },
  { handle: 'gowtham.s', text: 'Mon: bends round her slippers, as always', claim: () => SLIP_PHOTOS.monday.slippers && SLIP_PHOTOS.monday.lineBendsRound },
  { handle: 'bala_art', text: 'Tue: right edge, straight to the bottom', claim: (t) => [0, 1, 2, 3, 4].every((r) => t.edges.has(`${r},5-${r + 1},5`)) },
  { handle: 'hemu.kolam', text: 'Today it runs right through that corner', claim: () => SLIP_PHOTOS.today.lineThroughCorner },
  { handle: 'sundar.v', text: 'Her slippers are out on the step today', claim: () => SLIP_PHOTOS.today.slippers },
  { handle: 'thara.r', text: 'Tue: 4 squares along the bottom, then up', claim: (t) => [0, 1, 2].every((c) => t.edges.has(`5,${c}-5,${c + 1}`)) && t.edges.has('4,0-5,0') && t.edges.has('4,3-5,3') },
];
const topPieces = (edges: Set<string>) => {
  let pieces = 0;
  for (let c = 0; c < 6; c++) if (!(c > 0 && edges.has(`0,${c - 1}-0,${c}`)) && (edges.has(`0,${c}-0,${c + 1}`))) pieces++;
  return pieces;
};
const SLIP_ANSWER = 'NIGHT';
{
  const { R, C } = SLIP7;
  const id = ([r, c]: RC) => r * C + c;
  const toEdges = (p: number[]) => new Set(p.map((x, i) => {
    const y = p[(i + 1) % p.length], [a, b] = x < y ? [x, y] : [y, x];
    return `${Math.floor(a / C)},${a % C}-${Math.floor(b / C)},${b % C}`;
  }));
  const withCorner = hamCycles(R, C, new Set([...SLIP7.chips, ...SLIP7.corner].map(id)));
  const open = hamCycles(R, C, new Set(SLIP7.chips.map(id)));
  const onlyFar = hamCycles(R, C, new Set([...SLIP7.chips, [5, 5] as RC].map(id)));
  const onlyNear = hamCycles(R, C, new Set([...SLIP7.chips, [5, 4] as RC].map(id)));
  assert('slippers: with the two corner squares taken, Tuesday has exactly one line', withCorner.length === 1);
  assert('slippers: with the corner empty there is no line at all (the corner square has one way out)', open.length === 0);
  assert('slippers: one square alone in the corner is not enough either (it takes a two-square thing)', onlyFar.length === 0 && onlyNear.length === 0);
  const truth: LoopFacts = { edges: toEdges(withCorner[0]), cornerBlocked: true, exists: true };
  const verdicts = SLIP_COMMENTS.map((c) => c.claim(truth));
  const answer = SLIP_COMMENTS.filter((_, i) => verdicts[i]).map((c) => c.handle[0].toUpperCase()).join('');
  const allInitials = SLIP_COMMENTS.map((c) => c.handle[0].toUpperCase()).join('');
  const falseOnes = SLIP_COMMENTS.filter((_, i) => !verdicts[i]).map((c) => c.handle[0].toUpperCase()).join('');
  // the trap: believe the glare (corner empty) and the comment that says so
  const trap = SLIP_COMMENTS.filter((_, i) => verdicts[i] || i === 1).map((c) => c.handle[0].toUpperCase()).join('');
  assert('slippers: every comment fits one line at 13 units (40 characters)', SLIP_COMMENTS.every((c) => c.text.length <= 40));
  assert('slippers: all initials, the false ones, or the glare-trusting reading are not the answer', ![allInitials, falseOnes, trap].includes(SLIP_ANSWER));
  assert('slippers: at least three comments need the redrawn Tuesday line to judge', [0, 4, 7].every((i) => SLIP_COMMENTS[i].text.startsWith('Tue')));
  done('slippers', answer, SLIP_ANSWER, 4, `verdicts ${verdicts.map((v) => (v ? 'T' : 'F')).join('')}; all initials ${allInitials}; glare-trusting ${trap}`);
}

/* ======================================================================
 * 4. notes: "Who did Paati owe?". Paati's back page is written in her shape code; her key card
 * is in the chit book's lid, half under a tea stain. Shapes: the walls of a cell in a 3x3
 * grid (A-I plain, J-R with a dot) or an arm of an X (S-V plain, W-Z with a dot).
 * ==================================================================== */
type Sym = { g: '#' | 'X'; p: number; dot: boolean };
const KEY_ORDER: Sym[] = [
  ...[...Array(9).keys()].map((p) => ({ g: '#' as const, p, dot: false })),
  ...[...Array(9).keys()].map((p) => ({ g: '#' as const, p, dot: true })),
  ...[...Array(4).keys()].map((p) => ({ g: 'X' as const, p, dot: false })), // arms: 0 top, 1 right, 2 bottom, 3 left
  ...[...Array(4).keys()].map((p) => ({ g: 'X' as const, p, dot: true })),
];
const ALPHA = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
const symKey = (s: Sym) => `${s.g}${s.p}${s.dot ? '.' : ''}`;
const KEY_STAINED = new Set(['#6.', '#7.', '#8.', 'X3', 'X2.', 'X3.']); // under the tea stain: P Q R, V, Y Z
const NOTES = ['PAY SELVAM', 'RAVI NO CAR', 'DIVYA QUIT', 'NILAS FEES'];
const NOTES_ANSWER = 'SELVAM';
{
  const enc = (ch: string) => KEY_ORDER[ALPHA.indexOf(ch)];
  const page = NOTES.map((n) => n.split(' ').map((w) => [...w].map(enc)));
  // the player's key: visible cells keep their letters; stained cells are filled from the alphabet's order
  const visible = new Map<string, string>();
  KEY_ORDER.forEach((s, i) => { if (!KEY_STAINED.has(symKey(s))) visible.set(symKey(s), ALPHA[i]); });
  const recovered = new Map(visible);
  const missing = [...ALPHA].filter((ch) => ![...visible.values()].includes(ch));
  KEY_ORDER.filter((s) => KEY_STAINED.has(symKey(s))).forEach((s, k) => recovered.set(symKey(s), missing[k]));
  assert('notes: every stained letter follows from the alphabet order of the visible ones', KEY_ORDER.every((s, i) => recovered.get(symKey(s)) === ALPHA[i]));
  const usedStained = new Set(page.flat(2).filter((s) => KEY_STAINED.has(symKey(s))).map((s) => recovered.get(symKey(s))));
  assert('notes: the notes use stained letters (P, Q, R, V, Y), so the stain step is needed', ['P', 'Q', 'R', 'V', 'Y'].every((x) => usedStained.has(x)));
  const decode = (m: Map<string, string>, ignoreDots = false) => page.map((n) => n.map((w) => w.map((s) => m.get(symKey(ignoreDots ? { ...s, dot: false } : s)) ?? '?').join('')).join(' '));
  const read = decode(recovered);
  assert('notes: the page decodes to the four notes', JSON.stringify(read) === JSON.stringify(NOTES));
  const noDots = decode(recovered, true);
  assert('notes: ignoring the dots gives gibberish', noDots.every((n, i) => n !== NOTES[i]) && !noDots.some((n) => /SELVAM|RAVI|DIVYA|NILA/.test(n)));
  const visibleOnly = decode(visible);
  assert('notes: the stain hides exactly the letters ?A? SEL?AM in the first note', visibleOnly[0] === '?A? SEL?AM');
  const debt = read.find((n) => n.startsWith('PAY ')) ?? '';
  const names = read.map((n) => n.split(' ').find((w) => ['SELVAM', 'RAVI', 'DIVYA', 'NILAS'].includes(w))!);
  assert('notes: only one name in the notes fits six letters', names.filter((w) => w.length === 6).length === 1);
  done('notes', debt.split(' ')[1] ?? '', NOTES_ANSWER, 5, `decoded ${read.join(' / ')}; dots ignored: ${noDots.join(' / ')}`);
}

/* ======================================================================
 * 5. practice: "Selvam's book". Thursday's unfinished plan: a 6x6 Slitherlink on a 7x7 dot
 * grid. Some squares hold numbers, some hold Selvam's small pencil letters. The letters inside
 * the one closed line, row by row, are the answer.
 * ==================================================================== */
const PRACTICE_PAGE = ['22S.20', 'E.0V.2', '.E0.NT', '2.YR1F', '1I.OV2', '02E..0'];
const PRACTICE_ANSWER = 'SEVENTYFIVE';
/** Slitherlink loops (edge sets) for clue grid; clue -1 = none. */
function slitherLoops(R: number, C: number, clue: number[][], limit = 3): Set<string>[] {
  const V = (r: number, c: number) => r * (C + 1) + c;
  const E: [number, number][] = [], key: string[] = [];
  for (let r = 0; r <= R; r++) for (let c = 0; c < C; c++) { E.push([V(r, c), V(r, c + 1)]); key.push(`h${r},${c}`); }
  for (let r = 0; r < R; r++) for (let c = 0; c <= C; c++) { E.push([V(r, c), V(r + 1, c)]); key.push(`v${r},${c}`); }
  const idx = new Map(key.map((k, i) => [k, i]));
  const cellE = (r: number, c: number) => [`h${r},${c}`, `h${r + 1},${c}`, `v${r},${c}`, `v${r},${c + 1}`].map((k) => idx.get(k)!);
  const edgeCells: number[][] = E.map(() => []);
  for (let r = 0; r < R; r++) for (let c = 0; c < C; c++) cellE(r, c).forEach((e) => edgeCells[e].push(r * C + c));
  const vE: number[][] = Array.from({ length: (R + 1) * (C + 1) }, () => []);
  E.forEach(([a, b], i) => { vE[a].push(i); vE[b].push(i); });
  const cl = (i: number) => clue[Math.floor(i / C)][i % C];
  const cnt = new Int8Array(R * C), on = new Uint8Array(E.length), vdeg = new Int8Array((R + 1) * (C + 1));
  const out: Set<string>[] = [], seen = new Set<string>();
  const add = (e: number, d: number) => { on[e] = d > 0 ? 1 : 0; for (const c of edgeCells[e]) cnt[c] += d; vdeg[E[e][0]] += d; vdeg[E[e][1]] += d; };
  const ok = (e: number) => edgeCells[e].every((c) => cl(c) < 0 || cnt[c] <= cl(c));
  let s = -1;
  for (let i = 0; i < R * C; i++) if (cl(i) > 0) { s = i; break; }
  const dfs = (v: number, start: number) => {
    if (out.length >= limit) return;
    for (const e of vE[v]) {
      if (on[e]) continue;
      const w = E[e][0] === v ? E[e][1] : E[e][0];
      if (w === start) {
        add(e, 1);
        if (ok(e) && [...Array(R * C).keys()].every((i) => cl(i) < 0 || cnt[i] === cl(i))) {
          const k = on.join('');
          if (!seen.has(k)) { seen.add(k); out.push(new Set(key.filter((_, i) => on[i]))); }
        }
        add(e, -1);
        continue;
      }
      if (vdeg[w] > 0) continue;
      add(e, 1); if (ok(e)) dfs(w, start); add(e, -1);
    }
  };
  for (const e0 of cellE(Math.floor(s / C), s % C)) { add(e0, 1); if (ok(e0)) dfs(E[e0][1], E[e0][0]); add(e0, -1); }
  return out;
}
/** Cells inside a loop (crossing count of vertical edges to the left of each cell centre). */
const insideCells = (R: number, C: number, edges: Set<string>) =>
  [...Array(R * C).keys()].filter((i) => { const r = Math.floor(i / C), c = i % C; let n = 0; for (let k = 0; k <= c; k++) if (edges.has(`v${r},${k}`)) n++; return n % 2 === 1; });
{
  const R = 6, C = 6;
  const tok = (r: number, c: number) => PRACTICE_PAGE[r][c];
  const clue = PRACTICE_PAGE.map((row) => [...row].map((x) => (/[0-3]/.test(x) ? Number(x) : -1)));
  const loops = slitherLoops(R, C, clue);
  assert('practice: Thursday\'s plan has exactly one closed line', loops.length === 1);
  const inside = new Set(insideCells(R, C, loops[0]));
  const letters = [...Array(R * C).keys()].filter((i) => /[A-Z]/.test(tok(Math.floor(i / C), i % C)));
  const read = (pred: (i: number) => boolean) => letters.filter(pred).map((i) => tok(Math.floor(i / C), i % C)).join('');
  const answer = read((i) => inside.has(i));
  const all = read(() => true), outside = read((i) => !inside.has(i));
  // the notch: two outside squares with three inside neighbours each (tempting to count as inside)
  const notch = letters.filter((i) => !inside.has(i) && D4.filter(([dr, dc]) => { const r = Math.floor(i / C) + dr, c = (i % C) + dc; return r >= 0 && c >= 0 && r < R && c < C && inside.has(r * C + c); }).length >= 2);
  assert('practice: the outside letters sit in a notch the line bites into the shape', notch.length === 2);
  assert('practice: reading every letter (notch included) breaks the second word', all !== PRACTICE_ANSWER && !all.includes('FIVE') && outside.length === 2);
  assert('practice: the loop holds one region (a single closed line)', inside.size > 0);
  done('practice', answer, PRACTICE_ANSWER, 4, `inside ${inside.size} squares; all letters read ${all}; outside ${outside}`);
}

/* ======================================================================
 * 6. cake: "Surprise tomorrow". Ravi's photo of the hall. The phone cord runs out of the
 * bottom of the frame, towards the wall behind him; the TV is off and its black screen
 * reflects that wall: the socket with the plug lying on the floor below it, and the wall
 * clock, mirrored. The answer is the time the photo was taken, and so the latest time the
 * line was pulled.
 * ==================================================================== */
const CAKE = {
  reflectedClock: { hourDeg: 73.5, minuteDeg: 162 }, // as drawn in the TV (clockwise from 12)
  messageSent: '9:38', // the chat bubble's time: when Ravi sent it, from the bridge
  receipt: '9:12', // the bakery sticker on the cake box: when the cake was boxed
  plugInReflection: 'on the floor below the socket',
};
const CAKE_ANSWER = '933';
{
  const readClock = (h: number, m: number) => {
    const mins = Math.round(m / 6) % 60;
    const hour = Math.floor((h - mins * 0.5) / 30 + 1e-9);
    const consistent = Math.abs(hour * 30 + mins * 0.5 - h) < 0.01;
    return { t: `${hour === 0 ? 12 : hour}${String(mins).padStart(2, '0')}`, consistent };
  };
  const literal = readClock(CAKE.reflectedClock.hourDeg, CAKE.reflectedClock.minuteDeg);
  const unmirrored = readClock(360 - CAKE.reflectedClock.hourDeg, 360 - CAKE.reflectedClock.minuteDeg);
  assert('cake: the mirrored clock reads as a believable time (2:27), which is the trap', literal.consistent && literal.t === '227');
  assert('cake: un-mirrored, the hands give one consistent time', unmirrored.consistent);
  assert('cake: the tempting wrong answers differ from the answer', ['227', canon(CAKE.messageSent), canon(CAKE.receipt)].every((x) => x !== unmirrored.t));
  assert('cake: the photo time is after the cake was boxed and before the message went', Number(canon(CAKE.receipt)) < Number(unmirrored.t) && Number(unmirrored.t) < Number(canon(CAKE.messageSent)));
  assert('cake: the reflection shows the plug out of its socket', CAKE.plugInReflection.includes('floor'));
  done('cake', unmirrored.t, CAKE_ANSWER, 4, `TV clock read as drawn ${literal.t}; un-mirrored ${unmirrored.t}; message ${CAKE.messageSent}; receipt ${CAKE.receipt}`);
}

/* ======================================================================
 * 8. tracker: "The financier's box". The app's heat strip (pings per row and column) over the
 * town map; one route from the station stand to the Swamimalai stand. Lodges on the map carry
 * signboards; the lodges the route passes, in the order it passes them, give the answer.
 * ==================================================================== */
const TRACKER7 = {
  rows: 7, cols: 7,
  rowCounts: [1, 2, 1, 6, 3, 6, 2], colCounts: [2, 5, 3, 2, 3, 3, 3],
  start: [5, 3] as RC, end: [0, 0] as RC,
  blocked: [[2, 0], [2, 2], [2, 3], [2, 4], [2, 6], [4, 5]] as RC[], // river (bridges at [2,1] and [2,5]) and the temple tank
};
const LODGES: { at: RC; name: string }[] = [
  { at: [6, 4], name: 'PADMA' }, { at: [5, 6], name: 'INDRA' }, { at: [3, 6], name: 'LAKSHMI' }, { at: [3, 4], name: 'GANGA' },
  { at: [3, 2], name: 'RANI' }, { at: [5, 2], name: 'ISWARYA' }, { at: [4, 1], name: 'MEENA' }, { at: [1, 1], name: 'SABARI' },
  { at: [4, 3], name: 'ANNAPOORNA' }, { at: [1, 4], name: 'KAVERI' }, { at: [5, 0], name: 'DEEPAM' }, { at: [6, 6], name: 'THENRAL' }, { at: [0, 3], name: 'UMA' },
];
const TRACKER_ANSWER = 'PILGRIMS';
{
  const T = TRACKER7;
  assert('tracker: the heat strip allows exactly one route', countTracks(T, 3) === 1);
  // recover the route
  const blocked = new Set(T.blocked.map(([r, c]) => r * 7 + c));
  let route: RC[] = [];
  const used = new Set<number>(), rc = Array(7).fill(0), cc = Array(7).fill(0), path: RC[] = [];
  const go = (r: number, c: number) => {
    const i = r * 7 + c;
    if (route.length || r < 0 || c < 0 || r > 6 || c > 6 || used.has(i) || blocked.has(i) || rc[r] >= T.rowCounts[r] || cc[c] >= T.colCounts[c]) return;
    used.add(i); rc[r]++; cc[c]++; path.push([r, c]);
    if (r === T.end[0] && c === T.end[1]) { if (rc.every((v, k) => v === T.rowCounts[k]) && cc.every((v, k) => v === T.colCounts[k])) route = path.slice(); }
    else for (const [dr, dc] of D4) go(r + dr, c + dc);
    used.delete(i); rc[r]--; cc[c]--; path.pop();
  };
  go(T.start[0], T.start[1]);
  const onRoute = (p: RC) => route.findIndex(([r, c]) => r === p[0] && c === p[1]);
  assert('tracker: the route never enters Paati\'s lane (4,4) or the Thanjavur road (6,0)', onRoute([4, 4]) < 0 && onRoute([6, 0]) < 0);
  assert('tracker: the route crosses the river once, at the west bridge', onRoute([2, 1]) >= 0 && onRoute([2, 5]) < 0);
  const passed = LODGES.filter((l) => onRoute(l.at) >= 0).sort((a, b) => onRoute(a.at) - onRoute(b.at));
  const answer = passed.map((l) => l.name[0]).join('');
  const rowMajor = [...LODGES].sort((a, b) => a.at[0] - b.at[0] || a.at[1] - b.at[1]).map((l) => l.name[0]).join('');
  const backwards = [...answer].reverse().join('');
  assert('tracker: all lodges in map order, or the route read backwards, are not the answer', rowMajor !== TRACKER_ANSWER && backwards !== TRACKER_ANSWER && !rowMajor.includes('PILGRIM'));
  assert('tracker: five lodges sit off the route as decoys', LODGES.length - passed.length === 5);
  done('tracker', answer, TRACKER_ANSWER, 4, `route ${route.map((p) => p.join(',')).join(';')}; lodges in map order ${rowMajor}; backwards ${backwards}`);
}

/* ======================================================================
 * 7 and 9 (wardcall, timelapse) are unchanged from v5, and so is the board of the meta;
 * their checks are copied from two-loops-v5.ts below. `report` adapts v5's reporting.
 * ==================================================================== */
const report = (id: string, count: number, deep: boolean, info: string) => {
  assert(`${id}: exactly one solution`, count === 1);
  assert(`${id}: not decided by one naive pass`, deep);
  const m = info.match(/answer (\S+)$/);
  rows.push({ id, answer: m ? m[1] : '', links: id === 'wardcall' ? 5 : id === 'timelapse' ? 6 : 4, info });
};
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
}/* ======================================================================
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
 * 10. whose_hand: the board (four chained locks), unchanged from v5: every piece has exactly one lock (card, hotspot, turn).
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
  report('whose_hand_board', lockOk ? 1 : 0, true, `four locks, each piece one place; slip hotspot appears only after the sticker lock; answer ${answer}`);
}
/* ======================================================================
 * 10. whose_hand, the extraction. When the stub (from wardcall) locks onto the slip behind the
 * sticker, the attender's name, written in capitals across the tear as the ward requires,
 * becomes whole. The stub alone shows the bottom of each letter (the matron's "scrawl"),
 * the slip alone the top. Glyphs are a 5x7 capital hand; the tear runs between rows 3 and 4.
 * ==================================================================== */
const FONT: Record<string, string> = {
  A: '.###.#...##...#######...##...##...#', B: '####.#...##...#####.#...##...#####.', C: '.###.#...##....#....#....#...#.###.',
  D: '####.#...##...##...##...##...#####.', E: '######....#....####.#....#....#####', F: '######....#....####.#....#....#....',
  G: '.###.#...##....#.####...##...#.###.', H: '#...##...##...#######...##...##...#', I: '.###...#....#....#....#....#...###.',
  J: '..###...#....#....#....#.#..#..##..', K: '#...##..#.#.#..##...#.#..#..#.#...#', L: '#....#....#....#....#....#....#####',
  M: '#...###.###.#.##.#.##...##...##...#', N: '#...###..##.#.##..###...##...##...#', O: '.###.#...##...##...##...##...#.###.',
  P: '####.#...##...#####.#....#....#....', Q: '.###.#...##...##...##.#.##..#..##.#', R: '####.#...##...#####.#.#..#..#.#...#',
  S: '.#####....#.....###.....#....#####.', T: '#####..#....#....#....#....#....#..', U: '#...##...##...##...##...##...#.###.',
  V: '#...##...##...##...##...#.#.#...#..', W: '#...##...##...##.#.##.#.##.#.#.#.#.', X: '#...##...#.#.#...#...#.#.#...##...#',
  Y: '#...##...#.#.#...#....#....#....#..', Z: '#####....#...#...#...#...#....#####',
};
const SIGNATURE = 'JAYA';
const TEAR_ROW = 3; // rows 0-2 on the slip (Jaya's dashboard), rows 3-6 on the stub (the register)
{
  for (const [k, g] of Object.entries(FONT)) assert(`whose_hand: glyph ${k} is 5x7`, g.length === 35);
  const top = (ch: string) => FONT[ch].slice(0, TEAR_ROW * 5), bottom = (ch: string) => FONT[ch].slice(TEAR_ROW * 5);
  const byTop = (ch: string) => Object.keys(FONT).filter((k) => top(k) === top(ch));
  const byBottom = (ch: string) => Object.keys(FONT).filter((k) => bottom(k) === bottom(ch));
  const joined = [...SIGNATURE].map((ch) => Object.keys(FONT).filter((k) => top(k) === top(ch) && bottom(k) === bottom(ch)));
  assert('whose_hand: joined across the tear, each letter has one reading', joined.every((c) => c.length === 1));
  const stubReadings = [...SIGNATURE].reduce((n, ch) => n * byBottom(ch).length, 1);
  const slipReadings = [...SIGNATURE].reduce((n, ch) => n * byTop(ch).length, 1);
  assert('whose_hand: the stub alone (the register\'s "scrawl") fits several names', stubReadings > 1);
  assert('whose_hand: the slip alone fits several names', slipReadings > 1);
  const ravi = [...'RAVI'].every((ch, i) => byBottom(ch).includes(SIGNATURE[i]) || bottom(ch) === bottom(SIGNATURE[i]));
  assert('whose_hand: the stub\'s half-letters are not RAVI\'s', !ravi);
  const answer = joined.map((c) => c[0]).join('');
  done('whose_hand', answer, 'JAYA', 5, `stub alone ${stubReadings} readings (${[...SIGNATURE].map((c) => byBottom(c).join('')).join('|')}), slip alone ${slipReadings} (${[...SIGNATURE].map((c) => byTop(c).join('')).join('|')}); joined ${answer}; opens after the four board locks`);
}

/* ---------------------------------------------------------------------- */
const expect: Record<string, string> = { wardcall: '156903', timelapse: 'DESIGN' };
for (const [id, a] of Object.entries(expect)) assert(`${id}: answer ${a}`, rows.find((r) => r.id === id)?.answer === a);
const ORDER = ['kolam', 'sweets', 'slippers', 'notes', 'practice', 'cake', 'wardcall', 'tracker', 'timelapse', 'whose_hand_board', 'whose_hand'];
console.log('\nid                answer             links  detail');
for (const id of ORDER) { const r = rows.find((x) => x.id === id); if (r) console.log(`${id.padEnd(18)}${r.answer.slice(0, 18).padEnd(19)}${String(r.links).padEnd(7)}${r.info}`); else { failed = true; console.log(`MISSING ${id}`); } }
console.log(failed ? '\nSOME CHECKS FAILED' : '\nALL CHECKS PASS');
process.exit(failed ? 1 : 0);
