/**
 * Voice notes: a playable note with a waveform bar and its transcript.
 * Never plays by itself: the player taps play (docs/pacing-v5.md, zero autoplay). It holds the feed until it has
 * been played (the phone waits, with a nudge), so a voice note is always the player's turn.
 * A missing clip still "plays" for the transcript's reading time, so a case works before voices are rendered.
 */
import { useEffect, useMemo, useRef, useState } from 'react';
import type { StoryBlockProps } from '../types';
import { Bubble } from './messages';
import { Art } from '../ui/Art';
import { TermText } from '../ui/Terms';
import { audio } from '../../audio/audio';

/** Deterministic waveform bars from the clip name. */
export function bars(seed: string, n = 28): number[] {
  let h = 2166136261;
  for (const c of seed) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  return Array.from({ length: n }, (_, i) => {
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    const env = Math.sin((Math.PI * (i + 0.5)) / n) * 0.55 + 0.45;
    return 0.18 + (((h >>> 0) % 1000) / 1000) * 0.82 * env;
  });
}

export const readMs = (text: string) => Math.min(9000, Math.max(1600, text.length * 55));
const fmt = (s: number) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;

/** Only one clip plays at a time, real or simulated: starting one stops the last. */
let stopCurrent: (() => void) | null = null;

/**
 * Plays one clip (or simulates it), reporting progress. Shared by voice notes, calls and archive records.
 * `paused`: the clip was interrupted (the page went to the background, iOS paused it): the promise from `play()`
 * waits, and the owner shows a play button whose tap calls `play()` again (that resumes it). Never stalls silently.
 */
export function usePlayer(url: string | undefined, text: string) {
  const [state, setState] = useState<'idle' | 'playing' | 'paused' | 'done'>('idle');
  const [pos, setPos] = useState(0);
  const [dur, setDur] = useState(readMs(text) / 1000);
  const stopRef = useRef<() => void>(() => {});
  const resumeRef = useRef<(() => void) | null>(null);
  const pending = useRef<Promise<void> | null>(null);
  useEffect(() => () => stopRef.current(), []);
  const play = (): Promise<void> => {
    // Interrupted: the same tap carries on from where it stopped (the same promise resolves at the end).
    if (resumeRef.current && pending.current) {
      resumeRef.current();
      return pending.current;
    }
    const run = new Promise<void>((resolve) => {
      stopRef.current();
      stopCurrent?.();
      stopCurrent = () => stopRef.current();
      setState('playing');
      setPos(0);
      let stopped = false;
      let timer: ReturnType<typeof setInterval> | undefined;
      let offVis = () => {};
      const finish = () => {
        clearInterval(timer);
        offVis();
        resumeRef.current = null;
        if (pending.current === run) pending.current = null;
        setState('done');
        resolve();
      };
      const simulate = () => {
        if (stopped) return finish();
        const total = readMs(text);
        let t0 = performance.now();
        let at = 0;
        setDur(total / 1000);
        const tick = () => {
          const t = at + performance.now() - t0;
          setPos(Math.min(1, t / total));
          if (t >= total) finish();
        };
        timer = setInterval(tick, 80);
        stopRef.current = () => {
          stopped = true;
          finish();
        };
        // A simulated clip pauses with the page too, so a call never runs on while nobody is looking.
        const onVis = () => {
          if (document.visibilityState !== 'hidden' || stopped) return;
          at += performance.now() - t0;
          clearInterval(timer);
          setState('paused');
          resumeRef.current = () => {
            resumeRef.current = null;
            t0 = performance.now();
            setState('playing');
            timer = setInterval(tick, 80);
          };
        };
        if (typeof document !== 'undefined') {
          document.addEventListener('visibilitychange', onVis);
          offVis = () => document.removeEventListener('visibilitychange', onVis);
        }
      };
      const p = audio.playVoice(
        url,
        (t, d) => {
          if (d) setDur(d);
          setPos(d ? t / d : 0);
        },
        (paused) => {
          if (stopped) return;
          setState(paused ? 'paused' : 'playing');
          resumeRef.current = paused ? () => p.resume() : null;
        },
      );
      stopRef.current = () => {
        stopped = true;
        p.stop();
      };
      void p.done.then((ok) => (ok || stopped ? finish() : simulate()));
    });
    pending.current = run;
    return run;
  };
  const stop = () => stopRef.current();
  return { state, pos, dur, play, stop };
}

/**
 * A voice note: `#voice:<clip>`. With `#bg:<clip or sound>` it has a background layer the player can isolate
 * (the room the speaker was in: a tram bell, a door chime); `#bgtext:<what it sounds like>` is its caption.
 */
export function VoiceBlock({ entry, value, done, ctx, index }: StoryBlockProps) {
  const url = ctx.voiceUrl(value);
  const p = usePlayer(url, entry.text);
  const bgId = entry.tags.bg;
  const bgUrl = bgId ? (ctx.voiceUrl(bgId) ?? ctx.soundUrl?.(bgId)) : undefined;
  const bg = usePlayer(bgUrl, entry.tags.bgtext || 'background');
  const bgShape = useMemo(() => bars(`${bgId}-bg`, 28).map((h) => h * 0.55), [bgId]);
  const [layer, setLayer] = useState<'voice' | 'bg'>('voice');
  const shape = useMemo(() => bars(value || entry.text), [value, entry.text]);
  const [showText, setShowText] = useState(true);
  // Zero autoplay (docs/pacing-v5.md): a voice note plays only when the player taps it. Playing it to the end (or
  // stopping it) is their tap action: done() lets the story go on, after a pause.
  const cur = layer === 'bg' ? bg : p;
  const toggle = () => {
    if (cur.state === 'playing') return cur.stop();
    const resuming = cur.state === 'paused';
    const played = cur.play();
    if (layer === 'voice' && !resuming) void played.then(done);
  };
  const switchLayer = () => {
    p.stop();
    bg.stop();
    setLayer(layer === 'bg' ? 'voice' : 'bg');
  };
  const wave = layer === 'bg' ? bgShape : shape;
  return (
    <Bubble entry={entry} ctx={ctx} className={`hasvoice ${entry.tags.photo ? 'hasphoto' : ''}`} index={index}>
      {entry.tags.photo && (
        // A voice note may carry a photo on the same line (#voice:<clip> #photo:<art>).
        <button className="photo" onClick={() => ctx.view({ title: 'Photo', art: entry.tags.photo })} aria-label="Open photo">
          <Art src={ctx.art(entry.tags.photo)} />
        </button>
      )}
      <div className={`voicenote ${cur.state} ${layer === 'bg' ? 'bglayer' : ''}`}>
        <button className="vplay" onClick={toggle} aria-label={cur.state === 'playing' ? 'Pause voice note' : cur.state === 'paused' ? 'Continue voice note' : layer === 'bg' ? 'Play background sound' : 'Play voice note'}>
          {cur.state === 'playing' ? (
            <svg viewBox="0 0 24 24"><rect x="6" y="5" width="4" height="14" rx="1" /><rect x="14" y="5" width="4" height="14" rx="1" /></svg>
          ) : (
            <svg viewBox="0 0 24 24"><path d="M8 5v14l11-7z" /></svg>
          )}
        </button>
        <div className="vwave" aria-hidden="true">
          {wave.map((h, i) => (
            <span key={i} style={{ height: `${h * 100}%` }} className={i / wave.length < cur.pos ? 'on' : ''} />
          ))}
        </div>
        <span className="vtime">{fmt(cur.state === 'playing' || cur.state === 'paused' ? cur.pos * cur.dur : cur.dur)}</span>
      </div>
      {bgId !== undefined && (
        <div className="vlayers" role="group" aria-label="Sound layers">
          <button className={layer === 'voice' ? 'on' : ''} onClick={() => layer !== 'voice' && switchLayer()}>Voice</button>
          <button className={layer === 'bg' ? 'on' : ''} onClick={() => layer !== 'bg' && switchLayer()}>
            <svg viewBox="0 0 16 16" aria-hidden="true"><path d="M2 9v-2M5 11V5M8 13V3M11 10V6M14 9V7" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" /></svg>
            Background
          </button>
        </div>
      )}
      {layer === 'bg' ? (
        <p className="vbgtext">
          <TermText text={entry.tags.bgtext || 'Room sound, voice removed.'} />
        </p>
      ) : (
        <button className="vtext" onClick={() => setShowText(!showText)} aria-expanded={showText}>
          {showText ? (
            <span>
              “<TermText text={entry.text} />”
            </span>
          ) : (
            <span className="muted">Show transcript</span>
          )}
        </button>
      )}
    </Bubble>
  );
}
