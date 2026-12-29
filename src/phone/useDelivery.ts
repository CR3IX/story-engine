/**
 * Phone delivery: the story arrives one entry at a time, at a human pace (docs/pacing-v5.md, src/engine/pacing.ts).
 * A line for the open thread arrives live with a typing indicator; a line for any other thread arrives as a
 * notification, and then that conversation waits until the player opens it. Nothing arrives while the page is
 * hidden or something full-screen (a call, a chapter card, a photo) is open.
 *
 * Human pace:
 *  - turn-taking: after `pacing.maxIncoming` incoming items the story waits for the player to act (a reply, or a tap
 *    on the voice note, photo or evidence); a voice note waits for its play. `waiting` says what it waits for.
 *  - reading time: the next item, and its typing indicator, wait until the last one could be read; the reading
 *    clock starts when the item arrives, when its thread is opened and after every tap action.
 *  - nothing plays by itself: blocks get `live` only to animate.
 */
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { CaseSession } from '../engine/session';
import type { CueContext } from '../engine/registry';
import type { Entry } from '../engine/types';
import { deliveryPlan, mayDeliver, pacingOf, readingMs } from '../engine/pacing';
import { deliveryMode, threadOf, type DeliveryMode } from './routing';
import type { Incoming, Route, Waiting } from './types';
import { isAmbient } from '../engine/ambient';
import { toneDelay } from '../engine/tone';
import { unheard } from '../engine/runtime';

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
  /** The delivered count when the player last made a tap action (turn-taking). */
  actedAt: number;
  onDelivered(index: number, mode: DeliveryMode): void;
}

const now = () => (typeof performance !== 'undefined' ? performance.now() : Date.now());

export function useDelivery(session: CaseSession, o: Opts) {
  const reg = session.def.registry;
  const save = session.save;
  const cfg = useMemo(() => pacingOf(session.def), [session.def]);
  const [incoming, setIncoming] = useState<Incoming | null>(null);
  const skipRef = useRef<() => void>(() => {});
  /** Indices delivered live into an open thread this visit (they animate). */
  const liveSet = useRef(new Set<number>());
  /** When the player could start reading what they last saw. */
  const clock = useRef(now());
  /** When the typing indicator (or the typing time) of entry `index` began: a re-render never restarts it. */
  const typing = useRef<{ index: number; at: number } | null>(null);
  /** The clock last restarted on a tap action or a closed full-screen view (only a beat is owed then). */
  const afterAct = useRef(false);
  const opt = useRef(o);
  opt.current = o;

  // The reading clock restarts when a thread is opened, after a full-screen moment and after a tap action.
  useEffect(() => {
    clock.current = now();
    afterAct.current = false;
    typing.current = null;
  }, [o.viewing]);
  useEffect(() => {
    clock.current = now();
    afterAct.current = true;
  }, [o.blocked, o.actedAt]);
  // The player's reply goes out at once (session.choose): the other side's pause starts now.
  const lastChoice = save.feed[save.delivered - 1]?.k === 'choice' ? save.delivered - 1 : -1;
  useEffect(() => {
    if (lastChoice < 0) return;
    clock.current = now();
    afterAct.current = false;
    typing.current = null;
  }, [lastChoice]);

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
      // An ambient line that arrives quietly (docs/blocks-v6.md) doesn't restart the story's reading clock.
      if (readingMs(reg, cfg, e) > 0 && (mode === 'live' || !isAmbient(e))) {
        clock.current = now();
        afterAct.current = false;
      }
      session.deliver(1);
      setIncoming(null);
      if (e.k === 'beat') {
        const d = e.block ? reg.storyBlock(e.block) : undefined;
        if (mode === 'live' && (e.tags.speaker || 'me' in e.tags) && d?.View) opt.current.cues.playSound('message');
      }
      opt.current.onDelivered(i, mode);
    },
    [session, reg, cfg],
  );

  const nextIndex = save.delivered;
  const nextRoute = o.routes[nextIndex];
  const nextThread = threadOf(nextRoute);
  const nextUnread = nextThread ? o.unread(nextThread) : 0;
  const nextEntry = save.feed[nextIndex];
  const nextOwn = !!nextEntry && nextEntry.k === 'beat' && 'me' in nextEntry.tags;
  const gate = mayDeliver(reg, cfg, save.feed, save.delivered, o.actedAt);
  const gateKey = gate.ok ? '' : `${gate.reason}:${gate.at}`;

  useEffect(() => {
    // A takeover not yet closed, or declined (a missed call), holds the story until it is played, so nothing is skipped.
    const pending = save.feed
      .slice(0, save.delivered)
      .some((e, i) => e.k === 'beat' && !!e.block && !!reg.storyBlock(e.block)?.Takeover && (save.takeovers[i] === undefined || unheard(save.takeovers[i])));
    const next = save.feed[save.delivered];
    const mode = next ? deliveryMode({ visible: o.visible, blocked: o.blocked, route: nextRoute, viewing: o.viewing, unread: nextUnread, own: nextOwn, ambient: isAmbient(next) }) : 'wait';
    if (!next || gateKey || pending || mode === 'wait') {
      setIncoming(null);
      skipRef.current = () => {};
      return;
    }
    const plan = deliveryPlan(reg, cfg, save.feed, save.delivered, { mode, speed: o.speed, elapsed: now() - clock.current, afterAct: afterAct.current });
    // Tone (docs/blocks-v6.md): a cold character takes longer to reply, a warm one is a little quicker.
    plan.type = Math.round(plan.type * toneDelay(session.def, next));
    const idx = save.delivered;
    // Already typing this entry (the effect ran again): only what is left of the typing time.
    if (typing.current?.index === idx) {
      plan.type = Math.max(0, plan.type - (now() - typing.current.at));
      plan.read = 0;
    }
    let ind: Incoming | null = null;
    if (next.k === 'beat' && mode === 'live' && nextThread) {
      const d = next.block ? reg.storyBlock(next.block) : undefined;
      const who = next.tags.speaker && !('me' in next.tags) ? (session.def.characters?.[next.tags.speaker]?.name ?? next.tags.speaker) : undefined;
      if (who && d?.View) ind = { thread: nextThread, who, speaker: next.tags.speaker, label: d.indicator ?? 'is typing' };
    }
    // Nothing shows (not even the typing indicator) until the last item could be read.
    const show = setTimeout(() => {
      if (typing.current?.index !== idx) typing.current = { index: idx, at: now() };
      if (ind) setIncoming((cur) => (cur && cur.thread === ind.thread && cur.who === ind.who && cur.label === ind.label ? cur : ind));
    }, plan.read);
    const t = setTimeout(() => deliverOne(mode), plan.read + plan.type);
    skipRef.current = () => {
      clearTimeout(show);
      clearTimeout(t);
      deliverOne(mode);
    };
    return () => {
      clearTimeout(show);
      clearTimeout(t);
    };
  }, [o.visible, o.blocked, o.viewing, o.speed, gateKey, save.delivered, save.feed, save.takeovers, nextRoute, nextThread, nextUnread, nextOwn, reg, cfg, session, deliverOne]);

  /** What the story waits for: the player's turn after `maxIncoming` items, or a voice note's play. */
  const waiting: Waiting | null = gate.ok
    ? null
    : { reason: gate.reason, at: gate.at, action: gate.action, thread: threadOf(o.routes[gate.action ?? gate.at]), nudge: nudgeOf(session, gate.action) };

  /** Tap in a thread: skips the reading / typing wait (never the player's turn). */
  const skip = useCallback(() => skipRef.current(), []);

  return { incoming, waiting, skip, isLive: (i: number) => liveSet.current.has(i) };
}

function nudgeOf(session: CaseSession, action: number | undefined): string | undefined {
  if (action === undefined) return undefined;
  const e = session.save.feed[action];
  return e?.k === 'beat' ? session.def.registry.storyBlock(e.block)?.nudge : undefined;
}
