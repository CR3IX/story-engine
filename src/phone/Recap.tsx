/**
 * The recap card (docs/blocks-v6.md, block 3): back after a break, one short card says where the case stands
 * before anything moves. One line, tap to continue. Rules and the line itself: src/engine/recap.ts.
 *
 * The phone keeps the time it was last on screen in save.shell.recap ({ at }), every half minute and when the page
 * hides; on open (a new session) and when the page shows again, the time away decides whether the card shows.
 * While it shows, nothing is delivered (the phone counts it as a full-screen moment).
 */
import { useCallback, useEffect, useRef, useState } from 'react';
import type { CaseSession } from '../engine/session';
import { recapLine, recapOf, shouldRecap } from '../engine/recap';

interface RecapShell {
  /** When the phone was last on screen (ms since epoch). */
  at?: number;
}

const shellOf = (session: CaseSession) => (session.save.shell?.recap ?? {}) as RecapShell;

export function useRecap(session: CaseSession, visible: boolean) {
  const [line, setLine] = useState<string | null>(null);
  const stamp = useCallback(() => session.setShell('recap', { at: Date.now() } satisfies RecapShell, true), [session]);
  const decide = useCallback(
    (fresh: boolean) => {
      const s = session.save;
      const last = shellOf(session).at ?? s.updatedAt;
      const away = Date.now() - last;
      if (shouldRecap(session.def, s, { away, fresh })) setLine(recapLine(session.def, s) ?? null);
    },
    [session],
  );
  // A new session: the case was just opened.
  const opened = useRef(false);
  useEffect(() => {
    if (opened.current) return;
    opened.current = true;
    decide(true);
    stamp();
  }, [decide, stamp]);
  // The page hid and showed again: maybe a long break.
  const was = useRef(visible);
  useEffect(() => {
    if (was.current === visible) return;
    was.current = visible;
    if (visible) decide(false);
    stamp();
  }, [visible, decide, stamp]);
  // While on screen, the last-seen time keeps up (a closed tab leaves the right time behind).
  useEffect(() => {
    if (!visible) return;
    const t = setInterval(stamp, 30000);
    return () => clearInterval(t);
  }, [visible, stamp]);
  const dismiss = useCallback(() => {
    setLine(null);
    stamp();
  }, [stamp]);
  return { line, kicker: recapOf(session.def).kicker, dismiss };
}

/** The card: the case's title, the kicker and one line. Tap anywhere to continue. */
export function RecapCard({ kicker, line, title, onDone }: { kicker: string; line: string; title: string; onDone: () => void }) {
  return (
    <button className="recapcard" onClick={onDone} aria-label={`${kicker}: ${line}. Tap to continue`} autoFocus>
      <span className="recapcard-inner">
        <span className="recapcard-kicker">{kicker}</span>
        <span className="recapcard-title">{title}</span>
        <span className="recapcard-rule" aria-hidden="true" />
        <span className="recapcard-line">{line}</span>
      </span>
      <span className="recapcard-tap">Tap to continue</span>
    </button>
  );
}
