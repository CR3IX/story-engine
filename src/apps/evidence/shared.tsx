/**
 * Pieces every evidence screen shares: the submit hook (sounds, the wrong-answer line), the lockout tick, the
 * props a kind's view gets, and the hints (tiered: a nudge, a focus, a near-answer; never the answer).
 */
import { useEffect, useRef, useState } from 'react';
import type { CaseSession } from '../../engine/session';
import type { BlockContext } from '../../blocks/types';
import { triesLeft } from '../../engine/guard';
import { visibleClues } from '../../engine/runtime';
import { coreSounds } from '../../audio/audio';
import { doorOf, leadById } from '../../engine/visual';

/** While locked out, re-render each second so the view's countdown and the session agree. */
export function useLock(session: CaseSession, id: string) {
  const [, tick] = useState(0);
  const ms = session.lockedFor(id);
  useEffect(() => {
    if (ms <= 0) return;
    const t = setTimeout(() => tick((x) => x + 1), Math.min(ms + 30, 1000));
    return () => clearTimeout(t);
  });
  return ms;
}

/** Props every kind's view gets from the detail screens. */
export function viewProps(session: CaseSession, id: string, ctx: BlockContext, submit: (a: unknown, w?: string) => boolean, onBack: () => void, lockedFor: number) {
  const save = session.save;
  const ev = session.evidence(id);
  return {
    evidence: ev,
    solved: !!save.solved[id],
    answer: save.answers[id],
    draft: save.drafts[id],
    setDraft: (d: unknown) => session.setDraft(id, d),
    submit,
    clues: visibleClues(session.def, save),
    ctx,
    check: (a: unknown) => session.check(id, a),
    miss: () => session.miss(id),
    lockedFor,
    attempts: save.mistakes[id] ?? 0,
    triesLeft: Number.isFinite(triesLeft(save.guard?.[id], session.lockout(id))) ? triesLeft(save.guard?.[id], session.lockout(id)) : undefined,
    onBack,
  };
}

export function useSubmit(session: CaseSession, id: string) {
  const ev = session.evidence(id);
  const [msg, setMsg] = useState<string | null>(null);
  const submit = (answer: unknown, wrong?: string) => {
    const r = session.submit(id, answer);
    if (r.correct) {
      setMsg(null);
      if (ev.final) coreSounds.closed();
      else coreSounds.right();
      setTimeout(() => !ev.final && coreSounds.clue(), 350);
    } else {
      coreSounds.wrong();
      const m = (wrong ?? ev.wrongFeedback ?? 'Not quite. Look again.').trim();
      setMsg(r.lockedFor ? null : m || null);
    }
    return r.correct;
  };
  return { msg, setMsg, submit };
}

/** The tier a hint is: the first a nudge, the last a near-answer, the ones between a focus. */
export function tierLabel(i: number, n: number): string {
  if (i === 0) return 'Nudge';
  if (i === n - 1) return 'Near answer';
  return 'Focus';
}

export function Hints({ session, id }: { session: CaseSession; id: string }) {
  const ev = session.evidence(id);
  const hintsShown = session.save.hints[id] ?? 0;
  return (
    <section className="hints">
      {ev.hints.slice(0, hintsShown).map((h, i) => (
        <p key={i} className="hint">
          <span className="muted">Hint {i + 1}.</span> {h}
        </p>
      ))}
      {hintsShown < ev.hints.length && (
        <button className="ghost" onClick={() => session.hint(id)}>
          {hintsShown ? 'Another hint' : 'Need a hint?'} ({hintsShown + 1} of {ev.hints.length})
        </button>
      )}
    </section>
  );
}


/**
 * Every solve opens the next door (docs/visual-evidence-v4.md rule 4): a short stamp, then within about a second
 * the shell takes the player through the evidence's door (an unlocked place, the conversation of the voice note
 * that follows, back so a call can ring). Only for a solve made on this screen, not when it is opened solved.
 * `onDone` (a lock over an app gives way to the app) wins when the evidence writes no door of its own.
 */
export function useDoor(session: CaseSession, id: string, ctx: BlockContext, onBack: () => void, onDone?: () => void, enabled = true) {
  const solvedAtMount = useRef(!!session.save.solved[id]);
  const went = useRef(false);
  const solved = !!session.save.solved[id];
  const fresh = enabled && solved && !solvedAtMount.current;
  const ev = session.evidence(id);
  const go = () => {
    if (went.current) return;
    went.current = true;
    if (onDone && !ev.door) onDone();
    else if (ctx.openDoor) ctx.openDoor(id);
    else (onDone ?? onBack)();
  };
  const goRef = useRef(go);
  goRef.current = go;
  useEffect(() => {
    if (!fresh) return;
    const t = setTimeout(() => goRef.current(), doorOf(session.def, ev).delay);
    return () => clearTimeout(t);
  }, [fresh]); // eslint-disable-line react-hooks/exhaustive-deps
  return { fresh, go };
}

/** The moment between a solve and its door: a check, one line per fact learned, a new lead. Tap to go at once. */
export function DoorStamp({ session, id, onGo }: { session: CaseSession; id: string; onGo(): void }) {
  const def = session.def;
  const ev = session.evidence(id);
  const kind = def.registry.evidenceKind(ev.kind);
  const facts = ev.clues.map((c) => def.clues.find((x) => x.id === c)).filter(Boolean).map((c) => c!.fact ?? c!.title);
  const leads = doorOf(def, ev).leads.map((l) => leadById(def, l)?.text).filter(Boolean);
  return (
    <button className="vstamp" onClick={onGo} aria-label="Continue">
      <span className="vstamp-card" role="status">
        <svg viewBox="0 0 52 52" className="vstamp-check" aria-hidden="true">
          <circle cx="26" cy="26" r="24" fill="none" stroke="currentColor" strokeWidth="3" />
          <path d="M15 27l7.5 7.5L37.5 19" fill="none" stroke="currentColor" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
        <strong>{kind?.lock ? 'Unlocked' : ev.final ? 'You cracked it' : 'Got it'}</strong>
        {facts.map((f, i) => (
          <span key={i} className="vstamp-fact">
            {f}
          </span>
        ))}
        {leads.map((l, i) => (
          <span key={`l${i}`} className="vstamp-lead">
            New lead: {l}
          </span>
        ))}
      </span>
    </button>
  );
}

/** Hints as tiers, inline (the board) or in a sheet: a nudge, then a focus, then a near-answer. */
export function TieredHints({ session, id }: { session: CaseSession; id: string }) {
  const ev = session.evidence(id);
  const shown = session.save.hints[id] ?? 0;
  const n = ev.hints.length;
  return (
    <section className="vhints" aria-label="Hints">
      <ol className="vhint-tiers">
        {ev.hints.map((h, i) => (
          <li key={i} className={i < shown ? 'open' : i === shown ? 'next' : ''}>
            <span className="vtier">{tierLabel(i, n)}</span>
            {i < shown ? <p>{h}</p> : i === shown ? (
              <button className="vhint-reveal" onClick={() => session.hint(id)}>
                Show the {tierLabel(i, n).toLowerCase()}
              </button>
            ) : (
              <p className="vhint-later">After the {tierLabel(i - 1, n).toLowerCase()}</p>
            )}
          </li>
        ))}
      </ol>
    </section>
  );
}
