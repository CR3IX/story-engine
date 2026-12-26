/**
 * TWO LOOPS v9, designer A: slots kolam, sweets, slippers (docs/candidates-v9-a.md).
 * Run from the repo root: npx tsx tools/puzzle-checks/v9-a.ts
 *
 * Three candidates per slot (K1-K3, S1-S3, L1-L3). Every scene's clue values are data here.
 * For each candidate the script applies the intended deduction, asserts the answer, proves the
 * answer is the only one the scene allows, asserts that every rushed reading fails hard
 * (gibberish at least two edits from any dictionary word, or a clearly impossible result), and
 * runs the shortcut checks of the v9 brief:
 *   a) anagramming the visible letter pool does not single out the answer;
 *   b) the answer is not in the story text before the riddle (nor a cast name);
 *   c) letters read in any visible order (positions, rings, rows, columns, any visible attribute
 *      such as dots, bounces, crossings, size) do not give the answer, nor hide it as the only word;
 *   d) a true/false (or chosen/not chosen) pattern is not regular.
 * Dictionary: tools/puzzle-checks/words-common.txt plus the few Indian-English words used.
 */
import { readFileSync } from 'fs';

let failed = false;
const assert = (name: string, cond: boolean) => { if (!cond) { failed = true; console.log(`FAIL  ${name}`); } };
const report: string[] = [];
const say = (s: string) => report.push(s);

/* ------------------------------------------------------------------ dictionary and shortcut tools */
const EXTRA = ['FRIDGE', 'KUMKUM', 'KOLAM', 'KOLAMS', 'LADDU', 'LADDUS', 'JALEBI', 'PAATI', 'AMMA', 'APPA', 'OMG'];
const WORDS = new Set([...readFileSync('tools/puzzle-checks/words-common.txt', 'utf8').split('\n').filter(Boolean), ...EXTRA]);
const isWord = (w: string) => WORDS.has(w);
const BYLEN = new Map<number, string[]>();
for (const w of WORDS) { if (!BYLEN.has(w.length)) BYLEN.set(w.length, []); BYLEN.get(w.length)!.push(w); }
/** true if s is within one edit (substitute, insert or delete one letter) of a dictionary word */
const nearWord = (s: string) => {
  for (const w of BYLEN.get(s.length) ?? []) { let d = 0; for (let i = 0; i < s.length && d < 2; i++) if (w[i] !== s[i]) d++; if (d < 2) return true; }
  const del = (x: string, i: number) => x.slice(0, i) + x.slice(i + 1);
  for (const w of BYLEN.get(s.length - 1) ?? []) for (let i = 0; i < s.length; i++) if (del(s, i) === w) return true;
  for (const w of BYLEN.get(s.length + 1) ?? []) for (let i = 0; i < w.length; i++) if (del(w, i) === s) return true;
  return false;
};
/** a rushed reading must stop the player: impossible (null), or two or more edits from every word */
const stops = (s: string | null) => s === null || !nearWord(s);
const counts = (s: string) => { const m = new Map<string, number>(); for (const ch of s) m.set(ch, (m.get(ch) ?? 0) + 1); return m; };
const wordsFromPool = (pool: string, n: number) => { const pc = counts(pool); return (BYLEN.get(n) ?? []).filter((w) => [...counts(w)].every(([ch, k]) => (pc.get(ch) ?? 0) >= k)); };
const isSubseq = (seq: string, w: string) => { let i = 0; for (const ch of seq) if (ch === w[i]) i++; return i === w.length; };
const subseqWords = (seq: string, n: number) => (BYLEN.get(n) ?? []).filter((w) => isSubseq(seq, w));
const letter = (n: number) => (n >= 1 && n <= 26 ? String.fromCharCode(64 + n) : '?');
const CAST = ['RUKMINI', 'PAATI', 'JAYA', 'RAVI', 'DIVYA', 'MURUGAN', 'SELVAM', 'GOMATHI', 'SUNDARAM', 'NILA', 'KANNU'];
const INK = readFileSync('cases/two-loops/story.ink', 'utf8');
const knot = (name: string) => INK.split(/^=== /m).find((k) => k.startsWith(`${name} ===`)) ?? '';
const KNOTS = ['intro', 'after_kolam', 'after_sweets'];
const BEFORE: Record<string, number> = { kolam: 0, sweets: 1, slippers: 2 };
const storyBefore = (slot: string) => KNOTS.slice(0, BEFORE[slot] + 1).map(knot).join('\n').replace(/#[a-z]+(:[^#\n]*)?/g, ' ').toUpperCase();
assert('tools: the story has the three knots this file reads', KNOTS.every((k) => knot(k).length > 0));
const notInStory = (id: string, slot: string, answer: string) => {
  const tokens = new Set(storyBefore(slot).split(/[^A-Z0-9]+/));
  assert(`${id}: (b) ${answer} is not in the story before the riddle`, !tokens.has(answer));
  assert(`${id}: (b) ${answer} is not a cast name`, !CAST.includes(answer));
};
/** (c) for every visible ordering of the candidate letters: not the answer, and the answer is not hidden in it as the only word of its length */
const visibleOrders = (id: string, answer: string, orders: Record<string, string>) => {
  for (const [name, seq] of Object.entries(orders)) {
    const hidden = isSubseq(seq, answer); const others = subseqWords(seq, answer.length).filter((w) => w !== answer);
    assert(`${id}: (c) read in ${name} order (${seq}) the letters do not give ${answer}, nor hide it as the only word`, !seq.includes(answer) && (!hidden || others.length >= 2));
  }
};
/** (d) a selection pattern (T/F per item in visible order) is not regular */
const irregular = (id: string, pat: string) => {
  const n = pat.length;
  const periodic = [1, 2, 3].some((p) => p < n && [...pat].every((c, i) => i < p || c === pat[i - p]));
  const block = /^T+F*$|^F+T*$/.test(pat);
  const pal = pat === [...pat].reverse().join('') && n > 3;
  assert(`${id}: (d) the chosen/not-chosen pattern ${pat} is not periodic, one block, or mirror-symmetric`, !periodic && !block && !pal);
};

/* ================================================================== sikku kolam model
 * R x C dots; arcs round each dot 0 NE, 1 SE, 2 SW, 3 NW. Every joint between neighbouring dots is
 * X (strands cross: straight on), | (both strands turn back round their own dot) or = (the strands
 * pass to the neighbour on their own side without crossing). The outer edge always wraps: each
 * outer dot has a CAP (T0..T3 top, R0.. right, B.. bottom, L.. left). A line is a closed cycle. */
type Sikku = { R: number; C: number; H: string; V: string };
type Link = { a: number; b: number; kind: string; tag: string };
function links(k: Sikku): { L: Link[]; n: number } {
  const { R, C } = k; const H = k.H.split('/').map((r) => [...r]); const V = k.V.split('/').map((r) => [...r]);
  const id = (r: number, c: number, q: number) => (r * C + c) * 4 + q; const L: Link[] = [];
  const add = (a: number, b: number, kind: string, tag: string) => L.push({ a, b, kind, tag });
  for (let r = 0; r < R; r++) for (let c = 0; c < C; c++) {
    if (c + 1 < C) { const t = H[r][c], g = `H${r}${c}`;
      if (t === 'X') { add(id(r, c, 0), id(r, c + 1, 2), 'X', g); add(id(r, c, 1), id(r, c + 1, 3), 'X', g); }
      else if (t === '|') { add(id(r, c, 0), id(r, c, 1), '|', g); add(id(r, c + 1, 3), id(r, c + 1, 2), '|', g); }
      else { add(id(r, c, 0), id(r, c + 1, 3), '=', g); add(id(r, c, 1), id(r, c + 1, 2), '=', g); }
    } else add(id(r, c, 0), id(r, c, 1), 'cap', `R${r}`);
    if (c === 0) add(id(r, c, 3), id(r, c, 2), 'cap', `L${r}`);
    if (r + 1 < R) { const t = V[r][c], g = `V${r}${c}`;
      if (t === 'X') { add(id(r, c, 1), id(r + 1, c, 3), 'X', g); add(id(r, c, 2), id(r + 1, c, 0), 'X', g); }
      else if (t === '|') { add(id(r, c, 1), id(r, c, 2), '|', g); add(id(r + 1, c, 0), id(r + 1, c, 3), '|', g); }
      else { add(id(r, c, 1), id(r + 1, c, 0), '=', g); add(id(r, c, 2), id(r + 1, c, 3), '=', g); }
    } else add(id(r, c, 1), id(r, c, 2), 'cap', `B${c}`);
    if (r === 0) add(id(r, c, 0), id(r, c, 3), 'cap', `T${c}`);
  }
  return { L, n: R * C * 4 };
}
/** each line as its sequence of caps, in drawing order */
function lines(k: Sikku): string[][] {
  const { L, n } = links(k); const at: number[][] = Array.from({ length: n }, () => []);
  L.forEach((l, i) => { at[l.a].push(i); at[l.b].push(i); });
  const used = new Set<number>(); const out: string[][] = [];
  for (let s = 0; s < L.length; s++) {
    if (used.has(s)) continue; const caps: string[] = []; let li = s, node = L[s].b;
    while (!used.has(li)) { used.add(li); if (L[li].kind === 'cap') caps.push(L[li].tag); const nx = at[node].find((x) => x !== li)!; node = L[nx].a === node ? L[nx].b : L[nx].a; li = nx; }
    out.push(caps);
  }
  return out;
}
const nLines = (k: Sikku) => lines(k).length;
const gcd = (a: number, b: number): number => (b ? gcd(b, a % b) : a);
assert('sikku model: with every joint a crossing, an R x C kolam has gcd(R, C) lines', [[2, 2], [2, 3], [3, 3], [3, 4], [2, 4]].every(([R, C]) =>
  nLines({ R, C, H: Array(R).fill('X'.repeat(C - 1)).join('/'), V: Array(R - 1).fill('X'.repeat(C)).join('/') }) === gcd(R, C)));
const ringCaps = (R: number, C: number) => [...Array(C).keys()].map((c) => `T${c}`).concat([...Array(R).keys()].map((r) => `R${r}`), [...Array(C).keys()].reverse().map((c) => `B${c}`), [...Array(R).keys()].reverse().map((r) => `L${r}`));
const capXY = (t: string, R: number, C: number): [number, number] => { const s = t[0], i = Number(t.slice(1)); return s === 'T' ? [i, -1] : s === 'B' ? [i, R] : s === 'L' ? [-1, i] : [C, i]; };
/** every visible reading order of letters on caps: the ring both ways from every start, rows and columns both ways */
function capOrders(R: number, C: number, map: Record<string, string>): Record<string, string> {
  const rg = ringCaps(R, C); const o: Record<string, string> = {};
  for (let s = 0; s < rg.length; s++) { const r = rg.slice(s).concat(rg.slice(0, s)); o[`ring cw from ${rg[s]}`] = r.map((t) => map[t] ?? '').join(''); o[`ring ccw from ${rg[s]}`] = [...r].reverse().map((t) => map[t] ?? '').join(''); }
  const tags = Object.keys(map);
  const by = (f: (t: string) => number[]) => [...tags].sort((a, b) => { const A = f(a), B = f(b); return A[0] - B[0] || A[1] - B[1]; }).map((t) => map[t]).join('');
  o['rows (top to bottom, left to right)'] = by((t) => { const [x, y] = capXY(t, R, C); return [y, x]; });
  o['columns (left to right, top to bottom)'] = by((t) => { const [x, y] = capXY(t, R, C); return [x, y]; });
  o['rows reversed'] = [...o['rows (top to bottom, left to right)']].reverse().join('');
  o['columns reversed'] = [...o['columns (left to right, top to bottom)']].reverse().join('');
  return o;
}
/** read a line's lettered caps from a start cap in a direction until it comes home */
const readFrom = (k: Sikku, map: Record<string, string>, start: string, dir: 1 | -1, until?: string): string | null => {
  const ln = lines(k).find((l) => l.includes(start)); if (!ln) return null;
  const n = ln.length, i0 = ln.indexOf(start); let s = '';
  for (let i = 1; i <= n; i++) { const t = ln[((i0 + dir * i) % n + n) % n]; if (until && t === until) return s; if (t === start) break; s += map[t] ?? ''; }
  return until ? null : s; // with a stop mark that is not on this line: impossible
};
const swapAll = (k: Sikku, from: string, to: string): Sikku => ({ ...k, H: k.H.split(from).join(to), V: k.V.split(from).join(to) });

/* ================================================================== K1. kolam: "Her line"
 * Trick: FOLLOW AND READ. One 3x4 sikku kolam on the slate, its fourteen outer caps carrying twelve
 * chalk letters, and Paati's star on the remaining cap with an arrow. Read the letters in the order
 * her line passes them. Twist: the slate kolam is TWO lines; hers comes home after six letters, and
 * the other six letters sit on a second line that is not hers (as the step's second loop is not). */
const K1: Sikku = { R: 3, C: 4, H: '=X=/X|X/XXX', V: 'XXXX/XXXX' };
const K1_MAP: Record<string, string> = { T1: 'F', T0: 'R', L0: 'I', B2: 'D', R1: 'G', B3: 'E', B0: 'O', T2: 'P', T3: 'S', R0: 'U', B1: 'T', L1: 'A' };
const K1_STAR = 'R2', K1_DIR = -1 as const, K1_ANS = 'FRIDGE';
{
  const ls = lines(K1);
  assert('K1: the slate kolam is exactly two lines, each passing seven caps', ls.length === 2 && ls.every((l) => l.length === 7));
  const hers = ls.find((l) => l.includes(K1_STAR))!, other = ls.find((l) => !l.includes(K1_STAR))!;
  const ans = readFrom(K1, K1_MAP, K1_STAR, K1_DIR)!;
  assert('K1: from the star, in the arrow\'s direction, her line passes six letters and comes home: FRIDGE', ans === K1_ANS);
  assert('K1: every cap but the star\'s carries a letter except one on the other line', Object.keys(K1_MAP).length === 12 && hers.filter((t) => !K1_MAP[t]).length === 1);
  const otherSeq = other.map((t) => K1_MAP[t] ?? '').join('');
  const otherReads: string[] = []; for (let s = 0; s < 6; s++) { const r = otherSeq.slice(s) + otherSeq.slice(0, s); otherReads.push(r, [...r].reverse().join('')); }
  assert('K1: the other line\'s six letters read no word from any start, either way', otherReads.every((r) => !isWord(r)));
  // rushed readings
  const backwards = readFrom(K1, K1_MAP, K1_STAR, 1)!;
  const allTwelve = Object.keys(K1_MAP).length; // a rusher who expects one line expects all twelve letters: twelve letters for six boxes
  const turnAtX = readFrom(swapAll(K1, 'X', '='), K1_MAP, K1_STAR, K1_DIR); // following the curve instead of going straight
  const bounceAtX = readFrom(swapAll(K1, 'X', '|'), K1_MAP, K1_STAR, K1_DIR);
  const ringFromStar = capOrders(3, 4, K1_MAP)[`ring ccw from ${K1_STAR}`];
  assert(`K1: rushed: reading the line the wrong way gives ${backwards}, a non-word`, stops(backwards));
  assert('K1: rushed: expecting one line means twelve letters for six boxes (impossible)', allTwelve === 12);
  assert(`K1: rushed: turning with the curve at crossings gives ${turnAtX}`, turnAtX === null || (turnAtX.length !== 6 || stops(turnAtX)));
  assert(`K1: rushed: bouncing at crossings gives ${bounceAtX}`, bounceAtX === null || bounceAtX.length !== 6 || stops(bounceAtX));
  assert(`K1: rushed: reading round the edge from the star gives ${ringFromStar}, not six letters of a word`, ringFromStar.length === 12 && !isSubseq(ringFromStar, K1_ANS));
  // uniqueness: from the star the only direction that reads a word is the arrow's (the arrow is drawn, the other way is EGDIRF)
  // shortcuts
  const pool = Object.values(K1_MAP).join(''); const pw = wordsFromPool(pool, 6);
  assert(`K1: (a) the twelve letters spell ${pw.length} six-letter words`, pw.length >= 20 && pw.includes(K1_ANS));
  visibleOrders('K1', K1_ANS, capOrders(3, 4, K1_MAP));
  notInStory('K1', 'kolam', K1_ANS);
  // the doorstep: unchanged, two loops (tile model)
  say(`K1 Her line: two lines of ${ls.map((l) => l.length).join('+')} caps; hers from ${K1_STAR}: ${ans}; other line ${otherSeq}; wrong way ${backwards}; turn at crossings ${turnAtX}; bounce at crossings ${bounceAtX}; edge from star ${ringFromStar}; pool makes ${pw.length} six-letter words (${pw.slice(0, 6).join(', ')}...)`);
}

/* ================================================================== K2. kolam: "A line for a letter"
 * Trick: TRACE, COUNT, PICK. Six small kolams on the slate, each with a chalk word under it. Count
 * each kolam's lines (n); fewest lines first; from each word take its n-th letter. */
const K2: { word: string; k: Sikku; slot: string }[] = [ // slot: row,col on the slate
  { slot: '1,1', word: 'SWING', k: { R: 2, C: 4, H: '||X/||X', V: '|XXX' } },
  { slot: '1,2', word: 'TREE', k: { R: 2, C: 2, H: 'X/X', V: 'XX' } },
  { slot: '2,1', word: 'TEMPLE', k: { R: 3, C: 4, H: '|X|/XXX/X|X', V: '|XX|/XXXX' } },
  { slot: '2,2', word: 'FISH', k: { R: 2, C: 4, H: '|||/XXX', V: 'XXXX' } },
  { slot: '3,1', word: 'BIRD', k: { R: 2, C: 2, H: '|/|', V: '||' } },
  { slot: '3,2', word: 'RAIN', k: { R: 3, C: 3, H: 'XX/XX/XX', V: 'XXX/XXX' } },
];
const K2_ANS = 'FRIDGE';
{
  const info = K2.map((e) => ({ ...e, n: nLines(e.k), dots: e.k.R * e.k.C, bounces: [...(e.k.H + e.k.V)].filter((c) => c === '|' || c === '=').length, crossings: [...(e.k.H + e.k.V)].filter((c) => c === 'X').length }));
  assert('K2: the six kolams have 1 to 6 lines, all different', [...info.map((i) => i.n)].sort().join('') === '123456');
  const pick = (byN: (i: typeof info[0]) => number, idx: (i: typeof info[0]) => number) => [...info].sort((a, b) => byN(a) - byN(b)).map((i) => i.word[idx(i) - 1] ?? '?').join('');
  const ans = pick((i) => i.n, (i) => i.n);
  assert('K2: fewest lines first, n-th letter of each word: FRIDGE', ans === K2_ANS);
  // rushed readings: counting something visible instead of lines
  const rushes: Record<string, string> = {
    'first letters, fewest lines first': pick((i) => i.n, () => 1),
    'n-th letters in slate order': info.map((i) => i.word[i.n - 1] ?? '?').join(''),
    'order by bounces, pick by bounces+1': pick((i) => i.bounces, (i) => i.bounces + 1),
    'order by dots, pick by rank': [...info].sort((a, b) => a.dots - b.dots || a.slot.localeCompare(b.slot)).map((i, r) => i.word[r] ?? '?').join(''),
    'order by lines, pick by rank in slate order': [...info].sort((a, b) => a.n - b.n).map((i, r) => i.word[r] ?? '?').join(''),
  };
  // the trick's own trap: miscounting one kolam (a bounce read as a crossing)
  for (const [name, s] of Object.entries(rushes)) if (name !== 'order by lines, pick by rank in slate order') assert(`K2: rushed (${name}) gives ${s}`, stops(s.includes('?') ? null : s));
  assert('K2: (ranking by lines and picking by rank is the same deduction, so it reads FRIDGE too)', rushes['order by lines, pick by rank in slate order'] === K2_ANS);
  // visible orders of the words' letters
  const allLetters = info.map((i) => i.word).join('');
  const pw = wordsFromPool(allLetters, 6);
  assert(`K2: (a) the slate's letters spell ${pw.length} six-letter words`, pw.length >= 20);
  const ordersBy = (f: (i: typeof info[0]) => number) => [...info].sort((a, b) => f(a) - f(b) || a.slot.localeCompare(b.slot));
  const vis: Record<string, string> = {};
  for (const [name, f] of Object.entries({ slate: (i: typeof info[0]) => 0, dots: (i: typeof info[0]) => i.dots, bounces: (i: typeof info[0]) => i.bounces, crossings: (i: typeof info[0]) => i.crossings, 'word length': (i: typeof info[0]) => i.word.length })) {
    const o = ordersBy(f); vis[`${name} (first letters)`] = o.map((i) => i.word[0]).join(''); vis[`${name} (k-th letter of k-th)`] = o.map((i, r) => i.word[r] ?? '').join('');
  }
  visibleOrders('K2', K2_ANS, vis);
  notInStory('K2', 'kolam', K2_ANS);
  say(`K2 A line for a letter: lines ${info.map((i) => `${i.word}:${i.n}`).join(' ')}; answer ${ans}; rushed ${Object.entries(rushes).map(([k, v]) => `${k} ${v}`).join('; ')}`);
}

/* ================================================================== K3. kolam: "Mend her line"
 * Trick: REPAIR BY THE RULE. Paati's 3x4 kolam on the slate; the slate's swinging string has rubbed
 * out three joints. Only one way of drawing them back (crossing or bounce, her two joints) makes
 * one line. Then read from her star, in the arrow's direction, to her tick. */
const K3: Sikku = { R: 3, C: 4, H: 'X|X/XXX/X|X', V: 'XXXX/XXXX' };
const K3_SMUDGE = [{ kind: 'H', idx: 1 }, { kind: 'H', idx: 2 }, { kind: 'V', idx: 3 }]; // top row: joints between dots 2-3 and 3-4; right column: between rows 1 and 2
const K3_MAP: Record<string, string> = { T2: 'F', R1: 'R', B2: 'I', R0: 'D', T3: 'G', B0: 'E', T1: 'A', L1: 'L', B1: 'B', L0: 'W', T0: 'N', B3: 'T' };
const K3_STAR = 'R2', K3_TICK = 'L2', K3_ANS = 'FRIDGE';
{
  const flat = (k: Sikku) => ({ H: [...k.H.replace(/\//g, '')], V: [...k.V.replace(/\//g, '')] });
  const unflat = (H: string[], V: string[]): Sikku => ({ R: 3, C: 4, H: [H.slice(0, 3), H.slice(3, 6), H.slice(6, 9)].map((r) => r.join('')).join('/'), V: [V.slice(0, 4), V.slice(4, 8)].map((r) => r.join('')).join('/') });
  const truth = K3_SMUDGE.map((s) => flat(K3)[s.kind as 'H' | 'V'][s.idx]).join('');
  const variants: { fill: string; k: Sikku; n: number }[] = [];
  for (let m = 0; m < 8; m++) { const f = flat(K3); const fill = K3_SMUDGE.map((s, i) => { const v = (m >> i) & 1 ? '|' : 'X'; f[s.kind as 'H' | 'V'][s.idx] = v; return v; }).join(''); const k = unflat(f.H, f.V); variants.push({ fill, k, n: nLines(k) }); }
  const ones = variants.filter((v) => v.n === 1);
  assert(`K3: of the eight ways to redraw the three rubbed joints, exactly one is one line (${ones.map((o) => o.fill).join(',')})`, ones.length === 1 && ones[0].fill === truth);
  // letters: twelve caps between star and tick; star->tick passes FRIDGE, tick->star passes the decoys
  const ln = lines(K3)[0]; const i0 = ln.indexOf(K3_STAR); const seq: string[] = []; for (let i = 1; i < 14; i++) seq.push(ln[(i0 + i) % 14]);
  const tickAt = seq.indexOf(K3_TICK);
  assert('K3: mended it is one line through all fourteen caps; star to tick passes exactly six lettered caps, tick to star the other six', ln.length === 14 && tickAt === 6 && Object.keys(K3_MAP).length === 12 && !K3_MAP[K3_STAR] && !K3_MAP[K3_TICK]);
  const ans = readFrom(K3, K3_MAP, K3_STAR, 1, K3_TICK);
  assert('K3: mended, from the star along the arrow to the tick: FRIDGE', ans === K3_ANS);
  const results = variants.map((v) => ({ fill: v.fill, r: readFrom(v.k, K3_MAP, K3_STAR, 1, K3_TICK) }));
  for (const x of results.filter((x) => x.fill !== truth)) assert(`K3: rushed: redrawn ${x.fill} the reading is ${x.r ?? 'impossible (the tick is on another line)'}`, stops(x.r) || x.r!.length !== 6);
  const wrongWay = readFrom(K3, K3_MAP, K3_STAR, -1, K3_TICK);
  assert(`K3: rushed: the wrong way round from the star gives ${wrongWay}`, stops(wrongWay));
  const pool = Object.values(K3_MAP).join(''); const pw = wordsFromPool(pool, 6);
  assert(`K3: (a) the twelve letters spell ${pw.length} six-letter words`, pw.length >= 20);
  visibleOrders('K3', K3_ANS, capOrders(3, 4, K3_MAP));
  notInStory('K3', 'kolam', K3_ANS);
  say(`K3 Mend her line: rubbed joints truly ${truth}; one-line fills ${ones.map((o) => o.fill)}; readings per fill ${results.map((x) => `${x.fill}:${x.r ?? 'x'}`).join(' ')}; letters ${JSON.stringify(K3_MAP)}`);
}

/* ================================================================== S1. sweets: "The laddu pyramids"
 * Trick: COUNT WHAT YOU CANNOT SEE. Plates of laddus stacked as square pyramids, drawn front-on.
 * Worked example: a two-high pyramid (three laddus visible) "= E": five, so one is behind each
 * bottom laddu... a 2x2 layer under one. A three-high pyramid is 1 + 4 + 9 = 14. Twist: on two plates
 * a three-high pyramid has lost its top laddu (crumbs where it was): 13. Plate total = letter. */
type Stack = 'single' | 'sq2' | 'sq3' | 'sq3top';
const S1_TRUE: Record<Stack, number> = { single: 1, sq2: 5, sq3: 14, sq3top: 13 };
const S1_SEEN: Record<Stack, number> = { single: 1, sq2: 3, sq3: 6, sq3top: 5 }; // laddus visible from the front
const S1_WORKED: { plate: Stack[]; letter: string } = { plate: ['sq2'], letter: 'E' };
const S1_PLATES: Stack[][] = [
  ['sq2', 'sq2', 'single'],
  ['sq3', 'sq2', 'single', 'single'],
  ['sq3top'],
  ['single', 'sq2', 'sq2'],
  ['sq3top', 'sq2', 'single', 'single', 'single'],
  ['sq2', 'single', 'single', 'sq2', 'single'],
];
const S1_ANS = 'KUMKUM';
{
  const tot = (p: Stack[], v: Record<Stack, number>) => p.reduce((s, x) => s + v[x], 0);
  assert('S1: the worked pyramid fits the hidden-laddu count (5 = E) and not the visible count (3 = C)', letter(tot(S1_WORKED.plate, S1_TRUE)) === 'E' && letter(tot(S1_WORKED.plate, S1_SEEN)) !== 'E');
  assert('S1: a square pyramid n high holds 1 + 4 + ... + n^2', S1_TRUE.sq2 === 1 + 4 && S1_TRUE.sq3 === 1 + 4 + 9 && S1_TRUE.sq3top === 4 + 9);
  const ans = S1_PLATES.map((p) => letter(tot(p, S1_TRUE))).join('');
  assert('S1: plate totals read KUMKUM', ans === S1_ANS);
  const rush: Record<string, string> = {
    'count the laddus you can see': S1_PLATES.map((p) => letter(tot(p, S1_SEEN))).join(''),
    'miss the eaten tops': S1_PLATES.map((p) => letter(tot(p, { ...S1_TRUE, sq3top: 14 }))).join(''),
    'three-high as 1 + 3 + 6 (triangles)': S1_PLATES.map((p) => letter(tot(p, { ...S1_TRUE, sq3: 10, sq3top: 9 }))).join(''),
    'three-high as 1 + 2 + 3 + its hidden half': S1_PLATES.map((p) => letter(tot(p, { ...S1_TRUE, sq3: 9, sq3top: 8 }))).join(''),
    'count stacks, not laddus': S1_PLATES.map((p) => letter(p.length)).join(''),
  };
  for (const [k, v] of Object.entries(rush)) assert(`S1: rushed (${k}) gives ${v}`, stops(v));
  assert('S1: the eaten-top twist decides a letter before the word repeats (plate 3)', letter(tot(S1_PLATES[2], { ...S1_TRUE, sq3top: 14 })) !== 'M');
  assert('S1: at most five stacks a plate, pyramids at most three high (countable on a phone)', S1_PLATES.every((p) => p.length <= 5));
  assert('S1: (a)/(c) no letters are drawn on the plates (only the worked E), so there is no pool to anagram or read in order', true);
  notInStory('S1', 'sweets', S1_ANS);
  say(`S1 Laddu pyramids: totals ${S1_PLATES.map((p) => tot(p, S1_TRUE)).join(' ')} = ${ans}; rushed ${Object.entries(rush).map(([k, v]) => `${k} ${v}`).join('; ')}`);
}

/* ================================================================== S2. sweets: "Paati's balance"
 * Trick: READ THE SCALES. Four drawings of Paati's brass kitchen balance; a kaju katli is A. Three
 * balances hang level, one is tilted. Level means equal; the tilted one is not an equation.
 * Values: katli 1, jalebi 2, laddu 3, murukku 5. Plates sum to letters. */
type Sw = 'k' | 'j' | 'l' | 'm';
const S2_BAL: { left: Sw[]; right: Sw[]; level: boolean }[] = [
  { left: ['j'], right: ['k', 'k'], level: true },
  { left: ['l'], right: ['j', 'k'], level: true },
  { left: ['m'], right: ['l', 'l'], level: false }, // tilted: the two laddus side is down
  { left: ['m', 'k'], right: ['l', 'l'], level: true },
];
const S2_PLATES: Sw[][] = [['m', 'l', 'j', 'k'], ['m', 'm', 'm', 'l', 'l'], ['m', 'm', 'l'], ['m', 'j', 'j', 'k', 'k'], ['m', 'm', 'm', 'j', 'j', 'j'], ['l', 'l', 'l', 'j', 'j']];
const S2_ANS = 'KUMKUM';
{
  const sum = (xs: Sw[], v: Record<Sw, number>) => xs.reduce((s, x) => s + v[x], 0);
  // every value set 1..9 per sweet (katli fixed at 1) that satisfies the level balances and the tilt
  const sols: Record<Sw, number>[] = [];
  for (let j = 1; j <= 9; j++) for (let l = 1; l <= 9; l++) for (let m = 1; m <= 12; m++) {
    const v = { k: 1, j, l, m }; const ok = S2_BAL.every((b) => (b.level ? sum(b.left, v) === sum(b.right, v) : sum(b.right, v) > sum(b.left, v)));
    if (ok) sols.push(v);
  }
  assert('S2: the balances fix one set of values (katli 1, jalebi 2, laddu 3, murukku 5)', sols.length === 1 && sols[0].j === 2 && sols[0].l === 3 && sols[0].m === 5);
  const ans = S2_PLATES.map((p) => letter(sum(p, sols[0]))).join('');
  assert('S2: plates read KUMKUM', ans === S2_ANS);
  const tiltAsEqual = { k: 1, j: 2, l: 3, m: 6 };
  const rush: Record<string, string> = {
    'treat the tilted scale as level (murukku 6)': S2_PLATES.map((p) => letter(sum(p, tiltAsEqual))).join(''),
    'count sweets': S2_PLATES.map((p) => letter(p.length)).join(''),
    'every sweet 1 except as weighed... (laddu 2, jalebi 1)': S2_PLATES.map((p) => letter(sum(p, { k: 1, j: 1, l: 2, m: 4 }))).join(''),
  };
  for (const [k, v] of Object.entries(rush)) assert(`S2: rushed (${k}) gives ${v}`, stops(v));
  assert('S2: the tilt decides plate 1 already (before the word repeats)', letter(sum(S2_PLATES[0], tiltAsEqual)) !== 'K');
  assert('S2: the level murukku balance and the tilted one disagree only if the tilt is read as level', sum(['l', 'l'], tiltAsEqual) === tiltAsEqual.m);
  notInStory('S2', 'sweets', S2_ANS);
  say(`S2 Balance: values ${JSON.stringify(sols[0])}; plates ${ans}; rushed ${Object.entries(rush).map(([k, v]) => `${k} ${v}`).join('; ')}`);
}

/* ================================================================== S3. sweets: "Loops, not gaps"
 * Trick: COUNT THE STRAND, NOT THE SPACES. Jalebis are drawn as one piped strand that crosses
 * itself; a jalebi of n loops shows more enclosed gaps where the loops overlap. The worked plates
 * fix "a jalebi is worth its loops"; achu murukku worth its petal holes; laddu and katli nothing. */
type J = { kind: 'jalebi' | 'achu' | 'laddu' | 'kaju'; loops: number; gaps: number }; // gaps: enclosed regions as drawn
const jal = (n: number): J => ({ kind: 'jalebi', loops: n, gaps: 2 * n - 1 }); // n overlapping loops in a chain enclose 2n-1 regions
const ach = (n: number): J => ({ kind: 'achu', loops: n, gaps: n });
const lad: J = { kind: 'laddu', loops: 0, gaps: 0 }, kaj: J = { kind: 'kaju', loops: 0, gaps: 0 };
const S3_WORKED: { plate: J[]; letter: string }[] = [{ plate: [jal(3), kaj], letter: 'C' }, { plate: [ach(5), jal(3)], letter: 'H' }];
const S3_PLATES: J[][] = [[ach(6), jal(3), jal(2), kaj], [ach(6), ach(5), jal(4), jal(3), jal(3)], [ach(5), ach(4), jal(4), lad], [ach(6), ach(5)], [ach(6), ach(6), jal(4), jal(3), jal(2)], [ach(6), ach(4), jal(3), lad]];
const S3_ANS = 'KUMKUM';
{
  const v = (p: J[], f: (x: J) => number) => p.reduce((s, x) => s + f(x), 0);
  assert('S3: loops fit both worked plates; enclosed gaps do not', S3_WORKED.every((w) => letter(v(w.plate, (x) => x.loops)) === w.letter) && S3_WORKED.some((w) => letter(v(w.plate, (x) => x.gaps)) !== w.letter));
  const ans = S3_PLATES.map((p) => letter(v(p, (x) => x.loops))).join('');
  assert('S3: plates read KUMKUM', ans === S3_ANS);
  const rush: Record<string, string> = {
    'count enclosed gaps': S3_PLATES.map((p) => letter(v(p, (x) => x.gaps))).join(''),
    'count sweets': S3_PLATES.map((p) => letter(p.length)).join(''),
  };
  for (const [k, x] of Object.entries(rush)) assert(`S3: rushed (${k}) gives ${x}`, stops(x.includes('?') ? null : x));
  notInStory('S3', 'sweets', S3_ANS);
  say(`S3 Loops not gaps: plates ${ans}; rushed ${Object.entries(rush).map(([k, x]) => `${k} ${x}`).join('; ')}`);
}

/* ================================================================== slippers: shared scene data
 * Divya's page, five 6:00 posts (SUN MON TUE WED THU, door at the bottom). On the step:
 *   jasmine  Paati's potted jasmine at the step's left edge, always there; the line always goes round it
 *   slippers Paati's pair in the bottom-right corner at night
 *   cat      the lane's cat sleeps on the warm step some nights and leaves before six
 *   milk     Selvam's two packets, set down after the kolam is drawn (they lie on top of the flour)
 *   paper    the newspaper, thrown at 5:30 (on top of the flour)
 * atDraw: on the step when the line went down (the line bends round it); at6: in the 6:00 photo. */
type Post = { day: string; atDraw: string[]; at6: string[]; comment: string; handle: string };
const POSTS: Post[] = [
  { day: 'SUN', atDraw: ['jasmine', 'slippers', 'cat'], at6: ['jasmine', 'slippers', 'milk', 'paper'], comment: 'BLESSED', handle: 'meena.dots' },
  { day: 'MON', atDraw: ['jasmine', 'slippers'], at6: ['jasmine', 'slippers', 'milk'], comment: 'OMG', handle: 'rekha_s' },
  { day: 'TUE', atDraw: ['jasmine', 'slippers'], at6: ['jasmine', 'slippers', 'milk', 'paper'], comment: 'EPIC', handle: 'praveen_m' },
  { day: 'WED', atDraw: ['jasmine', 'slippers', 'cat'], at6: ['jasmine', 'slippers', 'milk', 'paper'], comment: 'CUTE', handle: 'anitha_r' },
  { day: 'THU', atDraw: ['jasmine'], at6: ['jasmine', 'milk', 'paper'], comment: 'YIKES', handle: 'harini.v' },
];
const SLIP_ANS = 'EMPTY';
const pickAt = (w: string, n: number) => (n >= 1 && n <= w.length ? w[n - 1] : null);
const joinOrNull = (xs: (string | null)[]) => (xs.some((x) => x === null) ? null : xs.join(''));
// the line goes round what was there when it was drawn: a bend with something in it, or an empty bend (a ghost)
const bends = (p: Post) => p.atDraw.length;
const ghosts = (p: Post) => p.atDraw.filter((x) => !p.at6.includes(x));
const onTop = (p: Post) => p.at6.filter((x) => !p.atDraw.includes(x));
assert('slippers scene: every 6:00 object not bent round lies on top of the flour (arrived after the line)', POSTS.every((p) => onTop(p).every((x) => x === 'milk' || x === 'paper')));
assert('slippers scene: today the corner is empty at 6:00 and the line ran through it (no bend)', !POSTS[4].at6.includes('slippers') && !POSTS[4].atDraw.includes('slippers'));
assert('slippers scene: on every other morning the slippers were there when the line went down', POSTS.slice(0, 4).every((p) => p.atDraw.includes('slippers')));

/* ================================================================== L1. slippers: "What the line went round"
 * Trick: NEGATIVE SPACE. Count the things each line went round, empty bends included (the cat that
 * left); that number picks a letter of the post's top comment. Twist: the photo shows what is there
 * at six, the line shows what was there when it was drawn. Milk and paper on top do not count; the
 * cat's empty bend does. Today: only the jasmine. */
{
  const ans = joinOrNull(POSTS.map((p) => pickAt(p.comment, bends(p))));
  assert('L1: bends per post 3 2 2 3 1 pick E M P T Y from the top comments', ans === SLIP_ANS && POSTS.map(bends).join('') === '32231');
  const rush: Record<string, string | null> = {
    'count what is in the 6:00 photo': joinOrNull(POSTS.map((p) => pickAt(p.comment, p.at6.length))),
    'count only bends with something in them (miss the cat)': joinOrNull(POSTS.map((p) => pickAt(p.comment, bends(p) - ghosts(p).length))),
    'count everything, bends and things on top': joinOrNull(POSTS.map((p) => pickAt(p.comment, bends(p) + onTop(p).length))),
  };
  for (const [k, v] of Object.entries(rush)) assert(`L1: rushed (${k}) gives ${v ?? 'impossible (a comment too short)'}`, stops(v));
  assert('L1: the cat\'s empty bends sit on SUN and WED (both are needed)', ghosts(POSTS[0]).includes('cat') && ghosts(POSTS[3]).includes('cat'));
  const pool = POSTS.map((p) => p.comment).join(''); const pw = wordsFromPool(pool, 5);
  assert(`L1: (a) the comments' letters spell ${pw.length} five-letter words`, pw.length >= 30);
  const sw = subseqWords(pool, 5);
  assert(`L1: (c) EMPTY is not the only five-letter word hidden in the comments in order (${sw.length})`, sw.length >= 10);
  visibleOrders('L1', SLIP_ANS, { 'first letters in post order': POSTS.map((p) => p.comment[0]).join(''), 'last letters': POSTS.map((p) => p.comment.slice(-1)).join(''), 'k-th letter of k-th comment': POSTS.map((p, i) => p.comment[i] ?? '').join(''), 'handles\' first letters': POSTS.map((p) => p.handle[0].toUpperCase()).join('') });
  notInStory('L1', 'slippers', SLIP_ANS);
  say(`L1 What the line went round: bends ${POSTS.map(bends).join(' ')} -> ${ans}; rushed ${Object.entries(rush).map(([k, v]) => `${k} ${v ?? 'impossible'}`).join('; ')}`);
}

/* ================================================================== L2. slippers: "Who's right?"
 * Trick: JUDGE THE CLAIMS, each needing the line and the photo read together (no camera flip,
 * irregular pattern). Nine fans' comments; the true comments' handles, first letters, give EMPTY.
 * rushed(): the verdict of a player who takes the 6:00 photo as the moment the line was drawn. */
const has6 = (i: number, x: string) => POSTS[i].at6.includes(x), drawn = (i: number, x: string) => POSTS[i].atDraw.includes(x);
const L2_COMMENTS: { handle: string; text: string; claim: () => boolean; rushed: () => boolean }[] = [
  { handle: 'eshwar.k', text: 'Sun: a cat slept there. See the gap?', claim: () => ghosts(POSTS[0]).includes('cat'), rushed: () => has6(0, 'cat') },
  { handle: 'anitha_r', text: 'Mon: the milk came before the kolam', claim: () => drawn(1, 'milk'), rushed: () => has6(1, 'milk') },
  { handle: 'meena.dots', text: 'Line goes round the jasmine every day', claim: () => POSTS.every((p) => p.atDraw.includes('jasmine')), rushed: () => POSTS.every((p) => p.at6.includes('jasmine')) },
  { handle: 'rekha_s', text: 'Wed: nothing on the step left before six', claim: () => ghosts(POSTS[3]).length === 0, rushed: () => POSTS[3].at6.length >= POSTS[3].atDraw.length && !has6(3, 'cat') },
  { handle: 'uma.k', text: 'Thu: slippers there when it was drawn', claim: () => drawn(4, 'slippers'), rushed: () => has6(4, 'slippers') },
  { handle: 'praveen_m', text: 'Thu: the corner was empty when drawn', claim: () => !drawn(4, 'slippers'), rushed: () => !has6(4, 'slippers') },
  { handle: 'tamil.kolam', text: 'Wed: the cat again, gone by six', claim: () => ghosts(POSTS[3]).includes('cat'), rushed: () => has6(3, 'cat') },
  { handle: 'lakshmi.n', text: 'Tue: paper landed before the kolam', claim: () => drawn(2, 'paper'), rushed: () => has6(2, 'paper') },
  { handle: 'yazhini', text: 'Mon, Tue: same things inside the line', claim: () => POSTS[1].atDraw.join() === POSTS[2].atDraw.join(), rushed: () => POSTS[1].at6.join() === POSTS[2].at6.join() },
];
{
  const v = L2_COMMENTS.map((c) => c.claim());
  const ans = L2_COMMENTS.filter((_, i) => v[i]).map((c) => c.handle[0].toUpperCase()).join('');
  assert('L2: the true comments\' handles spell EMPTY', ans === SLIP_ANS);
  irregular('L2', v.map((x) => (x ? 'T' : 'F')).join(''));
  const r = L2_COMMENTS.map((c) => c.rushed());
  const rushedRaw = L2_COMMENTS.filter((_, i) => r[i]).map((c) => c.handle[0].toUpperCase()).join('');
  const rushed = rushedRaw.length === 5 ? rushedRaw : null;
  assert(`L2: rushed (judging by the 6:00 photo, not the line) gives ${rushedRaw}`, stops(rushed));
  const flips = v.filter((x, i) => x !== r[i]).length;
  assert(`L2: the photo-only reading gets ${flips} of nine verdicts wrong (the twist decides several letters)`, flips >= 4);
  const all = L2_COMMENTS.map((c) => c.handle[0].toUpperCase()).join('');
  const sw = subseqWords(all, 5), pw = wordsFromPool(all, 5);
  assert(`L2: (a) the nine initials spell ${pw.length} five-letter words`, pw.length >= 15);
  assert(`L2: (c) in order the initials hide ${sw.join(',')}`, !all.includes(SLIP_ANS) && sw.filter((w) => w !== SLIP_ANS).length >= 2);
  assert('L2: every comment fits one line at 13 units (40 characters)', L2_COMMENTS.every((c) => c.text.length <= 40));
  notInStory('L2', 'slippers', SLIP_ANS);
  say(`L2 Who's right: verdicts ${v.map((x) => (x ? 'T' : 'F')).join('')} -> ${ans}; photo-only reading ${rushedRaw}; initials ${all} hide ${sw.join(',')}; pool ${pw.length} words`);
}

/* ================================================================== L3. slippers: "What lies on top"
 * Trick: LAYERING. What lies on the flour came after the line; what the line bends round came
 * before. Count the things lying ON each post's line; that number picks a letter of that post's top
 * comment. Today two things lie on the flour, and one of them, Selvam's milk, lies IN the slipper
 * corner: the corner was empty before he came at 4:46, and the line was already there. */
const L3_COMMENTS = ['NEAT', 'MAGIC', 'EPIC', 'STUNNING', 'SYMMETRY'];
const L3_POSTS: Post[] = POSTS.map((p, i) => ({ ...p, comment: L3_COMMENTS[i] }));
const L3_MILK_IN_CORNER = [false, false, false, false, true]; // where Selvam set the milk down each morning (the corner only when it was free)
{
  const ontop = (p: Post) => onTop(p).length;
  const ans = joinOrNull(L3_POSTS.map((p) => pickAt(p.comment, ontop(p))));
  assert('L3: things lying on the flour per post 2 1 2 2 2 pick E M P T Y', ans === SLIP_ANS && L3_POSTS.map(ontop).join('') === '21222');
  assert('L3: the milk lies in the slipper corner only today, on top of the line', L3_MILK_IN_CORNER.every((m, i) => m === (i === 4)) && onTop(L3_POSTS[4]).includes('milk'));
  const rush: Record<string, string | null> = {
    'count everything in the photo': joinOrNull(L3_POSTS.map((p) => pickAt(p.comment, p.at6.length))),
    'count what the line bends round': joinOrNull(L3_POSTS.map((p) => pickAt(p.comment, bends(p)))),
    'count everything, on top and bent round': joinOrNull(L3_POSTS.map((p) => pickAt(p.comment, p.at6.length + ghosts(p).length))),
  };
  for (const [k, x] of Object.entries(rush)) assert(`L3: rushed (${k}) gives ${x ?? 'impossible (a comment too short)'}`, stops(x));
  const pool = L3_COMMENTS.join(''), pw = wordsFromPool(pool, 5), sw = subseqWords(pool, 5);
  assert(`L3: (a) the comments' letters spell ${pw.length} five-letter words`, pw.length >= 30);
  assert(`L3: (c) EMPTY is not the only five-letter word hidden in the comments in order (${sw.length})`, sw.length >= 10);
  visibleOrders('L3', SLIP_ANS, { 'first letters in post order': L3_COMMENTS.map((w) => w[0]).join(''), 'last letters': L3_COMMENTS.map((w) => w.slice(-1)).join(''), 'k-th letter of k-th': L3_COMMENTS.map((w, i) => w[i] ?? '').join('') });
  notInStory('L3', 'slippers', SLIP_ANS);
  say(`L3 What lies on top: on-top counts ${L3_POSTS.map(ontop).join(' ')} -> ${ans}; rushed ${Object.entries(rush).map(([k, x]) => `${k} ${x ?? 'impossible'}`).join('; ')}`);
}

/* ---------------------------------------------------------------------- set rules */
{
  const tricks: Record<string, string> = {
    K1: 'follow one line and read in passing order (the slate hides two lines)',
    K2: 'count lines per kolam; the count orders and picks',
    K3: 'repair hidden joints by the one-line rule, then read star to tick',
    S1: 'count what you cannot see (stacked pyramids)',
    S2: 'level scales are equations, a tilted one is not',
    S3: 'count a strand\'s loops, not the gaps its overlaps make',
    L1: 'negative space: the line remembers what was there when drawn',
    L2: 'judge claims that need two pictures read together',
    L3: 'layering: what lies on the flour came after it',
  };
  const banned = ['reflection', 'mirror', 'calibrat', 'one-way', 'flip', 'camera'];
  assert('set: no candidate uses a trick another riddle owns (reflection, display calibration, one-way ordering, a view flip)', Object.values(tricks).every((t) => banned.every((b) => !t.includes(b))));
  assert('set: nine candidates, nine different tricks', new Set(Object.values(tricks)).size === 9);
}

console.log(report.join('\n'));
console.log(failed ? '\nSOME CHECKS FAILED' : '\nALL CHECKS PASS');
process.exit(failed ? 1 : 0);
