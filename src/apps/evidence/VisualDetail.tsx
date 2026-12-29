/**
 * A visual evidence item (layout "visual"), in one of its two presentations (docs/visual-evidence-v4.md):
 *
 * - In the phone: where the puzzle lives (a photo in Photos, a chat attachment, a lock over an app, an album or a
 *   page). Dark and full screen like a photo or a lock screen, with the detective's own note, the question, an
 *   input that says what it wants, hints behind "?", and a Board button.
 * - On the board: the exact same puzzle laid out on its own evidence board, Thinky-style: the title, the
 *   question with what the answer looks like, the picture, rule cards and tiered hints (nudge, focus, near-answer).
 *
 * The kind's view draws the picture and the input (it gets `mode`); this screen draws the rest. A solve shows a
 * short stamp, then the door opens (useDoor). Knows no case.
 */
import { useEffect, useState } from 'react';
import type { CaseSession } from '../../engine/session';
import type { BlockContext } from '../../blocks/types';
import { AppHeader } from '../../phone/AppScreen';
import { placeKind, placeOf } from '../../engine/visual';
import { resolvePhone } from '../../phone/config';
import { rulesOf } from '../../blocks/evidence/visual/logic';
import { Wants } from '../../blocks/evidence/visual/ui';
import { DoorStamp, TieredHints, useDoor, useLock, useSubmit, viewProps } from './shared';

interface Props {
  session: CaseSession;
  id: string;
  ctx: BlockContext;
  onBack: () => void;
  backLabel?: string;
  onDone?: () => void;
  /** Lay it out on the board (the Evidence app); otherwise the phone presentation. */
  board?: boolean;
}

const BoardGlyph = () => (
  <svg viewBox="0 0 22 22" aria-hidden="true">
    <rect x="2.5" y="3.5" width="17" height="15" rx="3" fill="none" stroke="currentColor" strokeWidth="1.8" />
    <rect x="5.5" y="6.5" width="5" height="4" rx="1" fill="currentColor" />
    <rect x="12" y="6.5" width="4.5" height="9" rx="1" fill="currentColor" opacity=".55" />
    <rect x="5.5" y="12" width="5" height="3.5" rx="1" fill="currentColor" opacity=".55" />
  </svg>
);
const PenGlyph = () => (
  <svg viewBox="0 0 20 20" aria-hidden="true">
    <path d="M4 16l1-4 8.5-8.5a2.1 2.1 0 0 1 3 3L8 15z" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round" />
    <path d="M12 5l3 3" stroke="currentColor" strokeWidth="1.7" />
  </svg>
);

export function VisualDetail({ session, id, ctx, onBack, backLabel = '', onDone, board }: Props) {
  const def = session.def;
  const save = session.save;
  const ev = session.evidence(id);
  const kind = def.registry.evidenceKind(ev.kind)!;
  const View = kind.View;
  const solved = !!save.solved[id];
  const mode: 'phone' | 'board' = board ? 'board' : 'phone';
  const { msg, setMsg, submit } = useSubmit(session, id);
  const lockedFor = useLock(session, id);
  const door = useDoor(session, id, ctx, onBack, onDone);
  const [hints, setHints] = useState(false);
  const cfg = (ev.config ?? {}) as { wants?: string; question?: string; rules?: string[] };
  const wants = cfg.wants ?? kind.logic.wants?.(ev.config);
  const question = cfg.question ?? ev.prompt;
  const note = ev.presentation?.note;
  const isLock = !!kind.lock;
  useEffect(() => session.markSeen(id), [session, id]);
  useEffect(() => {
    if (!msg) return;
    const t = setTimeout(() => setMsg(null), 2600);
    return () => clearTimeout(t);
  }, [msg, setMsg]);

  const view = <View {...viewProps(session, id, ctx, submit, onBack, lockedFor)} mode={mode} wants={wants} />;
  const toast = msg && !solved && msg.trim() ? (
    <p className="evtoast vtoast" role="status" key={msg + (save.mistakes[id] ?? 0)}>
      {msg}
    </p>
  ) : null;
  const facts = solved ? ev.clues.map((c) => def.clues.find((x) => x.id === c)).filter(Boolean).map((c) => c!.fact ?? c!.title) : [];
  const stamp = door.fresh && <DoorStamp session={session} id={id} onGo={door.go} />;

  if (mode === 'board') {
    const home = placeKind(ev.presentation) ? placeOf(def, ev, resolvePhone(def).apps) : null;
    const homeName = home && home.app !== 'evidence' ? (def.phone?.names?.[home.app] ?? def.registry.app(home.app)?.name) : undefined;
    return (
      <div className={`appscreen vdetail board kind-${ev.kind} ${solved ? 'solved' : ''}`}>
        <AppHeader back={backLabel} onBack={onBack} title="Evidence board" />
        <div className="vboard">
          <p className="vkicker">
            <BoardGlyph /> {kind.label ?? 'Evidence'}
          </p>
          <h1 className="vboard-title">{ev.title}</h1>
          <div className="vqcard">
            <p className="vq">{question}</p>
            <div className="vq-foot">
              <Wants text={solved ? 'Solved' : wants} done={solved} />
            </div>
            {facts.map((f, i) => (
              <p key={i} className="vfact">
                {f}
              </p>
            ))}
          </div>
          {note && (
            <p className="vnote">
              <PenGlyph />
              <span>{note}</span>
            </p>
          )}
          <div className="vboard-stage">{view}</div>
          <ul className="vrules" aria-label="Rules">
            {rulesOf(cfg, kind.rules).map((r, i) => (
              <li key={i}>
                <span className="vrule-n">{i + 1}</span>
                {r}
              </li>
            ))}
          </ul>
          {!solved && ev.hints.length > 0 && <TieredHints session={session} id={id} />}
          {home && homeName && homeName !== backLabel && ctx.openApp && (
            <button className="vhome" onClick={() => ctx.openApp!(home.app, home.params)}>
              Where it was found: <strong>{homeName}</strong> ›
            </button>
          )}
        </div>
        {toast}
        {stamp}
      </div>
    );
  }

  return (
    <div className={`appscreen vdetail phone kind-${ev.kind} ${solved ? 'solved' : ''} ${isLock ? 'islock' : ''}`}>
      <header className="vbar">
        <button className="vbar-back" onClick={onBack} aria-label={`Back${backLabel ? ` to ${backLabel}` : ''}`}>
          <svg viewBox="0 0 12 20" aria-hidden="true"><path d="M10 2L2 10l8 8" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" /></svg>
          {backLabel && <span>{backLabel}</span>}
        </button>
        <span className="vbar-title" aria-hidden="true" />
        <span className="vbar-right">
          {ctx.openApp && (
            <button className="vbar-pill" onClick={() => ctx.openApp!('evidence', { id, board: true })} aria-label="Open on the evidence board">
              <BoardGlyph />
              Board
            </button>
          )}
          {!solved && ev.hints.length > 0 && (
            <button className="vbar-round" onClick={() => setHints(true)} aria-label="Hints">
              ?
            </button>
          )}
        </span>
      </header>
      {(note || (!isLock && (question || wants || cfg.rules?.length))) && (
        <div className="vnotes">
          {note && (
            <p className="vnote phone">
              <PenGlyph />
              <span>{note}</span>
            </p>
          )}
          {!isLock && question && <p className="vq phone">{question}</p>}
          {/* What the answer looks like, and the case's own rules for it (a 24-hour clock...), as on the board. */}
          {!isLock && !solved && wants && (
            <p className="vwants-row">
              <Wants text={wants} />
            </p>
          )}
          {!isLock && !solved && !!cfg.rules?.length && (
            <ul className="vrules phone" aria-label="Rules">
              {cfg.rules.map((r, i) => (
                <li key={i}>{r}</li>
              ))}
            </ul>
          )}
        </div>
      )}
      <div className="vbody">{view}</div>
      {toast}
      {hints && (
        <div className="v3sheet" role="dialog" aria-label="Hints">
          <button className="v3sheet-scrim" aria-label="Close" onClick={() => setHints(false)} />
          <div className="v3sheet-card">
            <span className="v3sheet-grab" aria-hidden="true" />
            <header className="v3sheet-head">
              <strong>Hints</strong>
              <button className="v3sheet-done" onClick={() => setHints(false)}>
                Done
              </button>
            </header>
            <div className="v3sheet-body">
              <p className="muted">{question}</p>
              <TieredHints session={session} id={id} />
            </div>
          </div>
        </div>
      )}
      {stamp}
    </div>
  );
}
