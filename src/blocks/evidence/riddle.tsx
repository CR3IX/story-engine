/**
 * Visual riddles (a scene, answer slots, optional highlighter, hideable tiles, gallery)
 * and the evidence board (pin pieces on details, Check counts right pins).
 */
import { useRef, useState, type FC, type PointerEvent as RPE } from 'react';
import type { EvidenceViewProps as ViewProps } from '../types';
import type { BoardConfig, RiddleConfig } from './logic';
import { sha256 } from '../../engine/sha256';
import { sfx } from '../../audio/audio';
import { Viewer } from '../ui/Viewer';
import { AnswerSlots, useAnswerSlots } from '../ui/AnswerSlots';
import { addStroke, drawTool, lineStroke, type DrawConfig, type Pt, type Stroke } from '../ui/draw';
import { CompareTray } from '../ui/Compare';
import { LockedBanner, useCountdown } from './v3/ui';

export const viewBox = (svg: string): [number, number] => {
  const m = /viewBox="\s*[-\d.]+\s+[-\d.]+\s+([\d.]+)\s+([\d.]+)/.exec(svg);
  return m ? [Number(m[1]), Number(m[2])] : [300, 300];
};
/** Inner markup of an <svg> string so it can sit inside another svg. */
export const inner = (svg: string) => svg.replace(/^[\s\S]*?<svg[^>]*>/, '').replace(/<\/svg>\s*$/, '');

interface SceneProps {
  svg: string;
  strokes?: Stroke[];
  drawing?: boolean;
  /** The draw tool (from the config's `draw`); default a free highlighter. */
  tool?: DrawConfig | null;
  onStroke?: (s: Stroke) => void;
  hide?: RiddleConfig['hide'];
  hidden?: number[];
  onTile?: (i: number) => void;
  overlay?: React.ReactNode;
}

/** The scene as one svg: picture, reflowing tiles, highlighter strokes. */
export function Scene({ svg, strokes = [], drawing, tool, onStroke, hide, hidden = [], onTile, overlay }: SceneProps) {
  const [w, h] = viewBox(svg);
  const ref = useRef<SVGSVGElement>(null);
  const cur = useRef<Stroke | null>(null);
  const start = useRef<Pt | null>(null);
  const [live, setLive] = useState<Stroke | null>(null);
  const line = tool?.tool === 'line';
  const pt = (e: RPE): Pt => {
    const r = ref.current!.getBoundingClientRect();
    return [Math.round(((e.clientX - r.left) / r.width) * w), Math.round(((e.clientY - r.top) / r.height) * h)];
  };
  const down = (e: RPE) => {
    if (!drawing) return;
    e.preventDefault();
    (e.currentTarget as Element).setPointerCapture?.(e.pointerId);
    const p = pt(e);
    if (line) {
      start.current = tool?.from ?? p;
      cur.current = lineStroke(start.current, p, w, h, !!tool?.ray, tool?.bounds);
    } else cur.current = p;
    setLive(cur.current);
  };
  const move = (e: RPE) => {
    if (!drawing || !cur.current) return;
    const [x, y] = pt(e);
    if (line && start.current) {
      cur.current = lineStroke(start.current, [x, y], w, h, !!tool?.ray, tool?.bounds);
      setLive(cur.current);
      return;
    }
    const s = cur.current;
    if (Math.hypot(x - s[s.length - 2], y - s[s.length - 1]) < 2) return;
    cur.current = [...s, x, y];
    setLive(cur.current);
  };
  const up = () => {
    const s = cur.current;
    const long = s && s.length >= 4 && (!line || Math.hypot(s[2] - s[0], s[3] - s[1]) >= 6);
    if (s && long) onStroke?.(s);
    cur.current = null;
    start.current = null;
    setLive(null);
  };
  const shown = hide ? hide.tiles.map((t, i) => ({ t, i })).filter(({ i }) => !hidden.includes(i)) : [];
  const points = (s: Stroke) => s.reduce((a, v, i) => a + (i % 2 ? `,${v} ` : `${v}`), '');
  const sw = Math.max(2.5, w / 110);
  return (
    <svg
      ref={ref}
      viewBox={`0 0 ${w} ${h}`}
      className={`scene ${drawing ? 'drawing' : ''}`}
      onPointerDown={down}
      onPointerMove={move}
      onPointerUp={up}
      onPointerCancel={up}
      role="img"
    >
      <g dangerouslySetInnerHTML={{ __html: inner(svg) }} />
      {hide &&
        shown.map(({ t, i }, k) => {
          const { x, y, cols, cell, gap } = hide.grid;
          const tx = x + (k % cols) * (cell + gap);
          const ty = y + Math.floor(k / cols) * (cell + gap);
          return (
            <g
              key={i}
              transform={`translate(${tx},${ty})`}
              onClick={() => !drawing && onTile?.(i)}
              style={{ cursor: 'pointer' }}
            >
              <g dangerouslySetInnerHTML={{ __html: t }} />
              <rect width={cell} height={cell} fill="transparent" />
            </g>
          );
        })}
      {overlay}
      <g pointerEvents="none" fill="none" stroke="#ff5b4d" strokeWidth={line ? sw * 0.7 : sw} strokeLinecap="round" strokeLinejoin="round" opacity={0.8}>
        {strokes.map((s, i) => (
          <polyline key={i} points={points(s)} />
        ))}
        {live && <polyline points={points(live)} />}
      </g>
      {line && tool?.from && (drawing || strokes.length > 0) && (
        <circle pointerEvents="none" cx={tool.from[0]} cy={tool.from[1]} r={sw * 1.6} fill="#ff5b4d" stroke="#fff" strokeWidth={sw * 0.5} />
      )}
    </svg>
  );
}

interface RiddleDraft {
  text?: string;
  strokes?: Stroke[];
  hidden?: number[];
}

export const riddleKeys = (c: { format?: string; keys?: 'digits' | 'letters' }) =>
  c.keys ?? (/^[\s_:./-]*$/.test(c.format ?? '') && /:/.test(c.format ?? '') ? 'digits' : 'letters');

export const RiddleView: FC<ViewProps<RiddleConfig>> = ({ evidence, solved, answer, draft, setDraft, submit, mode, lockedFor, attempts }) => {
  const c = evidence.config;
  const d: RiddleDraft = draft && typeof draft === 'object' ? (draft as RiddleDraft) : {};
  const format = c.format ?? '_ _ _ _ _';
  const keys = riddleKeys(c);
  const { fmt } = useAnswerSlots(format, keys);
  const text = solved ? String(answer ?? '') : (d.text ?? '');
  const [drawing, setDrawing] = useState(false);
  const [zoom, setZoom] = useState<string | null>(null);
  const [view, setView] = useState(0);
  const tool = drawTool(c.draw);
  const set = (p: Partial<RiddleDraft>) => setDraft({ ...d, ...p });
  // A lockout (config tries / cooldown) says so and counts down, like a phone's passcode screen: never a dead button.
  const secs = useCountdown(lockedFor);
  const locked = secs > 0 && !solved;
  const tryIt = () => {
    if (text.length < fmt.count || locked) return;
    const fb = c.feedback?.[text];
    submit(text, fb);
  };
  const views = c.variants?.length ? [{ label: c.sceneLabel ?? 'As sent', svg: c.scene ?? '' }, ...c.variants] : null;
  const scene = (solved && c.reveal) || (views ? views[Math.min(view, views.length - 1)].svg : c.scene) || '';
  const sceneEl = (
    <Scene
      svg={scene}
      strokes={d.strokes}
      drawing={drawing}
      tool={tool}
      onStroke={(s) => set({ strokes: addStroke(d.strokes ?? [], s, tool?.max) })}
      hide={c.hide}
      hidden={d.hidden}
      onTile={(i) => {
        sfx.tap();
        set({ hidden: [...(d.hidden ?? []), i] });
      }}
    />
  );
  return (
    <div className="riddle">
      {c.hide && !solved && <p className="tiphint">Tap a post to hide it; the others move up to fill the gap. Use Whole page to see the grid at once.</p>}
      {views && !(solved && c.reveal) && (
        <div className="segmented" role="tablist">
          {views.map((v, i) => (
            <button key={i} role="tab" aria-selected={i === view} className={i === view ? 'on' : ''} onClick={() => setView(i)}>
              {v.label}
            </button>
          ))}
        </div>
      )}
      <div className="scenebox">{sceneEl}</div>
      <SceneTools
        scene={scene}
        tool={tool}
        drawing={drawing}
        setDrawing={setDrawing}
        strokes={d.strokes}
        setStrokes={(strokes) => set({ strokes })}
        onZoom={setZoom}
      />
      {c.compare && <CompareTray config={c.compare} scene={c.scene} />}
      {c.hide && (
        <div className="hiddenrow">
          {(d.hidden ?? []).length === 0 ? null : (
            <>
              <span className="muted">Hidden (tap to bring back):</span>
              {(d.hidden ?? []).map((i) => (
                <button
                  key={i}
                  className="tilechip"
                  onClick={() => set({ hidden: (d.hidden ?? []).filter((x) => x !== i) })}
                  aria-label={`Bring back post ${i + 1}`}
                >
                  <svg viewBox={`0 0 ${c.hide!.grid.cell} ${c.hide!.grid.cell}`} dangerouslySetInnerHTML={{ __html: c.hide!.tiles[i] }} />
                </button>
              ))}
            </>
          )}
        </div>
      )}
      {c.gallery && (
        <div className="gallery">
          {c.gallery.map((g, i) => (
            <button key={i} className="galleryitem" onClick={() => setZoom(`g${i}`)} aria-label={`Open ${g.label}`}>
              <span className="art" dangerouslySetInnerHTML={{ __html: g.svg }} />
              <span className="muted">{g.label}</span>
            </button>
          ))}
        </div>
      )}
      {/* On a visual board the shell shows the rule cards. */}
      {!mode && <RuleCards />}
      <AnswerSlots format={format} keys={keys} value={text} onChange={(v) => set({ text: v })} onSubmit={tryIt} solved={solved} resetKey={attempts} />
      {locked && <LockedBanner seconds={secs} line={(c as { cooldownLine?: string }).cooldownLine} />}
      {!solved && (
        <button className="primary" disabled={text.length < fmt.count || locked} onClick={tryIt}>
          {locked ? `Look again in ${secs}s` : 'Check answer'}
        </button>
      )}
      {zoom && (
        <Viewer title={evidence.title} onClose={() => setZoom(null)} start={zoom === 'whole' ? 0 : 1}>
          {zoom === 'scene' || zoom === 'whole' ? sceneEl : <span className="art" dangerouslySetInnerHTML={{ __html: c.gallery![Number(zoom.slice(1))].svg }} />}
        </Viewer>
      )}
    </div>
  );
};

export const RuleCards = () => (
  <p className="rulecards">
    <span>Not all details will be important.</span>
    <span>Finding the answer may require multiple steps.</span>
  </p>
);

/** Zoom, Whole page and the draw tool's buttons under a scene. Shared by scene-based kinds. */
export function SceneTools({
  scene,
  tool,
  drawing,
  setDrawing,
  strokes,
  setStrokes,
  onZoom,
  children,
}: {
  scene: string;
  tool: DrawConfig | null;
  drawing: boolean;
  setDrawing(on: boolean): void;
  strokes?: Stroke[];
  setStrokes(s: Stroke[]): void;
  onZoom(which: 'scene' | 'whole'): void;
  children?: React.ReactNode;
}) {
  const label = tool?.label ?? (tool?.tool === 'line' ? (tool.ray ? 'Draw a line' : 'Ruler') : 'Draw');
  return (
    <div className="scenetools">
      <button className="ghost" onClick={() => onZoom('scene')}>Zoom</button>
      {viewBox(scene)[1] > viewBox(scene)[0] * 1.8 && (
        <button className="ghost" onClick={() => onZoom('whole')}>Whole page</button>
      )}
      {tool && (
        <>
          <button className={drawing ? 'primary' : 'ghost'} onClick={() => setDrawing(!drawing)} aria-pressed={drawing}>
            {drawing ? `${label}: on` : label}
          </button>
          {(strokes?.length ?? 0) > 0 && (
            <>
              <button className="ghost" onClick={() => setStrokes((strokes ?? []).slice(0, -1))}>Undo</button>
              <button className="ghost" onClick={() => setStrokes([])}>Clear</button>
            </>
          )}
          {drawing && tool.tool === 'line' && (
            <span className="muted">{tool.from ? (tool.ray ? 'Drag from the dot: the line runs to the wall.' : 'Drag from the dot.') : 'Drag to draw a straight line.'}</span>
          )}
        </>
      )}
      {children}
    </div>
  );
}

/* ---------- evidence board ---------- */

interface BoardDraft {
  pins?: Record<string, string>; // piece -> card.detail
  fails?: number;
  last?: number;
}

export const BoardView: FC<ViewProps<BoardConfig>> = ({ evidence, solved, answer, draft, setDraft, submit, clues }) => {
  const c = evidence.config;
  const d: BoardDraft = draft && typeof draft === 'object' ? (draft as BoardDraft) : {};
  const pins: Record<string, string> = solved ? ((answer as Record<string, string>) ?? {}) : (d.pins ?? {});
  const [card, setCard] = useState(c.cards[0].id);
  const [sel, setSel] = useState<string | null>(null);
  const [zoom, setZoom] = useState(false);
  const set = (p: Partial<BoardDraft>) => setDraft({ ...d, ...p });
  const byId = Object.fromEntries(clues.map((p) => [p.id, p]));
  const tray = c.clues;
  const num = (p: string) => tray.indexOf(p) + 1;
  const right = (p: string) => !!pins[p] && sha256(`pin:${evidence.id}:${p}@${pins[p]}`) === c.pinHashes[p];
  const fails = d.fails ?? 0;
  const ticked = (cardId: string) => {
    if (solved) return true;
    if (fails < (c.ticksAfter ?? 2)) return false;
    const here = tray.filter((p) => pins[p]?.startsWith(`${cardId}.`));
    return here.length > 0 && here.every(right);
  };
  const tapDetail = (at: string) => {
    if (solved) return;
    const occupant = tray.find((p) => pins[p] === at);
    if (sel) {
      sfx.tap();
      const next = { ...pins };
      if (occupant) delete next[occupant];
      next[sel] = at;
      set({ pins: next, last: undefined });
      setSel(null);
    } else if (occupant) {
      sfx.tap();
      const next = { ...pins };
      delete next[occupant];
      set({ pins: next, last: undefined });
      setSel(occupant);
    }
  };
  const all = tray.every((p) => pins[p]);
  const check = () => {
    const n = tray.filter(right).length;
    if (n === tray.length) {
      submit(pins);
      return;
    }
    set({ fails: fails + 1, last: n });
    submit(pins, `${n} of ${tray.length} are where they belong.`);
  };
  const cur = c.cards.find((x) => x.id === card)!;
  const [w, h] = viewBox(cur.svg);
  const overlay = (
    <g>
      {cur.details.map((dt) => {
        const at = `${cur.id}.${dt.id}`;
        const occupant = tray.find((p) => pins[p] === at);
        return (
          <g key={dt.id} data-detail={dt.id} onClick={() => tapDetail(at)} style={{ cursor: sel || occupant ? 'pointer' : 'default' }}>
            <rect
              x={dt.x}
              y={dt.y}
              width={dt.w}
              height={dt.h}
              rx={6}
              fill="transparent"
              stroke={sel ? '#f4c24f' : 'none'}
              strokeWidth={1.5}
              strokeDasharray="4 3"
            />
            {occupant && (
              <g transform={`translate(${dt.x + dt.w - 4},${dt.y + 4})`} pointerEvents="none">
                <circle r={9} fill="#ff5b4d" stroke="#241820" strokeWidth={1.5} />
                <text y={4.5} textAnchor="middle" fontSize={12} fontWeight={700} fill="#fff" fontFamily="system-ui, sans-serif">
                  {num(occupant)}
                </text>
              </g>
            )}
          </g>
        );
      })}
    </g>
  );
  const sceneEl = <Scene svg={cur.svg} overlay={overlay} />;
  return (
    <div className="pinboard">
      {c.question && <div className="boardq art" dangerouslySetInnerHTML={{ __html: c.question }} />}
      <p className="rulecards">
        <span>Pin each clue on the one thing in these pictures that it explains. One clue per thing.</span>
        <span>Not all details will be important.</span>
      </p>
      <div className="cardtabs" role="tablist">
        {c.cards.map((x) => (
          <button key={x.id} role="tab" aria-selected={x.id === card} className={x.id === card ? 'tab on' : 'tab'} onClick={() => setCard(x.id)}>
            {x.title}
            {ticked(x.id) ? ' ✓' : ''}
          </button>
        ))}
      </div>
      <div className="scenebox" style={{ aspectRatio: `${w} / ${h}` }}>
        {sceneEl}
      </div>
      <div className="scenetools">
        <button className="ghost" onClick={() => setZoom(true)}>Zoom</button>
        <span className="muted">{sel ? `Now tap the detail that clue ${num(sel)} explains.` : 'Tap a clue, then a detail.'}</span>
      </div>
      <div className="tray">
        {tray.map((p) => {
          const piece = byId[p];
          const at = pins[p];
          return (
            <button
              key={p}
              className={`ptile ${sel === p ? 'sel' : ''} ${at ? 'pinned' : ''}`}
              disabled={solved}
              onClick={() => {
                sfx.tap();
                setSel(sel === p ? null : p);
              }}
              aria-pressed={sel === p}
            >
              <span className="tilenum">{num(p)}</span>
              <span className="art" dangerouslySetInnerHTML={{ __html: c.tiles[p] ?? '' }} />
              <span className="tilecap">{piece?.title ?? p}</span>
              {at && <span className="tileat">on {c.cards.find((x) => at.startsWith(`${x.id}.`))?.title}</span>}
            </button>
          );
        })}
      </div>
      {!solved && (
        <button className="primary" disabled={!all} onClick={check}>
          {all ? 'Check the board' : `Pin all ${tray.length} clues to check`}
        </button>
      )}
      {zoom && (
        <Viewer title={cur.title} onClose={() => setZoom(false)} start={1}>
          {sceneEl}
        </Viewer>
      )}
    </div>
  );
};
