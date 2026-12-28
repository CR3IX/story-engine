/**
 * Cutscene sound: every voice line, sound effect, ambience bed and music cue is decoded up front and
 * scheduled sample-accurately on the Web Audio clock from a timeline position. Pausing stops the
 * sources; resuming schedules again from the clock, so sound and picture never drift apart.
 * Respects the game's mute and volume settings, and silences the game's own music while it plays.
 */
import { audio } from '../../audio/audio';
import { envelope, type Timeline, type TSound } from './timeline';

const cache = new Map<string, Promise<AudioBuffer | null>>();

/** Fetches and decodes a sound once per URL (missing or undecodable files decode to null: silence). */
export function decode(ctx: BaseAudioContext, url: string): Promise<AudioBuffer | null> {
  let p = cache.get(url);
  if (!p) {
    p = fetch(url)
      .then((r) => (r.ok ? r.arrayBuffer() : Promise.reject(new Error(String(r.status)))))
      .then((b) => ctx.decodeAudioData(b))
      .catch(() => null);
    cache.set(url, p);
  }
  return p;
}

export type SoundUrl = (s: Pick<TSound, 'kind' | 'id'>) => string | undefined;

export class CutsceneAudio {
  private ctx?: AudioContext;
  private master?: GainNode;
  private buses: Partial<Record<'music' | 'voice' | 'fx', GainNode>> = {};
  private live: { src: AudioBufferSourceNode; gain: GainNode }[] = [];
  private buffers = new Map<string, AudioBuffer | null>();
  private off?: () => void;

  constructor(private url: SoundUrl) {}

  /** Whether sound can play (audio was unlocked by a tap). */
  get ready() {
    return !!audio.context && audio.unlocked;
  }

  private graph() {
    if (this.ctx || !audio.context) return;
    const ctx = (this.ctx = audio.context);
    this.master = ctx.createGain();
    this.master.connect(ctx.destination);
    for (const k of ['music', 'voice', 'fx'] as const) {
      const g = ctx.createGain();
      g.connect(this.master);
      this.buses[k] = g;
    }
    this.levels();
    this.off = audio.subscribe(() => this.levels());
  }

  private levels() {
    if (!this.ctx || !this.master) return;
    const s = audio.settings;
    const t = this.ctx.currentTime;
    this.master.gain.setTargetAtTime(s.muted ? 0 : 1, t, 0.05);
    // The game's music slider is centred on its default (0.55): at the default, cues play as authored.
    this.buses.music?.gain.setTargetAtTime(Math.min(1.6, s.music / 0.55), t, 0.05);
    this.buses.voice?.gain.setTargetAtTime(s.voice, t, 0.05);
  }

  /**
   * Decodes every sound the timeline uses. Lengths come back for timing: voice clips by clip id (shots
   * follow their lines), every sound also as "<kind>:<id>" (cues aligned to their end).
   */
  async load(tl: Timeline | { sounds: Pick<TSound, 'kind' | 'id'>[] }, onProgress?: (done: number, total: number) => void): Promise<Map<string, number>> {
    this.graph();
    const lengths = new Map<string, number>();
    if (!this.ctx) return lengths;
    const want = new Map<string, Pick<TSound, 'kind' | 'id'>>();
    for (const s of tl.sounds) {
      const u = this.url(s);
      if (u) want.set(u, s);
    }
    let done = 0;
    const kinds = new Map<string, string[]>();
    for (const s of tl.sounds) {
      const u = this.url(s);
      if (u) kinds.set(u, [...(kinds.get(u) ?? []), `${s.kind}:${s.id}`]);
    }
    await Promise.all(
      [...want.entries()].map(async ([u, s]) => {
        const b = await decode(this.ctx!, u);
        this.buffers.set(u, b);
        if (b && s.kind === 'voice') lengths.set(s.id, b.duration * 1000);
        if (b) for (const k of kinds.get(u) ?? []) lengths.set(k, b.duration * 1000);
        onProgress?.(++done, want.size);
      }),
    );
    return lengths;
  }

  /** Starts every sound that is playing or still to come at timeline position `from` (ms). */
  start(tl: Timeline, from: number) {
    this.stop(0);
    const ctx = this.ctx;
    if (!ctx) return;
    if (ctx.state === 'suspended') void ctx.resume();
    if (!this.hushed) audio.hush(true);
    this.hushed = true;
    const live = scheduleSounds(ctx, this.buses as Record<'music' | 'voice' | 'fx', AudioNode>, tl, from, ctx.currentTime + 0.03, (s) => {
      const u = this.url(s);
      return u ? this.buffers.get(u) ?? undefined : undefined;
    });
    for (const item of live) {
      item.src.onended = () => {
        this.live = this.live.filter((x) => x !== item);
        item.gain.disconnect();
      };
      this.live.push(item);
    }
  }

  /**
   * Mixes the cutscene's sound offline, exactly as it plays (same scheduling, fades, ducking and filters),
   * from `from` to `to` ms, at the authored levels. For renders and exports; call after load(). Sounds that
   * start at or after `startsBefore` are left out (a render that stops mid-film lets the last shot ring out).
   */
  async mixdown(tl: Timeline, from = 0, to = tl.duration, sampleRate = 48000, startsBefore = Infinity): Promise<AudioBuffer> {
    const len = Math.max(1, Math.ceil(((to - from) / 1000) * sampleRate));
    const ctx = new OfflineAudioContext(2, len, sampleRate);
    const master = ctx.createGain();
    master.connect(ctx.destination);
    const buses = { music: ctx.createGain(), voice: ctx.createGain(), fx: ctx.createGain() };
    for (const b of Object.values(buses)) b.connect(master);
    const cut = { ...tl, sounds: tl.sounds.filter((s) => s.start < startsBefore) };
    scheduleSounds(ctx, buses, cut, from, 0, (s) => {
      const u = this.url(s);
      return u ? this.buffers.get(u) ?? undefined : undefined;
    });
    return ctx.startRendering();
  }

  private hushed = false;

  /** Sounds scheduled or playing right now, and how many decoded (for checks and debugging). */
  get stats() {
    return { live: this.live.length, decoded: [...this.buffers.values()].filter(Boolean).length, missing: [...this.buffers.entries()].filter(([, b]) => !b).map(([u]) => u), state: this.ctx?.state ?? 'none' };
  }

  /** Stops everything (with a short fade so nothing clicks). */
  stop(fadeMs = 60) {
    const ctx = this.ctx;
    if (ctx) {
      const t = ctx.currentTime;
      for (const { src, gain } of this.live) {
        try {
          gain.gain.cancelScheduledValues(t);
          gain.gain.setValueAtTime(gain.gain.value, t);
          gain.gain.linearRampToValueAtTime(0, t + fadeMs / 1000);
          src.stop(t + fadeMs / 1000 + 0.02);
        } catch {
          /* already stopped */
        }
      }
    }
    this.live = [];
  }

  /** Lets the game's music come back. Call when the cutscene closes. */
  dispose(fadeMs = 400) {
    this.stop(fadeMs);
    if (this.hushed) audio.hush(false);
    this.hushed = false;
    this.off?.();
    this.off = undefined;
    const m = this.master;
    if (m) setTimeout(() => m.disconnect(), fadeMs + 200);
    // A later load() builds a fresh graph (React may mount the player twice in development).
    this.ctx = undefined;
    this.master = undefined;
    this.buses = {};
  }
}

/**
 * Schedules a timeline's sounds on any audio context (live or offline) from position `from` (ms), with
 * timeline time `from` at context time `t0`: gain envelope (fades, ducking), pan, low/high-pass.
 */
export function scheduleSounds(
  ctx: BaseAudioContext,
  buses: Record<'music' | 'voice' | 'fx', AudioNode>,
  tl: Timeline,
  from: number,
  t0: number,
  buffer: (s: TSound) => AudioBuffer | undefined,
): { src: AudioBufferSourceNode; gain: GainNode }[] {
  const out: { src: AudioBufferSourceNode; gain: GainNode }[] = [];
  const at = (ms: number) => t0 + Math.max(0, ms - from) / 1000;
  for (const s0 of tl.sounds) {
    const buf = buffer(s0);
    if (!buf) continue;
    // A cue aligned to its end whose length wasn't known when the timeline was laid out.
    const s = s0.alignEnd ? { ...s0, start: s0.start - (buf.duration * 1000) / s0.rate } : s0;
    const natural = s.start + (buf.duration * 1000) / s.rate;
    if (s.end !== undefined && s.end <= from) continue;
    if (!s.loop && natural <= from) continue;
    const src = ctx.createBufferSource();
    src.buffer = buf;
    src.loop = s.loop;
    src.playbackRate.value = s.rate;
    const gain = ctx.createGain();
    const pts = envelope(s, tl, from);
    gain.gain.setValueAtTime(pts[0]?.[1] ?? s.volume, at(pts[0]?.[0] ?? s.start));
    for (const [ms, g] of pts.slice(1)) gain.gain.linearRampToValueAtTime(g, at(ms));
    let node: AudioNode = src;
    for (const [type, f] of [['lowpass', s.lowpass], ['highpass', s.highpass]] as const) {
      if (!f) continue;
      const bq = ctx.createBiquadFilter();
      bq.type = type;
      bq.frequency.value = f;
      bq.Q.value = 0.6;
      node.connect(bq);
      node = bq;
    }
    node.connect(gain);
    node = gain;
    if (s.pan && (ctx as AudioContext).createStereoPanner) {
      const p = ctx.createStereoPanner();
      p.pan.value = s.pan;
      gain.connect(p);
      node = p;
    }
    node.connect(buses[s.bus ?? (s.kind === 'music' ? 'music' : s.kind === 'voice' ? 'voice' : 'fx')]);
    let offset = Math.max(0, (from - s.start) / 1000) * s.rate;
    if (s.loop) offset %= buf.duration;
    src.start(at(s.start), offset);
    if (s.end !== undefined) src.stop(at(s.end) + 0.05);
    out.push({ src, gain });
  }
  return out;
}

/** 16-bit PCM WAV bytes of an audio buffer (for exports). */
export function wavBytes(b: AudioBuffer): Uint8Array {
  const ch = b.numberOfChannels;
  const n = b.length;
  const out = new DataView(new ArrayBuffer(44 + n * ch * 2));
  const str = (o: number, t: string) => [...t].forEach((c, i) => out.setUint8(o + i, c.charCodeAt(0)));
  str(0, 'RIFF');
  out.setUint32(4, 36 + n * ch * 2, true);
  str(8, 'WAVE');
  str(12, 'fmt ');
  out.setUint32(16, 16, true);
  out.setUint16(20, 1, true);
  out.setUint16(22, ch, true);
  out.setUint32(24, b.sampleRate, true);
  out.setUint32(28, b.sampleRate * ch * 2, true);
  out.setUint16(32, ch * 2, true);
  out.setUint16(34, 16, true);
  str(36, 'data');
  out.setUint32(40, n * ch * 2, true);
  const data = [...Array(ch)].map((_, c) => b.getChannelData(c));
  let o = 44;
  for (let i = 0; i < n; i++)
    for (let c = 0; c < ch; c++) {
      const v = Math.max(-1, Math.min(1, data[c][i]));
      out.setInt16(o, v < 0 ? v * 0x8000 : v * 0x7fff, true);
      o += 2;
    }
  return new Uint8Array(out.buffer);
}
