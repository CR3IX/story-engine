/**
 * Evidence: every piece handed over so far, and examining one (its kind's view, hints, the clue it gives).
 * Opened from the home screen, from an evidence card in a message, or from a notification.
 * The case board app shows the final evidence with the same EvidenceDetail.
 */
import { useEffect, useState } from 'react';
import type { AppProps, BadgeProps } from '../../phone/types';
import type { CaseSession } from '../../engine/session';
import type { BlockContext } from '../../blocks/types';
import { AppScreen } from '../../phone/AppScreen';
import { finalEvidence, status, visibleClues } from '../../engine/runtime';
import { coreSounds } from '../../audio/audio';
import { Art } from '../../blocks/ui/Art';

export const evidenceBadge = (p: BadgeProps) => {
  const fin = finalEvidence(p.ctx.def);
  const board = p.phone.setup.apps.includes('board');
  return p.ctx.def.evidence.filter((e) => (!board || e.id !== fin.id) && status(e, p.save) === 'open' && !p.save.seen[e.id]).length;
};

export function EvidenceApp(props: AppProps) {
  const { phone, ctx, save, session } = props;
  const id = typeof props.params.id === 'string' ? props.params.id : undefined;
  if (id) return <EvidenceDetail session={session} id={id} ctx={ctx} onBack={() => phone.back()} backLabel={phone.below?.app === 'evidence' ? 'Evidence' : ''} />;
  const def = ctx.def;
  const fin = finalEvidence(def);
  const board = phone.setup.apps.includes('board');
  const shown = def.evidence.filter((e) => status(e, save) !== 'hidden' && (!board || e.id !== fin.id));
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
              <button className={`evtile ${st}`} onClick={() => phone.open('evidence', { id: e.id })} disabled={st === 'locked'}>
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

interface DetailProps {
  session: CaseSession;
  id: string;
  ctx: BlockContext;
  onBack: () => void;
  backLabel?: string;
}

/** Examining one piece of evidence, full screen inside an app. */
export function EvidenceDetail({ session, id, ctx, onBack, backLabel = '' }: DetailProps) {
  const save = session.save;
  const def = session.def;
  const ev = session.evidence(id);
  const kind = def.registry.evidenceKind(ev.kind);
  const View = kind?.View;
  const solved = !!save.solved[id];
  const [msg, setMsg] = useState<string | null>(null);
  const hintsShown = save.hints[id] ?? 0;
  const gives = ev.clues.map((g) => def.clues.find((c) => c.id === g)!).filter(Boolean);
  const held = visibleClues(def, save);

  useEffect(() => session.markSeen(id), [session, id]);

  const submit = (answer: unknown, wrong?: string) => {
    const r = session.submit(id, answer);
    if (r.correct) {
      setMsg(null);
      if (ev.final) coreSounds.closed();
      else coreSounds.right();
      setTimeout(() => !ev.final && coreSounds.clue(), 350);
    } else {
      coreSounds.wrong();
      setMsg(wrong ?? ev.wrongFeedback ?? 'Not quite. Look again.');
    }
    return r.correct;
  };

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
        {View ? (
          <View evidence={ev} solved={solved} answer={save.answers[id]} draft={save.drafts[id]} setDraft={(d: unknown) => session.setDraft(id, d)} submit={submit} clues={held} ctx={ctx} />
        ) : (
          <p className="feedback">This evidence needs the "{ev.kind}" kind, which isn't installed.</p>
        )}
        {msg && !solved && (
          <p className="feedback" role="status">
            {msg}
          </p>
        )}
        {solved ? (
          <div className="success" role="status">
            <h3>{ev.final ? 'You cracked it' : gives.length > 1 ? 'Clues found' : 'Clue found'}</h3>
            {gives.map((c) => (
              <article key={c.id} className="cluecard live">
                {c.art && <Art src={ctx.art(c.art)} className="clueart" />}
                <strong>{c.title}</strong>
                <span className="cluetext">{c.text}</span>
              </article>
            ))}
            {!ev.final && <p className="muted">Saved to Notes.</p>}
            <button className="primary" onClick={onBack}>
              {ev.final ? 'See how it ends' : 'Done'}
            </button>
          </div>
        ) : (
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
        )}
      </div>
    </AppScreen>
  );
}

/** Case board: the final evidence, once its requirements hold. */
export const boardBadge = (p: BadgeProps) => {
  const fin = finalEvidence(p.ctx.def);
  return status(fin, p.save) === 'open' && !p.save.seen[fin.id] ? 1 : 0;
};

export function BoardApp({ phone, ctx, save, session }: AppProps) {
  const def = ctx.def;
  const fin = finalEvidence(def);
  const st = status(fin, save);
  if (st === 'open' || st === 'solved') return <EvidenceDetail session={session} id={fin.id} ctx={ctx} onBack={() => phone.back()} backLabel={phone.below ? '' : undefined} />;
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
