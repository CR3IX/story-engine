/**
 * All game audio: background music (looped, crossfaded, ducked), voice clips and sound effects.
 * Settings (mute, volumes) are remembered on the device. Browsers only allow sound after a user
 * gesture, so everything waits for unlock(), called on the first tap anywhere.
 * Nothing here knows about cases: callers pass URLs.
 */

type Listener = () => void;

interface Settings {
  muted: boolean;
  music: number;
  voice: number;
}

const KEY = 'nightdesk.audio';
const load = (): Settings => {
  try {
    const raw = JSON.parse(localStorage.getItem(KEY) ?? '{}');
    return { muted: !!raw.muted, music: num(raw.music, 0.55), voice: num(raw.voice, 1) };
  } catch {
    return { muted: false, music: 0.55, voice: 1 };
  }
};
const isIOS = () => typeof navigator !== 'undefined' && (/iP(hone|ad|od)/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && (navigator.maxTouchPoints ?? 0) > 1));
const num = (v: unknown, d: number) => (typeof v === 'number' && v >= 0 && v <= 1 ? v : d);

/** A tiny silent WAV used to bless the voice element during the unlocking tap. */
const SILENT_WAV = (() => {
  const n = 64;
  const b = new Uint8Array(44 + n);
  const v = new DataView(b.buffer);
  const w = (o: number, t: string) => [...t].forEach((c, i) => (b[o + i] = c.charCodeAt(0)));
  w(0, 'RIFF'); v.setUint32(4, 36 + n, true); w(8, 'WAVE'); w(12, 'fmt ');
  v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true);
  v.setUint32(24, 8000, true); v.setUint32(28, 8000, true); v.setUint16(32, 1, true); v.setUint16(34, 8, true);
  w(36, 'data'); v.setUint32(40, n, true); b.fill(128, 44);
  let bin = '';
  b.forEach((x) => (bin += String.fromCharCode(x)));
  return `data:audio/wav;base64,${typeof btoa === 'function' ? btoa(bin) : ''}`;
})();

class AudioEngine {
  settings: Settings = load();
  unlocked = false;
  private ctx?: AudioContext;
  private musicBus?: GainNode;
  private duckBus?: GainNode;
  private buffers = new Map<string, Promise<AudioBuffer | null>>();
  private track?: { url: string; src: AudioBufferSourceNode; gain: GainNode };
  private wantedTrack: string | null = null;
  private voiceEl?: HTMLAudioElement;
  /** One <audio> element, "blessed" by a play() inside the unlocking tap, reused for every voice clip.
   * iOS only lets an element play without a fresh tap once it has played from one. */
  private voicePlayer?: HTMLAudioElement;
  private ducks = 0;
  private hushes = 0;
  private listeners = new Set<Listener>();

  subscribe(fn: Listener) {
    this.listeners.add(fn);
    return () => void this.listeners.delete(fn);
  }
  private emit() {
    this.listeners.forEach((l) => l());
  }

  /** Call from a user gesture. Creates the audio graph and starts any music that was waiting. */
  unlock() {
    if (this.unlocked) return;
    try {
      this.ctx = new AudioContext();
      this.duckBus = this.ctx.createGain();
      this.musicBus = this.ctx.createGain();
      this.musicBus.connect(this.duckBus).connect(this.ctx.destination);
      this.applyVolumes();
      void this.ctx.resume();
      // Wake the output with a silent buffer inside the gesture (iOS).
      const b = this.ctx.createBuffer(1, 1, 22050);
      const n = this.ctx.createBufferSource();
      n.buffer = b;
      n.connect(this.ctx.destination);
      n.start(0);
    } catch {
      /* no Web Audio: music stays silent, voices still play through <audio> */
    }
    try {
      const el = new Audio(SILENT_WAV);
      el.setAttribute('playsinline', '');
      void el.play().then(() => el.pause(), () => {});
      this.voicePlayer = el;
    } catch {
      /* no <audio> */
    }
    this.unlocked = true;
    this.watchInterruptions();
    if (this.wantedTrack) void this.startTrack(this.wantedTrack);
    this.emit();
  }

  /** Set when the audio context stopped running (iOS suspends or "interrupts" it in the background). */
  private interrupted = false;
  private watching = false;

  /**
   * iPhone: locking the phone, switching apps, a real call or Siri suspend ("interrupt") Web Audio and pause any
   * <audio> element. Nothing resumes by itself, so: a voice clip is paused when the page is hidden (its owner shows
   * a play button to continue, see playVoice), and when the page is visible again, or on the next tap, the context
   * is resumed and the background music restarts.
   */
  private watchInterruptions() {
    if (this.watching || typeof document === 'undefined') return;
    this.watching = true;
    const ctx = this.ctx;
    if (ctx) {
      ctx.onstatechange = () => {
        if (ctx.state !== 'running') this.interrupted = true;
      };
    }
    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'hidden') {
        // Paused on purpose (iOS would pause it anyway): the player taps play to continue, nothing is missed.
        this.voiceEl?.pause();
        if (this.ctx && this.ctx.state === 'running' && this.track) this.interrupted = this.interrupted || isIOS();
      } else this.revive();
    });
    addEventListener('pageshow', () => this.revive());
    // A tap is what iOS needs to resume an interrupted context: every tap tries, cheaply.
    for (const ev of ['pointerdown', 'touchend', 'keydown'] as const) addEventListener(ev, () => this.revive(), { capture: true, passive: true });
  }

  /** Brings sound back after an interruption: resumes the context and restarts the music that was playing. */
  revive() {
    const ctx = this.ctx;
    if (!ctx || !this.unlocked || (typeof document !== 'undefined' && document.visibilityState === 'hidden')) return;
    if (ctx.state !== 'running') {
      this.interrupted = true;
      ctx.resume().then(
        () => this.restartMusic(),
        () => {},
      );
    } else if (this.interrupted) this.restartMusic();
  }

  /** Whether sound is waiting for a tap to come back (for tests and a "tap to resume sound" hint). */
  get suspended() {
    return !!this.ctx && (this.ctx.state !== 'running' || this.interrupted);
  }

  private restartMusic() {
    if (!this.ctx || this.ctx.state !== 'running') return;
    this.interrupted = false;
    const key = this.wantedTrack;
    const old = this.track;
    if (old) {
      try {
        old.src.stop();
      } catch {
        /* already stopped */
      }
      this.track = undefined;
    }
    if (key) void this.startTrack(key);
  }

  get context() {
    return this.ctx;
  }

  private save() {
    try {
      localStorage.setItem(KEY, JSON.stringify(this.settings));
    } catch {
      /* private mode */
    }
  }

  setMuted(m: boolean) {
    this.settings.muted = m;
    this.save();
    this.applyVolumes();
    if (this.voiceEl) this.voiceEl.muted = m;
    this.emit();
  }

  setMusicVolume(v: number) {
    this.settings.music = Math.max(0, Math.min(1, v));
    this.save();
    this.applyVolumes();
    this.emit();
  }

  setVoiceVolume(v: number) {
    this.settings.voice = Math.max(0, Math.min(1, v));
    if (this.voiceEl) this.voiceEl.volume = this.settings.voice;
    this.save();
    this.emit();
  }

  private applyVolumes() {
    if (!this.ctx || !this.musicBus || !this.duckBus) return;
    const t = this.ctx.currentTime;
    this.musicBus.gain.setTargetAtTime(this.settings.muted ? 0 : this.settings.music, t, 0.05);
    this.duckBus.gain.setTargetAtTime(this.hushes > 0 ? 0 : this.ducks > 0 ? 0.25 : 1, t, this.hushes > 0 ? 0.3 : 0.25);
  }

  /** Lowers the music while a voice note or call plays. Nested calls are counted. */
  duck(on: boolean) {
    this.ducks = Math.max(0, this.ducks + (on ? 1 : -1));
    this.applyVolumes();
  }

  /** Silences the background music (fades it out) while something owns the screen, e.g. a cutscene. Counted. */
  hush(on: boolean) {
    this.hushes = Math.max(0, this.hushes + (on ? 1 : -1));
    this.applyVolumes();
  }

  private buffer(url: string): Promise<AudioBuffer | null> {
    let p = this.buffers.get(url);
    if (!p) {
      p = fetch(url)
        .then((r) => (r.ok ? r.arrayBuffer() : Promise.reject(new Error(String(r.status)))))
        .then((b) => this.ctx!.decodeAudioData(b))
        .catch(() => null); // missing or undecodable track: silence
      this.buffers.set(url, p);
    }
    return p;
  }

  /** Switches the looping background track (crossfade). Several candidate URLs: the first that loads wins. */
  playMusic(urls: string[] | null) {
    const key = urls?.join('|') ?? null;
    if (key === this.wantedTrack) return;
    this.wantedTrack = key;
    if (!this.unlocked) return;
    void this.startTrack(key);
  }

  private async startTrack(key: string | null) {
    if (!this.ctx || !this.musicBus) return;
    const old = this.track;
    const fade = 1.6;
    if (old && old.url !== key) {
      const t = this.ctx.currentTime;
      old.gain.gain.cancelScheduledValues(t);
      old.gain.gain.setValueAtTime(old.gain.gain.value, t);
      old.gain.gain.linearRampToValueAtTime(0, t + fade);
      old.src.stop(t + fade + 0.05);
      this.track = undefined;
    }
    if (!key || old?.url === key) return;
    let buf: AudioBuffer | null = null;
    for (const url of key.split('|')) {
      buf = await this.buffer(url);
      if (buf) break;
    }
    if (!buf || this.wantedTrack !== key || !this.ctx) return;
    const src = this.ctx.createBufferSource();
    src.buffer = buf;
    src.loop = true; // sample-accurate, gapless loop
    const gain = this.ctx.createGain();
    const t = this.ctx.currentTime;
    gain.gain.setValueAtTime(0, t);
    gain.gain.linearRampToValueAtTime(1, t + fade);
    src.connect(gain).connect(this.musicBus);
    src.start();
    this.track = { url: key, src, gain };
  }

  /**
   * Plays a voice clip. Resolves when it ends, is stopped, or fails (missing file → resolves at once with false).
   * Ducks the music while playing. Only one voice at a time.
   * If the clip is paused by anything but `stop` (the page went to the background, iOS paused the element for a
   * real call or Siri), `onPause(true)` is called and `done` waits: the owner shows a play button, and `resume()`
   * (called from that tap) carries on from where it stopped. It never freezes and never resumes by itself.
   */
  playVoice(
    url: string | undefined,
    onTime?: (t: number, d: number) => void,
    onPause?: (paused: boolean) => void,
  ): { done: Promise<boolean>; stop: () => void; resume: () => void } {
    this.stopVoice();
    if (!url) return { done: Promise.resolve(false), stop: () => {}, resume: () => {} };
    const el = this.voicePlayer ?? new Audio();
    el.src = url;
    el.muted = this.settings.muted;
    el.volume = this.settings.voice;
    this.voiceEl = el;
    let settle!: (ok: boolean) => void;
    const done = new Promise<boolean>((r) => (settle = r));
    let ducked = false;
    let settled = false;
    let started = false;
    const finish = (ok: boolean) => {
      if (settled) return;
      settled = true;
      if (ducked) this.duck(false);
      ducked = false;
      el.ontimeupdate = el.onended = el.onerror = el.onpause = null;
      if (this.voiceEl === el) this.voiceEl = undefined;
      settle(ok);
    };
    const nearEnd = () => el.ended || (el.duration > 0 && el.currentTime >= el.duration - 0.08);
    el.ontimeupdate = () => onTime?.(el.currentTime, el.duration || 0);
    el.onended = () => finish(true);
    el.onerror = () => finish(false);
    el.onpause = () => {
      // A pause we didn't ask for (the end of the clip also fires one, just before "ended").
      if (settled || !started || nearEnd()) return;
      if (ducked) this.duck(false);
      ducked = false;
      onPause?.(true);
    };
    const start = () =>
      el.play().then(
        () => {
          started = true;
          if (settled) return el.pause();
          if (!ducked) this.duck(true);
          ducked = true;
          onPause?.(false);
        },
        (err: unknown) => {
          // Never started: a missing or unplayable clip. Refused after an interruption: stay paused, show play.
          if (!started) finish(false);
          else if ((err as { name?: string })?.name !== 'AbortError') onPause?.(true);
        },
      );
    void start();
    const stop = () => {
      if (settled) return;
      finish(true);
      el.pause();
    };
    const resume = () => {
      if (settled || !el.paused) return;
      this.voiceEl = el;
      void start();
    };
    (el as any)._stop = stop;
    return { done, stop, resume };
  }

  stopVoice() {
    const el = this.voiceEl as any;
    el?._stop?.();
  }

  private failed = new Set<string>();

  /** Plays a one-shot sound file; if it can't load, plays `fallback` instead (and remembers that). */
  playUrl(url: string, volume = 0.8, fallback?: () => void) {
    if (this.settings.muted) return;
    if (this.failed.has(url)) return fallback?.();
    // Through Web Audio once unlocked: works from timers on iOS, unlike a new <audio> element.
    if (this.ctx && this.unlocked) {
      const ctx = this.ctx;
      void this.buffer(url).then((buf) => {
        if (!buf) {
          this.failed.add(url);
          return fallback?.();
        }
        const src = ctx.createBufferSource();
        const g = ctx.createGain();
        g.gain.value = volume;
        src.buffer = buf;
        src.connect(g).connect(ctx.destination);
        src.start();
      });
      return;
    }
    try {
      const el = new Audio(url);
      el.volume = volume;
      el.onerror = () => {
        this.failed.add(url);
        fallback?.();
      };
      void el.play().catch(() => {});
    } catch {
      fallback?.();
    }
  }

  /** A short synthesized tone (no files needed). */
  tone(freq: number, dur = 0.09, type: OscillatorType = 'sine', vol = 0.05, delay = 0) {
    if (this.settings.muted) return;
    try {
      this.ctx ??= new AudioContext();
      const t = this.ctx.currentTime + delay;
      const o = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      o.type = type;
      o.frequency.setValueAtTime(freq, t);
      g.gain.setValueAtTime(vol, t);
      g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      o.connect(g).connect(this.ctx.destination);
      o.start(t);
      o.stop(t + dur);
    } catch {
      /* audio not available */
    }
  }
}

export const audio = new AudioEngine();

const buzz = (ms: number | number[]) => {
  try {
    navigator.vibrate?.(ms);
  } catch {
    /* ignore */
  }
};

const BASE: string = (import.meta as any).env?.BASE_URL ?? '/';
/** A sound from the shared library (public/audio/sfx/<id>.mp3), with a synthesized stand-in if the file is missing. */
const shared = (id: string, volume: number, synth: () => void) => () => audio.playUrl(`${BASE}audio/sfx/${id}.mp3`, volume, synth);

/** Built-in sounds. Cases add their own in assets/sfx/ or with registerSound. */
export const coreSounds: Record<string, () => void> = {
  tap: () => audio.tone(660, 0.04, 'triangle', 0.03),
  message: shared('notify', 0.5, () => {
    audio.tone(880, 0.06, 'sine', 0.025);
    audio.tone(1320, 0.08, 'sine', 0.02, 0.05);
  }),
  paper: shared('paper', 0.7, () => audio.tone(300, 0.08, 'triangle', 0.02)),
  right: () => {
    audio.tone(523, 0.12);
    audio.tone(784, 0.2, 'sine', 0.05, 0.1);
    buzz(20);
  },
  wrong: () => {
    audio.tone(150, 0.22, 'square', 0.025);
    buzz([30, 40, 30]);
  },
  clue: shared('clue', 0.7, () => [659, 880, 1175].forEach((f, i) => audio.tone(f, 0.18, 'triangle', 0.035, i * 0.08))),
  closed: () => [392, 523, 659, 784].forEach((f, i) => audio.tone(f, 0.35, 'sine', 0.05, i * 0.12)),
  ring: () => {
    buzz([400, 200, 400]);
    shared('phone_ring', 0.8, () => {
      for (let i = 0; i < 2; i++) {
        audio.tone(440, 0.35, 'sine', 0.05, i * 0.6);
        audio.tone(480, 0.35, 'sine', 0.05, i * 0.6);
      }
    })();
  },
  hangup: () => [480, 360].forEach((f, i) => audio.tone(f, 0.12, 'square', 0.02, i * 0.13)),
  // Phone shell
  unlock: () => {
    audio.tone(1800, 0.025, 'square', 0.012);
    audio.tone(2400, 0.02, 'square', 0.01, 0.03);
    buzz(8);
  },
  send: () => {
    audio.tone(520, 0.05, 'sine', 0.03);
    audio.tone(1040, 0.09, 'sine', 0.025, 0.04);
    buzz(6);
  },
  key: () => audio.tone(1200, 0.015, 'square', 0.008),
};

/** Back-compat helper for blocks: sfx.tap(), sfx.right()... */
export const sfx = coreSounds;
