/**
 * TWO LOOPS v8: ten visual riddles, ten different tricks (docs/riddles-v8.md).
 * Run from the repo root: npx tsx tools/puzzle-checks/two-loops-v8.ts
 *
 * For each riddle the scene's clue values are data here. The script applies the riddle's
 * extraction, asserts the canonical answer, asserts that the readings a rushing player makes
 * fail (gibberish, a contradiction, or a different string), proves any small logic step has
 * exactly one outcome, and runs the SHORTCUT CHECKS the brief asks for:
 *   a) anagramming the visible letter pool does not single out the answer,
 *   b) the answer is not a word (or number) already in the story before the riddle, nor a cast name,
 *   c) reading every candidate letter in order does not give the answer,
 *   d) the answer is not the only word of its length hidden in the candidate letters (initials).
 * Dictionary: tools/puzzle-checks/words-common.txt (SCOWL sizes 10-35, see words-common.LICENSE.txt)
 * plus the few Indian-English words the riddles use (EXTRA_WORDS).
 */
import { readFileSync } from 'fs';

let failed = false;
const rows: { id: string; answer: string; trick: string; info: string }[] = [];
const assert = (name: string, cond: boolean) => { if (!cond) { failed = true; console.log(`FAIL  ${name}`); } };
const done = (id: string, answer: string, expected: string, trick: string, info: string) => {
  assert(`${id}: extraction gives ${expected}`, answer === expected);
  rows.push({ id, answer, trick, info });
};
const canon = (s: string) => s.toUpperCase().replace(/[^A-Z0-9]/g, '');

/* ---------------------------------------------------------------------- shortcut tools */
const EXTRA_WORDS = ['FRIDGE', 'KUMKUM', 'KOLAM', 'KOLAMS', 'LADDU', 'JALEBI', 'PAATI', 'AMMA', 'APPA', 'LODGE', 'LODGES'];
const WORDS = new Set([...readFileSync('tools/puzzle-checks/words-common.txt', 'utf8').split('\n').filter(Boolean), ...EXTRA_WORDS]);
const isWord = (w: string) => WORDS.has(w);
const counts = (s: string) => { const m = new Map<string, number>(); for (const ch of s) m.set(ch, (m.get(ch) ?? 0) + 1); return m; };
/** dictionary words of length n that can be spelled from the letters of `pool` (each letter used at most as often as it appears) */
const wordsFromPool = (pool: string, n: number) => {
  const pc = counts(pool);
  return [...WORDS].filter((w) => w.length === n && [...counts(w)].every(([ch, k]) => (pc.get(ch) ?? 0) >= k));
};
/** dictionary words of length n that appear as a subsequence of `seq` (letters in order, gaps allowed) */
const subseqWords = (seq: string, n: number) => [...WORDS].filter((w) => {
  if (w.length !== n) return false;
  let i = 0; for (const ch of seq) if (ch === w[i]) i++;
  return i === n;
});
const CAST = ['RUKMINI', 'PAATI', 'JAYA', 'RAVI', 'DIVYA', 'MURUGAN', 'SELVAM', 'GOMATHI', 'SUNDARAM', 'NILA', 'KANNU'];
// The story text a player has read before each riddle: every ink knot up to the one that sets the riddle.
const INK = readFileSync('cases/two-loops/story.ink', 'utf8');
const knotText = (name: string) => { const m = INK.split(/^=== /m).find((k) => k.startsWith(`${name} ===`)); return m ?? ''; };
const KNOT_BEFORE: Record<string, string> = {
  kolam: 'intro', sweets: 'after_kolam', slippers: 'after_sweets', notes: 'after_slippers', practice: 'after_notes',
  cake: 'after_practice', wardcall: 'after_cake', tracker: 'after_wardcall', timelapse: 'after_tracker', whose_hand: 'after_timelapse',
};
const KNOT_ORDER = ['intro', 'after_kolam', 'after_sweets', 'after_slippers', 'after_notes', 'after_practice', 'after_cake', 'after_wardcall', 'after_tracker', 'after_timelapse'];
// The evidence tiles the player already holds are text they have read too (value and detail).
const PIECES: { from: string; id: string; text: string }[] = [
  { from: 'kolam', id: 'two_loops', text: 'TWO LOOPS. Two closed rings, linked corner to corner. Paati\'s line is always one.' },
  { from: 'sweets', id: 'kumkum', text: 'KEY GONE. The tin key\'s brass hook in the kumkum box is bare. Whoever opened the tin knew where the key lived.' },
  { from: 'slippers', id: 'gone_before_dawn', text: 'GONE BEFORE DAWN. Her slippers sit at the step\'s corner every night, the left one pinned where the strap broke. Today the line runs through their spot.' },
  { from: 'notes', id: 'paatis_notes', text: 'PAY THE ARTIST. Her page also says RAVI NO CAR, DIVYA NOT CA, NILAS FEES.' },
  { from: 'practice', id: 'not_selvam', text: 'NOT SELVAM\'S HAND. Every kolam he has put on her step since April is one line.' },
  { from: 'cake', id: 'line_pulled', text: 'LINE PULLED 9:33. The landline plug lies on the floor beside its socket.' },
  { from: 'wardcall', id: 'ward7', text: 'WARD 7. Cauvery District Hospital, Thanjavur. Admitted 12:50 am. One slipper. Asleep till noon.' },
  { from: 'wardcall', id: 'attender_stub', text: 'ATTENDER STUB. Ward 7, 12:55 am, granddaughter, a scrawl, no phone.' },
  { from: 'tracker', id: 'swamimalai', text: 'MURUGAN AT SWAMIMALAI. His auto never entered the lane or the Thanjavur road. 34 km all night.' },
  { from: 'timelapse', id: 'divya_home', text: 'DIVYA HOME. At her desk 11:30 pm to 1:30 am.' },
];
const RIDDLE_ORDER = ['kolam', 'sweets', 'slippers', 'notes', 'practice', 'cake', 'wardcall', 'tracker', 'timelapse', 'whose_hand'];
const storyBefore = (id: string) => {
  const upto = KNOT_ORDER.indexOf(KNOT_BEFORE[id]);
  const held = PIECES.filter((p) => RIDDLE_ORDER.indexOf(p.from) < RIDDLE_ORDER.indexOf(id)).map((p) => p.text);
  // strip tags (#img:..., #speaker:...) so ids in tags are not counted as story text the player reads
  return [...KNOT_ORDER.slice(0, upto + 1).map(knotText), ...held].join('\n').replace(/#[a-z]+(:[^#\n]*)?/g, ' ').toUpperCase();
};
assert('shortcut tools: the ink has all ten knots', KNOT_ORDER.every((k) => knotText(k).length > 0) && knotText('finale').length > 0);
/** (b): the answer is not already in the story the player has read, and is not a cast name */
const notInStory = (id: string, answer: string, words: string[]) => {
  const text = storyBefore(id), tokens = new Set(text.split(/[^A-Z0-9]+/));
  const hit = words.filter((w) => tokens.has(w) || (/^\d+$/.test(w) && text.replace(/[^0-9 ]/g, '').split(' ').includes(w)));
  assert(`${id}: shortcut (b): ${words.join(' ')} not in the story before the riddle (${hit.join(',') || 'ok'})`, hit.length === 0);
  assert(`${id}: shortcut (b): the answer is not a cast name`, !CAST.includes(answer));
};
const shortcut: Record<string, string> = {};

/* ======================================================================
 * Shared: two kolam models.
 * (1) Tile model (the doorstep and the dashboard sticker): each slab's strand ends; NESW = crossing.
 * (2) Sikku model (the slate, Selvam's plans): R x C dots; each joint between neighbouring dots is
 *     X (the two strands cross), | (they bounce back round their own dots) or = (they pass to the
 *     neighbour but turn, staying on their side). The outer joints always bounce. With no bounces
 *     an R x C grid gives gcd(R, C) lines, as real sikku kolams do.
 * ==================================================================== */
type RC = [number, number];
const DOOR = [ // today's doorstep kolam, tile by tile, unchanged since v5
  ['ES', 'EW', 'SW', ''],
  ['NS', 'ES', 'NESW', 'SW'],
  ['NE', 'NESW', 'NW', 'NS'],
  ['', 'NE', 'EW', 'NW'],
];
const doorLoops = (g: string[][]) => {
  const dirs: Record<string, RC> = { N: [-1, 0], E: [0, 1], S: [1, 0], W: [0, -1] };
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
type Sikku = { R: number; C: number; H: string; V: string }; // H: rows of joints (C-1 each) joined by '/', V: rows (C each)
const parse = (k: Sikku) => ({ R: k.R, C: k.C, H: k.H.split('/').map((r) => [...r]), V: k.V.split('/').map((r) => [...r]) });
function sikkuLines(k0: Sikku): number {
  const k = parse(k0), { R, C, H, V } = k;
  const id = (r: number, c: number, q: number) => (r * C + c) * 4 + q; // arcs round each dot: 0 NE, 1 SE, 2 SW, 3 NW
  const adj: number[][] = Array.from({ length: R * C * 4 }, () => []);
  const link = (a: number, b: number) => { adj[a].push(b); adj[b].push(a); };
  for (let r = 0; r < R; r++) for (let c = 0; c < C; c++) {
    if (c + 1 < C) {
      const t = H[r][c];
      if (t === 'X') { link(id(r, c, 0), id(r, c + 1, 2)); link(id(r, c, 1), id(r, c + 1, 3)); }
      else if (t === '|') { link(id(r, c, 0), id(r, c, 1)); link(id(r, c + 1, 3), id(r, c + 1, 2)); }
      else { link(id(r, c, 0), id(r, c + 1, 3)); link(id(r, c, 1), id(r, c + 1, 2)); }
    } else link(id(r, c, 0), id(r, c, 1));
    if (c === 0) link(id(r, c, 3), id(r, c, 2));
    if (r + 1 < R) {
      const t = V[r][c];
      if (t === 'X') { link(id(r, c, 1), id(r + 1, c, 3)); link(id(r, c, 2), id(r + 1, c, 0)); }
      else if (t === '|') { link(id(r, c, 1), id(r, c, 2)); link(id(r + 1, c, 0), id(r + 1, c, 3)); }
      else { link(id(r, c, 1), id(r + 1, c, 0)); link(id(r, c, 2), id(r + 1, c, 3)); }
    } else link(id(r, c, 1), id(r, c, 2));
    if (r === 0) link(id(r, c, 0), id(r, c, 3));
  }
  const seen = new Uint8Array(adj.length); let comps = 0;
  for (let s = 0; s < adj.length; s++) { if (seen[s]) continue; comps++; const st = [s]; seen[s] = 1; while (st.length) { const x = st.pop()!; for (const y of adj[x]) if (!seen[y]) { seen[y] = 1; st.push(y); } } }
  return comps;
}
const rot180 = (k: Sikku): Sikku => ({ R: k.R, C: k.C, H: k.H.split('/').map((r) => [...r].reverse().join('')).reverse().join('/'), V: k.V.split('/').map((r) => [...r].reverse().join('')).reverse().join('/') });
const same = (a: Sikku, b: Sikku) => a.R === b.R && a.C === b.C && a.H === b.H && a.V === b.V;
const gcd = (a: number, b: number): number => (b ? gcd(b, a % b) : a);
assert('sikku model: with every joint a crossing, an R x C kolam has gcd(R, C) lines', [[2, 2], [2, 3], [3, 3], [3, 4], [4, 4], [2, 4], [3, 5]].every(([R, C]) =>
  sikkuLines({ R, C, H: Array(R).fill('X'.repeat(C - 1)).join('/'), V: Array(R - 1).fill('X'.repeat(C)).join('/') }) === gcd(R, C)));

/* ======================================================================
 * 1. kolam: "The doorstep". Trick: TRACE AND COUNT. Paati's slate: nine small sikku kolams in
 * chalk, a letter under each, "Kannu - only mine, fewest dots first." Hers are one line (her rule).
 * Twist: two kolams look alike and differ at one joint; only one of them is one line.
 * ==================================================================== */
const SLATE: { letter: string; k: Sikku; slot: string }[] = [ // slot: row,col on the slate (1-based)
  { slot: '1,1', letter: 'E', k: { R: 4, C: 4, H: 'XXX/XX|/XXX/XX|', V: 'XXX=/XXXX/XX|X' } },
  { slot: '1,2', letter: 'S', k: { R: 3, C: 3, H: 'XX/X=/XX', V: 'X|X/XXX' } },
  { slot: '1,3', letter: 'G', k: { R: 3, C: 4, H: 'XXX/=X=/XXX', V: 'X|X=/=X|X' } },
  { slot: '2,1', letter: 'I', k: { R: 3, C: 3, H: '=X/==/X=', V: 'X|X/X|X' } },
  { slot: '2,2', letter: 'A', k: { R: 2, C: 4, H: 'X=X/XXX', V: 'XXXX' } },
  { slot: '2,3', letter: 'F', k: { R: 2, C: 2, H: 'X/X', V: '|X' } },
  { slot: '3,1', letter: 'D', k: { R: 2, C: 5, H: 'X|XX/XXXX', V: 'X=XXX' } },
  { slot: '3,2', letter: 'T', k: { R: 3, C: 4, H: 'XXX/=|=/XXX', V: 'X|X=/=X|X' } }, // G's twin: the middle joint of row 2 bounces
  { slot: '3,3', letter: 'R', k: { R: 2, C: 3, H: 'XX/XX', V: 'X|=' } },
];
const KOLAM_ANSWER = 'FRIDGE';
{
  // a) today's doorstep kolam is two loops (straight on through crossings)
  const door = doorLoops(DOOR);
  assert('kolam: today\'s doorstep kolam is two loops of eight slabs', door.length === 2 && door.every((n) => n === 8));
  // b) count every slate kolam
  const lines = SLATE.map((s) => sikkuLines(s.k));
  const dots = SLATE.map((s) => s.k.R * s.k.C);
  const hers = SLATE.map((s, i) => ({ ...s, dots: dots[i] })).filter((_, i) => lines[i] === 1);
  assert('kolam: six of the nine are one line', hers.length === 6);
  assert('kolam: Paati\'s six all have different dot counts (so "fewest dots first" is one order)', new Set(hers.map((h) => h.dots)).size === 6);
  const answer = hers.sort((a, b) => a.dots - b.dots).map((h) => h.letter).join('');
  // c) the twin: G and T differ at exactly one joint; G is one line, T is two
  const G = SLATE.find((s) => s.letter === 'G')!.k, T = SLATE.find((s) => s.letter === 'T')!.k;
  const diff = [...(G.H + G.V)].filter((ch, i) => ch !== (T.H + T.V)[i]).length;
  assert('kolam: the twins differ at one joint only', diff === 1 && G.R === T.R && G.C === T.C);
  assert('kolam: of the twins, G is one line and T is two', sikkuLines(G) === 1 && sikkuLines(T) === 2);
  // rushers: take T instead of G, or both; or count a decoy with the same dots as one of hers
  const order = (sel: typeof SLATE) => sel.map((s) => ({ ...s, dots: s.k.R * s.k.C })).sort((a, b) => a.dots - b.dots).map((s) => s.letter).join('');
  const withT = order(SLATE.filter((s, i) => (lines[i] === 1 && s.letter !== 'G') || s.letter === 'T'));
  const both = order(SLATE.filter((s, i) => lines[i] === 1 || s.letter === 'T'));
  assert('kolam: twist: picking the wrong twin gives a non-word, taking both overflows the six boxes', !isWord(withT) && both.length === 7);
  assert('kolam: every decoy has at least two lines', SLATE.every((s, i) => lines[i] === 1 || lines[i] >= 2));
  // shortcuts
  const pool = SLATE.map((s) => s.letter).join('');
  const poolWords = wordsFromPool(pool, 6);
  const rowsRead = ['1', '2', '3'].map((r) => SLATE.filter((s) => s.slot.startsWith(r)).map((s) => s.letter).join('')).join('');
  const colsRead = ['1', '2', '3'].map((c) => SLATE.filter((s) => s.slot.endsWith(c)).map((s) => s.letter).join('')).join('');
  assert(`kolam: shortcut (a): the nine letters spell many six-letter words (${poolWords.length})`, poolWords.length >= 8 && poolWords.includes(KOLAM_ANSWER));
  assert('kolam: shortcut (c): reading the slate by rows or columns does not give the answer', !rowsRead.includes(KOLAM_ANSWER) && !colsRead.includes(KOLAM_ANSWER));
  assert('kolam: shortcut (d): the answer is not hidden in slate order (it is not a subsequence of the rows or columns)', !subseqWords(rowsRead, 6).includes(KOLAM_ANSWER) && !subseqWords(colsRead, 6).includes(KOLAM_ANSWER));
  notInStory('kolam', KOLAM_ANSWER, ['FRIDGE']);
  shortcut.kolam = `pool ${pool} makes ${poolWords.length} six-letter words (${poolWords.slice(0, 6).join(', ')}...); rows read ${rowsRead}, columns ${colsRead}; FRIDGE not in the story before`;
  done('kolam', answer, KOLAM_ANSWER, 'trace and count (one line or loops), order by dots',
    `doorstep loops ${door.join('+')}; lines per kolam ${SLATE.map((s, i) => `${s.letter}:${lines[i]}`).join(' ')}; wrong twin -> ${withT}; both twins -> ${both}`);
}

/* ======================================================================
 * 2. sweets: "Paati's fridge card". Trick: VALUES FROM SHAPES, SUMMED TO LETTERS. Two worked
 * plates (= B, = H) teach that a sweet is worth its holes (jalebi loops, achu-murukku petal holes;
 * laddu and kaju katli none) and that a total is a letter (A = 1). Six plates spell the answer.
 * Twist: one achu murukku has a snapped petal: that hole is open, so it counts one less.
 * ==================================================================== */
type Sweet = { kind: 'jalebi' | 'achu' | 'laddu' | 'kaju'; holes: number; drawn?: number }; // drawn: petals drawn (a broken one shows one open)
const j = (n: number): Sweet => ({ kind: 'jalebi', holes: n });
const a = (n: number, drawn = n): Sweet => ({ kind: 'achu', holes: n, drawn });
const L: Sweet = { kind: 'laddu', holes: 0 }, K: Sweet = { kind: 'kaju', holes: 0 };
const SWEET_EXAMPLES: { plate: Sweet[]; letter: string }[] = [
  { plate: [j(2), L, K], letter: 'B' },
  { plate: [a(5), j(3)], letter: 'H' },
];
const SWEET_PLATES: Sweet[][] = [
  [a(6), j(3), j(2), K],
  [a(6), a(5), j(4), j(3), j(3)],
  [a(5), a(4), j(4), L],
  [a(4, 5), j(4), j(3)], // the snapped petal: five petals drawn, one broken open
  [a(6), a(6), j(4), j(3), j(2)],
  [j(4), j(4), j(3), j(2), K],
];
const SWEETS_ANSWER = 'KUMKUM';
{
  const letter = (n: number) => (n >= 1 && n <= 26 ? String.fromCharCode(64 + n) : '?');
  const holes = (p: Sweet[]) => p.reduce((s, x) => s + x.holes, 0);
  assert('sweets: the hole rule fits both worked plates', SWEET_EXAMPLES.every((e) => letter(holes(e.plate)) === e.letter));
  assert('sweets: counting sweets instead does not fit the first worked plate', SWEET_EXAMPLES.some((e) => letter(e.plate.length) !== e.letter));
  const answer = SWEET_PLATES.map((p) => letter(holes(p))).join('');
  // twist: count the snapped achu by its petals
  const rushed = SWEET_PLATES.map((p) => letter(p.reduce((s, x) => s + (x.drawn ?? x.holes), 0))).join('');
  assert('sweets: twist: counting the snapped petal gives a non-word', rushed !== SWEETS_ANSWER && !isWord(rushed));
  // a fixed value per kind of sweet (any values that fit the worked plates) never gives a word
  const typeReadings: string[] = [];
  for (let jv = 0; jv <= 2; jv++) for (let lv = 0; lv <= 2 - jv; lv++) {
    const kv = 2 - jv - lv, av = 8 - jv;
    const val = (x: Sweet) => (x.kind === 'jalebi' ? jv : x.kind === 'achu' ? av : x.kind === 'laddu' ? lv : kv);
    typeReadings.push(SWEET_PLATES.map((p) => letter(p.reduce((s, x) => s + val(x), 0))).join(''));
  }
  assert('sweets: a value per kind of sweet that fits the worked plates never reads a word', typeReadings.every((w) => !isWord(w)));
  assert('sweets: plates hold at most five sweets, holes at most six per sweet (countable by eye)', SWEET_PLATES.every((p) => p.length <= 5 && p.every((x) => (x.drawn ?? x.holes) <= 6)));
  // shortcuts: no letters are drawn on the plates; the only letters on the card are the worked B and H
  notInStory('sweets', SWEETS_ANSWER, ['KUMKUM']);
  shortcut.sweets = `no letters on the plates (only the worked B and H); a value per kind of sweet reads ${typeReadings.join('/')}; KUMKUM not in the story before`;
  done('sweets', answer, SWEETS_ANSWER, 'values from shapes summed to letters (infer the rule)',
    `plate totals ${SWEET_PLATES.map(holes).join(' ')}; snapped petal counted -> ${rushed}`);
}

/* ======================================================================
 * 3. slippers: "Tuesday, 6:00". Trick: JUDGE THE CLAIMS against three clear photos (Mon, Tue,
 * today). Monday shows the line bending round Paati's slippers; today's runs straight through
 * their corner. Twist: the photos are shot from the upstairs window, so the slippers' toes point
 * at the camera: the pinned slipper on the photo's right is her LEFT. True comments' first letters.
 * ==================================================================== */
const PHOTO = {
  mon: { slippers: true, lineBendsRound: true, kolam: 'one line', pinnedOnPhotoSide: 'right', toes: 'towards camera' },
  tue: { slippers: true, lineBendsRound: true, kolam: 'one line', pinnedOnPhotoSide: 'right', toes: 'towards camera' },
  today: { slippers: false, lineThroughCorner: true, kolam: 'two loops' },
};
const footOf = (side: string, toes: string) => (toes === 'towards camera' ? (side === 'right' ? 'left' : 'right') : side);
// "a line goes round whatever sits on the step": straight through the corner means the corner was clear when it was drawn
const cornerClearWhenDrawn = PHOTO.today.lineThroughCorner;
const COMMENTS: { handle: string; text: string; claim: () => boolean }[] = [
  { handle: 'eshwar.k', text: 'Mon: her line bends round the slippers', claim: () => PHOTO.mon.lineBendsRound },
  { handle: 'anitha_r', text: 'Mon: the safety pin\'s on her right one', claim: () => footOf(PHOTO.mon.pinnedOnPhotoSide, PHOTO.mon.toes) === 'right' },
  { handle: 'meena.dots', text: 'Today: two loops. Not her one line', claim: () => PHOTO.today.kolam === 'two loops' },
  { handle: 'sundar.v', text: 'Today: her slippers are out as usual', claim: () => PHOTO.today.slippers },
  { handle: 'praveen_m', text: 'Today the line runs through their spot', claim: () => PHOTO.today.lineThroughCorner },
  { handle: 'rekha_s', text: 'Mon and today: same kolam, new angle', claim: () => PHOTO.mon.kolam === PHOTO.today.kolam },
  { handle: 'tamil.kolam', text: 'Tue: round them again. Pin on her left', claim: () => PHOTO.tue.lineBendsRound && footOf(PHOTO.tue.pinnedOnPhotoSide, PHOTO.tue.toes) === 'left' },
  { handle: 'harini.v', text: 'Today\'s went down before she left', claim: () => !cornerClearWhenDrawn },
  { handle: 'yazhini', text: 'Corner was clear when today\'s went down', claim: () => cornerClearWhenDrawn },
];
const SLIP_ANSWER = 'EMPTY';
{
  const v = COMMENTS.map((c) => c.claim());
  const init = (pred: (i: number) => boolean) => COMMENTS.filter((_, i) => pred(i)).map((c) => c.handle[0].toUpperCase()).join('');
  const answer = init((i) => v[i]);
  // twist: rushers take the photo's right as her right (comments 2 and 7 flip)
  const persp = init((i) => (i === 1 || i === 6 ? !v[i] : v[i]));
  // and rushers who believe the lane (she left at dawn, after drawing) flip comments 8 and 9
  const lane = init((i) => (i === 7 || i === 8 ? !v[i] : v[i]));
  assert('slippers: twist: reading the photo\'s right as her right gives a non-word', !isWord(persp) && persp !== SLIP_ANSWER);
  assert('slippers: believing the lane\'s "left at dawn" gives a non-word', !isWord(lane) && lane !== SLIP_ANSWER);
  assert('slippers: every comment fits one line at 13 units (40 characters)', COMMENTS.every((c) => c.text.length <= 40));
  assert('slippers: the pinned slipper is her left (the piece tile and the nurse\'s "the right" depend on it)', footOf(PHOTO.mon.pinnedOnPhotoSide, PHOTO.mon.toes) === 'left');
  // shortcuts
  const all = init(() => true);
  const poolWords = wordsFromPool(all, 5), subs = subseqWords(all, 5);
  assert(`slippers: shortcut (a): the nine initials spell many five-letter words (${poolWords.length})`, poolWords.length >= 8);
  assert('slippers: shortcut (c): all initials in order are not the answer', !all.includes(SLIP_ANSWER));
  assert(`slippers: shortcut (d): the answer is not the only five-letter word hidden in the initials in order (${subs.join(',')})`, subs.length >= 2);
  notInStory('slippers', SLIP_ANSWER, ['EMPTY']);
  shortcut.slippers = `initials ${all} make ${poolWords.length} five-letter words; in order they hide ${subs.join(', ')}; EMPTY not in the story before`;
  done('slippers', answer, SLIP_ANSWER, 'judge the claims against the photos (perspective)',
    `verdicts ${v.map((x) => (x ? 'T' : 'F')).join('')}; photo-right-is-her-right -> ${persp}; lane's dawn story -> ${lane}`);
}

/* ======================================================================
 * 4. notes: "Who did Paati owe?". Trick: PHONE KEYPAD. Her back page is rows of digit groups
 * (each group a key pressed n times); the old beige landline beside the chit book is the key.
 * Twist: this keypad is the old layout: 7 = PRS, 9 = WXY, no Q or Z. A phone today has PQRS.
 * ==================================================================== */
const OLD_KEYS: Record<string, string> = { 2: 'ABC', 3: 'DEF', 4: 'GHI', 5: 'JKL', 6: 'MNO', 7: 'PRS', 8: 'TUV', 9: 'WXY' };
const NEW_KEYS: Record<string, string> = { 2: 'ABC', 3: 'DEF', 4: 'GHI', 5: 'JKL', 6: 'MNO', 7: 'PQRS', 8: 'TUV', 9: 'WXYZ' };
const NOTES_PLAIN = ['PAY THE ARTIST', 'RAVI NO CAR', 'DIVYA NOT CA', 'NILAS FEES'];
const NOTES_ANSWER = 'ARTIST';
{
  const enc = (ch: string) => { const [d, s] = Object.entries(OLD_KEYS).find(([, v]) => v.includes(ch))!; return d.repeat(s.indexOf(ch) + 1); };
  assert('notes: every letter of the notes is on the old keypad (no Q, no Z)', NOTES_PLAIN.join('').replace(/ /g, '').split('').every((ch) => Object.values(OLD_KEYS).join('').includes(ch)));
  const page = NOTES_PLAIN.map((n) => n.split(' ').map((w) => [...w].map(enc)));
  const dec = (keys: Record<string, string>) => page.map((n) => n.map((w) => w.map((g) => keys[g[0]][g.length - 1] ?? '?').join('')).join(' '));
  const read = dec(OLD_KEYS), modern = dec(NEW_KEYS);
  assert('notes: the page decodes to the four notes with the keypad in the picture', JSON.stringify(read) === JSON.stringify(NOTES_PLAIN));
  const answer = read[0].split(' ')[2];
  assert('notes: twist: a phone-today keypad turns the PAY line into gibberish', modern[0] !== NOTES_PLAIN[0] && !isWord(modern[0].split(' ')[2]));
  assert('notes: the page uses only keys 2-9, a key at most three times in a group (the tell that these are key presses)', page.flat(2).every((g) => /^([2-9])\1{0,2}$/.test(g)));
  // shortcuts: the page shows digits only; the keypad shows 24 letters
  const poolWords = wordsFromPool(Object.values(OLD_KEYS).join(''), 6);
  assert('notes: shortcut (a): the visible letters (the keypad) spell hundreds of six-letter words', poolWords.length > 300);
  notInStory('notes', NOTES_ANSWER, ['ARTIST']);
  assert('notes: shortcut (b): the answer is not a name, so the six boxes do not point at the cast', !CAST.includes(NOTES_ANSWER));
  shortcut.notes = `the page is digits only; the keypad's 24 letters make ${poolWords.length} six-letter words; ARTIST not in the story before and not a name`;
  done('notes', answer, NOTES_ANSWER, 'keypad presses decoded with the phone in the picture (old layout)',
    `page ${page[0].map((w) => w.join('-')).join(' / ')}; decoded ${read.join(' / ')}; with a phone-today keypad: ${modern.join(' / ')}`);
}

/* ======================================================================
 * 5. practice: "Selvam's pages". Trick: MATCH DRAWINGS TO PHOTOS. Selvam's loose plans (no dates,
 * a pencil letter on each, "DOOR" along the top) against Divya's page grid (dated 6:00 photos,
 * taken from the upstairs window, so the door is at the bottom). Match, put the letters in date
 * order. Twist: the photos are upside down against the plans; two plans are each other's half turn.
 * ==================================================================== */
const PLANS: { letter: string; k: Sikku }[] = [ // as they lie on the shed floor, left to right, top to bottom
  { letter: 'T', k: { R: 3, C: 4, H: 'X|X/|X|/X|X', V: 'XXX|/|XXX' } },
  { letter: 'R', k: { R: 3, C: 4, H: 'XXX/X|X/XXX', V: 'XXXX/XXX|' } },
  { letter: 'O', k: { R: 3, C: 4, H: 'XXX/XXX/=XX', V: 'XXXX/X=|X' } },
  { letter: 'G', k: { R: 3, C: 4, H: '=|X/XXX/X|=', V: '=XXX/XXX=' } },
  { letter: 'E', k: { R: 3, C: 4, H: 'XXX/|XX/XXX', V: '|XXX/X==X' } }, // Thursday's plan
  { letter: 'H', k: { R: 3, C: 4, H: 'XX=/XXX/XXX', V: 'X|=X/XXXX' } },
  { letter: 'S', k: { R: 3, C: 4, H: 'XX|/X=X/|XX', V: 'X==X/X==X' } },
];
// Divya's page: what the 6:00 photo of each day shows (from the window: a half turn of what Selvam drew)
const POSTS: { day: string; k: Sikku | 'doorstep' }[] = [
  { day: 'SAT', k: rot180(PLANS[3].k) }, { day: 'SUN', k: rot180(PLANS[5].k) }, { day: 'MON', k: rot180(PLANS[2].k) },
  { day: 'TUE', k: rot180(PLANS[6].k) }, { day: 'WED', k: rot180(PLANS[0].k) }, { day: 'THU', k: 'doorstep' },
];
const PRACTICE_ANSWER = 'GHOST';
{
  assert('practice: every one of Selvam\'s plans is one line (his rule is hers)', PLANS.every((p) => sikkuLines(p.k) === 1));
  const match = (turn: boolean) => POSTS.map((p) => (p.k === 'doorstep' ? [] : PLANS.filter((pl) => same(turn ? rot180(p.k as Sikku) : (p.k as Sikku), pl.k)).map((pl) => pl.letter)));
  const right = match(true), rushed = match(false);
  assert('practice: turned the right way, each dated photo matches exactly one plan', right.slice(0, 5).every((m) => m.length === 1));
  assert('practice: today\'s photo (the two loops) matches no plan', right[5].length === 0 && rushed[5].length === 0);
  const thu = PLANS.find((p) => p.letter === 'E')!;
  assert('practice: Thursday\'s plan is one line and was never posted', sikkuLines(thu.k) === 1 && !right.flat().includes('E'));
  const answer = right.slice(0, 5).map((m) => m[0]).join('');
  const rushRead = rushed.slice(0, 5).map((m) => (m.length === 1 ? m[0] : '?')).join('');
  assert('practice: twist: matching without turning the photos reads a non-word', rushRead !== PRACTICE_ANSWER && !isWord(rushRead));
  assert('practice: the two traps are a half-turn pair, the rest look the same either way', same(rot180(PLANS[2].k), PLANS[5].k) && [0, 3, 6].every((i) => same(rot180(PLANS[i].k), PLANS[i].k)));
  // shortcuts
  const pool = PLANS.map((p) => p.letter).join('');
  const poolWords = wordsFromPool(pool, 5), subs = subseqWords(pool, 5);
  assert(`practice: shortcut (a): the seven letters spell many five-letter words (${poolWords.length})`, poolWords.length >= 8);
  assert('practice: shortcut (c)/(d): the answer is not in the plans\' order on the floor', !subs.includes(PRACTICE_ANSWER));
  notInStory('practice', PRACTICE_ANSWER, ['GHOST']);
  shortcut.practice = `plan letters ${pool} make ${poolWords.length} five-letter words (${poolWords.slice(0, 6).join(', ')}...); floor order hides ${subs.join(', ') || 'none'}; GHOST not in the story before`;
  done('practice', answer, PRACTICE_ANSWER, 'match drawings to photos (half turn), read in date order',
    `matched ${POSTS.slice(0, 5).map((p, i) => `${p.day}:${right[i][0]}`).join(' ')}; unturned -> ${rushRead}`);
}

/* ======================================================================
 * 6. cake: "Surprise tomorrow". Trick: REFLECTION. Ravi sent two photos at 9:38. In each the
 * black TV reflects the wall behind him: the switchboard and the clock, mirrored. In the first
 * the plug is in, in the second it lies on the floor. When was the line already dead?
 * ==================================================================== */
const CAKE = {
  photos: [
    { what: 'the cake on the table', clock: { hourDeg: 79.5, minuteDeg: 234 }, plug: 'in' },
    { what: 'the box, lid shut', clock: { hourDeg: 73.5, minuteDeg: 162 }, plug: 'on the floor' },
  ],
  messageSent: '9:38', boxSticker: '9:12',
};
const CAKE_ANSWER = '933';
{
  const readClock = (h: number, m: number) => {
    const mins = Math.round(m / 6) % 60, hour = Math.floor((h - mins * 0.5) / 30 + 1e-9);
    return { t: `${hour === 0 ? 12 : hour}${String(mins).padStart(2, '0')}`, ok: Math.abs(hour * 30 + mins * 0.5 - h) < 0.01 };
  };
  const asDrawn = CAKE.photos.map((p) => readClock(p.clock.hourDeg, p.clock.minuteDeg));
  const flipped = CAKE.photos.map((p) => readClock(360 - p.clock.hourDeg, 360 - p.clock.minuteDeg));
  assert('cake: both reflected clocks read as believable times as drawn (the trap: 2:39 and 2:27)', asDrawn.every((x) => x.ok) && asDrawn.map((x) => x.t).join() === '239,227');
  assert('cake: flipped back, both give consistent times', flipped.every((x) => x.ok));
  const dead = CAKE.photos.map((p, i) => ({ t: flipped[i].t, out: p.plug !== 'in' }));
  assert('cake: the plug step is needed: one photo has the plug in, one has it out', dead.filter((d) => d.out).length === 1);
  const answer = dead.find((d) => d.out)!.t;
  assert('cake: the photos fall between the box sticker and the message, in order', Number(canon(CAKE.boxSticker)) < Number(flipped[0].t) && Number(flipped[0].t) < Number(flipped[1].t) && Number(flipped[1].t) < Number(canon(CAKE.messageSent)));
  const traps = [...asDrawn.map((x) => x.t), flipped[0].t, canon(CAKE.messageSent), canon(CAKE.boxSticker)];
  assert('cake: every tempting time (as drawn, the plug-in photo, the message, the sticker) differs from the answer', traps.every((x) => x !== answer));
  // shortcuts: the answer is not drawn anywhere; it is not in the story before
  notInStory('cake', CAKE_ANSWER, ['933']);
  assert('cake: shortcut (b): 9:33 is not written in the story before', !storyBefore('cake').includes('9:33'));
  shortcut.cake = `times drawn in the scene: ${['2:39 (TV)', '2:27 (TV)', '9:38', '9:12'].join(', ')}; 9:33 appears nowhere; the plug-in photo gives 9:21`;
  done('cake', answer, CAKE_ANSWER, 'reflection (mirrored clocks) + which photo has the plug out',
    `as drawn ${asDrawn.map((x) => x.t).join('/')}; flipped ${flipped.map((x) => x.t).join('/')}; plug out in photo 2`);
}

/* ======================================================================
 * 7. wardcall (riddle): the cracked caller ID, unchanged since v5. Trick: CALIBRATE A FAULTY
 * DISPLAY from digits you already know (the code on the BP file, the time on the wall clock).
 * Twist: the crack makes two pieces with different dead bars.
 * ==================================================================== */
const SEG: Record<string, string> = { '0': 'abcdef', '1': 'bc', '2': 'abdeg', '3': 'abcdg', '4': 'bcfg', '5': 'acdfg', '6': 'acdefg', '7': 'abc', '8': 'abcdefg', '9': 'abcdfg' };
const BARS = 'abcdefg';
const WARD = { code: '04362', time: '0831', number: '156903', leftCells: [0, 1], dead: { left: 'f', right: 'd' } };
const showOn = (digit: string, dead: string) => [...SEG[digit]].filter((s) => !dead.includes(s)).join('');
const WARD_SHOWN = {
  code: [...WARD.code].map((d) => showOn(d, WARD.dead.left)),
  time: [...WARD.time].map((d) => showOn(d, WARD.dead.right)),
  number: [...WARD.number].map((d, i) => showOn(d, WARD.leftCells.includes(i) ? WARD.dead.left : WARD.dead.right)),
};
{
  const calibrate = (digits: string[], lit: string[]) => {
    const missing = new Set<string>(), alive = new Set<string>();
    digits.forEach((d, i) => { for (const s of SEG[d]) (lit[i].includes(s) ? alive : missing).add(s); });
    return { dead: [...missing].sort().join(''), clash: [...missing].filter((s) => alive.has(s)), unknown: [...BARS].filter((s) => !missing.has(s) && !alive.has(s)) };
  };
  const readAs = (lit: string, dead: string) => Object.keys(SEG).filter((x) => ![...lit].some((s) => dead.includes(s)) && showOn(x, dead) === [...lit].sort().join(''));
  const Lc = calibrate([...WARD.code], WARD_SHOWN.code), Rc = calibrate([...WARD.time], WARD_SHOWN.time);
  assert('wardcall: left piece calibrates exactly (top-left bars dead)', Lc.dead === 'f' && !Lc.clash.length && !Lc.unknown.length);
  assert('wardcall: right piece calibrates exactly (bottom bars dead)', Rc.dead === 'd' && !Rc.clash.length && !Rc.unknown.length);
  const both = calibrate([...WARD.code, ...WARD.time], [...WARD_SHOWN.code, ...WARD_SHOWN.time]);
  assert('wardcall: twist: treating the strip as one piece of glass is contradictory', both.clash.length > 0);
  const cand = WARD_SHOWN.number.map((lit, i) => readAs(lit, WARD.leftCells.includes(i) ? Lc.dead : Rc.dead));
  const count = cand.reduce((n, c) => n * c.length, 1), answer = cand.map((c) => c[0]).join('');
  assert('wardcall: exactly one reading', count === 1);
  const zero = (dead: string) => WARD_SHOWN.number.filter((lit) => readAs(lit, dead).length === 0).length;
  assert('wardcall: one fault applied to the whole number leaves cells no digit can make', zero(Lc.dead) > 0 && zero(Rc.dead) > 0 && zero('') > 0);
  const promise = WARD_SHOWN.number.map((lit) => Object.keys(SEG).filter((x) => [...lit].every((s) => SEG[x].includes(s))).length).reduce((x, y) => x * y, 1);
  assert('wardcall: shortcut: trusting only the lit bars leaves hundreds of numbers', promise > 100);
  assert('wardcall: shortcut: the answer is not a number printed on the BP file', !['152414', '152467'].includes(answer));
  notInStory('wardcall', '156903', ['156903']);
  shortcut.wardcall = `lit bars alone allow ${promise} numbers; not on the BP file (152414, 152467); not in the story`;
  done('wardcall', answer, '156903', 'calibrate a faulty display (unchanged)', `left fault ${Lc.dead}, right ${Rc.dead}; one-glass clash ${both.clash.join('')}`);
}

/* ======================================================================
 * 8. tracker: "The financier's box". Trick: READ A GRAPH AGAINST A MAP. The free app draws only
 * how far the auto was from the station stand, a ping every 2 minutes; the map shows the roads,
 * where they fork, and milestones. A stop is two or more pings at one distance; the number of
 * pings at a stop picks a letter of that lodge's name. Twist: many lodges share a distance;
 * only the dips between stops (how low the line goes = where the roads part) say which one.
 * ==================================================================== */
type TNode = { id: string; parent: string | null; d: number; name?: string; road: string };
const TNODES: TNode[] = [
  { id: 'S', parent: null, d: 0, road: 'station stand' },
  { id: 'N1', parent: 'S', d: 1, name: 'PALANI', road: 'north' }, { id: 'N2', parent: 'N1', d: 2, name: 'APSARA', road: 'north' },
  { id: 'N3', parent: 'N2', d: 3, name: 'VIJAY', road: 'north' }, { id: 'N4', parent: 'N3', d: 4, name: 'SRIRAM', road: 'north' },
  { id: 'W1', parent: 'S', d: 1, name: 'MURALI', road: 'west' }, { id: 'W2', parent: 'W1', d: 2, road: 'west: the fork' },
  { id: 'WA3', parent: 'W2', d: 3, road: 'Swamimalai road' }, { id: 'WA4', parent: 'WA3', d: 4, name: 'DURGA', road: 'Swamimalai road' },
  { id: 'WA5', parent: 'WA4', d: 5, name: 'ASHOK', road: 'Swamimalai road' }, { id: 'STAND', parent: 'WA5', d: 6, road: 'Swamimalai stand' },
  { id: 'WB3', parent: 'W2', d: 3, name: 'ELITE', road: 'river road' }, { id: 'WB4', parent: 'WB3', d: 4, name: 'KAMAL', road: 'river road' },
  { id: 'E1', parent: 'S', d: 1, name: 'ANBU', road: 'east' }, { id: 'E2', parent: 'E1', d: 2, road: 'east: Kulakkarai St turns off' },
  { id: 'T1', parent: 'S', d: 1, name: 'MANI', road: 'Thanjavur road' }, { id: 'T2', parent: 'T1', d: 2, name: 'RAJA', road: 'Thanjavur road (Thanjavur 40 km)' },
];
// the app's line: distance at each ping (every 2 minutes from 23:38)
const TSERIES = [0, 1, 2, 2, 3, 4, 4, 4, 3, 2, 1, 0, 1, 2, 3, 3, 2, 3, 4, 4, 4, 4, 3, 2, 1, 1, 1, 0, 1, 2, 3, 3, 2, 1, 0, 1, 2, 3, 4, 4, 4, 3, 2, 3, 4, 5, 5, 6, 6];
const TRACKER_ANSWER = 'PILGRIMS';
{
  const by = new Map(TNODES.map((n) => [n.id, n]));
  const anc = (id: string) => { const o: string[] = []; let x: string | null = id; while (x) { o.push(x); x = by.get(x)!.parent; } return o; };
  const lca = (p: string, q: string) => { const A = new Set(anc(p)); return anc(q).find((x) => A.has(x))!; };
  // read the chart: stops (runs of >= 2 equal pings) and the lowest point between stops
  const stops: { d: number; n: number; at: number }[] = [];
  for (let i = 0; i < TSERIES.length;) { let k = i; while (k + 1 < TSERIES.length && TSERIES[k + 1] === TSERIES[i]) k++; if (k > i) stops.push({ d: TSERIES[i], n: k - i + 1, at: i }); i = k + 1; }
  const final = stops.pop()!; // the last run: parked at the end of the road
  const dips = stops.slice(1).map((s, i) => Math.min(...TSERIES.slice(stops[i].at, s.at + 1)));
  assert('tracker: the chart ends parked at 6 km, and never goes past 6 km (Thanjavur is 40)', final.d === 6 && Math.max(...TSERIES) === 6);
  assert('tracker: between pings the auto moves at most 1 km (no jumps to read wrong)', TSERIES.every((x, i) => i === 0 || Math.abs(x - TSERIES[i - 1]) <= 1));
  const lodges = TNODES.filter((n) => n.name);
  const sols: string[][] = [];
  const rec = (i: number, acc: string[]) => {
    if (i === stops.length) { if (by.get(lca(acc[i - 1], 'STAND'))!.d === Math.min(...TSERIES.slice(stops[i - 1].at, final.at + 1))) sols.push(acc.slice()); return; }
    for (const l of lodges) {
      if (l.d !== stops[i].d) continue;
      if (i > 0 && by.get(lca(acc[i - 1], l.id))!.d !== dips[i - 1]) continue;
      acc.push(l.id); rec(i + 1, acc); acc.pop();
    }
  };
  rec(0, []);
  assert('tracker: the stops and dips fit exactly one run of lodges', sols.length === 1);
  const route = sols[0] ?? [];
  const pick = (id: string, n: number) => by.get(id)!.name![n - 1] ?? '?';
  const answer = route.map((id, i) => pick(id, stops[i].n)).join('');
  assert('tracker: never the east road (Kulakkarai St) nor the Thanjavur road', route.every((id) => !['E1', 'E2', 'T1', 'T2'].includes(id)));
  // twist: by distance alone (ignoring the dips) the stops are ambiguous; no other choice reads a word
  let byHeight = [''];
  stops.forEach((s) => { const opts = lodges.filter((l) => l.d === s.d).map((l) => l.name![s.n - 1] ?? '?'); byHeight = byHeight.flatMap((p) => opts.map((o) => p + o)); });
  assert('tracker: twist: most stops share their distance with another lodge', stops.filter((s) => lodges.filter((l) => l.d === s.d).length > 1).length >= 7);
  assert(`tracker: of the ${byHeight.length} readings by distance alone, the only word is the answer`, byHeight.filter(isWord).join() === TRACKER_ANSWER);
  const initials = route.map((id) => by.get(id)!.name![0]).join('');
  assert('tracker: reading first letters instead of counting pings gives a non-word', !isWord(initials));
  // shortcuts
  const allLetters = lodges.map((l) => l.name).join(''), allInitials = lodges.map((l) => l.name![0]).join('');
  const poolWords = wordsFromPool(allLetters, 8);
  assert(`tracker: shortcut (a): the signboards' letters spell many eight-letter words (${poolWords.length})`, poolWords.length >= 20);
  assert('tracker: shortcut (d): the answer cannot be made from the lodges\' first letters', !wordsFromPool(allInitials, 8).includes(TRACKER_ANSWER));
  notInStory('tracker', TRACKER_ANSWER, ['PILGRIMS', 'PILGRIM']);
  const km = route.reduce((s, id, i) => s + (i === 0 ? by.get(id)!.d : by.get(route[i - 1])!.d + by.get(id)!.d - 2 * by.get(lca(route[i - 1], id))!.d), 0) + (by.get('STAND')!.d - by.get(route[route.length - 1])!.d);
  assert('tracker: the night\'s run is 34 km (the auto\'s trip meter in the meta shows 34.0)', km === 34);
  shortcut.tracker = `signboard letters make ${poolWords.length} eight-letter words; first letters (${allInitials}) cannot make PILGRIMS; ${byHeight.length} distance-only readings, one word; PILGRIM(S) not in the story before`;
  done('tracker', answer, TRACKER_ANSWER, 'read a distance graph against a road map (dips = forks)',
    `stops ${stops.map((s) => `${s.d}km x${s.n}`).join(' ')}; dips ${dips.join(' ')}; route ${route.join(' ')}; first letters ${initials}`);
}

/* ======================================================================
 * 9. timelapse (riddle): Divya's seven stills. Trick: ONE-WAY CHANGES order the stills (sketch,
 * battery, coil, coffee). Twist (v8): one still is from another night, dated by the moon in the
 * window (six show the same nearly full moon, one a half moon), not by a missing banner.
 * ==================================================================== */
type Thing = 'coil' | 'coffee' | 'sketch' | 'battery';
const STILLS: { pos: number; letter: string; moon: 'gibbous' | 'half'; moonPane?: string; carUnderNeem: boolean; t?: number; show: Partial<Record<Thing, number>> }[] = [
  { pos: 1, letter: 'S', moon: 'gibbous', carUnderNeem: false, t: 2, show: { sketch: 3, battery: 1 } },
  { pos: 2, letter: 'G', moon: 'gibbous', carUnderNeem: false, t: 4, show: { coil: 2, coffee: 3 } },
  { pos: 3, letter: 'D', moon: 'gibbous', carUnderNeem: false, t: 0, show: { coffee: 1, sketch: 1 } },
  { pos: 4, letter: 'R', moon: 'half', carUnderNeem: true, show: { coil: 2.5, coffee: 4 } }, // Monday
  { pos: 5, letter: 'N', moon: 'gibbous', carUnderNeem: false, t: 5, show: { coil: 3, battery: 3 } },
  { pos: 6, letter: 'E', moon: 'gibbous', carUnderNeem: false, t: 1, show: { coffee: 2, sketch: 2 } },
  { pos: 7, letter: 'I', moon: 'gibbous', carUnderNeem: false, t: 3, show: { coil: 1, battery: 2 } },
];
const TL_WORDS = ['DESIGN', 'SIGNED', 'SINGED', 'DEIGNS', 'RESIGN', 'SIGNER', 'SINGER', 'REIGNS', 'RENIGS', 'RINGED', 'DINGER', 'GRINDS', 'RIDGES', 'DIRGES', 'ENGIRD'];
{
  const perms = (x: number[]): number[][] => (x.length <= 1 ? [x] : x.flatMap((v, i) => perms([...x.slice(0, i), ...x.slice(i + 1)]).map((p) => [v, ...p])));
  const ok = (o: number[]) => { for (let i = 0; i < o.length; i++) for (let k = i + 1; k < o.length; k++) { const A = STILLS[o[i]].show, B = STILLS[o[k]].show; for (const t of Object.keys(A) as Thing[]) if (B[t] !== undefined && !(A[t]! < B[t]!)) return false; } return true; };
  const orders = (idx: number[]) => perms(idx).filter(ok);
  const read = (o: number[]) => o.map((i) => STILLS[i].letter).join('');
  const all = STILLS.map((_, i) => i), night = all.filter((i) => STILLS[i].moon === 'gibbous');
  assert('timelapse: six stills share one moon; the odd one has a different moon and the car under the neem', night.length === 6 && STILLS.filter((s) => s.moon !== 'gibbous').every((s) => s.carUnderNeem));
  assert('timelapse: in last night\'s six the road under the neem is empty (the board needs it)', night.every((i) => !STILLS[i].carUnderNeem));
  const good = orders(night), answer = good.length ? read(good[0]) : '';
  assert('timelapse: last night\'s six have one order', good.length === 1 && good[0].every((i, k) => STILLS[i].t === k));
  assert('timelapse: twist: Monday\'s still also fits the chain (only the moon rules it out)', orders(all).length >= 1);
  const wordReadings = new Set<string>(), readings = new Set<string>();
  for (const drop of all) for (const o of orders(all.filter((i) => i !== drop))) { readings.add(read(o)); if (TL_WORDS.includes(read(o))) wordReadings.add(`${read(o)}/${STILLS[drop].pos}`); }
  assert('timelapse: the only word any consistent order gives is DESIGN, by dropping the odd-moon still', [...wordReadings].join() === 'DESIGN/4');
  const MOON_PANE = 'top-left pane, same place in every still';
  assert('timelapse: the moon never orders the stills (it sits in the same pane in all seven)', STILLS.every((s) => (s.moonPane ?? MOON_PANE) === MOON_PANE));
  assert('timelapse: each still shows exactly two of the four things (the others blocked)', STILLS.every((s) => Object.keys(s.show).length === 2));
  // shortcuts
  const pool = STILLS.map((s) => s.letter).join('');
  const poolWords = wordsFromPool(pool, 6);
  assert(`timelapse: shortcut (a): the seven screen letters spell several six-letter words (${poolWords.join(',')})`, poolWords.length >= 4);
  assert('timelapse: shortcut (c): the stills as shown do not read a word', !TL_WORDS.some((w) => pool.includes(w)));
  notInStory('timelapse', 'DESIGN', ['DESIGN']);
  shortcut.timelapse = `screen letters ${pool} anagram to ${poolWords.join(', ')}; as shown ${pool}; DESIGN not in the story before (Ravi no longer says "design school")`;
  done('timelapse', answer, 'DESIGN', 'one-way changes order the stills; the moon dates the odd one', `order ${good[0]?.map((i) => STILLS[i].pos).join(' ')}`);
}

/* ======================================================================
 * 10. whose_hand: the meta. Trick: EVIDENCE BOARD, CHECKED ONLY AT THE END, then JOIN A NAME
 * WRITTEN ACROSS A TEAR. Nine of the ten pieces each belong on one detail of the morning's
 * pictures (turned where the picture needs it); one belongs nowhere. Pieces stay wherever they
 * are dropped; nothing snaps, nothing slides back. "Check" says only "Not yet" until all nine are
 * right. Then the dashboard close-up opens: the stub against the slip, and the name across the tear.
 * ==================================================================== */
type Spot = { card: string; spot: string; kind: string; data?: any; source?: string };
{
  const turnsOf = (g: string[][]) => {
    const m: Record<string, string> = { N: 'E', E: 'S', S: 'W', W: 'N' };
    const rotG = (x: string[][]) => x[0].map((_, c) => x.map((row) => row[c]).reverse()).map((row) => row.map((t) => t.split('').map((ch) => m[ch]).sort().join('')));
    const norm = (x: string[][]) => JSON.stringify(x.map((r) => r.map((t) => t.split('').sort().join(''))));
    const out = [g]; for (let k = 1; k < 4; k++) out.push(rotG(out[k - 1]));
    return { all: out.map(norm), norm, rotG };
  };
  const T = turnsOf(DOOR);
  const sticker = T.rotG(DOOR); // the dashboard sticker: the doorstep kolam stuck a quarter turn
  const wallRings = [['ES', 'SW', 'ES', 'SW'], ['NE', 'NW', 'NE', 'NW']];
  const fourLoops = [['ES', 'SW', 'ES', 'SW'], ['NE', 'NW', 'NE', 'NW'], ['ES', 'SW', 'ES', 'SW'], ['NE', 'NW', 'NE', 'NW']];
  const oneLine = [['ES', 'SW', 'ES', 'SW'], ['NE', 'NESW', 'NESW', 'NW'], ['ES', 'NESW', 'NESW', 'SW'], ['NE', 'NW', 'NE', 'NW']];
  const spots: Spot[] = [
    { card: 'bus_stand', spot: 'charging_board', kind: 'plugs' },
    { card: 'bus_stand', spot: 'ticket', kind: 'tear', data: { edge: 'zigzag', print: 'bus-wheel-top' } },
    { card: 'bus_stand', spot: 'fare_book', kind: 'tear', data: { edge: 'hand', print: 'none' } },
    { card: 'bus_stand', spot: 'auto_sticker', kind: 'kolam', data: { tiles: oneLine } },
    { card: 'bus_stand', spot: 'auto_floor', kind: 'footwear', data: { what: 'mens-chappal-pair' } },
    { card: 'bus_stand', spot: 'auto_meter', kind: 'meter', data: { km: 34.0, vehicle: 'auto' } },
    { card: 'lane_chat', spot: 'msg_tin', kind: 'text' },
    { card: 'lane_chat', spot: 'msg_police', kind: 'text' },
    { card: 'lane_chat', spot: 'avatar_divya', kind: 'kolam', data: { tiles: fourLoops } },
    { card: 'lane_chat', spot: 'msg_q', kind: 'text' },
    { card: 'tank_lane', spot: 'wall_kolam', kind: 'kolam', data: { tiles: wallRings, painted: true } },
    { card: 'tank_lane', spot: 'banner', kind: 'banner' },
    { card: 'tank_lane', spot: 'neem_car', kind: 'neem', data: { car: true, time: 6 * 60 + 50 } },
    { card: 'tank_lane', spot: 'mandapam', kind: 'place' },
    { card: 'tank_lane', spot: 'gate_chappals', kind: 'footwear', data: { what: 'heap' } },
    { card: 'doorstep', spot: 'step_kolam', kind: 'kolam', data: { tiles: DOOR, onStepToday: true }, source: 'two_loops' },
    { card: 'doorstep', spot: 'threshold', kind: 'place' },
    { card: 'doorstep', spot: 'slipper_corner', kind: 'footwear', data: { what: 'empty' }, source: 'gone_before_dawn' },
    { card: 'chit_notice', spot: 'notice_sheet', kind: 'text' },
    { card: 'chit_notice', spot: 'tear_strips', kind: 'tear', data: { edge: 'straight', print: 'none' } },
    { card: 'car_interior', spot: 'mirror_jasmine', kind: 'hook', data: { empty: false } },
    { card: 'car_interior', spot: 'sticker', kind: 'kolam', data: { tiles: sticker } },
    { card: 'car_interior', spot: 'slip', kind: 'tear', data: { edge: 'zigzag', print: 'lotus-top' } },
    { card: 'car_interior', spot: 'passenger_seat', kind: 'things', data: { medical: true } }, // a coiled stethoscope, a cloth bag
    { card: 'car_interior', spot: 'footwell', kind: 'footwear', data: { what: 'blue-pinned-left', toe: 'left' } },
    { card: 'car_interior', spot: 'gear_knob', kind: 'smudge', data: { colour: 'kumkum red' } },
    { card: 'car_interior', spot: 'trip_meter', kind: 'meter', data: { km: 81.6, vehicle: 'car' } },
    { card: 'car_interior', spot: 'cup_holder', kind: 'things', data: { medical: false } }, // a steel water bottle
    { card: 'midnight_status', spot: 'status_banner', kind: 'banner' },
    { card: 'midnight_status', spot: 'status_gate', kind: 'place' },
    { card: 'midnight_status', spot: 'status_car', kind: 'neem', data: { car: true, time: 0 } },
    { card: 'midnight_status', spot: 'status_text', kind: 'text' },
  ];
  const toeAfter = (t: number) => ['up', 'right', 'down', 'left'][t]; // the slipper tile is drawn toe up
  const ANY = [0, 1, 2, 3];
  const THANJAVUR_KM = 40, NIGHT_RUN_KM = 34; // the tracker map's arrow; the tracker route's length
  const fit: Record<string, (s: Spot) => number[]> = {
    two_loops: (s) => (s.kind === 'kolam' && s.data.tiles.length === 4 ? ANY.filter((t) => T.all[t] === T.norm(s.data.tiles)) : []),
    attender_stub: (s) => (s.kind === 'tear' && s.data.edge === 'zigzag' && s.data.print === 'lotus-top' ? [0] : []),
    gone_before_dawn: (s) => (s.kind === 'footwear' && s.data.what === 'blue-pinned-left' ? ANY.filter((t) => toeAfter(t) === s.data.toe) : []),
    divya_home: (s) => (s.kind === 'neem' && s.data.car && s.data.time >= 0 && s.data.time <= 90 ? ANY : []), // a car shown under the neem 23:30-01:30, when the road was empty
    kumkum: (s) => (s.kind === 'smudge' && s.data.colour.startsWith('kumkum') ? ANY : []), // whoever took the tin key out of the kumkum box
    paatis_notes: (s) => (s.kind === 'things' && s.data.medical ? ANY : []), // NILAS FEES: Nila's medical seat
    ward7: (s) => (s.kind === 'meter' && Math.abs(s.data.km - 2 * THANJAVUR_KM) <= 3 ? ANY : []), // Thanjavur and back
    swamimalai: (s) => (s.kind === 'meter' && Math.abs(s.data.km - NIGHT_RUN_KM) <= 0.5 ? ANY : []), // the tracked night run
    not_selvam: (s) => (s.kind === 'kolam' && s.data.onStepToday ? ANY : []), // this morning's doorstep kolam was not his hand
    line_pulled: () => [], // true, but it belongs on no picture here
  };
  const homes: Record<string, string[]> = {};
  for (const [piece, f] of Object.entries(fit)) {
    homes[piece] = [];
    for (const s of spots) { if (s.source === piece) continue; for (const t of f(s)) homes[piece].push(`${s.card}.${s.spot}:${t}`); }
  }
  const placed = Object.keys(fit).filter((p) => homes[p].length);
  assert('board: nine pieces have a home, one (LINE PULLED) has none', placed.length === 9 && homes.line_pulled.length === 0);
  assert('board: every placed piece has exactly one home picture detail', placed.every((p) => new Set(homes[p].map((x) => x.split(':')[0])).size === 1));
  assert('board: the kolam sits on the sticker only at a quarter turn (1 or 3: the picture has half-turn symmetry)', JSON.stringify(homes.two_loops) === JSON.stringify(['car_interior.sticker:1', 'car_interior.sticker:3']));
  assert('board: the slipper sits in the footwell only turned three quarters (toe left)', JSON.stringify(homes.gone_before_dawn) === JSON.stringify(['car_interior.footwell:3']));
  assert('board: the 6:50 am car in the lane does not take the timelapse (she was back by 4:05)', !homes.divya_home.some((x) => x.startsWith('tank_lane')));
  const fromRiddles = new Set(placed.map((p) => ({ two_loops: 'kolam', kumkum: 'sweets', gone_before_dawn: 'slippers', paatis_notes: 'notes', not_selvam: 'practice', ward7: 'wardcall', attender_stub: 'wardcall', swamimalai: 'tracker', divya_home: 'timelapse' } as Record<string, string>)[p]));
  assert(`board: the placed pieces come from ${fromRiddles.size} of the nine feeder riddles (at least seven)`, fromRiddles.size >= 7);
  // no brute force: nothing reacts until Check; count the boards a player could submit
  const choices = spots.length * 4 + 1; // any detail at any turn, or left in the tray
  const boards = choices ** 10;
  assert('board: brute force is hopeless (more than 10^20 possible boards, and a failed Check names nothing)', boards > 1e20);
  // no label names the culprit before the reveal
  const ids = [...new Set(spots.map((s) => s.card)), ...spots.map((s) => s.spot), ...Object.keys(fit)].join(' ').toUpperCase();
  assert('board: no card, detail or piece id names Jaya', !ids.includes('JAYA'));
  const answer = ['attender_stub@car_interior.slip:0', 'divya_home@midnight_status.status_car', 'gone_before_dawn@car_interior.footwell:3', 'kumkum@car_interior.gear_knob',
    'not_selvam@doorstep.step_kolam', 'paatis_notes@car_interior.passenger_seat', 'swamimalai@bus_stand.auto_meter', 'two_loops@car_interior.sticker:1', 'ward7@car_interior.trip_meter'].join('|');
  assert('board: the written answer matches the homes', answer.split('|').every((x) => { const [p, rest] = x.split('@'); return homes[p].some((h) => h === rest || h.startsWith(`${rest}:`)); }));
  // the two cards that gained details in v8: every hotspot at least 40 units and 12 apart
  const RECTS: Record<string, [string, number, number, number, number][]> = {
    bus_stand: [['charging_board', 14, 60, 70, 56], ['ticket', 14, 150, 76, 56], ['fare_book', 236, 24, 50, 44], ['auto_sticker', 200, 90, 44, 44], ['auto_floor', 196, 156, 76, 46], ['auto_meter', 140, 60, 44, 40]],
    car_interior: [['mirror_jasmine', 120, 2, 50, 40], ['sticker', 118, 54, 48, 44], ['slip', 118, 110, 48, 40], ['passenger_seat', 20, 92, 84, 56], ['footwell', 20, 162, 84, 48], ['gear_knob', 118, 166, 44, 44], ['trip_meter', 180, 54, 66, 40], ['cup_holder', 250, 150, 40, 50]],
  };
  const gap = (a: number[], b: number[]) => Math.max(b[0] - (a[0] + a[2]), a[0] - (b[0] + b[2]), b[1] - (a[1] + a[3]), a[1] - (b[1] + b[3]));
  for (const [card, rs] of Object.entries(RECTS)) {
    assert(`board: ${card}: every hotspot at least 40x40 and inside 300x220`, rs.every(([, x, y, w, h]) => w >= 40 && h >= 40 && x >= 0 && y >= 0 && x + w <= 300 && y + h <= 220));
    assert(`board: ${card}: every pair of hotspots at least 12 apart`, rs.every((r, i) => rs.every((q, k) => k <= i || gap(r.slice(1), q.slice(1)) >= 12)));
    assert(`board: ${card}: the rectangles match the spots`, rs.every(([id]) => spots.some((sp) => sp.card === card && sp.spot === id)));
  }
  shortcut.whose_hand_board = `${boards.toExponential(1)} possible boards; Check says only "Not yet"; card ids car_interior and midnight_status name nobody`;
  rows.push({ id: 'whose_hand_board', answer: '9 homes', trick: 'evidence board, checked only at the end', info: answer });
}
/* The extraction: the attender wrote her name in capitals across the perforation. The slip
 * (behind the sticker) has the top three rows of four letters; the stub (from wardcall) the bottom
 * four. 5x7 capital hand; the tear runs between rows 3 and 4. */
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
const SIGNATURE = 'JAYA', TEAR_ROW = 3;
{
  for (const [k, g] of Object.entries(FONT)) assert(`whose_hand: glyph ${k} is 5x7`, g.length === 35);
  const top = (ch: string) => FONT[ch].slice(0, TEAR_ROW * 5), bottom = (ch: string) => FONT[ch].slice(TEAR_ROW * 5);
  const byTop = (ch: string) => Object.keys(FONT).filter((k) => top(k) === top(ch));
  const byBottom = (ch: string) => Object.keys(FONT).filter((k) => bottom(k) === bottom(ch));
  const joined = [...SIGNATURE].map((ch) => Object.keys(FONT).filter((k) => top(k) === top(ch) && bottom(k) === bottom(ch)));
  assert('whose_hand: joined across the tear, each letter has one reading', joined.every((c) => c.length === 1));
  const stubReadings = [...SIGNATURE].reduce((n, ch) => n * byBottom(ch).length, 1), slipReadings = [...SIGNATURE].reduce((n, ch) => n * byTop(ch).length, 1);
  assert('whose_hand: twist: the stub alone (the register\'s "scrawl") fits several names', stubReadings > 1);
  assert('whose_hand: the slip alone fits several names', slipReadings > 1);
  assert('whose_hand: the stub\'s half-letters are not RAVI\'s', ![...'RAVI'].every((ch, i) => bottom(ch) === bottom(SIGNATURE[i])));
  const fourLetterCast = CAST.filter((c) => c.length === 4);
  assert('whose_hand: shortcut: the four-box slot fits more than one name in the cast, and it opens only after the board', fourLetterCast.length >= 3);
  shortcut.whose_hand = `slot hidden until the board passes; four-letter cast names ${fourLetterCast.join(', ')}; stub alone ${stubReadings} readings, slip alone ${slipReadings}`;
  done('whose_hand', joined.map((c) => c[0]).join(''), 'JAYA', 'join a name written across a tear (after the board)',
    `stub alone ${[...SIGNATURE].map((c) => byBottom(c).join('')).join('|')}; slip alone ${[...SIGNATURE].map((c) => byTop(c).join('')).join('|')}`);
}

/* ---------------------------------------------------------------------- every trick is different */
{
  const tricks = rows.filter((r) => r.id !== 'whose_hand_board').map((r) => r.trick);
  assert('set: ten riddles, ten different tricks', tricks.length === 10 && new Set(tricks).size === 10);
}
const ORDER = ['kolam', 'sweets', 'slippers', 'notes', 'practice', 'cake', 'wardcall', 'tracker', 'timelapse', 'whose_hand_board', 'whose_hand'];
console.log('\nid                answer        trick / detail');
for (const id of ORDER) {
  const r = rows.find((x) => x.id === id);
  if (!r) { failed = true; console.log(`MISSING ${id}`); continue; }
  console.log(`${id.padEnd(18)}${r.answer.padEnd(14)}${r.trick}\n${' '.repeat(32)}${r.info}`);
  if (shortcut[id]) console.log(`${' '.repeat(32)}shortcut check: ${shortcut[id]}`);
}
console.log(failed ? '\nSOME CHECKS FAILED' : '\nALL CHECKS PASS');
process.exit(failed ? 1 : 0);
