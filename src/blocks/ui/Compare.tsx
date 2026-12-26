/**
 * Compare tray: tap any two details (cut from the scene or from their own pictures) to see them
 * side by side at the same scale, e.g. two torn edges with their teeth facing. A reusable piece:
 * any evidence kind can offer it through a `compare` config, and plug-ins can use it directly.
 */
import { useState } from 'react';
import { sfx } from '../../audio/audio';
import { compareOrder } from './draw';

export interface CompareItem {
  id: string;
  label: string;
  /** Picture to cut from (inline SVG markup). Defaults to the evidence scene. */
  svg?: string;
  /** The part to show, in that picture's units: [x, y, w, h]. Default: the whole picture. */
  crop?: [number, number, number, number];
  /** Which side of the crop holds the detail; "right" goes on the left so two edges face each other. */
  edge?: 'left' | 'right';
}

export interface CompareConfig {
  items: CompareItem[];
  /** Heading over the tray. Default "Compare". */
  title?: string;
}

const vb = (svg: string): [number, number] => {
  const m = /viewBox="\s*[-\d.]+\s+[-\d.]+\s+([\d.]+)\s+([\d.]+)/.exec(svg);
  return m ? [Number(m[1]), Number(m[2])] : [300, 300];
};
const innerSvg = (svg: string) => svg.replace(/^[\s\S]*?<svg[^>]*>/, '').replace(/<\/svg>\s*$/, '');

/** One crop of a picture as its own svg (scaled to the width it is given). */
export function Crop({ svg, crop, label }: { svg: string; crop?: [number, number, number, number]; label?: string }) {
  const [w, h] = vb(svg);
  const [x, y, cw, ch] = crop ?? [0, 0, w, h];
  return (
    <svg className="crop" viewBox={`${x} ${y} ${cw} ${ch}`} role="img" aria-label={label} preserveAspectRatio="xMidYMid meet">
      <g dangerouslySetInnerHTML={{ __html: innerSvg(svg) }} />
    </svg>
  );
}

export function CompareTray({ config, scene }: { config: CompareConfig; scene?: string }) {
  const [sel, setSel] = useState<string[]>([]);
  const [flip, setFlip] = useState(false);
  const byId = Object.fromEntries(config.items.map((i) => [i.id, i]));
  const tap = (id: string) => {
    sfx.tap();
    setSel((s) => (s.includes(id) ? s.filter((x) => x !== id) : [...s, id].slice(-2)));
  };
  const ordered = sel.length === 2 ? compareOrder(byId[sel[0]], byId[sel[1]]) : null;
  const pair = ordered && flip ? [ordered[1], ordered[0]] : ordered;
  const src = (i: CompareItem) => i.svg || scene || '';
  return (
    <section className="compare" aria-label={config.title ?? 'Compare'}>
      <p className="comparehead">
        <strong>{config.title ?? 'Compare'}</strong>
        <span className="muted">{sel.length < 2 ? `Tap ${2 - sel.length} to see them side by side` : 'Side by side'}</span>
      </p>
      <div className="comparechips">
        {config.items.map((i) => (
          <button key={i.id} className={`comparechip ${sel.includes(i.id) ? 'on' : ''}`} onClick={() => tap(i.id)} aria-pressed={sel.includes(i.id)}>
            <Crop svg={src(i)} crop={i.crop} label={i.label} />
            <span>{i.label}</span>
          </button>
        ))}
      </div>
      {pair && (
        <div className="comparepanel">
          <div className="comparepair">
            {pair.map((i) => (
              <figure key={i.id} style={{ flexGrow: i.crop?.[2] ?? 1, flexBasis: 0 }}>
                <Crop svg={src(i)} crop={i.crop} label={i.label} />
                <figcaption>{i.label}</figcaption>
              </figure>
            ))}
          </div>
          <div className="row">
            <button className="ghost small" onClick={() => setFlip(!flip)}>Swap</button>
            <button className="ghost small" onClick={() => { setSel([]); setFlip(false); }}>Clear</button>
          </div>
        </div>
      )}
    </section>
  );
}
