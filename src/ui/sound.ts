/** Tiny synthesized sound effects, so the game needs no audio files. */
let ctx: AudioContext | undefined;
let muted = (() => {
  try {
    return localStorage.getItem('dce.muted') === '1';
  } catch {
    return false;
  }
})();

export const isMuted = () => muted;
export function setMuted(m: boolean) {
  muted = m;
  try {
    localStorage.setItem('dce.muted', m ? '1' : '0');
  } catch {
    /* ignore */
  }
}

function tone(freq: number, dur = 0.09, type: OscillatorType = 'sine', vol = 0.05, delay = 0) {
  if (muted) return;
  try {
    ctx ??= new AudioContext();
    const t = ctx.currentTime + delay;
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    o.type = type;
    o.frequency.setValueAtTime(freq, t);
    g.gain.setValueAtTime(vol, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g).connect(ctx.destination);
    o.start(t);
    o.stop(t + dur);
  } catch {
    /* audio not available */
  }
}

const buzz = (ms: number | number[]) => {
  try {
    navigator.vibrate?.(ms);
  } catch {
    /* ignore */
  }
};

export const sfx = {
  tap: () => tone(660, 0.04, 'triangle', 0.03),
  right: () => {
    tone(523, 0.12);
    tone(784, 0.2, 'sine', 0.05, 0.1);
    buzz(20);
  },
  wrong: () => {
    tone(150, 0.22, 'square', 0.025);
    buzz([30, 40, 30]);
  },
  closed: () => [392, 523, 659, 784].forEach((f, i) => tone(f, 0.35, 'sine', 0.05, i * 0.12)),
};
