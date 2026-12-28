/**
 * Phone delivery: the story arrives one entry at a time, routed to its thread or app.
 * A line for the open thread arrives live with a typing indicator; a line for any other thread arrives as a
 * notification, and then that conversation waits until the player opens it. Nothing arrives while the page is
 * hidden or something full-screen (a call, a chapter card) is open. See routing.ts for the pure rules.
 */
import { useCallback, useEffect, useRef, useState } from 'react';
import type { CaseSession } from '../engine/session';
import type { CueContext } from '../engine/registry';
import type { Entry } from '../engine/types';
import { deliveryMode, threadOf, type DeliveryMode } from './routing';
import type { Incoming, Route } from './types';

/** Whether an entry shows anything (cue-only lines don't). */
export function shows(session: CaseSession, e: Entry): boolean {
  if (e.k !== 'beat') return e.k === 'sys' ? e.event !== 'solved' : true;
  return !!e.block && !!session.def.registry.storyBlock(e.block)?.View;
}

interface Opts {
  visible: boolean;
  blocked: boolean;
  viewing?: string;
  routes: Route[];
  unread(thread: string): number;
  cues: CueContext;
  /** Multiplies every pacing delay (text speed: 0.5 fast .. 1.6 slow). */
  speed: number;
  onDelivered(index: number, mode: DeliveryMode): void;
}

export function useDelivery(session: CaseSession, o: Opts) {
  const reg = session.def.registry;
  const save = session.save;
  const [incoming, setIncoming] = useState<Incoming | null>(null);
  const [holding, setHolding] = useState<number | null>(null);
  const skipRef = useRef<() => void>(() => {});
  /** Indices delivered live into an open thread this visit (they animate and may autoplay). */
  const liveSet = useRef(new Set<number>());
  const opt = useRef(o);
  opt.current = o;

  const deliverOne = useCallback(
    (mode: DeliveryMode) => {
      const i = session.save.delivered;
      const e = session.save.feed[i];
      if (!e) return;
      if (e.k === 'beat') {
        for (const [k, v] of Object.entries(e.tags)) {
          const d = reg.storyBlock(k);
          if (d?.kind === 'cue') d.cue?.(v, e, opt.current.cues);
        }
      }
      if (mode === 'live') liveSet.current.add(i);
      session.deliver(1);
      setIncoming(null);
      if (e.k === 'beat') {
        const d = e.block ? reg.storyBlock(e.block) : undefined;
        if (d?.hold && mode === 'live') setHolding(i);
        if (mode === 'live' && (e.tags.speaker || 'me' in e.tags) && d?.View && !d.hold) opt.current.cues.playSound('message');
      }
      opt.current.onDelivered(i, mode);
    },
    [session, reg],
  );

  const nextIndex = save.delivered;
  const nextRoute = o.routes[nextIndex];
  const nextThread = threadOf(nextRoute);
  const nextUnread = nextThread ? o.unread(nextThread) : 0;
  const nextEntry = save.feed[nextIndex];
  const nextOwn = !!nextEntry && nextEntry.k === 'beat' && 'me' in nextEntry.tags;

  useEffect(() => {
    // A takeover not yet closed, or declined (a missed call), holds the story until it is played, so nothing is skipped.
    const pending = save.feed
      .slice(0, save.delivered)
      .some((e, i) => e.k === 'beat' && !!e.block && !!reg.storyBlock(e.block)?.Takeover && (save.takeovers[i] === undefined || save.takeovers[i] === 'declined'));
    const next = save.feed[save.delivered];
    const mode = next ? deliveryMode({ visible: o.visible, blocked: o.blocked, route: nextRoute, viewing: o.viewing, unread: nextUnread, own: nextOwn }) : 'wait';
    if (!next || holding !== null || pending || mode === 'wait') {
      setIncoming(null);
      skipRef.current = () => {};
      return;
    }
    let delay = 450;
    let ind: Incoming | null = null;
    if (next.k === 'beat') {
      const d = next.block ? reg.storyBlock(next.block) : undefined;
      delay = d?.pace?.(next) ?? (next.block ? 900 : 0);
      for (const [k, v] of Object.entries(next.tags)) delay += reg.storyBlock(k)?.wait?.(v) ?? 0;
      if (mode === 'live' && d?.View && nextThread) {
        const who = next.tags.speaker && !('me' in next.tags) ? (session.def.characters?.[next.tags.speaker]?.name ?? next.tags.speaker) : undefined;
        if (who) ind = { thread: nextThread, who, speaker: next.tags.speaker, label: d.indicator ?? 'is typing' };
      }
      // The detective's own lines go out a little faster than other people type.
      if ('me' in next.tags) delay *= 0.6;
    } else if (next.k === 'choice') delay = 0;
    if (mode === 'quiet' && next.k === 'beat' && !next.block) delay = Object.entries(next.tags).reduce((t, [k, v]) => t + (reg.storyBlock(k)?.wait?.(v) ?? 0), 0);
    // A notification comes after a beat, the way a real message does; the very first line comes quickly.
    if (mode === 'notify') delay = Math.max(900, delay);
    delay *= o.speed;
    if (save.delivered === 0) delay = Math.min(delay, 900);
    const show = setTimeout(() => setIncoming(ind), Math.min(250, delay / 3));
    const t = setTimeout(() => deliverOne(mode), delay);
    skipRef.current = () => {
      clearTimeout(show);
      clearTimeout(t);
      deliverOne(mode);
    };
    return () => {
      clearTimeout(show);
      clearTimeout(t);
    };
  }, [o.visible, o.blocked, o.viewing, o.speed, holding, save.delivered, save.feed, save.takeovers, nextRoute, nextThread, nextUnread, nextOwn, reg, session, deliverOne]);

  // A held block that never reports back (audio blocked) releases itself; so does one whose thread was left.
  useEffect(() => {
    if (holding === null) return;
    const t = setTimeout(() => setHolding(null), 45000);
    return () => clearTimeout(t);
  }, [holding]);
  useEffect(() => {
    if (holding !== null && threadOf(o.routes[holding]) !== o.viewing) setHolding(null);
  }, [holding, o.viewing, o.routes]);

  const release = useCallback((index: number) => setHolding((h) => (h === index ? null : h)), []);
  const skip = useCallback(() => {
    if (holding !== null) setHolding(null);
    else skipRef.current();
  }, [holding]);

  return { incoming, holding, release, skip, isLive: (i: number) => liveSet.current.has(i) };
}
