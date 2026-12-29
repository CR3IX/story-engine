/**
 * `casefile`: the detective's case file in Notes. Sentences with blanks ("{who:person} called the line at
 * {when:time}") filled by tapping collected terms (and typing, unless the case turns typing off). Checked in
 * groups: once every blank of a group is filled, the group locks green if all are right; otherwise it only
 * says that not all are right, never which. When every group is locked, the evidence is solved. Also the
 * finale form: a larger file with the final who, how and why.
 */
import { useMemo, useState, type FC, type FormEvent } from 'react';
import type { EvidenceViewProps } from '../../types';
import { blanksOf, canonWord, groupHash, groupValues, parseSentence, type Blank, type CasefileConfig } from './logic';
import { TermChips } from '../../ui/Terms';
import { LockedBanner, useCountdown } from './ui';
import { sfx } from '../../../audio/audio';

interface Draft {
  v?: Record<string, string>;
  locked?: string[];
}

export const CasefileView: FC<EvidenceViewProps<CasefileConfig>> = ({ evidence, solved, answer, draft, setDraft, submit, miss, lockedFor, ctx, onBack }) => {
  const c = evidence.config;
  const blanks = useMemo(() => blanksOf(c), [c]);
  const d = (draft ?? {}) as Draft;
  const values: Record<string, string> = solved ? ((answer as Record<string, string>) ?? {}) : (d.v ?? {});
  const locked = new Set(solved ? c.groups.map((g) => g.id) : (d.locked ?? []));
  const [active, setActive] = useState<Blank | null>(null);
  const [typed, setTyped] = useState('');
  // A group is wrong while every blank in it is filled and it doesn't match (so the warning stays when the player
  // fills another group, or comes back later), until one of its blanks changes.
  const full = (group: string) => blanks.filter((x) => x.group === group).every((x) => canonWord(values[x.id]));
  const isWrong = (group: string) => !solved && !locked.has(group) && full(group) && groupHash(evidence.id, group, groupValues(c, group, values)) !== c.groupHashes?.[group];
  const secs = useCountdown(lockedFor);
  const typing = c.typing !== false;

  const fill = (b: Blank, value: string) => {
    if (solved || locked.has(b.group)) return;
    sfx.tap?.();
    const v = { ...values, [b.id]: value };
    let lk = [...locked];
    const inGroup = blanks.filter((x) => x.group === b.group);
    if (inGroup.every((x) => canonWord(v[x.id])) && secs <= 0) {
      const ok = groupHash(evidence.id, b.group, groupValues(c, b.group, v)) === c.groupHashes?.[b.group];
      if (ok) {
        lk = [...lk, b.group];
        sfx.right?.();
      } else {
        miss?.();
      }
    }
    setDraft({ v, locked: lk });
    // Next empty blank in the same group, else none.
    const next = inGroup.find((x) => x.id !== b.id && !canonWord(v[x.id]));
    setActive(next && !lk.includes(b.group) ? next : null);
    setTyped('');
    if (lk.length === c.groups.length) setTimeout(() => submit(v), 500);
  };
  const clear = (b: Blank) => {
    if (solved || locked.has(b.group)) return;
    const { [b.id]: _, ...rest } = values;
    setDraft({ v: rest, locked: [...locked] });
    setActive(b);
  };
  const onType = (e: FormEvent) => {
    e.preventDefault();
    if (active && typed.trim()) fill(active, typed.trim());
  };
  const used = Object.values(values);

  return (
    <div className="casefile">
      <div className="contra-scroll">
        <div className="archive-head">
          <button className="navback" onClick={onBack} aria-label="Back">
            <svg viewBox="0 0 12 20" aria-hidden="true"><path d="M10 2L2 10l8 8" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" /></svg>
            <span>Notes</span>
          </button>
          <span className="archive-count">
            {locked.size} of {c.groups.length} confirmed
          </span>
        </div>
        <h1 className="largetitle">{c.title ?? evidence.title}</h1>
        <p className="v3prompt">{evidence.prompt}</p>
        {c.groups.map((g) => {
          const ok = locked.has(g.id);
          return (
            <section key={g.id} className={`cfgroup ${ok ? 'ok' : ''} ${isWrong(g.id) ? 'bad' : ''}`}>
              {g.title && (
                <h3>
                  {g.title}
                  {ok && <span className="cfok">Confirmed</span>}
                </h3>
              )}
              {g.sentences.map((s, si) => (
                <p key={si} className="cfsentence">
                  {parseSentence(s, g.id).map((p, i) =>
                    typeof p === 'string' ? (
                      <span key={i}>{p}</span>
                    ) : (
                      <button
                        key={i}
                        className={`cfblank ${values[p.id] ? 'filled' : ''} ${active?.id === p.id ? 'active' : ''}`}
                        disabled={ok || solved}
                        onClick={() => (values[p.id] && active?.id === p.id ? clear(p) : setActive(p))}
                        aria-label={values[p.id] ? `${values[p.id]}, tap to change` : `Blank: ${p.kind ?? 'word'}`}
                      >
                        {values[p.id] || p.kind || '…'}
                      </button>
                    ),
                  )}
                </p>
              ))}
              {isWrong(g.id) && <p className="cfwrong" role="status">{c.wrongLine ?? 'Not all of these are right.'}</p>}
            </section>
          );
        })}
      </div>
      {!solved && (
        <div className="presentbar cfbar">
          <LockedBanner seconds={secs} line={c.cooldownLine} />
          {active ? (
            <>
              <div className="cfbar-head">
                <span className="muted small">Fill “{active.kind ?? 'word'}”</span>
                <button className="ghostlink" onClick={() => setActive(null)}>
                  Close
                </button>
              </div>
              <TermChips def={ctx.def} save={ctx.save} kinds={active.kind ? [active.kind] : undefined} used={used} onPick={(t) => fill(active, t.text)} />
              {typing && (
                <form className="cftype" onSubmit={onType}>
                  <input value={typed} onChange={(e) => setTyped(e.target.value)} placeholder="Or type it" aria-label="Type a word" autoComplete="off" enterKeyHint="done" />
                  <button className="pillbtn" disabled={!typed.trim()}>
                    Fill
                  </button>
                </form>
              )}
            </>
          ) : (
            <p className="muted small center">Tap a blank, then a word you collected.</p>
          )}
        </div>
      )}
    </div>
  );
};
