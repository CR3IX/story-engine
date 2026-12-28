/**
 * Notes: the clue sheet. Every clue found stays here until the case is closed, with the case so far
 * (chapter recaps) and what to do next.
 */
import { useEffect } from 'react';
import type { AppProps, BadgeProps } from '../../phone/types';
import { AppScreen } from '../../phone/AppScreen';
import { finalEvidence, status, visibleClues, visibleTerms } from '../../engine/runtime';
import { Art } from '../../blocks/ui/Art';
import { TermText } from '../../blocks/ui/Terms';
import { hostApp } from '../evidence/Evidence';
import type { TermDef } from '../../engine/types';

export const notesBadge = (p: BadgeProps) => {
  const from = p.phone.seen('notes');
  return Object.values(p.save.clues).filter((at) => at >= from && at < p.save.delivered).length;
};

/** Category headings for the word list (any other kind shows as written). */
const KIND_TITLE: Record<string, string> = { person: 'People', place: 'Places', time: 'Times', object: 'Things', word: 'Words' };

export function NotesApp(props: AppProps) {
  // Evidence that opens in Notes (a case file) is shown by the shell with { evidence: id }.
  const { phone, ctx, save } = props;
  const def = ctx.def;
  const words = visibleTerms(def, save);
  const byKind = new Map<string, TermDef[]>();
  for (const t of words) byKind.set(t.kind ?? 'word', [...(byKind.get(t.kind ?? 'word') ?? []), t]);
  const files = def.evidence.filter((e) => hostApp(def, e, phone.setup.apps) === 'notes' && status(e, save) !== 'hidden' && (status(e, save) !== 'locked'));
  const clues = visibleClues(def, save);
  const onTop = phone.current?.app === 'notes';
  useEffect(() => {
    if (onTop) phone.markSeen('notes');
  });
  const chapters = save.feed.slice(0, save.delivered).filter((e) => e.k === 'beat' && def.registry.storyBlock(e.block)?.interstitial && e.tags.recap) as { text: string; tags: Record<string, string> }[];
  const fin = finalEvidence(def);
  const open = def.evidence.filter((e) => status(e, save) === 'open' && e.id !== fin?.id);
  const finOpen = !!fin && status(fin, save) === 'open';
  return (
    <AppScreen className="notesapp" large="Notes" title="Notes">
      {!save.finishedAt && (finOpen || open.length > 0) && (
        <section className="note todo">
          <h3>To do</h3>
          {finOpen && fin ? (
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
      {files.map((e) => (
        <button key={e.id} className="note casefilecard" onClick={() => ctx.openEvidence(e.id)}>
          <span className="kicker">{save.solved[e.id] ? 'Case file · closed' : 'Case file'}</span>
          <strong>{e.title}</strong>
          <span className="muted">{save.solved[e.id] ? 'Every part confirmed.' : e.prompt}</span>
        </button>
      ))}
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
              <span className="cluetext">
                <TermText text={c.text} />
              </span>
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
      {(def.terms?.length ?? 0) > 0 && (
        <section className="note wordlist">
          <h3>
            Words <span className="muted">{words.length}</span>
          </h3>
          {!words.length && <p className="muted small">Tap underlined words in messages, transcripts and pages to note them here.</p>}
          {[...byKind].map(([k, list]) => (
            <div key={k} className="wordgroup">
              <span className="wordkind">{KIND_TITLE[k] ?? k}</span>
              <div className="termchips">
                {list.map((t) => (
                  <span key={t.id} className="termchip static">
                    {t.text}
                  </span>
                ))}
              </div>
            </div>
          ))}
        </section>
      )}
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
