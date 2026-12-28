/**
 * The cutscene block: timing (shots follow their voice lines, transitions overlap or dip, subtitles never
 * collide, sound beds and music ducking), validation (format and every asset it names), the save
 * recording seen cutscenes in order (opening cutscene and #cutscene tags), the voices tool finding
 * cutscene lines, plug-in effects, and the demo cutscene in The Velvet Room.
 */
import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { createElement as h } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { Compiler } from 'inkjs/full';
import { compileTimeline, envelope, gainAt, lineAt, shotsAt, wobbleKeyframes, DEFAULTS } from '../src/blocks/cutscene/timeline';
import { checkCutscenes } from '../src/blocks/cutscene/validate';
import { CutsceneClock } from '../src/blocks/cutscene/clock';
import { CutsceneCard, seenCutscenes } from '../src/blocks/cutscene';
import type { CutsceneDef } from '../src/blocks/cutscene/schema';
import { buildCase } from '../src/engine/loader';
import { coreRegistry } from '../src/blocks';
import { CaseSession } from '../src/engine/session';
import { MemoryStore, migrate } from '../src/storage/saveStore';
import { checkCase } from '../tools/checkCase';
import { loadCase } from '../tools/cases';
import { extractCutsceneLines } from '../tools/voices/extract';
import type { CaseDef, CaseData } from '../src/engine/types';
import { sharedMusicExists } from './helpers';

const clips: Record<string, number> = { a: 2000, b: 1500 };
const clipMs = (c: string) => clips[c];

const film = (over: Partial<CutsceneDef> = {}): CutsceneDef => ({
  title: 'Test',
  shots: [
    { id: 'one', duration: 4000, in: { type: 'black', ms: 1000 }, layers: [{ art: 'bg' }] },
    { id: 'two', in: { type: 'crossfade', ms: 800 }, layers: [{ art: 'bg' }], lines: [{ text: 'Hello there.', voice: 'a', speaker: 'Ann' }, { text: 'Again.', voice: 'b', speaker: 'Ann', gap: 500 }] },
    { id: 'three', in: { type: 'black', ms: 600 }, duration: 3000, layers: [{ art: 'bg' }], type: [{ text: 'ab c', at: 100, speed: 50, sound: 'key_click' }] },
  ],
  music: { id: 'noir_theme' },
  ambience: [{ id: 'rain', to: 'two' }],
  ...over,
});

describe('cutscene timing', () => {
  const tl = compileTimeline(film(), clipMs);
  it('lays shots out: crossfades overlap the previous shot, dips meet at the cut', () => {
    expect(tl.shots.map((s) => [s.id, s.start, s.end])).toEqual([
      ['one', 0, 4000],
      // lead 500 + clip 2000 + gap 500 + clip 1500 + tail 1100 = 5600, starting 800 before shot one ends
      ['two', 3200, 8800],
      ['three', 8800, 11800],
    ]);
    expect(tl.duration).toBe(11800);
    expect(tl.dips).toEqual([
      { start: 0, end: 1000, color: '#000' },
      { start: 8500, end: 9100, color: '#000' },
    ]);
  });
  it('times lines from their voice clips and keeps subtitles from overlapping', () => {
    expect(tl.lines.map((l) => [l.start, l.end, l.until])).toEqual([
      [3700, 5700, 6150],
      [6200, 7700, 7700 + DEFAULTS.linger],
    ]);
    expect(lineAt(tl, 5000)?.line.text).toBe('Hello there.');
    expect(lineAt(tl, 6175)).toBeUndefined();
    expect(shotsAt(tl, 3500)).toEqual([0, 1]);
  });
  it('falls back to reading time when a clip is missing, and grows shots to fit titles and typing', () => {
    const t2 = compileTimeline({ title: 'x', shots: [{ lines: [{ text: 'A fairly long line of dialogue to read.' }] }, { titles: [{ text: 'T', at: 500, dur: 3000 }] }] });
    expect(t2.lines[0].end - t2.lines[0].start).toBeGreaterThanOrEqual(1400);
    expect(t2.shots[1].duration).toBe(3800);
  });
  it('schedules voices, one-shot keys per typed character, beds over shot ranges and music to the end', () => {
    const kinds = tl.sounds.map((s) => `${s.kind}:${s.id}`);
    expect(kinds.filter((k) => k === 'voice:a' || k === 'voice:b')).toHaveLength(2);
    expect(kinds.filter((k) => k === 'sfx:key_click')).toHaveLength(3); // "ab c": no key for the space
    const rain = tl.sounds.find((s) => s.id === 'rain')!;
    expect([rain.start, rain.end, rain.loop]).toEqual([0, 8800, true]);
    const music = tl.sounds.find((s) => s.kind === 'music')!;
    expect(music.end).toBe(tl.duration);
  });
  it('ducks music under speech and fades beds in and out', () => {
    const music = tl.sounds.find((s) => s.kind === 'music')!;
    const env = envelope(music, tl, 0);
    const at = (t: number) => env.find(([ms]) => ms === t)?.[1];
    expect(tl.duck).toEqual([[3700, 7700]]); // two lines 500 ms apart merge into one dip
    expect(at(3700)).toBeCloseTo(music.volume * tl.duckLevel, 3);
    expect(at(0)).toBe(0);
    expect(gainAt(music, DEFAULTS.bedFadeIn)).toBeCloseTo(music.volume);
    expect(gainAt(music, tl.duration)).toBe(0);
    // resuming mid-way starts at the right level
    expect(envelope(music, tl, 5000)[0]).toEqual([5000, Number((music.volume * tl.duckLevel).toFixed(4))]);
  });
  it('makes the same shake every time, and none without a camera move', () => {
    const shot = { camera: { shake: { amp: 2, at: 100, dur: 300 } } };
    expect(wobbleKeyframes(shot, 1000, 5)).toEqual(wobbleKeyframes(shot, 1000, 5));
    expect(wobbleKeyframes({}, 1000, 5)).toEqual([]);
    const kf = wobbleKeyframes(shot, 1000, 5);
    expect(kf[0].offset).toBe(0);
    expect(kf[kf.length - 1].offset).toBe(1);
  });
});

describe('cutscene clock', () => {
  it('runs, pauses and seeks on one timeline', () => {
    let now = 1000;
    const c = new CutsceneClock(() => now);
    expect(c.now()).toBe(0);
    c.play();
    now += 500;
    expect(c.now()).toBe(500);
    c.pause();
    now += 5000;
    expect(c.now()).toBe(500);
    c.seek(2000);
    c.play();
    now += 250;
    expect(c.now()).toBe(2250);
  });
});

/** A small case built in memory, the same way the loader builds every case. */
async function tinyCase(story: string, extra: Record<string, unknown> = {}, plugins?: (api: any) => void): Promise<CaseDef> {
  const c = new Compiler(story);
  const json = c.Compile().ToJson() as string;
  const data: CaseData = {
    format: 2,
    meta: { id: 'tiny', version: 1, title: 'Tiny', blurb: '', minutes: [1, 2], difficulty: 1 },
    characters: { Ann: { name: 'Ann' } },
    voices: { Ann: 'woman_warm' },
    clues: [],
    evidence: [],
    ...(extra as Partial<CaseData>),
  };
  return buildCase(
    {
      folder: 'tiny',
      data,
      story: json,
      files: { 'art/bg.svg': 'bg.svg', 'voice/a.mp3': 'a.mp3', 'voice/b.mp3': 'b.mp3' },
      svg: { 'art/bg.svg': async () => '<svg viewBox="0 0 9 16"></svg>' },
      cutscenes: { intro_film: film() },
      plugins: plugins ? async () => ({ default: plugins }) : undefined,
    },
    coreRegistry,
  );
}

const env = { sharedSound: (id: string) => ['rain', 'key_click', 'thunder'].includes(id), sharedMusic: (id: string) => id === 'noir_theme' };

describe('cutscene validation', () => {
  it('accepts a well-formed cutscene', async () => {
    const def = await tinyCase('=== intro ===\nHi.\n-> DONE');
    expect(checkCutscenes(def, env)).toEqual({ errors: [], warnings: [] });
  });
  it('names every missing asset and bad setting', async () => {
    const bad = film();
    bad.shots[0].layers = [{ art: 'nope' }, { art: 'bg', motion: 'wobble' }];
    bad.shots[1].lines = [{ text: 'x', voice: 'zzz', speaker: 'Ann' }, { text: '', speaker: 'Bob', voice: 'a' }];
    bad.shots[1].in = { type: 'spin' };
    bad.shots[2].sfx = [{ id: 'boing' }];
    bad.shots[2].effects = [{ id: 'sparkles' }];
    bad.ambience = [{ id: 'rain', from: 'nowhere' }];
    const def = await tinyCase('=== intro ===\nHi.\n-> DONE', { cutscenes: { other: bad }, openingCutscene: 'missing' });
    const errs = checkCutscenes(def, env).errors.join('\n');
    for (const m of ['art "nope" not found', 'unknown motion "wobble"', 'no clip assets/voice/zzz.mp3', 'needs "text"', 'speaker "Bob" has no voice', 'unknown transition "spin"', 'unknown sound "boing"', 'unknown effect "sparkles"', 'no shot "nowhere"', 'openingCutscene "missing"'])
      expect(errs).toContain(m);
  });
  it('checks #cutscene tags in the story', async () => {
    const def = await tinyCase('=== intro ===\nThe night it began. #cutscene:intro_film\nAnd later. #cutscene:nothing\n-> DONE\n=== finale ===\nEnd.\n-> DONE');
    const r = await checkCase(def, { sharedMusic: env.sharedMusic, sharedSound: env.sharedSound });
    expect(r.errors.filter((e) => e.includes('cutscene'))).toEqual(['story tag #cutscene:nothing: no such cutscene (cutscenes/nothing.json or "cutscenes" in case.json)']);
  });
  it('knows plug-in effects and motions, which stay in their case and cannot replace core ones', async () => {
    const custom = film();
    custom.shots[0].effects = [{ id: 'snow' }];
    custom.shots[0].layers = [{ art: 'bg', motion: 'spin' }];
    custom.shots[0].kind = 'snow';
    const withPlugins = await tinyCase('=== intro ===\nHi.\n-> DONE', { cutscenes: { custom } }, (api) => {
      api.registerCutsceneEffect('snow', () => null);
      api.registerCutsceneMotion('spin', () => ({ keyframes: [], options: {} }));
    });
    expect(checkCutscenes(withPlugins, env).errors).toEqual([]);
    const without = await tinyCase('=== intro ===\nHi.\n-> DONE', { cutscenes: { custom } });
    expect(checkCutscenes(without, env).errors.join()).toContain('unknown effect "snow"');
    await expect(tinyCase('=== intro ===\nHi.\n-> DONE', {}, (api) => api.registerCutsceneEffect('snow', () => null)).then(() => tinyCase('=== intro ===\nHi.\n-> DONE', {}, (api) => {
      api.registerCutsceneEffect('x', () => null);
      api.registerCutsceneEffect('x', () => null);
    }))).rejects.toThrow(/registered twice/);
  });
});

describe('seen cutscenes in the save', () => {
  it('plays the opening cutscene before the first line and records it once delivered', async () => {
    const def = await tinyCase('=== intro ===\nFirst line.\nSecond line.\n-> DONE', { openingCutscene: 'intro_film' });
    const s = await CaseSession.open(def, new MemoryStore());
    expect(s.save.feed[0]).toMatchObject({ k: 'beat', block: 'cutscene', tags: { cutscene: 'intro_film' }, text: 'Test' });
    expect(s.save.feed[1]).toMatchObject({ text: 'First line.' });
    expect(s.save.cutscenes).toEqual([]);
    s.deliver(1);
    expect(s.save.cutscenes).toEqual(['intro_film']);
  });
  it('records #cutscene lines in the order they are seen, each once', async () => {
    const story = '=== intro ===\nIt starts. #cutscene:b_film\n* [Go]\n  Then this. #cutscene:intro_film\n  Again. #cutscene:b_film\n- -> DONE';
    const def = await tinyCase(story, { cutscenes: { b_film: film({ title: 'B' }) } });
    const s = await CaseSession.open(def, new MemoryStore());
    expect(s.save.feed[0]).toMatchObject({ block: 'cutscene', text: 'It starts.' });
    s.deliverAll();
    s.choose(0);
    s.deliverAll();
    expect(s.save.cutscenes).toEqual(['b_film', 'intro_film']);
    expect(seenCutscenes(def, s.save).map((c) => c.title)).toEqual(['B', 'Test']);
    s.recordCutscene('intro_film');
    expect(s.save.cutscenes).toHaveLength(2);
  });
  it('gives older saves an empty list', () => {
    expect(migrate({ schema: 2, caseId: 'x', feed: [] })?.cutscenes).toEqual([]);
  });
  it('shows a replay card in the feed', async () => {
    const def = await tinyCase('=== intro ===\nHi.\n-> DONE');
    const ctx = { def, save: { takeovers: { 0: 'answered' } }, openTakeover: () => {} } as any;
    const html = renderToStaticMarkup(h(CutsceneCard, { entry: {} as any, value: 'intro_film', index: 0, live: false, done: () => {}, ctx }));
    expect(html).toContain('Watch again');
    expect(html).toContain('Test');
  });
});

describe('voices tool', () => {
  it('finds voiced cutscene lines (say overrides the spoken text)', () => {
    const { lines } = extractCutsceneLines({ f: { shots: [{ lines: [{ text: 'Shown', say: 'Spoken', voice: 'c1', speaker: 'Ann' }, { text: 'No voice' }] }] } });
    expect(lines).toMatchObject([{ clip: 'c1', text: 'Shown', spoken: 'Spoken', speaker: 'Ann', inCall: false }]);
  });
});

describe('demo: The Velvet Room opening cutscene', () => {
  it('opens the case, validates, and every clip is rendered', async () => {
    const def = await loadCase('velvet-room');
    expect(def.openingCutscene).toBe('cold_open');
    const r = await checkCase(def, { sharedMusic: sharedMusicExists });
    expect(r.errors).toEqual([]);
    const cs = def.cutscenes!.cold_open as unknown as CutsceneDef;
    const voiced = cs.shots.flatMap((s) => s.lines ?? []).filter((l) => l.voice);
    expect(voiced.length).toBeGreaterThanOrEqual(4);
    for (const l of voiced) expect(def.assets.voice[l.voice!]).toBeTruthy();
  });
  it('runs 30 to 45 seconds over 5 to 7 shots, timed by the real clip lengths', async () => {
    const def = await loadCase('velvet-room');
    const manifest = JSON.parse(readFileSync(join(import.meta.dirname, '..', 'cases', 'velvet-room', 'assets', 'voice', 'manifest.json'), 'utf8'));
    const tl = compileTimeline(def.cutscenes!.cold_open as unknown as CutsceneDef, (c) => (manifest.clips[c]?.seconds ?? 0) * 1000 || undefined);
    expect(tl.shots.length).toBeGreaterThanOrEqual(5);
    expect(tl.shots.length).toBeLessThanOrEqual(7);
    expect(tl.duration).toBeGreaterThan(30000);
    expect(tl.duration).toBeLessThan(45000);
    // every line is spoken inside its own shot
    for (const l of tl.lines) expect(l.end).toBeLessThanOrEqual(tl.shots[l.shot].end);
  });
});
