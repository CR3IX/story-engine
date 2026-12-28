/**
 * Cutscene film language (Dec 28, 2026): cutting on the beat, score cues per shot on the music bus,
 * stingers and risers that land on cuts, foley tied to on-screen moves, filtered and ducked beds,
 * camera paths and a handheld operator, whip pans and match cuts, irregular practical-light flicker,
 * the phone buzz, rack focus checks, and the offline mixdown's WAV writer. Old cutscenes keep their
 * timing exactly (tests/cutscene.test.ts).
 */
import { describe, expect, it } from 'vitest';
import { compileTimeline, envelope, cameraKeyframes, wobbleKeyframes, TRANSITIONS, OVERLAP, DEFAULTS } from '../src/blocks/cutscene/timeline';
import { checkCutscenes } from '../src/blocks/cutscene/validate';
import { CORE_EFFECTS, CORE_MOTIONS, flickerKeyframes, withAlpha } from '../src/blocks/cutscene/effects';
import { wavBytes } from '../src/blocks/cutscene/sound';
import type { CutsceneDef } from '../src/blocks/cutscene/schema';
import { buildCase } from '../src/engine/loader';
import { coreRegistry } from '../src/blocks';
import { Compiler } from 'inkjs/full';
import type { CaseData } from '../src/engine/types';

const film = (over: Partial<CutsceneDef> = {}): CutsceneDef => ({
  title: 'Film',
  bpm: 60,
  shots: [
    {
      id: 'a',
      beats: 4,
      in: { type: 'black', ms: 800 },
      layers: [{ art: 'bg', at: 1000, from: { x: 0 }, to: { x: 10 }, sfx: { id: 'whoosh', at: 300, lowpass: 900 } }],
      effects: [{ id: 'lightning', at: 500, sfx: { id: 'thunder', at: 700 } }],
      score: [{ id: 'steps', beat: 2, volume: 0.8 }],
      sfx: [{ id: 'riser', at: 4000, align: 'end' }],
    },
    {
      id: 'b',
      beats: 3,
      in: { type: 'cut', stinger: 'hit', riser: { id: 'swell', volume: 0.5 } },
      lines: [{ text: 'Hello.', voice: 'v', speaker: 'Ann', at: 500 }],
      layers: [{ art: 'bg' }],
    },
  ],
  music: { id: 'drone' },
  ambience: [{ id: 'rain', lowpass: 700, pan: -0.4, duck: 0.6 }, { id: 'room' }],
  ...over,
});
const lengths: Record<string, number> = { 'sfx:riser': 3000, 'sfx:swell': 2000, v: 1000 };
const tl = compileTimeline(film(), (c) => lengths[c], (k, id) => lengths[`${k}:${id}`]);
const find = (id: string) => tl.sounds.find((s) => s.id === id)!;

describe('cutting on the beat', () => {
  it('times shots in beats of the bpm, and cues on a beat', () => {
    expect(tl.shots.map((s) => [s.id, s.start, s.end])).toEqual([
      ['a', 0, 4000],
      ['b', 4000, 7000],
    ]);
    expect(find('steps').start).toBe(2000);
  });
});

describe('sound design on the timeline', () => {
  it('lands end-aligned cues on their mark once the length is known, and flags them when not', () => {
    expect(find('riser').start).toBe(1000); // ends at 4000, the cut
    expect(find('swell').start).toBe(2000); // the transition's riser ends on b's cut
    const blind = compileTimeline(film());
    expect(blind.sounds.find((s) => s.id === 'riser')).toMatchObject({ start: 4000, alignEnd: true });
  });
  it('hits a stinger on the cut', () => {
    expect(find('hit')).toMatchObject({ start: 4000, kind: 'sfx', bus: 'fx' });
  });
  it('ties foley to the layer move and sound to the effect', () => {
    expect(find('whoosh')).toMatchObject({ start: 1300, lowpass: 900 });
    expect(find('thunder').start).toBe(1200);
  });
  it('puts score cues on the music bus, ducked under speech like the music', () => {
    const steps = find('steps');
    expect(steps).toMatchObject({ kind: 'score', bus: 'music', duck: DEFAULTS.duck });
    const long = compileTimeline(film({ shots: [{ ...film().shots[0], score: [{ id: 'steps', at: 0, dur: 6000, loop: true }] }, film().shots[1]] }), (c) => lengths[c]);
    const s = long.sounds.find((x) => x.id === 'steps')!;
    const env = envelope(s, long, 0);
    const voice = long.lines[0].start;
    expect(env.find(([t]) => t === voice)?.[1]).toBeCloseTo(s.volume * DEFAULTS.duck, 3);
  });
  it('carries a bed filter, pan and its own ducking; other beds stay put under speech', () => {
    const rain = tl.sounds.find((s) => s.id === 'rain')!;
    expect(rain).toMatchObject({ lowpass: 700, pan: -0.4, duck: 0.6, bus: 'fx' });
    const at = tl.lines[0].start;
    expect(envelope(rain, tl, 0).find(([t]) => t === at)?.[1]).toBeCloseTo(rain.volume * 0.6, 3);
    const room = tl.sounds.find((s) => s.id === 'room')!;
    expect(envelope(room, tl, 0).every(([, g]) => g <= room.volume)).toBe(true);
    expect(envelope(room, tl, 0).find(([t]) => t === at)).toBeUndefined();
    expect(find('drone')).toMatchObject({ kind: 'music', bus: 'music' });
  });
});

describe('camera language', () => {
  it('follows a path of keys with holds, scaled by depth', () => {
    const cam = { keys: [{ at: 1000, y: 10, zoom: 1.5 }, { at: 3000, y: 0, zoom: 1, ease: 'cinematic' }] };
    const kf = cameraKeyframes(cam, 0.5, 4000)!;
    expect(kf.map((k) => k.offset)).toEqual([0, 0.25, 0.75, 1]);
    expect(kf[0].transform).toBe(kf[1].transform); // holds before the first key
    expect(kf[1].transform).toContain('translate(0%, -5%) scale(1.25)');
    expect(kf[2].transform).toBe(kf[3].transform); // and after the last
    expect(cameraKeyframes({}, 1, 1000)).toBeNull();
    expect(cameraKeyframes({ from: { zoom: 1 }, to: { zoom: 1.2 } }, 1, 1000)).toHaveLength(2);
  });
  it('adds a deterministic handheld operator', () => {
    const shot = { camera: { handheld: 0.3 } };
    const a = wobbleKeyframes(shot, 3000, 4);
    expect(a.length).toBeGreaterThan(20);
    expect(a).toEqual(wobbleKeyframes(shot, 3000, 4));
    expect(a.every((k, i) => i === 0 || (k.offset as number) >= (a[i - 1].offset as number))).toBe(true);
  });
  it('whips and matches as overlapping transitions', () => {
    for (const t of ['whip-left', 'whip-right', 'match']) {
      expect(TRANSITIONS).toContain(t);
      expect(OVERLAP.has(t)).toBe(true);
    }
    const w = compileTimeline({ title: 'w', shots: [{ duration: 2000 }, { duration: 2000, in: { type: 'whip-left' } }] });
    expect(w.shots[1].start).toBe(2000 - DEFAULTS.whip);
  });
});

describe('lights and motions', () => {
  it('flickers irregularly, the same every time, with offsets in order', () => {
    for (const kind of ['bulb', 'candle', 'fluorescent']) {
      const kf = flickerKeyframes(kind, 3);
      expect(kf).toEqual(flickerKeyframes(kind, 3));
      expect(kf[0].offset).toBe(0);
      expect(kf[kf.length - 1].offset).toBe(1);
      expect(kf.every((k, i) => i === 0 || (k.offset as number) >= (kf[i - 1].offset as number))).toBe(true);
      expect(kf.some((k) => (k.opacity as number) < 0.95)).toBe(true);
    }
  });
  it('buzzes a phone only inside its windows', () => {
    const m = CORE_MOTIONS.buzz({ times: [1000, 3000], dur: 400, amp: 0.4 }, 5000);
    const kf = m.keyframes;
    const still = (o: number) => kf.filter((k) => k.offset === o).every((k) => String(k.transform).startsWith('translate3d(0,0,0)'));
    expect(still(0) && still(1)).toBe(true);
    expect(kf.filter((k) => (k.offset as number) > 0.2 && (k.offset as number) < 0.28).length).toBeGreaterThan(5);
    expect(kf.filter((k) => (k.offset as number) > 0.3 && (k.offset as number) < 0.58)).toHaveLength(0);
    expect(kf.every((k, i) => i === 0 || (k.offset as number) >= (kf[i - 1].offset as number))).toBe(true);
  });
  it('has the film-lighting effects and motions in the core', () => {
    for (const id of ['practical', 'rays', 'sweep', 'grade', 'lens', 'breath']) expect(CORE_EFFECTS[id]).toBeTypeOf('function');
    for (const id of ['stutter', 'buzz', 'drift', 'pass']) expect(CORE_MOTIONS[id]).toBeTypeOf('function');
    expect(withAlpha('#7a5cff', 0.5)).toBe('rgba(122,92,255,0.5)');
    expect(withAlpha('rgba(1,2,3,1)', 0.2)).toBe('rgba(1,2,3,0.2)');
  });
});

describe('checks for the new options', () => {
  async function tiny(cs: CutsceneDef) {
    const json = new Compiler('=== intro ===\nHi.\n-> DONE').Compile().ToJson() as string;
    const data: CaseData = { format: 2, meta: { id: 'tiny', version: 1, title: 'Tiny', blurb: '', minutes: [1, 2], difficulty: 1 }, characters: { Ann: { name: 'Ann' } }, voices: { Ann: 'woman_warm' }, clues: [], evidence: [] };
    return buildCase({ folder: 'tiny', data, story: json, files: { 'art/bg.svg': 'bg.svg', 'voice/v.mp3': 'v.mp3' }, svg: { 'art/bg.svg': async () => '<svg viewBox="0 0 9 16"></svg>' }, cutscenes: { f: cs } }, coreRegistry);
  }
  const env = { sharedSound: (id: string) => ['whoosh', 'thunder', 'riser', 'hit', 'swell', 'rain', 'room'].includes(id), sharedMusic: (id: string) => ['steps', 'drone'].includes(id) };
  it('accepts the film above', async () => {
    expect(checkCutscenes(await tiny(film()), env).errors).toEqual([]);
  });
  it('names bad film options', async () => {
    const bad = film({ bpm: undefined });
    bad.shots[0].layers = [{ art: 'bg', focus: { from: 1, to: 0 } }, { art: 'bg', soft: 'nope', motion: ['flicker', 'jiggle'] }, { art: 'bg', soft: 4, haze: { amount: 3 }, depth: 3.5 }];
    bad.shots[0].score = [{ id: 'nomusic', beat: 1 }];
    bad.shots[0].sfx = [{ id: 'riser', lowpass: 5 }];
    bad.shots[1].in = { type: 'cut', stinger: 'boom' };
    bad.shots[1].camera = { keys: [{ y: 2 } as any], handheld: 9 };
    const errs = checkCutscenes(await tiny(bad), env).errors.join('\n');
    for (const m of ['"focus" needs a "soft"', 'soft art "nope"', 'unknown motion "jiggle"', 'haze amount', 'depth should be', 'unknown score cue "nomusic"', 'lowpass should be', 'transition stinger: unknown sound "boom"', 'camera keys need an "at"', 'handheld is percent', '"beats" needs the cutscene\'s "bpm"', 'placed on a beat but the cutscene has no "bpm"'])
      expect(errs).toContain(m);
  });
});

describe('offline mixdown', () => {
  it('writes 16-bit stereo WAV', () => {
    const fake = { numberOfChannels: 2, length: 4, sampleRate: 48000, getChannelData: (c: number) => new Float32Array([0, 0.5, -0.5, c ? 1 : -1]) } as unknown as AudioBuffer;
    const b = wavBytes(fake);
    expect(b.length).toBe(44 + 4 * 2 * 2);
    expect(String.fromCharCode(...b.slice(0, 4))).toBe('RIFF');
    const v = new DataView(b.buffer);
    expect(v.getUint32(24, true)).toBe(48000);
    expect(v.getInt16(44 + 3 * 4 + 2, true)).toBe(32767);
  });
});
