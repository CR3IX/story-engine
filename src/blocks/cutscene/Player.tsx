/**
 * The cutscene player: full screen, letterboxed to the cutscene's frame, every move a GPU transform on
 * one clock, sound scheduled on the Web Audio clock. Preloads its art and sound first, pauses when the
 * page is hidden, tap to pause, hold Skip (or tap, then confirm) to skip, captions always on.
 */
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, type CSSProperties } from 'react';
import type { CaseDef } from '../../engine/types';
import { audio } from '../../audio/audio';
import { CutsceneClock } from './clock';
import { ClockContext, CORE_EFFECTS, CORE_MOTIONS, EffectSlot, useCutsceneAnimation, type CutsceneEffect, type CutsceneEffectProps, type CutsceneMotion } from './effects';
import type { CutsceneDef, Layer } from './schema';
import { CutsceneAudio, type SoundUrl } from './sound';
import { cameraTransform, compileTimeline, easing, lineAt, poseStyle, wobbleKeyframes, type Timeline, type TShot } from './timeline';
import { ensureStyles } from './styles';

export type CutsceneOutcome = 'watched' | 'skipped';

export interface CutscenePlayerProps {
  def: CaseDef;
  id: string;
  /** Called once, after the closing fade. */
  onEnd(outcome: CutsceneOutcome): void;
  /** Replaying from the Cutscenes app or the feed (no difference in playback, shown in the label). */
  replay?: boolean;
}

const BASE: string = (import.meta as any).env?.BASE_URL ?? '/';
const PREROLL = 700;

/** Art key → an image URL; inline SVG markup becomes a data URL (isolated, decoded once, GPU-friendly). */
export function artUrl(def: CaseDef, key: string | undefined): string | undefined {
  if (!key) return undefined;
  const a = def.assets.art[key];
  if (!a) return undefined;
  if (!a.trimStart().startsWith('<')) return a;
  let svg = a;
  // Give the image an intrinsic size from its viewBox so object-fit works everywhere.
  if (!/<svg[^>]*\swidth=/.test(svg)) {
    const vb = /viewBox="\s*[-\d.]+[\s,]+[-\d.]+[\s,]+([\d.]+)[\s,]+([\d.]+)\s*"/.exec(svg);
    if (vb) svg = svg.replace('<svg', `<svg width="${vb[1]}" height="${vb[2]}"`);
  }
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}

/** Where a sound of the timeline comes from: the case's own files first, then the shared library. */
export function soundUrlFor(def: CaseDef): SoundUrl {
  return ({ kind, id }) => {
    if (kind === 'voice') return def.assets.voice[id];
    if (kind === 'music') return def.assets.music[id] ?? `${BASE}audio/music/${id}.mp3`;
    const own = def.assets.sfx[id];
    if (own) return own;
    const reg = def.registry.sound(id);
    if (typeof reg === 'string') return reg;
    return `${BASE}audio/sfx/${id}.mp3`;
  };
}

/** Every art key a cutscene shows (for preloading and checking). */
export function cutsceneArt(cs: CutsceneDef): string[] {
  const keys = new Set<string>();
  for (const sh of cs.shots) for (const l of sh.layers ?? []) if (l.art) keys.add(l.art);
  if (cs.thumb) keys.add(cs.thumb);
  return [...keys];
}

interface View {
  shots: number[];
  line: number;
  titles: number[];
  types: [number, number][];
  effects: number[];
}
const viewKey = (v: View) => `${v.shots}|${v.line}|${v.titles}|${v.types.map((t) => t.join(':'))}|${v.effects}`;

function viewAt(tl: Timeline, t: number): View {
  return {
    shots: tl.shots.filter((s) => t >= s.start - PREROLL && t < s.end + 40).map((s) => s.index),
    line: lineAt(tl, t)?.index ?? -1,
    titles: tl.titles.map((x, i) => (t >= x.start - 300 && t < x.end + 60 ? i : -1)).filter((i) => i >= 0),
    types: tl.types.map((x, i) => [i, Math.max(0, Math.min(x.def.text.length, Math.floor((t - x.start) / x.speed) + 1))] as [number, number]).filter(([i]) => t >= tl.types[i].start && t < tl.types[i].end),
    effects: tl.effects.map((e, i) => (e.shot < 0 && t >= e.start - PREROLL && t < e.end + 40 ? i : -1)).filter((i) => i >= 0),
  };
}

type Phase = 'loading' | 'gate' | 'playing' | 'paused' | 'ending';

export function CutscenePlayer({ def, id, onEnd, replay }: CutscenePlayerProps) {
  const cs = def.cutscenes?.[id] as CutsceneDef | undefined;
  const clock = useMemo(() => new CutsceneClock(), []);
  const sound = useMemo(() => new CutsceneAudio(soundUrlFor(def)), [def]);
  const [tl, setTl] = useState<Timeline | null>(null);
  const [phase, setPhase] = useState<Phase>('loading');
  const [progress, setProgress] = useState(0);
  const [view, setView] = useState<View>({ shots: [], line: -1, titles: [], types: [], effects: [] });
  const [chrome, setChrome] = useState(true);
  const [hint, setHint] = useState(false);
  const ended = useRef(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const art = useCallback((k: string | undefined) => artUrl(def, k), [def]);
  useLayoutEffect(ensureStyles, []);

  const finish = useCallback(
    (outcome: CutsceneOutcome) => {
      if (ended.current) return;
      ended.current = true;
      clock.pause();
      sound.dispose(outcome === 'skipped' ? 450 : 900);
      setPhase('ending');
      setTimeout(() => onEnd(outcome), 480);
    },
    [clock, sound, onEnd],
  );

  // Missing cutscene: nothing to show, let the story go on.
  useEffect(() => {
    if (!cs) {
      console.warn(`cutscene "${id}" not found`);
      onEnd('watched');
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [cs, id]);

  // Preload: decode every image and sound, then lay out the timeline with the real voice lengths.
  const loadAll = useCallback(async () => {
    if (!cs) return;
    const draft = compileTimeline(cs);
    const keys = cutsceneArt(cs);
    let done = 0;
    const total = keys.length + 1;
    const bump = () => setProgress(++done / total);
    const images = Promise.all(
      keys.map(async (k) => {
        const u = artUrl(def, k);
        if (u) {
          const img = new Image();
          img.src = u;
          await img.decode().catch(() => {});
        }
        bump();
      }),
    );
    const lengths = await sound.load(draft);
    bump();
    await Promise.race([images, new Promise((r) => setTimeout(r, 6000))]);
    setTl(compileTimeline(cs, (clip) => lengths.get(clip)));
  }, [cs, def, sound]);

  useEffect(() => {
    if (!cs) return;
    if (audio.unlocked) void loadAll();
    else setPhase('gate');
    return () => {
      clock.dispose();
      sound.dispose(300);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Start as soon as everything is in.
  useEffect(() => {
    if (!tl || phase !== 'loading') return;
    setView(viewAt(tl, 0));
    setPhase('playing');
    clock.seek(0);
    clock.play();
    sound.start(tl, 0);
  }, [tl, phase, clock, sound]);

  // The frame loop: only decides what is mounted (shots, subtitle, titles, typing); motion is all Web Animations.
  useEffect(() => {
    if (!tl) return;
    let raf = 0;
    let lastSync = 0;
    let key = '';
    const tick = () => {
      const t = clock.now();
      const v = viewAt(tl, t);
      const k = viewKey(v);
      if (k !== key) {
        key = k;
        setView(v);
      }
      if (clock.playing && t - lastSync > 1000) {
        lastSync = t;
        clock.sync();
      }
      if (clock.playing && t >= tl.duration) finish('watched');
      else raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [tl, clock, finish]);

  const pause = useCallback(() => {
    if (phase !== 'playing') return;
    clock.pause();
    sound.stop();
    setPhase('paused');
    setChrome(true);
  }, [phase, clock, sound]);
  const resume = useCallback(() => {
    if (phase !== 'paused' || !tl) return;
    setPhase('playing');
    clock.play();
    sound.start(tl, clock.now());
  }, [phase, tl, clock, sound]);

  // Pause when the page is hidden (switching apps, locking the phone).
  useEffect(() => {
    const on = () => {
      if (document.visibilityState === 'hidden') pause();
    };
    document.addEventListener('visibilitychange', on);
    return () => document.removeEventListener('visibilitychange', on);
  }, [pause]);

  // Keys: space pauses / resumes, Escape opens the pause menu (where Skip is).
  useEffect(() => {
    const on = (e: KeyboardEvent) => {
      if (e.key === ' ' || e.key === 'k') {
        e.preventDefault();
        if (phase === 'playing') pause();
        else if (phase === 'paused') resume();
      } else if (e.key === 'Escape') {
        if (phase === 'playing') pause();
        else if (phase === 'paused') resume();
      }
    };
    addEventListener('keydown', on);
    return () => removeEventListener('keydown', on);
  }, [phase, pause, resume]);

  // The skip button fades back after a few seconds without a touch.
  useEffect(() => {
    if (phase !== 'playing' || !chrome) return;
    const t = setTimeout(() => setChrome(false), 2600);
    return () => clearTimeout(t);
  }, [phase, chrome]);

  // A debug handle for tests and capture tools: seek, pause, play, read the timeline.
  useEffect(() => {
    if (!tl) return;
    const w = window as any;
    w.__cutscene = {
      id,
      timeline: tl,
      now: () => clock.now(),
      audio: () => sound.stats,
      seek: (ms: number) => {
        clock.seek(ms);
        if (clock.playing) sound.start(tl, ms);
      },
      pause: () => {
        clock.pause();
        sound.stop();
      },
      play: () => {
        clock.play();
        sound.start(tl, clock.now());
      },
    };
    return () => {
      if (w.__cutscene?.timeline === tl) delete w.__cutscene;
    };
  }, [tl, id, clock, sound]);

  if (!cs) return null;
  const aspect = tl?.aspect ?? (cs.aspect || 9 / 16);
  const line = tl && view.line >= 0 ? tl.lines[view.line] : undefined;
  const who = line?.line.speaker ? (def.characters?.[line.line.speaker]?.name ?? line.line.speaker) : undefined;

  return (
    <div
      ref={rootRef}
      className={`cs-stage ${phase}`}
      role="dialog"
      aria-label={`Cutscene: ${cs.title}`}
      onPointerDown={() => audio.unlock()}
      onClick={() => {
        if (phase === 'gate') {
          audio.unlock();
          setPhase('loading');
          void loadAll();
        } else if (phase === 'playing') pause();
        else if (phase === 'paused') resume();
      }}
    >
      <ClockContext.Provider value={clock}>
        <div className="cs-frame" style={{ '--cs-aspect': String(aspect) } as CSSProperties}>
          {tl && (
            <Picture tl={tl} cs={cs} view={view} art={art} def={def} />
          )}
          {!!cs.bars && (
            <>
              <div className="cs-bar top" style={{ height: `${cs.bars}%` }} />
              <div className="cs-bar bottom" style={{ height: `${cs.bars}%` }} />
            </>
          )}
          {tl && view.titles.map((i) => <Title key={i} t={tl.titles[i]} />)}
          {tl &&
            view.types.map(([i, chars]) => {
              const ty = tl.types[i];
              return (
                <div key={i} className={`cs-type ${ty.def.align ?? 'bottom'}`} aria-hidden="true">
                  <span>{ty.def.text.slice(0, chars)}</span>
                  <i className={chars >= ty.def.text.length ? 'done' : ''} />
                </div>
              );
            })}
          <div className={`cs-scrim ${line ? 'on' : ''}`} />
          <div className="cs-subs" aria-live="polite" style={{ bottom: `calc(${cs.bars ?? 0}% + 5.5%)` }}>
            {line && (
              <p key={line.index} className="cs-sub">
                {who && <span className="cs-who">{who}</span>}
                <span className="cs-text">{line.line.text}</span>
              </p>
            )}
          </div>
        </div>
      </ClockContext.Provider>

      {(phase === 'loading' || phase === 'gate') && (
        <div className="cs-veil">
          <span className="cs-kicker">{replay ? 'Cutscene' : def.meta.title}</span>
          <strong className="cs-veil-title">{cs.title}</strong>
          {phase === 'gate' ? (
            <span className="cs-play">▶ Tap to play</span>
          ) : (
            <span className="cs-load" aria-label="Loading">
              <i style={{ transform: `scaleX(${Math.max(0.05, progress)})` }} />
            </span>
          )}
        </div>
      )}
      {phase === 'paused' && (
        <div className="cs-pause" onClick={(e) => e.stopPropagation()}>
          <strong>Paused</strong>
          <button className="cs-btn primary" onClick={resume}>
            ▶ Resume
          </button>
          <button className="cs-btn" onClick={() => finish('skipped')}>
            Skip cutscene
          </button>
        </div>
      )}
      {phase === 'playing' && (
        <SkipButton
          faded={!chrome}
          hint={hint}
          onHint={() => {
            setChrome(true);
            setHint(true);
            setTimeout(() => setHint(false), 1600);
          }}
          onSkip={() => finish('skipped')}
        />
      )}
      <div className="cs-endfade" />
    </div>
  );
}

function Picture({ tl, cs, view, art, def }: { tl: Timeline; cs: CutsceneDef; view: View; art: (k: string | undefined) => string | undefined; def: CaseDef }) {
  const pic = useRef<HTMLDivElement>(null);
  const fade = useRef<HTMLDivElement>(null);
  const opens = cs.open !== false;
  useCutsceneAnimation(
    pic,
    () => (opens ? { keyframes: [{ clipPath: 'inset(49.5% 0 49.5% 0)' }, { clipPath: 'inset(49.5% 0 49.5% 0)', offset: 0.15 }, { clipPath: 'inset(0% 0 0% 0)' }], options: { duration: 1700, easing: 'cubic-bezier(0.7, 0, 0.2, 1)' } } : null),
    0,
  );
  useCutsceneAnimation(fade, () => ({ keyframes: [{ opacity: 0 }, { opacity: 1 }], options: { duration: tl.fadeOut, delay: Math.max(0, tl.duration - tl.fadeOut), easing: 'ease-in' } }), 0, [tl]);
  return (
    <div className="cs-picture" ref={pic}>
      {view.shots.map((i) => (
        <ShotView key={i} s={tl.shots[i]} tl={tl} art={art} def={def} />
      ))}
      {view.effects.map((i) => {
        const e = tl.effects[i];
        const Effect = effectFor(def, e.effect.id);
        return Effect ? <EffectSlot key={`g${i}`} Effect={Effect} props={{ effect: e.effect, start: e.start, end: e.end, art }} zero={0} total={tl.duration} /> : null;
      })}
      {tl.dips.map((d, i) => (
        <Dip key={i} start={d.start} end={d.end} color={d.color} />
      ))}
      <div className="cs-black" ref={fade} />
    </div>
  );
}

function Dip({ start, end, color }: { start: number; end: number; color: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const first = start <= 0;
  useCutsceneAnimation(
    ref,
    () => ({ keyframes: first ? [{ opacity: 1 }, { opacity: 0 }] : [{ opacity: 0 }, { opacity: 1, offset: 0.5 }, { opacity: 0 }], options: { duration: Math.max(60, end - start), easing: first ? 'ease-out' : 'ease-in-out' } }),
    start,
    [start, end, first],
  );
  return <div ref={ref} className="cs-dip" style={{ background: color, opacity: first ? 1 : 0 }} />;
}

export function effectFor(def: CaseDef, id: string): CutsceneEffect | undefined {
  return CORE_EFFECTS[id] ?? def.registry.extension<CutsceneEffect>('cutscene.effect', id);
}
export function motionFor(def: CaseDef, id: string): CutsceneMotion | undefined {
  return CORE_MOTIONS[id] ?? def.registry.extension<CutsceneMotion>('cutscene.motion', id);
}

function ShotView({ s, tl, art, def }: { s: TShot; tl: Timeline; art: (k: string | undefined) => string | undefined; def: CaseDef }) {
  const root = useRef<HTMLDivElement>(null);
  const wob = useRef<HTMLDivElement>(null);
  const shot = s.shot;
  useCutsceneAnimation(
    root,
    () => {
      const ms = Math.max(1, s.inMs);
      const ease = 'cubic-bezier(0.55, 0, 0.3, 1)';
      switch (s.inType) {
        case 'crossfade':
          return { keyframes: [{ opacity: 0 }, { opacity: 1 }], options: { duration: ms, easing: 'ease-in-out' } };
        case 'wipe':
        case 'wipe-left':
          return { keyframes: [{ clipPath: 'inset(0 0 0 100%)' }, { clipPath: 'inset(0 0 0 0%)' }], options: { duration: ms, easing: ease } };
        case 'wipe-right':
          return { keyframes: [{ clipPath: 'inset(0 100% 0 0)' }, { clipPath: 'inset(0 0% 0 0)' }], options: { duration: ms, easing: ease } };
        case 'wipe-up':
          return { keyframes: [{ clipPath: 'inset(100% 0 0 0)' }, { clipPath: 'inset(0% 0 0 0)' }], options: { duration: ms, easing: ease } };
        case 'wipe-down':
          return { keyframes: [{ clipPath: 'inset(0 0 100% 0)' }, { clipPath: 'inset(0 0 0% 0)' }], options: { duration: ms, easing: ease } };
        case 'iris':
          return { keyframes: [{ clipPath: 'circle(0% at 50% 50%)' }, { clipPath: 'circle(75% at 50% 50%)' }], options: { duration: ms, easing: ease } };
        default:
          return null;
      }
    },
    s.start,
  );
  useCutsceneAnimation(
    wob,
    () => {
      const kf = wobbleKeyframes(shot, s.duration, s.index * 7919 + 17);
      return kf.length ? { keyframes: kf, options: { duration: s.duration } } : null;
    },
    s.start,
  );
  const Kind = shot.kind ? effectFor(def, shot.kind) : undefined;
  const effProps = (e: (typeof tl.effects)[number]): CutsceneEffectProps => ({ effect: e.effect, start: e.start, end: e.end, shot: s, art });
  return (
    <div className="cs-shot" ref={root} style={{ zIndex: s.index + 1, background: shot.bg ?? '#000' }} data-shot={s.id}>
      <div className="cs-wobble" ref={wob}>
        {(shot.layers ?? []).map((l, i) => (
          <LayerView key={i} layer={l} i={i} s={s} art={art} def={def} />
        ))}
        {Kind && <Kind effect={{ id: shot.kind!, ...shot }} start={s.start} end={s.end} shot={s} art={art} />}
      </div>
      {tl.effects
        .filter((e) => e.shot === s.index)
        .map((e, i) => {
          const Effect = effectFor(def, e.effect.id);
          return Effect ? <EffectSlot key={i} Effect={Effect} props={effProps(e)} zero={s.start} total={s.duration} /> : null;
        })}
    </div>
  );
}

function LayerView({ layer, i, s, art, def }: { layer: Layer; i: number; s: TShot; art: (k: string | undefined) => string | undefined; def: CaseDef }) {
  const cam = useRef<HTMLDivElement>(null);
  const own = useRef<HTMLDivElement>(null);
  const mot = useRef<HTMLDivElement>(null);
  const c = s.shot.camera;
  const p = layer.depth ?? 1;
  useCutsceneAnimation(
    cam,
    () => (c?.from || c?.to ? { keyframes: [{ transform: cameraTransform(c.from, p) }, { transform: cameraTransform(c.to ?? c.from, p) }], options: { duration: s.duration, easing: easing(c.ease) } } : null),
    s.start,
  );
  useCutsceneAnimation(
    own,
    () => {
      if (!layer.from && !layer.to) return null;
      const at = layer.at ?? 0;
      const a = poseStyle(layer.from);
      const b = poseStyle(layer.to ?? layer.from);
      const kf = [a, b].map((x) => ({ transform: x.transform, opacity: x.opacity, ...(x.filter || a.filter || b.filter ? { filter: x.filter ?? 'blur(0px)' } : {}) }));
      return { keyframes: kf, options: { duration: Math.max(1, layer.dur ?? s.duration - at), delay: at, easing: easing(layer.ease, 'inOut') } };
    },
    s.start,
  );
  const motion = typeof layer.motion === 'string' ? { id: layer.motion } : layer.motion;
  const m = motion ? motionFor(def, motion.id)?.(motion, s.duration) : undefined;
  useCutsceneAnimation(mot, () => (m ? { keyframes: m.keyframes, options: m.options } : null), s.start);
  const box: CSSProperties = layer.box ? { left: `${layer.box.x}%`, top: `${layer.box.y}%`, width: `${layer.box.w}%`, height: `${layer.box.h}%` } : { inset: '-6%' };
  const still = c?.from && !c.to ? { transform: cameraTransform(c.from, p) } : undefined;
  const src = art(layer.art);
  return (
    <div className="cs-layer" ref={cam} style={{ zIndex: i, mixBlendMode: (layer.blend as any) ?? undefined, ...still }}>
      <div className="cs-box" ref={own} style={{ ...box, ...(layer.from && !layer.to ? poseStyle(layer.from) : {}) }}>
        <div className="cs-motion" ref={mot} style={{ transformOrigin: m?.origin }}>
          {src ? <img src={src} alt="" draggable={false} style={{ objectFit: layer.fit ?? 'cover' }} /> : layer.fill ? <div className="cs-fill" style={{ background: layer.fill }} /> : null}
        </div>
      </div>
    </div>
  );
}

function Title({ t }: { t: Timeline['titles'][number] }) {
  const ref = useRef<HTMLDivElement>(null);
  const style = t.card.style ?? 'main';
  useCutsceneAnimation(
    ref,
    () => ({
      keyframes:
        style === 'main'
          ? [
              { opacity: 0, transform: 'scale(1.08)', letterSpacing: '0.42em', offset: 0 },
              { opacity: 1, transform: 'scale(1)', letterSpacing: '0.22em', offset: 0.28 },
              { opacity: 1, transform: 'scale(0.985)', letterSpacing: '0.2em', offset: 0.8 },
              { opacity: 0, transform: 'scale(0.98)', letterSpacing: '0.2em', offset: 1 },
            ]
          : [
              { opacity: 0, transform: 'translate3d(0,8px,0)', offset: 0 },
              { opacity: 1, transform: 'translate3d(0,0,0)', offset: 0.18 },
              { opacity: 1, transform: 'translate3d(0,0,0)', offset: 0.82 },
              { opacity: 0, transform: 'translate3d(0,-4px,0)', offset: 1 },
            ],
      options: { duration: Math.max(200, t.end - t.start), easing: 'ease-out' },
    }),
    t.start,
  );
  return (
    <div ref={ref} className={`cs-title ${style} ${t.card.align ?? 'center'}`} style={{ opacity: 0 }}>
      {t.card.kicker && <span className="cs-tkicker">{t.card.kicker}</span>}
      <strong>{t.card.text}</strong>
      {t.card.sub && <span className="cs-tsub">{t.card.sub}</span>}
    </div>
  );
}

function SkipButton({ faded, hint, onHint, onSkip }: { faded: boolean; hint: boolean; onHint(): void; onSkip(): void }) {
  const [holding, setHolding] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const start = (e: React.PointerEvent) => {
    e.stopPropagation();
    setHolding(true);
    timer.current = setTimeout(onSkip, 750);
  };
  const cancel = (e?: React.SyntheticEvent) => {
    e?.stopPropagation();
    if (!holding) return;
    clearTimeout(timer.current);
    setHolding(false);
    onHint();
  };
  useLayoutEffect(() => () => clearTimeout(timer.current), []);
  return (
    <div className={`cs-skipwrap ${faded && !holding && !hint ? 'faded' : ''}`} onClick={(e) => e.stopPropagation()}>
      {hint && <span className="cs-skiphint">Hold to skip</span>}
      <button
        className={`cs-skip ${holding ? 'holding' : ''}`}
        aria-label="Skip cutscene (hold)"
        onPointerDown={start}
        onPointerUp={cancel}
        onPointerLeave={cancel}
        onPointerCancel={cancel}
        onKeyDown={(e) => {
          if (e.key === 'Enter') {
            e.preventDefault();
            onSkip();
          }
        }}
        onContextMenu={(e) => e.preventDefault()}
      >
        <svg viewBox="0 0 36 36" aria-hidden="true">
          <circle cx="18" cy="18" r="16" className="track" />
          <circle cx="18" cy="18" r="16" className="ring" />
        </svg>
        <span>Skip</span>
      </button>
    </div>
  );
}
