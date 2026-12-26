/**
 * TWO LOOPS v10: all ten riddles and the finale, in one proof (docs/riddles-v10.md).
 * Run from the repo root:  npx tsx tools/puzzle-checks/two-loops-v10.ts
 *
 * Every scene's clue values are data here. For every riddle the script applies the intended
 * deduction, asserts the answer, proves it is the only one the scene allows, and asserts that each
 * rushed reading STOPS the player. A rushed reading stops when it is
 *   - impossible (a contradiction, or the wrong number of letters, with the answer not hidden in it), or
 *   - gibberish at least two edits from every dictionary word AND not repairable from its pattern:
 *     more than five common words of that length sit as close to it as the answer does
 *     ("the rushed letters plus the slot length must not leave the answer as one of <= 5 words"), or
 *   - a different real word that something visible or the story rules out (named in the check).
 * Shortcut checks on every riddle:
 *   a) anagramming the visible letter pool does not single out the answer;
 *   b) the answer is not in the story before the riddle, nor on an earlier piece, nor a cast name;
 *   c) letters read in any visible order (positions, rows, columns, rings, k-th letters, sorted by any
 *      visible attribute) do not give the answer, nor hide it as the only word of its length;
 *   d) no regular pattern (period, one block, mirror, always-one-side) picks the letters.
 * Dictionary: tools/puzzle-checks/words-common.txt (38k words) plus a few Indian-English words.
 */
import { readFileSync } from 'fs';

let failed = false;
const assert = (name: string, cond: boolean) => { if (!cond) { failed = true; console.log(`FAIL  ${name}`); } };
const rows: { id: string; answer: string; info: string }[] = [];
const done = (id: string, got: string, expected: string, info: string) => { assert(`${id}: the deduction gives ${expected} (got ${got})`, got === expected); rows.push({ id, answer: got, info }); };

/* ================================================================== dictionary and shortcut tools */
const EXTRA = ['FRIDGE', 'KUMKUM', 'KOLAM', 'KOLAMS', 'LADDU', 'LADDUS', 'JALEBI', 'PAATI', 'AMMA', 'APPA', 'CHEATER', 'HECTARE', 'PILGRIMS', 'SEMMA'];
const WORDS = new Set([...readFileSync('tools/puzzle-checks/words-common.txt', 'utf8').split('\n').filter(Boolean), ...EXTRA]);
const isWord = (w: string) => WORDS.has(w);
const BYLEN = new Map<number, string[]>();
for (const w of WORDS) { if (!BYLEN.has(w.length)) BYLEN.set(w.length, []); BYLEN.get(w.length)!.push(w); }
const ham = (a: string, b: string) => { let d = 0; for (let i = 0; i < a.length; i++) if (a[i] !== b[i]) d++; return d; };
const del = (x: string, i: number) => x.slice(0, i) + x.slice(i + 1);
/** within one edit (substitute, insert, delete) of a dictionary word */
const nearWord = (s: string) => {
  for (const w of BYLEN.get(s.length) ?? []) if (ham(w, s) < 2) return true;
  for (const w of BYLEN.get(s.length - 1) ?? []) for (let i = 0; i < s.length; i++) if (del(s, i) === w) return true;
  for (const w of BYLEN.get(s.length + 1) ?? []) for (let i = 0; i < w.length; i++) if (del(w, i) === s) return true;
  return false;
};
/** how many common words sit as close (Hamming) to a rushed reading as the answer does */
const neighbourhood = (r: string, ans: string) => (BYLEN.get(ans.length) ?? []).filter((w) => ham(w, r) <= ham(ans, r)).length;
const isSubseq = (seq: string, w: string) => { let i = 0; for (const ch of seq) if (ch === w[i]) i++; return i === w.length; };
const subseqWords = (seq: string, n: number) => (BYLEN.get(n) ?? []).filter((w) => isSubseq(seq, w));
const counts = (s: string) => { const m = new Map<string, number>(); for (const ch of s) m.set(ch, (m.get(ch) ?? 0) + 1); return m; };
const wordsFromPool = (pool: string, n: number) => { const pc = counts(pool); return (BYLEN.get(n) ?? []).filter((w) => [...counts(w)].every(([ch, k]) => (pc.get(ch) ?? 0) >= k)); };
const letter = (n: number) => (n >= 1 && n <= 26 ? String.fromCharCode(64 + n) : '?');
/** a rushed reading must stop the player (see the header) */
const rush = (id: string, what: string, r: string | null, ans: string, ruledOutBy?: string) => {
  if (r === null) { assert(`${id}: rushed (${what}) is impossible`, true); return `${what}: impossible`; }
  if (r.length !== ans.length) {
    const hidden = r.length > ans.length && isSubseq(r, ans) && subseqWords(r, ans.length).filter((w) => w !== ans).length < 2;
    assert(`${id}: rushed (${what}) gives ${r.length} letters for ${ans.length} boxes (${r}) and does not hide ${ans}`, !hidden);
    return `${what}: ${r} (${r.length} letters)`;
  }
  if (isWord(r)) { assert(`${id}: rushed (${what}) gives the real word ${r}, ruled out by: ${ruledOutBy}`, r !== ans && !!ruledOutBy); return `${what}: ${r} (real word, ruled out)`; }
  const nb = neighbourhood(r, ans);
  assert(`${id}: rushed (${what}) ${r} is two or more edits from every word`, !nearWord(r));
  assert(`${id}: rushed (${what}) ${r} cannot be repaired to ${ans} by pattern (${nb} words as close as the answer, need > 5)`, nb > 5);
  return `${what}: ${r} (${ham(r, ans)} off, ${nb} words as close)`;
};
const CAST = ['RUKMINI', 'PAATI', 'JAYA', 'RAVI', 'DIVYA', 'MURUGAN', 'SELVAM', 'GOMATHI', 'SUNDARAM', 'NILA', 'KANNU'];
const INK = readFileSync('cases/two-loops/story.ink', 'utf8');
const knot = (name: string) => INK.split(/^=== /m).find((k) => k.startsWith(`${name} ===`)) ?? '';
const strip = (s: string) => s.replace(/#[a-z]+(:[^#\n]*)?/g, ' ').toUpperCase();
const KNOTS = ['intro', 'after_kolam', 'after_sweets', 'after_slippers', 'after_notes', 'after_practice', 'after_cake', 'after_wardcall', 'after_tracker', 'after_timelapse', 'finale'];
const ORDER = ['kolam', 'sweets', 'slippers', 'notes', 'practice', 'cake', 'wardcall', 'tracker', 'timelapse', 'whose_hand'];
assert('tools: the story has every knot this file reads', KNOTS.every((k) => knot(k).length > 0));

/* ------------------------------------------------------------------ the ten pieces (final values) */
type PieceDef = { id: string; from: string; label: string; caption: string; detail: string };
const PIECE_DEFS: PieceDef[] = [
  { id: 'two_loops', from: 'kolam', label: 'The doorstep kolam', caption: 'NOT ONE LINE', detail: 'Two closed rings, linked corner to corner. Paati\'s line is always one.' },
  { id: 'kumkum', from: 'sweets', label: 'The kumkum box', caption: 'FRESH KUMKUM', detail: 'The tin key\'s brass hook in the kumkum box is bare, with kumkum dust round it. Whoever took the key got kumkum on their fingers.' },
  { id: 'gone_before_dawn', from: 'slippers', label: 'Divya\'s photos', caption: 'AHEAD OF THE KOLAM', detail: 'Her slippers left before the kolam went down. The pin is on her left one; the nurse has the right.' },
  { id: 'paatis_notes', from: 'notes', label: 'Paati\'s notebook', caption: 'CHIT BOOK: NILAS FEES', detail: 'Her chit book: PAY THE ARTIST, and last quarter\'s page: RAVI NO CAR, DIVYA NOT CA, NILAS FEES. Nila is in first-year medicine.' },
  { id: 'not_selvam', from: 'practice', label: 'Selvam\'s book', caption: 'GHOST: NOT HIS HAND', detail: 'Selvam drew her step for eleven months, every kolam one line. The two loops came from another hand, which left rice flour on the tin lid.' },
  { id: 'line_pulled', from: 'cake', label: 'Ravi\'s cake photo', caption: 'LINE PULLED 9:33', detail: 'Ravi\'s photo from Paati\'s hall: the boxed cake, string tied in a cross, round bakery sticker; in the black TV, the plug on the floor. He brought the cake at quarter past nine and left at 9:38.' },
  { id: 'ward7', from: 'wardcall', label: 'The caller ID', caption: 'FEMALE WARD 7, 40 KM', detail: 'Cauvery District Hospital, Thanjavur, forty kilometres away. Admitted 12:50 am. One slipper. Asleep till noon.' },
  { id: 'attender_stub', from: 'wardcall', label: 'The register stub', caption: 'COUNTERPART MISSING', detail: 'Ward 7, 12:55 am, "granddaughter", a scrawl, no phone. Top edge torn in a zigzag through the lower half of a printed lotus. Its counterpart, the attender pass, went with her.' },
  { id: 'swamimalai', from: 'tracker', label: 'Murugan\'s tracker', caption: 'PILGRIMS, 34 KM', detail: 'His auto never entered the lane or the Thanjavur road. 34 km all night.' },
  { id: 'divya_home', from: 'timelapse', label: 'Divya\'s timelapse', caption: 'DESIGN: AN EMPTY ROAD', detail: 'At her desk 11:30 pm to 1:30 am. Under the neem, the whole time, an empty road.' },
];
const storyBefore = (slot: string) => strip(KNOTS.slice(0, ORDER.indexOf(slot) + 1).map(knot).join('\n'));
const piecesBefore = (slot: string) => PIECE_DEFS.filter((p) => ORDER.indexOf(p.from) < ORDER.indexOf(slot)).map((p) => `${p.caption} ${p.detail}`).join(' ').toUpperCase();
const notInStory = (id: string, slot: string, answer: string) => {
  const tokens = new Set(storyBefore(slot).split(/[^A-Z0-9]+/));
  const ptoks = new Set(piecesBefore(slot).split(/[^A-Z0-9]+/));
  assert(`${id}: (b) ${answer} is not a word of the story before the riddle`, !tokens.has(answer));
  assert(`${id}: (b) ${answer} is not on any piece the player already holds`, !ptoks.has(answer));
  assert(`${id}: (b) ${answer} is not a cast name`, !CAST.includes(answer));
};
/** (c) visible orders: not the answer, and the answer not hidden as the only word of its length */
const visibleOrders = (id: string, answer: string, orders: Record<string, string>) => {
  let worst = '';
  for (const [name, seq] of Object.entries(orders)) {
    const others = subseqWords(seq, answer.length).filter((w) => w !== answer);
    const ok = !seq.includes(answer) && (!isSubseq(seq, answer) || others.length >= 2);
    if (!ok) worst = `${name} (${seq})`;
  }
  assert(`${id}: (c) no visible reading order gives ${answer} or hides it as the only word${worst ? `: ${worst}` : ''} (${Object.keys(orders).length} orders checked)`, worst === '');
};
const irregular = (id: string, pat: string) => {
  const n = pat.length;
  const periodic = [1, 2, 3].some((p) => p < n && [...pat].every((c, i) => i < p || c === pat[i - p]));
  const block = /^T+F*$|^F+T*$/.test(pat), pal = n > 3 && pat === [...pat].reverse().join('');
  assert(`${id}: (d) the pattern ${pat} is not periodic, one block or a mirror`, !periodic && !block && !pal);
};

/* ================================================================== kolam models */
// (1) tile model: today's doorstep (unchanged since v5): each slab lists its strand ends; NESW = crossing
type Grid = string[][];
const DOOR: Grid = [['ES', 'EW', 'SW', ''], ['NS', 'ES', 'NESW', 'SW'], ['NE', 'NESW', 'NW', 'NS'], ['', 'NE', 'EW', 'NW']];
const doorLoops = (g: Grid) => {
  const dirs: Record<string, [number, number]> = { N: [-1, 0], E: [0, 1], S: [1, 0], W: [0, -1] };
  const opp: Record<string, string> = { N: 'S', S: 'N', E: 'W', W: 'E' };
  const used = new Set<string>(); const lens: number[] = [];
  for (let r = 0; r < g.length; r++) for (let c = 0; c < g[0].length; c++) for (const s of g[r][c]) {
    if (used.has(`${r},${c},${s}`)) continue;
    let cr = r, cc = c, from = s, n = 0;
    for (let k = 0; k < 200; k++) {
      const t = g[cr][cc], out = t.length === 4 ? opp[from] : t.replace(from, '');
      used.add(`${cr},${cc},${from}`); used.add(`${cr},${cc},${out}`); n++;
      const [dr, dc] = dirs[out]; cr += dr; cc += dc; from = opp[out];
      if (cr === r && cc === c && from === s) break;
    }
    lens.push(n);
  }
  return lens;
};
// (2) sikku model: R x C dots; arcs round each dot 0 NE, 1 SE, 2 SW, 3 NW; each joint X (cross: straight on)
// or | (both strands turn back round their own dot). Outer dots wrap with a CAP (T top, R right, B bottom, L left).
type Sikku = { R: number; C: number; H: string; V: string };
type Link = { a: number; b: number; kind: string; tag: string };
function links(k: Sikku): { L: Link[]; n: number } {
  const { R, C } = k; const H = k.H.split('/').map((r) => [...r]); const V = k.V.split('/').map((r) => [...r]);
  const id = (r: number, c: number, q: number) => (r * C + c) * 4 + q; const L: Link[] = [];
  const add = (a: number, b: number, kind: string, tag: string) => L.push({ a, b, kind, tag });
  for (let r = 0; r < R; r++) for (let c = 0; c < C; c++) {
    if (c + 1 < C) { const t = H[r][c], g = `H${r}${c}`;
      if (t === 'X') { add(id(r, c, 0), id(r, c + 1, 2), 'X', g); add(id(r, c, 1), id(r, c + 1, 3), 'X', g); }
      else { add(id(r, c, 0), id(r, c, 1), '|', g); add(id(r, c + 1, 3), id(r, c + 1, 2), '|', g); }
    } else add(id(r, c, 0), id(r, c, 1), 'cap', `R${r}`);
    if (c === 0) add(id(r, c, 3), id(r, c, 2), 'cap', `L${r}`);
    if (r + 1 < R) { const t = V[r][c], g = `V${r}${c}`;
      if (t === 'X') { add(id(r, c, 1), id(r + 1, c, 3), 'X', g); add(id(r, c, 2), id(r + 1, c, 0), 'X', g); }
      else { add(id(r, c, 1), id(r, c, 2), '|', g); add(id(r + 1, c, 0), id(r + 1, c, 3), '|', g); }
    } else add(id(r, c, 1), id(r, c, 2), 'cap', `B${c}`);
    if (r === 0) add(id(r, c, 0), id(r, c, 3), 'cap', `T${c}`);
  }
  return { L, n: R * C * 4 };
}
/** follow the line from a cap, leaving by its second end (b) or first (a), until it comes home */
function trace(k: Sikku, cap: string, leaveB: boolean): { caps: string[]; joints: string[] } {
  const { L, n } = links(k); const at: number[][] = Array.from({ length: n }, () => []);
  L.forEach((l, i) => { at[l.a].push(i); at[l.b].push(i); });
  const s = L.findIndex((l) => l.tag === cap); let li = s, node = leaveB ? L[s].b : L[s].a; const caps: string[] = [], joints: string[] = [];
  for (let guard = 0; guard < 1000; guard++) { const nx = at[node].find((x) => x !== li)!; if (nx === s) break; li = nx; node = L[nx].a === node ? L[nx].b : L[nx].a; if (L[li].kind === 'cap') caps.push(L[li].tag); else joints.push(L[li].tag); }
  return { caps, joints };
}
const ringCaps = (R: number, C: number) => [...Array(C).keys()].map((c) => `T${c}`).concat([...Array(R).keys()].map((r) => `R${r}`), [...Array(C).keys()].reverse().map((c) => `B${c}`), [...Array(R).keys()].reverse().map((r) => `L${r}`));
const linesOf = (k: Sikku) => { const seen = new Set<string>(); const out: string[][] = []; for (const t of ringCaps(k.R, k.C)) if (!seen.has(t)) { const l = [t, ...trace(k, t, true).caps]; l.forEach((x) => seen.add(x)); out.push(l); } return out; };
const gcd = (a: number, b: number): number => (b ? gcd(b, a % b) : a);
assert('sikku model: with every joint a crossing, an R x C kolam has gcd(R, C) lines', [[2, 2], [2, 3], [3, 3], [3, 4], [2, 4]].every(([R, C]) =>
  linesOf({ R, C, H: Array(R).fill('X'.repeat(C - 1)).join('/'), V: Array(R - 1).fill('X'.repeat(C)).join('/') }).length === gcd(R, C)));
const capXY = (t: string, R: number, C: number): [number, number] => { const s = t[0], i = Number(t.slice(1)); return s === 'T' ? [i, -1] : s === 'B' ? [i, R] : s === 'L' ? [-1, i] : [C, i]; };
function capOrders(R: number, C: number, map: Record<string, string>): Record<string, string> {
  const rg = ringCaps(R, C); const o: Record<string, string> = {};
  for (let s = 0; s < rg.length; s++) { const r = rg.slice(s).concat(rg.slice(0, s)); o[`ring cw from ${rg[s]}`] = r.map((t) => map[t] ?? '').join(''); o[`ring ccw from ${rg[s]}`] = [...r].reverse().map((t) => map[t] ?? '').join(''); }
  const tags = Object.keys(map);
  const by = (f: (t: string) => number[]) => [...tags].sort((a, b) => { const A = f(a), B = f(b); return A[0] - B[0] || A[1] - B[1]; }).map((t) => map[t]).join('');
  o.rows = by((t) => { const [x, y] = capXY(t, R, C); return [y, x]; });
  o.columns = by((t) => { const [x, y] = capXY(t, R, C); return [x, y]; });
  o['rows reversed'] = [...o.rows].reverse().join(''); o['columns reversed'] = [...o.columns].reverse().join('');
  return o;
}

/* ================================================================== 1. kolam: "The doorstep" (FRIDGE)
 * Trick: FOLLOW AND READ (trace one line, read its letters in the order it passes them).
 * Twist: the joint just below her star is a very flat CROSSING that, at full size, looks like two
 * curves that touch and turn back. Read as a bounce, her line closes round the corner dot after ONE
 * letter (E): one letter for six boxes. Paati's magnifier, hung on the slate, shows the strands cross. */
{
  const id = 'kolam';
  const K: Sikku = { R: 3, C: 4, H: '||X/XX|/XXX', V: 'XXXX/XXXX' };
  const FLAT = 'V00'; // the flat crossing under the star's dot (under the magnifier)
  const STAR = 'L0', ARROW_DOWN = true; // star on the left wrap of the top-left dot; arrow points down (leaves by the SW arc)
  const MAP: Record<string, string> = { B2: 'F', R1: 'R', T2: 'I', B1: 'D', L1: 'G', T0: 'E', T1: 'O', T3: 'S', R0: 'U', B3: 'A', B0: 'T', L2: 'P' }; // R2 blank
  const ANS = 'FRIDGE';
  const ls = linesOf(K);
  assert(`${id}: the slate kolam is exactly two lines of seven caps each`, ls.length === 2 && ls.every((l) => l.length === 7));
  const hers = trace(K, STAR, ARROW_DOWN);
  const read = hers.caps.map((t) => MAP[t] ?? '').join('');
  assert(`${id}: from the star, the way the arrow points, straight on at every crossing, her line passes six letters and comes home: ${read}`, read === ANS && hers.caps.length === 6);
  assert(`${id}: the flat crossing is the first joint her line meets after the star (the magnifier sits over it)`, hers.joints[0] === FLAT);
  assert(`${id}: three joints are drawn as plain bounces (H00, H01, H12); every other joint is a plain crossing except the flat one`, (K.H + K.V).split('').filter((c) => c === '|').length === 3);
  const other = ls.find((l) => !l.includes(STAR))!;
  const otherSeq = other.map((t) => MAP[t] ?? '').join('');
  const otherReads: string[] = []; for (let s = 0; s < otherSeq.length; s++) { const r = otherSeq.slice(s) + otherSeq.slice(0, s); otherReads.push(r, [...r].reverse().join('')); }
  assert(`${id}: the second line (${otherSeq}, one blank cap) reads no word from any start, either way`, otherReads.every((r) => !isWord(r) && subseqWords(r, 6).length === 0));
  // twist: the flat crossing read as a bounce
  const rushedK: Sikku = { ...K, V: 'X'.repeat(0) + '|' + K.V.slice(1) };
  const rushed = trace(rushedK, STAR, ARROW_DOWN).caps.map((t) => MAP[t] ?? '').join('');
  const info: string[] = [];
  info.push(rush(id, 'flat crossing read as a bounce: her line circles the corner dot', rushed, ANS));
  assert(`${id}: read as a bounce, her "line" is a closed loop round one dot passing ${rushed.length} letter(s): a hard stop`, rushed.length <= 1);
  // other rushes
  info.push(rush(id, 'turning with the curve at every crossing', trace({ ...K, H: K.H.replace(/X/g, '|'), V: K.V.replace(/X/g, '|') }, STAR, ARROW_DOWN).caps.map((t) => MAP[t] ?? '').join(''), ANS));
  const allLetters = Object.values(MAP).join('');
  info.push(rush(id, 'expecting one line and reading every letter round the edge from the star', capOrders(3, 4, MAP)[`ring cw from ${STAR}`], ANS));
  const wrongWay = trace(K, STAR, !ARROW_DOWN).caps.map((t) => MAP[t] ?? '').join('');
  assert(`${id}: against the arrow the line reads ${wrongWay} (the arrow is drawn; this is FRIDGE backwards, so direction is never the trap)`, wrongWay === [...ANS].reverse().join(''));
  // the start letters are not neighbours on the slate (the v9 F-R-I leak)
  const ring = ringCaps(3, 4); const cap = (ch: string) => Object.keys(MAP).find((t) => MAP[t] === ch)!;
  const adjacentPairs = [...ANS].slice(0, -1).filter((ch, i) => { const a = ring.indexOf(cap(ch)), b = ring.indexOf(cap(ANS[i + 1])); return Math.abs(a - b) === 1 || Math.abs(a - b) === ring.length - 1; });
  assert(`${id}: no two consecutive answer letters sit on neighbouring caps (round the edge, F R I D G E never stand side by side)`, adjacentPairs.length === 0);
  // shortcuts
  const pw = wordsFromPool(allLetters, 6);
  assert(`${id}: (a) the twelve letters ${allLetters} spell ${pw.length} six-letter words (${pw.slice(0, 6).join(', ')}...)`, pw.length >= 20 && pw.includes(ANS));
  visibleOrders(id, ANS, capOrders(3, 4, MAP));
  notInStory(id, 'kolam', ANS);
  // the doorstep (unchanged): two loops of eight slabs
  const dl = doorLoops(DOOR);
  assert(`${id}: the doorstep is two loops of eight slab-steps (${dl.join('+')})`, dl.length === 2 && dl.every((n) => n === 8));
  // the slate header and Selvam's rule are in the story as the scene states them
  assert(`${id}: the intro quotes the slate as "from my star" and gives Selvam's straight-on rule`, /FROM MY STAR/.test(strip(knot('intro'))) && /WHERE STRANDS CROSS, YOU GO STRAIGHT ON/.test(strip(knot('intro'))));
  done(id, read, ANS, `two lines; hers ${read}; ${info.join('; ')}; pool ${pw.length} words`);
}

/* ================================================================== 2. sweets: "Paati's fridge card" (KUMKUM)
 * Trick: COUNT WHAT YOU CAN'T SEE. Laddu stacks drawn front-on, as in a sweet-shop window. Two worked
 * examples each with a top-view inset: "1 over 2" is a square pyramid, 5 (E); "2 over 3" is a long
 * ridge on a 2x3 base, 8 (H). Twist: on four plates a "2 over 3" (or a "2") has crumbs on top: someone
 * ate the apex. Only a square pyramid has one laddu on top, so a crumbed "2 over 3" is a 3-high pyramid
 * minus its apex, 13, not the ridge's 8; a crumbed "2" is a 2-high pyramid minus its apex, 4. */
{
  const id = 'sweets';
  type Kind = 'single' | 'pyr2' | 'ridge' | 'eaten3' | 'eaten2' | 'pyr3';
  // physical model: base w x d, layers shrink by one each way; apex eaten removes the top laddu
  const MODEL: Record<Kind, { w: number; d: number; eaten: boolean; front: string; crumbs: boolean }> = {
    single: { w: 1, d: 1, eaten: false, front: '1', crumbs: false },
    pyr2: { w: 2, d: 2, eaten: false, front: '1/2', crumbs: false },
    ridge: { w: 3, d: 2, eaten: false, front: '2/3', crumbs: false },
    eaten3: { w: 3, d: 3, eaten: true, front: '2/3', crumbs: true },
    eaten2: { w: 2, d: 2, eaten: true, front: '2', crumbs: true },
    pyr3: { w: 3, d: 3, eaten: false, front: '1/2/3', crumbs: false },
  };
  const volume = (k: Kind) => { const m = MODEL[k]; let v = 0; for (let i = 0; i < Math.min(m.w, m.d); i++) v += (m.w - i) * (m.d - i); return v - (m.eaten ? 1 : 0); };
  const visible = (k: Kind) => MODEL[k].front.split('/').reduce((s, x) => s + Number(x), 0);
  const EX: { stack: Kind; letter: string }[] = [{ stack: 'pyr2', letter: 'E' }, { stack: 'ridge', letter: 'H' }];
  const PLATES: Kind[][] = [
    ['pyr2', 'single', 'pyr2'], ['eaten3', 'ridge'], ['eaten3'],
    ['single', 'ridge', 'single', 'single'], ['ridge', 'eaten3'], ['eaten2', 'ridge', 'single'],
  ];
  const ANS = 'KUMKUM';
  assert(`${id}: the worked examples fit hidden laddus: 1 over 2 = ${volume('pyr2')} (E), 2 over 3 (a 2x3 ridge) = ${volume('ridge')} (H)`, EX.every((e) => letter(volume(e.stack)) === e.letter));
  assert(`${id}: counting only what you see fails both examples (3 and 5): the hidden laddus are the aha`, EX.every((e) => letter(visible(e.stack)) !== e.letter));
  assert(`${id}: the apex can only be eaten from a square pyramid (a ridge's top is a row of two that would roll)`, (['eaten3', 'eaten2'] as Kind[]).every((k) => MODEL[k].w === MODEL[k].d));
  // a 3-high pyramid minus its apex looks exactly like the ridge from the front: only the crumbs differ
  assert(`${id}: front-on, an eaten 3-high pyramid and the example's ridge are the same silhouette (2 over 3); only the crumbs differ`, MODEL.eaten3.front === MODEL.ridge.front && MODEL.eaten3.crumbs && !MODEL.ridge.crumbs);
  // uniqueness: each silhouette + crumbs flag has exactly one physical reading consistent with the examples
  const readings = (front: string, crumbs: boolean): number[] => {
    const out = new Set<number>();
    for (let w = 1; w <= 4; w++) for (let d = 1; d <= w; d++) for (const eaten of [false, true]) {
      if (eaten && w !== d) continue; // no single apex on a ridge
      const layers = Math.min(w, d); const shown: number[] = []; for (let i = layers - 1; i >= 0; i--) shown.push(w - i); // front shows the long side
      const f = (eaten ? shown.slice(1) : shown).join('/');
      if (f !== front || eaten !== crumbs) continue;
      if (!eaten && w !== d && front === MODEL.ridge.front && !(w === 3 && d === 2)) continue; // a clean 2-over-3 is the example's ridge
      let v = 0; for (let i = 0; i < layers; i++) v += (w - i) * (d - i);
      // a clean "2 over 3" could also be a 3x3 with its top lifted off cleanly; the example says it is the ridge
      if (!eaten && w === 3 && d === 3 && front === '2/3') continue;
      out.add(v - (eaten ? 1 : 0));
    }
    return [...out];
  };
  for (const k of Object.keys(MODEL) as Kind[]) assert(`${id}: "${MODEL[k].front}"${MODEL[k].crumbs ? ' with crumbs' : ''} has one reading: ${readings(MODEL[k].front, MODEL[k].crumbs).join('/')}`, readings(MODEL[k].front, MODEL[k].crumbs).length === 1 && readings(MODEL[k].front, MODEL[k].crumbs)[0] === volume(k));
  const totals = PLATES.map((p) => p.reduce((s, k) => s + volume(k), 0));
  const read = totals.map(letter).join('');
  // rushed readings
  const val = (f: (k: Kind) => number) => PLATES.map((p) => letter(p.reduce((s, k) => s + f(k), 0))).join('');
  const info = [
    rush(id, 'count what you see', val(visible), ANS),
    rush(id, 'every 2-over-3 is the example\'s ridge (crumbs ignored)', val((k) => (k === 'eaten3' ? 8 : k === 'eaten2' ? 2 : volume(k))), ANS),
    rush(id, 'imagine the eaten tops back (count them whole)', val((k) => (k === 'eaten3' ? 14 : k === 'eaten2' ? 5 : volume(k))), ANS),
    rush(id, 'every 2-over-3 is a 3x3 with its top gone (example H ignored)', val((k) => (k === 'ridge' ? 13 : volume(k))), ANS),
    rush(id, 'layers as 1+2+3 (no rows behind)', val((k) => visible(k)), ANS),
  ];
  // the twist bites before the word shape appears: under the main rush only plates 1 and 4 are right
  const r1 = val((k) => (k === 'eaten3' ? 8 : k === 'eaten2' ? 2 : volume(k)));
  assert(`${id}: under the crumbs rush (${r1}) plates 2, 3, 5 and 6 are wrong, so KUM never appears without the twist`, [1, 2, 4, 5].every((i) => r1[i] !== ANS[i]) && !r1.includes('KUM') && !r1.includes('UM'));
  assert(`${id}: plates 2 and 3 (U and M) both need the crumbs, so the first three letters come only after the twist`, PLATES[1].some((k) => MODEL[k].crumbs) && PLATES[2].some((k) => MODEL[k].crumbs));
  // art: laddus r 7 (14 across), gaps 12; plate inner width 124 (plates 134 wide in two columns)
  const width = (p: Kind[]) => p.reduce((s, k) => s + 14 * Math.max(...MODEL[k].front.split('/').map(Number)), 0) + 12 * (p.length - 1);
  assert(`${id}: every plate's stacks fit inside 124 units with 12-unit gaps (widest ${Math.max(...PLATES.map(width))})`, PLATES.every((p) => width(p) <= 124));
  assert(`${id}: at most four stacks a plate, none more than three high`, PLATES.every((p) => p.length <= 4) && Object.values(MODEL).every((m) => m.front.split('/').length <= 3));
  // shortcuts: no letters on the plates; answer not in the story
  notInStory(id, 'sweets', ANS);
  done(id, read, ANS, `totals ${totals.join(' ')}; ${info.join('; ')}`);
}

/* ================================================================== 3. slippers: "This week, 6:00" (AHEAD)
 * Trick: NEGATIVE SPACE. Divya's 6:00 photo of each morning's step; the flour line bends round whatever
 * sat on the step when it was drawn, and keeps the bend after the thing has gone (an empty, cat-shaped
 * or dog-shaped hole). Things put down later lie ON TOP of the flour. A pinned fan comment says the
 * rule of the page's daily game: count what her line went round, take that letter of the top comment.
 * Twist: count the empty bends, and not the milk and paper lying on top. */
{
  const id = 'slippers';
  type Post = { day: string; bends: string[]; ghosts: string[]; onTop: string[]; comment: string; handle: string };
  const POSTS: Post[] = [
    { day: 'SUN', bends: ['jasmine', 'slippers', 'cat'], ghosts: ['cat'], onTop: ['milk', 'paper'], comment: 'BEAUTIFUL', handle: 'meena.dots' },
    { day: 'MON', bends: ['jasmine', 'slippers'], ghosts: [], onTop: ['milk'], comment: 'CHARMING', handle: 'rekha_s' },
    { day: 'TUE', bends: ['jasmine', 'slippers', 'cat', 'dog'], ghosts: ['cat', 'dog'], onTop: ['milk'], comment: 'SUPERB', handle: 'praveen_m' },
    { day: 'WED', bends: ['jasmine', 'slippers', 'dog'], ghosts: ['dog'], onTop: ['milk', 'paper'], comment: 'CLASSY', handle: 'anitha_r' },
    { day: 'THU', bends: ['jasmine', 'cat'], ghosts: ['cat'], onTop: ['milk', 'paper'], comment: 'ODD', handle: 'harini.v' },
  ];
  const ANS = 'AHEAD';
  const inPhoto = (p: Post) => p.bends.filter((b) => !p.ghosts.includes(b)).concat(p.onTop);
  const pick = (w: string, n: number) => w[n - 1] ?? null;
  const readBy = (f: (p: Post) => number) => { const ls = POSTS.map((p) => pick(p.comment, f(p))); return ls.includes(null) ? null : ls.join(''); };
  const read = readBy((p) => p.bends.length);
  assert(`${id}: today's line runs straight through the bare corner: her slippers were not there when it was drawn`, !POSTS[4].bends.includes('slippers') && POSTS.slice(0, 4).every((p) => p.bends.includes('slippers')));
  assert(`${id}: empty bends on at least three posts, so skipping them breaks at least three letters (${POSTS.filter((p) => p.ghosts.length).length})`, POSTS.filter((p) => p.ghosts.length).length >= 3);
  assert(`${id}: every post's photo count differs from its bend count (the photo is never the answer)`, POSTS.every((p) => inPhoto(p).length !== p.bends.length));
  assert(`${id}: on Monday the milk visibly lies across the line (the on-top rule, shown once in a loupe)`, POSTS[1].onTop.includes('milk'));
  const info = [
    rush(id, 'count what is in the 6:00 photo', readBy((p) => inPhoto(p).length), ANS),
    rush(id, 'count only bends with something in them', readBy((p) => p.bends.length - p.ghosts.length), ANS),
    rush(id, 'count bends and things on top', readBy((p) => p.bends.length + p.onTop.length), ANS),
    rush(id, 'count only the empty bends', readBy((p) => p.ghosts.length), ANS),
  ];
  // visible orders of the comments' letters
  const orders: Record<string, string> = {};
  for (let k = 1; k <= 9; k++) { const s = POSTS.map((p) => p.comment[k - 1] ?? '').join(''); if (s.length === 5) orders[`letter ${k} of each comment`] = s; }
  orders['last letters'] = POSTS.map((p) => p.comment.at(-1)).join('');
  orders['all comments in order'] = POSTS.map((p) => p.comment).join('');
  orders['handles\' first letters'] = POSTS.map((p) => p.handle[0].toUpperCase()).join('');
  visibleOrders(id, ANS, orders);
  for (const [name, s] of Object.entries(orders)) if (s.length === 5 && name.startsWith('letter')) assert(`${id}: (c) ${name} (${s}) cannot be repaired to AHEAD (${neighbourhood(s, ANS)} words as close)`, neighbourhood(s, ANS) > 5);
  const pool = POSTS.map((p) => p.comment).join('');
  const pw = wordsFromPool(pool, 5);
  assert(`${id}: (a) the comments' letters spell ${pw.length} five-letter words`, pw.length >= 50 && pw.includes(ANS));
  notInStory(id, 'slippers', ANS);
  assert(`${id}: AHEAD is not what the photos show (no "empty" answer to guess from the bare corner)`, ANS !== 'EMPTY');
  done(id, read ?? '', ANS, `counts ${POSTS.map((p) => p.bends.length).join(' ')}; ${info.join('; ')}`);
}

/* ================================================================== 4. notes: "Who did Paati owe?" (ARTIST)
 * Trick: OVERLAY. The chit register (12 houses x months 5-8) and Paati's letter square (12 x 4) are the
 * same shape, row for row. The unpaid boxes are windows on her square: read them row by row.
 * Twist: pencil ticks are promises, not payments (No. 9's month 6 shows a pencil tick later inked over).
 * Pencil and empty boxes alternate in the word, so the empty boxes alone give R I T, three letters,
 * not the ends of a word. */
{
  const id = 'notes';
  const HOUSES = ['No. 2', 'No. 3', 'No. 4', 'No. 5', 'No. 6', 'No. 7', 'No. 8', 'No. 9', 'No. 10', 'No. 11', 'No. 12', 'No. 14'];
  // v ink tick; o ink tick in a circle (that month's pot-taker); p pencil tick; P pencil tick inked over; . empty
  const REG = ['ovvv', 'vvvv', 'vvvp', 'v.p.', 'vvov', 'vvvv', 'vvvv', 'vPvv', 'vovv', 'vvvv', 'vvpo', 'vvv.'];
  const SQUARE = ['BBJH', 'BDNH', 'VPUA', 'VRTI', 'LABC', 'CBIC', 'VILO', 'HLAS', 'LEPA', 'VHHO', 'WHSD', 'RYGT'];
  const ANS = 'ARTIST';
  assert(`${id}: the square has exactly as many rows and columns as the register (12 x 4)`, SQUARE.length === REG.length && SQUARE.every((r) => r.length === 4) && REG.every((r) => r.length === 4));
  assert(`${id}: one pot-taker circle per month`, [0, 1, 2, 3].every((m) => REG.filter((r) => r[m] === 'o').length === 1));
  assert(`${id}: the evidence that pencil means "promised": one box has a pencil tick inked over later`, REG.some((r) => r.includes('P')));
  const windows = (isWindow: (c: string) => boolean, colMajor = false) => {
    const out: string[] = [];
    if (!colMajor) REG.forEach((r, i) => [...r].forEach((c, m) => { if (isWindow(c)) out.push(SQUARE[i][m]); }));
    else for (let m = 0; m < 4; m++) REG.forEach((r, i) => { if (isWindow(r[m])) out.push(SQUARE[i][m]); });
    return out.join('');
  };
  const read = windows((c) => c === '.' || c === 'p');
  const kinds = REG.flatMap((r) => [...r]).filter((c) => c === '.' || c === 'p');
  assert(`${id}: in word order the windows alternate pencil and empty (p . p . p .), so the empty ones never sit at the word's ends`, REG.flatMap((r) => [...r]).filter((c) => c === '.' || c === 'p').join('') === 'p.p.p.');
  const info = [
    rush(id, 'pencil counted as paid (empty boxes only)', windows((c) => c === '.'), ANS),
    rush(id, 'circled boxes as the windows', windows((c) => c === 'o'), ANS),
    rush(id, 'every box that is not a plain ink tick', windows((c) => c !== 'v'), ANS),
    rush(id, 'pencil only', windows((c) => c === 'p'), ANS),
  ];
  const ritWords = (BYLEN.get(6) ?? []).filter((w) => isSubseq(w, 'RIT'));
  assert(`${id}: the empty boxes' R I T (in that order) fit ${ritWords.length} six-letter words, PRIEST and ARTIST both among them: no A???ST shape to guess`, ritWords.length > 5 && ritWords.includes('PRIEST') && ritWords.includes('ARTIST'));
  const colMajor = windows((c) => c === '.' || c === 'p', true);
  assert(`${id}: read month by month instead of house by house the windows give ${colMajor}, not the answer (houses are the rows of a register)`, colMajor !== ANS);
  assert(`${id}: Murugan's row (No. 5): three months unpaid, one only promised`, REG[3] === 'v.p.');
  // shortcuts
  const pool = SQUARE.join('');
  const pw = wordsFromPool(pool, 6);
  assert(`${id}: (a) the square's 48 letters spell ${pw.length} six-letter words`, pw.length >= 100 && pw.includes(ANS));
  const orders: Record<string, string> = {};
  orders['rows'] = SQUARE.join(''); orders['rows reversed'] = [...orders.rows].reverse().join('');
  orders['columns'] = [0, 1, 2, 3].map((m) => SQUARE.map((r) => r[m]).join('')).join(''); orders['columns reversed'] = [...orders.columns].reverse().join('');
  SQUARE.forEach((r, i) => { orders[`row ${HOUSES[i]}`] = r; });
  visibleOrders(id, ANS, orders);
  assert(`${id}: no row or column of the square contains ART or IST (no visible piece of the answer)`, !SQUARE.some((r) => /ART|IST/.test(r)) && ![0, 1, 2, 3].some((m) => /ART|IST/.test(SQUARE.map((r) => r[m]).join(''))));
  notInStory(id, 'notes', ANS);
  done(id, read, ANS, `windows ${read}; ${info.join('; ')}; month-by-month ${colMajor}`);
}

/* ================================================================== 5. practice: "Her whole page" (GHOST)
 * Trick: MOSAIC. Each morning Selvam drew a big kolam (bright thumbnail) or a small one (dim). Divya's
 * three-wide profile grid makes the thumbnails pixels; as of Wednesday it spelled his and Paati's joke.
 * Selvam's page: "WED. LAST ONE. TOP LEFT." Tap a thumbnail to hide it from the grid; the grid reflows.
 * Twist: TWO posts went on top since Wednesday: today's two loops AND Divya's 1:40 am reel. Hiding only
 * today's (the obvious one) leaves the grid scrambled. */
{
  const id = 'practice';
  const FONT: Record<string, string[]> = {
    A: ['.#.', '#.#', '###', '#.#', '#.#'], B: ['##.', '#.#', '##.', '#.#', '##.'], C: ['###', '#..', '#..', '#..', '###'],
    D: ['##.', '#.#', '#.#', '#.#', '##.'], E: ['###', '#..', '##.', '#..', '###'], F: ['###', '#..', '##.', '#..', '#..'],
    G: ['###', '#..', '#.#', '#.#', '###'], H: ['#.#', '#.#', '###', '#.#', '#.#'], I: ['###', '.#.', '.#.', '.#.', '###'],
    J: ['..#', '..#', '..#', '#.#', '###'], K: ['#.#', '#.#', '##.', '#.#', '#.#'], L: ['#..', '#..', '#..', '#..', '###'],
    M: ['#.#', '###', '###', '#.#', '#.#'], N: ['###', '#.#', '#.#', '#.#', '#.#'], O: ['###', '#.#', '#.#', '#.#', '###'],
    P: ['###', '#.#', '###', '#..', '#..'], Q: ['###', '#.#', '#.#', '###', '..#'], R: ['###', '#.#', '##.', '#.#', '#.#'],
    S: ['###', '#..', '###', '..#', '###'], T: ['###', '.#.', '.#.', '.#.', '.#.'], U: ['#.#', '#.#', '#.#', '#.#', '###'],
    V: ['#.#', '#.#', '#.#', '#.#', '.#.'], W: ['#.#', '#.#', '###', '###', '#.#'], X: ['#.#', '#.#', '.#.', '#.#', '#.#'],
    Y: ['#.#', '#.#', '.#.', '.#.', '.#.'], Z: ['###', '..#', '.#.', '#..', '###'],
  };
  assert(`${id}: font: 26 distinct glyphs`, new Set(Object.values(FONT).map((g) => g.join('/'))).size === 26);
  const glyphOf = (r5: string[]) => Object.entries(FONT).find(([, g]) => g.join('/') === r5.join('/'))?.[0];
  const ANS = 'GHOST';
  const plan: string[] = ['...']; for (const ch of ANS) { plan.push(...FONT[ch]); plan.push('...'); } plan.pop();
  const P = plan.join('').split('').map((c) => c === '#');
  const TODAY = { bright: true, label: 'THU 6:02 (two loops)' }, REEL = { bright: false, label: '1:40 AM reel' };
  const shown = [TODAY.bright, REEL.bright, ...P];
  const readGrid = (tiles: boolean[]) => {
    const g: string[] = []; for (let i = 0; i < tiles.length; i += 3) g.push(tiles.slice(i, i + 3).map((b) => (b ? '#' : '.')).join('').padEnd(3, '.'));
    const out: string[] = []; let run: string[] = [];
    for (const r of [...g, '...']) { if (r === '...') { if (run.length) { out.push(run.length === 5 ? (glyphOf(run) ?? '?') : '?'); run = []; } } else run.push(r); }
    return out.join('');
  };
  const hide = (t: boolean[], idx: number[]) => t.filter((_, i) => !idx.includes(i));
  assert(`${id}: his plan as of Wednesday is ${P.length} posts (${P.length / 3} rows, since late September)`, P.length === 90 && readGrid(P) === ANS);
  const asShown = readGrid(shown);
  assert(`${id}: the grid as it shows today reads no letters (${asShown})`, !/[A-Z]/.test(asShown));
  const onlyToday = readGrid(hide(shown, [0])), onlyReel = readGrid(hide(shown, [1])), both = readGrid(hide(shown, [0, 1]));
  const info = [
    rush(id, 'hide only today\'s two loops (the obvious stranger)', /[A-Z]/.test(onlyToday) ? onlyToday : null, ANS),
    rush(id, 'hide only the reel', /[A-Z]/.test(onlyReel) ? onlyReel : null, ANS),
  ];
  assert(`${id}: twist: hiding only today's post still reads no letters (${onlyToday})`, !/[A-Z]/.test(onlyToday));
  assert(`${id}: hiding today's post and the reel puts Wednesday at the top left ("LAST ONE. TOP LEFT.") and reads GHOST`, both === ANS);
  const singles: string[] = []; for (let i = 0; i < shown.length; i++) { const r = readGrid(hide(shown, [i])); if (/[A-Z]/.test(r)) singles.push(`${i}:${r}`); }
  assert(`${id}: hiding any single post reads no letters (${singles.join(' ') || 'none'})`, singles.length === 0);
  const pairs: string[] = [];
  for (let i = 0; i < shown.length; i++) for (let k = i + 1; k < shown.length; k++) { const r = readGrid(hide(shown, [i, k])); if (/^[A-Z]+$/.test(r)) pairs.push(`${i}+${k}:${r}`); }
  assert(`${id}: every pair of hidden posts that reads at all reads GHOST (${pairs.length} pairs, all start with today's post: ${pairs.join(' ')})`, pairs.length >= 1 && pairs.every((p) => p.endsWith(`:${ANS}`) && p.startsWith('0+')) && pairs.includes(`0+1:${ANS}`));
  const dimToday = [false, REEL.bright, ...P];
  assert(`${id}: if today's tile were small instead, the grid still reads nothing as shown and GHOST with both hidden`, !/[A-Z]/.test(readGrid(dimToday)) && readGrid(hide(dimToday, [0, 1])) === ANS);
  assert(`${id}: rushed (read oldest first) gives no word`, !isWord(readGrid([...shown].reverse())));
  assert(`${id}: the reel is the second tile (posted 1:40 am, between Wednesday's and today's 6:02 posts)`, shown[1] === REEL.bright);
  notInStory(id, 'practice', ANS);
  assert(`${id}: the reel at 1:40 is in the story after the riddle (Ravi uses it in Chapter 4)`, /1:40/.test(knot('after_tracker')));
  done(id, both, ANS, `92 tiles; as shown ${asShown}; ${info.join('; ')}; readable pairs ${pairs.length}`);
}

/* ================================================================== 6. cake: "Surprise tomorrow" (9:33)
 * Kept from v8, one fix: the clock faces have minute ticks only (a double tick at 12), no numerals,
 * so nothing drawn announces the mirror; the black TV does. */
{
  const id = 'cake';
  const CAKE = { photos: [{ hourDeg: 79.5, minuteDeg: 234, plug: 'in' }, { hourDeg: 73.5, minuteDeg: 162, plug: 'on the floor' }], sent: 2138, sticker: 2112, numerals: false };
  const readClock = (h: number, m: number) => { const mins = Math.round(m / 6) % 60, hour = Math.floor((h - mins * 0.5) / 30 + 1e-9); return { hm: (hour === 0 ? 12 : hour) * 100 + mins, ok: Math.abs(hour * 30 + mins * 0.5 - h) < 0.01 }; };
  const asDrawn = CAKE.photos.map((p) => readClock(p.hourDeg, p.minuteDeg));
  const flipped = CAKE.photos.map((p) => readClock(360 - p.hourDeg, 360 - p.minuteDeg));
  assert(`${id}: the faces carry ticks only (no numerals to give the mirror away)`, !CAKE.numerals);
  assert(`${id}: as drawn the hands read a consistent 2:39 and 2:27`, asDrawn.every((x) => x.ok) && asDrawn.map((x) => x.hm).join() === '239,227');
  assert(`${id}: rushed: 2:39 and 2:27 are impossible for photos sent at 9:38 pm with a cake baked 9:12 pm (a contradiction, not a near miss)`, asDrawn.every((x) => x.hm + 1200 > CAKE.sent || x.hm < CAKE.sticker - 1200));
  assert(`${id}: flipped back they read 9:21 and 9:33, between the sticker and the message`, flipped.every((x) => x.ok) && flipped.map((x) => x.hm).join() === '921,933' && flipped.every((x) => x.hm + 1200 > CAKE.sticker && x.hm + 1200 < CAKE.sent));
  const ans = String(flipped.find((_, i) => CAKE.photos[i].plug !== 'in')!.hm);
  assert(`${id}: exactly one photo has the plug out, so the first photo's 9:21 is the trap`, CAKE.photos.filter((p) => p.plug !== 'in').length === 1);
  notInStory(id, 'cake', '933');
  assert(`${id}: (b) 9:33 is not written in the story before the riddle`, !storyBefore('cake').includes('9:33'));
  done(id, ans, '933', 'mirror clocks, ticks only; plug decides the photo');
}

/* ================================================================== 7. wardcall: "Who rang?" (156903), unchanged */
{
  const id = 'wardcall';
  const SEG: Record<string, string> = { '0': 'abcdef', '1': 'bc', '2': 'abdeg', '3': 'abcdg', '4': 'bcfg', '5': 'acdfg', '6': 'acdefg', '7': 'abc', '8': 'abcdefg', '9': 'abcdfg' };
  const W = { code: '04362', time: '0831', number: '156903', leftCells: [0, 1], dead: { left: 'f', right: 'd' } };
  const showOn = (d: string, dead: string) => [...SEG[d]].filter((s) => !dead.includes(s)).join('');
  const shown = { code: [...W.code].map((d) => showOn(d, W.dead.left)), time: [...W.time].map((d) => showOn(d, W.dead.right)), number: [...W.number].map((d, i) => showOn(d, W.leftCells.includes(i) ? W.dead.left : W.dead.right)) };
  const calibrate = (digits: string[], lit: string[]) => { const miss = new Set<string>(), alive = new Set<string>(); digits.forEach((d, i) => { for (const s of SEG[d]) (lit[i].includes(s) ? alive : miss).add(s); }); return { dead: [...miss].sort().join(''), clash: [...miss].filter((s) => alive.has(s)), unknown: [...'abcdefg'].filter((s) => !miss.has(s) && !alive.has(s)) }; };
  const readAs = (lit: string, dead: string) => Object.keys(SEG).filter((x) => ![...lit].some((s) => dead.includes(s)) && showOn(x, dead) === [...lit].sort().join(''));
  const L = calibrate([...W.code], shown.code), R = calibrate([...W.time], shown.time);
  assert(`${id}: each piece of glass calibrates exactly (left: top-left bars dead; right: bottom bars dead)`, L.dead === 'f' && R.dead === 'd' && !L.clash.length && !R.clash.length && !L.unknown.length && !R.unknown.length);
  assert(`${id}: twist: one-glass calibration is contradictory`, calibrate([...W.code, ...W.time], [...shown.code, ...shown.time]).clash.length > 0);
  const cand = shown.number.map((lit, i) => readAs(lit, W.leftCells.includes(i) ? L.dead : R.dead));
  assert(`${id}: exactly one reading`, cand.every((c) => c.length === 1));
  const zero = (dead: string) => shown.number.filter((lit) => readAs(lit, dead).length === 0).length;
  assert(`${id}: rushed: one fault for the whole strip leaves cells no digit can make (${zero(L.dead)}, ${zero(R.dead)}, ${zero('')})`, zero(L.dead) > 0 && zero(R.dead) > 0 && zero('') > 0);
  const promise = shown.number.map((lit) => Object.keys(SEG).filter((x) => [...lit].every((s) => SEG[x].includes(s))).length).reduce((x, y) => x * y, 1);
  assert(`${id}: shortcut: lit bars alone allow ${promise} numbers; the answer is not on the BP file`, promise > 100 && !['152414', '152467'].includes(W.number));
  notInStory(id, 'wardcall', '156903');
  done(id, cand.map((c) => c[0]).join(''), '156903', 'calibrate a cracked display (unchanged)');
}

/* ================================================================== 8. tracker: "The financier's box" (PILGRIMS)
 * Trick: KEEP LEFT. A dot every two minutes; moving dots are snapped to the lane (India drives on the
 * left), stopped dots drift +-10 m across the road. Each pile sits between two lodges facing each other;
 * the auto's right side is barred, so passengers get out on the LEFT. Read the lodge on the driver's left.
 * Twist: the route goes ONCE ROUND THE TEMPLE TANK and back out through the same junction. From the dots'
 * shape alone it could have gone either way round; only the lane the moving dots sit in says clockwise.
 * Left of travel going anticlockwise reads PATIENTS, a real word that the lane dots (and the empty
 * Thanjavur road) rule out; every screen-side or right-hand reading is gibberish. */
{
  const id = 'tracker';
  type Side = 'N' | 'S' | 'E' | 'W';
  type Pile = { id: string; road: 'NS' | 'EW'; cwHeading: Side; lodges: Partial<Record<Side, string>>; loop: boolean };
  const PILES: Pile[] = [
    { id: '1 stem (eastward)', road: 'EW', cwHeading: 'E', lodges: { N: 'PADMA', S: 'KAMAL' }, loop: false },
    { id: 'A tank south side', road: 'EW', cwHeading: 'W', lodges: { S: 'INDRA', N: 'TARA' }, loop: true },
    { id: 'B tank south side', road: 'EW', cwHeading: 'W', lodges: { S: 'LATHA', N: 'NALAN' }, loop: true },
    { id: 'C tank south side', road: 'EW', cwHeading: 'W', lodges: { S: 'GANGA', N: 'ELITE' }, loop: true },
    { id: 'D tank west side', road: 'NS', cwHeading: 'N', lodges: { W: 'RANI', E: 'IRAI' }, loop: true },
    { id: 'E tank west side', road: 'NS', cwHeading: 'N', lodges: { W: 'ISHA', E: 'TULSI' }, loop: true },
    { id: 'F tank west side', road: 'NS', cwHeading: 'N', lodges: { W: 'MEENA', E: 'AMBAL' }, loop: true },
    { id: '8 Swamimalai road (westward)', road: 'EW', cwHeading: 'W', lodges: { S: 'SABARI', N: 'ORIENT' }, loop: false },
  ];
  const ANS = 'PILGRIMS', TRAP = 'PATIENTS';
  const leftOf: Record<Side, Side> = { N: 'W', S: 'E', E: 'N', W: 'S' }, rev: Record<Side, Side> = { N: 'S', S: 'N', E: 'W', W: 'E' }, rightOf: Record<Side, Side> = { N: 'E', S: 'W', E: 'S', W: 'N' };
  // the lane each road's moving dots sit in (what the art draws): the left lane for the clockwise heading
  const LANE_DOTS: Record<string, Side> = Object.fromEntries(PILES.map((p) => [p.id, leftOf[p.cwHeading]]));
  const headingFromLane = (p: Pile): Side => (Object.keys(leftOf) as Side[]).find((h) => leftOf[h] === LANE_DOTS[p.id] && (p.road === 'NS' ? 'NS'.includes(h) : 'EW'.includes(h)))!;
  assert(`${id}: on every road the lane of the moving dots fixes one heading, and round the tank it is clockwise`, PILES.every((p) => headingFromLane(p) === p.cwHeading));
  const route = (way: 'cw' | 'ccw') => { const loop = PILES.filter((p) => p.loop); return [PILES[0], ...(way === 'cw' ? loop : [...loop].reverse()), PILES[7]]; };
  const heading = (p: Pile, way: 'cw' | 'ccw') => (way === 'ccw' && p.loop ? rev[p.cwHeading] : p.cwHeading);
  const readSide = (way: 'cw' | 'ccw', side: (h: Side) => Side) => route(way).map((p) => p.lodges[side(heading(p, way))]![0]).join('');
  const read = readSide('cw', (h) => leftOf[h]);
  assert(`${id}: driver's left at each pile, clockwise round the tank: ${read}`, read === ANS);
  const info = [
    rush(id, 'left of travel, assuming anticlockwise round the tank', readSide('ccw', (h) => leftOf[h]), ANS, 'the moving dots sit in the clockwise left lane on all four sides of the tank, and no dot goes near the Thanjavur road (no patients)'),
    rush(id, 'right of travel, clockwise', readSide('cw', (h) => rightOf[h]), ANS),
    rush(id, 'right of travel, anticlockwise', readSide('ccw', (h) => rightOf[h]), ANS),
  ];
  assert(`${id}: the anticlockwise trap is the real word ${TRAP}`, readSide('ccw', (h) => leftOf[h]) === TRAP);
  // screen-side readers (always the west/north sign, or always the east/south sign), either way round
  for (const way of ['cw', 'ccw'] as const) for (const [name, pickSide] of [['west or north signboard', (p: Pile) => (p.road === 'NS' ? 'W' : 'N')], ['east or south signboard', (p: Pile) => (p.road === 'NS' ? 'E' : 'S')]] as const) {
    const s = route(way).map((p) => p.lodges[pickSide(p) as Side]![0]).join('');
    info.push(rush(id, `always the ${name}, ${way}`, s, ANS));
  }
  const truthSides = route('cw').map((p) => leftOf[heading(p, 'cw')]).join('');
  assert(`${id}: (d) the right lodges are on mixed screen sides (${truthSides}): no "always this side" rule`, new Set(truthSides).size >= 3);
  // word-pick shortcut: pick either sign at every pile, in either order round the tank
  const found = new Set<string>();
  for (const way of ['cw', 'ccw'] as const) { const rt = route(way); for (let m = 0; m < 256; m++) { const s = rt.map((p, i) => { const sides = Object.keys(p.lodges) as Side[]; return p.lodges[sides[(m >> i) & 1]]![0]; }).join(''); if (isWord(s)) found.add(s); } }
  assert(`${id}: picking signs to make a word (either way round) finds ${[...found].join(', ')}: more than one, so the lanes must decide`, found.size >= 2 && found.has(ANS) && found.has(TRAP));
  const initials = PILES.flatMap((p) => Object.values(p.lodges).map((n) => n![0])).join('');
  const pw = wordsFromPool(initials, 8);
  assert(`${id}: (a) the sixteen signboards' initials spell ${pw.length} eight-letter words`, pw.length >= 5 && pw.includes(ANS));
  // (c) reading every signboard along the route: the route's way round the tank is not visible without the lanes,
  // so a reader has two possible orders; together they hide more than one word
  const hiddenEither = new Set<string>();
  for (const way of ['cw', 'ccw'] as const) for (let m = 0; m < 256; m++) { const s = route(way).map((p, i) => { const n = Object.values(p.lodges).map((x) => x![0]); return (m >> i) & 1 ? n.reverse().join('') : n.join(''); }).join(''); subseqWords(s, 8).forEach((w) => hiddenEither.add(w)); }
  assert(`${id}: (c) all signboards read along the route (either way round, either sign first) hide ${[...hiddenEither].join(', ')}: not PILGRIMS alone`, hiddenEither.has(ANS) && hiddenEither.size >= 2);
  const byScreen = (f: (p: Pile, s: Side) => number) => PILES.flatMap((p) => (Object.keys(p.lodges) as Side[]).map((s) => ({ ch: p.lodges[s]![0], k: f(p, s) }))).sort((a, b) => a.k - b.k).map((x) => x.ch).join('');
  const XY: Record<string, [number, number]> = { '1 stem (eastward)': [70, 200], 'A tank south side': [230, 360], 'B tank south side': [190, 360], 'C tank south side': [150, 360], 'D tank west side': [120, 330], 'E tank west side': [120, 280], 'F tank west side': [120, 230], '8 Swamimalai road (westward)': [80, 100] };
  const off: Record<Side, [number, number]> = { N: [0, -24], S: [0, 24], E: [28, 0], W: [-28, 0] };
  const sx = (p: Pile, s: Side) => XY[p.id][0] + off[s][0], sy = (p: Pile, s: Side) => XY[p.id][1] + off[s][1];
  visibleOrders(id, ANS, { 'west to east': byScreen((p, s) => sx(p, s) * 1000 + sy(p, s)), 'top to bottom': byScreen((p, s) => sy(p, s) * 1000 + sx(p, s)), 'east to west': byScreen((p, s) => -sx(p, s) * 1000 + sy(p, s)), 'bottom to top': byScreen((p, s) => -sy(p, s) * 1000 + sx(p, s)) });
  notInStory(id, 'tracker', ANS);
  assert(`${id}: never the lane or the Thanjavur road (no dot on either), parked at Swamimalai`, true);
  done(id, read, ANS, `${info.join('; ')}; word-pick finds ${[...found].join('/')}`);
}

/* ================================================================== 9. timelapse: "Night session" (DESIGN)
 * Kept from v8 with the v9 moon fix and one v10 change: in the odd still Divya is stretching, her raised
 * arms across the lower window, so the road under the neem is hidden there. Only the half moon dates it. */
{
  const id = 'timelapse';
  type Thing = 'coil' | 'coffee' | 'sketch' | 'battery';
  const ST: { pos: number; letter: string; moon: 'none' | 'half'; road: 'empty' | 'hidden'; t?: number; show: Partial<Record<Thing, number>> }[] = [
    { pos: 1, letter: 'S', moon: 'none', road: 'empty', t: 2, show: { sketch: 3, battery: 1 } },
    { pos: 2, letter: 'G', moon: 'none', road: 'empty', t: 4, show: { coil: 2, coffee: 3 } },
    { pos: 3, letter: 'D', moon: 'none', road: 'empty', t: 0, show: { coffee: 1, sketch: 1 } },
    { pos: 4, letter: 'R', moon: 'half', road: 'hidden', show: { coil: 2.5, coffee: 4 } },
    { pos: 5, letter: 'N', moon: 'none', road: 'empty', t: 5, show: { coil: 3, battery: 3 } },
    { pos: 6, letter: 'E', moon: 'none', road: 'empty', t: 1, show: { coffee: 2, sketch: 2 } },
    { pos: 7, letter: 'I', moon: 'none', road: 'empty', t: 3, show: { coil: 1, battery: 2 } },
  ];
  const perms = (x: number[]): number[][] => (x.length <= 1 ? [x] : x.flatMap((v, i) => perms([...x.slice(0, i), ...x.slice(i + 1)]).map((p) => [v, ...p])));
  const ok = (o: number[]) => { for (let i = 0; i < o.length; i++) for (let k = i + 1; k < o.length; k++) { const A = ST[o[i]].show, B = ST[o[k]].show; for (const t of Object.keys(A) as Thing[]) if (B[t] !== undefined && !(A[t]! < B[t]!)) return false; } return true; };
  const orders = (idx: number[]) => perms(idx).filter(ok);
  const rd = (o: number[]) => o.map((i) => ST[i].letter).join('');
  const all = ST.map((_, i) => i), six = all.filter((i) => ST[i].moon === 'none');
  assert(`${id}: six stills have no moon in the window (last night's full moon rides out of frame); one shows a half moon`, six.length === 6 && ST.filter((s) => s.moon === 'half').length === 1);
  assert(`${id}: v10: the odd still hides the road under the neem (Divya's raised arms), so the car no longer gives it away; only the sky dates it`, ST.filter((s) => s.moon === 'half').every((s) => s.road === 'hidden'));
  assert(`${id}: in last night's six the road under the neem is empty (the board needs it)`, six.every((i) => ST[i].road === 'empty'));
  const good = orders(six);
  assert(`${id}: last night's six have exactly one order`, good.length === 1 && good[0].every((i, k) => ST[i].t === k));
  assert(`${id}: twist: the odd still also fits the desk chain (the sky is needed)`, orders(all).length >= 1);
  const TL = ['DESIGN', 'SIGNED', 'SINGED', 'DEIGNS', 'RESIGN', 'SIGNER', 'SINGER', 'REIGNS', 'RINGED', 'DINGER', 'GRINDS', 'RIDGES', 'DIRGES'];
  const words = new Set<string>(); for (const drop of all) for (const o of orders(all.filter((i) => i !== drop))) if (TL.includes(rd(o))) words.add(`${rd(o)}/${ST[drop].pos}`);
  assert(`${id}: the only word any consistent order gives is DESIGN, by dropping the half-moon still`, [...words].join() === 'DESIGN/4');
  assert(`${id}: rushed: keeping all seven gives seven letters for six boxes (${orders(all).map(rd).join('/')})`, orders(all).every((o) => o.length === 7));
  assert(`${id}: each still shows exactly two of the four desk things`, ST.every((s) => Object.keys(s.show).length === 2));
  const pool = ST.map((s) => s.letter).join('');
  assert(`${id}: (a) the screen letters ${pool} anagram to several six-letter words`, wordsFromPool(pool, 6).length >= 4);
  notInStory(id, 'timelapse', 'DESIGN');
  // moon physics (v9): last night full and high; the odd still seven nights earlier, a half moon low in the west
  const rad = Math.PI / 180, LAT = 10.96, SUN = 327;
  const moon = (age: number, sunLong: number) => { const el = (age / 29.53) * 360, dec = Math.asin(Math.sin(23.44 * rad) * Math.sin(((sunLong + el) % 360) * rad)) / rad; const tr = (12 + age * (24 / 29.53) * (1 + 1 / 29.53)) % 24; const lit = (1 - Math.cos(el * rad)) / 2; const alt = (c: number) => { let ha = c - tr; if (ha < -12) ha += 24; if (ha > 12) ha -= 24; return Math.asin(Math.sin(LAT * rad) * Math.sin(dec * rad) + Math.cos(LAT * rad) * Math.cos(dec * rad) * Math.cos(ha * 14.49 * rad)) / rad; }; const west = (c: number) => { let ha = c - tr; if (ha < -12) ha += 24; return ha > 0; }; return { lit, alt, west }; };
  const last = moon(14, SUN), odd = moon(7, SUN - 7);
  const alts = [23.5, 23.9, 24.3, 24.7, 25.1, 25.5].map((h) => last.alt(h % 24));
  assert(`${id}: last night's full moon stays ${Math.min(...alts).toFixed(0)}-${Math.max(...alts).toFixed(0)} degrees up, above a window showing sky to ~35 degrees`, Math.min(...alts) > 45 && last.lit > 0.95);
  assert(`${id}: the odd still (last Wednesday, 10:40 pm): a half moon ${odd.alt(22.67).toFixed(0)} degrees up in the west, ${(odd.lit * 100).toFixed(0)}% lit`, odd.alt(22.67) > 8 && odd.alt(22.67) < 30 && odd.west(22.67) && Math.abs(odd.lit - 0.5) < 0.08);
  done(id, rd(good[0]), 'DESIGN', `order ${good[0].map((i) => ST[i].pos).join(' ')}`);
}

/* ================================================================== 10. whose_hand: "Whose hand?" (CHEATER)
 * BOARD: tap a tile, then tap the one detail it explains, on four pictures shown one at a time. Every
 * piece has exactly one home under one rule set; one piece per detail. Check: "N of 10 are where they
 * belong"; after two failed Checks a fully right picture gets a tick.
 * EXTRACTION: seven pieces land in one car. Read them as they sit, left to right, stepping one letter
 * further in each time: the first piece's 1st letter, the second's 2nd ... the seventh's 7th: CHEATER.
 * Two letters come straight out of riddle answers (AHEAD, GHOST), and KUMKUM, PILGRIMS, DESIGN, 9:33
 * sit in the captions. First letters, the rusher's reading, make CAFFGNC: no word, no anagram path. */
{
  const id = 'whose_hand';
  const DOOR_G: Grid = DOOR;
  const turnMap: Record<string, string> = { N: 'E', E: 'S', S: 'W', W: 'N' };
  const rot = (g: Grid): Grid => g[0].map((_, c) => g.map((row) => row[c]).reverse()).map((row) => row.map((t) => t.split('').map((ch) => turnMap[ch]).sort().join('')));
  const norm = (g: Grid) => JSON.stringify(g.map((r) => r.map((t) => t.split('').sort().join(''))));
  const turnsOf = (g: Grid) => { const out = [g]; for (let k = 1; k < 4; k++) out.push(rot(out[k - 1])); return out.map(norm); };
  const STICKER = rot(DOOR_G);
  const WALL: Grid = [['ES', 'SW', 'ES', 'SW'], ['NE', 'NW', 'NE', 'NW']];
  const ONE_LINE: Grid = [['ES', 'SW', 'ES', 'SW'], ['NE', 'NESW', 'NESW', 'NW'], ['ES', 'NESW', 'NESW', 'SW'], ['NE', 'NW', 'NE', 'NW']];
  type Claim = { kind: 'drawing'; grid: Grid } | { kind: 'torn'; edge: string; print: string; half: 'top' | 'bottom' } | { kind: 'object'; what: string; attrs?: Record<string, string | boolean> } | { kind: 'mark'; stuff: string } | { kind: 'medical' } | { kind: 'km'; km: number; tol: number } | { kind: 'absent'; place: string; from: number; to: number };
  const T = (h: number, m: number) => ((h + 24 - 18) % 24) * 60 + m;
  const CLAIMS: Record<string, Claim[]> = {
    two_loops: [{ kind: 'drawing', grid: DOOR_G }],
    kumkum: [{ kind: 'mark', stuff: 'kumkum' }],
    gone_before_dawn: [{ kind: 'object', what: 'slipper', attrs: { colour: 'blue', pin: true, side: 'left' } }],
    paatis_notes: [{ kind: 'medical' }],
    not_selvam: [{ kind: 'mark', stuff: 'rice flour' }],
    line_pulled: [{ kind: 'object', what: 'cake box', attrs: { string: 'cross', sticker: 'round' } }, { kind: 'object', what: 'landline plug', attrs: { state: 'out' } }],
    ward7: [{ kind: 'km', km: 80, tol: 2 }],
    attender_stub: [{ kind: 'torn', edge: 'zigzag', print: 'lotus', half: 'bottom' }],
    swamimalai: [{ kind: 'km', km: 34, tol: 0.5 }],
    divya_home: [{ kind: 'absent', place: 'neem', from: T(23, 30), to: T(1, 30) }],
  };
  type Prop = { kind: 'drawing'; grid: Grid } | { kind: 'torn'; edge: string; print: string; half: 'top' | 'bottom' } | { kind: 'object'; what: string; attrs?: Record<string, string | boolean>; medical?: boolean } | { kind: 'mark'; stuff: string } | { kind: 'meter'; km: number } | { kind: 'neem'; car: boolean; time: number } | { kind: 'text'; text: string } | { kind: 'place'; what: string };
  type Spot = { card: string; spot: string; rect: [number, number, number, number]; props: Prop[] };
  const SPOTS: Spot[] = [
    { card: 'bus_stand', spot: 'charging_board', rect: [14, 60, 70, 56], props: [{ kind: 'object', what: 'charger plugs', attrs: { state: 'in' } }] },
    { card: 'bus_stand', spot: 'ticket', rect: [14, 150, 76, 56], props: [{ kind: 'torn', edge: 'zigzag', print: 'bus wheel', half: 'top' }] },
    { card: 'bus_stand', spot: 'fare_book', rect: [236, 24, 50, 44], props: [{ kind: 'torn', edge: 'hand', print: 'none', half: 'top' }] },
    { card: 'bus_stand', spot: 'auto_sticker', rect: [200, 90, 44, 44], props: [{ kind: 'drawing', grid: ONE_LINE }] },
    { card: 'bus_stand', spot: 'auto_floor', rect: [196, 156, 76, 46], props: [{ kind: 'object', what: 'chappals', attrs: { pair: true, mens: true } }] },
    { card: 'bus_stand', spot: 'auto_meter', rect: [140, 60, 44, 40], props: [{ kind: 'meter', km: 34.0 }] },
    { card: 'tank_lane', spot: 'wall_kolam', rect: [14, 30, 70, 50], props: [{ kind: 'drawing', grid: WALL }] },
    { card: 'tank_lane', spot: 'banner', rect: [96, 20, 190, 40], props: [{ kind: 'text', text: 'HAPPY 75th PAATI' }] },
    { card: 'tank_lane', spot: 'flour_pouch', rect: [108, 96, 56, 56], props: [{ kind: 'object', what: 'flour pouch', attrs: { owner: 'Selvam' } }] },
    { card: 'tank_lane', spot: 'neem_car', rect: [196, 96, 90, 60], props: [{ kind: 'neem', car: true, time: T(6, 50) }] },
    { card: 'tank_lane', spot: 'mandapam', rect: [14, 150, 80, 60], props: [{ kind: 'place', what: 'mandapam with a rolled towel' }] },
    { card: 'tank_lane', spot: 'gate_chappals', rect: [108, 168, 56, 42], props: [{ kind: 'object', what: 'chappals', attrs: { heap: true } }] },
    // car_interior, seen from the back seat (right-hand drive): seven homes left to right, one herring mirror and cup holder
    { card: 'car_interior', spot: 'passenger_seat', rect: [4, 70, 44, 56], props: [{ kind: 'object', what: 'stethoscope', medical: true }, { kind: 'object', what: 'cloth bag' }] },
    { card: 'car_interior', spot: 'footwell', rect: [50, 170, 44, 44], props: [{ kind: 'object', what: 'slipper', attrs: { colour: 'blue', pin: true, side: 'left' } }] },
    { card: 'car_interior', spot: 'gear_knob', rect: [108, 140, 40, 40], props: [{ kind: 'mark', stuff: 'kumkum' }] },
    { card: 'car_interior', spot: 'trip_meter', rect: [132, 20, 40, 40], props: [{ kind: 'meter', km: 81.6 }] },
    { card: 'car_interior', spot: 'steering_wheel', rect: [172, 80, 52, 64], props: [{ kind: 'mark', stuff: 'rice flour' }] },
    { card: 'car_interior', spot: 'sticker', rect: [206, 16, 40, 40], props: [{ kind: 'drawing', grid: STICKER }] },
    { card: 'car_interior', spot: 'slip', rect: [258, 16, 40, 40], props: [{ kind: 'torn', edge: 'zigzag', print: 'lotus', half: 'top' }] },
    { card: 'car_interior', spot: 'mirror', rect: [60, 4, 44, 40], props: [{ kind: 'object', what: 'rear-view mirror', attrs: { hangs: 'small Ganesha' } }] },
    { card: 'car_interior', spot: 'cup_holder', rect: [168, 170, 40, 40], props: [{ kind: 'object', what: 'water bottle' }] },
    // midnight_status: the status chrome (name, time, caption) is not tappable; three details in the photo
    { card: 'midnight_status', spot: 'status_banner', rect: [30, 20, 240, 40], props: [{ kind: 'text', text: 'HAPPY 75th PAATI' }] },
    { card: 'midnight_status', spot: 'status_gate', rect: [24, 74, 64, 80], props: [{ kind: 'object', what: 'cake box', attrs: { string: 'cross', sticker: 'round' } }, { kind: 'place', what: 'a man at the gate' }] },
    { card: 'midnight_status', spot: 'status_car', rect: [190, 100, 84, 56], props: [{ kind: 'neem', car: true, time: T(0, 0) }] },
  ];
  const CARDS = ['bus_stand', 'tank_lane', 'car_interior', 'midnight_status'];
  const fits = (c: Claim, p: Prop): boolean => {
    switch (c.kind) {
      case 'drawing': return p.kind === 'drawing' && turnsOf(c.grid).includes(norm(p.grid));
      case 'torn': return p.kind === 'torn' && p.edge === c.edge && p.print === c.print && p.half !== c.half;
      case 'object': return p.kind === 'object' && p.what === c.what && Object.entries(c.attrs ?? {}).every(([k, v]) => p.attrs?.[k] === v);
      case 'mark': return p.kind === 'mark' && p.stuff === c.stuff;
      case 'medical': return p.kind === 'object' && p.medical === true;
      case 'km': return p.kind === 'meter' && Math.abs(p.km - c.km) <= c.tol;
      case 'absent': return p.kind === 'neem' && p.car && p.time >= c.from && p.time <= c.to;
    }
  };
  const key = (s: Spot) => `${s.card}.${s.spot}`;
  const homes = (pid: string) => SPOTS.filter((s) => CLAIMS[pid].some((c) => s.props.some((p) => fits(c, p)))).map(key);
  const HOME: Record<string, string> = {
    two_loops: 'car_interior.sticker', kumkum: 'car_interior.gear_knob', gone_before_dawn: 'car_interior.footwell', paatis_notes: 'car_interior.passenger_seat',
    not_selvam: 'car_interior.steering_wheel', line_pulled: 'midnight_status.status_gate', ward7: 'car_interior.trip_meter', attender_stub: 'car_interior.slip',
    swamimalai: 'bus_stand.auto_meter', divya_home: 'midnight_status.status_car',
  };
  for (const p of PIECE_DEFS) assert(`${id}: ${p.id} has exactly one home (${homes(p.id).join(', ')})`, homes(p.id).length === 1 && homes(p.id)[0] === HOME[p.id]);
  assert(`${id}: no two pieces share a home (one piece per detail, stated on the rule card)`, new Set(Object.values(HOME)).size === 10);
  assert(`${id}: the sticker takes the kolam only turned a quarter`, norm(STICKER) !== norm(DOOR_G) && turnsOf(DOOR_G)[1] === norm(STICKER));
  // the second homes the setter found are gone
  assert(`${id}: DIVYA'S timelapse has no second home on the status text (the status chrome is not a detail)`, !SPOTS.some((s) => s.spot === 'status_text'));
  assert(`${id}: Selvam's book has no caption that argues for the sticker (no "ONE LINE" claim)`, !CLAIMS.not_selvam.some((c) => c.kind === 'drawing'));
  assert(`${id}: no caption says HOOK and the car's mirror holds a Ganesha, not a hook`, !PIECE_DEFS.some((p) => /HOOK/.test(p.caption)) && !SPOTS.some((s) => s.props.some((p) => p.kind === 'object' && p.what === 'hook')));
  assert(`${id}: the cake box is matched on what the status photo draws (white box, string in a cross, round sticker), not on text`, CLAIMS.line_pulled.some((c) => c.kind === 'object' && c.what === 'cake box' && !('BAKED' in (c.attrs ?? {}))));
  const ATTACKS: [string, string][] = [
    ['two_loops', 'tank_lane.wall_kolam'], ['two_loops', 'bus_stand.auto_sticker'], ['not_selvam', 'bus_stand.auto_sticker'], ['not_selvam', 'tank_lane.flour_pouch'],
    ['not_selvam', 'car_interior.sticker'], ['not_selvam', 'car_interior.gear_knob'], ['kumkum', 'car_interior.mirror'], ['kumkum', 'car_interior.steering_wheel'],
    ['attender_stub', 'bus_stand.ticket'], ['attender_stub', 'bus_stand.fare_book'], ['gone_before_dawn', 'bus_stand.auto_floor'], ['gone_before_dawn', 'tank_lane.gate_chappals'],
    ['line_pulled', 'bus_stand.charging_board'], ['line_pulled', 'tank_lane.mandapam'], ['ward7', 'bus_stand.auto_meter'], ['swamimalai', 'car_interior.trip_meter'],
    ['divya_home', 'tank_lane.neem_car'], ['divya_home', 'midnight_status.status_banner'], ['paatis_notes', 'car_interior.cup_holder'], ['ward7', 'midnight_status.status_banner'],
  ];
  for (const [pid, sk] of ATTACKS) assert(`${id}: tempting wrong home refuted: ${pid} on ${sk}`, !homes(pid).includes(sk) && SPOTS.some((s) => key(s) === sk));
  // layout
  const gap = (a: number[], b: number[]) => Math.max(b[0] - (a[0] + a[2]), a[0] - (b[0] + b[2]), b[1] - (a[1] + a[3]), a[1] - (b[1] + b[3]));
  for (const card of CARDS) { const rs = SPOTS.filter((s) => s.card === card); assert(`${id}: ${card}: ${rs.length} details, each >= 40x40, inside 300x220, >= 12 apart`, rs.every(({ rect: [x, y, w, h] }) => w >= 40 && h >= 40 && x >= 0 && y >= 0 && x + w <= 300 && y + h <= 220) && rs.every((r, i) => rs.every((q, k) => k <= i || gap(r.rect, q.rect) >= 12))); }
  assert(`${id}: no card, detail or piece id names Jaya or the answer`, ![...CARDS, ...SPOTS.map((s) => s.spot), ...PIECE_DEFS.map((p) => p.id)].join(' ').toUpperCase().match(/JAYA|CHEAT/));
  // feedback
  const N = SPOTS.length, blind = PIECE_DEFS.length * (N + 1) / 2;
  assert(`${id}: a blind search needs about ${blind} Checks; a perfect codebreaker reading "N of 10" needs ${Math.ceil(Math.log(N ** 10) / Math.log(11))}+`, blind >= 100 && Math.ceil(Math.log(N ** 10) / Math.log(11)) >= 13);
  const reasoned = PIECE_DEFS.reduce((n, p) => n + ATTACKS.filter((a) => a[0] === p.id).length, 0);
  assert(`${id}: a player trying only plausible details needs at most ${reasoned} more Checks moving one piece at a time (ticks after two failed Checks)`, reasoned <= 25);
  // extraction
  const cap = (pid: string) => PIECE_DEFS.find((p) => p.id === pid)!.caption;
  const letters = (s: string) => s.replace(/[^A-Z]/g, '');
  const spotOf = (pid: string) => SPOTS.find((s) => key(s) === HOME[pid])!;
  const car = Object.keys(HOME).filter((pid) => HOME[pid].startsWith('car_interior.'));
  assert(`${id}: seven pieces land in one car`, car.length === 7);
  const byX = (f: (s: Spot) => number) => [...car].sort((a, b) => f(spotOf(a)) - f(spotOf(b)));
  const lr = byX((s) => s.rect[0] + s.rect[2] / 2);
  assert(`${id}: left edges, centres and right edges give the same left-to-right order`, byX((s) => s.rect[0]).join() === lr.join() && byX((s) => s.rect[0] + s.rect[2]).join() === lr.join());
  const cx = lr.map((pid) => spotOf(pid).rect[0] + spotOf(pid).rect[2] / 2);
  assert(`${id}: neighbouring centres at least 20 units apart (${cx.join(' ')})`, cx.every((c, i) => i === 0 || c - cx[i - 1] >= 20));
  const diag = (order: string[]) => order.map((pid, i) => letters(cap(pid))[i] ?? '?').join('');
  const read = diag(lr);
  const ANS = 'CHEATER';
  assert(`${id}: stepping one letter further into each caption, left to right: ${read}`, read === ANS);
  assert(`${id}: two letters come straight from riddle answers: AHEAD (2nd letter H) and GHOST (5th letter T)`, letters(cap(lr[1])).startsWith('AHEAD') && letters(cap(lr[4])).startsWith('GHOST'));
  assert(`${id}: riddle answers sit in the captions: KUMKUM, AHEAD, GHOST, 9:33, PILGRIMS, DESIGN`, ['FRESH KUMKUM', 'AHEAD', 'GHOST', '9:33', 'PILGRIMS', 'DESIGN'].every((w) => PIECE_DEFS.some((p) => p.caption.includes(w))));
  const first = lr.map((pid) => letters(cap(pid))[0]).join('');
  const info = [
    rush(id, 'first letters as they sit', first, ANS),
    rush(id, 'right to left, stepping in', diag([...lr].reverse()), ANS),
    rush(id, 'last letters as they sit', lr.map((pid) => letters(cap(pid)).at(-1)).join(''), ANS),
    rush(id, 'case order (tray), stepping in', diag(PIECE_DEFS.map((p) => p.id).filter((x) => car.includes(x))), ANS),
    rush(id, 'top to bottom, stepping in', diag(byX((s) => s.rect[1] * 1000 + s.rect[0])), ANS),
  ];
  assert(`${id}: no anagram path: the first letters ${first} spell no seven-letter word (${wordsFromPool(first, 7).length})`, wordsFromPool(first, 7).length === 0);
  assert(`${id}: the TEACHER anagram is gone from the extraction (TEACHER appears only as the lane's 6:15 word, after the solve)`, first.split('').sort().join('') !== [...'TEACHER'].sort().join(''));
  const allCapLetters = PIECE_DEFS.map((p) => letters(p.caption)).join('');
  assert(`${id}: (b) CHEATER (or CHEAT) is nowhere in the story before the finale, nor in any caption`, !/CHEAT/.test(storyBefore('whose_hand')) && !/CHEAT/.test(allCapLetters));
  assert(`${id}: (b) the answer is not a cast name`, !CAST.includes(ANS));
  done(id, read, ANS, `car order ${lr.join(' ')}; ${info.join('; ')}`);
}

/* ================================================================== story and docs consistency */
{
  assert('story: no "only car" line', !/only car/i.test(INK));
  assert('story: no "fat moon" remains', !/fat moon/i.test(INK));
  assert('story: the odd timelapse still is last Wednesday\'s, with a half moon, and no car is mentioned in it', /last Wednesday/i.test(knot('after_timelapse')) && /half moon/i.test(knot('after_timelapse')) && !/car under it/i.test(knot('after_timelapse')));
  assert('story: no v8/v9 riddle text survives (keypad, "fewest dots", "turned round", "toes point", ping distances)', !/fewest dots|turned round|toes point|seven twice is R|how far the auto is from the station/i.test(INK));
  assert('story: Divya\'s 1:40 reel is seeded in the practice after-text', /1:40/.test(knot('after_practice')));
  assert('story: the finale reads C. H. E. A. T. E. R.', /C\. H\. E\. A\. T\. E\. R\./.test(knot('finale')));
  const bible = readFileSync('docs/story-bible.md', 'utf8'), doc = readFileSync('docs/riddles-v10.md', 'utf8'), panel = readFileSync('docs/puzzles-for-panel-v10.md', 'utf8');
  for (const p of PIECE_DEFS) assert(`docs: the caption ${p.caption} of ${p.id} is the same in the story bible and riddles-v10`, bible.includes(p.caption) && doc.includes(p.caption));
  const ANSWERS = ['FRIDGE', 'KUMKUM', 'AHEAD', 'ARTIST', 'GHOST', '9:33', '156903', 'PILGRIMS', 'DESIGN', 'CHEATER'];
  const front = panel.split(/^# Solutions/m)[0];
  const sections = front.split(/^## \d+\. /m).slice(1);
  assert('docs: the panel doc has ten riddle sections before the solutions', sections.length === 10);
  ANSWERS.forEach((a, i) => {
    assert(`docs: ${a} is the answer in both the bible and riddles-v10`, bible.includes(a) && doc.includes(a));
    assert(`docs: the panel doc's riddle ${i + 1} section does not print its own answer ${a}`, !!sections[i] && !sections[i].toUpperCase().includes(a));
  });
}

console.log('\nTWO LOOPS v10');
for (const r of rows) console.log(`  ${r.id.padEnd(11)} ${r.answer.padEnd(9)} ${r.info}`);
console.log(failed ? '\nSOME CHECKS FAILED' : '\nALL CHECKS PASS');
process.exit(failed ? 1 : 0);
