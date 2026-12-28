/**
 * SPARROW, chapter 1: proof for the visual evidence (docs/sparrow-bible.md section 9, docs/visual-evidence-v4.md).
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
const ORDER = ['item3', 'archive', 'last_photo', 'mug'];
const KNOTS = ['intro', 'after_item3', 'after_archive', 'after_last_photo', 'after_mug'];
/** The story the player has read before an item is solved (its own handover knot included). */
const storyBefore = (id: string) => strip(KNOTS.slice(0, ORDER.indexOf(id) + 1).map(knot).join('\n'));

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

/* ======================================================================= 5. the chapter: leads, doors, flow */
{
  const evTags = [...INK.matchAll(/#evidence:([a-z0-9_]+)/g)].map((m) => m[1]);
  assert('chapter: no evidence is handed over by a line (each is a lock, a photo or opens by itself)', evTags.length === 0);
  assert(`chapter: evidence in play order ${ORDER.join(' > ')}`, CASE.evidence.map((e: { id: string }) => e.id).join() === ORDER.join());
  const visual = CASE.evidence.filter((e: { kind: string }) => e.kind in VISUAL_LOGIC);
  assert(`chapter: ${visual.length} visual items (${visual.map((e: { kind: string }) => e.kind).join(', ')}), one supporting search`, visual.length === 3 && ev('archive').kind === 'search');
  for (const id of ORDER) {
    const e = ev(id);
    const lead = (CASE.leads ?? []).find((l: { evidence: string }) => l.evidence === id);
    assert(`chapter: ${id} has a lead given in-world (#lead:${lead?.id})`, !!lead && new RegExp(`#lead:${lead.id}\\b`).test(INK));
    assert(`chapter: ${id} has a door`, !!e.door?.kind);
    assert(`chapter: ${id} has an after_${id} knot whose first line is someone talking or a call`, (() => {
      const first = knot(`after_${id}`).split('\n').slice(1).find((l) => l.trim() && !l.trim().startsWith('//')) ?? '';
      return /#speaker:|#me\b|#call:/.test(first);
    })());
    assert(`chapter: ${id} has 3 to 6 hints`, e.hints.length >= 3 && e.hints.length <= 6);
    for (const cl of e.clues) {
      const clue = CASE.clues.find((x: { id: string }) => x.id === cl);
      assert(`chapter: ${id}'s clue "${cl}" has a one-line fact`, !!clue?.fact && clue.fact.split(/(?<=[.!?])\s/).length <= 2);
    }
  }
  // First touch: the lock is reachable from the start; the intro before the first lead stays short.
  const intro = knot('intro').split('\n').slice(1);
  const upTo = intro.slice(0, intro.findIndex((l) => /#lead:/.test(l)) + 1);
  const words = strip(upTo.filter((l) => !/#title/.test(l)).join('\n')).split(/\s+/).filter(Boolean).length;
  assert(`chapter: ${words} words before the first lead (budget 120)`, words <= 120);
  const long = INK.split('\n').filter((l) => !/^\s*\/\/|#recap/.test(l)).map((l) => strip(l).trim()).filter((l) => l.split(/\s+/).length > 30);
  assert(`chapter: no story line over 30 words${long.length ? `: ${long[0]}` : ''}`, long.length === 0);
  assert('chapter: the burning question is in the chapter card', /#recap:[^\n]*23:48\. Who\?/.test(knot('intro')));
  assert('chapter: the burning question is answered in-world after last_photo ("I read it")', /I read it\./.test(knot('after_last_photo')));
  assert('chapter: the chapter ends on the chapter 2 stop', /#chapter:2/.test(knot('after_mug')));
}

console.log(failed ? '\nSOME CHECKS FAILED' : '\nALL CHECKS PASS');
process.exit(failed ? 1 : 0);
