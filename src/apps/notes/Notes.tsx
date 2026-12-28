/**
 * Notes: the clue sheet. Every clue found stays here until the case is closed, with the case so far
 * (chapter recaps) and what to do next.
 */
import { useEffect } from 'react';
import type { AppProps, BadgeProps } from '../../phone/types';
import { AppScreen } from '../../phone/AppScreen';
import { finalEvidence, status, visibleClues } from '../../engine/runtime';
import { Art } from '../../blocks/ui/Art';

export const notesBadge = (p: BadgeProps) => {
  const from = p.phone.seen('notes');
  return Object.values(p.save.clues).filter((at) => at >= from && at < p.save.delivered).length;
};

export function NotesApp({ phone, ctx, save }: AppProps) {
  const def = ctx.def;
  const clues = visibleClues(def, save);
  const onTop = phone.current?.app === 'notes';
  useEffect(() => {
    if (onTop) phone.markSeen('notes');
  });
  const chapters = save.feed.slice(0, save.delivered).filter((e) => e.k === 'beat' && def.registry.storyBlock(e.block)?.interstitial && e.tags.recap) as { text: string; tags: Record<string, string> }[];
  const fin = finalEvidence(def);
  const open = def.evidence.filter((e) => status(e, save) === 'open' && e.id !== fin.id);
  const finOpen = status(fin, save) === 'open';
  return (
    <AppScreen className="notesapp" large="Notes" title="Notes">
      {!save.finishedAt && (finOpen || open.length > 0) && (
        <section className="note todo">
          <h3>To do</h3>
          {finOpen ? (
            <button className="todoitem" onClick={() => ctx.openEvidence(fin.id)}>
              <span className="check" /> Put it all together on {fin.title.toLowerCase().startsWith('the ') ? fin.title : `the ${fin.title}`}
            </button>
          ) : (
            open.map((e) => (
              <button key={e.id} className="todoitem" onClick={() => ctx.openEvidence(e.id)}>
                <span className="check" /> Examine: {e.title}
              </button>
            ))
          )}
        </section>
      )}
      <section className="note">
        <h3>
          Clues <span className="muted">
            {clues.length} of {def.clues.length}
          </span>
        </h3>
        <div className="cluesheet">
          {clues.map((c) => (
            <article key={c.id} className="cluecard">
              {c.art && <Art src={def.assets.art[c.art]} className="clueart" />}
              <strong>{c.title}</strong>
              <span className="cluetext">{c.text}</span>
            </article>
          ))}
          {Array.from({ length: def.clues.length - clues.length }, (_, i) => (
            <div key={i} className="cluecard missing">
              <strong>?</strong>
              <span className="cluetext">Not found yet</span>
            </div>
          ))}
        </div>
      </section>
      {chapters.length > 0 && (
        <section className="note">
          <h3>The case so far</h3>
          {chapters.map((c, i) => (
            <div key={i} className="recapitem">
              <strong>{c.text}</strong>
              <p>{c.tags.recap}</p>
            </div>
          ))}
        </section>
      )}
    </AppScreen>
  );
}
