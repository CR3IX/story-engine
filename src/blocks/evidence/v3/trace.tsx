/**
 * `trace` (identity): link an anonymous handle, number or voice to a person by attaching independent pieces of
 * evidence (default two) that each point to them. One person and one set of items is right (or one of the
 * case's other accepted sets, via altHashes); a wrong link says only that the pieces don't both point to them.
 */
import { useState, type FC } from 'react';
import type { EvidenceViewProps } from '../../types';
import type { TraceConfig } from './logic';
import { lockerItems } from '../../../engine/runtime';
import { Avatar } from '../../story/messages';
import { Art } from '../../ui/Art';
import { LockedBanner, LockerCard, LockerPicker, useCountdown } from './ui';

export const TraceView: FC<EvidenceViewProps<TraceConfig>> = ({ evidence, solved, answer, draft, setDraft, submit, ctx, lockedFor, onBack }) => {
  const c = evidence.config;
  const need = c.need ?? 2;
  const d = ((solved ? answer : draft) ?? {}) as { person?: string; items?: string[] };
  const items = d.items ?? [];
  const people = c.people ?? Object.keys(ctx.def.characters ?? {});
  const [picking, setPicking] = useState(false);
  const secs = useCountdown(lockedFor);
  const held = lockerItems(ctx.def, ctx.save, c.present);
  const set = (p: { person?: string; items?: string[] }) => !solved && setDraft({ ...d, ...p });
  const ready = !!d.person && items.length === need && secs <= 0;
  const who = d.person ? ctx.character(d.person) : undefined;
  return (
    <div className="trace">
      <div className="contra-scroll">
        <div className="archive-head">
          <button className="navback" onClick={onBack} aria-label="Back">
            <svg viewBox="0 0 12 20" aria-hidden="true"><path d="M10 2L2 10l8 8" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" /></svg>
          </button>
        </div>
        <div className={`handlecard ${solved ? 'unmasked' : ''}`}>
          <span className="handleavatar">
            {solved && d.person ? <Avatar name={d.person} ctx={ctx} size={84} /> : c.handle.art ? <Art src={ctx.art(c.handle.art) ?? c.handle.art} /> : <span className="handleq">?</span>}
          </span>
          <strong className="handlename">{c.handle.name}</strong>
          {solved && who ? <span className="handleis">is {who.name}</span> : c.handle.sub && <span className="muted">{c.handle.sub}</span>}
        </div>
        <p className="v3prompt">{evidence.prompt}</p>
        <h3 className="v3label">Who is it?</h3>
        <div className="peoplegrid">
          {people.map((p) => (
            <button key={p} className={`person ${d.person === p ? 'on' : ''}`} onClick={() => set({ person: d.person === p ? undefined : p })} disabled={solved} aria-pressed={d.person === p}>
              <Avatar name={p} ctx={ctx} size={54} />
              <span>{ctx.character(p).name.split(' ')[0]}</span>
            </button>
          ))}
        </div>
        <h3 className="v3label">
          {need} pieces that point to {who ? who.name.split(' ')[0] : 'them'}
        </h3>
        <div className="traceslots">
          {Array.from({ length: need }, (_, i) => {
            const it = held.find((h) => h.id === items[i]);
            return (
              <button key={i} className={`presentslot ${it ? 'filled' : ''}`} onClick={() => !solved && setPicking(true)} disabled={solved}>
                {it ? (
                  <LockerCard item={it} ctx={ctx} compact />
                ) : (
                  <span className="presentempty">
                    <svg viewBox="0 0 20 20" aria-hidden="true"><path d="M10 4v12M4 10h12" stroke="currentColor" strokeWidth="2" strokeLinecap="round" /></svg>
                    Attach evidence
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>
      {!solved && (
        <div className="presentbar">
          <LockedBanner seconds={secs} line={c.cooldownLine} />
          <button className="primary presentgo" disabled={!ready} onClick={() => submit({ person: d.person, items }, c.wrongLine ?? 'Those don’t both point to them.')}>
            {d.person ? `Link ${c.handle.name} to ${who?.name.split(' ')[0]}` : 'Choose who it is'}
          </button>
        </div>
      )}
      {picking && <LockerPicker ctx={ctx} types={c.present} selected={items} max={need} onPick={(ids) => set({ items: ids })} onClose={() => setPicking(false)} title={`Attach ${need} pieces`} />}
    </div>
  );
};
