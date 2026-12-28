/**
 * `sequence`: put pictures (photos, CCTV stills, screenshots) in order by what they show. Tap a picture, then
 * another, to swap them; the magnifier opens one full size. With `odd`, one picture can't belong: set it aside.
 * Checked as a whole; from the `feedbackAfter`-th wrong try a wrong order says how many are in place, never which.
 */
import { useState, type FC } from 'react';
import type { EvidenceViewProps } from '../../types';
import type { SequenceConfig } from './logic';
import { slotHash } from '../v3/logic';
import { CoverArt } from '../../../phone/AppScreen';
import { Wants } from './ui';
import { useCountdown } from '../v3/ui';
import { sfx } from '../../../audio/audio';

interface Draft {
  order?: string[];
  odd?: string;
}

export const SequenceView: FC<EvidenceViewProps<SequenceConfig>> = (props) => {
  const { evidence, solved, answer, draft, setDraft, submit, attempts = 0, ctx, wants, lockedFor, mode = 'board' } = props;
  const c = evidence.config;
  const all = c.items.map((i) => i.id);
  const byId = Object.fromEntries(c.items.map((i) => [i.id, i]));
  const d: Draft = draft && typeof draft === 'object' && !Array.isArray(draft) ? (draft as Draft) : Array.isArray(draft) ? { order: draft as string[] } : {};
  const solvedAns = solved ? (c.odd ? (answer as { order: string[]; odd: string }) : { order: answer as string[] }) : null;
  const odd = solvedAns ? (solvedAns as Draft).odd : d.odd && all.includes(d.odd) ? d.odd : undefined;
  const base = (solvedAns?.order ?? d.order ?? c.start ?? all).filter((id) => all.includes(id));
  // Every item once: missing ones (a stale draft) go to the end; the odd one is out of the order.
  const order = [...base, ...all.filter((id) => !base.includes(id))].filter((id) => id !== odd);
  const [picked, setPicked] = useState<string | null>(null);
  const secs = useCountdown(lockedFor);
  const locked = secs > 0 && !solved;
  const set = (p: Draft) => !solved && setDraft({ order, odd, ...p });

  const tap = (id: string) => {
    if (solved) return;
    if (!picked) return setPicked(id);
    if (picked === id) return setPicked(null);
    sfx.tap?.();
    if (id === odd || picked === odd) {
      // Swap a picture with the one set aside.
      const out = id === odd ? picked : id;
      const o = order.map((x) => (x === out ? odd! : x));
      set({ order: o, odd: out });
    } else {
      const o = [...order];
      const a = o.indexOf(picked);
      const b = o.indexOf(id);
      [o[a], o[b]] = [o[b], o[a]];
      set({ order: o });
    }
    setPicked(null);
  };
  const setAside = () => {
    if (!picked || solved) return;
    sfx.tap?.();
    const o = order.filter((x) => x !== picked);
    if (odd) o.splice(order.indexOf(picked), 0, odd);
    set({ order: o, odd: picked });
    setPicked(null);
  };
  const check = () => {
    const right = order.filter((id, i) => c.slotHashes?.[i] === slotHash(evidence.id, i, id)).length;
    const after = c.feedbackAfter ?? 2;
    const msg = attempts + 1 >= after ? `${right} of ${order.length} are in the right place.` : 'That isn’t the order. Look at what changes from picture to picture.';
    submit(c.odd ? { order, odd } : order, msg);
  };
  const ready = !c.odd || !!odd;

  const card = (id: string, i: number | null) => {
    const it = byId[id];
    return (
      <li key={id} className={`vseqcard ${picked === id ? 'picked' : ''} ${i === null ? 'aside' : ''}`}>
        <button className="vseqpic" onClick={() => tap(id)} aria-label={`${it.label ?? `Picture ${all.indexOf(id) + 1}`}${i !== null ? `, place ${i + 1}` : ', set aside'}${picked === id ? ', selected' : ''}`}>
          <CoverArt src={it.art} />
          {i !== null && <span className={`vseqnum ${solved ? 'good' : ''}`}>{c.slots?.[i] ?? i + 1}</span>}
        </button>
        <span className="vseqcap">
          <span>{it.label ?? ''}</span>
          <button className="vseqzoom" aria-label={`Open ${it.label ?? 'picture'} full size`} onClick={() => ctx.view({ title: it.label ?? evidence.title, art: it.art, text: it.caption })}>
            <svg viewBox="0 0 20 20" aria-hidden="true"><circle cx="8.5" cy="8.5" r="5.5" fill="none" stroke="currentColor" strokeWidth="1.9" /><path d="M13 13l4.5 4.5" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" /></svg>
          </button>
        </span>
      </li>
    );
  };

  return (
    <div className={`vkind vsequence ${mode}`}>
      <ol className={`vseqgrid ${order.length > 4 ? 'many' : ''}`}>{order.map((id, i) => card(id, i))}</ol>
      {c.odd && (
        <div className={`vaside ${picked && picked !== odd ? 'armed' : ''}`}>
          <span className="vaside-label">{c.oddLabel ?? 'Doesn’t fit'}</span>
          {odd ? (
            <ol className="vseqgrid aside">{card(odd, null)}</ol>
          ) : (
            <button className="vaside-drop" onClick={setAside} disabled={!picked || solved}>
              {picked ? 'Set the selected picture aside' : 'Tap a picture, then here'}
            </button>
          )}
          {odd && picked && picked !== odd && !solved && (
            <button className="vaside-swap" onClick={setAside}>
              Set this one aside instead
            </button>
          )}
        </div>
      )}
      <div className="vinput">
        <div className="vinput-top">
          <Wants text={wants} done={solved} />
          {!solved && <span className="vtries">{picked ? 'Now tap where it goes' : 'Tap two to swap'}</span>}
        </div>
        {!solved && (
          <button className="primary vgo" onClick={check} disabled={!ready || locked}>
            {locked ? `Look again in ${secs}s` : ready ? 'Check the order' : `Set one picture aside first`}
          </button>
        )}
      </div>
    </div>
  );
};
