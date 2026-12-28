/**
 * `contradiction`: a statement (thread, call transcript, interview note) as tappable lines. The player picks
 * the one false line and presents the one item from their evidence that proves it. Only the pair is checked;
 * a wrong try says either "That doesn't prove it's false." (right line, wrong item) or "Is that the line that's
 * wrong?" (wrong line), never more. Unlimited tries unless the case sets a lockout; every miss is recorded.
 */
import { useState, type FC } from 'react';
import type { EvidenceViewProps } from '../../types';
import { CONTRA_FEEDBACK, type ContradictionConfig } from './logic';
import { sha256 } from '../../../engine/sha256';
import { lockerItems } from '../../../engine/runtime';
import { Avatar } from '../../story/messages';
import { TermText } from '../../ui/Terms';
import { LockedBanner, LockerCard, LockerPicker, useCountdown } from './ui';

export const ContradictionView: FC<EvidenceViewProps<ContradictionConfig>> = ({ evidence, solved, answer, draft, setDraft, submit, ctx, lockedFor, onBack }) => {
  const c = evidence.config;
  const st = c.statement;
  const d = (solved ? answer : draft) as { line?: string; item?: string } | undefined;
  const line = d?.line;
  const item = d?.item;
  const [picking, setPicking] = useState(false);
  const secs = useCountdown(lockedFor);
  const held = lockerItems(ctx.def, ctx.save, c.present);
  const chosen = held.find((i) => i.id === item);
  const fb = { ...CONTRA_FEEDBACK, ...c.feedback };
  const set = (p: { line?: string; item?: string }) => !solved && setDraft({ ...d, ...p });
  const present = () => {
    if (!line || !item || secs > 0) return;
    const rightLine = c.lineHash ? sha256(`line:${evidence.id}:${line}`) === c.lineHash : undefined;
    submit({ line, item }, rightLine === false ? fb.wrongLine : fb.wrongItem);
  };
  const who = st.speaker ? ctx.character(st.speaker) : undefined;
  return (
    <div className="contra">
      <div className="contra-scroll">
        <div className="archive-head">
          <button className="navback" onClick={onBack} aria-label="Back">
            <svg viewBox="0 0 12 20" aria-hidden="true"><path d="M10 2L2 10l8 8" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" /></svg>
          </button>
        </div>
        <header className="contra-head">
          {st.speaker && <Avatar name={st.speaker} ctx={ctx} size={52} />}
          <div>
            <span className="kicker">{st.source ?? 'Statement'}</span>
            <h2>{st.title ?? (who ? `${who.name}’s account` : evidence.title)}</h2>
          </div>
        </header>
        <p className="v3prompt">{evidence.prompt}</p>
        <ol className="statement">
          {st.lines.map((l) => {
            const on = line === l.id;
            return (
              <li key={l.id}>
                <div
                  role="button"
                  tabIndex={0}
                  aria-pressed={on}
                  className={`stline ${on ? 'on' : ''} ${solved && on ? 'false' : ''}`}
                  onClick={() => set({ line: on ? undefined : l.id })}
                  onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && set({ line: on ? undefined : l.id })}
                >
                  {(l.time || l.speaker) && (
                    <span className="stmeta">
                      {l.time && <span className="sttime">{l.time}</span>}
                      {l.speaker && <span>{ctx.character(l.speaker).name}</span>}
                    </span>
                  )}
                  <span className="sttext">
                    <TermText text={l.text} />
                  </span>
                  {on && <span className="stflag">{solved ? 'False' : 'This is false'}</span>}
                </div>
              </li>
            );
          })}
        </ol>
      </div>
      <div className="presentbar">
        <LockedBanner seconds={secs} line={c.cooldownLine} />
        <button className={`presentslot ${chosen ? 'filled' : ''}`} onClick={() => !solved && setPicking(true)} disabled={solved}>
          {chosen ? (
            <LockerCard item={chosen} ctx={ctx} compact />
          ) : (
            <span className="presentempty">
              <svg viewBox="0 0 20 20" aria-hidden="true"><path d="M10 4v12M4 10h12" stroke="currentColor" strokeWidth="2" strokeLinecap="round" /></svg>
              Choose the evidence that proves it
            </span>
          )}
        </button>
        {!solved && (
          <button className="primary presentgo" disabled={!line || !item || secs > 0} onClick={present}>
            {line ? 'Present' : 'Tap the line that’s false'}
          </button>
        )}
      </div>
      {picking && <LockerPicker ctx={ctx} types={c.present} selected={item ? [item] : []} onPick={(ids) => { set({ item: ids[0] }); if (ids[0]) setPicking(false); }} onClose={() => setPicking(false)} title="Present evidence" />}
    </div>
  );
};
