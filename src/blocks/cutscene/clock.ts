/**
 * The cutscene's master clock. Every animation in a cutscene is a Web Animation (GPU transforms and
 * opacity) registered here with the timeline time of its local zero, so pause, resume and seek move
 * them all together, and a periodic resync keeps them on the clock (and on the audio).
 */
export interface Timed {
  anim: Animation;
  /** Cutscene time (ms) at which this animation's local time is 0. */
  zero: number;
}

export class CutsceneClock {
  private base = 0;
  private since = 0;
  private running = false;
  private anims = new Set<Timed>();
  private listeners = new Set<() => void>();
  /** Time source; replaceable for tests. */
  constructor(private perf: () => number = () => performance.now()) {}

  get playing() {
    return this.running;
  }

  now(): number {
    return this.running ? this.base + (this.perf() - this.since) : this.base;
  }

  onChange(fn: () => void) {
    this.listeners.add(fn);
    return () => void this.listeners.delete(fn);
  }
  private emit() {
    this.listeners.forEach((l) => l());
  }

  play() {
    if (this.running) return;
    this.since = this.perf();
    this.running = true;
    this.sync(true);
    this.emit();
  }

  pause() {
    if (!this.running) return;
    this.base = this.now();
    this.running = false;
    for (const t of this.anims) {
      t.anim.pause();
      t.anim.currentTime = this.base - t.zero;
    }
    this.emit();
  }

  seek(ms: number) {
    this.base = Math.max(0, ms);
    this.since = this.perf();
    this.sync(true);
    this.emit();
  }

  /** Puts every animation back on the clock (all of them, or only those that drifted more than 40 ms). */
  sync(force = false) {
    const now = this.now();
    for (const t of this.anims) {
      const want = now - t.zero;
      const cur = Number(t.anim.currentTime ?? 0);
      if (force || Math.abs(cur - want) > 40) t.anim.currentTime = want;
      if (this.running && t.anim.playState !== 'running' && t.anim.playState !== 'finished') t.anim.play();
      if (!this.running && t.anim.playState === 'running') t.anim.pause();
    }
  }

  /**
   * Runs keyframes on an element in cutscene time: local 0 is at cutscene time `zero`
   * (use `delay` in options to start later). Returns the animation; call the returned stop() on unmount.
   */
  animate(el: Element, keyframes: Keyframe[] | PropertyIndexedKeyframes, options: KeyframeAnimationOptions, zero: number): { anim: Animation; stop: () => void } {
    const anim = el.animate(keyframes, { fill: 'both', ...options });
    anim.pause();
    const t: Timed = { anim, zero };
    anim.currentTime = this.now() - zero;
    if (this.running) anim.play();
    this.anims.add(t);
    return {
      anim,
      stop: () => {
        this.anims.delete(t);
        anim.cancel();
      },
    };
  }

  get size() {
    return this.anims.size;
  }

  dispose() {
    for (const t of this.anims) t.anim.cancel();
    this.anims.clear();
    this.listeners.clear();
  }
}
