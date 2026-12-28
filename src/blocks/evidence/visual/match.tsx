/**
 * `match`: connect items to items by what you see (a voice note to a face by the room you hear behind it, an
 * object to the photo it was taken from, handwriting to a note). Tap one on the left, then its partner on the
 * right; matched pairs share a colour and a number. Checked when every left item has a partner; from the
 * `feedbackAfter`-th wrong try it says how many pairs are right, never which.
 */
import { useState, type CSSProperties, type FC } from 'react';
import type { EvidenceViewProps } from '../../types';
import { pairHash, type MatchConfig } from './logic';
import { CoverArt } from '../../../phone/AppScreen';
import { Wants } from './ui';
import { useCountdown } from '../v3/ui';
import { sfx } from '../../../audio/audio';

const COLORS = ['#ffd60a', '#64d2ff', '#ff9f0a', '#bf5af2', '#30d158', '#ff6482'];

type Item = MatchConfig['left'][number];

export const MatchView: FC<EvidenceViewProps<MatchConfig>> = (props) => {
  const { evidence, solved, answer, draft, setDraft, submit, attempts = 0, ctx, wants, lockedFor, mode = 'board' } = props;
  const c = evidence.config;
  const pairs: Record<string, string> = solved ? ((answer as Record<string, string>) ?? {}) : draft && typeof draft === 'object' && !Array.isArray(draft) ? (draft as Record<string, string>) : {};
  const [sel, setSel] = useState<string | null>(null);
  const secs = useCountdown(lockedFor);
  const locked = secs > 0 && !solved;
  const leftIds = c.left.map((l) => l.id);
  const colorOf = (l: string) => COLORS[leftIds.indexOf(l) % COLORS.length];
  const partnerOf = (r: string) => Object.keys(pairs).find((l) => pairs[l] === r);
  const set = (p: Record<string, string>) => !solved && setDraft(p);

  const tapLeft = (id: string) => {
    if (solved) return;
    sfx.tap?.();
    if (pairs[id] && sel !== id) {
      // Tapping a matched item picks it up again.
      const { [id]: _, ...rest } = pairs;
      set(rest);
    }
    // The next item without a partner is picked for you; tapping the picked one keeps it.
    setSel(id);
  };
  const tapRight = (id: string) => {
    if (solved) return;
    sfx.tap?.();
    const owner = partnerOf(id);
    if (!sel) {
      if (owner) {
        const { [owner]: _, ...rest } = pairs;
        set(rest);
        setSel(owner);
      }
      return;
    }
    const next = { ...pairs };
    if (owner) delete next[owner];
    next[sel] = id;
    set(next);
    // Move on to the next left item without a partner.
    setSel(leftIds.find((l) => !next[l]) ?? null);
  };
  const all = leftIds.every((l) => pairs[l]);
  const check = () => {
    const right = leftIds.filter((l) => c.pairHashes?.[l] === pairHash(evidence.id, l, pairs[l])).length;
    const msg = attempts + 1 >= (c.feedbackAfter ?? 2) ? `${right} of ${leftIds.length} pairs are right.` : 'Not all of those belong together. Look again.';
    if (!submit(pairs, msg)) setSel(null);
  };

  const card = (it: Item, side: 'l' | 'r') => {
    const owner = side === 'l' ? (pairs[it.id] ? it.id : undefined) : partnerOf(it.id);
    const color = owner ? colorOf(owner) : undefined;
    const num = owner ? leftIds.indexOf(owner) + 1 : undefined;
    const on = side === 'l' && sel === it.id;
    return (
      <li key={it.id}>
        <button
          className={`vmatchcard ${on ? 'on' : ''} ${owner ? 'paired' : ''} ${side === 'r' && sel ? 'target' : ''}`}
          style={color ? ({ '--pair': color } as CSSProperties) : undefined}
          onClick={() => (side === 'l' ? tapLeft(it.id) : tapRight(it.id))}
          aria-pressed={on}
          aria-label={`${it.label}${num ? `, pair ${num}` : ''}`}
        >
          {it.art && (
            <span className="vmatchpic">
              <CoverArt src={it.art} />
            </span>
          )}
          <span className="vmatchtext">
            <strong>{it.label}</strong>
            {it.caption && <span>{it.caption}</span>}
          </span>
          {num && <span className="vmatchnum">{num}</span>}
        </button>
        {it.art && (
          <button className="vseqzoom vmatchzoom" aria-label={`Open ${it.label} full size`} onClick={() => ctx.view({ title: it.label, art: it.art, text: it.caption })}>
            <svg viewBox="0 0 20 20" aria-hidden="true"><circle cx="8.5" cy="8.5" r="5.5" fill="none" stroke="currentColor" strokeWidth="1.9" /><path d="M13 13l4.5 4.5" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" /></svg>
          </button>
        )}
      </li>
    );
  };

  return (
    <div className={`vkind vmatch ${mode}`}>
      <div className="vmatchcols">
        <section>
          <h4>{c.leftTitle ?? 'These'}</h4>
          <ul>{c.left.map((it) => card(it, 'l'))}</ul>
        </section>
        <section>
          <h4>{c.rightTitle ?? 'Go with'}</h4>
          <ul>{c.right.map((it) => card(it, 'r'))}</ul>
        </section>
      </div>
      <div className="vinput">
        <div className="vinput-top">
          <Wants text={wants} done={solved} />
          {!solved && <span className="vtries">{sel ? `Now tap what goes with ${c.left.find((l) => l.id === sel)?.label}` : 'Tap one on the left'}</span>}
        </div>
        {!solved && (
          <button className="primary vgo" onClick={check} disabled={!all || locked}>
            {locked ? `Look again in ${secs}s` : all ? 'Check the pairs' : `${leftIds.filter((l) => !pairs[l]).length} left to match`}
          </button>
        )}
      </div>
    </div>
  );
};
