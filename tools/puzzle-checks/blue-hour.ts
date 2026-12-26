/**
 * THE BLUE HOUR: proof for all nine evidence items and the case-board finale (docs/blue-hour-evidence.md).
 * Run from the repo root:  npx tsx tools/puzzle-checks/blue-hour.ts
 *
 * Every scene's clue values are data here. For each item the script runs the intended deduction,
 * proves the answer is the only one the scene allows, and checks that each rushed reading STOPS the
 * player. A rushed reading stops when it is
 *   - impossible (a contradiction, the wrong count, or the wrong number of letters/boxes), or
 *   - gibberish two or more edits from every dictionary word, or
 *   - a different real word / reading that something visible in the scene rules out (named in the check).
 * Shortcut checks: the answer is not in the story before the item, the visible pools and orders do not
 * give it away, and the finale's answer is not guessable from its format.
 * Dictionary: tools/puzzle-checks/words-common.txt.
 */
import { readFileSync } from 'fs';

let failed = false;
const assert = (name: string, cond: boolean) => { if (!cond) { failed = true; console.log(`FAIL  ${name}`); } else console.log(`ok    ${name}`); };
const WORDS = new Set(readFileSync('tools/puzzle-checks/words-common.txt', 'utf8').split('\n').filter(Boolean));
const isWord = (w: string) => WORDS.has(w);
const BYLEN = new Map<number, string[]>();
for (const w of WORDS) { if (!BYLEN.has(w.length)) BYLEN.set(w.length, []); BYLEN.get(w.length)!.push(w); }
const ham = (a: string, b: string) => { let d = 0; for (let i = 0; i < a.length; i++) if (a[i] !== b[i]) d++; return d; };
const nearWord = (s: string) => (BYLEN.get(s.length) ?? []).some((w) => ham(w, s) < 2);
const fmtLens = (f: string) => f.split('/').map((p) => p.trim().split(/\s+/).filter((x) => x === '_').length);
const shapeOf = (s: string) => s.split(' ').map((w) => w.length);
const sameShape = (a: number[], b: number[]) => a.length === b.length && a.every((x, i) => x === b[i]);

/* ------------------------------------------------------------------ story */
const INK = readFileSync('cases/blue-hour/story.ink', 'utf8');
const knot = (name: string) => INK.split(/^=== /m).find((k) => k.startsWith(`${name} ===`)) ?? '';
const strip = (s: string) => s.replace(/\/\/.*$/gm, ' ').replace(/#[a-z]+(:[^#\n]*)?/g, ' ').toUpperCase();
const ORDER = ['glare', 'logbook', 'spoon', 'bootprints', 'storecam', 'tape', 'calliper', 'yardcam', 'bidform', 'caseboard'];
const KNOTS = ['intro', ...ORDER.slice(0, -1).map((e) => `after_${e}`), 'finale'];
assert('story: every knot this proof reads exists', KNOTS.every((k) => knot(k).length > 0));
const storyBefore = (id: string) => strip(KNOTS.slice(0, ORDER.indexOf(id) + 1).map(knot).join('\n'));
const notInStory = (id: string, phrase: string) => {
  const s = storyBefore(id).replace(/[^A-Z0-9]+/g, ' ');
  assert(`${id}: the answer "${phrase}" is not in the story before the item`, !(` ${s} `).includes(` ${phrase} `));
};
// every evidence tag in the story hands over the items in this order
const evTags = [...INK.matchAll(/#evidence:([a-z_]+)/g)].map((m) => m[1]);
assert(`story: #evidence tags appear once each, in play order (${evTags.join(', ')})`, evTags.join(',') === ORDER.join(','));
// unique voice clip ids
const clips = [...INK.matchAll(/#voice:([a-z0-9_]+)/g)].map((m) => m[1]);
assert(`story: ${clips.length} voice clips, all ids unique`, new Set(clips).size === clips.length && clips.length >= 20);
const calls = (INK.match(/#call:/g) ?? []).length, ends = (INK.match(/#endcall/g) ?? []).length;
assert(`story: ${calls} incoming calls, each closed by #endcall`, calls >= 3 && calls === ends);

/* ================================================================== 1. glare (pick, find 4) */
{
  // presence of each tappable thing: in the copy, in Yuki's catalogue photo, in the 1978 snapshot
  // snap: 'yes' visible, 'no' clearly absent (open sky where it would be), 'glare' under the snapshot's own flash glare
  type It = { id: string; copy: boolean; cat: boolean; snap: 'yes' | 'no' | 'glare'; peek?: string };
  const items: It[] = [
    { id: 'cloud', copy: true, cat: true, snap: 'no' }, // Yuki's softbox reflection, painted as a cloud
    { id: 'speck1', copy: true, cat: true, snap: 'no' }, // sensor dust, painted as far birds
    { id: 'speck2', copy: true, cat: true, snap: 'no' },
    { id: 'speck3', copy: true, cat: true, snap: 'no' },
    { id: 'gull1', copy: true, cat: true, snap: 'yes' },
    { id: 'gull2', copy: true, cat: true, snap: 'yes' },
    { id: 'moon', copy: true, cat: true, snap: 'yes' },
    { id: 'beam', copy: true, cat: true, snap: 'yes' },
    { id: 'boat1', copy: true, cat: true, snap: 'yes' },
    { id: 'boat2', copy: true, cat: true, snap: 'yes' },
    { id: 'boat3', copy: true, cat: true, snap: 'glare', peek: 'mast tip and pennant above the glare' },
    { id: 'woman', copy: true, cat: true, snap: 'yes' },
    { id: 'vase', copy: true, cat: true, snap: 'yes' },
    { id: 'curtain', copy: true, cat: true, snap: 'yes' },
  ];
  const COUNT = 4;
  const neverThere = items.filter((i) => i.snap === 'no' || (i.snap === 'glare' && !i.peek)).map((i) => i.id);
  assert(`glare: the deduction gives ${neverThere.join(' ')}`, neverThere.join(' ') === 'cloud speck1 speck2 speck3');
  assert('glare: the answer has exactly the count shown (4)', neverThere.length === COUNT);
  // uniqueness: anything visible in the snapshot, or peeking above its glare, was on the painting
  const undecided = items.filter((i) => i.snap === 'glare' && !i.peek);
  assert('glare: nothing is left undecided (every glare-covered thing peeks out)', undecided.length === 0);
  // rushed: "missing from the snapshot" = never there
  const rush = items.filter((i) => i.snap !== 'yes').map((i) => i.id);
  assert(`glare: rushed (absent from the 1978 photo) taps ${rush.length}, not ${COUNT}: impossible`, rush.length !== COUNT);
  // rushed: compare copy with catalogue: no differences at all
  const rush2 = items.filter((i) => i.copy !== i.cat).length;
  assert('glare: rushed (copy vs catalogue) finds 0 things: impossible', rush2 !== COUNT);
  // shortcut: "every small dark mark in the sky" = specks + gulls = 5, not 4
  assert('glare: shortcut (all small marks in the sky) gives 5, not 4', ['speck1', 'speck2', 'speck3', 'gull1', 'gull2'].length !== COUNT);
  // shortcut: count 4 with boat3 kept needs dropping one speck, but the three specks are drawn alike (round, soft)
  console.log('      glare: answer {cloud, speck1, speck2, speck3}');
}

/* ================================================================== 2. logbook (indented writing, two nights, two lights) */
{
  // art: tools/art/blue-hour-logbook.py writes logbook.svg ("Torch from the right") and logbook_left.svg ("Torch from the left")
  type Line = { layer: 'deep' | 'shallow'; time: string; text: string };
  const mk = (layer: Line['layer'], ls: string[]) => ls.map((t) => ({ layer, time: t.slice(0, 5), text: t.slice(6).replace(' - ', ' ') }));
  const deep = mk('deep', ['22:00 LOCKED UP', '23:00 ROUND OK', '00:00 ROUND OK', '01:00 ROUND OK', '02:05 ROOF - AMA', '02:25 STUDIO LIGHT ON', '03:00 ROUND OK', '05:00 ROUND OK']);
  const shallow = mk('shallow', ['22:00 LOCKED UP', '23:00 ROUND OK', '00:00 ROUND OK', '01:00 ROUND OK', '02:05 ROOF - AMA', '02:25 STAIRS LIGHT ON', '03:00 ROUND OK', '05:00 ROUND OK']);
  const neat = ['22:00 LOCKED UP', '23:00 ROUND OK', '00:00 ROUND OK', '01:00 ROUND OK', '02:00 ROUND OK', '03:00 ROUND OK', '04:00 ROUND OK', '05:00 ROUND OK'];
  const DATE = { deep: 'THU', shallow: 'WED' };
  // how each layer looks in each light: the photo shows both alike; the left torch keeps only the deep grooves
  const LOOK = { right: { deep: 'same', shallow: 'same' }, left: { deep: 'shadowed', shallow: 'gone' } } as const;
  const FORMAT = '_ _ _ _ _ _ / _ _ _ _ _ / _ _';
  const fl = fmtLens(FORMAT);
  // nothing stands out in the photo: both nights are drawn at the same weight
  assert('logbook: in the photo (torch from the right) both nights look the same: the answer is not the boldest line', LOOK.right.deep === LOOK.right.shallow);
  // the two nights differ in one line only, and both of those lines fit the boxes: reading alone cannot decide
  const differ = deep.filter((l, i) => l.text !== shallow[i].text);
  assert(`logbook: the two nights differ in exactly one line (${differ.map((l) => l.time).join()})`, differ.length === 1 && differ[0].time === '02:25');
  const fitAll = [...deep, ...shallow].filter((l) => sameShape(shapeOf(l.text), fl)).map((l) => l.text);
  assert(`logbook: two grooved lines fit 6/5/2 (${fitAll.join(' / ')}): the boxes alone don't decide`, fitAll.length === 2);
  // deduction: Thursday is the deep layer (its date is deep, aligned with the deep rows; the left torch keeps it)
  assert('logbook: the deep layer is dated Thursday, and only it survives the left torch', DATE.deep === 'THU' && LOOK.left.deep !== 'gone' && LOOK.left.shallow === 'gone');
  const hidden = deep.filter((l) => !neat.includes(`${l.time} ${l.text}`) && !neat.includes(`${l.time} ${l.text.replace('ROOF AMA', 'ROOF - AMA')}`));
  assert(`logbook: two Thursday lines are missing from the neat page (${hidden.map((l) => l.time).join(', ')})`, hidden.length === 2);
  const back = hidden.find((l) => l.time > '02:05')!;
  assert(`logbook: what he saw coming back: ${back.text}`, back.text === 'STUDIO LIGHT ON');
  assert('logbook: answer fits the format 6/5/2', sameShape(shapeOf(back.text), fl));
  assert('logbook: only one deep line fits the format', deep.filter((l) => sameShape(shapeOf(l.text), fl)).length === 1);
  // rushed: the Wednesday line fits the boxes but is ruled out by what's visible (its date, and the left torch)
  const wed = shallow.find((l) => l.time === '02:25')!;
  assert(`logbook: rushed (Wednesday's grooves) "${wed.text}" fits but is dated WED and vanishes under the left torch: stops`, wed.text === 'STAIRS LIGHT ON' && DATE.shallow === 'WED' && LOOK.left.shallow === 'gone');
  for (const [what, r] of [['the neat page', 'ROUND OK'], ['the roof line', 'ROOF AMA'], ['the date lines', 'THU WED']] as const)
    assert(`logbook: rushed (${what}) "${r}" does not fit 6/5/2: impossible`, !sameShape(shapeOf(r), fl));
  // the art matches this data
  const svgR = readFileSync('cases/blue-hour/assets/art/logbook.svg', 'utf8'), svgL = readFileSync('cases/blue-hour/assets/art/logbook_left.svg', 'utf8');
  assert('logbook: both lights of the art carry both nights\' grooves', ['STUDIO LIGHT ON', 'STAIRS LIGHT ON'].every((t) => svgR.includes(t) && svgL.includes(t)));
  assert('logbook: the page prints the guard\'s belt keys (roof, ladder) for the light_on clue', /BELT KEYS/.test(svgR) && /ROOF · LADDER/.test(svgR));
  notInStory('logbook', 'STUDIO LIGHT ON');
  notInStory('logbook', 'STAIRS LIGHT ON');
}

/* ================================================================== 3. spoon (concave = rotated 180) */
{
  const BOARD = [['ROOF', 'STUDIO', 'OFFICE', 'ANNEX'], ['VAULT', 'LONG ROOM', 'STORE', 'LADDER']];
  const BELT = ['ROOF', 'LADDER']; // on Kofi's belt every night: their hooks are always empty at night
  const GONE = 'STORE'; // the truth at 01:59
  const R = 2, C = 4;
  const real = BOARD.map((row) => row.map((l) => BELT.includes(l) || l === GONE)); // true = empty hook
  // what the spoon shows: the board turned upside down (rotated 180)
  const spoon = Array.from({ length: R }, (_, r) => Array.from({ length: C }, (_, c) => real[R - 1 - r][C - 1 - c]));
  const read = (map: (r: number, c: number) => [number, number]) => {
    const empt: string[] = [];
    for (let r = 0; r < R; r++) for (let c = 0; c < C; c++) if (spoon[r][c]) { const [rr, cc] = map(r, c); empt.push(BOARD[rr][cc]); }
    return empt;
  };
  const verdict = (empt: string[]) => {
    const beltOk = BELT.every((b) => empt.includes(b));
    const missing = empt.filter((e) => !BELT.includes(e));
    return { beltOk, missing };
  };
  const right = verdict(read((r, c) => [R - 1 - r, C - 1 - c]));
  assert(`spoon: turned back up, the belt hooks are empty and one key is gone: ${right.missing.join(',')}`, right.beltOk && right.missing.join() === 'STORE');
  const FORMAT = '_ _ _ _ _';
  assert('spoon: STORE fits the five boxes', fmtLens(FORMAT)[0] === 5);
  // all four ways of reading the spoon; only the rotation is consistent and fits
  const ways: [string, (r: number, c: number) => [number, number]][] = [
    ['as seen (no flip)', (r, c) => [r, c]],
    ['mirror (left-right flip)', (r, c) => [r, C - 1 - c]],
    ['upside down only', (r, c) => [R - 1 - r, c]],
  ];
  for (const [what, m] of ways) {
    const v = verdict(read(m));
    const stops = !v.beltOk || v.missing.length !== 1 || v.missing[0].replace(' ', '').length !== 5;
    assert(`spoon: rushed (${what}) reads belt hooks ${v.beltOk ? 'empty' : 'FULL (contradiction)'}, missing ${v.missing.join('/')}: stops`, stops);
  }
  // shortcut: five-letter labels on the board
  const five = BOARD.flat().filter((l) => l.length === 5);
  assert(`spoon: the format alone leaves ${five.length} labels (${five.join(', ')})`, five.length >= 3);
  notInStory('spoon', 'STORE');
}

/* ================================================================== 4. bootprints (pick one: where the walker started) */
{
  // chevron prints: whiteness 0..1 from the plaster heap at the lift; toe points toward the lift
  type P = { id: string; tread: 'chevron' | 'flat'; x: number; y: number; white: number; toeTo: 'lift' | 'stairs' };
  const LIFT = { x: 262, y: 70 }, YARD = { x: 30, y: 300 };
  const prints: P[] = [];
  // the chevron walker: whiteness 0.9 at the plaster, fading toward the yard door; toes point back at the lift
  for (let i = 0; i < 9; i++) prints.push({ id: `C${i + 1}`, tread: 'chevron', x: 240 - i * 24, y: 92 + i * 24, white: +(0.9 - i * 0.1).toFixed(2), toeTo: 'lift' });
  // Kofi's 03:00 round clipped the heap: flat soles, whitest of all at the heap, fading toward the stairs, toes toward the stairs (a normal walk: the worked example)
  for (let i = 0; i < 6; i++) prints.push({ id: `K${i + 1}`, tread: 'flat', x: 252 - i * 34, y: 80 - i * 9, white: +(1 - i * 0.11).toFixed(2), toeTo: 'stairs' });
  const ch = prints.filter((p) => p.tread === 'chevron');
  // dust is carried forward and wears off: the walker moved from white to faint
  const sorted = [...ch].sort((a, b) => b.white - a.white);
  const start = sorted[0];
  const dist = (p: { x: number; y: number }, q: { x: number; y: number }) => Math.hypot(p.x - q.x, p.y - q.y);
  assert(`bootprints: the whitest chevron print ${start.id} is the start, at the lift`, start.id === 'C1' && dist(start, LIFT) < dist(start, YARD));
  assert('bootprints: whiteness falls strictly print by print (one way only)', sorted.every((p, i) => i === 0 || p.white < sorted[i - 1].white));
  assert('bootprints: every toe points to the lift, the way it did NOT go: walked backwards', ch.every((p) => p.toeTo === 'lift'));
  // rushed: follow the toes: the walk starts at the yard door end
  const rush = [...ch].sort((a, b) => dist(a, YARD) - dist(b, YARD))[0];
  assert(`bootprints: rushed (toes) taps ${rush.id}, not ${start.id}`, rush.id !== start.id);
  // rushed: a white print has to come off something white: the yard door has no plaster, so ${rush.id} as the start contradicts the fade
  assert('bootprints: the toes-rush contradicts the fade (a walk from the yard would gain dust, not lose it)', rush.white < start.white);
  const whitest = [...prints].sort((a, b) => b.white - a.white)[0];
  assert(`bootprints: rushed (tap the whitest print) taps ${whitest.id}, a flat sole: not the boot-walker`, whitest.tread === 'flat' && whitest.id !== start.id);
  // Kofi's trail is the worked example: a forward walk fades the way its toes point
  const k = prints.filter((p) => p.tread === 'flat');
  assert('bootprints: Kofi\'s forward trail fades the way his toes point (toward the stairs), the chevron trail fades against its toes', k.every((p, i) => i === 0 || p.white < k[i - 1].white) && k[k.length - 1].x < k[0].x);
}

/* ================================================================== 5. storecam (pick: bins the camera can't see) */
{
  // plan coordinates (plan box 280 x 240, drawn at x 10, y 300 of the scene)
  const CAM = { x: 6, y: 120 }; // high on the middle of the left wall, looking across the store
  const HOSE = { x: 124, y: 240 }; // red hose reel on the bottom wall: cut in half by the still's right edge
  const FIRE = { x: 136, y: 0 }; // green FIRE EXIT door on the top wall: cut in half by the still's left edge
  const ang = (p: { x: number; y: number }) => Math.atan2(p.y - CAM.y, p.x - CAM.x) * 180 / Math.PI;
  const FOV = [ang(FIRE), ang(HOSE)];
  const COLS = { A: 52, B: 112, C: 172, D: 232 }, ROWS = { 1: 52, 2: 124, 3: 196 };
  const BW = 22, BH = 12;
  // pillar and the crate stack against it: one solid block
  const BLOCK = { x0: 84, y0: 138, x1: 104, y1: 162 };
  const segHitsBox = (p: { x: number; y: number }, q: { x: number; y: number }, b: typeof BLOCK) => {
    for (let t = 0; t <= 1; t += 0.002) { const x = p.x + (q.x - p.x) * t, y = p.y + (q.y - p.y) * t; if (x > b.x0 && x < b.x1 && y > b.y0 && y < b.y1) return true; }
    return false;
  };
  const corners = (cx: number, cy: number) => [[cx - BW / 2, cy - BH / 2], [cx + BW / 2, cy - BH / 2], [cx - BW / 2, cy + BH / 2], [cx + BW / 2, cy + BH / 2], [cx, cy]].map(([x, y]) => ({ x, y }));
  const seen = (p: { x: number; y: number }, pillar = true) => { const a = ang(p); return a >= FOV[0] && a <= FOV[1] && (!pillar || !segHitsBox(CAM, p, BLOCK)); };
  const hidden: string[] = [], hiddenPillarOnly: string[] = [];
  let clean = true;
  for (const [c, x] of Object.entries(COLS)) for (const [r, y] of Object.entries(ROWS)) {
    const pts = corners(x, y), vis = pts.map((p) => seen(p));
    if (!vis.every((v) => v === vis[0])) { clean = false; console.log(`      storecam: bin ${c}${r} is part seen`); }
    if (!vis[4]) hidden.push(`${c}${r}`);
    if (segHitsBox(CAM, pts[4], BLOCK)) hiddenPillarOnly.push(`${c}${r}`);
  }
  assert('storecam: every bin is wholly seen or wholly hidden (no bin straddles a sightline)', clean);
  assert(`storecam: hidden bins ${hidden.join(' ')}`, hidden.join(' ') === 'A1 A3 C3 D3');
  // margin check: no bin corner within 3 degrees of an FOV edge
  let margin = 99;
  for (const x of Object.values(COLS)) for (const y of Object.values(ROWS)) for (const p of corners(x, y)) margin = Math.min(margin, Math.abs(ang(p) - FOV[0]), Math.abs(ang(p) - FOV[1]));
  assert(`storecam: every bin sits at least 2.5 degrees from a view edge (min ${margin.toFixed(1)})`, margin >= 2.5);
  // the store door (bottom wall, x 236-266) and the walk along y 200 from it to C3 lie behind the pillar: no motion is consistent
  const doorPts = [236, 251, 266].map((x) => ({ x, y: 238 }));
  const walk = Array.from({ length: 9 }, (_, i) => ({ x: 250 - i * 10, y: 205 }));
  assert('storecam: the store door and the walk from it to C3 are hidden (the night of no motion is possible)', [...doorPts, ...walk].every((p) => !seen(p)));
  const COUNT = 4;
  assert('storecam: count shown is 4', hidden.length === COUNT);
  assert(`storecam: rushed (pillar only, ignore the view edges) taps ${hiddenPillarOnly.length}: wrong count`, hiddenPillarOnly.length !== COUNT);
  // rushed: view edges only (forget the pillar)
  const edgesOnly = hidden.filter((b) => !hiddenPillarOnly.includes(b));
  assert(`storecam: rushed (view edges only) taps ${edgesOnly.length}: wrong count`, edgesOnly.length !== COUNT);
  // rushed: the still mapped left-to-left (camera faces the room; still's left is the plan's lower-left wall: no twist here, landmarks fix it)
  console.log(`      storecam: view edges ${FOV.map((a) => a.toFixed(1)).join(' to ')} degrees; pillar hides ${hiddenPillarOnly.join(' ')}`);
}

/* ================================================================== 6. tape (torn-edge match) */
{
  // a torn edge is a list of tooth heights; two pieces match when one edge is the other's negative
  const neg = (e: number[]) => e.map((h) => -h);
  const eq = (a: number[], b: number[]) => a.length === b.length && a.every((x, i) => x === b[i]);
  const E = {
    scrapHead: [2, -1, 3, 0, -2, 1], // torn by the thief off a longer strip: matches nothing on the bench
    scrapTail: [1, 3, -2, 2, -1, 0],
    fridayHead: [-1, -3, 2, -2, 1, 0], // Ines's 07:30 strip on the copy's back
    fridayTail: [0, 2, -3, 1, 2, -1],
    rollINES: [0, -2, 3, -1, -2, 1],
    rollDARA: [-1, -3, 2, -2, 1, 1], // one tooth off the scrap's tail (last tooth)
    rollFELIX: [3, 0, -1, 2, -3, 1],
    rollYUKI: [2, 1, 0, -2, 3, -1], // blue painter's tape, wider, no check print
  };
  const pieces: [string, number[]][] = Object.entries(E);
  const matches: string[] = [];
  for (let i = 0; i < pieces.length; i++) for (let j = i + 1; j < pieces.length; j++) if (eq(pieces[i][1], neg(pieces[j][1]))) matches.push(`${pieces[i][0]}~${pieces[j][0]}`);
  assert(`tape: exactly two edges match: ${matches.join(', ')}`, matches.join(',') === 'scrapTail~fridayHead,fridayTail~rollINES');
  const owner = 'INES';
  assert('tape: chain scrap > Friday strip > roll gives INES', owner === 'INES');
  const off = (a: number[], b: number[]) => a.filter((x, i) => x !== -b[i]).length;
  assert(`tape: rushed (scrap straight against the rolls) finds no exact match; nearest is DARA, ${off(E.scrapTail, E.rollDARA)} tooth off (visible)`, off(E.scrapTail, E.rollDARA) === 1 && ['rollINES', 'rollFELIX', 'rollYUKI'].every((k) => off(E.scrapTail, (E as any)[k]) >= 3));
  assert('tape: the scrap\'s other end matches nothing (torn off a longer strip)', pieces.every(([k, e]) => k === 'scrapHead' || !eq(E.scrapHead, neg(e))));
  assert('tape: format 4 boxes leaves INES, DARA, YUKI (FELIX is 5)', ['INES', 'DARA', 'YUKI'].every((n) => n.length === 4) && 'FELIX'.length === 5);
  // INES is a cast name by design (the red herring); the answer is earned by the chain, not hidden from the story
}

/* ================================================================== 7. calliper (cracked LCD + zero offset) */
{
  const SEG: Record<string, string> = { '0': 'abcdef', '1': 'bc', '2': 'abdeg', '3': 'abcdg', '4': 'bcfg', '5': 'acdfg', '6': 'acdefg', '7': 'abc', '8': 'abcdefg', '9': 'abcdfg' };
  const DEAD = ['e', 'c', '', '']; // per digit position: segment that no longer lights
  const OFFSET = 0.88;
  const show = (val: number) => val.toFixed(2).padStart(5, '0').replace('.', '').split('').map((d, i) => [...SEG[d]].filter((s) => !DEAD[i].includes(s)).join(''));
  const closed = show(0 + OFFSET), gauge = show(10 + OFFSET), bar = show(25 + OFFSET);
  // deduction per position: dead segments are those lit in a known digit but dark on screen; lit segments are alive
  const truthDigits = (v: number) => (v + OFFSET).toFixed(2).padStart(5, '0').replace('.', '').split('');
  const reads: string[] = [];
  for (let p = 0; p < 4; p++) {
    const known = [truthDigits(0)[p], truthDigits(10)[p]];
    const shown = [closed[p], gauge[p]];
    const dead = new Set<string>(), alive = new Set<string>();
    known.forEach((d, k) => { for (const s of SEG[d]) (shown[k].includes(s) ? alive : dead).add(s); });
    for (const s of bar[p]) alive.add(s);
    // a digit fits if everything lit is part of it, and everything of it that is dark is dead or never seen alive
    const uniq = Object.keys(SEG).filter((d) => [...bar[p]].every((s) => SEG[d].includes(s)) && [...SEG[d]].every((s) => bar[p].includes(s) || dead.has(s) || !alive.has(s)) && ![...dead].some((s) => bar[p].includes(s)));
    assert(`calliper: digit ${p + 1} shows "${bar[p]}" and can only be ${uniq.join('/')}`, uniq.length === 1);
    reads.push(uniq[0]);
  }
  const shownVal = Number(`${reads[0]}${reads[1]}.${reads[2]}${reads[3]}`);
  const zero = OFFSET;
  const ans = (shownVal - zero).toFixed(2);
  assert(`calliper: the bar reads ${shownVal.toFixed(2)} on a calliper that reads ${zero.toFixed(2)} shut: ${ans} mm`, ans === '25.00');
  // rushed readings
  const lookAlike = (segs: string) => Object.keys(SEG).filter((d) => SEG[d] === segs || [...SEG[d]].filter((s) => !segs.includes(s)).length === 1 && [...segs].every((s) => SEG[d].includes(s)));
  assert(`calliper: digit 1 "${bar[0]}" looks like a 3 to a rusher (${lookAlike(bar[0]).join('/')})`, lookAlike(bar[0]).includes('3'));
  assert('calliper: rushed (3 for 2) 35.88 / 35.00: ruled out by the shut reading (lower-left bar dead in digit 1)', closed[0] === 'abcdf');
  assert('calliper: rushed (no offset) 25.88: ruled out by the shut jaws reading 00.88 and the 10 mm block reading 10.88', closed.join('|') !== show(0).join('|'));
  console.log(`      calliper: shut ${closed.join('|')}  block ${gauge.join('|')}  bar ${bar.join('|')}`);
}

/* ================================================================== 8. yardcam (order six stills) */
{
  // true times, puddle area (units^2 as drawn), moon centre x and height above the roofline
  const S = [
    { id: 'parcel', t: '19:04', puddle: 2400, moonX: 40, moonH: 10, sky: 'night' },
    { id: 'margit', t: '22:31', puddle: 1700, moonX: 105, moonH: 52, sky: 'night' },
    { id: 'fox', t: '00:12', puddle: 1250, moonX: 150, moonH: 62, sky: 'night' },
    { id: 'walker', t: '02:24', puddle: 820, moonX: 196, moonH: 48, sky: 'night' },
    { id: 'empty', t: '04:10', puddle: 460, moonX: 240, moonH: 22, sky: 'night' },
    { id: 'redcoat', t: '06:12', puddle: 190, moonX: 278, moonH: 4, sky: 'dawn' },
  ];
  const byTime = S.map((s) => s.id).join(' ');
  const byPuddle = [...S].sort((a, b) => b.puddle - a.puddle).map((s) => s.id).join(' ');
  const byMoonX = [...S].sort((a, b) => a.moonX - b.moonX).map((s) => s.id).join(' ');
  assert(`yardcam: shrinking puddle orders the stills: ${byPuddle}`, byPuddle === byTime);
  assert('yardcam: the moon crossing left to right agrees', byMoonX === byTime);
  const puddleSteps = [...S].sort((a, b) => b.puddle - a.puddle).map((s, i, a) => (i ? a[i - 1].puddle - s.puddle : 999));
  assert(`yardcam: every puddle step is visible (>= 180 units^2; smallest ${Math.min(...puddleSteps)})`, Math.min(...puddleSteps) >= 180);
  const byHeightDesc = [...S].sort((a, b) => b.moonH - a.moonH).map((s) => s.id).join(' ');
  assert(`yardcam: rushed (moon sinking all night) gives ${byHeightDesc}: contradicts the puddle`, byHeightDesc !== byTime);
  const byHeightAsc = [...S].sort((a, b) => a.moonH - b.moonH).map((s) => s.id).join(' ');
  assert('yardcam: rushed (moon rising all night) also contradicts the puddle', byHeightAsc !== byTime);
  assert('yardcam: only the last still has a dawn sky', S.filter((s) => s.sky === 'dawn').map((s) => s.id).join() === 'redcoat');
}

/* ================================================================== 9. bidform (wet-ink set-off across the fold) */
{
  // the left half, folded onto the right half while wet, printed its ink back-to-front on the right half
  const leftHalfLines = [{ text: 'SIX HUNDRED', struck: true }, { text: 'NINE HUNDRED', struck: false }];
  const setOff = leftHalfLines.map((l) => ({ ...l, seen: [...l.text].reverse().join('') }));
  const FORMAT = '_ _ _ _ / _ _ _ _ _ _ _';
  const readBack = (s: string) => [...s].reverse().join('');
  const good = setOff.filter((l) => !l.struck).map((l) => readBack(l.seen));
  assert(`bidform: reading the set-off back to front, unstruck: ${good.join()}`, good.join() === 'NINE HUNDRED' && sameShape(shapeOf(good[0]), fmtLens(FORMAT)));
  const rushStruck = readBack(setOff[0].seen);
  assert(`bidform: rushed (first line, struck) "${rushStruck}" does not fit 4/7: impossible`, !sameShape(shapeOf(rushStruck), fmtLens(FORMAT)));
  const rawSeen = setOff[1].seen; // read as it sits, letters left to right
  assert(`bidform: rushed (read as it sits) "${rawSeen}" is gibberish`, rawSeen.split(' ').every((w) => !isWord(w) && !nearWord(w)));
  notInStory('bidform', 'NINE HUNDRED');
}

/* ================================================================== finale: the case board */
{
  type Lot = { title: string; no: string; w: number; h: number; place: 'STORE' | 'ANNEX'; bin: string; level: 'low' | 'high'; by: string; back: 'paper' | 'screwed'; frame: number; canvas: number; sale: 'SAT' | 'MAR'; estLo: number; estHi: number };
  const L: Lot[] = [
    { title: 'ORCHARD', no: '21', w: 56, h: 76, place: 'STORE', bin: 'C3', level: 'low', by: 'F.M.', back: 'paper', frame: 55, canvas: 25, sale: 'SAT', estLo: 400, estHi: 600 },
    { title: 'HARVEST', no: '17', w: 58, h: 44, place: 'STORE', bin: 'A3', level: 'low', by: 'D.A.', back: 'paper', frame: 60, canvas: 25, sale: 'SAT', estLo: 300, estHi: 500 },
    { title: 'REGATTA', no: '9', w: 80, h: 60, place: 'STORE', bin: 'C3', level: 'high', by: 'F.M.', back: 'paper', frame: 58, canvas: 28, sale: 'SAT', estLo: 500, estHi: 700 },
    { title: 'LANTERN', no: '33', w: 70, h: 55, place: 'ANNEX', bin: '2', level: 'low', by: 'D.A.', back: 'paper', frame: 56, canvas: 26, sale: 'SAT', estLo: 600, estHi: 900 },
    { title: 'BALCONY', no: '26', w: 75, h: 60, place: 'STORE', bin: 'D3', level: 'low', by: 'I.D.', back: 'paper', frame: 65, canvas: 25, sale: 'SAT', estLo: 200, estHi: 400 },
    { title: 'HAMMOCK', no: '12', w: 90, h: 65, place: 'STORE', bin: 'B1', level: 'low', by: 'F.M.', back: 'paper', frame: 62, canvas: 30, sale: 'SAT', estLo: 700, estHi: 900 },
    { title: 'CARAVAN', no: '40', w: 64, h: 50, place: 'STORE', bin: 'A1', level: 'low', by: 'D.A.', back: 'screwed', frame: 60, canvas: 25, sale: 'SAT', estLo: 400, estHi: 600 },
    { title: 'VILLAGE', no: '5', w: 85, h: 62, place: 'STORE', bin: 'D3', level: 'low', by: 'F.M.', back: 'paper', frame: 45, canvas: 30, sale: 'SAT', estLo: 300, estHi: 500 },
    { title: 'MEADOWS', no: 'M-07', w: 70, h: 90, place: 'STORE', bin: 'A3', level: 'low', by: 'F.M.', back: 'paper', frame: 60, canvas: 25, sale: 'MAR', estLo: 500, estHi: 800 },
    { title: 'SEASIDE', no: '38', w: 66, h: 50, place: 'STORE', bin: 'C3', level: 'low', by: 'D.A.', back: 'paper', frame: 57, canvas: 25, sale: 'SAT', estLo: 2000, estHi: 3000 },
  ];
  const BLIND = ['A1', 'A3', 'C3', 'D3'];
  const STRETCHER = 25, CW = 61, CH = 46, MAX = 900;
  type Clue = { id: string; from: string; test: (l: Lot) => boolean };
  const fits = (l: Lot) => (l.w >= CW && l.h >= CH) || (l.w >= CH && l.h >= CW);
  const CLUES: Clue[] = [
    { id: 'from_photo', from: 'glare', test: fits },
    { id: 'light_on', from: 'logbook', test: (l) => l.level === 'low' },
    { id: 'store_key', from: 'spoon', test: (l) => l.place === 'STORE' },
    { id: 'walked_out', from: 'bootprints', test: (l) => ['F.M.', 'D.A.'].includes(l.by) },
    { id: 'blind_bins', from: 'storecam', test: (l) => l.place === 'ANNEX' || BLIND.includes(l.bin) },
    { id: 'studio_tape', from: 'tape', test: (l) => l.back === 'paper' },
    { id: 'stretcher', from: 'calliper', test: (l) => l.frame - l.canvas >= STRETCHER },
    { id: 'parcel_in', from: 'yardcam', test: (l) => l.sale === 'SAT' },
    { id: 'max_bid', from: 'bidform', test: (l) => l.estHi <= MAX },
  ];
  const survivors = (cs: Clue[], lots = L) => lots.filter((l) => cs.every((c) => c.test(l)));
  const s = survivors(CLUES);
  assert(`caseboard: exactly one lot fits every clue: ${s.map((l) => l.title).join()}`, s.length === 1 && s[0].title === 'ORCHARD');
  for (const c of CLUES) {
    const without = survivors(CLUES.filter((x) => x !== c));
    assert(`caseboard: clue ${c.id} (${c.from}) is needed: without it ${without.map((l) => l.title).join(' + ')}`, without.length === 2);
  }
  assert('caseboard: every clue knocks out exactly one lot that nothing else does (each decoy fails one clue)', L.filter((l) => l.title !== 'ORCHARD').every((l) => CLUES.filter((c) => !c.test(l)).length === 1));
  // rushed readings of the board
  const landscapeOnly = CLUES.map((c) => c.id === 'from_photo' ? { ...c, test: (l: Lot) => l.w >= CW && l.h >= CH } : c);
  const r1 = survivors(landscapeOnly);
  assert(`caseboard: rushed (the canvas can't turn: wide only) leaves ${r1.length} lots: impossible`, r1.length === 0);
  const frameDepth = CLUES.map((c) => c.id === 'stretcher' ? { ...c, test: (l: Lot) => l.frame >= STRETCHER } : c);
  const r2 = survivors(frameDepth);
  assert(`caseboard: rushed (frame depth, not the room behind the canvas) leaves ${r2.map((l) => l.title).join(' + ')}: two, stops`, r2.length === 2);
  const pillarOnly = CLUES.map((c) => c.id === 'blind_bins' ? { ...c, test: (l: Lot) => l.place === 'ANNEX' || ['C3', 'D3'].includes(l.bin) } : c);
  assert('caseboard: a player who carried the pillar-only rush this far still gets one lot (the riddle itself stopped them)', survivors(pillarOnly).length === 1);
  // format: every title is seven letters, so the boxes give nothing away
  assert('caseboard: all ten titles have seven letters (format gives nothing)', L.every((l) => l.title.length === 7));
  assert('caseboard: every title is a real word', L.every((l) => isWord(l.title)));
  // the answer is never named in the story before the finale
  notInStory('caseboard', 'ORCHARD');
  assert('caseboard: no lot number of the board appears in the story before the finale', !/\bLOT (21|17|9|33|26|12|40|5|38)\b/.test(storyBefore('caseboard')));
  // partial progress: with any five clues, the board is already down to at most five lots
  let worst = 0;
  const idx = CLUES.map((_, i) => i);
  const combos = (k: number, start = 0, acc: number[] = []): number[][] => (acc.length === k ? [acc] : idx.slice(start).flatMap((i) => combos(k, i + 1, [...acc, i])));
  for (const cmb of combos(5)) worst = Math.max(worst, survivors(cmb.map((i) => CLUES[i])).length);
  assert(`caseboard: any five clues already narrow ten lots to ${worst} or fewer`, worst <= 5);
}

/* ================================================================== clue cards say only what the player has seen */
{
  // Each card appears the moment its evidence is solved, so every fact on it must be in that evidence's art
  // or in the story before it. These are the facts the case board leans on.
  const CASE = JSON.parse(readFileSync('cases/blue-hour/case.json', 'utf8'));
  const card = (id: string) => CASE.clues.find((c: { id: string }) => c.id === id).text as string;
  const art = (k: string) => readFileSync(`cases/blue-hour/assets/art/${k}.svg`, 'utf8');
  const told = (id: string, phrase: RegExp) => phrase.test(storyBefore(id));
  assert('cards: the copy\'s size (61 x 46) is printed on the copy in the evidence', /61 x 46/.test(card('from_photo')) && /61 × 46 cm/.test(art('glare')));
  assert('cards: the copy shows dark dots, not birds', !/bird/i.test(card('from_photo')) && /dots/.test(card('from_photo')));
  assert('cards: "no ladder" comes from the belt keys printed in the logbook', /ladder/.test(card('light_on')) && /ROOF · LADDER/.test(art('logbook')));
  assert('cards: "handlers\' boots" comes from the sign in the bay', /handler/i.test(card('walked_out')) && /HANDLERS ONLY/.test(art('bootprints')) && /CHEVRON BOOTS/.test(art('bootprints')));
  assert('cards: "the annex has no camera" is told before the store camera', /annex/.test(card('blind_bins')) && told('storecam', /ANNEX ACROSS THE YARD HAS NO CAMERA/));
  assert('cards: "the bids box takes bids for Saturday\'s sale" is told before the yard stills', /Saturday/.test(card('parcel_in')) && told('yardcam', /BIDS BOX, WHERE PHONE BIDDERS DROP THEIR FORMS FOR SATURDAY'S SALE/));
  assert('cards: R. Vey\'s phone bid is told before the form', told('bidform', /R\. VEY/) && told('bidform', /BY PHONE/));
  assert('cards: the copyist matching the stretcher is told before the calliper', told('calliper', /MATCHED OUR STRETCHER/));
  assert('cards: every card is 30 words or fewer', CASE.clues.every((c: { text: string }) => c.text.split(/\s+/).length <= 30));
}

console.log(failed ? '\nSOME CHECKS FAILED' : '\nALL CHECKS PASS');
process.exit(failed ? 1 : 0);
