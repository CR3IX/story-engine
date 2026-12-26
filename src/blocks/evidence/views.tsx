/**
 * UI side of the core evidence kinds. Each view gets the evidence, a draft it can keep,
 * and submit(), which returns whether the answer was right.
 */
import { useEffect, useMemo, useRef, useState, type FC } from 'react';
import type { AssembleConfig, CodeConfig, OrderConfig, PatternConfig, PickConfig } from './logic';
import type { EvidenceViewProps as ViewProps } from '../types';
import { sfx } from '../../audio/audio';
import { Scene, SceneTools, RuleCards, viewBox } from './riddle';
import { addStroke, drawTool, regionCenter, regionPoints, type Region, type Stroke } from '../ui/draw';
import { CompareTray } from '../ui/Compare';
import { Viewer } from '../ui/Viewer';

const Svg = ({ markup, className }: { markup: string; className?: string }) => (
  <span className={`art ${className ?? ''}`} dangerouslySetInnerHTML={{ __html: markup }} />
);

/* ---------- code: wheels or keypad ---------- */
export const CodeView: FC<ViewProps<CodeConfig>> = ({ evidence, solved, answer, draft, setDraft, submit }) => {
  const { length, charset = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ' } = evidence.config;
  const chars = [...charset];
  const layout = evidence.config.layout ?? (chars.length <= 12 ? 'wheels' : 'keys');
  const value: string[] = solved
    ? (answer as string[])
    : Array.isArray(draft) && draft.length === length
      ? (draft as string[])
      : layout === 'wheels'
        ? Array(length).fill(chars[0])
        : Array(length).fill('');
  const filled = value.filter(Boolean).length;
  const set = (v: string[]) => setDraft(v);
  if (layout === 'wheels') {
    const spin = (i: number, d: number) => {
      sfx.tap();
      const v = [...value];
      v[i] = chars[(chars.indexOf(v[i]) + d + chars.length) % chars.length];
      set(v);
    };
    return (
      <div className="code">
        <div className="wheels">
          {value.map((c, i) => (
            <div className="wheel" key={i}>
              <button aria-label={`Slot ${i + 1} up`} disabled={solved} onClick={() => spin(i, -1)}>▲</button>
              <output aria-live="polite">{c}</output>
              <button aria-label={`Slot ${i + 1} down`} disabled={solved} onClick={() => spin(i, 1)}>▼</button>
            </div>
          ))}
        </div>
        {!solved && <button className="primary" onClick={() => submit(value)}>Try this code</button>}
      </div>
    );
  }
  const press = (c: string) => {
    sfx.tap();
    const v = [...value];
    const i = v.indexOf('');
    if (i < 0) return;
    v[i] = c;
    set(v);
    if (i === length - 1 && !submit(v)) set(Array(length).fill(''));
  };
  const back = () => {
    const v = [...value];
    const i = v.indexOf('');
    v[(i < 0 ? length : i) - 1] = '';
    set(v);
  };
  return (
    <div className="code">
      <div className="slots">
        {value.map((c, i) => (
          <span key={i} className={`slot ${c ? 'on' : ''}`}>{c}</span>
        ))}
      </div>
      {!solved && (
        <div className="keys" style={{ gridTemplateColumns: `repeat(${Math.min(chars.length, 7)}, minmax(0,1fr))` }}>
          {chars.map((c) => (
            <button key={c} onClick={() => press(c)}>{c}</button>
          ))}
          <button className="wide" onClick={back} disabled={!filled} aria-label="Delete">⌫</button>
        </div>
      )}
    </div>
  );
};

/* ---------- pattern: draw a path through a dot grid ---------- */
export const PatternView: FC<ViewProps<PatternConfig>> = ({ evidence, solved, answer, submit }) => {
  const { rows, cols, smudges = [], minDots = 4 } = evidence.config;
  const W = 300;
  const gap = W / cols;
  const H = gap * rows;
  const dot = (i: number) => [gap / 2 + (i % cols) * gap, gap / 2 + Math.floor(i / cols) * gap];
  const [path, setPathState] = useState<number[]>(solved ? (answer as number[]) : []);
  // Pointer events can outrun React renders, so the live path is kept in a ref too.
  const pathRef = useRef<number[]>(path);
  const setPath = (next: number[] | ((old: number[]) => number[])) => {
    pathRef.current = typeof next === 'function' ? next(pathRef.current) : next;
    setPathState(pathRef.current);
  };
  const [finger, setFinger] = useState<[number, number] | null>(null);
  const [bad, setBad] = useState(false);
  const svg = useRef<SVGSVGElement>(null);
  const drawing = useRef(false);

  const pos = (e: React.PointerEvent): [number, number] => {
    const r = svg.current!.getBoundingClientRect();
    return [((e.clientX - r.left) / r.width) * W, ((e.clientY - r.top) / r.height) * H];
  };
  const hit = ([x, y]: [number, number]) => {
    for (let i = 0; i < rows * cols; i++) {
      const [cx, cy] = dot(i);
      if ((x - cx) ** 2 + (y - cy) ** 2 < (gap * 0.32) ** 2) return i;
    }
    return -1;
  };
  const add = (p: number[], i: number) => {
    if (i < 0 || p.includes(i)) return p;
    const next = [...p];
    const last = p[p.length - 1];
    if (last !== undefined) {
      // Passing straight over a dot picks it up, like a real lock screen.
      const [r1, c1, r2, c2] = [Math.floor(last / cols), last % cols, Math.floor(i / cols), i % cols];
      const dr = r2 - r1, dc = c2 - c1;
      const steps = Math.max(Math.abs(dr), Math.abs(dc));
      if (steps > 1 && (dr === 0 || dc === 0 || Math.abs(dr) === Math.abs(dc))) {
        for (let s = 1; s < steps; s++) {
          const m = (r1 + (dr / steps) * s) * cols + (c1 + (dc / steps) * s);
          if (!next.includes(m)) next.push(m);
        }
      }
    }
    next.push(i);
    sfx.tap();
    return next;
  };
  const down = (e: React.PointerEvent) => {
    if (solved) return;
    drawing.current = true;
    svg.current?.setPointerCapture(e.pointerId);
    setBad(false);
    const p = pos(e);
    setPath(add([], hit(p)));
    setFinger(p);
  };
  const move = (e: React.PointerEvent) => {
    if (!drawing.current) return;
    const p = pos(e);
    setFinger(p);
    setPath((old) => add(old, hit(p)));
  };
  const up = () => {
    if (!drawing.current) return;
    drawing.current = false;
    setFinger(null);
    const drawn = pathRef.current;
    if (drawn.length < minDots) {
      setPath([]);
      return;
    }
    if (!submit(drawn)) {
      setBad(true);
      setTimeout(() => {
        setPath([]);
        setBad(false);
      }, 700);
    }
  };
  const pts = path.map((i) => dot(i).join(',')).join(' ');
  return (
    <div className={`pattern ${bad ? 'shake' : ''} ${solved ? 'done' : ''}`}>
      <svg
        ref={svg}
        viewBox={`0 0 ${W} ${H}`}
        onPointerDown={down}
        onPointerMove={move}
        onPointerUp={up}
        onPointerCancel={up}
        role="img"
        aria-label={`A ${rows} by ${cols} grid of dots. Draw a path through them.`}
      >
        {smudges.map((i) => {
          const [x, y] = dot(i);
          return <ellipse key={`s${i}`} cx={x + 3} cy={y + 2} rx={gap * 0.27} ry={gap * 0.21} className="smudge" />;
        })}
        {path.length > 0 && <polyline points={finger ? `${pts} ${finger.join(',')}` : pts} className="trail" />}
        {Array.from({ length: rows * cols }, (_, i) => {
          const [x, y] = dot(i);
          return <circle key={i} cx={x} cy={y} r={path.includes(i) ? 13 : 9} className={path.includes(i) ? 'dot on' : 'dot'} />;
        })}
      </svg>
      <p className="tip">{solved ? 'Unlocked.' : 'Drag your finger from dot to dot, then let go.'}</p>
    </div>
  );
};

/* ---------- order: tap items in sequence ---------- */
export const OrderView: FC<ViewProps<OrderConfig>> = ({ evidence, solved, answer, draft, setDraft, submit }) => {
  const { items, columns = 2 } = evidence.config;
  const order: string[] = solved ? (answer as string[]) : Array.isArray(draft) ? (draft as string[]) : [];
  const [bad, setBad] = useState(false);
  const tap = (id: string) => {
    if (solved) return;
    sfx.tap();
    setBad(false);
    setDraft(order.includes(id) ? order.filter((x) => x !== id) : [...order, id]);
  };
  const full = order.length === items.length;
  return (
    <div className={`order ${bad ? 'shake' : ''}`}>
      <div className="tiles" style={{ gridTemplateColumns: `repeat(${columns}, minmax(0,1fr))` }}>
        {items.map((it) => {
          const n = order.indexOf(it.id) + 1;
          return (
            <button key={it.id} className={`tile ${n ? 'on' : ''}`} onClick={() => tap(it.id)} aria-label={`${it.label ?? 'Item'}${n ? `, position ${n}` : ''}`}>
              {it.svg && <Svg markup={it.svg} />}
              {it.label && <span className="label">{it.label}</span>}
              <span className="badge">{n || ''}</span>
            </button>
          );
        })}
      </div>
      {!solved && (
        <div className="row">
          <button onClick={() => setDraft([])} disabled={!order.length}>Clear</button>
          <button
            className="primary"
            disabled={!full}
            onClick={() => {
              if (!submit(order)) setBad(true);
            }}
          >
            {full ? 'Check order' : `Tap ${items.length - order.length} more`}
          </button>
        </div>
      )}
    </div>
  );
};

/* ---------- pick: choose the right one(s), as picture tiles or parts of a scene ---------- */
export const PickView: FC<ViewProps<PickConfig>> = (props) => (props.evidence.config.scene !== undefined ? <ScenePick {...props} /> : <TilePick {...props} />);

const TilePick: FC<ViewProps<PickConfig>> = ({ evidence, solved, answer, draft, setDraft, submit }) => {
  const { count = 1, columns = 3 } = evidence.config;
  const items = evidence.config.items ?? [];
  const sel: string[] = solved ? (answer as string[]) : Array.isArray(draft) ? (draft as string[]) : [];
  const [bad, setBad] = useState<string[]>([]);
  const tap = (id: string) => {
    if (solved) return;
    sfx.tap();
    if (count === 1) return setDraft([id]);
    setDraft(sel.includes(id) ? sel.filter((x) => x !== id) : sel.length < count ? [...sel, id] : sel);
  };
  const go = () => {
    const wrongOne = items.find((i) => sel.includes(i.id) && i.response)?.response;
    if (!submit(sel, wrongOne)) {
      setBad((b) => [...b, ...sel]);
      setDraft([]);
    }
  };
  return (
    <div className="pick">
      <div className="tiles" style={{ gridTemplateColumns: `repeat(${columns}, minmax(0,1fr))` }}>
        {items.map((it) => (
          <button
            key={it.id}
            className={`tile ${sel.includes(it.id) ? 'on' : ''} ${bad.includes(it.id) && !sel.includes(it.id) ? 'tried' : ''}`}
            onClick={() => tap(it.id)}
            aria-pressed={sel.includes(it.id)}
            aria-label={it.label}
          >
            {it.svg && <Svg markup={it.svg} />}
            {it.label && !it.svg && <span className="label">{it.label}</span>}
          </button>
        ))}
      </div>
      {!solved && (
        <button className="primary" disabled={sel.length !== count} onClick={go}>
          {sel.length === count ? 'Choose' : count === 1 ? 'Tap one' : `Pick ${count - sel.length} more`}
        </button>
      )}
    </div>
  );
};

interface ScenePickDraft {
  sel?: string[];
  strokes?: Stroke[];
}

/** One region as an SVG shape (hit area and marker). */
function Shape({ region: r, ...rest }: { region: Region; [k: string]: unknown }) {
  const p = rest as any;
  if (r.r !== undefined) return <circle cx={r.cx} cy={r.cy} r={r.r} {...p} />;
  const pts = regionPoints(r);
  if (pts.length > 2) return <polygon points={pts.map((q) => q.join(',')).join(' ')} {...p} />;
  return <rect x={r.x} y={r.y} width={r.w} height={r.h} rx={Math.min(6, (r.w ?? 0) / 4, (r.h ?? 0) / 4)} {...p} />;
}

const ScenePick: FC<ViewProps<PickConfig>> = ({ evidence, solved, answer, draft, setDraft, submit }) => {
  const c = evidence.config;
  const count = c.count ?? 1;
  const regions = c.regions ?? [];
  const d: ScenePickDraft = draft && typeof draft === 'object' && !Array.isArray(draft) ? (draft as ScenePickDraft) : {};
  const sel: string[] = solved ? ((answer as string[]) ?? []) : (d.sel ?? []);
  const set = (p: Partial<ScenePickDraft>) => setDraft({ ...d, ...p });
  const [drawing, setDrawing] = useState(false);
  const [zoom, setZoom] = useState<'scene' | 'whole' | null>(null);
  const tool = drawTool(c.draw);
  const scene = c.scene ?? '';
  const [w] = viewBox(scene);
  const tap = (id: string) => {
    if (solved || drawing) return;
    sfx.tap();
    if (count === 1) return set({ sel: [id] });
    set({ sel: sel.includes(id) ? sel.filter((x) => x !== id) : sel.length < count ? [...sel, id] : sel });
  };
  const go = () => {
    const wrongOne = regions.find((r) => sel.includes(r.id) && r.response)?.response;
    if (!submit(sel, wrongOne)) set({ sel: [] });
  };
  const mark = Math.max(9, w / 26);
  const overlay = (
    <g className="regions">
      {regions.map((r) => {
        const on = sel.includes(r.id);
        // The pick number sits on the region's top-right corner, so it never hides what was picked.
        const pts = regionPoints(r);
        const [mx, my] =
          r.r !== undefined
            ? [(r.cx ?? 0) + r.r * 0.75, (r.cy ?? 0) - r.r * 0.75]
            : pts.length
              ? [Math.max(...pts.map((q) => q[0])), Math.min(...pts.map((q) => q[1]))]
              : [(r.x ?? 0) + (r.w ?? 0), r.y ?? 0];
        return (
          <g key={r.id} data-region={r.id} onClick={() => tap(r.id)} style={{ cursor: solved ? 'default' : 'pointer' }} role="button" aria-label={r.label ?? r.id} aria-pressed={on}>
            <Shape
              region={r}
              fill={on ? '#f4c24f33' : 'transparent'}
              stroke={on ? '#f4c24f' : c.outline ? '#ffffff88' : 'none'}
              strokeWidth={on ? mark / 4 : mark / 8}
              strokeDasharray={on ? undefined : `${mark / 3} ${mark / 4}`}
            />
            {on && (
              <g pointerEvents="none" transform={`translate(${mx},${my})`}>
                <circle r={mark * 0.5} fill="#f4c24f" stroke="#241820" strokeWidth={mark / 8} />
                <text y={mark * 0.2} textAnchor="middle" fontSize={mark * 0.58} fontWeight={800} fill="#241820" fontFamily="system-ui, sans-serif">
                  {sel.indexOf(r.id) + 1}
                </text>
              </g>
            )}
          </g>
        );
      })}
    </g>
  );
  const sceneEl = (
    <Scene
      svg={scene}
      overlay={overlay}
      strokes={d.strokes}
      drawing={drawing}
      tool={tool}
      onStroke={(s) => set({ strokes: addStroke(d.strokes ?? [], s, tool?.max) })}
    />
  );
  return (
    <div className="riddle pick scenepick">
      <div className="scenebox">{sceneEl}</div>
      <SceneTools scene={scene} tool={tool} drawing={drawing} setDrawing={setDrawing} strokes={d.strokes} setStrokes={(strokes) => set({ strokes })} onZoom={setZoom}>
        {!solved && sel.length > 0 && (
          <button className="ghost" onClick={() => set({ sel: [] })}>
            Clear picks
          </button>
        )}
      </SceneTools>
      {c.compare && <CompareTray config={c.compare} scene={scene} />}
      <RuleCards />
      {!solved && (
        <button className="primary" disabled={sel.length !== count} onClick={go}>
          {sel.length === count ? 'Choose' : count === 1 ? 'Tap one' : `Find ${count}: ${count - sel.length} to go`}
        </button>
      )}
      {zoom && (
        <Viewer title={evidence.title} onClose={() => setZoom(null)} start={zoom === 'whole' ? 0 : 1}>
          {sceneEl}
        </Viewer>
      )}
    </div>
  );
};

/* ---------- assemble: place clues into slots (the usual meta) ---------- */
export const AssembleView: FC<ViewProps<AssembleConfig>> = ({ evidence, solved, answer, draft, setDraft, submit, clues }) => {
  const { slots } = evidence.config;
  const filled: (string | null)[] = solved
    ? (answer as string[])
    : Array.isArray(draft) && draft.length === slots.length
      ? (draft as (string | null)[])
      : Array(slots.length).fill(null);
  const [held, setHeld] = useState<string | null>(null);
  const [bad, setBad] = useState(false);
  const byId = useMemo(() => Object.fromEntries(clues.map((p) => [p.id, p])), [clues]);
  useEffect(() => setBad(false), [draft]);
  const place = (slot: number) => {
    if (solved) return;
    sfx.tap();
    const v = [...filled];
    if (held) {
      const prev = v.indexOf(held);
      if (prev >= 0) v[prev] = null;
      v[slot] = held;
      setHeld(null);
    } else {
      v[slot] = null;
    }
    setDraft(v);
  };
  const pick = (id: string) => {
    if (solved) return;
    sfx.tap();
    const empty = filled.indexOf(null);
    if (!filled.includes(id) && empty >= 0 && held === null) {
      const v = [...filled];
      v[empty] = id;
      setDraft(v);
    } else setHeld(held === id ? null : id);
  };
  const full = filled.every(Boolean);
  return (
    <div className={`assemble ${bad ? 'shake' : ''}`}>
      <div className="slotlist">
        {slots.map((s, i) => (
          <button key={s.id} className={`aslot ${filled[i] ? 'on' : ''} ${held ? 'target' : ''}`} onClick={() => place(i)}>
            <span className="slabel">{s.label}</span>
            <span className="sval">{filled[i] ? byId[filled[i]!]?.title : 'Empty'}</span>
          </button>
        ))}
      </div>
      {!solved && (
        <>
          <p className="tip">{held ? 'Now tap a slot to place it.' : 'Tap a clue to drop it in the next empty slot. Tap a slot to empty it.'}</p>
          <div className="pool">
            {clues.map((p) => (
              <button key={p.id} className={`chip ${filled.includes(p.id) ? 'used' : ''} ${held === p.id ? 'held' : ''}`} onClick={() => pick(p.id)}>
                {p.title}
              </button>
            ))}
          </div>
          <button className="primary" disabled={!full} onClick={() => !submit(filled) && setBad(true)}>
            {full ? 'Crack the case' : 'Fill every slot'}
          </button>
        </>
      )}
    </div>
  );
};

