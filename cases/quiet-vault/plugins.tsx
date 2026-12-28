/**
 * The Quiet Vault's plug-ins. This case needs two things the core blocks don't have:
 *   - a CCTV story block (#cctv:<art> with #ts:<time>): a security-camera still with a live REC overlay
 *   - a "safedial" evidence kind: a hundred-number vault dial you turn and stop three times
 * Both go through the public plug-in API only. The engine itself has no idea this case exists.
 */
import { useEffect, useRef, useState, type PointerEvent } from 'react';
import { AppScreen, Art, definePlugins, sfx, type AppProps, type EvidenceLogic, type EvidenceViewProps, type StoryBlockProps } from '../../src/plugin-api';

/* ---------------- #cctv story block ---------------- */

/** "01:10:00" → seconds, and back. */
const secs = (ts: string) => ts.split(':').reduce((a, p) => a * 60 + (Number(p) || 0), 0);
const stamp = (s: number) => [Math.floor(s / 3600) % 24, Math.floor(s / 60) % 60, s % 60].map((n) => String(n).padStart(2, '0')).join(':');

function Cctv({ entry, value, ctx, live }: StoryBlockProps) {
  const from = entry.tags.speaker ? ctx.character(entry.tags.speaker).name : null;
  // The feed's clock runs while the still is on screen, like a live monitor.
  const [t, setT] = useState(() => secs(entry.tags.ts ?? ''));
  useEffect(() => {
    if (!entry.tags.ts) return;
    const id = setInterval(() => setT((x) => x + 1), 1000);
    return () => clearInterval(id);
  }, [entry.tags.ts]);
  return (
    <figure className={`qv-cctv ${live ? 'qv-live' : ''}`}>
      <style>{CCTV_CSS}</style>
      {from && <figcaption className="qv-from">{from} shared a camera feed</figcaption>}
      <button className="qv-frame" onClick={() => ctx.view({ title: entry.text || 'Camera', art: value, text: entry.tags.ts })} aria-label={`Open camera still: ${entry.text}`}>
        <Art src={ctx.art(value)} />
        <span className="qv-noise" aria-hidden="true" />
        <span className="qv-rec">● REC</span>
        {entry.tags.ts && <span className="qv-ts">{stamp(t)}</span>}
      </button>
      {entry.text && <figcaption className="qv-cap">{entry.text}</figcaption>}
    </figure>
  );
}

const CCTV_CSS = `
.qv-cctv { margin: 4px auto; width: min(100%, 360px); display: grid; gap: 6px; }
.qv-from { font-size: 12px; color: #7fd8a6; text-align: center; }
.qv-frame { position: relative; display: block; padding: 0; border: 3px solid #26302b; border-radius: 6px; overflow: hidden; background: #000; min-height: 0; box-shadow: 0 10px 30px #0008; }
.qv-frame .art svg { display: block; width: 100%; height: auto; filter: saturate(.6) contrast(1.1); }
.qv-live .qv-frame { animation: qv-on .7s steps(6); }
@keyframes qv-on { 0% { filter: brightness(3) contrast(.2); } 50% { filter: brightness(.4); } }
.qv-noise { position: absolute; inset: 0; background: repeating-linear-gradient(0deg, #ffffff0a 0 1px, transparent 1px 3px); animation: qv-roll 4s linear infinite; pointer-events: none; }
@keyframes qv-roll { to { background-position: 0 60px; } }
.qv-rec { position: absolute; top: 6px; right: 8px; font: 700 11px monospace; color: #ff3b30; animation: qv-blink 1s steps(2) infinite; background: #0008; padding: 1px 5px; border-radius: 3px; }
@keyframes qv-blink { 50% { opacity: 0; } }
.qv-ts { position: absolute; right: 8px; bottom: 6px; font: 700 12px monospace; color: #e6ffe9; background: #0009; padding: 1px 6px; border-radius: 3px; }
.qv-cap { font: 13px monospace; color: #9fc2ad; text-align: center; }
`;

/* ---------------- safedial evidence kind ---------------- */

interface DialConfig {
  /** Numbers on the dial (0 .. max-1). */
  max: number;
  /** How many numbers make the combination. */
  count: number;
  /** Numbers rubbed bright by years of fingers. */
  worn?: number[];
  /** A note shown beside the dial (plain text). */
  note?: string;
}
interface DialDraft {
  pos?: number;
  seq?: number[];
}

const dialLogic: EvidenceLogic<DialConfig> = {
  serialize: (a) => (Array.isArray(a) ? a.map((n) => String(Number(n))).join('-') : ''),
  check: (c) => {
    const errs: string[] = [];
    if (!(c.max > 9)) errs.push('safedial needs max of at least 10');
    if (!(c.count > 0)) errs.push('safedial needs count > 0');
    for (const w of c.worn ?? []) if (w < 0 || w >= c.max) errs.push(`safedial worn number ${w} is off the dial`);
    return errs;
  },
};

function SafeDial({ evidence, solved, answer, draft, setDraft, submit }: EvidenceViewProps<DialConfig>) {
  const c = evidence.config;
  const d: DialDraft = draft && typeof draft === 'object' ? (draft as DialDraft) : {};
  const seq = solved ? ((answer as number[]) ?? []) : (d.seq ?? []);
  const pos = solved ? seq[seq.length - 1] ?? 0 : (d.pos ?? 0);
  const step = 360 / c.max;
  const svgRef = useRef<SVGSVGElement>(null);
  const drag = useRef<{ angle: number; pos: number } | null>(null);
  const set = (p: Partial<DialDraft>) => setDraft({ ...d, ...p });
  const wrap = (n: number) => ((Math.round(n) % c.max) + c.max) % c.max;
  const turn = (by: number) => {
    if (solved) return;
    sfx.tap();
    set({ pos: wrap(pos + by) });
  };
  const angleOf = (e: PointerEvent) => {
    const r = svgRef.current!.getBoundingClientRect();
    return (Math.atan2(e.clientX - (r.left + r.width / 2), -(e.clientY - (r.top + r.height / 2))) * 180) / Math.PI;
  };
  const down = (e: PointerEvent) => {
    if (solved) return;
    (e.target as Element).setPointerCapture?.(e.pointerId);
    drag.current = { angle: angleOf(e), pos };
  };
  const move = (e: PointerEvent) => {
    if (!drag.current) return;
    let delta = angleOf(e) - drag.current.angle;
    if (delta > 180) delta -= 360;
    if (delta < -180) delta += 360;
    // Turning the dial clockwise brings lower numbers to the top.
    const next = wrap(drag.current.pos - delta / step);
    if (next !== pos) {
      sfx.tap();
      set({ pos: next });
    }
  };
  const up = () => (drag.current = null);
  const stop = () => {
    if (solved || seq.length >= c.count) return;
    sfx.tap();
    set({ seq: [...seq, pos] });
  };
  const full = seq.length === c.count;
  const ticks = Array.from({ length: c.max }, (_, n) => n);
  return (
    <div className="qv-dial">
      <style>{DIAL_CSS}</style>
      {c.note && <p className="qv-note">{c.note}</p>}
      <div className="qv-readout" aria-live="polite">
        <span className="qv-num">{String(pos).padStart(2, '0')}</span>
      </div>
      <svg ref={svgRef} viewBox="-110 -110 220 220" className="qv-svg" onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up} role="slider" aria-valuemin={0} aria-valuemax={c.max - 1} aria-valuenow={pos} aria-label="Vault dial">
        <circle r="106" fill="#2a2620" stroke="#5a5244" strokeWidth="6" />
        <polygon points="0,-108 -7,-94 7,-94" fill="#ffd96b" />
        <g transform={`rotate(${-pos * step})`} style={{ transition: drag.current ? 'none' : 'transform .15s' }}>
          <circle r="88" fill="#b8a77a" stroke="#6b5c3a" strokeWidth="3" />
          {ticks.map((n) => {
            const a = n * step;
            const big = n % 10 === 0;
            return (
              <g key={n} transform={`rotate(${a})`}>
                <line y1={-86} y2={big ? -72 : n % 5 === 0 ? -76 : -80} stroke="#3a2e1a" strokeWidth={big ? 2 : 1} />
                {big && (
                  <text y={-60} textAnchor="middle" fontSize="11" fontFamily="monospace" fontWeight="700" fill="#2a2010" transform={`rotate(${0} 0 -60)`}>
                    {n}
                  </text>
                )}
              </g>
            );
          })}
          {(c.worn ?? []).map((n) => (
            <circle key={n} cx={Math.sin((n * step * Math.PI) / 180) * 82} cy={-Math.cos((n * step * Math.PI) / 180) * 82} r="6" fill="#fff6c8" opacity=".6" />
          ))}
          <circle r="30" fill="#6b5c3a" />
          <rect x="-5" y="-28" width="10" height="56" rx="4" fill="#8a7650" />
        </g>
      </svg>
      <div className="qv-buttons">
        <button onClick={() => turn(-10)} disabled={solved} aria-label="Back ten">−10</button>
        <button onClick={() => turn(-1)} disabled={solved} aria-label="Back one">−1</button>
        <button className="primary" onClick={stop} disabled={solved || full}>Stop here</button>
        <button onClick={() => turn(1)} disabled={solved} aria-label="Forward one">+1</button>
        <button onClick={() => turn(10)} disabled={solved} aria-label="Forward ten">+10</button>
      </div>
      <div className="qv-seq">
        {Array.from({ length: c.count }, (_, i) => (
          <span key={i} className={`qv-chip ${seq[i] !== undefined ? 'on' : ''} ${solved ? 'ok' : ''}`}>
            {seq[i] !== undefined ? String(seq[i]).padStart(2, '0') : '··'}
          </span>
        ))}
        {!solved && seq.length > 0 && (
          <button className="ghost small" onClick={() => set({ seq: [] })}>
            Clear
          </button>
        )}
      </div>
      {!solved && (
        <button className="primary" disabled={!full} onClick={() => !submit(seq, 'The handle won\'t move. The bolts stay put.') && set({ seq: [] })}>
          {full ? 'Turn the handle' : `Stop the dial on ${c.count} numbers`}
        </button>
      )}
    </div>
  );
}

const DIAL_CSS = `
.qv-dial { display: grid; gap: 12px; justify-items: center; }
.qv-note { background: #fff59a; color: #2a2010; font: italic 15px Georgia, serif; padding: 10px 14px; transform: rotate(-2deg); box-shadow: 0 4px 10px #0006; }
.qv-readout { font: 700 34px monospace; color: #ffd96b; background: #111; padding: 2px 16px; border-radius: 8px; border: 2px solid #333; letter-spacing: 2px; }
.qv-svg { width: min(78vw, 300px); height: auto; touch-action: none; cursor: grab; user-select: none; }
.qv-buttons { display: flex; gap: 6px; width: 100%; justify-content: center; }
.qv-buttons button { flex: 1; padding: 8px 4px; max-width: 64px; }
.qv-buttons button.primary { flex: 2; max-width: 130px; }
.qv-seq { display: flex; gap: 8px; align-items: center; }
.qv-chip { font: 700 22px monospace; padding: 4px 10px; border-radius: 8px; border: 2px dashed #6b5c3a; color: #8a7650; min-width: 54px; text-align: center; }
.qv-chip.on { border-style: solid; color: #ffd96b; background: #2a2620; }
.qv-chip.ok { border-color: #7fd8a6; color: #7fd8a6; }
`;

/* ---------------- "cams" phone app ---------------- */

/** The bank's camera app on the detective's phone: every feed shared so far, live. */
function CamsApp({ ctx, save, phone }: AppProps) {
  const feeds = save.feed.slice(0, save.delivered).flatMap((e, i) => (e.k === 'beat' && e.block === 'cctv' ? [{ e, i }] : []));
  return (
    <AppScreen large="Cameras" title="Cameras" className="qv-cams">
      <style>{CCTV_CSS + CAMS_CSS}</style>
      {!feeds.length && <p className="qv-none">No camera access yet.</p>}
      {feeds.map(({ e, i }) => (
        <div key={i} className="qv-camrow">
          <Cctv entry={e} value={e.tags.cctv} index={i} live={false} done={() => {}} ctx={ctx} />
          <span className="qv-camtime">Shared {phone.timeOf(i)}</span>
        </div>
      ))}
    </AppScreen>
  );
}

const CAMS_CSS = `
.qv-cams .qv-camrow { display: grid; gap: 4px; margin-bottom: 18px; }
.qv-camtime, .qv-none { font: 12px monospace; color: #7fd8a6; text-align: center; }
.qv-none { padding: 40px 0; }
`;

function CamsIcon() {
  // Drawn to fit the shell's icon set: cream glyph, one brass accent, same safe area and stroke weight.
  return (
    <svg viewBox="0 0 60 60" aria-hidden="true">
      <rect x="10" y="17" width="5" height="18" rx="1.5" fill="#f3e7cf" opacity=".6" />
      <path d="M15 26h6l4 3" fill="none" stroke="#f3e7cf" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
      <g transform="rotate(16 34 30)">
        <rect x="20" y="22" width="26" height="14" rx="3" fill="#f3e7cf" />
        <rect x="20" y="32" width="26" height="4" rx="1.5" fill="#f0b24a" />
        <path d="M46 24.5l6-3v15l-6-3z" fill="#f3e7cf" />
        <circle cx="25.5" cy="27.5" r="2.2" fill="#e5604f" />
      </g>
    </svg>
  );
}

export default definePlugins(({ registerStoryBlock, registerEvidenceKind, registerSound, registerApp, asset }) => {
  registerStoryBlock('cctv', Cctv, { pace: () => 1500, modifiers: ['ts'], indicator: 'is pulling camera footage' });
  registerApp('cams', { name: 'Cameras', icon: CamsIcon, tint: 'linear-gradient(160deg, #3b5a4c 0%, #12221b 100%)', View: CamsApp });
  registerEvidenceKind('safedial', { logic: dialLogic, View: SafeDial, label: 'Vault dial' });
  registerSound('vault', asset('sfx/vault.mp3'));
});
