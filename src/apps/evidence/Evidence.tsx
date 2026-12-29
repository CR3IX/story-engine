/**
 * Evidence: every piece handed over so far, and examining one (its kind's view, hints, the clue it gives).
 * Opened from the home screen, from an evidence card in a message, or from a notification.
 * The case board app shows the final evidence with the same EvidenceDetail.
 */
import { useEffect, useState } from 'react';
import type { AppProps, BadgeProps } from '../../phone/types';
import type { CaseSession } from '../../engine/session';
import type { BlockContext } from '../../blocks/types';
import type { CaseDef, EvidenceDef } from '../../engine/types';
import { AppScreen } from '../../phone/AppScreen';
import { finalEvidence, status, visibleClues } from '../../engine/runtime';
import { Art } from '../../blocks/ui/Art';
import { TermText } from '../../blocks/ui/Terms';
import { DoorStamp, Hints, useDoor, useLock, useSubmit, viewProps } from './shared';
import { VisualDetail } from './VisualDetail';
import { presentationApp } from '../../engine/visual';

export const evidenceBadge = (p: BadgeProps) => {
  const fin = finalEvidence(p.ctx.def);
  const board = p.phone.setup.apps.includes('board');
  return p.ctx.def.evidence.filter((e) => (!board || e.id !== fin?.id) && status(e, p.save) === 'open' && !p.save.seen[e.id]).length;
};

export function EvidenceApp(props: AppProps) {
  const { phone, ctx, save, session } = props;
  const id = typeof props.params.id === 'string' ? props.params.id : undefined;
  // The Evidence app is the board: a visual puzzle opened here is laid out on its own board.
  if (id) return <EvidenceDetail session={session} id={id} ctx={ctx} onBack={() => phone.back()} backLabel={phone.below?.app === 'evidence' ? 'Evidence' : phone.below ? (phone.setup.names[phone.below.app] ?? props.session.def.registry.app(phone.below.app)?.name ?? '') : ''} board />;
  const def = ctx.def;
  const fin = finalEvidence(def);
  const board = phone.setup.apps.includes('board');
  const shown = def.evidence.filter((e) => status(e, save) !== 'hidden' && (!board || e.id !== fin?.id));
  const solved = shown.filter((e) => save.solved[e.id]).length;
  return (
    <AppScreen className="evidenceapp" large="Evidence" title="Evidence">
      <p className="subline">
        {shown.length ? `${solved} of ${shown.length} examined · ${visibleClues(def, save).length} of ${def.clues.length} clues` : 'Nothing yet. Evidence turns up as the story goes.'}
      </p>
      <ul className="evgrid">
        {shown.map((e) => {
          const st = status(e, save);
          return (
            <li key={e.id}>
              <button className={`evtile ${st}`} onClick={() => (hostApp(def, e, phone.setup.apps) === 'evidence' || def.registry.evidenceKind(e.kind)?.layout === 'visual' ? phone.open('evidence', { id: e.id }) : ctx.openEvidence(e.id))} disabled={st === 'locked'}>
                <span className="evthumb">{e.thumb ? <Art src={def.assets.art[e.thumb]} /> : <span className="evglyph">?</span>}</span>
                <span className={`evstate ${st}`}>{st === 'solved' ? 'Clue found ✓' : st === 'locked' ? 'Locked' : save.seen[e.id] ? 'Examining' : 'New'}</span>
                <strong>{e.title}</strong>
              </button>
            </li>
          );
        })}
      </ul>
    </AppScreen>
  );
}

/**
 * The app a piece of evidence opens in: its own "app", else its kind's app, when that app is on this phone;
 * otherwise the Evidence app. (A case file opens in Notes, a search in the Archive, a lock over Photos...)
 */
export function hostApp(def: CaseDef, ev: EvidenceDef, apps: string[]): string {
  const want = ev.app ?? presentationApp(ev) ?? def.registry.evidenceKind(ev.kind)?.app;
  return want && apps.includes(want) ? want : 'evidence';
}

interface DetailProps {
  session: CaseSession;
  id: string;
  ctx: BlockContext;
  onBack: () => void;
  backLabel?: string;
  /** After a solve, Done goes here (default onBack); e.g. a lock over an app opens the app. */
  onDone?: () => void;
  /** Visual kinds: lay the puzzle out on its own board (the Evidence app does; elsewhere the phone presentation). */
  board?: boolean;
}

/** Examining one piece of evidence, full screen inside an app. */
export function EvidenceDetail(props: DetailProps) {
  const kind = props.session.def.registry.evidenceKind(props.session.evidence(props.id).kind);
  if (kind?.layout === 'visual') return <VisualDetail {...props} />;
  return kind?.layout === 'full' ? <FullDetail {...props} /> : <SheetDetail {...props} />;
}

/** The clues a solve gave, and where to go next (shared by both layouts). */
function SolvedCard({ session, id, ctx, onDone }: { session: CaseSession; id: string; ctx: BlockContext; onDone: () => void }) {
  const def = session.def;
  const ev = session.evidence(id);
  const gives = ev.clues.map((g) => def.clues.find((c) => c.id === g)!).filter(Boolean);
  // Any kind may say where the player goes next with config "opens": { app, params, label }.
  const opens = (ev.config as { opens?: { app: string; params?: Record<string, unknown>; label?: string } } | undefined)?.opens;
  return (
    <div className="success" role="status">
      <h3>{ev.final ? 'You cracked it' : gives.length > 1 ? 'Clues found' : gives.length ? 'Clue found' : 'Done'}</h3>
      {gives.map((c) => (
        <article key={c.id} className="cluecard live">
          {c.art && <Art src={ctx.art(c.art)} className="clueart" />}
          <strong>{c.title}</strong>
          <span className="cluetext">
            <TermText text={c.text} />
          </span>
        </article>
      ))}
      {!ev.final && gives.length > 0 && <p className="muted">Saved to Notes.</p>}
      {opens && ctx.openApp && (
        <button className="primary" onClick={() => ctx.openApp!(opens.app, opens.params ?? {})}>
          {opens.label ?? 'Open'}
        </button>
      )}
      <button className={opens ? 'ghost' : 'primary'} onClick={onDone}>
        {ev.final ? 'See how it ends' : 'Done'}
      </button>
    </div>
  );
}

/** Full layout: the kind's view fills the app screen (a lock screen, an archive, a transcript, a case file). */
function FullDetail({ session, id, ctx, onBack, backLabel = '', onDone }: DetailProps) {
  const ev = session.evidence(id);
  const solved = !!session.save.solved[id];
  const kind = session.def.registry.evidenceKind(ev.kind)!;
  const View = kind.View;
  const { msg, setMsg, submit } = useSubmit(session, id);
  const [hints, setHints] = useState(false);
  const [result, setResult] = useState(true);
  const lockedFor = useLock(session, id);
  // Evidence that writes a door goes through it after a solve, instead of a clue sheet.
  const door = useDoor(session, id, ctx, onBack, onDone, !!ev.door);
  useEffect(() => session.markSeen(id), [session, id]);
  useEffect(() => {
    if (!msg) return;
    const t = setTimeout(() => setMsg(null), 2600);
    return () => clearTimeout(t);
  }, [msg, setMsg]);
  return (
    <div className={`appscreen evfull kind-${ev.kind} ${solved ? 'solved' : ''}`}>
      <div className="evfull-body">
        <View {...viewProps(session, id, ctx, submit, onBack, lockedFor)} />
      </div>
      {!solved && (
        <button className="evhintbtn" onClick={() => setHints(true)} aria-label={`Hints${backLabel ? '' : ''}`}>
          ?
        </button>
      )}
      {msg && !solved && (
        <p className="evtoast" role="status" key={msg + (session.save.mistakes[id] ?? 0)}>
          {msg}
        </p>
      )}
      {hints && (
        <div className="v3sheet" role="dialog" aria-label="Hints">
          <button className="v3sheet-scrim" aria-label="Close" onClick={() => setHints(false)} />
          <div className="v3sheet-card">
            <span className="v3sheet-grab" aria-hidden="true" />
            <header className="v3sheet-head">
              <strong>{ev.title}</strong>
              <button className="v3sheet-done" onClick={() => setHints(false)}>
                Done
              </button>
            </header>
            <div className="v3sheet-body">
              <p className="muted">{ev.prompt}</p>
              <Hints session={session} id={id} />
            </div>
          </div>
        </div>
      )}
      {door.fresh && <DoorStamp session={session} id={id} onGo={door.go} />}
      {solved && result && !ev.door && (
        <div className="v3sheet solvedsheet" role="dialog" aria-label="Solved">
          <button className="v3sheet-scrim" aria-label="Close" onClick={() => setResult(false)} />
          <div className="v3sheet-card">
            <span className="v3sheet-grab" aria-hidden="true" />
            <div className="v3sheet-body">
              <SolvedCard session={session} id={id} ctx={ctx} onDone={() => (onDone ?? onBack)()} />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

/** Sheet layout: title, prompt, the view, hints and the result in one scrolling sheet. */
function SheetDetail({ session, id, ctx, onBack, backLabel = '', onDone }: DetailProps) {
  const save = session.save;
  const def = session.def;
  const ev = session.evidence(id);
  const kind = def.registry.evidenceKind(ev.kind);
  const View = kind?.View;
  const solved = !!save.solved[id];
  const { msg, submit } = useSubmit(session, id);
  const lockedFor = useLock(session, id);
  const door = useDoor(session, id, ctx, onBack, onDone, !!ev.door);

  useEffect(() => session.markSeen(id), [session, id]);

  return (
    <AppScreen className="evdetail" back={backLabel} onBack={onBack} title={solved ? (ev.final ? 'Solved' : 'Clue found') : ''}>
      <div className="sheet">
        <header className="sheethead">
          <div>
            <p className="kicker">{ev.final ? 'Case board' : `Evidence${kind?.label && kind.label !== 'Examine' ? ` · ${kind.label}` : ''}`}</p>
            <h2 id="evtitle">{ev.title}</h2>
          </div>
        </header>
        <p className="prompt">{ev.prompt}</p>
        {View ? <View {...viewProps(session, id, ctx, submit, onBack, lockedFor)} /> : <p className="feedback">This evidence needs the "{ev.kind}" kind, which isn't installed.</p>}
        {msg && !solved && (
          <p className="feedback" role="status">
            {msg}
          </p>
        )}
        {solved ? <SolvedCard session={session} id={id} ctx={ctx} onDone={() => (onDone ?? onBack)()} /> : <Hints session={session} id={id} />}
      </div>
      {door.fresh && <DoorStamp session={session} id={id} onGo={door.go} />}
    </AppScreen>
  );
}

/** Case board: the final evidence, once its requirements hold. */
export const boardBadge = (p: BadgeProps) => {
  const fin = finalEvidence(p.ctx.def);
  return fin && status(fin, p.save) === 'open' && !p.save.seen[fin.id] ? 1 : 0;
};

export function BoardApp({ phone, ctx, save, session }: AppProps) {
  const def = ctx.def;
  const fin = finalEvidence(def);
  if (!fin)
    return (
      <AppScreen className="boardapp" large="Case board" title="Case board">
        <p className="muted pad">The case board comes with the last chapter.</p>
      </AppScreen>
    );
  const st = status(fin, save);
  if (st === 'open' || st === 'solved') return <EvidenceDetail session={session} id={fin.id} ctx={ctx} onBack={() => phone.back()} backLabel={phone.below ? '' : undefined} board />;
  const have = visibleClues(def, save).length;
  return (
    <AppScreen className="boardapp" large={fin.title} title="Case board">
      <div className="boardlocked">
        <div className="corkpreview" aria-hidden="true">
          {Array.from({ length: def.clues.length }, (_, i) => (
            <span key={i} className={i < have ? 'on' : ''} style={{ ['--tilt' as string]: `${((i * 37) % 9) - 4}deg` }} />
          ))}
        </div>
        <p className="big">
          {have} of {def.clues.length} clues
        </p>
        <p className="muted">The case board opens when every clue is in. Examine evidence and follow the story to find the rest.</p>
        <button className="pillbtn" onClick={() => phone.open('notes')}>
          See your clues
        </button>
      </div>
    </AppScreen>
  );
}
