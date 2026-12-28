/**
 * `inspect`: tap the detail in a picture (a photo, a screenshot, a page) that answers the question shown.
 * Zoom and pan; a tap on nothing says a gentle line and costs nothing; a wrong pick says its region's line and
 * costs a try (default 3 tries, then a short cooldown). The same view serves the phone and the board.
 */
import { useState, type FC } from 'react';
import type { EvidenceViewProps } from '../../types';
import type { InspectConfig } from './logic';
import { inRegion, type Pt } from '../../ui/draw';
import { Line, Picture, Ripple, Rings, Wants, pictureSvg, regionAt, unitOf } from './ui';
import { useCountdown } from '../v3/ui';
import { sfx } from '../../../audio/audio';

interface Draft {
  sel?: string[];
}

/** Picks: tapping a region toggles it (one wanted: it replaces the pick). Shared with `compare`. */
export function usePicks(props: EvidenceViewProps<{ count?: number }>, regions: { id: string }[]) {
  const { solved, answer, draft, setDraft } = props;
  const count = props.evidence.config.count ?? 1;
  const d: Draft = draft && typeof draft === 'object' && !Array.isArray(draft) ? (draft as Draft) : {};
  const sel: string[] = solved ? (Array.isArray(answer) ? (answer as string[]) : answer ? [String(answer)] : []) : (d.sel ?? []).filter((id) => regions.some((r) => r.id === id));
  const toggle = (id: string) => {
    if (solved) return;
    sfx.tap?.();
    if (count === 1) return setDraft({ ...d, sel: sel[0] === id ? [] : [id] });
    setDraft({ ...d, sel: sel.includes(id) ? sel.filter((x) => x !== id) : sel.length < count ? [...sel, id] : [...sel.slice(1), id] });
  };
  const clear = () => setDraft({ ...d, sel: [] });
  return { sel, count, toggle, clear };
}

/** The bar under a picture: what it wants, the picks so far, tries left, and the check button. */
export function PickBar({ props, sel, count, labels, onClear, onCheck, verb = 'detail' }: { props: EvidenceViewProps; sel: string[]; count: number; labels: Record<string, string | undefined>; onClear(): void; onCheck(): void; verb?: string }) {
  const { solved, wants, lockedFor, triesLeft } = props;
  const secs = useCountdown(lockedFor);
  const locked = secs > 0 && !solved;
  const left = count - sel.length;
  return (
    <div className="vinput">
      <div className="vinput-top">
        <Wants text={wants} done={solved} />
        {!solved && triesLeft !== undefined && <span className={`vtries ${triesLeft <= 1 ? 'low' : ''}`}>{triesLeft} {triesLeft === 1 ? 'try' : 'tries'} left</span>}
      </div>
      {sel.length > 0 && (
        <div className="vpicks">
          {sel.map((id, i) => (
            <span key={id} className={`vpick ${solved ? 'good' : ''}`}>
              {count > 1 && <b>{i + 1}</b>}
              {labels[id] ?? 'Marked'}
            </span>
          ))}
          {!solved && (
            <button className="vclear" onClick={onClear} aria-label="Clear picks">
              Clear
            </button>
          )}
        </div>
      )}
      {!solved && (
        <button className="primary vgo" disabled={left > 0 || locked} onClick={onCheck}>
          {locked ? `Look again in ${secs}s` : left > 0 ? (sel.length ? `Tap ${left} more` : count === 1 ? `Tap the ${verb} you mean` : `Tap ${count} ${verb}s`) : count === 1 ? 'This is it' : 'Check'}
        </button>
      )}
    </div>
  );
}

export const InspectView: FC<EvidenceViewProps<InspectConfig>> = (props) => {
  const { evidence, solved, submit, lockedFor } = props;
  const c = evidence.config;
  const svg = pictureSvg(c.picture, c.size);
  const unit = unitOf(svg);
  const { sel, count, toggle, clear } = usePicks(props, c.regions);
  const [miss, setMiss] = useState<{ at: Pt; n: number } | null>(null);
  const [line, setLine] = useState<{ text: string; n: number } | null>(null);
  const locked = (lockedFor ?? 0) > 0 && !solved;
  const tap = (pt: Pt) => {
    if (solved || locked) return;
    const r = regionAt(c.regions, pt, inRegion);
    if (!r) {
      setMiss({ at: pt, n: (miss?.n ?? 0) + 1 });
      setLine({ text: c.miss ?? 'Nothing there. Look again.', n: (line?.n ?? 0) + 1 });
      return;
    }
    setMiss(null);
    toggle(r.id);
  };
  const check = () => {
    const response = c.regions.find((r) => sel.includes(r.id) && r.response)?.response;
    if (!submit(sel, response)) clear();
  };

  return (
    <div className={`vkind vinspect ${props.mode ?? 'board'}`}>
      <Picture
        svg={svg}
        onTap={tap}
        maxZoom={c.zoom ?? 4}
        label={c.question ?? evidence.title}
        overlay={
          <>
            <Rings regions={c.regions} picked={sel} numbered={count > 1} tone={solved ? 'good' : undefined} unit={unit} />
            <Ripple at={miss?.at ?? null} unit={unit} key={miss?.n} />
          </>
        }
      />
      <Line text={line?.text ?? null} key={line?.n} />
      <PickBar props={props} sel={sel} count={count} labels={{}} onClear={clear} onCheck={check} />
    </div>
  );
};
