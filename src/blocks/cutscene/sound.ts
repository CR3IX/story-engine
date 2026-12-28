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

  /** Decodes every sound the timeline uses. Voice clip lengths come back for automatic shot timing. */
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
    await Promise.all(
      [...want.entries()].map(async ([u, s]) => {
        const b = await decode(this.ctx!, u);
        this.buffers.set(u, b);
        if (b && s.kind === 'voice') lengths.set(s.id, b.duration * 1000);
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
    const t0 = ctx.currentTime + 0.03;
    const at = (ms: number) => t0 + Math.max(0, ms - from) / 1000;
    for (const s of tl.sounds) {
      const u = this.url(s);
      const buf = u ? this.buffers.get(u) : undefined;
      if (!buf) continue;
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
      let node: AudioNode = gain;
      if (s.pan && ctx.createStereoPanner) {
        const p = ctx.createStereoPanner();
        p.pan.value = s.pan;
        gain.connect(p);
        node = p;
      }
      node.connect(this.buses[s.kind === 'music' ? 'music' : s.kind === 'voice' ? 'voice' : 'fx']!);
      src.connect(gain);
      let offset = Math.max(0, (from - s.start) / 1000) * s.rate;
      if (s.loop) offset %= buf.duration;
      src.start(at(s.start), offset);
      if (s.end !== undefined) src.stop(at(s.end) + 0.05);
      const item = { src, gain };
      src.onended = () => {
        this.live = this.live.filter((x) => x !== item);
        gain.disconnect();
      };
      this.live.push(item);
    }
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
