import { useEffect, useState } from 'react';
import type { CaseSession } from '../engine/session';
import type { BlockContext } from '../blocks/types';
import { visibleClues } from '../engine/runtime';
import { useSave } from './useSession';
import { coreSounds } from '../audio/audio';
import { Art } from '../blocks/ui/Art';

interface Props {
  session: CaseSession;
  id: string;
  ctx: BlockContext;
  onClose: (solvedNow: boolean) => void;
}

/** Examining one piece of evidence: its kind's view, hints, and the clue it gives. */
export function EvidenceSheet({ session, id, ctx, onClose }: Props) {
  const save = useSave(session);
  const def = session.def;
  const ev = session.evidence(id);
  const kind = def.registry.evidenceKind(ev.kind);
  const View = kind?.View;
  const solved = !!save.solved[id];
  const [wasSolved] = useState(solved);
  const [msg, setMsg] = useState<string | null>(null);
  const hintsShown = save.hints[id] ?? 0;
  const gives = ev.clues.map((g) => def.clues.find((c) => c.id === g)!).filter(Boolean);
  const held = visibleClues(def, save);

  useEffect(() => session.markSeen(id), [session, id]);
  useEffect(() => {
    const esc = (e: KeyboardEvent) => e.key === 'Escape' && onClose(solved && !wasSolved);
    addEventListener('keydown', esc);
    return () => removeEventListener('keydown', esc);
  }, [onClose, solved, wasSolved]);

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
    <div className="sheetwrap" role="dialog" aria-modal="true" aria-labelledby="evtitle">
      <div className="sheet">
        <header className="sheethead">
          <div>
            <p className="kicker">{ev.final ? 'Case board' : `Evidence${kind?.label && kind.label !== 'Examine' ? ` · ${kind.label}` : ''}`}</p>
            <h2 id="evtitle">{ev.title}</h2>
          </div>
          <button className="ghost" onClick={() => onClose(solved && !wasSolved)} aria-label="Close evidence">
            Close
          </button>
        </header>
        <p className="prompt">{ev.prompt}</p>
        {View ? (
          <View
            evidence={ev}
            solved={solved}
            answer={save.answers[id]}
            draft={save.drafts[id]}
            setDraft={(d: unknown) => session.setDraft(id, d)}
            submit={submit}
            clues={held}
            ctx={ctx}
          />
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
            {!ev.final && <p className="muted">Saved to your clue sheet.</p>}
            <button className="primary" onClick={() => onClose(!wasSolved)}>
              {ev.final ? 'See how it ends' : 'Back to the story'}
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
    </div>
  );
}
