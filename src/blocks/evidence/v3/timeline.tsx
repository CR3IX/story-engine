/**
 * `timeline`: put event cards (photos with hidden or partial times, messages, call logs) in order. Some cards
 * carry details to read (an Info panel like a photo's metadata). Drag a card by its handle, or tap two cards to
 * swap them. Checked as a whole; only after `feedbackAfter` wrong tries (default 2) does a wrong try say how many
 * are in the right place, never which.
 */
import { useRef, useState, type FC, type PointerEvent as RPointerEvent } from 'react';
import type { EvidenceViewProps } from '../../types';
import { slotHash, type TimelineConfig, type TimelineItem } from './logic';
import { Art } from '../../ui/Art';
import { TermText } from '../../ui/Terms';
import { Sheet } from './ui';
import { sfx } from '../../../audio/audio';

export const TimelineView: FC<EvidenceViewProps<TimelineConfig>> = ({ evidence, solved, answer, draft, setDraft, submit, attempts = 0, ctx, onBack }) => {
  const c = evidence.config;
  const ids = c.items.map((i) => i.id);
  const fromDraft = Array.isArray(draft) && draft.length === ids.length && ids.every((i) => (draft as string[]).includes(i)) ? (draft as string[]) : null;
  const order: string[] = solved && Array.isArray(answer) ? (answer as string[]) : (fromDraft ?? c.start ?? ids);
  const [picked, setPicked] = useState<string | null>(null);
  const [info, setInfo] = useState<TimelineItem | null>(null);
  const [drag, setDrag] = useState<string | null>(null);
  const rows = useRef<Record<string, HTMLLIElement | null>>({});
  const byId = Object.fromEntries(c.items.map((i) => [i.id, i]));
  const set = (o: string[]) => !solved && setDraft(o);

  const tap = (id: string) => {
    if (solved) return;
    if (!picked) return setPicked(id);
    if (picked === id) return setPicked(null);
    const o = [...order];
    const a = o.indexOf(picked);
    const b = o.indexOf(id);
    [o[a], o[b]] = [o[b], o[a]];
    sfx.tap?.();
    set(o);
    setPicked(null);
  };
  const down = (e: RPointerEvent, id: string) => {
    if (solved) return;
    e.preventDefault();
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
    setDrag(id);
    setPicked(null);
  };
  const move = (e: RPointerEvent) => {
    if (!drag) return;
    const y = e.clientY;
    const at = order.indexOf(drag);
    let to = at;
    order.forEach((id, i) => {
      const r = rows.current[id]?.getBoundingClientRect();
      if (!r || id === drag) return;
      const mid = r.top + r.height / 2;
      if (i < at && y < mid) to = Math.min(to, i);
      if (i > at && y > mid) to = Math.max(to, i);
    });
    if (to !== at) {
      const o = order.filter((x) => x !== drag);
      o.splice(to, 0, drag);
      sfx.tap?.();
      set(o);
    }
  };
  const up = () => setDrag(null);

  const check = () => {
    const right = order.filter((id, i) => c.slotHashes?.[i] === slotHash(evidence.id, i, id)).length;
    const after = c.feedbackAfter ?? 2;
    const msg = attempts + 1 >= after ? `${right} of ${order.length} are in the right place.` : 'That isn’t how the night went. Look at the details again.';
    submit(order, msg);
  };

  return (
    <div className="timeline">
      <div className="contra-scroll">
        <div className="archive-head">
          <button className="navback" onClick={onBack} aria-label="Back">
            <svg viewBox="0 0 12 20" aria-hidden="true"><path d="M10 2L2 10l8 8" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" /></svg>
          </button>
        </div>
        <h1 className="largetitle">{evidence.title}</h1>
        <p className="v3prompt">{evidence.prompt}</p>
        <ol className={`tl-list ${drag ? 'dragging' : ''}`} onPointerMove={move} onPointerUp={up} onPointerCancel={up}>
          {order.map((id, i) => {
            const it = byId[id];
            return (
              <li key={id} ref={(el) => void (rows.current[id] = el)} className={`tl-row ${drag === id ? 'lifted' : ''} ${picked === id ? 'picked' : ''}`}>
                <span className="tl-rail" aria-hidden="true">
                  <i />
                </span>
                <span className="tl-slot">{c.slots?.[i] ?? i + 1}</span>
                <div className="tl-card" role="button" tabIndex={0} onClick={() => tap(id)} onKeyDown={(e) => e.key === 'Enter' && tap(id)} aria-label={`${it.title}, position ${i + 1}${picked === id ? ', selected' : ''}`}>
                  {it.art && (
                    <span className="tl-thumb">
                      <Art src={ctx.art(it.art) ?? it.art} />
                    </span>
                  )}
                  <span className="tl-meta">
                    <strong>{it.title}</strong>
                    {it.time && <span className="tl-time">{it.time}</span>}
                    {it.text && (
                      <span className="tl-text">
                        <TermText text={it.text} />
                      </span>
                    )}
                  </span>
                  {it.info && (
                    <button
                      className="tl-info"
                      aria-label={`Details of ${it.title}`}
                      onClick={(e) => {
                        e.stopPropagation();
                        setInfo(it);
                      }}
                    >
                      i
                    </button>
                  )}
                </div>
                {!solved && (
                  <span className="tl-handle" onPointerDown={(e) => down(e, id)} aria-label={`Drag ${it.title}`} role="button">
                    <svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3 5h10M3 8h10M3 11h10" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" /></svg>
                  </span>
                )}
              </li>
            );
          })}
        </ol>
        {!solved && <p className="muted small center">Drag the handles, or tap two cards to swap them.</p>}
      </div>
      {!solved && (
        <div className="presentbar">
          <button className="primary presentgo" onClick={check}>
            Check the order
          </button>
        </div>
      )}
      {info && (
        <Sheet title={info.title} onClose={() => setInfo(null)} className="infosheet">
          {info.art && (
            <button className="photo" onClick={() => ctx.view({ title: info.title, art: info.art })}>
              <Art src={ctx.art(info.art) ?? info.art} />
            </button>
          )}
          <dl className="exif">
            {info.info!.map((r, i) => (
              <div key={i}>
                <dt>{r.label}</dt>
                <dd>
                  <TermText text={r.value} />
                </dd>
              </div>
            ))}
          </dl>
        </Sheet>
      )}
    </div>
  );
};
