/**
 * The phone shell: the case is played on an in-game phone. Lock screen, home screen with apps and a dock,
 * status bar with the in-game clock, notification banners, app transitions, back and home gestures.
 * Apps come from the registry (core apps and a case's plug-in apps); case.json "phone" picks which and in
 * what order. The shell knows no case and no app's insides: it routes the feed, keeps read markers and the
 * clock, and gives every app the same PhoneApi.
 */
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, type CSSProperties, type PointerEvent as RPointerEvent, type ReactNode } from 'react';
import type { CaseSession } from '../engine/session';
import type { CaseDef, CaseSave, Entry } from '../engine/types';
import type { AppDef, CueContext } from '../engine/registry';
import type { BlockContext } from '../blocks/types';
import { atReleaseStop, chapterInfo, finalEvidence, gateHolds, progress, rating, status, unheard, visibleClues } from '../engine/runtime';
import { useSave } from '../ui/useSession';
import { usePageVisible } from '../ui/hooks';
import { audio, coreSounds } from '../audio/audio';
import { Art } from '../blocks/ui/Art';
import { Viewer } from '../blocks/ui/Viewer';
import { TermsProvider } from '../blocks/ui/Terms';
import { EvidenceDetail, hostApp } from '../apps/evidence/Evidence';
import { doorOf, leadById, leadPlace, leadsInto, openLeads } from '../engine/visual';
import { fmtClock, parseClock, resolvePhone } from './config';
import { conversationAt, routeFeed, threadInfo, threadOf } from './routing';
import { useDelivery, shows } from './useDelivery';
import { preview, speakerName, ThreadAvatar } from './preview';
import type { AppProps, Banner, BadgeProps, PhoneApi, Screen } from './types';
import type { DeliveryMode } from './routing';
import { ControlPanel, usePullDown } from './ControlPanel';
import { replaceTop } from './stack';
import { dateAt } from '../engine/chapters';
import { enterFullscreen, fullscreenRoute, isFullscreen } from '../ui/fullscreen';
import { ambientThreads } from '../engine/ambient';
import { RecapCard, useRecap } from './Recap';

const BASE = import.meta.env?.BASE_URL ?? '/';
const now = () => (typeof performance !== 'undefined' ? performance.now() : Date.now());
const SPEED_KEY = 'nightdesk:textspeed';
const loadSpeed = () => {
  try {
    const v = Number(localStorage.getItem(SPEED_KEY));
    return v > 0 ? v : 1;
  } catch {
    return 1;
  }
};

/** What the phone keeps in save.shell.phone. */
interface PhoneShell {
  seen?: Record<string, number>;
  /** Play time in ms (the in-game clock runs on it). */
  elapsed?: number;
  /** Play time when each feed entry arrived. */
  stamps?: number[];
  closed?: boolean;
  /** The release stop ("Chapter 2 coming soon") card was dismissed for this chapter. */
  stopSeen?: number;
  /** The delivered count when the player last made a tap action (turn-taking, src/engine/pacing.ts). */
  actedAt?: number;
}

interface Props {
  session: CaseSession;
  onExit: () => void;
  onReset: () => void;
}

type Layer = Screen & { key: number; enter: 'zoom' | 'push' | 'fade' | 'none'; from?: DOMRect };

export function Phone({ session, onExit, onReset }: Props) {
  const save = useSave(session);
  const def = session.def;
  const reg = def.registry;
  const setup = useMemo(() => resolvePhone(def), [def]);
  const feedLen = save.feed.length;
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const routes = useMemo(() => routeFeed(def, save.feed), [def, feedLen]);
  const shell = (save.shell?.phone ?? {}) as PhoneShell;
  const screenRef = useRef<HTMLDivElement>(null);
  const pageVisible = usePageVisible();
  const fit = useDeviceFit();

  const [locked, setLocked] = useState(true);
  const [unlocking, setUnlocking] = useState(false);
  const [stack, setStack] = useState<Layer[]>([]);
  const [leaving, setLeaving] = useState<{ layer: Layer; mode: 'zoom' | 'push' | 'fade' } | null>(null);
  const [takeover, setTakeover] = useState<{ index: number; replay: boolean } | { block: string; value: string } | null>(null);
  const [interstitial, setInterstitial] = useState<number | null>(null);
  const [viewer, setViewer] = useState<{ title: string; art?: string; text?: string } | null>(null);
  const [banners, setBanners] = useState<Banner[]>([]);
  const [speed, setSpeedState] = useState(loadSpeed);
  const [panel, setPanel] = useState(false);
  const [, tick] = useState(0);
  const keyRef = useRef(1);
  const lockLayers = useRef(new Set<number>());
  const iconRects = useRef<Record<string, DOMRect>>({});
  const liveFrom = useRef(save.delivered);

  /* ---------------- clock (runs on play time while the phone is on screen) ---------------- */
  const elapsed = useRef(shell.elapsed ?? 0);
  const writeShell = useCallback(
    (patch: Partial<PhoneShell>, quiet = false) => {
      const cur = (session.save.shell?.phone ?? {}) as PhoneShell;
      session.setShell('phone', { ...cur, ...patch, elapsed: elapsed.current }, quiet);
    },
    [session],
  );
  useEffect(() => {
    if (!pageVisible) return;
    let n = 0;
    const t = setInterval(() => {
      elapsed.current += 1000;
      if (++n % 15 === 0) {
        tick((x) => x + 1);
        writeShell({}, true);
      }
    }, 1000);
    return () => clearInterval(t);
  }, [pageVisible, writeShell]);

  const minutesAt = useCallback(
    (index: number, at: number) => {
      const stamps = ((session.save.shell?.phone as PhoneShell | undefined)?.stamps ?? []) as number[];
      for (let i = Math.min(index, session.save.feed.length - 1); i >= 0; i--) {
        const e = session.save.feed[i];
        if (e.k === 'beat' && e.tags.time) return parseClock(e.tags.time) + (at - (stamps[i] ?? at)) / 60000;
      }
      return setup.clock + at / 60000;
    },
    [session, setup.clock],
  );
  const stampOf = useCallback((i: number) => {
    const stamps = ((session.save.shell?.phone as PhoneShell | undefined)?.stamps ?? []) as number[];
    for (let j = i; j >= 0; j--) if (stamps[j] !== undefined) return stamps[j];
    return 0;
  }, [session]);

  /* ---------------- read markers ---------------- */
  const seen = useCallback((key: string) => shell.seen?.[key] ?? 0, [shell.seen]);
  const ambient = useMemo(() => ambientThreads(def), [def]);
  const unread = useCallback(
    (thread: string) => {
      let n = 0;
      const from = shell.seen?.[`thread:${thread}`] ?? 0;
      for (let i = from; i < save.delivered; i++) {
        const e = save.feed[i];
        if (e.k === 'beat' && !('me' in e.tags) && threadOf(routes[i]) === thread && shows(session, e)) n++;
      }
      // An ambient thread (docs/blocks-v6.md) counts at most one on any badge: no badge storms.
      return ambient.has(thread) ? Math.min(n, 1) : n;
    },
    [shell.seen, save.delivered, save.feed, routes, session, ambient],
  );
  const markSeen = useCallback(
    (key: string) => {
      const cur = (session.save.shell?.phone ?? {}) as PhoneShell;
      if ((cur.seen?.[key] ?? 0) >= session.save.delivered) return;
      writeShell({ seen: { ...(cur.seen ?? {}), [key]: session.save.delivered } });
    },
    [session, writeShell],
  );

  /* ---------------- turn-taking: the player's tap actions ---------------- */
  const act = useCallback(() => {
    const cur = (session.save.shell?.phone ?? {}) as PhoneShell;
    if ((cur.actedAt ?? 0) >= session.save.delivered) return;
    writeShell({ actedAt: session.save.delivered });
  }, [session, writeShell]);

  /* ---------------- sound and cues ---------------- */
  const playMusic = useCallback(
    (id: string) => {
      if (!id || id === 'off') return audio.playMusic(null);
      const urls = [def.assets.music[id], `${BASE}audio/music/${id}.mp3`, `${BASE}audio/music/${id}.ogg`].filter(Boolean) as string[];
      audio.playMusic(urls);
    },
    [def],
  );
  const playSound = useCallback(
    (id: string) => {
      const s = reg.sound(id);
      if (typeof s === 'function') s();
      else if (typeof s === 'string') audio.playUrl(s);
      // The case's own assets/sfx/, else the shared cinematic kit (public/audio/sfx/), as cutscenes use it.
      else audio.playUrl(def.assets.sfx[id] ?? `${BASE}audio/sfx/${id}.mp3`);
    },
    [reg, def],
  );
  const cues: CueContext = useMemo(() => ({ playMusic, playSound }), [playMusic, playSound]);

  /* ---------------- navigation ---------------- */
  const top = stack[stack.length - 1] ?? null;
  const stackRef = useRef(stack);
  stackRef.current = stack;
  const push = useCallback((app: string, params: Record<string, unknown> = {}, how?: Layer['enter']) => {
    const s = stackRef.current;
    const t = s[s.length - 1];
    if (t && t.app === app && JSON.stringify(t.params) === JSON.stringify(params)) return;
    const enter = how ?? (!t ? (iconRects.current[app] ? 'zoom' : 'fade') : t.app === app ? 'push' : 'fade');
    const layer: Layer = { app, params, key: keyRef.current++, enter, from: enter === 'zoom' ? iconRects.current[app] : undefined };
    const next = [...s, layer];
    stackRef.current = next;
    setStack(next);
    try {
      history.pushState({ phoneDepth: next.length }, '');
    } catch {
      /* sandboxed */
    }
    coreSounds.tap?.();
  }, []);
  const popTo = useCallback((depth: number) => {
    const s = stackRef.current;
    if (depth >= s.length) return;
    const gone = s[s.length - 1];
    setLeaving({ layer: gone, mode: depth === 0 ? (iconRects.current[s[0].app] && s.length === 1 ? 'zoom' : 'fade') : gone.app === s[depth - 1]?.app ? 'push' : 'fade' });
    const next = s.slice(0, depth);
    stackRef.current = next;
    setStack(next);
  }, []);
  // The browser's back (and Android's back button) steps back through the phone's screens.
  useEffect(() => {
    const onPop = (e: PopStateEvent) => popTo((e.state as { phoneDepth?: number } | null)?.phoneDepth ?? 0);
    addEventListener('popstate', onPop);
    return () => removeEventListener('popstate', onPop);
  }, [popTo]);
  const back = useCallback(() => {
    if (!stack.length) return;
    if ((history.state as { phoneDepth?: number } | null)?.phoneDepth === stack.length) history.back();
    else popTo(stack.length - 1);
  }, [stack.length, popTo]);
  const home = useCallback(() => {
    if (!stack.length) return;
    const d = (history.state as { phoneDepth?: number } | null)?.phoneDepth;
    if (d && d === stack.length) history.go(-d);
    else popTo(0);
  }, [stack.length, popTo]);
  const replace = useCallback((app: string, params: Record<string, unknown> = {}) => {
    const cur = stackRef.current;
    const { stack: next, popped } = replaceTop(cur, { app, params }, (sc) => ({ ...sc, key: keyRef.current++, enter: 'none' as const }));
    if (popped) setLeaving({ layer: cur[cur.length - 1], mode: 'fade' });
    stackRef.current = next;
    setStack(next);
    // The stack shrank: step the browser's history back with it (its popstate then finds nothing left to pop).
    if (popped && (history.state as { phoneDepth?: number } | null)?.phoneDepth === cur.length) history.back();
  }, []);

  /* ---------------- delivery ---------------- */
  const viewing = !locked && top?.app === 'messages' && typeof top.params.thread === 'string' && !viewer ? (top.params.thread as string) : undefined;
  const prog = progress(def, save);
  const allIn = save.delivered >= save.feed.length;
  const showClosed = prog.finished && allIn && !save.choices.length && !shell.closed && interstitial === null && !takeover;
  const stopAt = atReleaseStop(def, save) ? save.awaiting!.chapter : 0;
  const showStop = !!stopAt && allIn && shell.stopSeen !== stopAt && interstitial === null && !takeover;

  const banner = useCallback((b: Omit<Banner, 'id'>) => {
    setBanners((list) => [...list.filter((x) => x.open.app !== b.open.app || JSON.stringify(x.open.params) !== JSON.stringify(b.open.params)), { ...b, id: keyRef.current++ }].slice(-3));
  }, []);

  const lastPing = useRef(-1e9);
  const lockedRef = useRef(locked);
  lockedRef.current = locked;
  const topRef = useRef(top);
  topRef.current = top;
  const onDelivered = useCallback(
    (i: number, mode: DeliveryMode) => {
      const stamps = [...(((session.save.shell?.phone as PhoneShell | undefined)?.stamps ?? []) as number[])];
      stamps[i] = elapsed.current;
      writeShell({ stamps }, true);
      const e = session.save.feed[i];
      const blk = e.k === 'beat' && e.block ? reg.storyBlock(e.block) : undefined;
      if (blk?.interstitial) setInterstitial(i);
      else if (blk?.Takeover) setTakeover({ index: i, replay: false });
      if (mode !== 'notify') return;
      const r = routes[i];
      const t = threadOf(r);
      const onLock = lockedRef.current;
      if (t && e.k !== 'sys') {
        const info = threadInfo(def, t);
        const who = info.members?.length ? speakerName(def, e) : undefined;
        // Notifications stack quietly: one chime, then silence while more come in.
        if (now() - lastPing.current > 6000) playSound('message');
        lastPing.current = now();
        if (!onLock) banner({ app: 'messages', title: info.name, body: `${who ? `${who}: ` : ''}${preview(def, e)}`, art: t, open: { app: 'messages', params: { thread: t } } });
      } else if (e.k === 'sys' && e.event === 'unlock') {
        const ev = def.evidence.find((x) => x.id === e.id);
        const fin = ev?.final;
        // Evidence that opens in another app (a case file in Notes) is announced by that app.
        const host = ev ? hostApp(def, ev, setup.apps) : 'evidence';
        const app = host !== 'evidence' ? host : fin && setup.apps.includes('board') ? 'board' : 'evidence';
        if (topRef.current?.app === app || onLock) return;
        const name = setup.names[app] ?? reg.app(app)?.name ?? 'Evidence';
        banner({
          app,
          title: host !== 'evidence' ? name : fin ? 'Case board' : 'Evidence',
          body: fin ? (host !== 'evidence' ? `Every clue is in. ${ev?.title ?? 'The case file'} is ready.` : 'Every clue is in. The case board is ready.') : `New evidence: ${ev?.title ?? e.id}`,
          open: { app, params: host !== 'evidence' && ev ? { evidence: ev.id } : {} },
        });
      } else if (e.k === 'sys' && e.event === 'clue' && session.save.clues[e.id] !== -1) {
        // Story clues chime; a clue just earned by solving was already shown by the evidence screen.
        playSound('clue');
        const c = def.clues.find((x) => x.id === e.id);
        if (topRef.current?.app !== 'notes' && !onLock) banner({ app: 'notes', title: 'Notes', body: `New clue: ${c?.title ?? e.id}`, open: { app: 'notes', params: {} } });
      }
    },
    [session, reg, routes, def, setup.apps, banner, playSound, writeShell],
  );

  // Blocks v6: back after a break, one short recap card shows before anything moves (src/phone/Recap.tsx).
  const recap = useRecap(session, pageVisible);
  // A photo or document open full screen counts too: one new thing at a time.
  const blocked = !!takeover || interstitial !== null || showClosed || showStop || unlocking || !!viewer || panel || !!recap.line;
  /** The thread waiting for the player's reply, when the story has said everything and offers choices. */
  const replyThread = allIn && save.choices.length ? conversationAt(def, save.feed, routes, save.delivered) : undefined;
  const replyNoted = useRef(-1);
  useEffect(() => {
    if (!replyThread || replyThread === viewing || locked || blocked || replyNoted.current === save.feed.length) return;
    replyNoted.current = save.feed.length;
    const t = setTimeout(() => banner({ app: 'messages', title: threadInfo(def, replyThread).name, body: 'Waiting for your reply', art: replyThread, open: { app: 'messages', params: { thread: replyThread } } }), 700);
    return () => clearTimeout(t);
  }, [replyThread, viewing, locked, blocked, save.feed.length, banner, def]);
  const drip = useDelivery(session, { visible: pageVisible, blocked, viewing, routes, unread, cues, speed, actedAt: shell.actedAt ?? 0, onDelivered });

  // Resume: the last music cue keeps playing; an unfinished call rings again.
  useEffect(() => {
    let track = '';
    let pending: number | null = null;
    session.save.feed.slice(0, session.save.delivered).forEach((e, i) => {
      if (e.k !== 'beat') return;
      if (e.tags.music) track = e.tags.music;
      const b = reg.storyBlock(e.block);
      if (b?.Takeover && !b.interstitial && session.save.takeovers[i] === undefined) pending = i;
    });
    if (track) playMusic(track);
    if (pending !== null) setTakeover({ index: pending, replay: false });
    return () => audio.playMusic(null);
  }, [session, reg, playMusic]);

  /* ---------------- context for blocks and apps ---------------- */
  const ctx: BlockContext = useMemo(
    () => ({
      def,
      save,
      art: (k) => (k ? def.assets.art[k] : undefined),
      character: (name) => def.characters?.[name ?? ''] ?? { name: name ?? '' },
      me: def.me ?? 'You',
      voiceUrl: (clip) => (clip ? def.assets.voice[clip] : undefined),
      openEvidence: (id) => {
        act();
        const ev = def.evidence.find((x) => x.id === id);
        // Evidence opens in its app context (a case file in Notes, a search in the Archive...).
        const host = ev ? hostApp(def, ev, setup.apps) : 'evidence';
        if (host !== 'evidence') return push(host, { evidence: id });
        push(ev?.final && setup.apps.includes('board') ? 'board' : 'evidence', ev?.final && setup.apps.includes('board') ? {} : { id });
      },
      openTakeover: (index) => {
        act();
        setTakeover({ index, replay: true });
      },
      // Opening a photo, a document or a link is a tap action: the player's turn (turn-taking).
      view: (v) => {
        act();
        setViewer(v);
      },
      playSound,
      openApp: (app, params) => {
        act();
        push(app, params ?? {});
      },
      gate: (g) => gateHolds(g, save),
      recover: (i) => session.recover(i),
      isRecovered: (i) => !!save.recovered?.includes(i),
      openRecord: (id) => session.openRecord(id),
      soundUrl: (id) => {
        const s = reg.sound(id);
        return typeof s === 'string' ? s : def.assets.sfx[id] ?? `${BASE}audio/sfx/${id}.mp3`;
      },
      replaceApp: (app, params) => replace(app, params ?? {}),
      // Every solve opens the next door: the unlocked place, the conversation of the line that follows, or back
      // (so a call can ring). New leads from the solve are announced with a banner on the app they point into.
      openDoor: (id) => {
        const ev = def.evidence.find((x) => x.id === id);
        if (!ev) return back();
        const d = doorOf(def, ev);
        for (const l of d.leads) {
          const lead = leadById(def, l);
          const at = lead && leadPlace(def, lead, setup.apps);
          if (lead && at) banner({ app: at.app, title: 'New lead', body: lead.text, open: at });
        }
        if (d.open) return replace(d.open.app, d.open.params);
        if (d.kind === 'voice') {
          const s2 = session.save;
          const r = routeFeed(def, s2.feed);
          for (let i = s2.delivered; i < s2.feed.length; i++) {
            const t = threadOf(r[i]);
            if (t) return replace('messages', { thread: t });
          }
          // Nothing new yet because a reply is still open (the solve's reaction waits for it): back to that reply.
          if (s2.delivered >= s2.feed.length && s2.choices.length) {
            const t = conversationAt(def, s2.feed, r, s2.delivered);
            if (t) return replace('messages', { thread: t });
          }
        }
        back();
      },
    }),
    [def, save, playSound, push, setup.apps, session, reg, replace, back, banner, act],
  );
  const collectTerm = useCallback((id: string) => session.collectTerm(id), [session]);

  const setTextSpeed = useCallback((v: number) => {
    setSpeedState(v);
    try {
      localStorage.setItem(SPEED_KEY, String(v));
    } catch {
      /* private mode */
    }
  }, []);

  const threadList = useCallback(() => {
    const last: Record<string, number> = {};
    for (let i = 0; i < save.delivered; i++) {
      const t = threadOf(routes[i]);
      if (t && shows(session, save.feed[i])) last[t] = i;
    }
    const list = Object.keys(last).sort((a, b) => last[b] - last[a]);
    // A conversation that starts with the player's reply (after a call) shows up as soon as a reply is owed.
    if (replyThread && !list.includes(replyThread)) list.unshift(replyThread);
    return list;
  }, [routes, save.delivered, save.feed, session, replyThread]);

  const phone: PhoneApi = {
    setup,
    routes,
    current: top,
    below: stack[stack.length - 2] ?? null,
    open: (app, params) => push(app, params ?? {}),
    replace,
    back,
    home,
    seen,
    markSeen,
    unread,
    thread: (id) => threadInfo(def, id),
    threadList,
    clock: () => fmtClock(minutesAt(save.delivered - 1, elapsed.current)),
    timeOf: (i) => (i < save.delivered ? fmtClock(minutesAt(i, stampOf(i))) : undefined),
    incoming: drip.incoming,
    liveFrom: liveFrom.current,
    isLive: drip.isLive,
    release: act,
    skip: drip.skip,
    waiting: drip.waiting,
    act,
    controls: setPanel,
    openTakeover: (index, replay = true) => setTakeover({ index, replay }),
    playTakeover: (block, value) => setTakeover({ block, value }),
    banner,
    textSpeed: speed,
    setTextSpeed,
    exit: onExit,
    reset: onReset,
  };

  const badgeProps: BadgeProps = { id: '', phone, ctx, session, save };
  // App names on the home screen honour case.json phone.names.
  const appNamed = (id: string) => {
    const a = reg.app(id);
    // ...and phone.icons (case art in place of the app's own icon).
    return a && (setup.names[id] || setup.icons[id]) ? { ...a, name: setup.names[id] ?? a.name, icon: setup.icons[id] ?? a.icon } : a;
  };
  // Open leads badge the app they point into until the player has been there.
  const leadBadge = (id: string) => leadsInto(def, save, id, setup.apps).filter((l) => shell.seen?.[`lead:${l.id}`] === undefined).length;
  const badgeOf = (id: string) => {
    try {
      return (reg.app(id)?.badge?.({ ...badgeProps, id }) ?? 0) + leadBadge(id);
    } catch {
      return leadBadge(id);
    }
  };

  const topApp = !locked ? top?.app : undefined;
  useEffect(() => {
    if (!topApp) return;
    const fresh = leadsInto(def, session.save, topApp, setup.apps).filter((l) => (session.save.shell?.phone as PhoneShell | undefined)?.seen?.[`lead:${l.id}`] === undefined);
    if (!fresh.length) return;
    const cur = (session.save.shell?.phone ?? {}) as PhoneShell;
    writeShell({ seen: { ...(cur.seen ?? {}), ...Object.fromEntries(fresh.map((l) => [`lead:${l.id}`, session.save.delivered])) } });
  }, [topApp, save.leads, save.delivered, def, session, setup.apps, writeShell]);

  /* ---------------- unlock ---------------- */
  const unlock = useCallback(
    (then?: Screen) => {
      if (!lockedRef.current) return;
      audio.unlock();
      // The unlocking swipe is a tap too: it enters full screen where the browser allows (a case opened by a link).
      if (fullscreenRoute() === 'api' && !isFullscreen()) void enterFullscreen();
      playSound('unlock');
      setUnlocking(true);
      setTimeout(() => {
        setLocked(false);
        setUnlocking(false);
        if (then) push(then.app, then.params, 'fade');
      }, 380);
    },
    [playSound, push],
  );

  /* ---------------- the home screen's case widget ---------------- */
  const widget = (() => {
    const delivered = save.feed.slice(0, save.delivered);
    const chap = [...delivered].reverse().find((e) => e.k === 'beat' && reg.storyBlock(e.block)?.interstitial) as (Entry & { k: 'beat' }) | undefined;
    const have = visibleClues(def, save).length;
    const fin = finalEvidence(def);
    const unreadT = threadList().find((t) => unread(t) > 0 && !ambient.has(t)) ?? threadList().find((t) => unread(t) > 0);
    const openEv = def.evidence.find((e) => e.id !== fin?.id && status(e, save) === 'open');
    let next: { label: string; open: Screen } | null = null;
    if (save.finishedAt || stopAt) next = null;
    else if (replyThread) next = { label: `Reply to ${threadInfo(def, replyThread).name}`, open: { app: 'messages', params: { thread: replyThread } } };
    else if (unreadT) next = { label: `New from ${threadInfo(def, unreadT).name}`, open: { app: 'messages', params: { thread: unreadT } } };
    else if (openLeads(def, save).length && leadPlace(def, openLeads(def, save).slice(-1)[0], setup.apps)) {
      const lead = openLeads(def, save).slice(-1)[0];
      next = { label: `Lead: ${lead.text}`, open: leadPlace(def, lead, setup.apps)! };
    } else if (fin && status(fin, save) === 'open')
      next = hostApp(def, fin, setup.apps) !== 'evidence'
        ? { label: `Every clue is in: open ${fin.title}`, open: { app: hostApp(def, fin, setup.apps), params: { evidence: fin.id } } }
        : { label: 'Every clue is in: open the case board', open: setup.apps.includes('board') ? { app: 'board', params: {} } : { app: 'evidence', params: { id: fin.id } } };
    else if (openEv) next = { label: `Examine: ${openEv.title}`, open: hostApp(def, openEv, setup.apps) !== 'evidence' ? { app: hostApp(def, openEv, setup.apps), params: { evidence: openEv.id } } : { app: 'evidence', params: { id: openEv.id } } };
    return { title: def.meta.title, chapter: chap ? chap.text : 'Case file', have, total: def.clues.length, next, closed: !!save.finishedAt, soon: stopAt ? `Chapter ${stopAt} is coming soon. Your progress is saved.` : undefined };
  })();

  /* ---------------- render ---------------- */
  const tdef = takeover && 'index' in takeover ? (save.feed[takeover.index] as Entry & { k: 'beat' }) : null;
  const synthetic = takeover && 'block' in takeover ? ({ k: 'beat', block: takeover.block, text: '', tags: { [takeover.block]: takeover.value } } as Entry & { k: 'beat' }) : null;
  const tentry = tdef ?? synthetic;
  const Takeover = tentry ? reg.storyBlock(tentry.block)?.Takeover : undefined;
  const ientry = interstitial !== null ? (save.feed[interstitial] as Entry & { k: 'beat' }) : null;
  const IView = ientry ? reg.storyBlock(ientry.block)?.View : undefined;

  const appView = (l: Layer) => {
    const app = reg.app(l.app);
    if (!app) return <div className="appscreen"><p className="muted pad">This app isn't installed.</p></div>;
    // A lock over the app (case.json phone.locks): its evidence shows until solved, then Done opens the app.
    const lock = setup.locks[l.app];
    if (lock && def.evidence.some((e) => e.id === lock) && (!save.solved[lock] || lockLayers.current.has(l.key))) {
      lockLayers.current.add(l.key);
      return (
        <EvidenceDetail
          session={session}
          id={lock}
          ctx={ctx}
          onBack={back}
          onDone={() => {
            lockLayers.current.delete(l.key);
            replace(l.app, l.params);
          }}
        />
      );
    }
    // Evidence opened in this app's context ({ evidence: id }), unless the app shows it itself.
    if (typeof l.params.evidence === 'string')
      return <PlacedEvidence key={l.key} session={session} id={l.params.evidence} ctx={ctx} onBack={back} backLabel={setup.names[l.app] ?? app.name} board={l.params.board === true} />;
    const View = app.View;
    const props: AppProps = { id: l.app, params: l.params, phone, ctx, session, save };
    return <View {...props} />;
  };

  // A light app (the Browser) gets a dark status bar, unless a lock or evidence covers it (they are dark).
  const covered = !!top && (typeof top.params.evidence === 'string' || (!!setup.locks[top.app] && !save.solved[setup.locks[top.app]]));
  const lightTop = !locked && !!top && LIGHT_APPS.has(top.app) && !covered && !tentry;
  const style = { '--scale': fit.scale } as CSSProperties;
  return (
    <div className={`stage ${fit.fill ? 'fill' : 'framed'}`} style={style} onPointerDown={() => audio.unlock()}>
      {!fit.fill && (
        <button className="stage-exit" onClick={onExit}>
          ‹ Case library
        </button>
      )}
      <div className="device">
        <div className="screen" ref={screenRef}>
          <TermsProvider def={def} save={save} onCollect={collectTerm}>
          <Wallpaper art={setup.wallpaper} />
          <HomeScreen
            setup={setup}
            behind={stack.length > 0 || locked}
            badge={badgeOf}
            onOpen={(id, rect) => {
              const sr = screenRef.current?.getBoundingClientRect();
              if (sr) iconRects.current[id] = new DOMRect((rect.left - sr.left) / fit.scale, (rect.top - sr.top) / fit.scale, rect.width / fit.scale, rect.height / fit.scale);
              push(id, {}, 'zoom');
            }}
            app={appNamed}
            widget={
              <CaseWidget
                {...widget}
                onOpen={() => {
                  if (widget.next) push(widget.next.open.app, widget.next.open.params, 'fade');
                  else if (setup.apps.includes('notes')) push('notes', {}, 'fade');
                }}
              />
            }
          />
          <div className="layers">
            {stack.map((l, i) => (
              <LayerView key={l.key} layer={l} depth={stack.length - 1 - i} top={i === stack.length - 1} onEdgeBack={back}>
                {appView(l)}
              </LayerView>
            ))}
            {leaving && (
              <LayerView key={`leave-${leaving.layer.key}`} layer={leaving.layer} leave={leaving.mode} top onLeft={() => setLeaving(null)}>
                {appView(leaving.layer)}
              </LayerView>
            )}
          </div>
          <StatusBar time={phone.clock()} carrier={setup.carrier} light={lightTop} hidden={(!!tentry && !reg.storyBlock(tentry.block)?.app) || interstitial !== null} onPull={() => setPanel(true)} />
          <Banners list={banners} ctx={ctx} def={def} onTap={(b) => { setBanners((l) => l.filter((x) => x.id !== b.id)); push(b.open.app, b.open.params); }} onGone={(id) => setBanners((l) => l.filter((x) => x.id !== id))} app={(id) => reg.app(id)} />
          {!locked && <HomeIndicator onHome={home} light={lightTop} />}
          {locked && (
            <LockScreen
              leaving={unlocking}
              wallpaper={setup.lockWallpaper}
              time={phone.clock()}
              date={dateAt(save.feed, save.delivered, setup.date)}
              items={lockItems(phone, def, save, setup.apps)}
              ctx={ctx}
              onUnlock={unlock}
              app={(id) => reg.app(id)}
            />
          )}
          {ientry && IView && (
            <Interstitial onDone={() => setInterstitial(null)}>
              <IView entry={ientry} value={ientry.tags[ientry.block] ?? ''} index={interstitial!} live done={() => {}} ctx={ctx} />
            </Interstitial>
          )}
          {showClosed && (
            <ClosedCard
              stars={rating(def, save)}
              prog={prog}
              title={def.meta.title}
              onStay={() => writeShell({ closed: true })}
              onExit={() => {
                writeShell({ closed: true });
                onExit();
              }}
            />
          )}
          {showStop && (
            <StopCard
              title={def.meta.title}
              chapter={stopAt}
              of={chapterInfo(def).total}
              prog={prog}
              onStay={() => writeShell({ stopSeen: stopAt })}
              onExit={() => {
                writeShell({ stopSeen: stopAt });
                onExit();
              }}
            />
          )}
          {tentry && Takeover && takeover && (
            <Takeover
              key={'index' in takeover ? `${takeover.index}-${takeover.replay}` : `s-${takeover.block}-${takeover.value}`}
              entry={tentry}
              index={'index' in takeover ? takeover.index : -1}
              replay={'index' in takeover ? takeover.replay : true}
              outcome={'index' in takeover ? save.takeovers[takeover.index] : undefined}
              ctx={ctx}
              close={(o: string) => {
                if ('index' in takeover) {
                  const prev = session.save.takeovers[takeover.index];
                  session.setTakeover(takeover.index, prev === 'answered' ? 'answered' : o);
                  // Hung up with a reply owed to the caller: their thread opens, as if you picked the phone back up.
                  const s2 = session.save;
                  const owed = !unheard(o) && s2.delivered >= s2.feed.length && s2.choices.length > 0;
                  const t = owed ? conversationAt(def, s2.feed, routes, s2.delivered) : undefined;
                  if (t && !lockedRef.current) {
                    replyNoted.current = s2.feed.length;
                    setTimeout(() => push('messages', { thread: t }), 120);
                  }
                }
                setTakeover(null);
              }}
            />
          )}
          {panel && (
            <ControlPanel
              speed={speed}
              setSpeed={setTextSpeed}
              onClose={() => setPanel(false)}
              onLibrary={() => {
                setPanel(false);
                onExit();
              }}
            />
          )}
          {recap.line && <RecapCard kicker={recap.kicker} line={recap.line} title={def.meta.title} onDone={recap.dismiss} />}
          {viewer && (
            <Viewer title={viewer.title} onClose={() => setViewer(null)} caption={viewer.text}>
              <Art src={viewer.art ? def.assets.art[viewer.art] ?? viewer.art : undefined} />
            </Viewer>
          )}
          </TermsProvider>
        </div>
        {!fit.fill && <i className="island" aria-hidden="true" />}
      </div>
    </div>
  );
}

/**
 * Evidence opened at its place ({ evidence: id }: a lead, a marker, an Examine card): it starts at its start. A view
 * the draft still has open (`open`, e.g. a search's record that an earlier door showed) is closed, so a lead that
 * says "search her log" lands on the search box, not on an old record.
 */
function PlacedEvidence(props: Parameters<typeof EvidenceDetail>[0]) {
  const { session, id } = props;
  useLayoutEffect(() => {
    const d = session.save.drafts[id];
    if (d && typeof d === 'object' && !Array.isArray(d) && 'open' in d && (d as { open?: unknown }).open !== undefined) {
      const { open: _open, ...rest } = d as Record<string, unknown>;
      session.setDraft(id, rest);
    }
  }, [session, id]);
  return <EvidenceDetail {...props} />;
}

/** Apps with a light background get a dark status bar and home indicator. */
const LIGHT_APPS = new Set<string>(['browser']);

/* ---------------- pieces ---------------- */

function useDeviceFit() {
  const calc = () => {
    if (typeof window === 'undefined') return { fill: true, scale: 1 };
    const w = innerWidth;
    const h = innerHeight;
    const fill = w <= 540 || h <= 600;
    const scale = fill ? 1 : Math.max(0.5, Math.min((h - 36) / 868, (w - 36) / 414, 1.3));
    return { fill, scale };
  };
  const [f, setF] = useState(calc);
  useEffect(() => {
    const on = () => setF(calc());
    addEventListener('resize', on);
    return () => removeEventListener('resize', on);
  }, []);
  return f;
}

function Wallpaper({ art }: { art?: string }) {
  return <div className="wallpaper">{art ? <Art src={art} className="wallart" /> : <span className="wallart default" />}</div>;
}

export function StatusBar({ time, carrier, light, hidden, onPull }: { time: string; carrier?: string; light?: boolean; hidden?: boolean; onPull?: () => void }) {
  const pull = usePullDown(onPull ?? (() => {}));
  if (hidden) return null;
  return (
    <div className={`statusbar ${light ? 'dark' : ''} ${onPull ? 'pullable' : ''}`} title={onPull ? `In-game time ${time}. Pull down for controls` : `In-game time ${time}`} {...(onPull ? pull : { 'aria-label': `In-game time ${time}` })}>
      {onPull && <i className="sb-pull" aria-hidden="true" />}
      <span className="sb-time">{time}</span>
      <span className="sb-right" aria-hidden="true">
        {carrier && <span className="sb-carrier">{carrier}</span>}
        <svg viewBox="0 0 18 12" className="sb-signal">
          {[0, 1, 2, 3].map((i) => (
            <rect key={i} x={i * 4.6} y={9 - i * 3} width="3.2" height={3 + i * 3} rx="1" />
          ))}
        </svg>
        <svg viewBox="0 0 16 12" className="sb-wifi">
          <path d="M8 11.2l2.3-2.6a3.3 3.3 0 0 0-4.6 0zM3.7 6.4l1.4 1.5a4.2 4.2 0 0 1 5.8 0l1.4-1.5a6.2 6.2 0 0 0-8.6 0zM.9 3.3l1.4 1.5a8.2 8.2 0 0 1 11.4 0l1.4-1.5a10.2 10.2 0 0 0-14.2 0z" />
        </svg>
        <span className="sb-battery">
          <i style={{ width: '72%' }} />
        </span>
      </span>
    </div>
  );
}

function AppIcon({ id, app, badge, onOpen, label = true }: { id: string; app: AppDef | undefined; badge: number; onOpen: (id: string, r: DOMRect) => void; label?: boolean }) {
  const Icon = app?.icon;
  return (
    <button className="appicon" onClick={(e) => onOpen(id, (e.currentTarget.querySelector('.apptile') as HTMLElement).getBoundingClientRect())} aria-label={`${app?.name ?? id}${badge ? `, ${badge} new` : ''}`}>
      <span className={`apptile apptile-${id}`} style={app?.tint ? { background: app.tint } : undefined}>
        {typeof Icon === 'string' ? <Art src={Icon} /> : Icon ? <Icon /> : null}
        {badge > 0 && <span className="appbadge">{badge > 99 ? '99+' : badge}</span>}
      </span>
      {label && <span className="iconlabel">{app?.name ?? id}</span>}
    </button>
  );
}

function CaseWidget({ title, chapter, have, total, next, closed, soon, onOpen }: { title: string; chapter: string; have: number; total: number; next: { label: string } | null; closed: boolean; soon?: string; onOpen: () => void }) {
  const r = 30;
  const c = 2 * Math.PI * r;
  return (
    <button className="casewidget" onClick={onOpen}>
      <span className="cw-ring" aria-label={`${have} of ${total} clues`}>
        <svg viewBox="0 0 72 72">
          <circle cx="36" cy="36" r={r} className="cw-track" />
          {have > 0 && <circle cx="36" cy="36" r={r} className="cw-fill" strokeDasharray={`${(c * have) / Math.max(1, total)} ${c}`} />}
        </svg>
        <span>
          <span className="cw-num">
            <strong>{have}</strong>/{total}
          </span>
          <small>clues</small>
        </span>
      </span>
      <span className="cw-text">
        <span className="cw-kicker">{closed ? 'Case closed' : chapter}</span>
        <strong className="cw-title">{title}</strong>
        <span className="cw-next">{closed ? 'Every clue found. Well done, Detective.' : soon ? soon : next ? next.label : 'Waiting for news…'}</span>
      </span>
    </button>
  );
}

function HomeScreen({ setup, behind, badge, onOpen, app, widget }: { setup: PhoneApi['setup']; behind: boolean; badge: (id: string) => number; onOpen: (id: string, r: DOMRect) => void; app: (id: string) => AppDef | undefined; widget?: ReactNode }) {
  return (
    <div className={`home ${behind ? 'behind' : ''}`} aria-hidden={behind}>
      {widget}
      <div className="homegrid">
        {setup.grid.map((id, i) => (
          <div key={id} className="gridcell" style={{ animationDelay: `${i * 22}ms` }}>
            <AppIcon id={id} app={app(id)} badge={badge(id)} onOpen={onOpen} />
          </div>
        ))}
      </div>
      <div className="pagedots" aria-hidden="true">
        <i className="on" />
      </div>
      {setup.dock.length > 0 && (
        <div className="dock">
          {setup.dock.map((id) => (
            <AppIcon key={id} id={id} app={app(id)} badge={badge(id)} onOpen={onOpen} label={false} />
          ))}
        </div>
      )}
    </div>
  );
}

function LayerView({ layer, depth = 0, top, leave, onLeft, onEdgeBack, children }: { layer: Layer; depth?: number; top?: boolean; leave?: 'zoom' | 'push' | 'fade'; onLeft?: () => void; onEdgeBack?: () => void; children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const drag = useRef<{ x: number; id: number } | null>(null);
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el || typeof el.animate !== 'function') {
      if (leave) onLeft?.();
      return;
    }
    const W = el.offsetWidth || 390;
    const H = el.offsetHeight || 844;
    const r = layer.from;
    const zoomed = r ? [`translate(${r.left}px, ${r.top}px) scale(${r.width / W}, ${r.height / H})`, 'translate(0, 0) scale(1, 1)'] : null;
    const radius = r ? [`${14 / (r.width / W)}px / ${14 / (r.height / H)}px`, '0px'] : null;
    let a: Animation | undefined;
    if (leave) {
      if (leave === 'zoom' && zoomed && radius)
        a = el.animate({ transform: [zoomed[1], zoomed[0]], borderRadius: [radius[1], radius[0]], opacity: [1, 1, 0] }, { duration: 330, easing: 'cubic-bezier(.4,0,.2,1)', fill: 'forwards' });
      else if (leave === 'push') a = el.animate({ transform: ['translateX(0)', 'translateX(100%)'] }, { duration: 300, easing: 'cubic-bezier(.3,.6,.3,1)', fill: 'forwards' });
      else a = el.animate({ transform: ['scale(1)', 'scale(.92)'], opacity: [1, 0] }, { duration: 240, easing: 'ease-in', fill: 'forwards' });
      a.onfinish = () => onLeft?.();
      return;
    }
    if (layer.enter === 'zoom' && zoomed && radius) el.animate({ transform: zoomed, borderRadius: radius, opacity: [0.4, 1, 1] }, { duration: 420, easing: 'cubic-bezier(.2,.85,.25,1)' });
    else if (layer.enter === 'push') el.animate({ transform: ['translateX(100%)', 'translateX(0)'], boxShadow: ['-20px 0 40px #0000', '-20px 0 40px #0008'] }, { duration: 360, easing: 'cubic-bezier(.2,.8,.25,1)' });
    else if (layer.enter === 'fade') el.animate({ transform: ['scale(1.06)', 'scale(1)'], opacity: [0, 1] }, { duration: 280, easing: 'cubic-bezier(.2,.8,.25,1)' });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [leave]);

  // Swipe from the left edge to go back.
  const down = (e: RPointerEvent) => {
    if (!top || leave) return;
    const r = ref.current!.getBoundingClientRect();
    if (e.clientX - r.left > 22) return;
    drag.current = { x: e.clientX, id: e.pointerId };
  };
  const move = (e: RPointerEvent) => {
    if (!drag.current || drag.current.id !== e.pointerId) return;
    const dx = Math.max(0, e.clientX - drag.current.x);
    ref.current!.style.transform = `translateX(${dx}px)`;
  };
  const up = (e: RPointerEvent) => {
    if (!drag.current) return;
    const dx = e.clientX - drag.current.x;
    drag.current = null;
    const el = ref.current!;
    if (dx > el.offsetWidth * 0.28) {
      el.style.transform = '';
      onEdgeBack?.();
    } else {
      el.animate?.({ transform: [`translateX(${Math.max(0, dx)}px)`, 'translateX(0)'] }, { duration: 200, easing: 'ease-out' });
      el.style.transform = '';
    }
  };
  return (
    <div ref={ref} className={`layer ${depth === 1 ? 'under' : depth > 1 ? 'deep' : ''} ${leave ? 'leaving' : ''}`} onPointerDownCapture={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up} aria-hidden={depth > 0 || !!leave}>
      {children}
    </div>
  );
}

function HomeIndicator({ onHome, light }: { onHome: () => void; light?: boolean }) {
  const start = useRef<number | null>(null);
  return (
    <button
      className={`homebar ${light ? 'dark' : ''}`}
      aria-label="Home screen"
      onPointerDown={(e) => (start.current = e.clientY)}
      onPointerUp={(e) => {
        const dy = start.current === null ? 0 : e.clientY - start.current;
        start.current = null;
        if (dy < 10) onHome();
      }}
      onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && onHome()}
    >
      <i />
    </button>
  );
}

function Banners({ list, onTap, onGone, ctx, def, app }: { list: Banner[]; onTap: (b: Banner) => void; onGone: (id: number) => void; ctx: BlockContext; def: CaseDef; app: (id: string) => AppDef | undefined }) {
  const b = list[list.length - 1];
  const gone = useRef(onGone);
  gone.current = onGone;
  useEffect(() => {
    if (!b) return;
    const t = setTimeout(() => gone.current(b.id), 4600);
    return () => clearTimeout(t);
  }, [b?.id]);
  const y0 = useRef<number | null>(null);
  if (!b) return null;
  const a = app(b.app);
  const Icon = a?.icon;
  return (
    <div className="bannerwrap" aria-live="polite">
      <button
        key={b.id}
        className="banner"
        onPointerDown={(e) => (y0.current = e.clientY)}
        onPointerUp={(e) => {
          const dy = y0.current === null ? 0 : e.clientY - y0.current;
          y0.current = null;
          if (dy < -18) onGone(b.id);
          else onTap(b);
        }}
        onKeyDown={(e) => e.key === 'Enter' && onTap(b)}
      >
        <span className="banner-pic">
          {b.art ? (
            <ThreadAvatar def={def} id={b.art} ctx={ctx} size={38} />
          ) : (
            <span className={`apptile mini apptile-${b.app}`} style={a?.tint ? { background: a.tint } : undefined}>
              {typeof Icon === 'string' ? <Art src={Icon} /> : Icon ? <Icon /> : null}
            </span>
          )}
          {b.art && (
            <span className={`apptile micro apptile-${b.app}`} style={a?.tint ? { background: a.tint } : undefined}>
              {typeof Icon === 'string' ? <Art src={Icon} /> : Icon ? <Icon /> : null}
            </span>
          )}
        </span>
        <span className="banner-text">
          <span className="banner-top">
            <strong>{b.title}</strong>
            <span className="banner-when">now</span>
          </span>
          {b.body && <span className="banner-body">{b.body}</span>}
        </span>
      </button>
      {list.length > 1 && <span className="banner-stack" aria-hidden="true" />}
    </div>
  );
}

interface LockItem {
  key: string;
  app: string;
  title: string;
  body: string;
  art?: string;
  count: number;
  open: Screen;
  when?: string;
}

function lockItems(phone: PhoneApi, def: CaseDef, save: CaseSave, apps: string[]): LockItem[] {
  const items: LockItem[] = [];
  for (const t of phone.threadList()) {
    const n = phone.unread(t);
    if (!n) continue;
    let last = -1;
    for (let i = save.delivered - 1; i >= 0; i--)
      if (threadOf(phone.routes[i]) === t && save.feed[i].k !== 'choice') {
        last = i;
        break;
      }
    const e = save.feed[last];
    if (!e) continue;
    const info = phone.thread(t);
    const who = info.members?.length ? speakerName(def, e) : undefined;
    items.push({ key: `t-${t}`, app: 'messages', title: info.name, body: `${who ? `${who}: ` : ''}${preview(def, e)}`, art: t, count: n, open: { app: 'messages', params: { thread: t } }, when: phone.timeOf(last) });
  }
  const missed = Object.entries(save.takeovers as Record<number, string>).filter(([, o]) => unheard(o));
  if (missed.length && apps.includes('phone')) {
    const [i] = missed[missed.length - 1];
    const e = save.feed[Number(i)];
    const caller = e?.k === 'beat' ? e.tags.call : '';
    const name = def.characters?.[caller]?.name ?? caller ?? 'Unknown';
    items.push({ key: 'missed', app: 'phone', title: 'Missed call', body: name, count: missed.length, open: { app: 'phone', params: {} }, when: phone.timeOf(Number(i)) });
  }
  return items;
}

function LockScreen({ wallpaper, time, date, items, ctx, onUnlock, leaving, app }: { wallpaper?: string; time: string; date: string; items: LockItem[]; ctx: BlockContext; onUnlock: (then?: Screen) => void; leaving: boolean; app: (id: string) => AppDef | undefined }) {
  const y0 = useRef<number | null>(null);
  const [dy, setDy] = useState(0);
  return (
    <div
      className={`lock ${leaving ? 'leaving' : ''}`}
      style={dy ? { transform: `translateY(${dy}px)`, transition: 'none' } : undefined}
      onPointerDown={(e) => (y0.current = e.clientY)}
      onPointerMove={(e) => y0.current !== null && setDy(Math.min(0, e.clientY - y0.current))}
      onPointerUp={() => {
        const d = dy;
        y0.current = null;
        setDy(0);
        if (d < -70) onUnlock();
      }}
    >
      <Wallpaper art={wallpaper} />
      <div className="lockshade" />
      <div className="lockhead">
        <svg viewBox="0 0 14 18" className="padlock" aria-hidden="true">
          <path d="M3.5 8V5.5a3.5 3.5 0 0 1 7 0V8" fill="none" stroke="currentColor" strokeWidth="1.8" />
          <rect x="1.5" y="8" width="11" height="9" rx="2" fill="currentColor" />
        </svg>
        {date && <p className="lockdate">{date}</p>}
        <p className="lockclock">{time}</p>
      </div>
      <div className="locknotes">
        {items.map((n, i) => {
          const a = app(n.app);
          const Icon = a?.icon;
          return (
            <button key={n.key} className="locknote" style={{ animationDelay: `${120 + i * 70}ms` }} onPointerDown={(e) => e.stopPropagation()} onPointerUp={(e) => e.stopPropagation()} onClick={() => onUnlock(n.open)}>
              <span className="banner-pic">
                {n.art ? (
                  <ThreadAvatar def={ctx.def} id={n.art} ctx={ctx} size={38} />
                ) : (
                  <span className={`apptile mini apptile-${n.app}`} style={a?.tint ? { background: a.tint } : undefined}>
                    {typeof Icon === 'string' ? <Art src={Icon} /> : Icon ? <Icon /> : null}
                  </span>
                )}
              </span>
              <span className="banner-text">
                <span className="banner-top">
                  <strong>{n.title}</strong>
                  <span className="banner-when">{n.when ?? 'now'}</span>
                </span>
                <span className="banner-body">{n.body}</span>
                {n.count > 1 && <span className="banner-more">{n.count - 1} more</span>}
              </span>
            </button>
          );
        })}
      </div>
      <div className="lockfoot">
        <span className="lockround" aria-hidden="true">
          <svg viewBox="0 0 24 24"><path d="M9 2h6l-1 6h3l-8 14 2-10H8z" fill="currentColor" /></svg>
        </span>
        <button className="lockswipe" onClick={() => onUnlock()} onPointerDown={(e) => e.stopPropagation()}>
          Swipe up to open
        </button>
        <span className="lockround" aria-hidden="true">
          <svg viewBox="0 0 24 24"><path d="M4 8h3l2-2.5h6L17 8h3v11H4z" fill="none" stroke="currentColor" strokeWidth="1.8" /><circle cx="12" cy="13" r="3.4" fill="none" stroke="currentColor" strokeWidth="1.8" /></svg>
        </span>
      </div>
      <i className="lockbar" aria-hidden="true" />
    </div>
  );
}

/** A chapter card: it stays until the player taps (nothing moves on by itself). */
function Interstitial({ children, onDone }: { children: ReactNode; onDone: () => void }) {
  return (
    <button className="interstitial" onClick={onDone} aria-label="Continue">
      <div className="interinner">{children}</div>
      <span className="intertap">Tap to continue</span>
    </button>
  );
}

/** The end of what this build releases: the case goes on when the next chapter ships (the save carries over). */
function StopCard({ title, chapter, of, prog, onStay, onExit }: { title: string; chapter: number; of: number; prog: ReturnType<typeof progress>; onStay: () => void; onExit: () => void }) {
  return (
    <div className="closedcard stopcard" role="dialog" aria-label={`Chapter ${chapter} coming soon`}>
      <div className="closedinner">
        <p className="kicker">{title}</p>
        <p className="stamp">End of chapter {chapter - 1}</p>
        <p className="soonline">
          Chapter {chapter} of {of} is coming soon. Your progress is saved on this phone, and the case picks up right here.
        </p>
        <p className="muted">
          {prog.clues} clues · {prog.hints} {prog.hints === 1 ? 'hint' : 'hints'} · {prog.mistakes} wrong {prog.mistakes === 1 ? 'guess' : 'guesses'}
        </p>
        <button className="primary" onClick={onExit}>
          Back to the case library
        </button>
        <button className="ghost" onClick={onStay}>
          Stay on the phone
        </button>
      </div>
    </div>
  );
}

function ClosedCard({ stars, prog, title, onStay, onExit }: { stars: number; prog: ReturnType<typeof progress>; title: string; onStay: () => void; onExit: () => void }) {
  return (
    <div className="closedcard" role="dialog" aria-label="Case closed">
      <div className="closedinner">
        <p className="kicker">{title}</p>
        <p className="stamp">Case closed</p>
        <p className="stars" aria-label={`${stars} of 3 stars`}>
          {'★'.repeat(stars)}
          <span className="dim">{'★'.repeat(3 - stars)}</span>
        </p>
        <p className="muted">
          {prog.clues} clues · {prog.hints} {prog.hints === 1 ? 'hint' : 'hints'} · {prog.mistakes} wrong {prog.mistakes === 1 ? 'guess' : 'guesses'}
        </p>
        <button className="primary" onClick={onExit}>
          Back to the case library
        </button>
        <button className="ghost" onClick={onStay}>
          Stay on the phone
        </button>
      </div>
    </div>
  );
}

