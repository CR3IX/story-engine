/**
 * The case board: the finale evidence kind. Every clue the player collected is pinned up as a card,
 * and the final question waits underneath with answer slots. No red string, no timer.
 */
import { useState, type FC } from 'react';
import type { EvidenceViewProps } from '../types';
import type { CaseboardConfig } from './logic';
import { AnswerSlots, useAnswerSlots } from '../ui/AnswerSlots';
import { Art } from '../ui/Art';
import { riddleKeys } from './riddle';

export const CaseboardView: FC<EvidenceViewProps<CaseboardConfig>> = ({ evidence, solved, answer, draft, setDraft, submit, clues, ctx }) => {
  const c = evidence.config;
  const keys = riddleKeys(c);
  const { fmt } = useAnswerSlots(c.format, keys);
  const text = solved ? String(answer ?? '') : typeof draft === 'string' ? draft : '';
  const [open, setOpen] = useState<string | null>(null);
  const total = ctx.def.clues.length;
  const tryIt = () => text.length >= fmt.count && submit(text, c.feedback?.[text]);
  return (
    <div className="caseboard">
      <div className="cork">
        <p className="corkhead">
          <span>Every clue you found</span>
          <span className="muted">
            {clues.length} of {total}
          </span>
        </p>
        <div className="corkgrid">
          {clues.map((cl, i) => (
            <button
              key={cl.id}
              className={`cluecard pinned ${open === cl.id ? 'open' : ''}`}
              style={{ ['--tilt' as string]: `${((i * 37) % 5) - 2}deg` }}
              onClick={() => setOpen(open === cl.id ? null : cl.id)}
              aria-expanded={open === cl.id}
            >
              <span className="pin" aria-hidden="true" />
              {cl.art && <Art src={ctx.art(cl.art)} className="clueart" />}
              <strong>{cl.title}</strong>
              <span className="cluetext">{cl.text}</span>
            </button>
          ))}
          {Array.from({ length: Math.max(0, total - clues.length) }, (_, i) => (
            <div key={`m${i}`} className="cluecard missing">
              <strong>?</strong>
              <span className="cluetext">Not found yet</span>
            </div>
          ))}
        </div>
      </div>
      {c.scene && <Art src={c.scene} className="boardscene" />}
      <h3 className="finalq">{c.question}</h3>
      <AnswerSlots format={c.format} keys={keys} value={text} onChange={(v) => setDraft(v)} onSubmit={tryIt} solved={solved} label="Your answer" />
      {!solved && (
        <button className="primary big" disabled={text.length < fmt.count} onClick={tryIt}>
          Close the case
        </button>
      )}
    </div>
  );
};
