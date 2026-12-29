/**
 * Notes: the clue sheet. Every clue found stays here until the case is closed, with the case so far
 * (chapter recaps) and what to do next.
 */
import { useEffect, type ComponentType } from 'react';
import type { AppProps, BadgeProps } from '../../phone/types';
import { AppScreen } from '../../phone/AppScreen';
import { finalEvidence, status, visibleClues, visibleTerms } from '../../engine/runtime';
import { Art } from '../../blocks/ui/Art';
import { TermText } from '../../blocks/ui/Terms';
import { hostApp } from '../evidence/Evidence';
import type { TermDef } from '../../engine/types';
import { leadPlace, visibleLeads } from '../../engine/visual';
import { chaptersSeen } from '../../engine/chapters';
import { readInThread } from '../../phone/read';

export const notesBadge = (p: BadgeProps) => {
  const from = p.phone.seen('notes');
  // A story clue read in its conversation is not new here (badges must clear once everything has been seen).
  return Object.values(p.save.clues).filter((at) => at >= from && at < p.save.delivered && !readInThread(p.phone, at)).length;
};

/**
 * Notes > Open leads: every pointer the player has been given and not yet followed through, with the icon of the
 * app it points into and who gave it. A tap opens the exact place. Leads clear when their evidence is solved.
 */
function OpenLeads({ phone, ctx, save }: Pick<AppProps, 'phone' | 'ctx' | 'save'>) {
  const def = ctx.def;
  const open = visibleLeads(def, save).filter((x) => x.open);
  if (!open.length) return null;
  return (
    <section className="note leads">
      <h3>
        Open leads <span className="muted">{open.length}</span>
      </h3>
      <ul className="leadlist">
        {open
          .slice()
          .reverse()
          .map(({ lead, at }) => {
            const place = leadPlace(def, lead, phone.setup.apps);
            const appId = place?.app ?? 'evidence';
            const app = def.registry.app(appId);
            const icon = phone.setup.icons[appId] ?? app?.icon;
            const Icon = typeof icon === 'string' || !icon ? null : (icon as ComponentType);
            const e = at >= 0 ? save.feed[at] : undefined;
            const from = e && e.k === 'beat' ? ('me' in e.tags || 'note' in e.tags || !e.tags.speaker ? 'Your note' : `From ${ctx.character(e.tags.speaker).name}`) : 'From what you just found';
            return (
              <li key={lead.id}>
                <button className="leaditem" onClick={() => place && phone.open(place.app, place.params)} disabled={!place}>
                  <span className={`apptile mini apptile-${appId}`} style={app?.tint && typeof icon !== 'string' ? { background: app.tint } : undefined} aria-hidden="true">
                    {typeof icon === 'string' ? <Art src={icon} /> : Icon ? <Icon /> : null}
                  </span>
                  <span className="leadtext">
                    <strong>
                      <TermText text={lead.text} />
                    </strong>
                    <span className="muted">
                      {from} · {phone.setup.names[appId] ?? app?.name ?? appId}
                    </span>
                  </span>
                  <span className="leadgo" aria-hidden="true">
                    ›
                  </span>
                </button>
              </li>
            );
          })}
      </ul>
    </section>
  );
}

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
  // Chapter cards seen, with their recap and burning question (case.json "questions").
  const chapters = chaptersSeen(def, save).filter((c) => c.recap || c.question);
  const fin = finalEvidence(def);
  const open = def.evidence.filter((e) => status(e, save) === 'open' && e.id !== fin?.id);
  const finOpen = !!fin && status(fin, save) === 'open';
  const facts = clues.filter((c) => c.fact);
  const cards = clues.filter((c) => !c.fact);
  return (
    <AppScreen className="notesapp" large="Notes" title="Notes">
      {!save.finishedAt && <OpenLeads phone={phone} ctx={ctx} save={save} />}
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
        {facts.length > 0 && (
          <ul className="factlist">
            {facts.map((c) => (
              <li key={c.id}>
                <svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3.5 8.5l3 3 6-7" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg>
                <span>
                  <TermText text={c.fact!} />
                </span>
              </li>
            ))}
          </ul>
        )}
        <div className="cluesheet">
          {cards.map((c) => (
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
              <strong>{c.title}</strong>
              {c.question && <p className="burning">{c.question}</p>}
              {c.recap && <p>{c.recap}</p>}
            </div>
          ))}
        </section>
      )}
    </AppScreen>
  );
}
