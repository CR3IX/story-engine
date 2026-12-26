/**
 * TWO LOOPS v9, designer B: three candidates each for `notes`, `practice` and `tracker`
 * (docs/candidates-v9-b.md). Run from the repo root:  npx tsx tools/puzzle-checks/v9-b.ts
 *
 * Every candidate's clue values are data here. For each one the script applies the extraction,
 * asserts the answer, proves uniqueness where a choice exists, asserts that the rushed readings
 * fail (gibberish at least two letters off every real word of that length, a wrong length, or a
 * contradiction), and runs the shortcut checks:
 *   a) anagramming the visible letter pool does not single out the answer,
 *   b) the answer is not in the story text before the riddle (cases/two-loops/story.ink), nor a cast name,
 *   c) reading the candidate letters in any visible order does not give it,
 *   d) it is not the only word of its length hidden in those letters (initials shortcut),
 *   e) no regular pattern (always the same side, alternation) picks the letters.
 * Dictionary: tools/puzzle-checks/words-common.txt plus a few Indian-English words (EXTRA_WORDS).
 */
import { readFileSync } from 'fs';

let failed = false;
const rows: { id: string; answer: string; trick: string; info: string }[] = [];
const assert = (name: string, cond: boolean) => { if (!cond) { failed = true; console.log(`FAIL  ${name}`); } };
const done = (id: string, answer: string, expected: string, trick: string, info: string) => {
  assert(`${id}: extraction gives ${expected}`, answer === expected);
  rows.push({ id, answer, trick, info });
};

/* ---------------------------------------------------------------- shortcut tools (as in v8) */
const EXTRA_WORDS = ['KOLAM', 'KOLAMS', 'PAATI', 'AMMA', 'LODGE', 'LODGES', 'KUMKUM', 'JALEBI', 'LADDU'];
const WORDS = new Set([...readFileSync('tools/puzzle-checks/words-common.txt', 'utf8').split('\n').filter(Boolean), ...EXTRA_WORDS]);
const isWord = (w: string) => WORDS.has(w);
const counts = (s: string) => { const m = new Map<string, number>(); for (const ch of s) m.set(ch, (m.get(ch) ?? 0) + 1); return m; };
const wordsFromPool = (pool: string, n: number) => {
  const pc = counts(pool);
  return [...WORDS].filter((w) => w.length === n && [...counts(w)].every(([ch, k]) => (pc.get(ch) ?? 0) >= k));
};
const subseqWords = (seq: string, n: number) => [...WORDS].filter((w) => {
  if (w.length !== n) return false;
  let i = 0; for (const ch of seq) if (ch === w[i]) i++;
  return i === n;
});
/** smallest number of letters that must change to turn s into a dictionary word of the same length */
const distToWord = (s: string) => {
  let best = 99;
  for (const w of WORDS) if (w.length === s.length) { let d = 0; for (let i = 0; i < s.length; i++) if (w[i] !== s[i]) d++; if (d < best) best = d; }
  return best;
};
/** a rushed reading must not be a word and must sit at least two letters from every word of its length */
const rushedFails = (id: string, what: string, s: string, slots: number) => {
  if (s.length !== slots) { assert(`${id}: rushed (${what}) gives ${s.length} letters for ${slots} boxes: ${s}`, true); return `${what}: ${s} (${s.length} letters)`; }
  const d = distToWord(s);
  assert(`${id}: rushed (${what}) ${s} is at least two letters off any word (${d})`, d >= 2);
  return `${what}: ${s} (${d} off)`;
};
const CAST = ['RUKMINI', 'PAATI', 'JAYA', 'RAVI', 'DIVYA', 'MURUGAN', 'SELVAM', 'GOMATHI', 'SUNDARAM', 'NILA', 'KANNU'];
const INK = readFileSync('cases/two-loops/story.ink', 'utf8');
const knotText = (name: string) => INK.split(/^=== /m).find((k) => k.startsWith(`${name} ===`)) ?? '';
const KNOT_ORDER = ['intro', 'after_kolam', 'after_sweets', 'after_slippers', 'after_notes', 'after_practice', 'after_cake', 'after_wardcall', 'after_tracker', 'after_timelapse'];
const KNOT_BEFORE: Record<string, string> = { notes: 'after_slippers', practice: 'after_notes', tracker: 'after_wardcall' };
const RIDDLE_ORDER = ['kolam', 'sweets', 'slippers', 'notes', 'practice', 'cake', 'wardcall', 'tracker', 'timelapse', 'whose_hand'];
// evidence tiles the player holds (their text is read too); v8 values, other designers' slots may change theirs
const PIECES: { from: string; text: string }[] = [
  { from: 'kolam', text: 'TWO LOOPS. Two closed rings, linked corner to corner. Paati\'s line is always one.' },
  { from: 'sweets', text: 'KEY GONE. The tin key\'s brass hook in the kumkum box is bare. Whoever opened the tin knew where the key lived.' },
  { from: 'slippers', text: 'GONE BEFORE DAWN. Her slippers sit at the step\'s corner every night, the left one pinned where the strap broke. Today the line runs through their spot.' },
  { from: 'notes', text: 'PAY THE ARTIST. Her page also says RAVI NO CAR, DIVYA NOT CA, NILAS FEES.' },
  { from: 'practice', text: 'NOT SELVAM\'S HAND. Every kolam he has put on her step since April is one line.' },
  { from: 'cake', text: 'LINE PULLED 9:33. The landline plug lies on the floor beside its socket.' },
  { from: 'wardcall', text: 'WARD 7. Cauvery District Hospital, Thanjavur. Admitted 12:50 am. One slipper. Asleep till noon.' },
  { from: 'wardcall', text: 'ATTENDER STUB. Ward 7, 12:55 am, granddaughter, a scrawl, no phone.' },
];
const storyBefore = (id: string) => {
  const upto = KNOT_ORDER.indexOf(KNOT_BEFORE[id]);
  const held = PIECES.filter((p) => RIDDLE_ORDER.indexOf(p.from) < RIDDLE_ORDER.indexOf(id)).map((p) => p.text);
  return [...KNOT_ORDER.slice(0, upto + 1).map(knotText), ...held].join('\n').replace(/#[a-z]+(:[^#\n]*)?/g, ' ').toUpperCase();
};
assert('the ink has the knots this script reads', KNOT_ORDER.every((k) => knotText(k).length > 0));
const notInStory = (id: string, cand: string, words: string[]) => {
  const text = storyBefore(id), tokens = new Set(text.split(/[^A-Z0-9]+/));
  const hit = words.filter((w) => tokens.has(w));
  assert(`${id}/${cand}: (b) ${words.join(' ')} not in the story before the riddle (${hit.join(',') || 'ok'})`, hit.length === 0);
  assert(`${id}/${cand}: (b) not a cast name`, words.every((w) => !CAST.includes(w)));
};
const onlyWordCheck = (id: string, what: string, seq: string, answer: string) => {
  const ws = subseqWords(seq, answer.length);
  assert(`${id}: (c) reading ${what} in order is not the answer`, !seq.includes(answer) || seq.length > answer.length * 3);
  assert(`${id}: (d) ${what} (${seq}) does not hide ${answer} as its only ${answer.length}-letter word (${ws.length} words${ws.includes(answer) ? ', answer among them' : ''})`, !(ws.length === 1 && ws[0] === answer));
  return ws.length;
};

/* ===========================================================================================
 * NOTES (Chapter 2). "Who did Paati owe?"  Answer ARTIST in all three; piece value PAY THE ARTIST.
 * ======================================================================================== */

/* ---- N1 (pick) "Unpaid windows": the chit register's unpaid boxes are windows on Paati's square.
 * Register: 12 houses x months 5-8. I ink tick (paid), O ink tick circled (paid; took that month's pot),
 * X pencil tick inked over (promised, then paid), P pencil tick only (promised, not paid), . blank.   */
const N1 = {
  houses: [2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 14],
  reg: ['OIII', 'IIII', 'III.', 'IPPP', 'IIOI', 'IIII', 'IIII', 'IXI.', 'IOII', 'IIII', 'IIIO', 'III.'],
  square: ['GBJH', 'BDNH', 'VPUA', 'VRTI', 'LAGC', 'CBIC', 'VILO', 'HAAS', 'LDPA', 'VHHO', 'WHUY', 'RYGT'],
};
{
  const id = 'notes/N1';
  const R = N1.reg, S = N1.square;
  assert(`${id}: register and square are the same shape (12 x 4)`, R.length === 12 && S.length === 12 && R.every((r) => r.length === 4) && S.every((r) => r.length === 4));
  assert(`${id}: one circled pot-taker per month`, [0, 1, 2, 3].every((c) => R.filter((r) => r[c] === 'O').length === 1));
  const unpaid = (m: string) => m === '.' || m === 'P';
  const read = (pick: (m: string) => boolean, colMajor = false) => {
    let out = '';
    if (colMajor) { for (let c = 0; c < 4; c++) for (let r = 0; r < 12; r++) if (pick(R[r][c])) out += S[r][c]; }
    else for (let r = 0; r < 12; r++) for (let c = 0; c < 4; c++) if (pick(R[r][c])) out += S[r][c];
    return out;
  };
  const ans = read(unpaid);
  const murugan = N1.houses[R.findIndex((r) => r.includes('P'))];
  assert(`${id}: the only pencil-only ticks are one family's three months (No. ${murugan}, months 6-8)`, R.filter((r) => r.includes('P')).length === 1 && R[3] === 'IPPP');
  const r1 = rushedFails(id, 'pencil ticks counted as paid', read((m) => m === '.'), 6);
  const r2 = rushedFails(id, 'circled boxes as the windows', read((m) => m === 'O'), 6);
  const r3 = rushedFails(id, 'windows read month by month', read(unpaid, true), 6);
  const r4 = rushedFails(id, 'every non-plain box (circles, pencil, blanks)', read((m) => m !== 'I'), 6);
  // shortcuts
  const flat = S.join(''), colm = [0, 1, 2, 3].map((c) => S.map((r) => r[c]).join('')).join('');
  const pool = wordsFromPool(flat, 6);
  assert(`${id}: (a) the square's 48 letters make many six-letter words (${pool.length})`, pool.length > 50);
  notInStory('notes', 'N1', ['ARTIST']);
  const lines = [...S, ...[0, 1, 2, 3].map((c) => S.map((r) => r[c]).join(''))];
  assert(`${id}: (c) no row or column of the square contains ARTIST either way`, lines.every((l) => !l.includes('ARTIST') && ![...l].reverse().join('').includes('ARTIST')));
  const n1 = onlyWordCheck(id, 'the whole square row by row', flat, 'ARTIST');
  const n2 = onlyWordCheck(id, 'the whole square column by column', colm, 'ARTIST');
  // the heading PAY THE + six boxes does not name the creditor
  const people = ['TAILOR', 'PRIEST', 'ARTIST', 'DOCTOR', 'BARBER', 'COWMAN', 'DHOBI'].filter(isWord);
  assert(`${id}: (b) "PAY THE" + six boxes fits several trades (${people.join(' ')})`, people.length >= 4);
  done(id, ans, 'ARTIST', 'overlay: register boxes are windows on her square',
    `windows ${ans}; ${r1}; ${r2}; ${r3}; ${r4}; pool ${pool.length} words; hidden words row/col ${n1}/${n2}`);
}

/* ---- N2 "Pricked pledge": compass pricks under letters of the National Pledge printed inside the
 * back cover; three holes sit at the centre of faint pencil circles (compass centres, not pricks). */
const PLEDGE = 'INDIA IS MY COUNTRY. ALL INDIANS ARE MY BROTHERS AND SISTERS. I LOVE MY COUNTRY AND I AM PROUD OF ITS RICH AND VARIED HERITAGE. I SHALL ALWAYS STRIVE TO BE WORTHY OF IT. I SHALL GIVE MY PARENTS, TEACHERS AND ALL ELDERS RESPECT AND TREAT EVERYONE WITH COURTESY. TO MY COUNTRY AND MY PEOPLE, I PLEDGE MY DEVOTION. IN THEIR WELL-BEING AND PROSPERITY ALONE LIES MY HAPPINESS.';
// pricks, as (word, letter index in word) counted on the pledge's words in order; chosen so no two pricks touch
const N2_PRICKS: [string, number][] = [['PROUD', 0], ['VARIED', 1], ['ALWAYS', 4], ['STRIVE', 1], ['WORTHY', 4], ['GIVE', 3], ['PARENTS', 1], ['TEACHERS', 6], ['TREAT', 4], ['WITH', 1], ['COURTESY', 6], ['TO', 0]];
const N2_COMPASS: [string, number][] = [['SHALL', 2], ['RESPECT', 3], ['EVERYONE', 6]];
{
  const id = 'notes/N2';
  const words = PLEDGE.replace(/[^A-Z ]/g, ' ').split(/\s+/).filter(Boolean);
  // locate each marked letter as an absolute position (first occurrence of that word after the previous mark)
  const locate = (marks: [string, number][]) => {
    let wi = 0; const pos: number[] = [];
    const starts: number[] = []; let acc = 0; for (const w of words) { starts.push(acc); acc += w.length; }
    for (const [w, k] of marks) { while (wi < words.length && words[wi] !== w) wi++; assert(`${id}: the pledge has ${w}`, wi < words.length); pos.push(starts[wi] + k); wi++; }
    return pos;
  };
  const letters = words.join('');
  const pricks = locate(N2_PRICKS);
  const comp = locate(N2_COMPASS);
  assert(`${id}: pricks are in reading order and never side by side`, pricks.every((p, i) => i === 0 || p - pricks[i - 1] >= 2));
  const ans = pricks.map((p) => letters[p]).join('');
  assert(`${id}: the pricks read PAYTHEARTIST`, ans === 'PAYTHEARTIST');
  const all = [...pricks, ...comp].sort((a, b) => a - b).map((p) => letters[p]).join('');
  // the rusher who counts the compass holes too: the creditor word breaks
  const afterThe = all.slice(all.indexOf('E', all.indexOf('H')) + 1);
  const r1 = rushedFails(id, 'compass holes counted', afterThe, 6);
  assert(`${id}: with the compass holes the line no longer reads PAY THE`, !all.startsWith('PAYTHE'));
  const pool = wordsFromPool(letters, 6).length;
  assert(`${id}: (a) the pledge's letters make thousands of six-letter words (${pool})`, pool > 1000);
  notInStory('notes', 'N2', ['ARTIST']);
  const n = onlyWordCheck(id, 'every hole in order', all, 'ARTIST');
  done(id, ans.slice(6), 'ARTIST', 'hidden marks: pricks under printed letters',
    `holes read ${all}; ${r1}; pool ${pool}; hidden words ${n}`);
}

/* ---- N3 "Paati's Venn": three labelled pencil circles (OWE, PAID, SECRET) and a steel tumbler's
 * brown ring, unlabelled. Notes are points (centre of each note) in a 300 x 420 scene. */
const N3 = {
  circles: { OWE: { x: 110, y: 205, r: 78 }, PAID: { x: 200, y: 205, r: 78 }, SECRET: { x: 150, y: 320, r: 70 } },
  ring: { x: 95, y: 130, r: 44 },
  notes: [
    { t: 'PAY THE ARTIST', x: 115, y: 268 }, { t: 'PAY THE TAILOR', x: 155, y: 170 }, { t: 'PAY THE PRIEST', x: 150, y: 205 },
    { t: 'MILK 30 A DAY', x: 158, y: 240 }, { t: 'RAVI NO CAR', x: 150, y: 345 }, { t: 'DIVYA NOT CA', x: 115, y: 325 },
    { t: 'NILAS FEES', x: 185, y: 350 }, { t: 'KANNU THU 7 AM', x: 255, y: 395 },
  ],
};
{
  const id = 'notes/N3';
  const inC = (c: { x: number; y: number; r: number }, p: { x: number; y: number }) => Math.hypot(p.x - c.x, p.y - c.y) < c.r - 6; // 6-unit margin: no note sits on a rim
  const onRim = (c: { x: number; y: number; r: number }, p: { x: number; y: number }) => Math.abs(Math.hypot(p.x - c.x, p.y - c.y) - c.r) <= 6;
  const { OWE, PAID, SECRET } = N3.circles;
  assert(`${id}: no note sits on any rim`, N3.notes.every((n) => ![OWE, PAID, SECRET, N3.ring].some((c) => onRim(c, n))));
  const owedNotPaid = N3.notes.filter((n) => inC(OWE, n) && !inC(PAID, n));
  assert(`${id}: exactly one note is inside OWE and outside PAID`, owedNotPaid.length === 1);
  const ans = owedNotPaid[0]?.t.split(' ').pop() ?? '';
  const payNotes = N3.notes.filter((n) => n.t.startsWith('PAY THE')).map((n) => n.t.slice(8));
  assert(`${id}: rushed (just read the notes): three six-letter creditors, a contradiction (${payNotes.join(' ')})`, payNotes.length === 3 && payNotes.every((w) => w.length === 6 && isWord(w)));
  const ringAsPaid = N3.notes.filter((n) => inC(OWE, n) && !inC(N3.ring, n));
  assert(`${id}: rushed (the brown ring taken for PAID) leaves ${ringAsPaid.length} notes owed, a contradiction`, ringAsPaid.length !== 1);
  const secretOwed = N3.notes.filter((n) => inC(OWE, n) && inC(SECRET, n));
  assert(`${id}: the secret circle holds the three family notes`, ['RAVI NO CAR', 'DIVYA NOT CA', 'NILAS FEES'].every((t) => inC(SECRET, N3.notes.find((n) => n.t === t)!)));
  notInStory('notes', 'N3', ['ARTIST']);
  done(id, ans, 'ARTIST', 'region logic: which circles hold a note (a ring stain poses as a circle)',
    `OWE-not-PAID: ${owedNotPaid.map((n) => n.t).join('/')}; ring-as-PAID leaves ${ringAsPaid.length}; OWE and SECRET: ${secretOwed.map((n) => n.t).join('/')}`);
}

/* ===========================================================================================
 * PRACTICE (Chapter 3). Selvam's book clears him.  Answer GHOST in all three; piece NOT SELVAM'S HAND.
 * ======================================================================================== */
// 3 x 5 pixel font (rows top to bottom), used by P1 and, doubled, by P2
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
assert('font: 26 distinct glyphs', new Set(Object.values(FONT).map((g) => g.join('/'))).size === 26);
const glyphOf = (rows5: string[]) => Object.entries(FONT).find(([, g]) => g.join('/') === rows5.join('/'))?.[0];

/* ---- P1 (pick) "The grid": Selvam sized each morning's kolam big (bright tile) or small (dim tile) so
 * that Divya's 3-wide profile grid, newest first, spelled his tag when Wednesday's post sat top left.
 * Today's post (THU) went in at the top left and pushed every tile one place along. */
{
  const id = 'practice/P1';
  const word = 'GHOST';
  // his layout as of Wednesday 6:02, newest first: a blank row, then each letter and a blank row after it
  const plan: string[] = ['...'];
  for (const ch of word) { plan.push(...FONT[ch]); plan.push('...'); }
  plan.pop(); // no blank row after the last (oldest) letter
  const tilesWed = plan.join('').split('').map((c) => c === '#'); // true = big (bright) kolam
  const shown = [true /* THU: today's two loops, a big kolam */, ...tilesWed];
  const readGrid = (tiles: boolean[]) => {
    const g: string[] = [];
    for (let i = 0; i + 3 <= tiles.length; i += 3) g.push(tiles.slice(i, i + 3).map((b) => (b ? '#' : '.')).join(''));
    // split into runs of non-blank rows; each run must be exactly one glyph
    const out: string[] = []; let run: string[] = [];
    for (const r of [...g, '...']) { if (r === '...') { if (run.length) { out.push(run.length === 5 ? (glyphOf(run) ?? '?') : '?'); run = []; } } else run.push(r); }
    return out.join('');
  };
  assert(`${id}: ${tilesWed.length} posts back from Wednesday (${tilesWed.length / 3} rows): about three months, since late September`, tilesWed.length === 90);
  const asShown = readGrid(shown);
  assert(`${id}: the grid as it shows today reads no letters (${asShown})`, !/[A-Z]/.test(asShown));
  // the same holds whatever today's tile looks like (big or small kolam)
  const dimFirst = [false, ...tilesWed];
  assert(`${id}: with today's tile small instead, the grid still reads nothing as shown, and GHOST once it is removed`, !/[A-Z]/.test(readGrid(dimFirst)) && readGrid(dimFirst.slice(1)) === word);
  const fixes: string[] = [];
  for (let i = 0; i < shown.length; i++) { const t = shown.slice(0, i).concat(shown.slice(i + 1)); const r = readGrid(t); if (/^[A-Z]+$/.test(r)) fixes.push(`${i}:${r}`); }
  assert(`${id}: removing one post gives letters only when it is today's (top left): ${fixes.join(' ')}`, fixes.length === 1 && fixes[0] === `0:${word}`);
  // a rusher who only skips the top row, or reads the grid oldest first
  const skipRow = readGrid(shown.slice(3));
  assert(`${id}: rushed (skip the top row) reads no letters (${skipRow})`, !/^[A-Z]+$/.test(skipRow));
  const oldestFirst = readGrid([...shown].reverse());
  assert(`${id}: rushed (oldest first) reads no word (${oldestFirst})`, !isWord(oldestFirst));
  // shifting the other way (as if a post were missing) also fails
  const missing = readGrid([false, ...shown]);
  assert(`${id}: shifting the wrong way reads no letters (${missing})`, !/^[A-Z]+$/.test(missing));
  notInStory('practice', 'P1', ['GHOST']);
  const bright = tilesWed.filter(Boolean).length;
  done(id, fixes[0]?.split(':')[1] ?? '', word, 'mosaic: thumbnails as pixels; one extra post shifts the grid',
    `as shown: ${asShown}; only removal that reads: post 0; ${bright} big / ${tilesWed.length - bright} small kolams; skip-a-row: ${skipRow}`);
}

/* ---- P2 "Ghost letters": each plan page carries one capital drawn only by its drop shadow (architects'
 * shadow lettering). A 45-degree arrow in each page's margin gives the light; two pages were lit from
 * the other side. Letters are the 3x5 font doubled (6 x 10); the shadow is offset one cell. */
{
  const id = 'practice/P2';
  type Bm = Set<string>;
  const big = (ch: string): Bm => { const s = new Set<string>(); FONT[ch].forEach((row, r) => [...row].forEach((c, k) => { if (c === '#') for (const dr of [0, 1]) for (const dk of [0, 1]) s.add(`${2 * r + dr},${2 * k + dk}`); })); return s; };
  const shadow = (ch: string, d: [number, number]): Bm => { const L = big(ch), S = new Set<string>(); for (const p of L) { const [r, c] = p.split(',').map(Number); const q = `${r + d[1]},${c + d[0]}`; if (!L.has(q)) S.add(q); } return S; };
  const same = (a: Bm, b: Bm) => a.size === b.size && [...a].every((p) => b.has(p));
  const readShadow = (S: Bm, d: [number, number]) => Object.keys(FONT).filter((ch) => same(shadow(ch, d), S));
  const DR: [number, number] = [1, 1], DL: [number, number] = [-1, 1]; // light from top left (shadow down-right) / from top right
  const pages = [
    { day: 'SAT', ch: 'G', d: DR }, { day: 'SUN', ch: 'H', d: DL }, { day: 'MON', ch: 'O', d: DR },
    { day: 'TUE', ch: 'S', d: DL }, { day: 'WED', ch: 'T', d: DR }, { day: 'THU', ch: 'E', d: DR },
  ];
  let ans = '', rushed = '', rushedOk = true;
  for (const p of pages) {
    const S = shadow(p.ch, p.d);
    const r = readShadow(S, p.d);
    assert(`${id}: ${p.day}: the shadow, lit as its arrow says, fits exactly one letter (${r.join(',')})`, r.length === 1 && r[0] === p.ch);
    // the black shape on its own is not a letter at any offset
    const asLetter = Object.keys(FONT).filter((ch) => same(big(ch), S));
    assert(`${id}: ${p.day}: the black shape itself is no letter`, asLetter.length === 0);
    if (p.day !== 'THU') {
      ans += r[0];
      const wrong = readShadow(S, DR);
      if (p.d === DL) { rushedOk = rushedOk && !wrong.includes(p.ch); rushed += wrong[0] ?? '?'; } else rushed += r[0];
    }
  }
  assert(`${id}: rushed (every page lit from the top left): the two other pages fit no letter (${rushed})`, rushedOk && rushed.includes('?'));
  const withThu = rushedFails(id, 'Thursday\'s page read too', ans + 'E', 5);
  notInStory('practice', 'P2', ['GHOST']);
  done(id, ans, 'GHOST', 'figure and ground: letters drawn only by their shadows', `${rushed}; ${withThu}`);
}

/* ---- P3 "Pressed through": Selvam presses hard; each loose page carries the faint dent of the letter on
 * the page he wrote before it (it lay underneath). Only the THU page is headed. Floor order as they lie. */
{
  const id = 'practice/P3';
  const floor = [ // letter in pencil, dent (the previous page's letter)
    { l: 'S', dent: 'O' }, { l: 'E', dent: 'T', head: 'THU' }, { l: 'G', dent: 'N' }, { l: 'R', dent: 'A' },
    { l: 'T', dent: 'S' }, { l: 'H', dent: 'G' }, { l: 'O', dent: 'H' },
  ];
  const letters = floor.map((p) => p.l).join('');
  assert(`${id}: every pencil letter is on one page only`, new Set(letters).size === letters.length);
  // walk back from Thursday through the dents
  let cur = floor.find((p) => p.head === 'THU')!; const back: string[] = [];
  for (let k = 0; k < 10; k++) { const prev = floor.filter((p) => p.l === cur.dent); if (prev.length !== 1) break; cur = prev[0]; back.push(cur.l); }
  const ans = back.reverse().join('');
  assert(`${id}: the chain back from THU stops at a page whose dent is no loose page (Friday's, still bound)`, !floor.some((p) => p.l === cur.dent));
  const stray = floor.filter((p) => p.head !== 'THU' && !ans.includes(p.l));
  assert(`${id}: one stray page (an old plan) joins no chain`, stray.length === 1 && !floor.some((p) => p.dent === stray[0].l) && !floor.some((p) => p.l === stray[0].dent));
  const r1 = rushedFails(id, 'floor order, THU and stray dropped', floor.filter((p) => !p.head && p !== stray[0]).map((p) => p.l).join(''), 5);
  const r2 = rushedFails(id, 'chain read from THU backwards', [...ans].reverse().join(''), 5);
  const r3 = rushedFails(id, 'the dents read instead of the pencil', floor.filter((p) => !p.head && p !== stray[0]).map((p) => p.dent).join(''), 5);
  const pool = wordsFromPool(letters, 5);
  assert(`${id}: (a) the seven letters make several five-letter words (${pool.join(' ')})`, pool.length >= 4);
  const n = onlyWordCheck(id, 'pencil letters in floor order', letters, 'GHOST');
  notInStory('practice', 'P3', ['GHOST']);
  done(id, ans, 'GHOST', 'impressions: each page holds the dent of the page before', `${r1}; ${r2}; ${r3}; pool ${pool.length}; hidden ${n}`);
}

/* ===========================================================================================
 * TRACKER (Chapter 4). The financier's box.  T1, T2 answer PILGRIMS; T3 answers 34 (km).
 * ======================================================================================== */

/* ---- T1 (pick) "Keep left": the free app draws one dot every two minutes on the map. Moving dots sit in
 * the left lane (India drives on the left); where the auto stood, dots pile up across the road (GPS error),
 * between two lodges that face each other. He pulls over to his left: the lodge on his left is the stop.
 * Map coordinates in a 300-wide scene, y down. Route: one path from the station stand to the Swamimalai stand. */
const T1 = {
  route: [[150, 480], [150, 390], [55, 390], [55, 250], [205, 250], [205, 320], [255, 320], [255, 70]] as [number, number][],
  // stops: point on the route, lodge 18 units to each side
  stops: [
    { at: [150, 430], left: 'PADMA', right: 'ANBU' }, { at: [95, 390], left: 'INDRA', right: 'KAMAL' },
    { at: [55, 300], left: 'LATHA', right: 'DURGA' }, { at: [110, 250], left: 'GANGA', right: 'VIJAY' },
    { at: [165, 250], left: 'RANI', right: 'ELITE' }, { at: [205, 290], left: 'ISWARYA', right: 'TARA' },
    { at: [230, 320], left: 'MEENA', right: 'OM SAKTHI' }, { at: [255, 150], left: 'SABARI', right: 'BABU' },
  ] as { at: [number, number]; left: string; right: string }[],
  crossing: { at: [55, 350], lodge: 'UMA', side: 'left' }, // railway gate: the pile is a train, not a stop
  passed: [ // lodges the route passes with no pile beside them (and which side of the road they stand)
    { at: [150, 455], name: 'CHITRA', side: 'right' }, { at: [55, 275], name: 'HOTEL ARUN', side: 'left' }, { at: [80, 250], name: 'PONNI', side: 'right' },
    { at: [255, 250], name: 'NALAN', side: 'right' }, { at: [255, 110], name: 'EVEREST', side: 'right' },
  ] as { at: [number, number]; name: string; side: string }[],
};
{
  const id = 'tracker/T1';
  const segOf = (p: [number, number]) => { for (let i = 0; i + 1 < T1.route.length; i++) { const [a, b] = [T1.route[i], T1.route[i + 1]]; const onX = a[0] === b[0] && p[0] === a[0] && p[1] >= Math.min(a[1], b[1]) && p[1] <= Math.max(a[1], b[1]); const onY = a[1] === b[1] && p[1] === a[1] && p[0] >= Math.min(a[0], b[0]) && p[0] <= Math.max(a[0], b[0]); if (onX || onY) return i; } return -1; };
  const dirOf = (i: number) => { const [a, b] = [T1.route[i], T1.route[i + 1]]; return [Math.sign(b[0] - a[0]), Math.sign(b[1] - a[1])] as [number, number]; };
  const leftOf = (d: [number, number]) => [d[1], -d[0]] as [number, number]; // y down: left of (dx,dy) is (dy,-dx)
  const along = (p: [number, number]) => { const i = segOf(p); let s = 0; for (let k = 0; k < i; k++) s += Math.abs(T1.route[k + 1][0] - T1.route[k][0]) + Math.abs(T1.route[k + 1][1] - T1.route[k][1]); return s + Math.abs(p[0] - T1.route[i][0]) + Math.abs(p[1] - T1.route[i][1]); };
  assert(`${id}: every stop, the crossing and every passed lodge sit on the route`, [...T1.stops.map((s) => s.at), T1.crossing.at, ...T1.passed.map((p) => p.at)].every((p) => segOf(p) >= 0));
  assert(`${id}: stops are in route order`, T1.stops.every((s, i) => i === 0 || along(s.at) > along(T1.stops[i - 1].at)));
  // the lodge positions: left lodge at at + 18*left; compute which screen side that is
  const screenSide = (v: [number, number]) => (v[0] < 0 ? 'west' : v[0] > 0 ? 'east' : v[1] < 0 ? 'north' : 'south');
  const sides = T1.stops.map((s) => screenSide(leftOf(dirOf(segOf(s.at)))));
  const ans = T1.stops.map((s) => s.left[0]).join('');
  // no fixed screen rule picks the letters (always the upper sign, the western sign, ...)
  const rules: Record<string, (side: string) => boolean> = {
    'always the west-or-north sign': (s) => s === 'west' || s === 'north', 'always the east-or-south sign': (s) => s === 'east' || s === 'south',
    'always the upper or left sign on screen': (s) => s === 'north' || s === 'west', 'always the lower or right sign': (s) => s === 'south' || s === 'east',
  };
  for (const [name, rule] of Object.entries(rules)) {
    const s = T1.stops.map((st, i) => (rule(sides[i]) ? st.left : st.right)[0]).join('');
    assert(`${id}: (e) ${name} gives ${s}, not the answer`, s !== ans);
  }
  assert(`${id}: (e) the left lodge is not always on the same screen side (${sides.join(' ')})`, new Set(sides).size >= 3);
  // every mix of left and right: only all-left is a word
  const mixes: string[] = []; const rec = (i: number, s: string) => { if (i === T1.stops.length) { if (isWord(s)) mixes.push(s); return; } rec(i + 1, s + T1.stops[i].left[0]); rec(i + 1, s + T1.stops[i].right[0]); };
  rec(0, '');
  assert(`${id}: of the 256 left/right mixes only all-left is a word (${mixes.join(',')})`, mixes.length === 1 && mixes[0] === ans);
  const r1 = rushedFails(id, 'the right-hand lodges', T1.stops.map((s) => s.right[0]).join(''), 8);
  const withGate = [...T1.stops.map((s) => ({ a: along(s.at), c: s.left[0] })), { a: along(T1.crossing.at), c: T1.crossing.lodge[0] }].sort((x, y) => x.a - y.a).map((x) => x.c).join('');
  const r2 = rushedFails(id, 'the railway-gate pile counted as a stop', withGate, 8);
  // all lodges along the route in route order (both sides): the initials shortcut
  const allAlong = [...T1.stops.flatMap((s) => [{ a: along(s.at), c: s.left[0] }, { a: along(s.at) + 0.1, c: s.right[0] }]), { a: along(T1.crossing.at), c: 'U' }, ...T1.passed.map((p) => ({ a: along(p.at), c: p.name[0] }))].sort((x, y) => x.a - y.a).map((x) => x.c).join('');
  const r3 = rushedFails(id, 'every lodge the dots pass', allAlong, 8);
  const pool = wordsFromPool(allAlong, 8);
  assert(`${id}: (a) the signboards' initials make several eight-letter words (${pool.length})`, pool.length >= 3);
  const n = onlyWordCheck(id, 'all signboards in route order', allAlong, 'PILGRIMS');
  const signs = [...T1.stops.flatMap((s) => { const L = leftOf(dirOf(segOf(s.at))); return [{ x: s.at[0] + 18 * L[0], y: s.at[1] + 18 * L[1], c: s.left[0] }, { x: s.at[0] - 18 * L[0], y: s.at[1] - 18 * L[1], c: s.right[0] }]; }),
    ...T1.passed.map((p) => ({ x: p.at[0], y: p.at[1], c: p.name[0] })), { x: T1.crossing.at[0], y: T1.crossing.at[1], c: 'U' }];
  onlyWordCheck(id, 'signboards west to east', [...signs].sort((a, b) => a.x - b.x || a.y - b.y).map((q) => q.c).join(''), 'PILGRIMS');
  onlyWordCheck(id, 'signboards top to bottom', [...signs].sort((a, b) => a.y - b.y || a.x - b.x).map((q) => q.c).join(''), 'PILGRIMS');
  // story: the route never uses the east road (Kulakkarai St) or the south road (Thanjavur); it starts at the station, ends at the stand
  assert(`${id}: the route starts at the station stand (150,480) and ends at the Swamimalai stand (255,70)`, T1.route[0].join() === '150,480' && T1.route[T1.route.length - 1].join() === '255,70');
  notInStory('tracker', 'T1', ['PILGRIMS', 'PILGRIM']);
  done(id, ans, 'PILGRIMS', 'keep left: direction of travel picks the lodge across the road',
    `left sides on screen ${sides.join('/')}; ${r1}; ${r2}; ${r3}; pool ${pool.length}; hidden ${n}`);
}

/* ---- T2 "Half size": the free app shows the trail with no map (tiles not loaded), on its own grid with a
 * scale bar (1 km = 2 squares). The auto's printed town map (on the back of its fare chart) is 1 km = 1 square.
 * Lay the trail on the printed map from the station; stop markers fall on lodges. Map: x east, y north, km. */
const T2 = {
  trailApp: [['N', 4], ['E', 2], ['N', 2], ['E', 4], ['N', 2], ['E', 2], ['N', 6]] as [string, number][],
  stopsApp: [2, 4, 6, 8, 10, 12, 14, 18], // app squares along the trail where the stop marker sits
  roads: [ // printed map streets as polylines (km), the station stand at (0,0)
    [[0, -3], [0, 5]], [[0, 2], [3, 2]], [[1, 0], [1, 5]], [[1, 3], [5, 3]], [[3, 0], [3, 4]], [[2, 4], [5, 4]], [[4, 3], [4, 7]],
    [[0, 0], [4, 0]], [[2, 0], [2, -2]], [[0, 5], [2, 5]],
  ] as [number, number][][],
  lane: [[2, 0], [2, -2]], thanjavur: [[0, 0], [0, -3]],
  lodges: [ // printed lodges at map points
    { p: [0, 1], n: 'PADMA' }, { p: [0, 2], n: 'INDRA' }, { p: [1, 2], n: 'LATHA' }, { p: [1, 3], n: 'GANGA' },
    { p: [2, 3], n: 'RANI' }, { p: [3, 3], n: 'ISWARYA' }, { p: [3, 4], n: 'MEENA' }, { p: [4, 5], n: 'SABARI' },
    { p: [0, 3], n: 'ANBU' }, { p: [0, 4], n: 'KAMAL' }, { p: [2, 2], n: 'DURGA' }, { p: [1, 4], n: 'ELITE' },
    { p: [4, 4], n: 'TARA' }, { p: [4, 6], n: 'OM SAKTHI' }, { p: [4, 7], n: 'SWAMIMALAI STAND' }, { p: [2, 0], n: 'VIJAY' }, { p: [3, 1], n: 'BABU' }, { p: [0, -1], n: 'UMA' },
  ] as { p: [number, number]; n: string }[],
};
{
  const id = 'tracker/T2';
  const edges = new Set<string>();
  const key = (a: [number, number], b: [number, number]) => [a.join(','), b.join(',')].sort().join('|');
  for (const pl of T2.roads) for (let i = 0; i + 1 < pl.length; i++) {
    const [a, b] = [pl[i], pl[i + 1]]; const dx = Math.sign(b[0] - a[0]), dy = Math.sign(b[1] - a[1]); let p = [...a] as [number, number];
    while (p[0] !== b[0] || p[1] !== b[1]) { const q: [number, number] = [p[0] + dx, p[1] + dy]; edges.add(key(p, q)); p = q; }
  }
  const D: Record<string, [number, number]> = { N: [0, 1], S: [0, -1], E: [1, 0], W: [-1, 0] };
  // walk the trail at a scale (map km per app square) from the station; return the visited half-km points or null
  const walk = (scale: number) => {
    const pts: [number, number][] = [[0, 0]]; let p: [number, number] = [0, 0];
    for (const [d, n] of T2.trailApp) { const len = n * scale; if (len !== Math.round(len)) return null; for (let k = 0; k < len; k++) { const q: [number, number] = [p[0] + D[d][0], p[1] + D[d][1]]; if (!edges.has(key(p, q))) return null; pts.push(q); p = q; } }
    return pts;
  };
  const fits = [0.25, 0.5, 1, 2].filter((s) => walk(s));
  assert(`${id}: from the station the trail fits the printed streets only at half size (${fits.join(',')})`, fits.length === 1 && fits[0] === 0.5);
  // how far the full-size trail gets before it leaves the streets
  let p: [number, number] = [0, 0], ok = 0;
  outer: for (const [d, n] of T2.trailApp) for (let k = 0; k < n; k++) { const q: [number, number] = [p[0] + D[d][0], p[1] + D[d][1]]; if (!edges.has(key(p, q))) break outer; ok++; p = q; }
  assert(`${id}: rushed (full size) runs ${ok} km up the north road, then off the streets: impossible`, ok >= 4 && ok < 20);
  const pts = walk(0.5)!;
  const stopPts = T2.stopsApp.map((s) => pts[s / 2]);
  const ans = stopPts.map((q) => { const l = T2.lodges.filter((x) => x.p[0] === q[0] && x.p[1] === q[1]); assert(`${id}: one lodge at stop ${q.join(',')}`, l.length === 1); return l[0]?.n[0] ?? '?'; }).join('');
  const onPath = T2.lodges.filter((l) => pts.some((q) => q[0] === l.p[0] && q[1] === l.p[1]));
  const r1 = rushedFails(id, 'every lodge the half-size trail passes', pts.map((q) => T2.lodges.find((l) => l.p[0] === q[0] && l.p[1] === q[1])?.n[0] ?? '').join(''), 8);
  const laneKeys = new Set([key([2, 0], [2, -1]), key([2, -1], [2, -2])]), thKeys = new Set([key([0, 0], [0, -1]), key([0, -1], [0, -2]), key([0, -2], [0, -3])]);
  assert(`${id}: the trail never uses Kulakkarai St or the Thanjavur road`, pts.every((q, i) => i === 0 || (!laneKeys.has(key(pts[i - 1], q)) && !thKeys.has(key(pts[i - 1], q)))));
  const allInit = T2.lodges.map((l) => l.n[0]).join('');
  const pool = wordsFromPool(allInit, 8).length;
  assert(`${id}: (a) the map's lodge initials make several eight-letter words (${pool})`, pool >= 3);
  const byX = [...T2.lodges].sort((a, b) => a.p[0] - b.p[0] || b.p[1] - a.p[1]).map((l) => l.n[0]).join('');
  const byY = [...T2.lodges].sort((a, b) => b.p[1] - a.p[1] || a.p[0] - b.p[0]).map((l) => l.n[0]).join('');
  const n1 = onlyWordCheck(id, 'lodges west to east', byX, 'PILGRIMS'), n2 = onlyWordCheck(id, 'lodges north to south', byY, 'PILGRIMS');
  notInStory('tracker', 'T2', ['PILGRIMS', 'PILGRIM']);
  done(id, ans, 'PILGRIMS', 'scale: lay a mapless trail on a printed map at half size',
    `fits only at x0.5; full size dies after ${ok} km; ${onPath.length} lodges on the path; ${r1}; pool ${pool}; hidden ${n1}/${n2}`);
}

/* ---- T3 "Every trip comes back": the free app draws each drive as its own thin line beside the others
 * (like strands of a rope). Count strands on each 1-km stretch. Every junction has an even number of strand
 * ends except where the night began (the station) and where it ended (the Swamimalai stand). Answer: km. */
const T3 = {
  // stretches between milestones (all 1 km), with strand counts as drawn
  strands: {
    'STN-N1': 4, 'N1-N2': 4, 'N2-N3': 4, 'N3-N4': 2, 'STN-W1': 3, 'W1-FORK': 3, 'FORK-R3': 4, 'R3-R4': 2,
    'FORK-S3': 3, 'S3-S4': 3, 'S4-S5': 1, 'S5-STAND': 1, 'STN-E1': 0, 'E1-LANE': 0, 'STN-S1': 0, 'S1-THJ': 0,
  } as Record<string, number>,
  route: ['STN', 'N1', 'N2', 'N3', 'N4', 'N3', 'N2', 'N1', 'STN', 'W1', 'FORK', 'R3', 'FORK', 'S3', 'S4', 'S3', 'FORK', 'W1', 'STN', 'N1', 'N2', 'N3', 'N2', 'N1', 'STN', 'W1', 'FORK', 'R3', 'R4', 'R3', 'FORK', 'S3', 'S4', 'S5', 'STAND'],
};
{
  const id = 'tracker/T3';
  const deg = new Map<string, number>();
  for (const [e, n] of Object.entries(T3.strands)) for (const v of e.split('-')) deg.set(v, (deg.get(v) ?? 0) + n);
  const odd = [...deg].filter(([, d]) => d % 2 === 1).map(([v]) => v).sort();
  assert(`${id}: only the station and the Swamimalai stand have an odd number of strand ends (${odd.join(',')})`, odd.join() === 'STAND,STN');
  // the route uses each strand exactly once (so the drawing is consistent with one night's driving)
  const used = new Map<string, number>();
  for (let i = 0; i + 1 < T3.route.length; i++) { const [a, b] = [T3.route[i], T3.route[i + 1]]; const k = T3.strands[`${a}-${b}`] !== undefined ? `${a}-${b}` : `${b}-${a}`; used.set(k, (used.get(k) ?? 0) + 1); }
  assert(`${id}: one night's route uses every strand exactly once`, Object.entries(T3.strands).every(([k, n]) => (used.get(k) ?? 0) === n));
  const km = Object.values(T3.strands).reduce((a, b) => a + b, 0);
  assert(`${id}: total strands x 1 km = 34`, km === 34);
  const roads = Object.values(T3.strands).filter((n) => n > 0).length;
  const allBack = km + 6; // a rusher who assumes he drove home again (every trip comes back): +6 km STAND to STN
  const once = roads;     // a rusher who counts each road once
  assert(`${id}: rushed readings give other numbers (each road once ${once}; drove home too ${allBack}); neither is 34`, once !== 34 && allBack !== 34);
  assert(`${id}: Kulakkarai St and the Thanjavur road carry no strand`, T3.strands['E1-LANE'] === 0 && T3.strands['STN-E1'] === 0 && T3.strands['S1-THJ'] === 0);
  assert(`${id}: 34 km is far short of Thanjavur and back (2 x 40 km)`, km < 80);
  notInStory('tracker', 'T3', ['34']);
  done(id, String(km), '34', 'parity: every trip out comes back except the last', `odd ends ${odd.join(',')}; each road once ${once}; drove home ${allBack}`);
}

/* ------------------------------------------------------------------------------ summary */
console.log('\nTWO LOOPS v9, designer B (notes, practice, tracker)\n');
for (const r of rows) console.log(`${r.id.padEnd(13)} ${r.answer.padEnd(9)} ${r.trick}\n${' '.repeat(23)}${r.info}`);
console.log(failed ? '\nSOME CHECKS FAILED' : '\nALL CHECKS PASS');
process.exit(failed ? 1 : 0);
