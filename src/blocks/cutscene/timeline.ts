/**
 * Pure cutscene timing: turns a CutsceneDef into absolute times for shots, lines, sounds, titles,
 * on-screen typing, effects and transitions. No DOM, no audio: shared by the player, the case checker
 * and the tests. Durations of voice clips come in through `clipMs` (decoded buffers in the app,
 * the voices manifest in Node), so a shot's length can follow its lines automatically.
 */
import type { Bed, CutsceneDef, Effect, Line, Pose, Shot, SoundCue, TitleCard, Transition, TypeOn } from './schema';

export const DEFAULTS = {
  aspect: 9 / 16,
  lead: 500,
  gap: 250,
  tail: 1100,
  minShot: 1800,
  emptyShot: 3000,
  crossfade: 900,
  dip: 1000,
  fadeOut: 1200,
  bedFadeIn: 1200,
  bedFadeOut: 1500,
  duck: 0.45,
  typeSpeed: 55,
  typeHold: 1800,
  titleDur: 2600,
  /** Subtitles stay this long after the voice ends (unless the next line starts). */
  linger: 450,
} as const;

/** Named easings (any CSS easing string also works). */
export const EASINGS: Record<string, string> = {
  linear: 'linear',
  ease: 'ease',
  in: 'cubic-bezier(0.55, 0, 1, 0.45)',
  out: 'cubic-bezier(0, 0.55, 0.45, 1)',
  inOut: 'cubic-bezier(0.65, 0, 0.35, 1)',
  /** Slow start, long glide: the default for camera moves. */
  cinematic: 'cubic-bezier(0.45, 0.05, 0.15, 1)',
  /** A steady dolly. */
  dolly: 'cubic-bezier(0.33, 0.1, 0.4, 1)',
  /** A fast push that settles. */
  push: 'cubic-bezier(0.2, 0.7, 0.1, 1)',
  /** Builds and keeps building (towards a cut). */
  creep: 'cubic-bezier(0.5, 0, 0.9, 0.6)',
};
export const easing = (e: string | undefined, fallback = 'cinematic') => EASINGS[e ?? fallback] ?? e ?? EASINGS[fallback];

/** Transition types that overlap the previous shot (both are on screen at once). */
export const OVERLAP = new Set(['crossfade', 'wipe', 'wipe-left', 'wipe-right', 'wipe-up', 'wipe-down', 'iris']);
/** Transition types that dip through a colour at the boundary. */
export const DIPS: Record<string, string> = { black: '#000', white: '#fff', flash: '#fff' };
export const TRANSITIONS = ['cut', ...OVERLAP, ...Object.keys(DIPS)];

/** Reading time of a subtitle without a voice clip. */
export const readMs = (text: string) => Math.min(7000, Math.max(1400, 700 + text.length * 48));

export interface TShot {
  index: number;
  id: string;
  shot: Shot;
  start: number;
  end: number;
  duration: number;
  /** Incoming transition and its length (0 for a cut). */
  inType: string;
  inMs: number;
}
export interface TLine {
  shot: number;
  index: number;
  start: number;
  /** When the voice (or reading time) ends. */
  end: number;
  /** When the subtitle leaves the screen. */
  until: number;
  line: Line;
}
export type SoundKind = 'voice' | 'sfx' | 'bed' | 'music';
export interface TSound {
  kind: SoundKind;
  id: string;
  start: number;
  /** Stop time (loops and beds); one-shots play to their natural end when absent. */
  end?: number;
  loop: boolean;
  volume: number;
  fadeIn: number;
  fadeOut: number;
  pan: number;
  rate: number;
}
export interface TTitle {
  shot: number;
  start: number;
  end: number;
  card: TitleCard;
}
export interface TType {
  shot: number;
  start: number;
  /** When the last character is typed. */
  typed: number;
  end: number;
  speed: number;
  def: TypeOn;
}
export interface TEffect {
  /** -1 for cutscene-wide effects. */
  shot: number;
  start: number;
  end: number;
  effect: Effect;
}
export interface TDip {
  start: number;
  end: number;
  color: string;
}
export interface Timeline {
  duration: number;
  aspect: number;
  shots: TShot[];
  lines: TLine[];
  sounds: TSound[];
  titles: TTitle[];
  types: TType[];
  effects: TEffect[];
  dips: TDip[];
  /** Windows where music is lowered under speech: [start, end]. */
  duck: [number, number][];
  duckLevel: number;
  fadeOut: number;
}

const num = (v: unknown, d: number) => (typeof v === 'number' && Number.isFinite(v) ? v : d);
const transition = (t: Transition | undefined, first: boolean): { type: string; ms: number } => {
  if (!t || first) return { type: first && t ? t.type : 'cut', ms: first && t ? num(t.ms, DEFAULTS.dip) : 0 };
  const type = t.type || 'cut';
  if (type === 'cut') return { type, ms: 0 };
  return { type, ms: num(t.ms, OVERLAP.has(type) ? DEFAULTS.crossfade : DEFAULTS.dip) };
};

/** Lays out a shot's lines from its start; returns them and the time the last one ends (relative). */
export function layoutLines(shot: Shot, clipMs: (clip: string) => number | undefined) {
  const out: { start: number; end: number; line: Line }[] = [];
  let cursor: number | null = null;
  for (const line of shot.lines ?? []) {
    const start: number = line.at ?? (cursor === null ? num(shot.lead, DEFAULTS.lead) : cursor + num(line.gap, DEFAULTS.gap));
    const len = (line.voice ? clipMs(line.voice) : undefined) ?? num(line.dur, readMs(line.text));
    out.push({ start, end: start + len, line });
    cursor = start + len;
  }
  return out;
}

/** How long a shot lasts: its own `duration`, or long enough for its lines, titles and typing. */
export function shotDuration(shot: Shot, clipMs: (clip: string) => number | undefined): number {
  if (typeof shot.duration === 'number') return Math.max(100, shot.duration);
  const lines = layoutLines(shot, clipMs);
  let need = lines.length ? Math.max(...lines.map((l) => l.end)) + num(shot.tail, DEFAULTS.tail) : 0;
  for (const t of shot.titles ?? []) need = Math.max(need, num(t.at, 0) + num(t.dur, DEFAULTS.titleDur) + 300);
  for (const t of shot.type ?? []) need = Math.max(need, num(t.at, 0) + t.text.length * num(t.speed, DEFAULTS.typeSpeed) + num(t.hold, DEFAULTS.typeHold));
  if (!need) return DEFAULTS.emptyShot;
  return Math.max(DEFAULTS.minShot, need);
}

const shotIndex = (shots: TShot[], ref: string | number | undefined, d: number) => {
  if (ref === undefined) return d;
  if (typeof ref === 'number') return Math.max(0, Math.min(shots.length - 1, ref));
  const i = shots.findIndex((s) => s.id === ref);
  return i < 0 ? d : i;
};

const asList = <T>(v: T | T[] | undefined): T[] => (v === undefined ? [] : Array.isArray(v) ? v : [v]);

export function compileTimeline(def: CutsceneDef, clipMs: (clip: string) => number | undefined = () => undefined): Timeline {
  const shots: TShot[] = [];
  const dips: TDip[] = [];
  let cursor = 0;
  def.shots.forEach((shot, index) => {
    const duration = shotDuration(shot, clipMs);
    const tr = transition(shot.in, index === 0);
    let start = cursor;
    if (index > 0 && OVERLAP.has(tr.type)) start = Math.max(shots[index - 1].start + 100, cursor - tr.ms);
    if (DIPS[tr.type]) {
      // The first shot fades up from the colour; later shots dip through it, centred on the cut.
      if (index === 0) dips.push({ start: 0, end: tr.ms, color: DIPS[tr.type] });
      else dips.push({ start: start - tr.ms / 2, end: start + tr.ms / 2, color: DIPS[tr.type] });
    }
    shots.push({ index, id: shot.id ?? `shot${index + 1}`, shot, start, end: start + duration, duration, inType: tr.type, inMs: tr.ms });
    cursor = start + duration;
  });
  const duration = shots.length ? shots[shots.length - 1].end : 0;

  const lines: TLine[] = [];
  const sounds: TSound[] = [];
  const titles: TTitle[] = [];
  const types: TType[] = [];
  const effects: TEffect[] = [];

  for (const s of shots) {
    layoutLines(s.shot, clipMs).forEach((l, i) => {
      lines.push({ shot: s.index, index: lines.length, start: s.start + l.start, end: s.start + l.end, until: s.start + l.end + DEFAULTS.linger, line: l.line });
      if (l.line.voice) sounds.push(sound('voice', { id: l.line.voice, volume: l.line.volume }, s.start + l.start, undefined, false));
      void i;
    });
    for (const c of s.shot.sfx ?? []) {
      const start = s.start + num(c.at, 0);
      const end = c.dur !== undefined ? start + c.dur : c.loop ? s.end : undefined;
      sounds.push(sound('sfx', c, start, end, !!c.loop));
    }
    for (const card of s.shot.titles ?? []) {
      const start = s.start + num(card.at, 0);
      titles.push({ shot: s.index, start, end: start + num(card.dur, DEFAULTS.titleDur), card });
    }
    for (const t of s.shot.type ?? []) {
      const speed = num(t.speed, DEFAULTS.typeSpeed);
      const start = s.start + num(t.at, 0);
      const typed = start + t.text.length * speed;
      types.push({ shot: s.index, start, typed, end: typed + num(t.hold, DEFAULTS.typeHold), speed, def: t });
      // One key sound per typed character (not for spaces), slightly uneven like a real hand.
      if (t.sound) {
        const rnd = seeded(s.index * 131 + t.text.length);
        [...t.text].forEach((ch, i) => {
          if (ch.trim()) sounds.push(sound('sfx', { id: t.sound!, volume: 0.45 + rnd() * 0.3, rate: 0.94 + rnd() * 0.12 }, start + i * speed, undefined, false));
        });
      }
    }
    for (const e of s.shot.effects ?? []) {
      const start = s.start + num(e.at, 0);
      effects.push({ shot: s.index, start, end: e.dur !== undefined ? start + Number(e.dur) : s.end, effect: e });
    }
  }
  for (const e of def.effects ?? []) {
    const start = num(e.at, 0);
    effects.push({ shot: -1, start, end: e.dur !== undefined ? start + Number(e.dur) : duration, effect: e });
  }
  // Subtitles never overlap: one leaves when the next arrives.
  lines.sort((a, b) => a.start - b.start);
  lines.forEach((l, i) => {
    l.index = i;
    const next = lines[i + 1];
    if (next && next.start < l.until) l.until = Math.max(l.end, next.start);
  });

  const bed = (kind: 'bed' | 'music', b: Bed) => {
    const from = shotIndex(shots, b.from, 0);
    const to = shotIndex(shots, b.to, shots.length - 1);
    const start = (shots[from]?.start ?? 0) + num(b.at, 0);
    const end = Math.max(start + 100, shots[to]?.end ?? duration);
    sounds.push({
      kind,
      id: b.id,
      start,
      end,
      loop: true,
      volume: num(b.volume, kind === 'music' ? 0.8 : 0.7),
      fadeIn: num(b.fadeIn, DEFAULTS.bedFadeIn),
      fadeOut: num(b.fadeOut, DEFAULTS.bedFadeOut),
      pan: 0,
      rate: num(b.rate, 1),
    });
  };
  for (const m of asList(def.music)) bed('music', m);
  for (const a of def.ambience ?? []) bed('bed', a);
  sounds.sort((a, b) => a.start - b.start);

  // Duck windows: merge lines closer than a second apart so the music doesn't pump between them.
  const duck: [number, number][] = [];
  for (const l of lines.filter((x) => x.line.voice)) {
    const last = duck[duck.length - 1];
    if (last && l.start - last[1] < 1000) last[1] = Math.max(last[1], l.end);
    else duck.push([l.start, l.end]);
  }

  return {
    duration,
    aspect: num(def.aspect, DEFAULTS.aspect),
    shots,
    lines,
    sounds,
    titles,
    types,
    effects,
    dips,
    duck,
    duckLevel: num(def.duck, DEFAULTS.duck),
    fadeOut: num(def.fadeOut, DEFAULTS.fadeOut),
  };
}

function sound(kind: SoundKind, c: Partial<SoundCue> & { id: string }, start: number, end: number | undefined, loop: boolean): TSound {
  return {
    kind,
    id: c.id,
    start,
    end,
    loop,
    volume: num(c.volume, 1),
    fadeIn: num(c.fadeIn, loop ? 400 : 0),
    fadeOut: num(c.fadeOut, loop ? 600 : 0),
    pan: Math.max(-1, Math.min(1, num(c.pan, 0))),
    rate: num(c.rate, 1),
  };
}

/** Which shots are on screen (or about to be, within `preroll` ms) at time t. */
export function shotsAt(tl: Timeline, t: number, preroll = 0): number[] {
  return tl.shots.filter((s) => t >= s.start - preroll && t < s.end + 34).map((s) => s.index);
}

/** The subtitle on screen at time t, if any. */
export function lineAt(tl: Timeline, t: number): TLine | undefined {
  return tl.lines.find((l) => t >= l.start && t < l.until);
}

/** Gain of a sound at time t (0..volume), given fades. Used to resume sounds mid-way. */
export function gainAt(s: TSound, t: number): number {
  if (t < s.start) return 0;
  let g = s.volume;
  if (s.fadeIn > 0) g *= Math.min(1, (t - s.start) / s.fadeIn);
  if (s.end !== undefined && s.fadeOut > 0) g *= Math.max(0, Math.min(1, (s.end - t) / s.fadeOut));
  if (s.end !== undefined && t >= s.end) return 0;
  return g;
}

/** Camera transform of a layer at depth p (0 = far, 1 = moves with the camera). */
export function cameraTransform(c: Pose | undefined, p: number): string {
  const x = num(c?.x, 0) * p;
  const y = num(c?.y, 0) * p;
  const z = 1 + (num(c?.zoom, 1) - 1) * p;
  const r = num(c?.rotate, 0) * p;
  return `translate(${fx(-x)}%, ${fx(-y)}%) scale(${fx(z, 4)}) rotate(${fx(-r)}deg)`;
}

/** A layer's own pose as a transform (and opacity / filter). */
export function poseStyle(p: Pose | undefined): { transform: string; opacity: number; filter?: string } {
  const o: { transform: string; opacity: number; filter?: string } = {
    transform: `translate(${fx(num(p?.x, 0))}%, ${fx(num(p?.y, 0))}%) scale(${fx(num(p?.scale, num(p?.zoom, 1)), 4)}) rotate(${fx(num(p?.rotate, 0))}deg)`,
    opacity: num(p?.opacity, 1),
  };
  if (p?.blur !== undefined) o.filter = `blur(${fx(p.blur)}px)`;
  return o;
}

const fx = (v: number, d = 3) => Number(v.toFixed(d));

/** A small seeded random generator (shake and drift are the same on every play). */
export function seeded(seed: number) {
  let a = seed >>> 0 || 1;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * Keyframes for the shot-level wobble: handheld drift (slow, smooth) plus shake bursts.
 * Offsets are fractions of the shot's duration.
 */
export function wobbleKeyframes(shot: Shot, duration: number, seed: number): Keyframe[] {
  const cam = shot.camera ?? {};
  const rnd = seeded(seed);
  const pts = new Map<number, [number, number, number]>();
  const drift = num(cam.drift, 0);
  if (drift > 0) {
    const n = Math.max(2, Math.round(duration / 1400));
    for (let i = 0; i <= n; i++) pts.set(i / n, [(rnd() * 2 - 1) * drift, (rnd() * 2 - 1) * drift, (rnd() * 2 - 1) * drift * 0.4]);
  }
  for (const sh of asList(cam.shake)) {
    const amp = num(sh.amp, 1.2);
    const at = num(sh.at, 0);
    const dur = num(sh.dur, 600);
    const freq = num(sh.freq, 18);
    const steps = Math.max(2, Math.round((dur / 1000) * freq));
    for (let i = 0; i <= steps; i++) {
      const t = at + (dur * i) / steps;
      if (t > duration) break;
      const decay = 1 - i / steps;
      const a = amp * decay * decay;
      pts.set(t / duration, [(rnd() * 2 - 1) * a, (rnd() * 2 - 1) * a, (rnd() * 2 - 1) * a * 0.5]);
    }
    if (at + dur < duration) pts.set((at + dur) / duration, [0, 0, 0]);
    if (at > 0) pts.set(Math.max(0, (at - 1) / duration), pts.get(Math.max(0, (at - 1) / duration)) ?? [0, 0, 0]);
  }
  if (!pts.size) return [];
  if (!pts.has(0)) pts.set(0, [0, 0, 0]);
  if (!pts.has(1)) pts.set(1, drift ? pts.get([...pts.keys()].sort((a, b) => b - a)[0])! : [0, 0, 0]);
  return [...pts.entries()]
    .sort((a, b) => a[0] - b[0])
    .map(([offset, [x, y, r]]) => ({ offset: Math.min(1, Math.max(0, offset)), transform: `translate(${fx(x)}%, ${fx(y)}%) rotate(${fx(r)}deg)`, easing: 'ease-in-out' }));
}

/**
 * A sound's gain over time from `from` on, as [ms, gain] points to ramp between linearly:
 * its fade in and out, and (for music) the dips under speech. Pure, so it is tested.
 */
export function envelope(s: TSound, tl: Pick<Timeline, 'duck' | 'duckLevel'>, from: number): [number, number][] {
  const end = s.end ?? Infinity;
  const marks = new Set<number>([Math.max(from, s.start)]);
  if (s.fadeIn > 0) marks.add(s.start + s.fadeIn);
  if (Number.isFinite(end)) {
    marks.add(end - s.fadeOut);
    marks.add(end);
  }
  const ramp = 250;
  if (s.kind === 'music') {
    for (const [a, b] of tl.duck) {
      marks.add(a - ramp);
      marks.add(a);
      marks.add(b);
      marks.add(b + ramp * 2);
    }
  }
  const duckAt = (t: number) => {
    if (s.kind !== 'music') return 1;
    let g = 1;
    for (const [a, b] of tl.duck) {
      let k = 0;
      if (t >= a && t <= b) k = 1;
      else if (t > a - ramp && t < a) k = (t - (a - ramp)) / ramp;
      else if (t > b && t < b + ramp * 2) k = 1 - (t - b) / (ramp * 2);
      g = Math.min(g, 1 - k * (1 - tl.duckLevel));
    }
    return g;
  };
  return [...marks]
    .filter((t) => t >= Math.max(from, s.start) && t <= end && Number.isFinite(t))
    .sort((a, b) => a - b)
    .map((t) => [t, Number((gainAt(s, t) * duckAt(t)).toFixed(4))] as [number, number]);
}
