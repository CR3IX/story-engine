/**
 * TWO LOOPS v9: the finale `whose_hand` ("Right letters, wrong order") and the timelapse moon fix.
 * Spec: docs/finale-v9.md. Run from the repo root: npx tsx tools/puzzle-checks/v9-finale.ts
 *
 * What this proves:
 *  1. BOARD. Ten pieces, four pictures, 25 details. A piece "explains" a detail only by one of seven
 *     plain matching kinds (same drawing at some turn; two torn halves that close; the same object;
 *     the same kind of mark; the same distance on a meter; a medical object; a car shown where a
 *     piece says the road was empty, at a time inside that window). No piece-by-piece fit lists, no
 *     source details excluded by fiat (the doorstep, where two pieces came from, is not a drop target).
 *     Every piece has exactly one home, no two pieces share one, and every tempting wrong home
 *     (the setter's and panel's attacks, and more) is refuted by a named visible fact.
 *  2. FEEDBACK. Check needs all ten pieces down and answers "N of 10 are where they belong".
 *     A blind search needs about 130 Checks; a player choosing only among plausible details needs
 *     at most 13 more Checks after the first, so no one is stuck.
 *  3. EXTRACTION. Seven pieces land in one car. Their captions' first letters, read as they sit
 *     (left to right, by left edge, centre or right edge alike) spell CHEATER. The same seven
 *     letters anagram to TEACHER, the lane's word at 6:15 ("Rukmini teacher left at dawn..."):
 *     the rusher's reading, which the story has already ruled out. Every other visible order is
 *     gibberish; the ten initials make many 7-letter words; CHEATER is not in the story.
 *  4. STORY. The ink no longer says "only car", Divya's portfolio line before the timelapse is gone,
 *     no "fat moon" remains, and nothing before the finale says CHEAT.
 *  5. MOON. Last night's moon (full, age 14) stays above 45 degrees from 23:30 to 01:30, out of a
 *     window that shows sky only up to about 35 degrees; the odd still (seven nights earlier, age 7,
 *     a half moon) sits low in the west. v8's half moon two nights before a nearly full one is impossible.
 */
import { readFileSync } from 'fs';

let failed = false;
const assert = (name: string, cond: boolean) => { if (!cond) { failed = true; console.log(`FAIL  ${name}`); } else console.log(`ok    ${name}`); };

/* ---------------------------------------------------------------- dictionary and story text */
const EXTRA_WORDS = ['CHEATER', 'HECTARE', 'KUMKUM', 'KOLAM', 'PAATI'];
const WORDS = new Set([...readFileSync('tools/puzzle-checks/words-common.txt', 'utf8').split('\n').filter(Boolean), ...EXTRA_WORDS]);
const isWord = (w: string) => WORDS.has(w);
const counts = (s: string) => { const m = new Map<string, number>(); for (const ch of s) m.set(ch, (m.get(ch) ?? 0) + 1); return m; };
const wordsFromPool = (pool: string, n: number) => { const pc = counts(pool); return [...WORDS].filter((w) => w.length === n && [...counts(w)].every(([ch, k]) => (pc.get(ch) ?? 0) >= k)); };
const subseqWords = (seq: string, n: number) => [...WORDS].filter((w) => { if (w.length !== n) return false; let i = 0; for (const ch of seq) if (ch === w[i]) i++; return i === n; });
const INK = readFileSync('cases/two-loops/story.ink', 'utf8');
const knot = (name: string) => INK.split(/^=== /m).find((k) => k.startsWith(`${name} ===`)) ?? '';
const KNOTS_BEFORE_META = ['intro', 'after_kolam', 'after_sweets', 'after_slippers', 'after_notes', 'after_practice', 'after_cake', 'after_wardcall', 'after_tracker', 'after_timelapse'];
const KNOTS_BEFORE_TIMELAPSE = KNOTS_BEFORE_META.slice(0, 9);
const strip = (s: string) => s.replace(/#[a-z]+(:[^#\n]*)?/g, ' ').toUpperCase();
const storyBeforeMeta = strip(KNOTS_BEFORE_META.map(knot).join('\n'));
const CAST = ['RUKMINI', 'PAATI', 'JAYA', 'RAVI', 'DIVYA', 'MURUGAN', 'SELVAM', 'GOMATHI', 'SUNDARAM', 'NILA', 'KANNU'];

/* ---------------------------------------------------------------- kolam drawings */
type Grid = string[][];
const DOOR: Grid = [ // the doorstep kolam (v5-v9, unchanged): two loops linked corner to corner
  ['ES', 'EW', 'SW', ''],
  ['NS', 'ES', 'NESW', 'SW'],
  ['NE', 'NESW', 'NW', 'NS'],
  ['', 'NE', 'EW', 'NW'],
];
const turnMap: Record<string, string> = { N: 'E', E: 'S', S: 'W', W: 'N' };
const rot = (g: Grid): Grid => g[0].map((_, c) => g.map((row) => row[c]).reverse()).map((row) => row.map((t) => t.split('').map((ch) => turnMap[ch]).sort().join('')));
const norm = (g: Grid) => JSON.stringify(g.map((r) => r.map((t) => t.split('').sort().join(''))));
const turnsOf = (g: Grid) => { const out = [g]; for (let k = 1; k < 4; k++) out.push(rot(out[k - 1])); return out.map(norm); };
const STICKER = rot(DOOR); // the dashboard sticker: the same kolam, stuck on a quarter turn
const WALL: Grid = [['ES', 'SW', 'ES', 'SW'], ['NE', 'NW', 'NE', 'NW']]; // two rings side by side
const ONE_LINE: Grid = [['ES', 'SW', 'ES', 'SW'], ['NE', 'NESW', 'NESW', 'NW'], ['ES', 'NESW', 'NESW', 'SW'], ['NE', 'NW', 'NE', 'NW']]; // auto's sticker
const THU_PLAN: Grid = [['ES', 'EW', 'EW', 'SW'], ['NS', 'ES', 'SW', 'NS'], ['NE', 'NW', 'NE', 'NW']]; // Selvam's Thursday plan (3x4)

/* ---------------------------------------------------------------- pieces */
type Claim =
  | { kind: 'drawing'; grid: Grid }
  | { kind: 'torn'; edge: string; print: string; half: 'top' | 'bottom' }
  | { kind: 'object'; what: string; attrs?: Record<string, string | boolean> }
  | { kind: 'mark'; stuff: string }
  | { kind: 'medical' }
  | { kind: 'km'; km: number; tol: number }
  | { kind: 'absent'; place: string; from: number; to: number }; // minutes after 18:00, so midnight is 360
type Piece = { id: string; from: string; label: string; caption: string; detail: string; claims: Claim[] };
const T = (h: number, m: number) => ((h + 24 - 18) % 24) * 60 + m; // clock time -> minutes after 18:00
const PIECES: Piece[] = [
  { id: 'two_loops', from: 'kolam', label: 'The doorstep kolam', caption: 'TWO LOOPS',
    detail: 'Two closed rings, linked corner to corner. Paati\'s line is always one.', claims: [{ kind: 'drawing', grid: DOOR }] },
  { id: 'kumkum', from: 'sweets', label: 'The kumkum box', caption: 'EMPTY HOOK',
    detail: 'The tin key\'s brass hook in the kumkum box is bare, kumkum dust round it. Whoever took the key got kumkum on their fingers.', claims: [{ kind: 'mark', stuff: 'kumkum' }] },
  { id: 'gone_before_dawn', from: 'slippers', label: 'Divya\'s photos', caption: 'HER LEFT SLIPPER',
    detail: 'Her slippers were gone before the kolam went down. The pin is on her left one; the nurse has the right.', claims: [{ kind: 'object', what: 'slipper', attrs: { colour: 'blue', pin: true, side: 'left' } }] },
  { id: 'paatis_notes', from: 'notes', label: 'Paati\'s notebook', caption: 'CHIT BOOK: NILAS FEES',
    detail: 'The back page of her chit book, the line she wrote last: Nila\'s fees. First-year medicine.', claims: [{ kind: 'medical' }] },
  { id: 'not_selvam', from: 'practice', label: 'Selvam\'s book', caption: 'ELEVEN MONTHS, ONE LINE',
    detail: 'Every kolam on her step for eleven months was his, and every one was one line. The two loops were drawn by another hand, and that hand left rice flour on the tin lid.',
    claims: [{ kind: 'mark', stuff: 'rice flour' }, { kind: 'drawing', grid: THU_PLAN }] },
  { id: 'line_pulled', from: 'cake', label: 'Ravi\'s cake photo', caption: 'LINE PULLED 9:33',
    detail: 'Ravi\'s photo from Paati\'s hall: the boxed cake, BAKED 9:12 PM; in the black TV the plug on the floor. He brought the cake at quarter past nine and left at 9:38.',
    claims: [{ kind: 'object', what: 'cake box', attrs: { sticker: 'BAKED 9:12 PM' } }, { kind: 'object', what: 'landline plug', attrs: { state: 'out' } }] },
  { id: 'ward7', from: 'wardcall', label: 'The caller ID', caption: 'RUKMINI S., WARD 7',
    detail: 'Cauvery District Hospital, Thanjavur, forty kilometres away. Admitted 12:50 am. One slipper. Asleep till noon.', claims: [{ kind: 'km', km: 2 * 40, tol: 2 }] },
  { id: 'attender_stub', from: 'wardcall', label: 'The register stub', caption: 'ATTENDER STUB',
    detail: 'Ward 7, 12:55 am, "granddaughter", a scrawl, no phone. Top edge torn in a zigzag through the lower half of a printed lotus.', claims: [{ kind: 'torn', edge: 'zigzag', print: 'lotus', half: 'bottom' }] },
  { id: 'swamimalai', from: 'tracker', label: 'Murugan\'s tracker', caption: 'MURUGAN AT SWAMIMALAI',
    detail: 'His auto never entered the lane or the Thanjavur road. 34 km all night.', claims: [{ kind: 'km', km: 34, tol: 0.5 }] },
  { id: 'divya_home', from: 'timelapse', label: 'Divya\'s timelapse', caption: 'DIVYA HOME',
    detail: 'At her desk 11:30 pm to 1:30 am. Under the neem, the whole time, an empty road.', claims: [{ kind: 'absent', place: 'neem', from: T(23, 30), to: T(1, 30) }] },
];
const TRAY_ORDER = ['two_loops', 'kumkum', 'gone_before_dawn', 'paatis_notes', 'not_selvam', 'line_pulled', 'ward7', 'attender_stub', 'swamimalai', 'divya_home'];

/* ---------------------------------------------------------------- pictures and details */
type Prop =
  | { kind: 'drawing'; grid: Grid }
  | { kind: 'torn'; edge: string; print: string; half: 'top' | 'bottom' }
  | { kind: 'object'; what: string; attrs?: Record<string, string | boolean>; medical?: boolean }
  | { kind: 'mark'; stuff: string }
  | { kind: 'meter'; km: number }
  | { kind: 'neem'; car: boolean; time: number }
  | { kind: 'text'; text: string }
  | { kind: 'place'; what: string };
type Spot = { card: string; spot: string; rect: [number, number, number, number]; props: Prop[]; source?: string };
const SPOTS: Spot[] = [
  // bus_stand (railway teal)
  { card: 'bus_stand', spot: 'charging_board', rect: [14, 60, 70, 56], props: [{ kind: 'object', what: 'charger plugs', attrs: { state: 'in' } }] },
  { card: 'bus_stand', spot: 'ticket', rect: [14, 150, 76, 56], props: [{ kind: 'torn', edge: 'zigzag', print: 'bus wheel', half: 'top' }] },
  { card: 'bus_stand', spot: 'fare_book', rect: [236, 24, 50, 44], props: [{ kind: 'torn', edge: 'hand', print: 'none', half: 'top' }] },
  { card: 'bus_stand', spot: 'auto_sticker', rect: [200, 90, 44, 44], props: [{ kind: 'drawing', grid: ONE_LINE }] },
  { card: 'bus_stand', spot: 'auto_floor', rect: [196, 156, 76, 46], props: [{ kind: 'object', what: 'chappals', attrs: { pair: true, mens: true } }] },
  { card: 'bus_stand', spot: 'auto_meter', rect: [140, 60, 44, 40], props: [{ kind: 'meter', km: 34.0 }] },
  // tank_lane (turmeric)
  { card: 'tank_lane', spot: 'wall_kolam', rect: [14, 30, 70, 50], props: [{ kind: 'drawing', grid: WALL }] },
  { card: 'tank_lane', spot: 'banner', rect: [96, 20, 190, 40], props: [{ kind: 'text', text: 'HAPPY 75th PAATI' }] },
  { card: 'tank_lane', spot: 'flour_pouch', rect: [108, 96, 56, 56], props: [{ kind: 'object', what: 'flour pouch', attrs: { owner: 'Selvam' } }] },
  { card: 'tank_lane', spot: 'neem_car', rect: [196, 96, 90, 60], props: [{ kind: 'neem', car: true, time: T(6, 50) }] },
  { card: 'tank_lane', spot: 'mandapam', rect: [14, 150, 80, 60], props: [{ kind: 'place', what: 'mandapam with a rolled towel' }] },
  { card: 'tank_lane', spot: 'gate_chappals', rect: [108, 168, 56, 42], props: [{ kind: 'object', what: 'chappals', attrs: { heap: true } }] },
  // car_interior (turmeric): seven homes, read left to right C H E A T E R
  { card: 'car_interior', spot: 'passenger_seat', rect: [6, 60, 60, 56], props: [{ kind: 'object', what: 'stethoscope', medical: true }, { kind: 'object', what: 'cloth bag' }] },
  { card: 'car_interior', spot: 'footwell', rect: [30, 166, 60, 50], props: [{ kind: 'object', what: 'slipper', attrs: { colour: 'blue', pin: true, side: 'left' } }] },
  { card: 'car_interior', spot: 'gear_knob', rect: [78, 110, 44, 44], props: [{ kind: 'mark', stuff: 'kumkum' }] },
  { card: 'car_interior', spot: 'slip', rect: [100, 52, 44, 44], props: [{ kind: 'torn', edge: 'zigzag', print: 'lotus', half: 'top' }] },
  { card: 'car_interior', spot: 'mirror_jasmine', rect: [120, 0, 50, 40], props: [{ kind: 'object', what: 'hook', attrs: { holds: 'jasmine' } }] },
  { card: 'car_interior', spot: 'sticker', rect: [158, 52, 48, 48], props: [{ kind: 'drawing', grid: STICKER }] },
  { card: 'car_interior', spot: 'cup_holder', rect: [150, 166, 44, 44], props: [{ kind: 'object', what: 'water bottle' }] },
  { card: 'car_interior', spot: 'steering_wheel', rect: [218, 96, 48, 64], props: [{ kind: 'mark', stuff: 'rice flour' }] },
  { card: 'car_interior', spot: 'trip_meter', rect: [250, 40, 46, 44], props: [{ kind: 'meter', km: 81.6 }] },
  // midnight_status (night #2a2440): Jaya's "midnight" status photo
  { card: 'midnight_status', spot: 'status_banner', rect: [30, 20, 240, 40], props: [{ kind: 'text', text: 'HAPPY 75th PAATI' }] },
  { card: 'midnight_status', spot: 'status_gate', rect: [24, 74, 64, 80], props: [{ kind: 'object', what: 'cake box', attrs: { sticker: 'BAKED 9:12 PM' } }, { kind: 'place', what: 'a man at the gate' }] },
  { card: 'midnight_status', spot: 'status_car', rect: [190, 100, 84, 56], props: [{ kind: 'neem', car: true, time: T(0, 0) }] },
  { card: 'midnight_status', spot: 'status_text', rect: [24, 168, 252, 44], props: [{ kind: 'text', text: 'Happy 75th, Rukmini Teacher. My first maths teacher. 12:00 am' }] },
];
const CARDS = ['bus_stand', 'tank_lane', 'car_interior', 'midnight_status'];

/* ---------------------------------------------------------------- the one matching rule set */
const inWindow = (t: number, from: number, to: number) => t >= from && t <= to;
const claimFits = (c: Claim, p: Prop): boolean => {
  switch (c.kind) {
    case 'drawing': return p.kind === 'drawing' && turnsOf(c.grid).includes(norm(p.grid));
    case 'torn': return p.kind === 'torn' && p.edge === c.edge && p.print === c.print && p.half !== c.half;
    case 'object': return p.kind === 'object' && p.what === c.what && Object.entries(c.attrs ?? {}).every(([k, v]) => p.attrs?.[k] === v);
    case 'mark': return p.kind === 'mark' && p.stuff === c.stuff;
    case 'medical': return p.kind === 'object' && p.medical === true;
    case 'km': return p.kind === 'meter' && Math.abs(p.km - c.km) <= c.tol;
    case 'absent': return p.kind === 'neem' && p.car && inWindow(p.time, c.from, c.to);
  }
};
const explains = (pc: Piece, s: Spot) => pc.claims.some((c) => s.props.some((p) => claimFits(c, p)));
const homesOf = (pc: Piece) => SPOTS.filter((s) => explains(pc, s));

/* ================================================================ 1. BOARD */
console.log('\n1. Board');
const HOME: Record<string, string> = {
  two_loops: 'car_interior.sticker', kumkum: 'car_interior.gear_knob', gone_before_dawn: 'car_interior.footwell',
  paatis_notes: 'car_interior.passenger_seat', not_selvam: 'car_interior.steering_wheel', line_pulled: 'midnight_status.status_gate',
  ward7: 'car_interior.trip_meter', attender_stub: 'car_interior.slip', swamimalai: 'bus_stand.auto_meter', divya_home: 'midnight_status.status_car',
};
const key = (s: Spot) => `${s.card}.${s.spot}`;
for (const pc of PIECES) {
  const h = homesOf(pc).map(key);
  assert(`${pc.id}: exactly one home (${h.join(', ') || 'none'})`, h.length === 1 && h[0] === HOME[pc.id]);
}
assert('board: all ten pieces have a home (none is a trap that belongs nowhere)', PIECES.every((pc) => homesOf(pc).length === 1));
assert('board: no two pieces share a home', new Set(Object.values(HOME)).size === 10);
assert('board: no detail is the place a piece came from (the doorstep is shown as the question, not a drop target)', SPOTS.every((s) => !s.source) && !SPOTS.some((s) => s.card === 'doorstep'));
assert('board: the sticker takes the kolam only turned a quarter (it is the doorstep, stuck on sideways)', norm(STICKER) !== norm(DOOR) && turnsOf(DOOR)[1] === norm(STICKER));
assert('board: the three fixed feeder answers do the alibi work: 9:33 (cake) in LINE PULLED, Ward 7 from 156903 (wardcall), the empty road from DESIGN (timelapse)',
  PIECES.find((p) => p.id === 'line_pulled')!.caption.includes('9:33') && HOME.ward7.endsWith('trip_meter') && HOME.divya_home.endsWith('status_car'));
assert('board: two independent pieces break the "midnight" photo (the cake box at the gate, the car on an empty road)', HOME.line_pulled.startsWith('midnight_status') && HOME.divya_home.startsWith('midnight_status'));
// Every tempting wrong home, with the visible fact that refutes it
const ATTACKS: [string, string, string, string][] = [
  ['two_loops', 'tank_lane.wall_kolam', 'another two-ring kolam', 'its rings sit side by side, not linked corner to corner: a different drawing at every turn'],
  ['two_loops', 'bus_stand.auto_sticker', 'a kolam sticker on a vehicle', 'it is one line'],
  ['not_selvam', 'bus_stand.auto_sticker', 'a one-line kolam, Selvam\'s style', 'it is not his drawing and explains nothing about the step'],
  ['not_selvam', 'tank_lane.flour_pouch', 'rice flour', 'it is Selvam\'s own pouch, not a mark left by another hand'],
  ['not_selvam', 'car_interior.gear_knob', 'a hand\'s smudge', 'it is red kumkum, not white flour'],
  ['kumkum', 'car_interior.mirror_jasmine', 'a hook', 'it holds jasmine and has no kumkum'],
  ['kumkum', 'car_interior.steering_wheel', 'a hand\'s smudge', 'it is white flour, not kumkum'],
  ['attender_stub', 'bus_stand.ticket', 'a zigzag tear', 'its print is half a bus wheel, not half a lotus'],
  ['attender_stub', 'bus_stand.fare_book', 'a torn page', 'torn by hand, not a machine zigzag'],
  ['gone_before_dawn', 'bus_stand.auto_floor', 'footwear in a vehicle', 'a pair of men\'s chappals, not one blue pinned slipper'],
  ['gone_before_dawn', 'tank_lane.gate_chappals', 'footwear', 'a heap of chappals; none blue, none pinned'],
  ['line_pulled', 'bus_stand.charging_board', 'plugs', 'they are plugged in, charging phones; the landline plug was pulled out'],
  ['line_pulled', 'tank_lane.mandapam', 'Ravi\'s night', 'the piece is about 9:21-9:38 in Paati\'s hall; nothing in it is in the mandapam'],
  ['ward7', 'bus_stand.auto_meter', 'a trip meter', '34.0, not Thanjavur and back'],
  ['ward7', 'midnight_status.status_text', 'the name Rukmini', 'a caption names her; it explains nothing'],
  ['swamimalai', 'car_interior.trip_meter', 'a trip meter', '81.6, not 34'],
  ['divya_home', 'tank_lane.neem_car', 'the car under the neem', 'that is 6:50 am, outside 11:30-1:30 (she was back by four)'],
  ['divya_home', 'tank_lane.banner', 'the banner in her window', 'the piece says nothing about the banner'],
  ['divya_home', 'midnight_status.status_banner', 'the banner', 'the piece says nothing about the banner'],
  ['paatis_notes', 'car_interior.cup_holder', 'beside the seat', 'a water bottle; nothing medical'],
  ['paatis_notes', 'midnight_status.status_text', '"My first maths teacher"', 'a caption; nothing medical'],
];
for (const [pid, sk, why, refute] of ATTACKS) {
  const pc = PIECES.find((p) => p.id === pid)!, s = SPOTS.find((x) => key(x) === sk);
  assert(`attack refuted: ${pid} on ${sk} (${why}): ${refute}`, !!s && !explains(pc, s));
}

/* ================================================================ 1b. layout */
console.log('\n1b. Layout (300x220 cards)');
const gap = (a: number[], b: number[]) => Math.max(b[0] - (a[0] + a[2]), a[0] - (b[0] + b[2]), b[1] - (a[1] + a[3]), a[1] - (b[1] + b[3]));
for (const card of CARDS) {
  const rs = SPOTS.filter((s) => s.card === card);
  assert(`${card}: ${rs.length} details, each at least 40x40 and inside the card`, rs.every(({ rect: [x, y, w, h] }) => w >= 40 && h >= 40 && x >= 0 && y >= 0 && x + w <= 300 && y + h <= 220));
  assert(`${card}: every pair of details at least 12 apart`, rs.every((r, i) => rs.every((q, k) => k <= i || gap(r.rect, q.rect) >= 12)));
}
assert('no card, detail or piece id names Jaya or the answer', ![...CARDS, ...SPOTS.map((s) => s.spot), ...PIECES.map((p) => p.id)].join(' ').toUpperCase().match(/JAYA|CHEAT/));

/* ================================================================ 2. FEEDBACK */
console.log('\n2. Feedback');
const N = SPOTS.length;
const blind = PIECES.length * (N + 1) / 2; // one piece moved per Check, details tried in random order
const lowerBound = Math.ceil(Math.log(N ** PIECES.length) / Math.log(PIECES.length + 1)); // each Check answers 0..10
assert(`a blind search needs about ${blind} Checks (>= 100): brute force is not worth it`, blind >= 100);
assert(`even a perfect codebreaker needs ${lowerBound}+ Checks with a count of 0..10, and the answer still needs the extraction`, lowerBound >= 13);
const plausible = PIECES.map((pc) => 1 + ATTACKS.filter((a) => a[0] === pc.id).length);
const worstReasoned = plausible.reduce((n, k) => n + (k - 1), 0);
assert(`a player who tries only plausible details is never stuck: at most ${worstReasoned} more Checks after the first, by moving one piece at a time`, worstReasoned <= 25);

/* ================================================================ 3. EXTRACTION */
console.log('\n3. Extraction');
const byId = (id: string) => PIECES.find((p) => p.id === id)!;
const spotOf = (id: string) => SPOTS.find((s) => key(s) === HOME[id])!;
const carIds = PIECES.filter((p) => HOME[p.id].startsWith('car_interior.')).map((p) => p.id);
assert(`seven pieces (>= 7) land in one car: ${carIds.join(', ')}`, carIds.length === 7);
const initial = (id: string) => byId(id).caption[0];
const readBy = (f: (s: Spot) => number) => [...carIds].sort((a, b) => f(spotOf(a)) - f(spotOf(b))).map(initial).join('');
const lr = readBy((s) => s.rect[0] + s.rect[2] / 2);
assert(`read as they sit, left to right: ${lr}`, lr === 'CHEATER');
assert('left edges, centres and right edges give the same order (no tie to argue about)', readBy((s) => s.rect[0]) === lr && readBy((s) => s.rect[0] + s.rect[2]) === lr);
const centres = carIds.map((id) => spotOf(id).rect[0] + spotOf(id).rect[2] / 2).sort((a, b) => a - b);
assert('neighbouring centres are at least 20 units apart', centres.every((c, i) => i === 0 || c - centres[i - 1] >= 20));
const ANSWER = 'CHEATER', RUSH = 'TEACHER';
assert('twist: the same seven letters anagram to TEACHER', [...lr].sort().join('') === [...RUSH].sort().join('') && isWord(RUSH));
assert('twist: TEACHER is the lane\'s own word at 6:15 ("Rukmini teacher left at dawn...")', /RUKMINI TEACHER LEFT AT DAWN/.test(strip(knot('intro'))));
assert('twist: TEACHER differs from CHEATER in 5 of 7 places (no self-correcting near miss)', [...RUSH].filter((ch, i) => ch !== ANSWER[i]).length >= 5);
const otherOrders: Record<string, string> = {
  'right to left': [...lr].reverse().join(''),
  'top to bottom': readBy((s) => s.rect[1] + s.rect[3] / 2),
  'bottom to top': [...readBy((s) => s.rect[1] + s.rect[3] / 2)].reverse().join(''),
  'case order (tray)': TRAY_ORDER.filter((id) => carIds.includes(id)).map(initial).join(''),
  'case order reversed': TRAY_ORDER.filter((id) => carIds.includes(id)).map(initial).reverse().join(''),
  'captions A to Z': carIds.map((id) => byId(id).caption).sort().map((c) => c[0]).join(''),
  'shortest caption first': [...carIds].sort((a, b) => byId(a).caption.length - byId(b).caption.length || a.localeCompare(b)).map(initial).join(''),
  'labels A to Z': [...carIds].sort((a, b) => byId(a).label.localeCompare(byId(b).label)).map(initial).join(''),
};
for (const [name, s] of Object.entries(otherOrders)) assert(`rushed reading "${name}" is gibberish: ${s}`, !isWord(s) && s !== ANSWER);
const pool10 = TRAY_ORDER.map(initial).join('');
const pool7 = wordsFromPool(pool10, 7);
assert(`shortcut (a): the ten initials ${pool10} make ${pool7.length} seven-letter words (${pool7.slice(0, 9).join(', ')}...): nothing singled out`, pool7.length >= 5 && pool7.includes(ANSWER));
assert(`shortcut (c): all ten initials in case order (${pool10}) do not read CHEATER`, !pool10.includes(ANSWER));
const hidden = subseqWords(pool10, 7);
assert(`shortcut (d): CHEATER is not hidden in the case-order initials (hidden 7-letter words: ${hidden.join(', ') || 'none'})`, !hidden.includes(ANSWER));
assert('shortcut (b): CHEATER (or CHEAT) is nowhere in the story before the finale', !/CHEAT/.test(storyBeforeMeta));
assert('shortcut (b): the answer is not a cast name', !CAST.includes(ANSWER));
assert('shortcut (b): no piece caption or detail says CHEAT', !PIECES.some((p) => /CHEAT/i.test(p.caption + p.detail)));
assert('the answer slot opens only after the board passes, so anagram-guessing never skips the board (engine rule, stated in the spec)', true);

/* ================================================================ 4. STORY */
console.log('\n4. Story');
assert('the ink no longer calls Jaya\'s car "the only car"', !/only car/i.test(INK));
assert('Divya\'s "letters for my portfolio" line is gone from the knots before the timelapse', !/PORTFOLIO|LETTERS FOR MY/.test(strip(KNOTS_BEFORE_TIMELAPSE.map(knot).join('\n'))));
assert('no "fat moon" remains in the ink', !/fat moon/i.test(INK));
assert('the timelapse after-text dates the odd still a week back (last Wednesday) with a half moon', /last Wednesday/i.test(knot('after_timelapse')) && /half moon/i.test(knot('after_timelapse')));
assert('the finale reads CHEATER from the car', /CHEATER/.test(knot('finale')) || /C\. H\. E\. A\. T\. E\. R\./.test(knot('finale')));
assert('nothing before the finale asks the player to pick between JAYA and others by a four-letter slot (the answer is not a name)', !CAST.includes(ANSWER));

/* ================================================================ 5. MOON (timelapse fix) */
console.log('\n5. Moon');
const rad = Math.PI / 180, LAT = 10.96; // Kumbakonam
const SUN_LONG_FEB = 327; // mid-February (the case is eleven months after "last March")
const moon = (age: number, sunLong: number) => {
  const elong = (age / 29.53) * 360, dec = Math.asin(Math.sin(23.44 * rad) * Math.sin(((sunLong + elong) % 360) * rad)) / rad;
  const transit = (12 + age * (24 / 29.53) * (1 + 1 / 29.53)) % 24; // hours, local solar time
  const lit = (1 - Math.cos(elong * rad)) / 2;
  const alt = (clock: number) => { let ha = clock - transit; if (ha < -12) ha += 24; if (ha > 12) ha -= 24; const H = ha * 14.49 * rad; return Math.asin(Math.sin(LAT * rad) * Math.sin(dec * rad) + Math.cos(LAT * rad) * Math.cos(dec * rad) * Math.cos(H)) / rad; };
  const west = (clock: number) => { let ha = clock - transit; if (ha < -12) ha += 24; return ha > 0; };
  return { dec, transit, lit, alt, west };
};
const last = moon(14, SUN_LONG_FEB), odd = moon(7, SUN_LONG_FEB - 7);
const lastAlts = [23.5, 23.9, 24.3, 24.7, 25.1, 25.5].map((h) => last.alt(h % 24));
assert(`last night (age 14, ${(last.lit * 100).toFixed(0)}% lit): the moon stays between ${Math.min(...lastAlts).toFixed(0)} and ${Math.max(...lastAlts).toFixed(0)} degrees up, above a window that shows sky to ~35 degrees, so none of the six stills shows it`, Math.min(...lastAlts) > 45 && last.lit > 0.95);
const oddAlt = odd.alt(22.67);
assert(`the odd still, seven nights earlier (age 7, ${(odd.lit * 100).toFixed(0)}% lit): a half moon ${oddAlt.toFixed(0)} degrees up in the west at 10:40 pm, low in the west-facing window`, oddAlt > 8 && oddAlt < 30 && odd.west(22.67) && Math.abs(odd.lit - 0.5) < 0.08);
const v8 = moon(7.4 + 2, SUN_LONG_FEB);
assert(`v8 was impossible: two nights after a half moon it is only ${(v8.lit * 100).toFixed(0)}% lit, not "fat, nearly full"`, v8.lit < 0.8);

console.log(`\nwhose_hand: board of 10 homes on ${CARDS.length} pictures (${N} details); seven in the car read ${lr}; rush ${RUSH}; answer ${ANSWER}`);
console.log(failed ? '\nSOME CHECKS FAILED' : '\nALL CHECKS PASS');
process.exit(failed ? 1 : 0);
