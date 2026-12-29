/**
 * `compare`: two or more pictures of the same view (two nights, two copies of a page). Look at them side by side,
 * with a slider, as an onion skin or flickering between them; tap what changed (or matches) on any of them.
 * Rings show on every picture. Checked when the wanted number of details is marked.
 */
import { useEffect, useState, type FC } from 'react';
import type { EvidenceViewProps } from '../../types';
import { COMPARE_MODES, type CompareKindConfig, type CompareMode } from './logic';
import { inRegion, type Pt } from '../../ui/draw';
import { Line, Picture, Ripple, Rings, pictureSvg, regionAt, unitOf, viewBox } from './ui';
import { PickBar, usePicks } from './inspect';
import { sfx } from '../../../audio/audio';

const MODE_LABEL: Record<CompareMode, string> = { side: 'Side by side', slider: 'Slider', onion: 'Overlay', flicker: 'Flicker' };

/** A picture as an <image> inside another svg (no id clashes between two SVGs drawn together). */
const asHref = (svg: string) => (svg.trimStart().startsWith('<') ? `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}` : svg);

export const CompareView: FC<EvidenceViewProps<CompareKindConfig>> = (props) => {
  const { evidence, solved, submit, lockedFor } = props;
  const c = evidence.config;
  const pics = c.pictures.map((p) => ({ ...p, svg: pictureSvg(p.art, p.size ?? c.size) }));
  const modes = (c.modes?.length ? c.modes : COMPARE_MODES).filter((m) => COMPARE_MODES.includes(m));
  const [mode, setMode] = useState<CompareMode>(modes[0]);
  const [pair, setPair] = useState<[number, number]>([0, 1]);
  const [cut, setCut] = useState(50);
  const [fade, setFade] = useState(50);
  const [flip, setFlip] = useState(false);
  const [playing, setPlaying] = useState(true);
  const { sel, count, toggle, clear } = usePicks(props, c.regions);
  const [miss, setMiss] = useState<{ at: Pt; n: number; pic: number } | null>(null);
  const [line, setLine] = useState<{ text: string; n: number } | null>(null);
  const locked = (lockedFor ?? 0) > 0 && !solved;
  const a = pics[pair[0]];
  const b = pics[pair[1]];
  const [w, h] = viewBox(a.svg);
  const unit = unitOf(a.svg);

  useEffect(() => {
    if (mode !== 'flicker' || !playing) return;
    const t = setInterval(() => setFlip((f) => !f), 520);
    return () => clearInterval(t);
  }, [mode, playing]);

  const tap = (pic: number) => (pt: Pt) => {
    if (solved || locked) return;
    const r = regionAt(c.regions, pt, inRegion);
    if (!r) {
      setMiss({ at: pt, n: (miss?.n ?? 0) + 1, pic });
      setLine({ text: c.miss ?? 'Nothing different there.', n: (line?.n ?? 0) + 1 });
      return;
    }
    setMiss(null);
    toggle(r.id);
  };
  const check = () => {
    const response = c.regions.find((r) => sel.includes(r.id) && r.response)?.response;
    if (!submit(sel, response)) clear();
  };
  const marks = (pic: number) => (
    <>
      <Rings regions={c.regions} picked={sel} numbered={count > 1} tone={solved ? 'good' : undefined} unit={unit} />
      {miss?.pic === pic && <Ripple at={miss.at} unit={unit} key={miss.n} />}
    </>
  );
  // Which picture is which, in a legend over the pictures (never over what they show).
  const legend = (left?: string, right?: string) =>
    (left || right) && (
      <p className="vlegend">
        <span>{left}</span>
        {right && <span>{right}</span>}
      </p>
    );

  let stage;
  if (mode === 'side')
    stage = (
      <div className={`vcompare-side ${h > w ? 'tall' : ''}`}>
        {[pair[0], pair[1]].map((i) => (
          <div key={i} className="vcompare-cell">
            {legend(pics[i].label)}
            <Picture svg={pics[i].svg} onTap={tap(i)} overlay={marks(i)} label={pics[i].label} controls={false} />
          </div>
        ))}
      </div>
    );
  else
    stage = (
      <div className="vcompare-one">
        {mode === 'slider' && legend(`◀ ${a.label ?? ''}`, `${b.label ?? ''} ▶`)}
        {mode === 'flicker' && legend((flip ? b : a).label)}
        {mode === 'onion' && legend(a.label, `${b.label ?? ''} ${Math.round(fade)}%`)}
        <Picture svg={a.svg} onTap={tap(pair[0])} overlay={marks(pair[0])} label={`${a.label ?? ''} and ${b.label ?? ''}`}>
          {mode === 'slider' && (
            <>
              <defs>
                <clipPath id={`vcut-${evidence.id}`}>
                  <rect x={(w * cut) / 100} y={0} width={w} height={h} />
                </clipPath>
              </defs>
              <image href={asHref(b.svg)} width={w} height={h} clipPath={`url(#vcut-${evidence.id})`} preserveAspectRatio="xMidYMid meet" />
              <line x1={(w * cut) / 100} x2={(w * cut) / 100} y1={0} y2={h} stroke="#fff" strokeWidth={unit * 0.45} pointerEvents="none" />
            </>
          )}
          {mode === 'onion' && <image href={asHref(b.svg)} width={w} height={h} opacity={fade / 100} preserveAspectRatio="xMidYMid meet" />}
          {mode === 'flicker' && <image href={asHref(b.svg)} width={w} height={h} opacity={flip ? 1 : 0} preserveAspectRatio="xMidYMid meet" />}
        </Picture>
      </div>
    );

  return (
    <div className={`vkind vcompare ${props.mode ?? 'board'}`}>
      {modes.length > 1 && (
        <div className="vseg" role="tablist" aria-label="How to compare">
          {modes.map((m) => (
            <button key={m} role="tab" aria-selected={m === mode} className={m === mode ? 'on' : ''} onClick={() => { sfx.tap?.(); setMode(m); }}>
              {MODE_LABEL[m]}
            </button>
          ))}
        </div>
      )}
      {pics.length > 2 && (
        <div className="vpairs" aria-label="Pictures">
          {pics.map((p, i) => (
            <button key={i} className={pair.includes(i) ? 'on' : ''} onClick={() => setPair((cur) => (cur.includes(i) ? cur : [cur[1], i]))}>
              {p.label ?? `Picture ${i + 1}`}
            </button>
          ))}
        </div>
      )}
      {stage}
      {mode === 'slider' && (
        <input className="vrange" type="range" min={0} max={100} value={cut} onChange={(e) => setCut(Number(e.target.value))} aria-label={`Slide between ${a.label ?? 'the first'} and ${b.label ?? 'the second'}`} />
      )}
      {mode === 'onion' && <input className="vrange" type="range" min={0} max={100} value={fade} onChange={(e) => setFade(Number(e.target.value))} aria-label="Overlay strength" />}
      {mode === 'flicker' && (
        <button className="vtoggle" onClick={() => setPlaying(!playing)}>
          {playing ? 'Pause' : 'Flicker'}
        </button>
      )}
      <Line text={line?.text ?? null} key={line?.n} />
      <PickBar props={props} sel={sel} count={count} labels={{}} onClear={clear} onCheck={check} verb="difference" />
    </div>
  );
};
