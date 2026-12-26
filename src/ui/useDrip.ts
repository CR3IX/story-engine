/**
 * Drip-feed delivery: shows the story one entry at a time, with a typing / recording indicator and
 * reading-time pacing. It only advances while `active` (story visible, page visible, nothing on top),
 * so lines never arrive while the player is elsewhere. Blocks registered with `hold` (voice notes)
 * keep the next line back until they call done(); takeover blocks (calls) open full-screen.
 */
import { useCallback, useEffect, useRef, useState } from 'react';
import type { CaseSession } from '../engine/session';
import type { CueContext } from '../engine/registry';
import type { Entry } from '../engine/types';

export interface Incoming {
  who?: string;
  label: string;
}

/** Whether an entry shows anything in the feed (cue-only lines don't). */
export function visibleEntry(session: CaseSession, e: Entry): boolean {
  if (e.k !== 'beat') return true;
  return !!e.block && !!session.def.registry.storyBlock(e.block)?.View;
}

export function useDrip(session: CaseSession, active: boolean, cues: CueContext, onTakeover: (index: number) => void) {
  const reg = session.def.registry;
  const [incoming, setIncoming] = useState<Incoming | null>(null);
  const [holding, setHolding] = useState<number | null>(null);
  const skipRef = useRef<() => void>(() => {});
  const save = session.save;

  const deliverOne = useCallback(() => {
    const i = session.save.delivered;
    const e = session.save.feed[i];
    if (!e) return;
    if (e.k === 'beat') {
      for (const [k, v] of Object.entries(e.tags)) {
        const d = reg.storyBlock(k);
        if (d?.kind === 'cue') d.cue?.(v, e, cues);
      }
    }
    session.deliver(1);
    setIncoming(null);
    if (e.k === 'beat') {
      const d = e.block ? reg.storyBlock(e.block) : undefined;
      if (d?.Takeover) onTakeover(i);
      else if (d?.hold) setHolding(i);
      if (e.tags.speaker && d?.View && !d.hold) cues.playSound('message');
    } else if (e.k === 'sys' && e.event === 'clue') cues.playSound('clue');
  }, [session, reg, cues, onTakeover]);

  useEffect(() => {
    // A call the player declined holds the story until they call back, so nothing said on it is skipped.
    const callPending = save.feed
      .slice(0, save.delivered)
      .some((e, i) => e.k === 'beat' && !!e.block && !!reg.storyBlock(e.block)?.Takeover && save.takeovers[i] !== 'answered');
    if (!active || holding !== null || callPending || save.delivered >= save.feed.length) {
      setIncoming(null);
      skipRef.current = () => {};
      return;
    }
    const next = save.feed[save.delivered];
    let delay = 450;
    let ind: Incoming | null = null;
    if (next.k === 'beat') {
      const d = next.block ? reg.storyBlock(next.block) : undefined;
      delay = d?.pace?.(next) ?? (next.block ? 900 : 0);
      for (const [k, v] of Object.entries(next.tags)) delay += reg.storyBlock(k)?.wait?.(v) ?? 0;
      if (d?.View && !d.Takeover) {
        const who = next.tags.speaker ? (session.def.characters?.[next.tags.speaker]?.name ?? next.tags.speaker) : undefined;
        ind = { who, label: who ? (d.indicator ?? 'is typing') : '' };
      }
    } else if (next.k === 'choice') delay = 0;
    // The first line after opening comes quickly.
    if (save.delivered === 0) delay = Math.min(delay, 700);
    const show = setTimeout(() => setIncoming(ind), Math.min(250, delay / 3));
    const t = setTimeout(deliverOne, delay);
    skipRef.current = () => {
      clearTimeout(show);
      clearTimeout(t);
      deliverOne();
    };
    return () => {
      clearTimeout(show);
      clearTimeout(t);
    };
  }, [active, holding, save.delivered, save.feed, save.takeovers, reg, session, deliverOne]);

  // A held block that never reports back (e.g. audio blocked) releases itself.
  useEffect(() => {
    if (holding === null) return;
    const t = setTimeout(() => setHolding(null), 45000);
    return () => clearTimeout(t);
  }, [holding]);

  const release = useCallback((index: number) => setHolding((h) => (h === index ? null : h)), []);
  const skip = useCallback(() => {
    if (holding !== null) setHolding(null);
    else skipRef.current();
  }, [holding]);

  const waiting = save.feed.slice(save.delivered).filter((e) => visibleEntry(session, e)).length;
  return { incoming, holding, release, skip, waiting };
}

export function usePageVisible() {
  const [v, setV] = useState(() => typeof document === 'undefined' || document.visibilityState !== 'hidden');
  useEffect(() => {
    const on = () => setV(document.visibilityState !== 'hidden');
    document.addEventListener('visibilitychange', on);
    return () => document.removeEventListener('visibilitychange', on);
  }, []);
  return v;
}

export function useWide(min = 960) {
  const q = typeof matchMedia === 'undefined' ? null : matchMedia(`(min-width: ${min}px)`);
  const [w, setW] = useState(!!q?.matches);
  useEffect(() => {
    if (!q) return;
    const on = () => setW(q.matches);
    q.addEventListener('change', on);
    return () => q.removeEventListener('change', on);
  }, [q]);
  return w;
}
