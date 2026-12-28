/**
 * Cutscene effects and layer motions. Effects are overlays drawn over a shot (rain, grain, a lightning
 * flash...); motions animate one layer (a flickering neon sign, a swaying lamp). Everything animates
 * transforms and opacity through the cutscene clock, so it runs on the GPU and pauses with the film.
 * Cases add their own with registerCutsceneEffect / registerCutsceneMotion (src/plugin-api.ts).
 */
import { createContext, useContext, useLayoutEffect, useMemo, useRef, type ComponentType, type CSSProperties, type RefObject } from 'react';
import type { CutsceneClock } from './clock';
import type { Effect } from './schema';
import { seeded, type TShot } from './timeline';

/** What every effect (and custom shot kind) gets. Times are cutscene milliseconds. */
export interface CutsceneEffectProps {
  effect: Effect;
  /** When the effect starts and ends on the cutscene timeline. */
  start: number;
  end: number;
  /** The shot it belongs to (undefined for cutscene-wide effects). */
  shot?: TShot;
  /** Image URL for an art key of the case (SVG art comes as a data URL). */
  art(key: string | undefined): string | undefined;
}
export type CutsceneEffect = ComponentType<CutsceneEffectProps>;

/** A layer motion: keyframes and options for one layer, from its parameters and the shot length. */
export type CutsceneMotion = (params: Record<string, unknown>, shotMs: number) => { keyframes: Keyframe[]; options: KeyframeAnimationOptions; origin?: string };

export const ClockContext = createContext<CutsceneClock | null>(null);

/** The playing cutscene's clock (for plug-in effects that animate on their own). */
export function useCutsceneClock(): CutsceneClock {
  const c = useContext(ClockContext);
  if (!c) throw new Error('useCutsceneClock must be used inside a cutscene');
  return c;
}

/**
 * Runs a Web Animation on `ref` in cutscene time (local 0 at cutscene time `zero`); it pauses, resumes
 * and seeks with the film. `make` returns null for no animation. Re-created when `deps` change.
 */
export function useCutsceneAnimation(
  ref: RefObject<Element | null>,
  make: () => { keyframes: Keyframe[]; options: KeyframeAnimationOptions } | null,
  zero: number,
  deps: unknown[] = [],
) {
  const clock = useContext(ClockContext);
  useLayoutEffect(() => {
    const el = ref.current;
    const spec = make();
    if (!el || !spec || !clock || typeof (el as any).animate !== 'function') return;
    const { stop } = clock.animate(el, spec.keyframes, spec.options, zero);
    return stop;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [clock, zero, ...deps]);
}

const n = (v: unknown, d: number) => (typeof v === 'number' && Number.isFinite(v) ? v : d);
const s = (v: unknown, d: string) => (typeof v === 'string' && v ? v : d);
const svgUrl = (markup: string) => `url("data:image/svg+xml;charset=utf-8,${encodeURIComponent(markup)}")`;
const full: CSSProperties = { position: 'absolute', inset: 0, pointerEvents: 'none' };

/** Visible only between start and end (an effect with a `dur` inside a longer shot). */
function useWindow(ref: RefObject<HTMLElement | null>, p: CutsceneEffectProps, zero: number, total: number, fade = 300) {
  useCutsceneAnimation(
    ref,
    () => {
      if (total <= 0) return null;
      const a = Math.max(0, (p.start - zero) / total);
      const b = Math.min(1, (p.end - zero) / total);
      const f = Math.min(fade / total, (b - a) / 3);
      return {
        keyframes: [
          { opacity: a > 0 ? 0 : 1, offset: 0 },
          { opacity: a > 0 ? 0 : 1, offset: a },
          { opacity: 1, offset: Math.min(1, a + f) },
          { opacity: 1, offset: Math.max(a + f, b - f) },
          { opacity: b < 1 ? 0 : 1, offset: b },
          { opacity: b < 1 ? 0 : 1, offset: 1 },
        ],
        options: { duration: total, easing: 'linear' },
      };
    },
    zero,
    [p.start, p.end, total],
  );
}

/** Rain: two sheets of streaks at different depths and speeds, slightly slanted. */
function Rain(p: CutsceneEffectProps) {
  const e = p.effect;
  const intensity = n(e.intensity, 0.6);
  const angle = n(e.angle, 12);
  const color = s(e.color, '#cfe0ff');
  const sheets = useMemo(() => {
    const out: { url: string; h: number; ms: number; opacity: number }[] = [];
    [
      { w: 160, h: 320, count: 26, len: [18, 40], width: 0.9, ms: 900 / n(e.speed, 1), opacity: 0.45 },
      { w: 240, h: 480, count: 14, len: [40, 90], width: 1.6, ms: 520 / n(e.speed, 1), opacity: 0.7 },
    ].forEach((sh, k) => {
      const rnd = seeded(97 + k * 13);
      let lines = '';
      const count = Math.round(sh.count * (0.4 + intensity));
      for (let i = 0; i < count; i++) {
        const x = (rnd() * sh.w).toFixed(1);
        const y = rnd() * sh.h;
        const l = sh.len[0] + rnd() * (sh.len[1] - sh.len[0]);
        const o = (0.25 + rnd() * 0.75).toFixed(2);
        // drawn twice, a tile apart, so streaks crossing the tile edge stay whole
        for (const dy of [0, -sh.h]) lines += `<line x1="${x}" y1="${(y + dy).toFixed(1)}" x2="${x}" y2="${(y + dy + l).toFixed(1)}" stroke-opacity="${o}"/>`;
      }
      const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${sh.w}" height="${sh.h}" viewBox="0 0 ${sh.w} ${sh.h}"><g stroke="${color}" stroke-width="${sh.width}" stroke-linecap="round">${lines}</g></svg>`;
      out.push({ url: svgUrl(svg), h: sh.h, ms: sh.ms, opacity: sh.opacity * Math.min(1, 0.3 + intensity) });
    });
    return out;
  }, [intensity, color, e.speed]);
  return (
    <div className="cs-fx cs-rain" style={{ ...full, overflow: 'hidden', mixBlendMode: (e.blend as any) ?? 'screen' }}>
      <div style={{ position: 'absolute', inset: '-20%', transform: `rotate(${angle}deg)` }}>
        {sheets.map((sh, i) => (
          <RainSheet key={i} {...sh} zero={p.start} />
        ))}
      </div>
    </div>
  );
}
function RainSheet({ url, h, ms, opacity, zero }: { url: string; h: number; ms: number; opacity: number; zero: number }) {
  const ref = useRef<HTMLDivElement>(null);
  useCutsceneAnimation(ref, () => ({ keyframes: [{ transform: 'translate3d(0,0,0)' }, { transform: `translate3d(0,${h}px,0)` }], options: { duration: ms, iterations: Infinity, easing: 'linear' } }), zero);
  return <div ref={ref} style={{ position: 'absolute', left: 0, right: 0, top: -h, bottom: 0, backgroundImage: url, backgroundSize: `auto ${h}px`, opacity, willChange: 'transform' }} />;
}

/** Film grain: a noise tile that jumps around ten times a second. */
function Grain(p: CutsceneEffectProps) {
  const ref = useRef<HTMLDivElement>(null);
  const opacity = n(p.effect.opacity, 0.12);
  const url = useMemo(
    () =>
      svgUrl(
        '<svg xmlns="http://www.w3.org/2000/svg" width="220" height="220"><filter id="g"><feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" stitchTiles="stitch"/><feColorMatrix values="0 0 0 0 0.5  0 0 0 0 0.5  0 0 0 0 0.5  0 0 0 1.4 -0.2"/></filter><rect width="220" height="220" filter="url(#g)"/></svg>',
      ),
    [],
  );
  useCutsceneAnimation(
    ref,
    () => {
      const rnd = seeded(7);
      const kf: Keyframe[] = [];
      for (let i = 0; i < 8; i++) kf.push({ transform: `translate3d(${Math.round(rnd() * 200 - 100)}px, ${Math.round(rnd() * 200 - 100)}px, 0)`, offset: i / 8, easing: 'steps(1, end)' });
      kf.push({ transform: kf[0].transform, offset: 1 });
      return { keyframes: kf, options: { duration: 800, iterations: Infinity } };
    },
    p.start,
  );
  return (
    <div className="cs-fx cs-grain" style={{ ...full, overflow: 'hidden', opacity, mixBlendMode: (p.effect.blend as any) ?? 'overlay' }}>
      <div ref={ref} style={{ position: 'absolute', inset: -120, backgroundImage: url, willChange: 'transform' }} />
    </div>
  );
}

function Vignette(p: CutsceneEffectProps) {
  const k = n(p.effect.strength, 0.75);
  return <div className="cs-fx" style={{ ...full, background: `radial-gradient(ellipse 75% 65% at 50% 48%, rgba(0,0,0,0) 45%, rgba(0,0,0,${k}) 100%)` }} />;
}

/** A single flash of light (a camera flash, a cut to white). */
function Flash(p: CutsceneEffectProps) {
  const ref = useRef<HTMLDivElement>(null);
  const dur = Math.max(80, p.end - p.start);
  useCutsceneAnimation(ref, () => ({ keyframes: [{ opacity: 0 }, { opacity: n(p.effect.peak, 1), offset: 0.12 }, { opacity: 0 }], options: { duration: dur, easing: 'ease-out' } }), p.start, [dur]);
  return <div ref={ref} className="cs-fx" style={{ ...full, background: s(p.effect.color, '#fff'), opacity: 0, mixBlendMode: (p.effect.blend as any) ?? 'normal' }} />;
}

/** Lightning: an uneven double flash, cold white, lighting the scene from above. */
function Lightning(p: CutsceneEffectProps) {
  const ref = useRef<HTMLDivElement>(null);
  const dur = Math.max(400, Math.min(1600, p.end - p.start));
  const peak = n(p.effect.peak, 0.85);
  useCutsceneAnimation(
    ref,
    () => ({
      keyframes: [
        { opacity: 0, offset: 0 },
        { opacity: peak, offset: 0.04 },
        { opacity: 0.1, offset: 0.12 },
        { opacity: peak * 0.75, offset: 0.2 },
        { opacity: 0.25, offset: 0.32 },
        { opacity: peak * 0.4, offset: 0.4 },
        { opacity: 0, offset: 1 },
      ],
      options: { duration: dur, easing: 'ease-out' },
    }),
    p.start,
    [dur, peak],
  );
  return (
    <div
      ref={ref}
      className="cs-fx"
      style={{ ...full, opacity: 0, mixBlendMode: 'screen', background: `radial-gradient(ellipse 120% 80% at ${n(p.effect.x, 50)}% -10%, ${s(p.effect.color, '#e6eeff')} 0%, rgba(160,180,255,0.55) 45%, rgba(40,50,90,0.2) 100%)` }}
    />
  );
}

/** Low fog or smoke: two soft banks drifting across the frame. */
function Fog(p: CutsceneEffectProps) {
  const a = useRef<HTMLDivElement>(null);
  const b = useRef<HTMLDivElement>(null);
  const color = s(p.effect.color, '200,210,230');
  const y = n(p.effect.y, 72);
  const k = n(p.effect.intensity, 0.35);
  const dur = Math.max(4000, p.end - p.start);
  useCutsceneAnimation(a, () => ({ keyframes: [{ transform: 'translate3d(-12%,0,0)' }, { transform: 'translate3d(10%,0,0)' }], options: { duration: dur, easing: 'linear' } }), p.start, [dur]);
  useCutsceneAnimation(b, () => ({ keyframes: [{ transform: 'translate3d(14%,0,0)' }, { transform: 'translate3d(-8%,0,0)' }], options: { duration: dur, easing: 'linear' } }), p.start, [dur]);
  const bank = (top: number, h: number, o: number): CSSProperties => ({
    position: 'absolute',
    left: '-30%',
    width: '160%',
    top: `${top}%`,
    height: `${h}%`,
    background: `radial-gradient(ellipse 50% 50% at 50% 50%, rgba(${color},${o}) 0%, rgba(${color},0) 70%)`,
    willChange: 'transform',
  });
  return (
    <div className="cs-fx" style={{ ...full, overflow: 'hidden', mixBlendMode: 'screen' }}>
      <div ref={a} style={bank(y - 18, 40, k)} />
      <div ref={b} style={bank(y - 4, 34, k * 0.8)} />
    </div>
  );
}

/** Dust motes floating up through a beam of light. */
function Dust(p: CutsceneEffectProps) {
  const ref = useRef<HTMLDivElement>(null);
  const H = 400;
  const url = useMemo(() => {
    const rnd = seeded(31);
    let dots = '';
    for (let i = 0; i < 22; i++) {
      const x = rnd() * 300;
      const y = rnd() * H;
      const r = (0.6 + rnd() * 1.6).toFixed(2);
      const o = (0.2 + rnd() * 0.6).toFixed(2);
      for (const dy of [0, H]) dots += `<circle cx="${x.toFixed(1)}" cy="${(y + dy - (dy ? H : 0)).toFixed(1)}" r="${r}" fill-opacity="${o}"/>`;
    }
    return svgUrl(`<svg xmlns="http://www.w3.org/2000/svg" width="300" height="${H}"><g fill="${s(p.effect.color, '#ffe8c0')}">${dots}</g></svg>`);
  }, [p.effect.color]);
  useCutsceneAnimation(ref, () => ({ keyframes: [{ transform: 'translate3d(0,0,0)' }, { transform: `translate3d(-30px,-${H}px,0)` }], options: { duration: n(p.effect.period, 14000), iterations: Infinity, easing: 'linear' } }), p.start);
  return (
    <div className="cs-fx" style={{ ...full, overflow: 'hidden', opacity: n(p.effect.opacity, 0.6), mixBlendMode: 'screen' }}>
      <div ref={ref} style={{ position: 'absolute', left: -40, right: -40, top: 0, bottom: -H, backgroundImage: url, willChange: 'transform' }} />
    </div>
  );
}

/** A warm light leak sweeping across (film burn). */
function LightLeak(p: CutsceneEffectProps) {
  const ref = useRef<HTMLDivElement>(null);
  const dur = Math.max(600, p.end - p.start);
  useCutsceneAnimation(
    ref,
    () => ({ keyframes: [{ transform: 'translate3d(-70%,0,0)', opacity: 0 }, { opacity: n(p.effect.peak, 0.8), offset: 0.4 }, { transform: 'translate3d(70%,0,0)', opacity: 0 }], options: { duration: dur, easing: 'ease-in-out' } }),
    p.start,
    [dur],
  );
  return (
    <div className="cs-fx" style={{ ...full, overflow: 'hidden', mixBlendMode: 'screen' }}>
      <div ref={ref} style={{ position: 'absolute', inset: '-10% -30%', opacity: 0, background: `linear-gradient(105deg, transparent 30%, ${s(p.effect.color, 'rgba(255,140,60,0.55)')} 48%, rgba(255,220,160,0.5) 52%, transparent 70%)`, willChange: 'transform, opacity' }} />
    </div>
  );
}

/** A coloured glow at a point that breathes (neon spill, a lamp). */
function Glow(p: CutsceneEffectProps) {
  const ref = useRef<HTMLDivElement>(null);
  const e = p.effect;
  useCutsceneAnimation(
    ref,
    () => ({ keyframes: [{ opacity: n(e.min, 0.55) }, { opacity: n(e.max, 1) }], options: { duration: n(e.period, 2200), iterations: Infinity, direction: 'alternate', easing: 'ease-in-out' } }),
    p.start,
  );
  return (
    <div
      ref={ref}
      className="cs-fx"
      style={{ ...full, mixBlendMode: (e.blend as any) ?? 'screen', background: `radial-gradient(circle ${n(e.r, 40)}vmax at ${n(e.x, 50)}% ${n(e.y, 50)}%, ${s(e.color, 'rgba(255,60,120,0.5)')} 0%, transparent 70%)` }}
    />
  );
}

/** A colour grade over the shot (multiply a cold blue, screen a warm wash...). */
function Tint(p: CutsceneEffectProps) {
  const e = p.effect;
  return <div className="cs-fx" style={{ ...full, background: s(e.color, '#1a2a4a'), opacity: n(e.opacity, 0.35), mixBlendMode: (e.blend as any) ?? 'multiply' }} />;
}

export const CORE_EFFECTS: Record<string, CutsceneEffect> = {
  rain: Rain,
  grain: Grain,
  vignette: Vignette,
  flash: Flash,
  lightning: Lightning,
  fog: Fog,
  dust: Dust,
  lightleak: LightLeak,
  glow: Glow,
  tint: Tint,
};

/** Wraps an effect so it shows only in its own window when it is shorter than its shot. */
export function EffectSlot({ Effect, props, zero, total }: { Effect: CutsceneEffect; props: CutsceneEffectProps; zero: number; total: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const windowed = props.effect.dur !== undefined && !['flash', 'lightning', 'lightleak'].includes(props.effect.id);
  useWindow(ref, props, windowed ? zero : 0, windowed ? total : 0);
  return (
    <div ref={ref} style={full}>
      <Effect {...props} />
    </div>
  );
}

/* ---- layer motions ---- */
export const CORE_MOTIONS: Record<string, CutsceneMotion> = {
  /** A failing neon tube or a bad bulb. */
  flicker: (p) => ({
    keyframes: [
      { opacity: 1, offset: 0 },
      { opacity: 0.3, offset: 0.04 },
      { opacity: 1, offset: 0.07 },
      { opacity: 1, offset: 0.38 },
      { opacity: 0.15, offset: 0.4 },
      { opacity: 0.85, offset: 0.43 },
      { opacity: 0.25, offset: 0.45 },
      { opacity: 1, offset: 0.48 },
      { opacity: 1, offset: 0.9 },
      { opacity: 0.6, offset: 0.92 },
      { opacity: 1, offset: 1 },
    ],
    options: { duration: n(p.period, 3400), iterations: Infinity, easing: 'linear' },
  }),
  /** A hanging lamp or a sign on a chain. */
  sway: (p) => ({
    keyframes: [{ transform: `rotate(${-n(p.deg, 2)}deg)` }, { transform: `rotate(${n(p.deg, 2)}deg)` }],
    options: { duration: n(p.period, 3200), iterations: Infinity, direction: 'alternate', easing: 'ease-in-out' },
    origin: s(p.origin, '50% 0%'),
  }),
  /** Barely alive: a slow swell (a sleeper, smoke, a held breath). */
  breathe: (p) => ({
    keyframes: [{ transform: 'scale(1)' }, { transform: `scale(${1 + n(p.amount, 0.015)})` }],
    options: { duration: n(p.period, 4200), iterations: Infinity, direction: 'alternate', easing: 'ease-in-out' },
    origin: s(p.origin, '50% 100%'),
  }),
  /** A light that throbs. */
  pulse: (p) => ({
    keyframes: [{ opacity: n(p.min, 0.55) }, { opacity: 1 }],
    options: { duration: n(p.period, 1600), iterations: Infinity, direction: 'alternate', easing: 'ease-in-out' },
  }),
  /** Drifts up and down (smoke, a floating page). */
  float: (p) => ({
    keyframes: [{ transform: 'translate3d(0,0,0)' }, { transform: `translate3d(0,${-n(p.amount, 1.5)}%,0)` }],
    options: { duration: n(p.period, 3800), iterations: Infinity, direction: 'alternate', easing: 'ease-in-out' },
  }),
};
