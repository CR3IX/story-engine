/**
 * Voice notes: a playable note with a waveform bar and its transcript.
 * Autoplays when it arrives live (after the first tap, as browsers require) and holds the feed until it ends.
 * A missing clip still "plays" for the transcript's reading time, so a case works before voices are rendered.
 */
import { useEffect, useMemo, useRef, useState } from 'react';
import type { StoryBlockProps } from '../types';
import { Bubble } from './messages';
import { Art } from '../ui/Art';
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

/** Plays one clip (or simulates it), reporting progress. Shared by voice notes and calls. */
export function usePlayer(url: string | undefined, text: string) {
  const [state, setState] = useState<'idle' | 'playing' | 'done'>('idle');
  const [pos, setPos] = useState(0);
  const [dur, setDur] = useState(readMs(text) / 1000);
  const stopRef = useRef<() => void>(() => {});
  useEffect(() => () => stopRef.current(), []);
  const play = (): Promise<void> =>
    new Promise((resolve) => {
      stopRef.current();
      stopCurrent?.();
      stopCurrent = () => stopRef.current();
      setState('playing');
      setPos(0);
      let stopped = false;
      let timer: ReturnType<typeof setInterval> | undefined;
      const finish = () => {
        clearInterval(timer);
        setState('done');
        resolve();
      };
      const simulate = () => {
        if (stopped) return finish();
        const total = readMs(text);
        const t0 = performance.now();
        setDur(total / 1000);
        timer = setInterval(() => {
          const t = performance.now() - t0;
          setPos(Math.min(1, t / total));
          if (t >= total) finish();
        }, 80);
        stopRef.current = () => {
          stopped = true;
          finish();
        };
      };
      const p = audio.playVoice(url, (t, d) => {
        if (d) setDur(d);
        setPos(d ? t / d : 0);
      });
      stopRef.current = () => {
        stopped = true;
        p.stop();
      };
      void p.done.then((ok) => (ok || stopped ? finish() : simulate()));
    });
  const stop = () => stopRef.current();
  return { state, pos, dur, play, stop };
}

export function VoiceBlock({ entry, value, live, done, ctx }: StoryBlockProps) {
  const url = ctx.voiceUrl(value);
  const p = usePlayer(url, entry.text);
  const shape = useMemo(() => bars(value || entry.text), [value, entry.text]);
  const [showText, setShowText] = useState(true);
  useEffect(() => {
    if (!live) return;
    if (audio.unlocked && !audio.settings.muted) void p.play().then(done);
    else done();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const toggle = () => (p.state === 'playing' ? p.stop() : void p.play());
  return (
    <Bubble entry={entry} ctx={ctx} className={`hasvoice ${entry.tags.photo ? 'hasphoto' : ''}`}>
      {entry.tags.photo && (
        // A voice note may carry a photo on the same line (#voice:<clip> #photo:<art>).
        <button className="photo" onClick={() => ctx.view({ title: 'Photo', art: entry.tags.photo })} aria-label="Open photo">
          <Art src={ctx.art(entry.tags.photo)} />
        </button>
      )}
      <div className={`voicenote ${p.state}`}>
        <button className="vplay" onClick={toggle} aria-label={p.state === 'playing' ? 'Pause voice note' : 'Play voice note'}>
          {p.state === 'playing' ? (
            <svg viewBox="0 0 24 24"><rect x="6" y="5" width="4" height="14" rx="1" /><rect x="14" y="5" width="4" height="14" rx="1" /></svg>
          ) : (
            <svg viewBox="0 0 24 24"><path d="M8 5v14l11-7z" /></svg>
          )}
        </button>
        <div className="vwave" aria-hidden="true">
          {shape.map((h, i) => (
            <span key={i} style={{ height: `${h * 100}%` }} className={i / shape.length < p.pos ? 'on' : ''} />
          ))}
        </div>
        <span className="vtime">{fmt(p.state === 'playing' ? p.pos * p.dur : p.dur)}</span>
      </div>
      <button className="vtext" onClick={() => setShowText(!showText)} aria-expanded={showText}>
        {showText ? <span>“{entry.text}”</span> : <span className="muted">Show transcript</span>}
      </button>
    </Bubble>
  );
}
