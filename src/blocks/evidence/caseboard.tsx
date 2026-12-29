/**
 * The case board: the finale evidence kind. Every clue the player collected is pinned up, and the final
 * question waits underneath with answer slots. No red string, no timer.
 * Options: candidate `cards` the player can strike out (a note, never checked), and a `clueStrip` that keeps
 * every clue pinned to the bottom of the screen while the cards and the answer stay in view.
 */
import { useState, type FC } from 'react';
import type { EvidenceViewProps } from '../types';
import type { CaseboardConfig } from './logic';
import type { ClueDef } from '../../engine/types';
import { AnswerSlots, useAnswerSlots } from '../ui/AnswerSlots';
import { Art } from '../ui/Art';
import { Viewer } from '../ui/Viewer';
import { riddleKeys } from './riddle';
import { sfx } from '../../audio/audio';

interface BoardDraft {
  text?: string;
  struck?: string[];
}

/** Drafts used to be the typed text alone; both shapes are read. */
export const boardDraft = (draft: unknown): BoardDraft =>
  typeof draft === 'string' ? { text: draft } : draft && typeof draft === 'object' ? (draft as BoardDraft) : {};

export const CaseboardView: FC<EvidenceViewProps<CaseboardConfig>> = ({ evidence, solved, answer, draft, setDraft, submit, clues, ctx, attempts }) => {
  const c = evidence.config;
  const keys = riddleKeys(c);
  const { fmt } = useAnswerSlots(c.format, keys);
  const d = boardDraft(draft);
  const text = solved ? String(answer ?? '') : (d.text ?? '');
  const struck = d.struck ?? [];
  const set = (p: BoardDraft) => setDraft({ ...d, ...p });
  const [open, setOpen] = useState<string | null>(null);
  const [zoom, setZoom] = useState<string | null>(null);
  const total = ctx.def.clues.length;
  const tryIt = () => text.length >= fmt.count && submit(text, c.feedback?.[text]);
  const strike = (id: string) => {
    if (solved) return;
    sfx.tap();
    set({ struck: struck.includes(id) ? struck.filter((x) => x !== id) : [...struck, id] });
  };
  const openClue = clues.find((cl) => cl.id === open);
  const zoomCard = c.cards?.find((x) => x.id === zoom);
  // Cards side by side get a Zoom button each; a single column is already full width.
  const cols = c.cardColumns ?? 2;

  return (
    <div className={`caseboard ${c.clueStrip ? 'withstrip' : ''}`}>
      {c.clueStrip ? (
        <p className="striphead muted">
          {clues.length} of {total} clues, pinned along the bottom. Tap one to read it.
        </p>
      ) : (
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
      )}
      {c.scene && <Art src={c.scene} className="boardscene" />}
      {c.cards && (
        <>
          <p className="muted cardtip">Tap a card to strike it out, tap again to bring it back.{cols > 1 ? ' Zoom to read a card up close.' : ''}</p>
          <div className="boardcards" style={{ gridTemplateColumns: `repeat(${cols}, minmax(0,1fr))` }}>
            {c.cards.map((card) => {
              const off = struck.includes(card.id);
              return (
                <div key={card.id} className={`boardcard ${off ? 'struck' : ''}`}>
                  <button className="boardcardface" onClick={() => strike(card.id)} aria-pressed={off} aria-label={`${card.label ?? card.id}${off ? ', struck out' : ''}`}>
                    <Art src={card.art} />
                    {off && <span className="strikemark" aria-hidden="true" />}
                  </button>
                  {cols > 1 && (
                    <button className="cardzoom ghost small" onClick={() => setZoom(card.id)} aria-label={`Look closer at ${card.label ?? card.id}`}>
                      Zoom
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        </>
      )}
      <h3 className="finalq">{c.question}</h3>
      <AnswerSlots format={c.format} keys={keys} value={text} onChange={(v) => set({ text: v })} onSubmit={tryIt} solved={solved} label="Your answer" resetKey={attempts} />
      {!solved && (
        <button className="primary big" disabled={text.length < fmt.count} onClick={tryIt}>
          Close the case
        </button>
      )}
      {c.clueStrip && <ClueStrip clues={clues} open={openClue} setOpen={setOpen} />}
      {zoomCard && (
        <Viewer title={zoomCard.label ?? zoomCard.id} onClose={() => setZoom(null)} start={0}>
          <Art src={zoomCard.art} />
        </Viewer>
      )}
    </div>
  );
};

/** Every clue as a chip in a strip pinned to the bottom of the sheet; the open one is read above it. */
export function ClueStrip({ clues, open, setOpen }: { clues: ClueDef[]; open?: ClueDef; setOpen(id: string | null): void }) {
  return (
    <div className="cluestrip" role="region" aria-label="Your clues">
      {open && (
        <article className="cluecard stripcard" role="status">
          <button className="ghost small stripclose" onClick={() => setOpen(null)} aria-label="Close clue">
            ✕
          </button>
          <strong>{open.title}</strong>
          <span className="cluetext">{open.text}</span>
        </article>
      )}
      <div className="stripchips">
        {clues.map((cl, i) => (
          <button
            key={cl.id}
            className={`stripchip ${open?.id === cl.id ? 'on' : ''}`}
            onClick={() => {
              sfx.tap();
              setOpen(open?.id === cl.id ? null : cl.id);
            }}
            aria-expanded={open?.id === cl.id}
          >
            <span className="stripnum">{i + 1}</span>
            {cl.title}
          </button>
        ))}
      </div>
    </div>
  );
}
