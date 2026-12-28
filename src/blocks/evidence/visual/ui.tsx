/**
 * Shared pieces of the visual kinds: a picture you can zoom, pan and tap (taps come back in picture units, so
 * regions are written in the picture's own coordinates), rings on what was tapped, the "what it wants" chip, and
 * a gentle line that fades. Plain components, offered to plug-ins through the API.
 */
import { useEffect, useId, useRef, useState, type ReactNode, type PointerEvent as RPE } from 'react';
import { inner, viewBox } from '../riddle';
import { regionCenter, regionPoints, type Pt, type Region } from '../../ui/draw';

/** Picture markup from an art value: inline SVG as it is, or an image URL wrapped in an SVG of `size` units. */
export function pictureSvg(src: string | undefined, size: [number, number] = [1000, 750]): string {
  if (!src) return `<svg viewBox="0 0 ${size[0]} ${size[1]}" xmlns="http://www.w3.org/2000/svg"></svg>`;
  if (src.trimStart().startsWith('<')) return src;
  const [w, h] = size;
  return `<svg viewBox="0 0 ${w} ${h}" xmlns="http://www.w3.org/2000/svg"><image href="${src.replace(/"/g, '&quot;')}" width="${w}" height="${h}" preserveAspectRatio="xMidYMid slice"/></svg>`;
}

/** One region as an SVG shape. */
export function RegionShape({ region: r, ...rest }: { region: Region; [k: string]: unknown }) {
  const p = rest as Record<string, unknown>;
  if (r.r !== undefined) return <circle cx={r.cx} cy={r.cy} r={r.r} {...p} />;
  const pts = regionPoints(r);
  if (pts.length > 2) return <polygon points={pts.map((q) => q.join(',')).join(' ')} {...p} />;
  return <rect x={r.x} y={r.y} width={r.w} height={r.h} rx={Math.min(8, (r.w ?? 0) / 4, (r.h ?? 0) / 4)} {...p} />;
}

/** Rings on picked regions, numbered when more than one is wanted. `tone` "good" once solved. */
export function Rings({ regions, picked, numbered, tone, unit }: { regions: Region[]; picked: string[]; numbered?: boolean; tone?: 'good'; unit: number }) {
  const color = tone === 'good' ? '#30d158' : '#ffd60a';
  return (
    <g pointerEvents="none" className="vrings">
      {picked.map((id, i) => {
        const r = regions.find((x) => x.id === id);
        if (!r) return null;
        const [cx, cy] = regionCenter(r);
        return (
          <g key={id}>
            <RegionShape region={r} fill={`${color}22`} stroke={color} strokeWidth={unit * 0.5} className="vring" />
            {numbered && (
              <g transform={`translate(${cx},${cy})`}>
                <circle r={unit * 1.6} fill={color} stroke="#000" strokeWidth={unit * 0.3} />
                <text y={unit * 0.6} textAnchor="middle" fontSize={unit * 1.7} fontWeight={700} fill="#000" fontFamily="system-ui, sans-serif">
                  {i + 1}
                </text>
              </g>
            )}
          </g>
        );
      })}
    </g>
  );
}

/** A tap that didn't land on anything: a small ripple where the finger was. */
export function Ripple({ at, unit }: { at: Pt | null; unit: number }) {
  if (!at) return null;
  return <circle key={`${at[0]}-${at[1]}`} cx={at[0]} cy={at[1]} r={unit * 2.4} className="vripple" fill="none" stroke="#fff" strokeWidth={unit * 0.35} pointerEvents="none" />;
}

interface PictureProps {
  /** SVG markup (see pictureSvg). */
  svg: string;
  /** A tap (not a drag or a pinch), in picture units. */
  onTap?(pt: Pt): void;
  /** Drawn over the picture, in picture units (rings, markers). */
  overlay?: ReactNode;
  /** Largest zoom (default 4). 1 turns zoom off. */
  maxZoom?: number;
  className?: string;
  /** Picture label for screen readers. */
  label?: string;
  /** Show the zoom buttons (default true when zoom is on). */
  controls?: boolean;
  /** Layered on top in the same frame (an onion-skin copy, a slider's second picture). */
  children?: ReactNode;
}

/**
 * A picture that fits its box, zooms (pinch, double tap, buttons, wheel) and pans when zoomed; a tap reports
 * picture coordinates. The overlay and children move with it.
 */
export function Picture({ svg, onTap, overlay, maxZoom = 4, className = '', label, controls = true, children }: PictureProps) {
  const [w, h] = viewBox(svg);
  // Clip the drawing to its own frame, so nothing drawn past the viewBox shows in the letterbox.
  const clip = `vclip${useId().replace(/[^a-z0-9]/gi, '')}`;
  const box = useRef<HTMLDivElement>(null);
  const ref = useRef<SVGSVGElement>(null);
  const [z, setZ] = useState({ s: 1, x: 0, y: 0 });
  const zr = useRef(z);
  zr.current = z;
  const ptrs = useRef(new Map<number, { x: number; y: number }>());
  const gesture = useRef<{ moved: number; startS: number; startD: number; startX: number; startY: number; cx: number; cy: number; t: number } | null>(null);
  const lastTap = useRef(0);
  const zoomable = maxZoom > 1;

  const clamp = (s: number, x: number, y: number) => {
    const el = box.current;
    const bw = el?.clientWidth ?? 0;
    const bh = el?.clientHeight ?? 0;
    const sc = Math.max(1, Math.min(maxZoom, s));
    const mx = ((sc - 1) * bw) / 2;
    const my = ((sc - 1) * bh) / 2;
    return { s: sc, x: Math.max(-mx, Math.min(mx, x)), y: Math.max(-my, Math.min(my, y)) };
  };
  const zoomAt = (s: number, cx?: number, cy?: number) => {
    const el = box.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    const px = (cx ?? r.left + r.width / 2) - (r.left + r.width / 2);
    const py = (cy ?? r.top + r.height / 2) - (r.top + r.height / 2);
    const cur = zr.current;
    const k = s / cur.s;
    setZ(clamp(s, px - (px - cur.x) * k, py - (py - cur.y) * k));
  };
  const toPic = (cx: number, cy: number): Pt | null => {
    const r = ref.current?.getBoundingClientRect();
    if (!r || !r.width) return null;
    // The svg letterboxes its viewBox (xMidYMid meet): find the drawn picture inside the element.
    const scale = Math.min(r.width / w, r.height / h);
    const ox = r.left + (r.width - w * scale) / 2;
    const oy = r.top + (r.height - h * scale) / 2;
    const x = (cx - ox) / scale;
    const y = (cy - oy) / scale;
    if (x < 0 || y < 0 || x > w || y > h) return null;
    return [Math.round(x), Math.round(y)];
  };

  const down = (e: RPE) => {
    (e.currentTarget as Element).setPointerCapture?.(e.pointerId);
    ptrs.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    const ps = [...ptrs.current.values()];
    const cx = ps.reduce((a, p) => a + p.x, 0) / ps.length;
    const cy = ps.reduce((a, p) => a + p.y, 0) / ps.length;
    const d = ps.length > 1 ? Math.hypot(ps[0].x - ps[1].x, ps[0].y - ps[1].y) : 0;
    gesture.current = { moved: gesture.current?.moved ?? 0, startS: zr.current.s, startD: d, startX: zr.current.x, startY: zr.current.y, cx, cy, t: Date.now() };
    if (ps.length === 1) gesture.current.moved = 0;
  };
  const move = (e: RPE) => {
    const g = gesture.current;
    if (!g || !ptrs.current.has(e.pointerId)) return;
    ptrs.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    const ps = [...ptrs.current.values()];
    const cx = ps.reduce((a, p) => a + p.x, 0) / ps.length;
    const cy = ps.reduce((a, p) => a + p.y, 0) / ps.length;
    g.moved = Math.max(g.moved, Math.hypot(cx - g.cx, cy - g.cy));
    if (ps.length > 1 && zoomable) {
      const d = Math.hypot(ps[0].x - ps[1].x, ps[0].y - ps[1].y);
      g.moved = 99;
      setZ(clamp(g.startS * (d / Math.max(1, g.startD)), g.startX + (cx - g.cx), g.startY + (cy - g.cy)));
    } else if (zr.current.s > 1) {
      setZ(clamp(zr.current.s, g.startX + (cx - g.cx), g.startY + (cy - g.cy)));
    }
  };
  const up = (e: RPE) => {
    const g = gesture.current;
    const had = ptrs.current.size;
    ptrs.current.delete(e.pointerId);
    if (ptrs.current.size) {
      // One finger stays after a pinch: carry on panning from where it is.
      const p = [...ptrs.current.values()][0];
      gesture.current = { moved: 99, startS: zr.current.s, startD: 0, startX: zr.current.x, startY: zr.current.y, cx: p.x, cy: p.y, t: Date.now() };
      return;
    }
    gesture.current = null;
    if (!g || had > 1 || g.moved > 8) return;
    const now = Date.now();
    if (zoomable && now - lastTap.current < 280) {
      lastTap.current = 0;
      zoomAt(zr.current.s > 1.05 ? 1 : 2.5, e.clientX, e.clientY);
      return;
    }
    lastTap.current = now;
    const pt = toPic(e.clientX, e.clientY);
    if (pt) onTap?.(pt);
  };
  useEffect(() => {
    const el = box.current;
    if (!el || !zoomable) return;
    const wheel = (e: WheelEvent) => {
      if (!e.ctrlKey && Math.abs(e.deltaY) < 1) return;
      e.preventDefault();
      zoomAt(zr.current.s * (e.deltaY < 0 ? 1.15 : 1 / 1.15), e.clientX, e.clientY);
    };
    el.addEventListener('wheel', wheel, { passive: false });
    return () => el.removeEventListener('wheel', wheel);
  });

  return (
    <div className={`vpicture ${z.s > 1 ? 'zoomed' : ''} ${className}`} ref={box} style={{ ['--ar' as string]: `${w} / ${h}` }}>
      <div className="vpicture-move" style={{ transform: `translate(${z.x}px, ${z.y}px) scale(${z.s})` }} onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up}>
        <svg ref={ref} viewBox={`0 0 ${w} ${h}`} className="vpicture-svg" role="img" aria-label={label} preserveAspectRatio="xMidYMid meet">
          <defs>
            <clipPath id={clip}>
              <rect width={w} height={h} />
            </clipPath>
          </defs>
          <g clipPath={`url(#${clip})`}>
            <g dangerouslySetInnerHTML={{ __html: inner(svg) }} />
            {children}
          </g>
          {overlay}
        </svg>
      </div>
      {zoomable && controls && (
        <div className="vzoom" onPointerDown={(e) => e.stopPropagation()}>
          {z.s > 1.05 && (
            <button aria-label="Fit picture" onClick={() => setZ({ s: 1, x: 0, y: 0 })}>
              <svg viewBox="0 0 20 20" aria-hidden="true"><path d="M3 8V3h5M17 8V3h-5M3 12v5h5M17 12v5h-5" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" /></svg>
            </button>
          )}
          <button aria-label="Zoom in" onClick={() => zoomAt(zr.current.s * 1.6)} disabled={z.s >= maxZoom - 0.01}>
            <svg viewBox="0 0 20 20" aria-hidden="true"><circle cx="8.5" cy="8.5" r="5.5" fill="none" stroke="currentColor" strokeWidth="1.9" /><path d="M8.5 6v5M6 8.5h5M13 13l4.5 4.5" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" /></svg>
          </button>
        </div>
      )}
    </div>
  );
}

/** "What it wants" chip: the shape of the answer, always beside the input. */
export function Wants({ text, done }: { text?: string; done?: boolean }) {
  if (!text) return null;
  return (
    <span className={`vwants ${done ? 'done' : ''}`}>
      <svg viewBox="0 0 16 16" aria-hidden="true">
        {done ? <path d="M3.5 8.5l3 3 6-7" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /> : <><circle cx="8" cy="8" r="6.2" fill="none" stroke="currentColor" strokeWidth="1.5" /><circle cx="8" cy="8" r="2" fill="currentColor" /></>}
      </svg>
      {text}
    </span>
  );
}

/** A line that shows for a moment (a miss, a wrong pick's response). Keyed by the caller so each one replays. */
export function Line({ text, tone }: { text: string | null; tone?: 'warn' | 'good' }) {
  const [shown, setShown] = useState(text);
  useEffect(() => {
    setShown(text);
    if (!text) return;
    const t = setTimeout(() => setShown(null), 2600);
    return () => clearTimeout(t);
  }, [text]);
  return (
    <p className={`vline ${tone ?? ''} ${shown ? 'on' : ''}`} role="status" aria-live="polite">
      {shown ?? '\u00a0'}
    </p>
  );
}

/** Picture units for marks drawn over a picture (rings, numbers), so they look the same size on any picture. */
export const unitOf = (svg: string) => {
  const [w, h] = viewBox(svg);
  return Math.max(w, h) / 120;
};

/** The region under a picture point, smallest first (a detail inside a bigger one wins). */
export function regionAt(regions: Region[], pt: Pt, hit: (r: Region, p: Pt) => boolean): Region | undefined {
  const area = (r: Region) => (r.r !== undefined ? Math.PI * r.r * r.r : (r.w ?? 1) * (r.h ?? 1) || 1e9);
  return regions.filter((r) => hit(r, pt)).sort((a, b) => area(a) - area(b))[0];
}

export { viewBox };
