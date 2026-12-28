/**
 * Cutscene effects and layer motions. Effects are overlays drawn over a shot (rain, grain, a lightning
 * flash...); motions animate one layer (a flickering neon sign, a swaying lamp). Everything animates
 * transforms and opacity through the cutscene clock, so it runs on the GPU and pauses with the film.
 * Cases add their own with registerCutsceneEffect / registerCutsceneMotion (src/plugin-api.ts).
 */
import { createContext, useContext, useEffect, useLayoutEffect, useMemo, useRef, useState, type ComponentType, type CSSProperties, type RefObject } from 'react';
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
const svgData = (markup: string) => `data:image/svg+xml;charset=utf-8,${encodeURIComponent(markup)}`;
const cssUrl = (u: string) => `url("${u}")`;

/*
 * Effect textures (rain sheets, grain, rays, dust) are generated as SVG, then drawn once into a canvas
 * and used as a PNG: an SVG background with filters can be re-rasterized on every paint, which is slow
 * on phones (and in software renderers). Until the bitmap is ready the SVG itself is shown.
 */
const rasters = new Map<string, string>();
const rastering = new Map<string, Promise<string>>();
function rasterize(src: string): Promise<string> {
  const done = rasters.get(src);
  if (done) return Promise.resolve(done);
  let p = rastering.get(src);
  if (!p) {
    p = (async () => {
      try {
        if (typeof document === 'undefined') return src;
        const img = new Image();
        img.src = src;
        await img.decode();
        const c = document.createElement('canvas');
        c.width = img.naturalWidth || 256;
        c.height = img.naturalHeight || 256;
        c.getContext('2d')!.drawImage(img, 0, 0, c.width, c.height);
        const out = c.toDataURL('image/png');
        rasters.set(src, out);
        return out;
      } catch {
        return src;
      }
    })();
    rastering.set(src, p);
  }
  return p;
}
/** The bitmap version of an SVG data URL, once it is drawn (the SVG until then). */
export function useRaster(src: string): string {
  const [url, setUrl] = useState(() => rasters.get(src) ?? src);
  useEffect(() => {
    let live = true;
    if (!rasters.has(src)) void rasterize(src).then((u) => live && setUrl(u));
    else setUrl(rasters.get(src)!);
    return () => {
      live = false;
    };
  }, [src]);
  return url;
}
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
  const depth = Math.max(1, Math.min(4, Math.round(n(e.layers, 2))));
  const sheets = useMemo(() => {
    const out: { url: string; h: number; ms: number; opacity: number }[] = [];
    const speed = n(e.speed, 1);
    // layers 2 (default) is the classic look; 3 adds a far mist of fine rain, 4 also big soft streaks right at the lens.
    const all = [
      { w: 120, h: 260, count: 60, len: [8, 18], width: 0.5, ms: 1300 / speed, opacity: 0.32, blur: 0 },
      { w: 160, h: 320, count: 26, len: [18, 40], width: 0.9, ms: 900 / speed, opacity: 0.45, blur: 0 },
      { w: 240, h: 480, count: 14, len: [40, 90], width: 1.6, ms: 520 / speed, opacity: 0.7, blur: 0 },
      { w: 420, h: 900, count: 5, len: [160, 320], width: 5, ms: 330 / speed, opacity: 0.28, blur: 2.2 },
    ];
    const pick = depth === 1 ? [all[2]] : depth === 2 ? [all[1], all[2]] : depth === 3 ? all.slice(0, 3) : all;
    pick.forEach((sh, k) => {
      // seeds match the classic two sheets (97, 110), so depth 2 looks exactly as before
      const rnd = seeded(97 + (all.indexOf(sh) - 1) * 13);
      void k;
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
      const blur = sh.blur ? `<defs><filter id="b" x="-50%" y="-10%" width="200%" height="120%"><feGaussianBlur stdDeviation="${sh.blur}"/></filter></defs>` : '';
      const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${sh.w}" height="${sh.h}" viewBox="0 0 ${sh.w} ${sh.h}">${blur}<g stroke="${color}" stroke-width="${sh.width}" stroke-linecap="round"${sh.blur ? ' filter="url(#b)"' : ''}>${lines}</g></svg>`;
      out.push({ url: svgData(svg), h: sh.h, ms: sh.ms, opacity: sh.opacity * Math.min(1, 0.3 + intensity) });
    });
    return out;
  }, [intensity, color, e.speed, depth]);
  const splash = e.splash === undefined ? undefined : n(e.splash, 88);
  return (
    <div className="cs-fx cs-rain" style={{ ...full, overflow: 'hidden', mixBlendMode: (e.blend as any) ?? 'screen' }}>
      <div style={{ position: 'absolute', inset: '-20%', transform: `rotate(${angle}deg)` }}>
        {sheets.map((sh, i) => (
          <RainSheet key={i} {...sh} zero={p.start} />
        ))}
      </div>
      {splash !== undefined && <Splashes y={splash} h={n(e.splashH, 12)} color={color} zero={p.start} intensity={intensity} size={n(e.splashSize, 1)} />}
    </div>
  );
}

/** Rain hitting the ground: tiny crowns that blink on and off in a band (steps, a pavement, a sill). */
function Splashes({ y, h, color, zero, intensity, size }: { y: number; h: number; color: string; zero: number; intensity: number; size: number }) {
  const frames = useMemo(() => {
    const out: string[] = [];
    for (let f = 0; f < 4; f++) {
      const rnd = seeded(401 + f * 17);
      let g = '';
      const count = Math.round(40 * (0.4 + intensity));
      for (let i = 0; i < count; i++) {
        const x = rnd() * 400;
        const yy = rnd() * 100;
        const r = (0.35 + rnd() * 0.8 * (0.4 + yy / 100)) * size;
        const o = (0.25 + rnd() * 0.6).toFixed(2);
        g += `<ellipse cx="${x.toFixed(1)}" cy="${yy.toFixed(1)}" rx="${(r * 2.2).toFixed(2)}" ry="${(r * 0.7).toFixed(2)}" fill="none" stroke-width="0.6" stroke-opacity="${o}"/><circle cx="${x.toFixed(1)}" cy="${(yy - r * 1.6).toFixed(1)}" r="${(r * 0.45).toFixed(2)}" fill-opacity="${o}"/>`;
      }
      out.push(svgData(`<svg xmlns="http://www.w3.org/2000/svg" width="400" height="100" viewBox="0 0 400 100" preserveAspectRatio="none"><g stroke="${color}" fill="${color}">${g}</g></svg>`));
    }
    return out;
  }, [color, intensity, size]);
  return (
    <div style={{ position: 'absolute', left: 0, right: 0, top: `${y - h / 2}%`, height: `${h}%` }}>
      {frames.map((u, i) => (
        <SplashFrame key={i} url={u} i={i} zero={zero} />
      ))}
    </div>
  );
}
function SplashFrame({ url, i, zero }: { url: string; i: number; zero: number }) {
  const ref = useRef<HTMLDivElement>(null);
  useCutsceneAnimation(
    ref,
    () => ({
      keyframes: [0, 1, 2, 3, 4].map((k) => ({ opacity: k % 4 === i ? 1 : 0, offset: k / 4, easing: 'steps(1, end)' })),
      options: { duration: 360, iterations: Infinity },
    }),
    zero,
  );
  const bmp = useRaster(url);
  return <div ref={ref} style={{ position: 'absolute', inset: 0, backgroundImage: cssUrl(bmp), backgroundSize: '100% 100%', opacity: 0 }} />;
}
function RainSheet({ url, h, ms, opacity, zero }: { url: string; h: number; ms: number; opacity: number; zero: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const bmp = useRaster(url);
  useCutsceneAnimation(ref, () => ({ keyframes: [{ transform: 'translate3d(0,0,0)' }, { transform: `translate3d(0,${h}px,0)` }], options: { duration: ms, iterations: Infinity, easing: 'linear' } }), zero);
  return <div ref={ref} style={{ position: 'absolute', left: 0, right: 0, top: -h, bottom: 0, backgroundImage: cssUrl(bmp), backgroundSize: `auto ${h}px`, opacity, willChange: 'transform' }} />;
}

const GRAIN = svgData(
  '<svg xmlns="http://www.w3.org/2000/svg" width="220" height="220"><filter id="g"><feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" stitchTiles="stitch"/><feColorMatrix values="0 0 0 0 0.5  0 0 0 0 0.5  0 0 0 0 0.5  0 0 0 1.4 -0.2"/></filter><rect width="220" height="220" filter="url(#g)"/></svg>',
);
/** Film grain: a noise tile that jumps around ten times a second. */
function Grain(p: CutsceneEffectProps) {
  const ref = useRef<HTMLDivElement>(null);
  const opacity = n(p.effect.opacity, 0.12);
  const grainBmp = useRaster(GRAIN);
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
      <div ref={ref} style={{ position: 'absolute', inset: -120, backgroundImage: cssUrl(grainBmp), willChange: 'transform' }} />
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

/**
 * Dust motes drifting through light. Options: count, size, `near` (adds a few big out-of-focus motes
 * close to the lens), `box` {x, y, w, h} (percent: keep them inside a beam), `mask` (a CSS gradient that
 * fades them out of the dark), `dir` ("up", the default, or "down"), period.
 */
function Dust(p: CutsceneEffectProps) {
  const e = p.effect;
  const H = 400;
  const color = s(e.color, '#ffe8c0');
  const count = n(e.count, 22);
  const size = n(e.size, 1);
  const sheets = useMemo(() => {
    const make = (seed: number, k: number, rMin: number, rMax: number, blur: number) => {
      const rnd = seeded(seed);
      let dots = '';
      for (let i = 0; i < k; i++) {
        const x = rnd() * 300;
        const y = rnd() * H;
        const r = ((rMin + rnd() * (rMax - rMin)) * size).toFixed(2);
        const o = (0.2 + rnd() * 0.6).toFixed(2);
        for (const dy of [0, -H]) dots += `<circle cx="${x.toFixed(1)}" cy="${(y + dy).toFixed(1)}" r="${r}" fill-opacity="${o}"/>`;
        dots += `<circle cx="${x.toFixed(1)}" cy="${(y + H).toFixed(1)}" r="${r}" fill-opacity="${o}"/>`;
      }
      const f = blur ? `<defs><filter id="b" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="${blur}"/></filter></defs>` : '';
      return svgData(`<svg xmlns="http://www.w3.org/2000/svg" width="300" height="${H}">${f}<g fill="${color}"${blur ? ' filter="url(#b)"' : ''}>${dots}</g></svg>`);
    };
    const out = [{ url: make(31, count, 0.6, 2.2, 0), ms: n(e.period, 14000), dx: -30, opacity: 1 }];
    if (e.near) out.push({ url: make(57, Math.max(2, Math.round(count / 6)), 5, 11, 4), ms: n(e.period, 14000) * 0.55, dx: 40, opacity: 0.5 });
    return out;
  }, [color, count, size, e.near, e.period]);
  const box = e.box as { x: number; y: number; w: number; h: number } | undefined;
  const wrap: CSSProperties = box ? { position: 'absolute', left: `${box.x}%`, top: `${box.y}%`, width: `${box.w}%`, height: `${box.h}%`, overflow: 'hidden' } : { ...full, overflow: 'hidden' };
  const mask = typeof e.mask === 'string' ? e.mask : undefined;
  return (
    <div className="cs-fx" style={{ ...full, opacity: n(e.opacity, 0.6), mixBlendMode: (e.blend as any) ?? 'screen' }}>
      <div style={{ ...wrap, ...(mask ? { WebkitMaskImage: mask, maskImage: mask } : {}) }}>
        {sheets.map((sh, i) => (
          <DustSheet key={i} {...sh} H={H} down={e.dir === 'down'} zero={p.start} />
        ))}
      </div>
    </div>
  );
}
function DustSheet({ url, ms, dx, opacity, H, down, zero }: { url: string; ms: number; dx: number; opacity: number; H: number; down: boolean; zero: number }) {
  const ref = useRef<HTMLDivElement>(null);
  useCutsceneAnimation(ref, () => ({ keyframes: [{ transform: 'translate3d(0,0,0)' }, { transform: `translate3d(${dx}px,${down ? H : -H}px,0)` }], options: { duration: ms, iterations: Infinity, easing: 'linear' } }), zero);
  const bmp = useRaster(url);
  return <div ref={ref} style={{ position: 'absolute', left: -60, right: -60, top: down ? -H : 0, bottom: down ? 0 : -H, backgroundImage: cssUrl(bmp), opacity, willChange: 'transform' }} />;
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

/** An irregular flicker as opacity keyframes over one cycle: a failing bulb, a candle, a fluorescent tube. */
export function flickerKeyframes(kind: string, seed: number, amount = 1): Keyframe[] {
  const rnd = seeded(seed);
  const kf: Keyframe[] = [];
  const a = Math.max(0, Math.min(1, amount));
  if (kind === 'candle') {
    for (let i = 0; i <= 24; i++) kf.push({ offset: i / 24, opacity: 1 - a * (0.15 + rnd() * 0.3) * (i % 24 ? 1 : 0.5) });
  } else if (kind === 'fluorescent') {
    let t = 0;
    kf.push({ offset: 0, opacity: 1 });
    while (t < 0.9) {
      t += 0.12 + rnd() * 0.3;
      if (t >= 0.95) break;
      kf.push({ offset: t, opacity: 1 }, { offset: Math.min(0.99, t + 0.01), opacity: 1 - a * 0.85 }, { offset: Math.min(0.995, t + 0.025), opacity: 1 - a * 0.2 }, { offset: Math.min(0.999, t + 0.035), opacity: 1 - a * 0.7 });
      t += 0.04;
    }
    kf.push({ offset: 1, opacity: 1 });
  } else {
    // bulb: steady with a hum-like shimmer and one or two brown-out dips per cycle
    kf.push({ offset: 0, opacity: 1 });
    const dips = [0.2 + rnd() * 0.25, 0.6 + rnd() * 0.3];
    let t = 0;
    while (t < 0.98) {
      t += 0.04 + rnd() * 0.05;
      const near = dips.find((d) => Math.abs(d - t) < 0.03);
      kf.push({ offset: Math.min(0.99, t), opacity: near ? 1 - a * (0.45 + rnd() * 0.35) : 1 - a * rnd() * 0.07 });
    }
    kf.push({ offset: 1, opacity: 1 });
  }
  return kf;
}

/**
 * A practical light in the frame (a street lamp, a pendant, a screen): a hot core and a wide halo that
 * blooms over everything around it, both pre-baked gradients (screen blend), with an optional irregular
 * flicker. Options: x, y (percent), r (core radius, % of width), halo (halo radius, default 4 x r),
 * color, intensity, flicker ("bulb", "candle", "fluorescent" or none), amount, period, seed.
 */
function Practical(p: CutsceneEffectProps) {
  const ref = useRef<HTMLDivElement>(null);
  const e = p.effect;
  const x = n(e.x, 50);
  const y = n(e.y, 30);
  const r = n(e.r, 4);
  const halo = n(e.halo, r * 4);
  const color = s(e.color, 'rgba(255,190,110,1)');
  const k = n(e.intensity, 0.8);
  const flicker = typeof e.flicker === 'string' ? e.flicker : '';
  useCutsceneAnimation(ref, () => (flicker ? { keyframes: flickerKeyframes(flicker, n(e.seed, 11), n(e.amount, 1)), options: { duration: n(e.period, flicker === 'candle' ? 1400 : 4200), iterations: Infinity, easing: 'linear' } } : null), p.start);
  return (
    <div ref={ref} className="cs-fx" style={{ ...full, mixBlendMode: (e.blend as any) ?? 'screen', opacity: k }}>
      <div style={{ ...full, background: `radial-gradient(circle ${halo}cqw at ${x}% ${y}%, ${withAlpha(color, 0.38)} 0%, ${withAlpha(color, 0.14)} 35%, ${withAlpha(color, 0.04)} 65%, transparent 100%)` }} />
      <div style={{ ...full, background: `radial-gradient(circle ${r}cqw at ${x}% ${y}%, rgba(255,250,240,0.95) 0%, ${withAlpha(color, 0.85)} 30%, ${withAlpha(color, 0)} 100%)` }} />
    </div>
  );
}
/** Puts an alpha on rgb(a)/hex colours; other strings pass through unchanged. */
export function withAlpha(c: string, a: number): string {
  const m = /^rgba?\(\s*([\d.]+)\s*,\s*([\d.]+)\s*,\s*([\d.]+)/.exec(c);
  if (m) return `rgba(${m[1]},${m[2]},${m[3]},${a})`;
  const h = /^#([0-9a-f]{6})$/i.exec(c);
  if (h) return `rgba(${parseInt(h[1].slice(0, 2), 16)},${parseInt(h[1].slice(2, 4), 16)},${parseInt(h[1].slice(4), 16)},${a})`;
  return c;
}

/**
 * God rays: shafts of light from a source through rain, dust or a window, as soft wedges baked into one
 * image, swaying a little and breathing. Options: x, y (source, %), angle (degrees, 90 = straight down),
 * spread, count, length (% of frame height), color, opacity, sway (degrees), period, seed.
 */
function Rays(p: CutsceneEffectProps) {
  const ref = useRef<HTMLDivElement>(null);
  const e = p.effect;
  const x = n(e.x, 50);
  const y = n(e.y, 0);
  const angle = n(e.angle, 90);
  const spread = n(e.spread, 40);
  const count = n(e.count, 7);
  const len = n(e.length, 110);
  const color = s(e.color, '#ffd9a0');
  const url = useMemo(() => {
    const rnd = seeded(n(e.seed, 5));
    let g = '';
    for (let i = 0; i < count; i++) {
      const a = (-spread / 2 + spread * ((i + 0.5) / count + (rnd() - 0.5) / count)) * (Math.PI / 180);
      const w = (spread / count) * (0.25 + rnd() * 0.6) * (Math.PI / 180);
      const L = 1000;
      const p1 = [500 + Math.sin(a - w / 2) * L, Math.cos(a - w / 2) * L];
      const p2 = [500 + Math.sin(a + w / 2) * L, Math.cos(a + w / 2) * L];
      g += `<path d="M500 0 L${p1[0].toFixed(1)} ${p1[1].toFixed(1)} L${p2[0].toFixed(1)} ${p2[1].toFixed(1)}Z" fill-opacity="${(0.35 + rnd() * 0.65).toFixed(2)}"/>`;
    }
    return svgData(`<svg xmlns="http://www.w3.org/2000/svg" width="1000" height="1000" viewBox="0 0 1000 1000"><defs><radialGradient id="f" cx="500" cy="0" r="1000" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#fff" stop-opacity="1"/><stop offset="0.55" stop-color="#fff" stop-opacity="0.45"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient><mask id="m"><rect width="1000" height="1000" fill="url(#f)"/></mask><filter id="b" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="14"/></filter></defs><g mask="url(#m)"><g fill="${color}" filter="url(#b)">${g}</g></g></svg>`);
  }, [count, spread, color, e.seed]);
  const raysBmp = useRaster(url);
  const sway = n(e.sway, 1.5);
  useCutsceneAnimation(
    ref,
    () => ({
      keyframes: [
        { transform: `rotate(${-sway}deg)`, opacity: n(e.min, 0.75) },
        { transform: `rotate(${sway}deg)`, opacity: 1 },
      ],
      options: { duration: n(e.period, 5200), iterations: Infinity, direction: 'alternate', easing: 'ease-in-out' },
    }),
    p.start,
  );
  // The wedge image is a square with its source at the top centre: place it so its source sits at x, y.
  return (
    <div className="cs-fx" style={{ ...full, overflow: 'hidden', mixBlendMode: (e.blend as any) ?? 'screen', opacity: n(e.opacity, 0.5) }}>
      <div style={{ position: 'absolute', left: `${x}%`, top: `${y}%`, width: 0, height: 0, transform: `rotate(${angle - 90}deg)` }}>
        <div ref={ref} style={{ position: 'absolute', left: `-${len / 2}cqh`, top: 0, width: `${len}cqh`, height: `${len}cqh`, transformOrigin: '50% 0%', willChange: 'transform, opacity' }}>
          <img src={raysBmp} alt="" style={{ width: '100%', height: '100%', display: 'block' }} />
        </div>
      </div>
    </div>
  );
}

/**
 * A band of light sweeping across the frame (headlights through a window, a torch, a lighthouse).
 * Options: angle (degrees of the band), width (% of frame), color, peak, from / to (% across), ease.
 * Runs over its at / dur window (default the shot).
 */
function Sweep(p: CutsceneEffectProps) {
  const ref = useRef<HTMLDivElement>(null);
  const e = p.effect;
  const dur = Math.max(300, p.end - p.start);
  useCutsceneAnimation(
    ref,
    () => ({
      keyframes: [
        { transform: `translate3d(${n(e.from, -80)}%,0,0)`, opacity: 0 },
        { opacity: n(e.peak, 0.7), offset: 0.3 },
        { opacity: n(e.peak, 0.7), offset: 0.7 },
        { transform: `translate3d(${n(e.to, 80)}%,0,0)`, opacity: 0 },
      ],
      options: { duration: dur, easing: s(e.ease, 'ease-in-out') },
    }),
    p.start,
    [dur],
  );
  const w = n(e.width, 22);
  const c = s(e.color, 'rgba(255,236,200,0.8)');
  return (
    <div className="cs-fx" style={{ ...full, overflow: 'hidden', mixBlendMode: (e.blend as any) ?? 'screen' }}>
      <div ref={ref} style={{ position: 'absolute', inset: '-40% -60%', opacity: 0, background: `linear-gradient(${n(e.angle, 100)}deg, transparent ${50 - w / 2}%, ${withAlpha(c, 0.25)} ${50 - w / 4}%, ${c} 50%, ${withAlpha(c, 0.25)} ${50 + w / 4}%, transparent ${50 + w / 2}%)`, willChange: 'transform, opacity' }} />
    </div>
  );
}

/**
 * A colour grade for the shot, built from blend layers (no filters): `lift` tints the blacks (lighten),
 * `tint` washes the whole frame (multiply by default), `highlights` warms or cools the brights (soft-light),
 * `top` / `bottom` grade the sky and the ground differently, `contrast` deepens the mids (soft-light
 * of a dark-to-light ramp). Each has an opacity: liftOpacity, tintOpacity, highlightsOpacity, gradOpacity.
 */
function Grade(p: CutsceneEffectProps) {
  const e = p.effect;
  const layers: CSSProperties[] = [];
  if (typeof e.lift === 'string') layers.push({ background: e.lift, mixBlendMode: 'lighten', opacity: n(e.liftOpacity, 1) });
  if (typeof e.tint === 'string') layers.push({ background: e.tint, mixBlendMode: (s(e.tintBlend as string, 'multiply') as any), opacity: n(e.tintOpacity, 0.35) });
  if (typeof e.highlights === 'string') layers.push({ background: e.highlights, mixBlendMode: 'soft-light', opacity: n(e.highlightsOpacity, 0.4) });
  if (typeof e.top === 'string' || typeof e.bottom === 'string')
    layers.push({ background: `linear-gradient(to bottom, ${s(e.top as string, 'transparent')}, transparent 55%, ${s(e.bottom as string, 'transparent')})`, mixBlendMode: 'soft-light', opacity: n(e.gradOpacity, 0.6) });
  if (e.contrast) layers.push({ background: 'radial-gradient(ellipse 90% 80% at 50% 50%, #808080 0%, #3a3a3a 100%)', mixBlendMode: 'soft-light', opacity: n(e.contrast, 0.4) });
  return (
    <div className="cs-fx" style={full}>
      {layers.map((l, i) => (
        <div key={i} style={{ ...full, ...l }} />
      ))}
    </div>
  );
}

/**
 * Rain on the lens: a few soft drops sitting on the glass, catching the light, some running down slowly.
 * Options: count, size, run (how many run), color, opacity, seed.
 */
function Lens(p: CutsceneEffectProps) {
  const e = p.effect;
  const count = n(e.count, 9);
  const size = n(e.size, 1);
  const run = n(e.run, 2);
  const drops = useMemo(() => {
    const rnd = seeded(n(e.seed, 23));
    return [...Array(count)].map((_, i) => ({ x: rnd() * 100, y: rnd() * 90, r: (1.2 + rnd() * 2.8) * size, runs: i < run, ms: 5000 + rnd() * 6000, d: 8 + rnd() * 14 }));
  }, [count, size, run, e.seed]);
  const c = s(e.color, '255,240,220');
  return (
    <div className="cs-fx" style={{ ...full, overflow: 'hidden', opacity: n(e.opacity, 0.55) }}>
      {drops.map((d, i) => (
        <LensDrop key={i} {...d} c={c} zero={p.start} />
      ))}
    </div>
  );
}
function LensDrop({ x, y, r, runs, ms, d, c, zero }: { x: number; y: number; r: number; runs: boolean; ms: number; d: number; c: string; zero: number }) {
  const ref = useRef<HTMLDivElement>(null);
  useCutsceneAnimation(ref, () => (runs ? { keyframes: [{ transform: 'translate3d(0,0,0)' }, { transform: `translate3d(0,${d}cqh,0)` }], options: { duration: ms, easing: 'cubic-bezier(0.6,0,0.9,0.7)', fill: 'both' } } : null), zero);
  return (
    <div
      ref={ref}
      style={{
        position: 'absolute',
        left: `${x}%`,
        top: `${y}%`,
        width: `${r}cqw`,
        height: `${r * 1.15}cqw`,
        borderRadius: '50%',
        background: `radial-gradient(circle at 38% 30%, rgba(${c},0.9) 0%, rgba(${c},0.25) 18%, rgba(255,255,255,0.03) 45%, rgba(0,0,0,0.25) 80%, rgba(${c},0.35) 96%, transparent 100%)`,
        willChange: runs ? 'transform' : undefined,
      }}
    />
  );
}

/** Breath in cold air: a soft puff that blooms and fades, again and again. Options: x, y, size, period, color, opacity. */
function Breath(p: CutsceneEffectProps) {
  const ref = useRef<HTMLDivElement>(null);
  const e = p.effect;
  const size = n(e.size, 18);
  useCutsceneAnimation(
    ref,
    () => ({
      keyframes: [
        { opacity: 0, transform: 'translate3d(0,0,0) scale(0.3)' },
        { opacity: n(e.opacity, 0.45), transform: 'translate3d(-8%,-6%,0) scale(0.8)', offset: 0.25 },
        { opacity: 0, transform: 'translate3d(-25%,-22%,0) scale(1.6)', offset: 0.75 },
        { opacity: 0, transform: 'translate3d(-25%,-22%,0) scale(1.6)' },
      ],
      options: { duration: n(e.period, 3600), iterations: Infinity, easing: 'ease-out' },
    }),
    p.start,
  );
  const c = s(e.color, '225,232,245');
  return (
    <div className="cs-fx" style={{ ...full, overflow: 'hidden', mixBlendMode: 'screen' }}>
      <div ref={ref} style={{ position: 'absolute', left: `${n(e.x, 50) - size / 2}%`, top: `${n(e.y, 50) - size / 2}%`, width: `${size}cqw`, height: `${size}cqw`, borderRadius: '50%', opacity: 0, background: `radial-gradient(circle, rgba(${c},0.8) 0%, rgba(${c},0.3) 40%, transparent 70%)`, willChange: 'transform, opacity' }} />
    </div>
  );
}

export const CORE_EFFECTS: Record<string, CutsceneEffect> = {
  practical: Practical,
  rays: Rays,
  sweep: Sweep,
  grade: Grade,
  lens: Lens,
  breath: Breath,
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
  const windowed = (props.effect.dur !== undefined || Number(props.effect.at) > 0) && !['flash', 'lightning', 'lightleak', 'sweep'].includes(props.effect.id);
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
  /** An irregular flicker (kind "bulb", "candle" or "fluorescent"): a failing practical light. */
  stutter: (p) => ({
    keyframes: flickerKeyframes(s(p.kind, 'bulb'), n(p.seed, 3), n(p.amount, 1)),
    options: { duration: n(p.period, 4200), iterations: Infinity, easing: 'linear' },
  }),
  /**
   * A phone buzzing on a hard surface: a fast jitter in windows (`times`: ms in the shot, `dur` each,
   * `amp` percent), still between them.
   */
  buzz: (p, shotMs) => {
    const times = Array.isArray(p.times) ? (p.times as number[]) : [n(p.at, 0)];
    const dur = n(p.dur, 500);
    const amp = n(p.amp, 0.35);
    const rnd = seeded(n(p.seed, 9));
    const total = Math.max(1, shotMs);
    const kf: Keyframe[] = [{ offset: 0, transform: 'translate3d(0,0,0) rotate(0deg)' }];
    for (const t0 of [...times].sort((a, b) => a - b)) {
      if (t0 >= total) continue;
      kf.push({ offset: Math.max(0, t0 / total), transform: 'translate3d(0,0,0) rotate(0deg)' });
      for (let t = t0 + 28; t < Math.min(total, t0 + dur); t += 28)
        kf.push({ offset: t / total, transform: `translate3d(${((rnd() * 2 - 1) * amp).toFixed(3)}%,${((rnd() * 2 - 1) * amp).toFixed(3)}%,0) rotate(${((rnd() * 2 - 1) * amp * 0.6).toFixed(3)}deg)` });
      kf.push({ offset: Math.min(1, (t0 + dur) / total), transform: 'translate3d(0,0,0) rotate(0deg)' });
    }
    kf.push({ offset: 1, transform: 'translate3d(0,0,0) rotate(0deg)' });
    // offsets must be non-decreasing
    for (let i = 1; i < kf.length; i++) if ((kf[i].offset as number) < (kf[i - 1].offset as number)) kf[i].offset = kf[i - 1].offset;
    return { keyframes: kf, options: { duration: total, iterations: 1 } };
  },
  /** One pass from (x0, y0) to (x1, y1) percent of the layer, starting `at` ms for `dur` ms (a shape crossing a window). */
  pass: (p) => ({
    keyframes: [{ transform: `translate3d(${n(p.x0, -100)}%,${n(p.y0, 0)}%,0)` }, { transform: `translate3d(${n(p.x1, 100)}%,${n(p.y1, 0)}%,0)` }],
    options: { duration: n(p.dur, 1500), delay: n(p.at, 0), iterations: 1, easing: s(p.ease, 'ease-in-out'), fill: 'both' },
  }),
  /** Slow drift sideways and up or down (clouds, smoke): dx, dy in percent. */
  drift: (p) => ({
    keyframes: [{ transform: 'translate3d(0,0,0)' }, { transform: `translate3d(${n(p.dx, 3)}%,${n(p.dy, 0)}%,0)` }],
    options: { duration: n(p.period, 12000), iterations: Infinity, direction: 'alternate', easing: 'ease-in-out' },
  }),
  /** Drifts up and down (smoke, a floating page). */
  float: (p) => ({
    keyframes: [{ transform: 'translate3d(0,0,0)' }, { transform: `translate3d(0,${-n(p.amount, 1.5)}%,0)` }],
    options: { duration: n(p.period, 3800), iterations: Infinity, direction: 'alternate', easing: 'ease-in-out' },
  }),
};
