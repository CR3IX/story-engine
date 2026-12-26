import { useEffect, useState } from 'react';
import type { CaseSession } from '../engine/session';
import { views } from '../puzzles/views';
import { useSave } from './useSession';
import { sfx } from './sound';

interface Props {
  session: CaseSession;
  id: string;
  onClose: (solvedNow: boolean) => void;
}

export function PuzzleSheet({ session, id, onClose }: Props) {
  const save = useSave(session);
  const puzzle = session.puzzle(id);
  const View = views[puzzle.type];
  const solved = !!save.solved[id];
  const [wasSolved] = useState(solved);
  const [msg, setMsg] = useState<string | null>(null);
  const hintsShown = save.hints[id] ?? 0;
  const isMeta = id === session.def.metaPuzzle;
  const inputs = (puzzle.inputs ?? []).map((p) => session.def.pieces.find((x) => x.id === p)!);
  const have = inputs.filter((p) => save.pieces.includes(p.id));
  const gives = puzzle.gives.map((g) => session.def.pieces.find((p) => p.id === g)!);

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
      if (isMeta) sfx.closed();
      else sfx.right();
    } else {
      sfx.wrong();
      setMsg(wrong ?? puzzle.wrongFeedback ?? 'Not quite. Look again.');
    }
    return r.correct;
  };

  return (
    <div className="sheetwrap" role="dialog" aria-modal="true" aria-labelledby="ptitle">
      <div className="sheet">
        <header className="sheethead">
          <div>
            <p className="kicker">{isMeta ? 'Final puzzle' : 'Puzzle'}</p>
            <h2 id="ptitle">{puzzle.title}</h2>
          </div>
          <button className="ghost" onClick={() => onClose(solved && !wasSolved)} aria-label="Close puzzle">
            Close
          </button>
        </header>
        <p className="prompt">{puzzle.prompt}</p>
        {inputs.length > 0 && !solved && !['assemble', 'board', 'riddle'].includes(puzzle.type) && (
          <div className="pool">
            {have.map((p) => (
              <span key={p.id} className="chip">{p.value}</span>
            ))}
          </div>
        )}
        <View
          puzzle={puzzle}
          solved={solved}
          answer={save.answers[id]}
          draft={save.drafts[id]}
          setDraft={(d) => session.setDraft(id, d)}
          submit={submit}
          pieces={have}
        />
        {msg && !solved && (
          <p className="feedback" role="status">
            {msg}
          </p>
        )}
        {solved ? (
          <div className="success" role="status">
            <h3>{isMeta ? 'Case cracked' : 'Solved'}</h3>
            {gives.map((p) => (
              <p key={p.id}>
                New piece: <strong>{p.value}</strong> <span className="muted">({p.label})</span>
              </p>
            ))}
            <button className="primary" onClick={() => onClose(!wasSolved)}>
              {isMeta ? 'Read the ending' : 'Back to the story'}
            </button>
          </div>
        ) : (
          <section className="hints">
            {puzzle.hints.slice(0, hintsShown).map((h, i) => (
              <p key={i} className="hint">
                <span className="muted">Hint {i + 1}.</span> {h}
              </p>
            ))}
            {hintsShown < puzzle.hints.length && (
              <button className="ghost" onClick={() => session.hint(id)}>
                {hintsShown ? 'Another hint' : 'Show a hint'} ({hintsShown + 1} of {puzzle.hints.length})
              </button>
            )}
          </section>
        )}
      </div>
    </div>
  );
}
