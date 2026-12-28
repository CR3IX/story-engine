/**
 * Shared pieces of the v3 evidence kinds: a bottom sheet, the evidence locker picker, locker cards and a
 * lockout countdown. Plain components over BlockContext, so plug-in kinds can reuse them.
 */
import { useEffect, useState, type ReactNode } from 'react';
import type { BlockContext } from '../../types';
import { lockerItems, type LockerItem } from '../../../engine/runtime';
import { Art } from '../../ui/Art';
import { TermText } from '../../ui/Terms';

/** Seconds left of a lockout given in ms at render; re-renders every quarter second until it ends. */
export function useCountdown(ms: number | undefined) {
  const [end, setEnd] = useState(() => Date.now() + (ms ?? 0));
  const [, tick] = useState(0);
  useEffect(() => setEnd(Date.now() + (ms ?? 0)), [ms]);
  const left = Math.max(0, end - Date.now());
  useEffect(() => {
    if (left <= 0) return;
    const t = setInterval(() => tick((x) => x + 1), 250);
    return () => clearInterval(t);
  }, [left > 0]); // eslint-disable-line react-hooks/exhaustive-deps
  return Math.ceil(left / 1000);
}

export function Sheet({ title, onClose, children, className = '' }: { title?: ReactNode; onClose(): void; children: ReactNode; className?: string }) {
  return (
    <div className={`v3sheet ${className}`} role="dialog" aria-label={typeof title === 'string' ? title : undefined}>
      <button className="v3sheet-scrim" aria-label="Close" onClick={onClose} />
      <div className="v3sheet-card">
        <span className="v3sheet-grab" aria-hidden="true" />
        {title && (
          <header className="v3sheet-head">
            <strong>{title}</strong>
            <button className="v3sheet-done" onClick={onClose}>
              Done
            </button>
          </header>
        )}
        <div className="v3sheet-body">{children}</div>
      </div>
    </div>
  );
}

const TYPE_LABEL: Record<LockerItem['type'], string> = { clue: 'Clues', photo: 'Photos', msg: 'Messages', rec: 'Records' };

export function TypeGlyph({ type }: { type: LockerItem['type'] }) {
  const d = {
    clue: 'M9 3a6 6 0 1 0 3.7 10.7l4.3 4.3 1.4-1.4-4.3-4.3A6 6 0 0 0 9 3zm0 2a4 4 0 1 1 0 8 4 4 0 0 1 0-8z',
    photo: 'M4 6h3l1.5-2h7L17 6h3v12H4zm8 3a3.5 3.5 0 1 0 0 7 3.5 3.5 0 0 0 0-7z',
    msg: 'M12 4C7 4 3 7 3 11c0 2.2 1.2 4.1 3.2 5.4-.2 1.1-.7 2.1-1.5 2.9 1.5 0 2.9-.6 3.9-1.4.8.2 1.6.3 2.4.3 5 0 9-3 9-7.2S17 4 12 4z',
    rec: 'M5 3h9l5 5v13H5zm8 1.5V9h4.5M8 12h8M8 15h8M8 18h5',
  }[type];
  return (
    <svg viewBox="0 0 24 24" className={`typeglyph t-${type}`} aria-hidden="true">
      <path d={d} fill={type === 'rec' ? 'none' : 'currentColor'} stroke={type === 'rec' ? 'currentColor' : 'none'} strokeWidth="1.7" strokeLinejoin="round" />
    </svg>
  );
}

/** One item from the locker, as a compact card. */
export function LockerCard({ item, ctx, selected, onClick, compact }: { item: LockerItem; ctx: BlockContext; selected?: boolean; onClick?(): void; compact?: boolean }) {
  const body = (
    <>
      <span className="lk-thumb">{item.art ? <Art src={ctx.art(item.art) ?? item.art} /> : <TypeGlyph type={item.type} />}</span>
      <span className="lk-meta">
        <span className="lk-kind">
          {TYPE_LABEL[item.type].replace(/s$/, '')}
          {item.from ? ` · ${item.from}` : ''}
        </span>
        <strong className="lk-title">{item.type === 'msg' ? `“${item.title}”` : item.title}</strong>
        {!compact && item.text && item.type !== 'msg' && <span className="lk-text">{item.text}</span>}
      </span>
      {selected !== undefined && <span className={`lk-check ${selected ? 'on' : ''}`} aria-hidden="true" />}
    </>
  );
  return onClick ? (
    <button className={`lockercard ${selected ? 'selected' : ''} ${compact ? 'compact' : ''}`} onClick={onClick} aria-pressed={selected}>
      {body}
    </button>
  ) : (
    <div className={`lockercard ${compact ? 'compact' : ''}`}>{body}</div>
  );
}

/** The evidence locker as a sheet: pick one item (or up to `max`). */
export function LockerPicker({ ctx, types, selected, max = 1, onPick, onClose, title = 'Your evidence' }: { ctx: BlockContext; types?: LockerItem['type'][]; selected: string[]; max?: number; onPick(ids: string[]): void; onClose(): void; title?: string }) {
  const all = lockerItems(ctx.def, ctx.save, types);
  const kinds = (['clue', 'photo', 'msg', 'rec'] as const).filter((t) => all.some((i) => i.type === t));
  const [tab, setTab] = useState<LockerItem['type'] | 'all'>('all');
  const list = all.filter((i) => tab === 'all' || i.type === tab);
  const toggle = (id: string) => {
    if (max === 1) return onPick(selected[0] === id ? [] : [id]);
    if (selected.includes(id)) onPick(selected.filter((x) => x !== id));
    else if (selected.length < max) onPick([...selected, id]);
    else onPick([...selected.slice(1), id]);
  };
  return (
    <Sheet title={title} onClose={onClose} className="lockersheet">
      {kinds.length > 1 && (
        <div className="segmented" role="tablist">
          {(['all', ...kinds] as const).map((t) => (
            <button key={t} role="tab" aria-selected={tab === t} className={tab === t ? 'on' : ''} onClick={() => setTab(t)}>
              {t === 'all' ? 'All' : TYPE_LABEL[t]}
            </button>
          ))}
        </div>
      )}
      {!list.length && <p className="muted pad">Nothing here yet. Messages, photos, clues and records you find land in your evidence.</p>}
      <div className="lockerlist">
        {list.map((i) => (
          <LockerCard key={i.id} item={i} ctx={ctx} selected={selected.includes(i.id)} onClick={() => toggle(i.id)} />
        ))}
      </div>
    </Sheet>
  );
}

export function LockedBanner({ seconds, line }: { seconds: number; line?: string }) {
  if (seconds <= 0) return null;
  return (
    <div className="v3locked" role="status">
      <svg viewBox="0 0 24 24" aria-hidden="true"><rect x="5" y="10.5" width="14" height="10" rx="2.5" fill="currentColor" /><path d="M8 10.5V8a4 4 0 0 1 8 0v2.5" fill="none" stroke="currentColor" strokeWidth="2" /></svg>
      <span>
        {line ?? 'Too many tries.'} <strong>Try again in {seconds}s</strong>
      </span>
    </div>
  );
}

export { TermText };
