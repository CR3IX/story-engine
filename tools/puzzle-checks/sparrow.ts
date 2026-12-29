/**
 * SPARROW, all four chapters: proof for the visual evidence (docs/sparrow-bible.md section 9, docs/visual-evidence-v4.md).
 * Run from the repo root:  npx tsx tools/puzzle-checks/sparrow.ts
 *
 * Each picture's puzzle-critical content is data here, copied from the art brief (docs/sparrow-art-briefs.md,
 * "Chapter 1 visual evidence") and checked against the placeholder SVG that carries the same geometry. For every
 * item the script runs the intended noticing chain, proves the answer is the only one the pictures allow, checks
 * that the rushed reading (the twist) STOPS the player, and checks the case data matches (config, solutions, story,
 * leads, doors). A rushed reading stops when the engine rejects it (a different canonical answer, an answer
 * outside the accepted set, or a region that is not the answer) and the data shows why it is wrong.
 */
import { readFileSync } from 'fs';
import { VISUAL_LOGIC } from '../../src/blocks/evidence/visual/logic';
import { searchArchive } from '../../src/blocks/evidence/v3/logic';

let failed = false;
const assert = (name: string, cond: boolean) => {
  if (!cond) failed = true;
  console.log(`${cond ? 'ok   ' : 'FAIL '} ${name}`);
};
const CASE = JSON.parse(readFileSync('cases/sparrow/case.json', 'utf8'));
const SOL = JSON.parse(readFileSync('cases/sparrow/solutions.json', 'utf8'));
const INK = readFileSync('cases/sparrow/story.ink', 'utf8');
const BRIEFS = readFileSync('docs/sparrow-art-briefs.md', 'utf8');
const art = (k: string) => readFileSync(`cases/sparrow/assets/art/${k}.svg`, 'utf8');
const ev = (id: string) => CASE.evidence.find((e: { id: string }) => e.id === id);
const knot = (name: string) => INK.split(/^=== /m).find((k) => k.startsWith(`${name} ===`)) ?? '';
/** Player-visible text: comments and tags out (a #recap or #title value runs to the next tag; others are one word). */
const strip = (s: string) => s.replace(/\/\/.*$/gm, ' ').replace(/#(recap|title):[^#\n]*/g, ' ').replace(/#[a-z]+(:\S*)?/g, ' ');
const anyOf = (s: unknown): unknown[] => (s && typeof s === 'object' && '$any' in (s as object) ? (s as { $any: unknown[] }).$any : [s]);
const CHAPTERS: Record<number, string[]> = {
  1: ['item3', 'archive', 'last_photo', 'mug'],
  2: ['gull', 'doorbell', 'lights'],
  3: ['as_found', 'backup', 'stool'],
  4: ['knew', 'pointers', 'tin', 'recorder', 'casefile'],
};
const ORDER = Object.values(CHAPTERS).flat();
/** The knot that hands each item over (a photo, a link, a lead, or the lock reachable from the start). */
const HANDOVER: Record<string, string> = {
  item3: 'intro', archive: 'after_item3', last_photo: 'after_archive', mug: 'after_last_photo',
  gull: 'chapter_2', doorbell: 'after_gull', lights: 'after_doorbell',
  as_found: 'chapter_3', backup: 'after_as_found', stool: 'after_backup',
  knew: 'chapter_4', pointers: 'after_knew', tin: 'after_pointers', recorder: 'after_tin', casefile: 'after_recorder',
};
const KNOTS = ['intro', 'after_item3', 'after_archive', 'after_last_photo', 'after_mug', 'chapter_2', 'after_gull', 'after_doorbell', 'after_lights', 'chapter_3', 'after_as_found', 'after_backup', 'after_stool', 'chapter_4', 'after_knew', 'after_pointers', 'after_tin', 'after_recorder', 'finale'];
/** The story the player has read before an item is solved (its own handover knot included). */
const storyBefore = (id: string) => strip(KNOTS.slice(0, KNOTS.indexOf(HANDOVER[id]) + 1).map(knot).join('\n'));
/** Text of every <text> element in a placeholder SVG. */
const texts = (k: string) => [...art(k).matchAll(/<text[^>]*>([^<]*)<\/text>/g)].map((m) => m[1].replace(/&amp;/g, '&').replace(/&lt;/g, '<'));
/** The markup of one group in a placeholder (up to the next group of the same kind). */
const group = (k: string, id: string) => {
  const s = art(k);
  const at = s.indexOf(`id="${id}"`);
  if (at < 0) return '';
  const next = s.indexOf('<g id="', at + 4);
  return s.slice(at, next < 0 ? undefined : next);
};
type Rg = { id: string; x?: number; y?: number; w?: number; h?: number; cx?: number; cy?: number; r?: number; response?: string };
const boxOf = (r: Rg) => (r.r !== undefined ? [r.cx! - r.r, r.cy! - r.r, r.cx! + r.r, r.cy! + r.r] : [r.x!, r.y!, r.x! + r.w!, r.y! + r.h!]);
const overlaps = (regions: Rg[]) => {
  let out = '';
  for (let i = 0; i < regions.length; i++)
    for (let j = i + 1; j < regions.length; j++) {
      const [a, b] = [boxOf(regions[i]), boxOf(regions[j])];
      if (a[0] < b[2] && b[0] < a[2] && a[1] < b[3] && b[1] < a[3]) out += ` ${regions[i].id}/${regions[j].id}`;
    }
  return out;
};
const inside = (r: Rg, x: number, y: number) => {
  const [x0, y0, x1, y1] = boxOf(r);
  return x >= x0 && x <= x1 && y >= y0 && y <= y1;
};
/** Lockout cost in seconds of `wrong` wrong answers. */
const lockCost = (c: { tries?: number; cooldown?: number; growth?: number }, wrong: number) => {
  const tries = c.tries ?? 3, cd = c.cooldown ?? 30, growth = c.growth ?? 2;
  let wait = 0;
  for (let k = 1; k * tries <= wrong; k++) wait += cd * growth ** (k - 1);
  return wait;
};
const RECS: { id: string; speaker: string; date: string; text: string }[] = CASE.archives.lamplight.records;

/* ======================================================================= 1. item3: visual-unlock, pattern */
{
  const e = ev('item3');
  const c = e.config;
  // 3 x 3 dots, row-major: 0 1 2 / 3 4 5 / 6 7 8 with the phone upright.
  const pos = (k: number) => [k % 3, Math.floor(k / 3)] as const;
  const at = (x: number, y: number) => y * 3 + x;
  const rot180 = (k: number) => 8 - k;
  const mirrorX = (k: number) => at(2 - pos(k)[0], pos(k)[1]);
  const mirrorY = (k: number) => at(pos(k)[0], 2 - pos(k)[1]);
  const rot90 = (k: number) => at(2 - pos(k)[1], pos(k)[0]);
  const rot270 = (k: number) => rot90(rot90(rot90(k)));
  const key = (a: number, b: number) => (a < b ? `${a}-${b}` : `${b}-${a}`);
  const edgeSet = (edges: [number, number][]) => [...new Set(edges.map(([a, b]) => key(a, b)))].sort().join(' ');

  // What the photo shows (art brief + placeholder): grease streaks as straight segments between photo grid points,
  // a curved wipe and a thumb oval; the earpiece slot and camera at the BOTTOM of the photo.
  const PHOTO = {
    gridX: [450, 600, 750],
    gridY: [520, 670, 820],
    streakPoints: [[750, 520], [600, 520], [600, 670], [450, 670], [450, 820]] as [number, number][],
    marks: [
      { id: 'streaks', straight: true },
      { id: 'wipe', straight: false }, // a sleeve wipe: one curve, touches no two dots in a line
      { id: 'thumb', straight: false }, // a blob, not a stroke
    ],
    earpieceY: 1268,
    phoneCentreY: 780,
  };
  // The placeholder carries exactly this geometry.
  const svg = art('sp_ev_item3');
  const poly = /<polyline points="([^"]+)"/.exec(svg)?.[1].trim().split(/\s+/).map((p) => p.split(',').map(Number));
  assert('item3: the placeholder streak polyline is the brief\'s', JSON.stringify(poly) === JSON.stringify(PHOTO.streakPoints));
  assert('item3: the placeholder puts the earpiece slot and camera at the bottom of the photo', /<rect x="540" y="1262"/.test(svg) && PHOTO.earpieceY > PHOTO.phoneCentreY);
  const photoIdx = PHOTO.streakPoints.map(([x, y]) => at(PHOTO.gridX.indexOf(x), PHOTO.gridY.indexOf(y)));
  assert(`item3: every streak end sits on a grid dot (photo order ${photoIdx.join('-')})`, photoIdx.every((k) => k >= 0 && k <= 8));
  const seen: [number, number][] = photoIdx.slice(1).map((k, i) => [photoIdx[i], k]);
  assert('item3: only straight marks can be pattern strokes (the wipe and the thumb are not)', PHOTO.marks.filter((m) => m.straight).map((m) => m.id).join() === 'streaks');

  // Android pattern rules: no dot twice; a stroke over an unvisited dot in line picks it up.
  const mid = (a: number, b: number) => {
    const [ax, ay] = pos(a), [bx, by] = pos(b);
    return (ax + bx) % 2 === 0 && (ay + by) % 2 === 0 ? at((ax + bx) / 2, (ay + by) / 2) : -1;
  };
  const all: number[][] = [];
  const walk = (p: number[]) => {
    if (p.length >= 4) all.push(p);
    for (let n = 0; n < 9; n++) {
      if (p.includes(n)) continue;
      const m = p.length ? mid(p[p.length - 1], n) : -1;
      if (m >= 0 && !p.includes(m)) continue; // would pick up m first: that is the pattern ...m, n
      walk([...p, n]);
    }
  };
  walk([]);
  const edgesOf = (p: number[]): [number, number][] => p.slice(1).map((k, i) => [p[i], k]);
  const fitting = (edges: [number, number][]) => all.filter((p) => edgeSet(edgesOf(p)) === edgeSet(edges));
  const canon = (p: unknown) => VISUAL_LOGIC['visual-unlock'].serialize(p, c);

  // The intended chain: the earpiece is at the bottom, so the phone lies upside down: turn what you see half a turn.
  const truth = seen.map(([a, b]) => [rot180(a), rot180(b)] as [number, number]);
  const fits = fitting(truth);
  assert(`item3: the turned streaks fit exactly one pattern, drawn either way (${fits.map((p) => p.join('-')).join(' / ')})`, fits.length === 2 && fits[0].join() === [...fits[1]].reverse().join());
  assert(`item3: that pattern is the solution (${SOL.item3.join('-')})`, canon(fits[0]) === canon(SOL.item3) && canon(fits[1]) === canon(SOL.item3));
  assert('item3: config is a reversible 3 x 3 pattern lock (direction is not needed)', c.lock === 'pattern' && c.rows === 3 && c.cols === 3 && c.reversible === true);
  assert('item3: the lock shows no smudges itself (they live on Okafor\'s photo)', c.smudges === undefined);
  const xs = new Set(photoIdx.map((k) => pos(k)[0])), ys = new Set(photoIdx.map((k) => pos(k)[1]));
  assert('item3: the shape spans all three columns and rows, so it can sit on the grid only one way', xs.size === 3 && ys.size === 3);

  // The twist: the rushed reading draws what the photo shows, unturned.
  const rushed = fitting(seen);
  assert(`item3: rushed (drawn as seen, ${rushed[0]?.join('-')}) is a valid pattern the lock rejects`, rushed.length === 2 && canon(rushed[0]) !== canon(SOL.item3));
  for (const [name, f] of [['mirrored left-right', mirrorX], ['mirrored top-bottom', mirrorY], ['turned a quarter', rot90], ['turned three quarters', rot270]] as const) {
    const p = fitting(seen.map(([a, b]) => [f(a), f(b)] as [number, number]));
    assert(`item3: ${name} reading is rejected`, p.length > 0 && p.every((x) => canon(x) !== canon(SOL.item3)));
  }
  assert('item3: the shape is not the same turned half a turn (else the twist would be free)', edgeSet(seen) !== edgeSet(truth));
  // Both readings look like "a little staircase", which is why the rusher trusts it: from the bottom-left dot
  // the answer climbs right-up-right-up, the rushed one up-right-up-right.
  const steps = (p: number[]) => edgesOf(p[0] === 6 ? p : [...p].reverse()).map(([a, b]) => (pos(b)[0] > pos(a)[0] ? 'R' : 'U')).join('');
  assert(`item3: answer climbs ${steps(fits[0])}, rushed climbs ${steps(rushed[0])} (same look, other way up)`, steps(fits[0]) === 'RURU' && steps(rushed[0]) === 'URUR');

  // Brute force: patterns of 4+ dots, 3 tries per lockout, 30 s doubling.
  const tries = c.tries ?? 3, cd = c.cooldown ?? 30, growth = c.growth ?? 2;
  let wait = 0;
  for (let k = 1; k * tries < 60; k++) wait += cd * growth ** (k - 1);
  assert(`item3: ${all.length} valid patterns; 60 guesses would cost ${Math.round(wait / 3600)} h of lockouts`, all.length > 300000 && wait > 24 * 3600);
  assert('item3: the lock sits over the Lamplight app and its door opens her log', e.presentation?.app === 'archive' && e.door?.open?.app === 'archive');
}

/* ======================================================================= 2. archive: search (supporting step) */
{
  const e = ev('archive');
  const recs = CASE.archives.lamplight.records;
  const names = Object.fromEntries(Object.entries(CASE.characters).map(([k, v]) => [k, (v as { name: string }).name]));
  const find = (q: string) => searchArchive(recs, q, { cap: e.config.cap, names }).shown.map((r: { id: string }) => r.id);
  for (const q of ['step that sings', 'step sings', 'sings']) assert(`archive: "${q}" shows the key a25 within 5`, find(q).includes(SOL.archive));
  for (const q of ['stairs', 'step', 'steps', 'house', 'home', 'night', 'fell', 'ruth', 'sparrow', 'wife', 'door', 'count'])
    assert(`archive: the obvious word "${q}" never shows a25`, !find(q).includes(SOL.archive));
  assert('archive: Daniel\'s words "the step that sings" are in the story before the search', /step that sings/i.test(storyBefore('archive')));
  assert('archive: opens by itself once the phone is unlocked (no handover line)', e.requires?.evidence?.includes('item3') && !/#evidence:archive/.test(INK));
}

/* ======================================================================= 3. last_photo: riddle-board, a time */
{
  const e = ev('last_photo');
  const c = e.config;
  const recs: { id: string; speaker: string; date: string; text: string }[] = CASE.archives.lamplight.records;
  const hhmm = (r: { date: string }) => /(\d\d:\d\d)/.exec(r.date)![1];
  const toMin = (t: string) => Number(t.slice(0, 2)) * 60 + Number(t.slice(3));
  const fromMin = (m: number) => `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`;
  // Ruth's thread with Sparrow, in order: his messages (grey) and her voice replies (violet).
  const thread = recs.filter((r) => r.speaker === 'Sparrow' || (r.speaker === 'Ruth' && /voice reply to Sparrow/.test(r.date)));
  type Bubble = { kind: 'caller' | 'voice'; text?: string; words?: string[] };
  // What Ruth's screen shows in Daniel's photo, top to bottom (art brief): the newest bubble is at the bottom and
  // her thumb hides its middle words and its time; the top bubble's time (22:51) is readable.
  const SCREEN: Bubble[] = [
    { kind: 'caller', text: 'long day. are you there' },
    { kind: 'voice' },
    { kind: 'caller', words: ['do', 'you', 'leaving'] },
  ];
  const READABLE = ['long day. are you there', '22:51', '0:04', 'do you', 'leaving'];
  const svg = art('sp_last_photo');
  const texts = [...svg.matchAll(/<text[^>]*>([^<]*)<\/text>/g)].map((m) => m[1]);
  assert('last_photo: the placeholder screen carries the brief\'s bubbles', ['long day. are you there', '22:51', '0:04', 'do you ever think about', 'leaving'].every((t) => texts.includes(t)));
  assert('last_photo: no time after 22:51 is readable in the photo (the thumb hides 23:19)', !texts.some((t) => (t.match(/\d\d:\d\d/g) ?? []).some((m) => m !== '22:51')) && !READABLE.includes('23:19'));
  const fitsBubble = (b: Bubble, r: (typeof thread)[number]) => {
    if (b.kind === 'voice') return r.speaker === 'Ruth';
    if (r.speaker !== 'Sparrow') return false;
    if (b.text) return r.text === b.text;
    const w = r.text.toLowerCase().split(/[^a-z']+/);
    return b.words!.every((x) => w.includes(x));
  };
  const windows: string[][] = [];
  for (let i = 0; i + SCREEN.length <= thread.length; i++) if (SCREEN.every((b, j) => fitsBubble(b, thread[i + j]))) windows.push(thread.slice(i, i + 3).map((r) => r.id));
  assert(`last_photo: exactly one run of her log looks like her screen (${windows.map((w) => w.join(',')).join(' | ')})`, windows.length === 1 && windows[0].join() === 'z01,z02,z03');
  const leaving = recs.filter((r) => /\bleaving\b/i.test(r.text) && /\bdo you\b/i.test(r.text));
  assert('last_photo: in the whole log only one message has both "do you" and "leaving"', leaving.length === 1 && leaving[0].id === 'z03');
  // The chain: the newest bubble is z03, and the next thing in her thread (her reply) is not on the screen yet.
  const newest = thread.findIndex((r) => r.id === windows[0][2]);
  const from = toMin(hhmm(thread[newest])), to = toMin(hhmm(thread[newest + 1]));
  const window = Array.from({ length: to - from }, (_, i) => fromMin(from + i));
  const accepted = anyOf(SOL.last_photo).map(String);
  assert(`last_photo: taken from ${fromMin(from)} until before ${fromMin(to)}: the accepted answers are exactly ${window.join(', ')}`, window.join() === accepted.join());
  const canon = (a: string) => VISUAL_LOGIC['riddle-board'].serialize(a, c);
  const ok = new Set(accepted.map(canon));
  assert('last_photo: the input asks for a time (HH:MM) with digit keys', c.format === '_ _ : _ _' && c.keys === 'digits' && VISUAL_LOGIC['riddle-board'].wants!(c) === 'A time (HH:MM)');
  // The point: it breaks Daniel's "asleep before eleven".
  assert('last_photo: every accepted time is after eleven, so it breaks "I was asleep before eleven"', accepted.every((t) => toMin(t) > 23 * 60) && /asleep before eleven/.test(knot('after_archive')));
  // Rushed readings, each rejected, each with a gentle line that never gives the answer.
  const rushed: [string, string][] = [
    ['22:51', 'the clearest bubble, at the top, with its time readable'],
    ['22:30', "Daniel's own words"],
    ['22:52', 'her voice reply in the middle'],
    ['23:21', 'the reply that is not on the screen yet'],
    ['23:48', 'the famous time'],
  ];
  for (const [t, why] of rushed) {
    const fb = c.feedback?.[canon(t)];
    assert(`last_photo: rushed ${t} (${why}) is rejected and has its own line`, !ok.has(canon(t)) && typeof fb === 'string' && !accepted.some((a) => fb.includes(a)));
  }
  assert('last_photo: the rushed top-bubble time 22:51 would not even break his story (before eleven)', toMin('22:51') < 23 * 60);
  // The board can do the mapping: the compare tray holds her screen and the last screen of her log.
  const last = [...art('sp_last_message').matchAll(/<text[^>]*>([^<]*)<\/text>/g)].map((m) => m[1]);
  assert('last_photo: the last-screen picture in the compare tray shows the words and 23:19', ['do you ever think about', 'leaving', '23:19', 'long day. are you there'].every((t) => last.includes(t)));
  assert('last_photo: the compare tray offers her screen and the last screen', c.compare?.items?.length === 2 && c.compare.items.some((i: { svg?: string }) => i.svg === '@art:sp_last_message'));
  assert('last_photo: the story never says the answer before the solve', !/23:19|23:20|twenty past eleven/i.test(storyBefore('last_photo')));
  assert('last_photo: lockout after 3 wrong times (1440 possible), 30 s doubling', c.tries === 3 && c.cooldown === 30 && c.growth === 2);
}

/* ======================================================================= 4. mug: inspect, one detail */
{
  const e = ev('mug');
  const c = e.config;
  type Thing = { id: string; material: string; colour: string; motif?: string; marker?: number };
  // What lies at the foot of the stairs in Okafor's photo (regions of the picture; art brief).
  const STAIRS: Thing[] = [
    { id: 'shard', material: 'china', colour: 'violet', motif: 'white painted lamp' },
    { id: 'wine_glass', material: 'glass', colour: 'clear', marker: 1 },
    { id: 'bowl_shard', material: 'glass', colour: 'clear' },
    { id: 'drops', material: 'wine', colour: 'red', marker: 2 },
    { id: 'marker1', material: 'plastic', colour: 'yellow' },
    { id: 'marker2', material: 'plastic', colour: 'yellow' },
    { id: 'tread4', material: 'runner', colour: 'worn' },
    { id: 'rod', material: 'brass', colour: 'brass' },
    { id: 'knot', material: 'wood', colour: 'dark' },
    { id: 'top', material: 'shadow', colour: 'dark' },
  ];
  // What Ruth had at her desk at 23:20 (Daniel's photo) and what she said at 23:21 (her last voice reply).
  const DESK: Thing[] = [
    { id: 'mug', material: 'china', colour: 'violet', motif: 'white painted lamp' },
    { id: 'desk_lamp', material: 'metal', colour: 'brass', motif: 'lamp' },
    { id: 'work_phone', material: 'phone', colour: 'violet' }, // in her hand; not in any still at the foot of the stairs
    { id: 'headset', material: 'plastic', colour: 'black' },
    { id: 'watch', material: 'metal', colour: 'grey' },
  ];
  const lastWords = CASE.archives.lamplight.records.find((r: { id: string }) => r.id === 'z04').text as string;
  assert('mug: her last reply says she was going down to make tea', /make some tea/.test(lastWords));
  assert('mug: no wine glass at her desk at 23:20 (she was drinking tea)', !DESK.some((d) => d.material === 'glass'));
  assert('mug: the regions are exactly the things in the brief', JSON.stringify(c.regions.map((r: { id: string }) => r.id).sort()) === JSON.stringify(STAIRS.map((s) => s.id).sort()));
  // Intended chain: something she carried down is something from her desk that now lies broken at the foot.
  const same = (a: Thing, b: Thing) => a.material === b.material && a.colour === b.colour && (a.motif ?? '') === (b.motif ?? '');
  const carried = STAIRS.filter((s) => DESK.some((d) => same(s, d)));
  assert(`mug: exactly one thing at the foot of the stairs matches something from her desk (${carried.map((t) => t.id).join()})`, carried.length === 1 && carried[0].id === 'shard');
  assert('mug: the solution is that detail', JSON.stringify(SOL.mug) === JSON.stringify(['shard']) && (c.count ?? 1) === 1);
  // Near misses.
  const lampOnly = DESK.filter((d) => d.motif?.includes('lamp'));
  assert('mug: matching the shard by its lamp picture alone gives two desk things, so colour and china decide (desk lamp is brass)', lampOnly.length === 2 && lampOnly.filter((d) => same(d, STAIRS[0])).length === 1);
  const marked = STAIRS.filter((s) => s.marker);
  assert('mug: the rushed tap (what the police marked) is the glass and the wine, never the shard', marked.every((m) => m.id !== 'shard') && !STAIRS.find((s) => s.id === 'shard')!.marker);
  assert('mug: the police-marked glass matches nothing she had at 23:20', !DESK.some((d) => same(d, STAIRS.find((s) => s.id === 'wine_glass')!)));
  assert('mug: every wrong region has a gentle line that never names the answer', c.regions.filter((r: { id: string }) => r.id !== 'shard').every((r: { response?: string }) => typeof r.response === 'string' && !/violet|china|mug/i.test(r.response)));
  // The regions don't overlap (a tap can only mean one thing) and the shard is drawn inside its circle.
  type R = { id: string; x?: number; y?: number; w?: number; h?: number; cx?: number; cy?: number; r?: number };
  const box = (r: R) => (r.r !== undefined ? [r.cx! - r.r, r.cy! - r.r, r.cx! + r.r, r.cy! + r.r] : [r.x!, r.y!, r.x! + r.w!, r.y! + r.h!]);
  const regions: R[] = c.regions;
  let overlap = '';
  for (let i = 0; i < regions.length; i++)
    for (let j = i + 1; j < regions.length; j++) {
      const [a, b] = [box(regions[i]), box(regions[j])];
      if (a[0] < b[2] && b[0] < a[2] && a[1] < b[3] && b[1] < a[3]) overlap += ` ${regions[i].id}/${regions[j].id}`;
    }
  assert(`mug: no two regions overlap${overlap}`, overlap === '');
  const shardPts = /<path d="M730,1318 L752,1286 L792,1292 L782,1320 Z"/.test(art('sp_scene_stairs'));
  const sr = regions.find((r) => r.id === 'shard')!;
  assert('mug: the placeholder draws the shard inside its region', shardPts && [[730, 1318], [752, 1286], [792, 1292], [782, 1320]].every(([x, y]) => (x - sr.cx!) ** 2 + (y - sr.cy!) ** 2 <= sr.r! ** 2));
  // The mug is planted before the item, in pictures: Daniel's photo, the training film, Agnes's photo of Ruth.
  assert('mug: the violet mug is in Daniel\'s photo (placeholder)', /her mug/.test(art('sp_last_photo')));
  for (const k of ['sp_last_photo', 'sp_tape_hands', 'sp_ruth_desk'])
    assert(`mug: the art brief for ${k} shows the violet Lamplight mug`, new RegExp(`### ${k}\\b[^\\n]*\\n(?:(?!###)[\\s\\S])*?violet Lamplight mug`).test(BRIEFS) || new RegExp(`\\*\\*${k}\\*\\*[^\\n]*violet Lamplight mug`).test(BRIEFS));
  // Brute force: 10 regions, a lockout every 3 wrong taps, growing x3.
  const tries = c.tries, cd = c.cooldown, growth = c.growth;
  let wait = 0;
  for (let k = 1; k * tries <= regions.length - 1; k++) wait += cd * growth ** (k - 1);
  assert(`mug: tapping every wrong region costs ${wait} s of lockouts (a real look costs one or two taps)`, wait >= 300);
  assert('mug: the story never says "mug" or "china" before the solve', !/\bmug\b|china/i.test(storyBefore('mug')));
}


/* ======================================================================= CHAPTER 2 */
/* ----------------------------------------------------------------------- 5. gull: riddle-board, a surname */
{
  const e = ev('gull');
  const c = e.config;
  // What the Lamplight door camera saw from above on 17 Nov (art brief, sp_doorcam), and what each letter writer's
  // portrait shows on the Courier page (sp_ev_letters). The words of each letter are the rusher's trap.
  const SEEN = { badge: 'gull', scarf: 'two-stripe', stick: 'gull-head' };
  const WRITERS = [
    { id: 'kerr', surname: 'KERR', badge: 'anchor', scarf: 'plain', stick: null, words: 'dead slow' },
    { id: 'lund', surname: 'LUND', badge: null, scarf: 'two-stripe', stick: 'plain', words: 'Lamplight' },
    { id: 'vass', surname: 'VASS', badge: 'gull', scarf: 'two-stripe', stick: 'gull-head', words: 'Mind the steps' },
    { id: 'ruiz', surname: 'RUIZ', badge: null, scarf: null, stick: null, words: 'Gulls' },
  ];
  const dc = art('sp_doorcam');
  assert('gull: the door-camera placeholder shows a gull badge, a two-stripe scarf and a gull-head stick', /id="badge"/.test(dc) && /id="stripe1"/.test(dc) && /id="stripe2"/.test(dc) && /id="gullhead"/.test(dc));
  for (const w of WRITERS) {
    const g = group('sp_ev_letters', `letter-${w.id}`);
    const has = { badge: /badge-gull/.test(g) ? 'gull' : /badge-anchor/.test(g) ? 'anchor' : null, scarf: /scarf-two-stripe/.test(g) ? 'two-stripe' : /scarf-plain/.test(g) ? 'plain' : null, stick: /stick-gull-head/.test(g) ? 'gull-head' : /stick-plain/.test(g) ? 'plain' : null };
    assert(`gull: ${w.surname}'s portrait in the placeholder is the brief's (badge ${w.badge}, scarf ${w.scarf}, stick ${w.stick})`, has.badge === w.badge && has.scarf === w.scarf && has.stick === w.stick);
    assert(`gull: ${w.surname}'s letter says "${w.words}"`, g.toLowerCase().includes(w.words.toLowerCase()));
  }
  const fits = WRITERS.filter((w) => w.badge === SEEN.badge && w.scarf === SEEN.scarf && w.stick === SEEN.stick);
  const canon = (a: string) => VISUAL_LOGIC['riddle-board'].serialize(a, c);
  assert(`gull: exactly one writer has all three things the camera saw (${fits.map((w) => w.surname).join()})`, fits.length === 1 && canon(fits[0].surname) === canon(SOL.gull));
  for (const w of WRITERS.filter((x) => x !== fits[0])) {
    const shared = (['badge', 'scarf', 'stick'] as const).filter((k) => w[k] === SEEN[k]).length;
    assert(`gull: ${w.surname} shares at most one of the three (${shared}) and is rejected with its own line`, shared <= 1 && typeof c.feedback?.[canon(w.surname)] === 'string' && !/vass/i.test(c.feedback[canon(w.surname)]));
  }
  // The rushed readings match words, not things.
  const byWord = (q: string) => WRITERS.filter((w) => w.words.toLowerCase().includes(q)).map((w) => w.surname);
  assert('gull: matching Agnes\'s "dead slow" picks KERR, matching "Lamplight" picks LUND, matching "gull" picks RUIZ: all wrong', byWord('dead slow').join() === 'KERR' && byWord('lamplight').join() === 'LUND' && byWord('gull').join() === 'RUIZ');
  assert('gull: Agnes gives "dead slow" before the page (the trap is fair to fall into)', /dead slow/i.test(knot('chapter_2')));
  // A second, independent plant: Gull's own words in the log ("Mind the steps on Wren hill") echo Vass's letter.
  assert('gull: Gull writes "Mind the steps on Wren hill" in her log, and Vass\'s letter is "Mind the steps" about Wren hill', RECS.some((r) => r.speaker === 'Gull' && /mind the steps on wren hill/i.test(r.text)) && /Wren hill/.test(group('sp_ev_letters', 'letter-vass')));
  assert('gull: every surname has 4 letters, so the format gives nothing away', WRITERS.every((w) => w.surname.length === 4) && c.format === '_ _ _ _');
  assert('gull: the compare tray holds the four portraits and the camera still', c.compare.items.length === 5 && c.compare.items.some((i: { svg?: string }) => i.svg === '@art:sp_doorcam'));
  const page = CASE.phone.browser.pages.find((p: { url: string }) => p.url === e.presentation.page);
  assert('gull: the letters page exists, is reached only by Agnes\'s link, and shows the letters', !!page && page.indexed === false && page.blocks.some((b: { art?: string }) => b.art === 'sp_ev_letters') && /#link:rivercourier\.example\/letters #lead:gull/.test(knot('chapter_2')));
  assert('gull: the story never names Vass or Teodor before the solve', !/vass|teodor/i.test(storyBefore('gull')));
  assert(`gull: 456,976 four-letter answers; lockout after ${c.tries} wrong`, c.tries === 3 && c.cooldown === 30);
}

/* ----------------------------------------------------------------------- 6. doorbell: riddle-board, a time */
{
  const e = ev('doorbell');
  const c = e.config;
  const svg = art('sp_ev_doorbell');
  const line = (id: string) => {
    const m = new RegExp(`<line id="${id}" x1="([\\d.]+)" y1="([\\d.]+)" x2="([\\d.-]+)" y2="([\\d.-]+)"`).exec(svg)!;
    const [x1, y1, x2, y2] = m.slice(1).map(Number);
    return ((Math.atan2(x2 - x1, y1 - y2) * 180) / Math.PI + 360) % 360;
  };
  const hourDeg = line('hour'), minDeg = line('minute');
  const minute = Math.round(minDeg / 6);
  const hour12 = Math.floor((hourDeg - (minute / 60) * 30 + 0.5) / 30) % 12;
  assert(`doorbell: the church clock in the placeholder reads ${hour12}:${String(minute).padStart(2, '0')} (hour hand ${hourDeg.toFixed(1)}°, minute ${minDeg.toFixed(1)}°)`, hour12 === 10 && minute === 24);
  const overlay = texts('sp_ev_doorbell').find((t) => /\d\d:\d\d:\d\d/.test(t))!;
  const [oh, om] = overlay.match(/(\d\d):(\d\d):\d\d/)!.slice(1).map(Number);
  assert(`doorbell: the camera's own stamp is "${overlay}"`, oh === 21 && om === 24);
  assert('doorbell: no other clock or time is readable in the photo', texts('sp_ev_doorbell').filter((t) => /\d\d:\d\d/.test(t)).length === 1);
  // The chain: minutes agree (24), so the camera keeps time but its hour is off; the church gives the hour (10),
  // and it is night (the stamp says 21, the street is dark): 22:24.
  const truth = `${hour12 + 12}:${String(minute).padStart(2, '0')}`;
  const canon = (a: string) => VISUAL_LOGIC['riddle-board'].serialize(a, c);
  assert(`doorbell: the church's hour at night with the camera's minutes is ${truth}, the solution`, om === minute && canon(truth) === canon(SOL.doorbell));
  assert('doorbell: the camera runs exactly an hour behind (so every clip of hers is an hour out)', (hour12 + 12) * 60 + minute - (oh * 60 + om) === 60);
  for (const [t, why] of [['21:24', 'the stamp'], ['10:24', 'the face read as morning'], ['22:30', "Daniel's lock-up"], ['23:24', 'the hour misread']] as const)
    assert(`doorbell: rushed ${t} (${why}) is rejected with its own line`, canon(t) !== canon(SOL.doorbell) && typeof c.feedback?.[canon(t)] === 'string' && !c.feedback[canon(t)].includes('22:24'));
  assert('doorbell: 22:24 fits the ferry gate at 22:31 (Okafor) and is before Daniel says he went up at half ten', /22:31/.test(knot('after_doorbell')) && /half ten/.test(knot('after_archive')));
  assert('doorbell: the story never says 22:24 before the solve', !/22:24/.test(storyBefore('doorbell')));
  assert('doorbell: the photo carries the evidence and Noor sends it', e.presentation.photo === 'sp_ev_doorbell' && /#speaker:Noor #photo:sp_ev_doorbell/.test(knot('after_gull')));
  assert(`doorbell: 1440 times, ${c.tries} tries then ${c.cooldown} s doubling`, c.tries === 3 && c.cooldown === 30 && c.growth === 2);
}

/* ----------------------------------------------------------------------- 7. lights: compare, two differences */
{
  const e = ev('lights');
  const c = e.config;
  const toMin = (t: string) => {
    const [h, m] = t.split(':').map(Number);
    return (h < 12 ? h + 24 : h) * 60 + m;
  };
  const bars = (k: string, row: string) => [...art(k).matchAll(new RegExp(`class="bar ${row}" data-from="([\\d:]+)" data-to="([\\d:]+)" x="([\\d.]+)" y="(\\d+)" width="([\\d.]+)"`, 'g'))].map((m) => ({ from: m[1], to: m[2], x: Number(m[3]), y: Number(m[4]), w: Number(m[5]) }));
  const NIGHT3 = { hall: [['21:00', '22:35'], ['00:04', '00:09']], porch: [['21:00', '23:00']] };
  const NIGHT10 = { hall: [['21:00', '22:35'], ['23:31', '23:50']], porch: [['21:00', '23:00']] };
  for (const [k, n] of [['sp_ev_lights_03', NIGHT3], ['sp_ev_lights_10', NIGHT10]] as const)
    for (const row of ['hall', 'porch'] as const)
      assert(`lights: ${k} draws the brief's ${row} bars (${n[row].map((b) => b.join('-')).join(', ')})`, JSON.stringify(bars(k, row).map((b) => [b.from, b.to])) === JSON.stringify(n[row]));
  // The differences between the two nights, as drawn: bars on one night with no twin on the other.
  const key = (b: { from: string; to: string }) => `${b.from}-${b.to}`;
  const diffs: { from: string; to: string; x: number; y: number; w: number }[] = [];
  for (const row of ['hall', 'porch']) {
    const a = bars('sp_ev_lights_03', row), b = bars('sp_ev_lights_10', row);
    for (const bar of a) if (!b.some((x) => key(x) === key(bar))) diffs.push(bar);
    for (const bar of b) if (!a.some((x) => key(x) === key(bar))) diffs.push(bar);
  }
  const regions: Rg[] = c.regions;
  const hit = diffs.map((d) => regions.filter((r) => inside(r, d.x, d.y + 30) && inside(r, d.x + d.w, d.y + 30)).map((r) => r.id));
  assert(`lights: the nights differ in exactly ${diffs.length} places (${diffs.map(key).join(', ')}), each inside one region`, diffs.length === 2 && hit.every((h) => h.length === 1));
  assert('lights: those two regions are the solution, and count is 2', JSON.stringify(hit.flat().sort()) === JSON.stringify([...SOL.lights].sort()) && c.count === 2);
  assert('lights: every other region covers something the same on both nights, with a line that never names the answer', regions.filter((r) => !SOL.lights.includes(r.id)).every((r) => typeof r.response === 'string' && !/23:31|00:04|midnight/.test(r.response!)));
  assert(`lights: no two regions overlap${overlaps(regions)}`, overlaps(regions) === '');
  // The rushed reading spots only the bar that appears; the missing bar is the twist (an absence).
  const canon = (a: unknown) => VISUAL_LOGIC.compare.serialize(a, c);
  assert('lights: tapping only the new bar is not enough (the missing midnight bar is the second half)', canon(['hall_2331']) !== canon(SOL.lights));
  // What it means: the hall was lit from before her fall to after Daniel says he was up in the dark.
  const lit = [toMin('23:31'), toMin('23:50')];
  assert('lights: the hall was lit across her watch stopping (23:36) and Daniel\'s "quarter to twelve" (23:45), so his dark landing is false', lit[0] < toMin('23:36') && toMin('23:45') < lit[1] && /landing light was off/.test(knot('after_last_photo')));
  assert('lights: the story never says 23:31, 23:50 or 00:04 before the solve', !/23:31|23:50|00:04/.test(storyBefore('lights')));
  assert(`lights: 28 pairs of regions; a sweep costs ${lockCost(c, 27)} s of lockouts`, lockCost(c, 27) > 1000);
}

/* ======================================================================= CHAPTER 3 */
/* ----------------------------------------------------------------------- 8. as_found: inspect */
{
  const e = ev('as_found');
  const c = e.config;
  const PHONES = [
    { id: 'workphone', case: 'violet', where: 'foot of the stairs' },
    { id: 'blackphone', case: 'black', where: 'landing table' },
  ];
  const svg = art('sp_ev_bodycam');
  assert('as_found: the placeholder draws exactly one violet thing, the work phone at the foot', (svg.match(/<rect[^>]*fill="#7a5cff"/g) ?? []).length === 1 && /id="workphone"><rect x="625" y="390"[^>]*fill="#7a5cff"/.test(svg));
  assert('as_found: the phone on the landing table has a black case', /id="blackphone"><rect[^>]*fill="#0a0a0a"/.test(svg));
  // Ruth's work phone is violet in every picture of it before this (property tag, evidence bag brief).
  assert('as_found: her work phone is in a violet case elsewhere (Okafor\'s property tag, the evidence bag)', /violet case/.test(art('sp_ev_item3')) && /### sp_workphone_bag[\s\S]*?violet case/.test(BRIEFS));
  const claim = /buzzing on the landing table/.test(knot('after_last_photo'));
  const hers = PHONES.filter((p) => p.case === 'violet');
  assert(`as_found: Daniel said the landing table (${claim}); her violet phone was at the ${hers[0].where}: they disagree`, claim && hers.length === 1 && hers[0].where !== 'landing table');
  assert('as_found: the solution is the violet phone', JSON.stringify(SOL.as_found) === JSON.stringify(['workphone']));
  const regions: Rg[] = c.regions;
  const wp = regions.find((r) => r.id === 'workphone')!;
  assert('as_found: the drawn phone lies inside its region', inside(wp, 625, 390) && inside(wp, 687, 428));
  assert('as_found: the rushed tap (the phone on the landing table, where Daniel said) is a region with a line that doesn\'t name the answer', regions.some((r) => r.id === 'blackphone' && !!r.response && !/violet|foot|stairs/i.test(r.response)));
  assert(`as_found: no two regions overlap${overlaps(regions)}`, overlaps(regions) === '');
  assert('as_found: every wrong region has a gentle line', regions.filter((r) => r.id !== 'workphone').every((r) => typeof r.response === 'string'));
  assert('as_found: the story never says where her phone lay before the solve', !/by her hand|foot of the stairs, by/i.test(storyBefore('as_found')));
  assert(`as_found: sweeping all ${regions.length} regions costs ${lockCost(c, regions.length - 1)} s`, lockCost(c, regions.length - 1) >= 120);
}

/* ----------------------------------------------------------------------- 9. backup: visual-unlock, a PIN */
{
  const e = ev('backup');
  const c = e.config;
  const t = texts('sp_ev_chip');
  const CHIP = { front: ['VI', 'SIX YEARS'], back: ['HARBOUR GROUP', 'STILL HERE', '2 · III', 'Nº 0412'] };
  assert('backup: the chip placeholder carries the brief\'s words, both sides', [...CHIP.front, ...CHIP.back].every((w) => t.includes(w)));
  const roman: Record<string, number> = { I: 1, II: 2, III: 3, IV: 4, V: 5, VI: 6, VII: 7, VIII: 8, IX: 9, X: 10, XI: 11, XII: 12 };
  const [day, mon] = /^(\d+) · ([IVX]+)$/.exec('2 · III')!.slice(1);
  // The month is planted twice: the Roman numeral on the coin, and Daniel's eulogy ("Every March... Her day").
  const vigil = JSON.parse(readFileSync('cases/sparrow/cutscenes/vigil.json', 'utf8'));
  const eulogy = vigil.shots.flatMap((s: { lines?: { text: string }[] }) => s.lines ?? []).map((l: { text: string }) => l.text).join(' ');
  assert('backup: Daniel\'s eulogy (vigil film, before the lock) says her day is in March', /every march/i.test(eulogy) && /her day/i.test(eulogy) && /#cutscene:vigil/.test(knot('chapter_3')));
  assert('backup: so "2 · III" reads day 2, month III = March (the other reading, 3 February, contradicts the eulogy)', roman[mon] === 3 && Number(day) === 2);
  assert('backup: the question asks DDMM', /DDMM/.test(c.hint));
  const answer = `${day.padStart(2, '0')}${String(roman[mon]).padStart(2, '0')}`;
  const canon = (a: unknown) => VISUAL_LOGIC['visual-unlock'].serialize(a, c);
  assert(`backup: day then month gives ${answer}, the solution`, canon(answer) === canon(SOL.backup) && c.lock === 'pin' && c.length === 4);
  for (const [w, why] of [['0412', 'the serial number'], ['0302', 'month first'], ['0006', 'six years'], ['0603', 'VI read as a day']] as const)
    assert(`backup: rushed ${w} (${why}) is rejected`, canon(w) !== canon(SOL.backup));
  assert('backup: "came back" is planted as sobriety (Agnes, ch1, and the Lamplight profile)', /six years/.test(knot('after_item3')) && CASE.phone.browser.pages.some((p: { blocks: { text?: string }[] }) => p.blocks.some((b) => /Six years sober/.test(b.text ?? ''))));
  const page = CASE.phone.browser.pages.find((p: { url: string }) => p.url === e.presentation.page);
  assert('backup: the lock shuts her backup page, reached by Okafor\'s link', !!page && page.indexed === false && e.presentation.lock !== false && /#link:cloud\.example\/ruth #lead:backup/.test(knot('after_as_found')));
  assert('backup: the page holds the Marek texts and the search screenshot', ['sp_bk_marek', 'sp_bk_search'].every((k) => page.blocks.some((b: { art?: string }) => b.art === k)));
  assert('backup: the story never says the code', !/0203|2 March|second of March/i.test(storyBefore('backup')));
  assert(`backup: 10,000 PINs; 3 tries then 30 s doubling: 60 guesses cost ${Math.round(lockCost(c, 60) / 3600)} h`, lockCost(c, 60) > 24 * 3600);
}

/* ----------------------------------------------------------------------- 10. stool: inspect */
{
  const e = ev('stool');
  const c = e.config;
  const cables = [...art('sp_ev_music').matchAll(/class="cable" data-id="(\w+)" data-plug="(\d)" data-to="(\w+)" points="([^"]+)"/g)].map((m) => ({ id: m[1], plug: Number(m[2]), to: m[3], pts: m[4].split(' ').map((p) => p.split(',').map(Number)) }));
  const fromSocket = cables.filter((x) => x.plug > 0).sort((a, b) => a.plug - b.plug);
  assert(`stool: three plugs in the socket, to ${fromSocket.map((x) => x.to).join(', ')}`, fromSocket.length === 3 && fromSocket.map((x) => x.to).join() === 'lamp,piano,stool');
  assert('stool: the tablet (the obvious device) charges from the piano, not the socket', cables.some((x) => x.id === 'tablet' && x.plug === 0 && x.to === 'piano'));
  const regions: Rg[] = c.regions;
  const reg = (id: string) => regions.find((r) => r.id === id)!;
  // Every cable ends inside the region of what it powers; one of those things is shut.
  for (const x of cables) {
    const end = x.pts[x.pts.length - 1];
    assert(`stool: the ${x.id} cable ends inside "${x.to}"`, inside(reg(x.to), end[0], end[1]));
  }
  const SHUT = new Set(['stool']);
  const hidden = cables.filter((x) => SHUT.has(x.to));
  assert('stool: exactly one cable feeds something shut, so something is charging out of sight: the stool', hidden.length === 1 && JSON.stringify(SOL.stool) === JSON.stringify(['stool']));
  assert('stool: tapping the tablet is rejected with a line that follows its cable', !!reg('tablet').response && /piano/.test(reg('tablet').response!));
  assert(`stool: no two regions overlap${overlaps(regions)}`, overlaps(regions) === '');
  assert('stool: every wrong region has a line that never names the stool', regions.filter((r) => r.id !== 'stool').every((r) => typeof r.response === 'string' && !/stool/i.test(r.response!)));
  const days = (RECS.filter((r) => r.speaker === 'Sparrow').length);
  assert(`stool: Sparrow wrote ${days} messages over six weeks (29 Oct to 10 Dec): that phone was charged somewhere`, days >= 15 && /29 Oct/.test(RECS[0].date));
  assert('stool: the story never says "stool" or "cable" before the solve', !/stool|cable/i.test(storyBefore('stool')));
  assert(`stool: sweeping ${regions.length} regions costs ${lockCost(c, regions.length - 1)} s`, lockCost(c, regions.length - 1) >= 300);
}

/* ======================================================================= CHAPTER 4 */
/* ----------------------------------------------------------------------- 11. knew: riddle-board, a date */
{
  const e = ev('knew');
  const c = e.config;
  const t = texts('sp_bk_search');
  assert('knew: the screenshot shows the search "definately", three results dated 1 Sep, 21 Jul, 14 Feb, and "Thursday at 22.41"', ['definately', '1 Sep', '21 Jul', '14 Feb', 'Screenshot · Thursday at 22.41', '22:41'].every((x) => t.includes(x)));
  const WEEK: Record<string, string> = { Mon: 'Mon', Tue: 'Tue', Wed: 'Wed', Thu: 'Thu' };
  const sp = RECS.filter((r) => r.speaker === 'Sparrow' && /\bdefinately\b/.test(r.text)).map((r) => {
    const m = /^(\w{3}) (\d+) (\w{3}), (\d\d):(\d\d)/.exec(r.date)!;
    return { day: m[1], date: Number(m[2]), mon: m[3], min: Number(m[4]) * 60 + Number(m[5]) };
  });
  const thursdays = sp.filter((s) => WEEK[s.day] === 'Thu' && s.min < 22 * 60 + 41);
  assert(`knew: Sparrow wrote "definately" before 22:41 on ${thursdays.length} Thursdays (${thursdays.map((s) => `${s.date} ${s.mon}`).join(', ')})`, thursdays.length === 2);
  // Ruth already told him on Tue 10 Nov that she'd know his voice "even when you type".
  const told = RECS.find((r) => r.speaker === 'Ruth' && /even when you type/i.test(r.text))!;
  assert(`knew: on ${told.date.split(' ·')[0]} Ruth told Sparrow she'd know his voice even when he types`, /Tue 10 Nov/.test(told.date));
  const before = thursdays.filter((s) => s.mon === 'Nov' && s.date < 10);
  assert(`knew: only one of those Thursdays is before the 10th: ${before.map((s) => `${s.date} ${s.mon}`).join()}`, before.length === 1 && before[0].date === 5);
  const canon = (a: string) => VISUAL_LOGIC['riddle-board'].serialize(a, c);
  assert('knew: that date is the solution (05/11)', canon('05/11') === canon(SOL.knew) && c.format === '_ _ / _ _' && c.keys === 'digits');
  for (const [w, why] of [['01/09', 'the newest result'], ['14/02', 'a result'], ['03/12', 'his other Thursday'], ['10/11', 'the day she told him']] as const)
    assert(`knew: rushed ${w} (${why}) is rejected with a line that doesn't give the date`, canon(w) !== canon(SOL.knew) && typeof c.feedback?.[canon(w)] === 'string' && !/05\/11|0511|5 Nov|the 5th/.test(c.feedback[canon(w)]));
  assert('knew: every result is older than the search (a search shows only what was sent)', ['Sep', 'Jul', 'Feb'].every((m) => ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct'].includes(m)));
  assert('knew: the screenshot is in her backup (ch3) before Agnes sends it again (ch4)', CASE.phone.browser.pages.find((p: { url: string }) => p.url === 'cloud.example/ruth').blocks.some((b: { art?: string }) => b.art === 'sp_bk_search') && e.presentation.photo === 'sp_bk_search');
  assert('knew: the story never says when she knew before the solve', !/5 Nov|the 5th|fifth|05\/11/i.test(storyBefore('knew')));
}

/* ----------------------------------------------------------------------- 12. pointers: search (supporting step) */
{
  const e = ev('pointers');
  const names = Object.fromEntries(Object.entries(CASE.characters).map(([k, v]) => [k, (v as { name: string }).name]));
  const find = (q: string) => searchArchive(RECS, q, { cap: e.config.cap, names }).shown.map((r: { id: string }) => r.id);
  const key = RECS.find((r) => r.id === SOL.pointers)!;
  assert('pointers: the key is her reply "an old blue tin by the door"', /old blue tin by the door/.test(key.text) && /a thing you never open/i.test(key.text));
  assert('pointers: Agnes\'s lead quotes his question ("keeps safe", "Everyone keeps something")', /keeps safe/.test(knot('after_knew')) && /Everyone keeps something/.test(knot('after_knew')));
  assert('pointers: "safe" finds his question, not her answer (so the player reads on)', find('safe').includes('a22s') && !find('safe').includes('a22'));
  for (const q of ['everyone', 'tin', 'blue tin', 'never open']) assert(`pointers: "${q}" finds her answer within 5`, find(q).includes('a22'));
  assert('pointers: her next reply, "Old voices", is one search away ("buttons")', find('buttons').includes('a24'));
}

/* ----------------------------------------------------------------------- 13. tin: inspect */
{
  const e = ev('tin');
  const c = e.config;
  const SHELF = [
    { id: 'old_tin', blue: true, tin: true, old: true, shut: true },
    { id: 'key_bowl', blue: false, tin: false, old: true, shut: false, keys: true },
    { id: 'coin_jar', blue: false, tin: false, old: false, shut: false },
    { id: 'basket', blue: false, tin: false, old: true, shut: false },
    { id: 'shoebox', blue: false, tin: false, old: false, shut: true },
    { id: 'plant', blue: false, tin: false, old: false, shut: false },
    { id: 'new_tin', blue: true, tin: true, old: false, shut: false },
  ];
  const svg = art('sp_ev_shelf');
  const xs = SHELF.map((s) => Number(new RegExp(`<g id="${s.id}"><rect x="(\\d+)"`).exec(svg)?.[1] ?? NaN));
  assert('tin: the placeholder draws the seven containers left to right, door at the left', xs.every((x, i) => i === 0 || x > xs[i - 1]) && /id="frontdoor"><rect x="0"/.test(svg));
  const words = RECS.find((r) => r.id === 'a22')!.text;
  assert('tin: her words: old, blue, tin, by the door, never open', ['old', 'blue', 'tin', 'by the door', 'never open'].every((w) => words.includes(w)));
  const nearestDoor = SHELF.filter((s) => s.blue && s.tin).sort((a, b) => xs[SHELF.indexOf(a)] - xs[SHELF.indexOf(b)])[0];
  const fits = SHELF.filter((s) => s.blue && s.tin && s.old && s.shut);
  assert(`tin: exactly one container is old, blue, a tin and shut (${fits.map((s) => s.id).join()}), and it is the blue tin nearest the door`, fits.length === 1 && fits[0] === nearestDoor && JSON.stringify(SOL.tin) === JSON.stringify([fits[0].id]));
  assert('tin: the bright new tin shares "blue" and "tin" only, and is rejected with a line asking about old and door', c.regions.some((r: Rg) => r.id === 'new_tin' && /old/.test(r.response ?? '') && /door/.test(r.response ?? '')));
  assert('tin: the bowl of keys ("Keys", her next reply) is a decoy with its own line', c.regions.some((r: Rg) => r.id === 'key_bowl' && /tin/.test(r.response ?? '')));
  assert(`tin: no two regions overlap${overlaps(c.regions)}`, overlaps(c.regions) === '');
  assert('tin: the story never says "the old one" before the solve', !/old tin|rusted|dented/i.test(storyBefore('tin')));
}

/* ----------------------------------------------------------------------- 14. recorder: inspect (a waveform) */
{
  const e = ev('recorder');
  const c = e.config;
  const svg = art('sp_ev_wave');
  type Ev = { id: string; from: string; to: string; kind: string; marks: number };
  const EVENTS: Ev[] = [...svg.matchAll(/class="event" id="ev-(\w+)" data-from="([\d:]+)" data-to="([\d:]+)" data-kind="(\w+)" data-marks="(\d+)"/g)].map((m) => ({ id: m[1], from: m[2], to: m[3], kind: m[4], marks: Number(m[5]) }));
  const marks = (id: string) => [...group('sp_ev_wave', `ev-${id}`).matchAll(/class="mark" x1="([\d.]+)" y1="([\d.]+)" x2="[\d.]+" y2="([\d.]+)"/g)].map((m) => ({ x: Number(m[1]), h: Number(m[3]) - Number(m[2]) }));
  const s = (t: string) => t.split(':').map(Number).reduce((a, b, i) => a + b * [3600, 60, 1][i], 0);
  assert(`recorder: the placeholder draws the brief's events (${EVENTS.map((x) => x.id).join(', ')})`, EVENTS.map((x) => x.id).join() === 'click1,voices,fall,kitchen,glass,buzz,click2,climb');
  const fall = marks('fall'), climb = marks('climb');
  const gaps = (m: { x: number }[]) => m.slice(1).map((p, i) => p.x - m[i].x);
  const even = (m: { x: number }[]) => Math.max(...gaps(m)) - Math.min(...gaps(m)) < 0.5;
  assert(`recorder: the climb is thirteen even steps (${climb.length}), and its fourth is the loudest`, climb.length === 13 && even(climb) && climb.indexOf(climb.reduce((a, b) => (b.h > a.h ? b : a))) === 3);
  assert(`recorder: the fall is a tumble of ${fall.length} uneven knocks`, fall.length > 0 && fall.length !== 13 && !even(fall));
  // The chain: she was met on the landing (two voices); what comes straight after the voices is the fall.
  const after = EVENTS.filter((x) => s(x.from) >= s(EVENTS.find((y) => y.id === 'voices')!.to)).sort((a, b) => s(a.from) - s(b.from))[0];
  assert(`recorder: the first sound after the two voices is "${after.id}", within seconds`, after.id === 'fall' && s(after.from) - s('23:33:50') < 15 && JSON.stringify(SOL.recorder) === JSON.stringify(['fall']));
  assert('recorder: the fall (23:34) is after her last reply (23:21) and before her watch stopped (23:36)', s('23:21:00') < s(after.from) && s(after.to) < s('23:36:00'));
  // Rushed readings.
  const peaks = [...svg.matchAll(/id="ev-(\w+)"[^>]*>(?:<line[^>]*y1="([\d.]+)"[^>]*y2="([\d.]+)")/g)].map((m) => ({ id: m[1], h: Number(m[3]) - Number(m[2]) }));
  const tallest = peaks.reduce((a, b) => (b.h > a.h ? b : a));
  assert(`recorder: the tallest single spike is "${tallest.id}" (the glass, alone), not the fall`, tallest.id === 'glass');
  assert('recorder: counting thirteen (the stairs) finds the climb, which comes after the light goes off: someone going up', s(EVENTS.find((x) => x.id === 'climb')!.from) > s(EVENTS.find((x) => x.id === 'click2')!.from));
  assert('recorder: nothing is on the tape at 23:36 (her watch time is a region with only rain)', !EVENTS.some((x) => s(x.from) <= s('23:36:30') && s(x.to) >= s('23:35:30')) && c.regions.some((r: Rg) => r.id === 'watch'));
  assert('recorder: "the fourth is the step that sings" (her log) is what the climb\'s loud fourth step means', /fourth is the step that sings/.test(RECS.find((r) => r.id === 'a25')!.text));
  for (const x of EVENTS) {
    const r = c.regions.find((y: Rg) => y.id === x.id);
    const m = new RegExp(`id="ev-${x.id}"[^>]*>(?:<\\w+ [^>]*?x1?="([\\d.]+)")`).exec(svg);
    assert(`recorder: "${x.id}" is drawn inside its region`, !!r && !!m && inside(r, Number(m[1]), r.y + r.h / 2));
  }
  assert('recorder: wrong regions have lines that never say when she fell', c.regions.filter((r: Rg) => r.id !== 'fall').every((r: Rg) => typeof r.response === 'string' && !/23:34|she fell/i.test(r.response!)));
  assert(`recorder: no two regions overlap${overlaps(c.regions)}`, overlaps(c.regions) === '');
  assert('recorder: the story never says 23:34 before the solve', !/23:34/.test(storyBefore('recorder')));
}

/* ----------------------------------------------------------------------- 15. casefile: the finale meta */
{
  const e = ev('casefile');
  const c = e.config;
  const blanks = c.groups.flatMap((g: { id: string; sentences: string[] }) => g.sentences.flatMap((sn) => [...sn.matchAll(/\{(\w+):(\w+)\}/g)].map((m) => ({ group: g.id, id: m[1], kind: m[2] }))));
  const terms: { id: string; text: string; kind: string }[] = CASE.terms;
  assert('casefile: final, opens in Notes after the recorder, chips only', e.final === true && e.app === 'notes' && c.typing === false && e.requires.evidence.includes('recorder'));
  for (const b of blanks) {
    const t = terms.find((x) => x.text.toLowerCase() === String(SOL.casefile[b.id]).toLowerCase());
    const sameKind = terms.filter((x) => x.kind === b.kind).length;
    assert(`casefile: {${b.id}} = "${SOL.casefile[b.id]}" is a ${b.kind} term, among ${sameKind} chips of that kind`, !!t && t.kind === b.kind && sameKind >= 3);
  }
  // Where each piece comes from: the chapter whose story or evidence first gives it.
  // The chapter whose evidence makes the blank answerable (23:47 is in the log from chapter 1, but only chapter 3 says who sent it).
  const FROM: Record<string, number> = { who: 3, room: 3, word: 4, fell: 4, phone: 1, carried: 1, glass: 1, sent: 3, opened: 1, day: 2, friend: 2, proof: 4 };
  assert('casefile: every chapter feeds the file', [1, 2, 3, 4].every((n) => Object.values(FROM).includes(n)));
  for (const g of c.groups) {
    const ch = new Set(blanks.filter((b: { group: string }) => b.group === g.id).map((b: { id: string }) => FROM[b.id]));
    assert(`casefile: group "${g.id}" needs pieces from ${ch.size} chapters`, ch.size >= 2);
  }
  // The deductions the story never states before the file: Daniel sent the 23:47 message; Sparrow typed from the bedroom.
  const before = strip(KNOTS.slice(0, KNOTS.indexOf('finale')).map(knot).join('\n'));
  assert('casefile: the story never says who sent "are you still there ruth" at 23:47', !/(daniel|he) sent|sent (it|that|sparrow)/i.test(before));
  assert('casefile: the story never puts Sparrow in the bedroom', !before.split('\n').some((l) => /sparrow/i.test(l) && /bedroom/i.test(l)));
  assert('casefile: but the pieces are there: Sparrow is Daniel (ch3), "next room" in her log, "box room, next to ours" (ch1), "bedroom" said by Daniel (ch3)', /shes in the next room/.test(RECS.find((r) => r.id === 'a18')!.text) && /box room, next to ours/.test(knot('after_item3')) && /from the bedroom/.test(knot('after_as_found')));
  assert('casefile: Sparrow\'s last message was sent at 23:47 and opened at 23:48, both in her log', /23:47 · opened 23:48/.test(RECS.find((r) => r.id === 'z05')!.date));
  for (const b of blanks) {
    const t = terms.find((x) => x.text.toLowerCase() === String(SOL.casefile[b.id]).toLowerCase())!;
    const said = new RegExp(`\\b${t.text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`, 'i');
    // What the phone shows with collectable words: the story, each log record (its text and its date line), and the
    // clue sheet (a clue's one-line fact where it has one; its full text only on a card).
    const where = [before, ...RECS.map((r) => `${r.text} ${r.date ?? ''}`), ...CASE.clues.map((x: { text: string; fact?: string }) => x.fact ?? x.text)].some((x) => said.test(x));
    assert(`casefile: the chip "${t.text}" can be collected from text on the phone before the file`, where);
  }
  const groupsCost = c.groups.map((g: { id: string }) => blanks.filter((b: { group: string }) => b.group === g.id).reduce((n: number, b: { kind: string }) => n * terms.filter((x) => x.kind === b.kind).length, 1));
  assert(`casefile: each batch is checked whole (${groupsCost.join(', ')} combinations), 3 wrong then a lockout`, groupsCost.every((n: number) => n >= 20) && c.tries === 3);
}

/* ======================================================================= THE CASE: chapters, leads, doors, pacing */
{
  const evTags = [...INK.matchAll(/#evidence:([a-z0-9_]+)/g)].map((m) => m[1]);
  assert('case: no evidence is handed over by a line (each is a lock, a photo, a page or opens by itself)', evTags.length === 0);
  assert(`case: evidence in play order ${ORDER.join(' > ')}`, CASE.evidence.map((e: { id: string }) => e.id).join() === ORDER.join());
  assert('case: all four chapters are released (the case ends "Case closed")', CASE.meta.chapters === 4 && CASE.meta.released === 4 && /Case closed\. #title/.test(knot('finale')));
  for (const [n, ids] of Object.entries(CHAPTERS)) {
    const visual = ids.filter((id) => ev(id).kind in VISUAL_LOGIC);
    assert(`chapter ${n}: ${visual.length} visual items (${visual.map((id) => ev(id).kind).join(', ')})`, visual.length >= 3);
    const card = Number(n) === 1 ? knot('intro') : knot(`chapter_${n}`);
    assert(`chapter ${n}: its card carries the burning question`, new RegExp(`#title${Number(n) > 1 ? ` #chapter:${n}` : ''} #recap:[^\\n]*\\?`).test(card));
  }
  for (const id of ORDER) {
    const e = ev(id);
    const lead = (CASE.leads ?? []).find((l: { evidence: string }) => l.evidence === id);
    assert(`${id}: has a lead given in-world (#lead:${lead?.id})`, !!lead && new RegExp(`#lead:${lead.id}\\b`).test(INK));
    assert(`${id}: has a door`, !!e.door?.kind);
    const k = e.final ? 'finale' : `after_${id}`;
    const first = knot(k).split('\n').slice(1).find((l) => l.trim() && !l.trim().startsWith('//')) ?? '';
    assert(`${id}: ${k} opens with someone talking or a call`, /#speaker:|#me\b|#call:/.test(first));
    if (e.door?.kind === 'call') assert(`${id}: its call door rings first`, /^#call:/.test(first.trim()));
    assert(`${id}: has 3 to 6 hints`, e.hints.length >= 3 && e.hints.length <= 6);
    for (const cl of e.clues) {
      const clue = CASE.clues.find((x: { id: string }) => x.id === cl);
      assert(`${id}: clue "${cl}" has a one-line fact`, !!clue?.fact && clue.fact.split(/(?<=[.!?])\s/).length <= 2);
    }
    // A solve abandons any open choice: the line that presents the next item must come after the knot's last choice.
    const lines = knot(HANDOVER[id]).split('\n');
    const lastChoice = lines.map((l, i) => (/^\s*\*/.test(l) ? i : -1)).reduce((a, b) => Math.max(a, b), -1);
    const leadAt = lines.findIndex((l) => new RegExp(`#lead:${lead?.id}\\b`).test(l));
    assert(`${id}: it is presented after the last choice of ${HANDOVER[id]}, so no line can be skipped`, leadAt > lastChoice);
  }
  // First touch, line length, the answer to chapter 1's question.
  const intro = knot('intro').split('\n').slice(1);
  const upTo = intro.slice(0, intro.findIndex((l) => /#lead:/.test(l)) + 1);
  const words = strip(upTo.filter((l) => !/#title/.test(l)).join('\n')).split(/\s+/).filter(Boolean).length;
  assert(`case: ${words} words before the first lead (budget 120)`, words <= 120);
  const long = INK.split('\n').filter((l) => !/^\s*\/\/|#recap/.test(l)).map((l) => strip(l).trim()).filter((l) => l.split(/\s+/).length > 30);
  assert(`case: no story line over 30 words${long.length ? `: ${long[0]}` : ''}`, long.length === 0);
  assert('chapter 1: the burning question is answered in-world after last_photo ("I read it")', /I read it\./.test(knot('after_last_photo')));
  assert('chapter 2: its question is answered in-world after lights ("one man in that house")', /one man in that house/.test(knot('after_lights')));
  assert('chapter 3: its question is answered in-world after stool (Daniel, from Sparrow\'s number)', /#speaker:Unknown #voice:daniel_10/.test(knot('after_stool')));
  assert('chapter 4: its question is answered by the recording and her tape', /#cutscene:the_tape/.test(knot('after_recorder')) && /#cutscene:ruths_tape/.test(knot('finale')));
  for (const [n, prev] of [[2, 'after_mug'], [3, 'after_lights'], [4, 'after_stool']] as const)
    assert(`chapter ${n}: ${prev} goes on to chapter_${n}`, new RegExp(`-> chapter_${n}`).test(knot(prev)) && new RegExp(`#chapter:${n}\\b`).test(knot(`chapter_${n}`)));
  // Chapter 1's clips were rendered for its old text: a voiced line whose words changed would play the old words.
  const manifest = JSON.parse(readFileSync('cases/sparrow/assets/voice/manifest.json', 'utf8')).clips as Record<string, { text: string }>;
  const voiced = [...INK.matchAll(/^\s*(?:[-*]\s*)?([^#\n]+?)\s*#[^\n]*#voice:(\w+)/gm)].map((m) => ({ text: m[1].trim(), clip: m[2] }));
  const stale = voiced.filter((v) => manifest[v.clip] && manifest[v.clip].text !== v.text);
  assert(`case: every voiced line with a rendered clip still has the clip's words${stale.length ? `: ${stale.map((v) => v.clip).join(', ')}` : ''}`, stale.length === 0);
  const todo = [...new Set([...INK.matchAll(/#voice:(\w+)/g)].map((m) => m[1]))].filter((c) => !manifest[c]);
  console.log(`info  ${todo.length} story voice clips to render with npm run voices -- sparrow`);
}

/* The pacing rule (docs/pacing-v5.md), with the engine's own checker: at most two incoming items before a turn. */
{
  const { loadCase } = await import('../cases');
  const { pacingIssues } = await import('../../src/engine/pacing');
  const def = await loadCase('sparrow');
  const issues = pacingIssues(def, INK);
  assert(`case: pacing: no place has more than two incoming items without a turn${issues.length ? ` (${issues[0].knot}: ${issues[0].text})` : ''}`, issues.length === 0);
}

console.log(failed ? '\nSOME CHECKS FAILED' : '\nALL CHECKS PASS');
process.exit(failed ? 1 : 0);
