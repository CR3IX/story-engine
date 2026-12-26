/**
 * Pure geometry for the draw layer over a scene (no UI): which tool a config asks for,
 * straight lines and rays clipped to the scene, and region hit tests for scene picks.
 * Shared by every evidence kind that shows a scene (riddle, pick, board) and offered to plug-ins.
 */

export type Pt = [number, number];
/** One stroke: x0,y0,x1,y1,... in scene units. */
export type Stroke = number[];

/**
 * The draw layer's settings in a config (`draw`).
 * - `true`: a free finger highlighter.
 * - `{ tool: 'line' }`: drag to draw a straight line between two points.
 * - `{ tool: 'line', from: [x, y] }`: every line starts at that anchor (e.g. a camera, a lamp).
 * - `ray: true`: the line runs on from its start, through the finger, to the edge of the scene (a sightline).
 * - `max`: how many lines stay; drawing one more removes the oldest.
 */
export interface DrawConfig {
  tool?: 'free' | 'line';
  from?: Pt;
  ray?: boolean;
  max?: number;
  /** Rays stop at this box [x, y, w, h] instead of the scene's edge (e.g. the walls of a plan). */
  bounds?: [number, number, number, number];
  /** Button label; default "Draw" (free) or "Line" (line). */
  label?: string;
}

export function drawTool(d: boolean | DrawConfig | undefined): Required<Pick<DrawConfig, 'tool' | 'ray'>> & DrawConfig | null {
  if (!d) return null;
  if (d === true) return { tool: 'free', ray: false };
  const tool = d.tool ?? (d.from || d.ray ? 'line' : 'free');
  return { ...d, tool, ray: !!d.ray };
}

/**
 * The point where a ray from `a` through `b` leaves the box [0, w] x [0, h].
 * If `a` and `b` coincide, returns `a`.
 */
export function rayToEdge(a: Pt, b: Pt, w: number, h: number, x0 = 0, y0 = 0): Pt {
  const dx = b[0] - a[0];
  const dy = b[1] - a[1];
  if (!dx && !dy) return a;
  let t = Infinity;
  if (dx > 0) t = Math.min(t, (x0 + w - a[0]) / dx);
  if (dx < 0) t = Math.min(t, (x0 - a[0]) / dx);
  if (dy > 0) t = Math.min(t, (y0 + h - a[1]) / dy);
  if (dy < 0) t = Math.min(t, (y0 - a[1]) / dy);
  if (!Number.isFinite(t) || t < 0) return a;
  return [Math.round((a[0] + dx * t) * 10) / 10, Math.round((a[1] + dy * t) * 10) / 10];
}

/**
 * A straight stroke for the line tool: from the anchor (or press point) to the finger, run on to the edge
 * (of the scene, or of `bounds` [x, y, w, h]) for rays.
 */
export function lineStroke(start: Pt, finger: Pt, w: number, h: number, ray: boolean, bounds?: [number, number, number, number]): Stroke {
  const end = ray ? (bounds ? rayToEdge(start, finger, bounds[2], bounds[3], bounds[0], bounds[1]) : rayToEdge(start, finger, w, h)) : finger;
  return [start[0], start[1], end[0], end[1]];
}

/** Adds a stroke, keeping at most `max` (oldest dropped). */
export function addStroke(strokes: Stroke[], s: Stroke, max?: number): Stroke[] {
  const next = [...strokes, s];
  return max && max > 0 ? next.slice(-max) : next;
}

/** A tappable part of a scene, in scene units: a rectangle, a circle, or a polygon. */
export interface Region {
  id: string;
  label?: string;
  x?: number;
  y?: number;
  w?: number;
  h?: number;
  cx?: number;
  cy?: number;
  r?: number;
  /** Polygon points "x,y x,y ..." or [[x,y], ...]. */
  points?: string | Pt[];
  /** Said when a wrong pick includes this region. Never the answer. */
  response?: string;
}

export function regionPoints(r: Region): Pt[] {
  if (!r.points) return [];
  if (Array.isArray(r.points)) return r.points;
  return r.points
    .trim()
    .split(/\s+/)
    .map((p) => p.split(',').map(Number) as Pt);
}

/** Centre of a region (for its marker). */
export function regionCenter(r: Region): Pt {
  if (r.r !== undefined) return [r.cx ?? 0, r.cy ?? 0];
  const pts = regionPoints(r);
  if (pts.length) return [pts.reduce((a, p) => a + p[0], 0) / pts.length, pts.reduce((a, p) => a + p[1], 0) / pts.length];
  return [(r.x ?? 0) + (r.w ?? 0) / 2, (r.y ?? 0) + (r.h ?? 0) / 2];
}

/** Whether a scene point falls inside a region. */
export function inRegion(r: Region, [x, y]: Pt): boolean {
  if (r.r !== undefined) return (x - (r.cx ?? 0)) ** 2 + (y - (r.cy ?? 0)) ** 2 <= r.r ** 2;
  const pts = regionPoints(r);
  if (pts.length > 2) {
    let inside = false;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const [xi, yi] = pts[i];
      const [xj, yj] = pts[j];
      if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) inside = !inside;
    }
    return inside;
  }
  return x >= (r.x ?? 0) && x <= (r.x ?? 0) + (r.w ?? 0) && y >= (r.y ?? 0) && y <= (r.y ?? 0) + (r.h ?? 0);
}

/** Problems with a region list (for a kind's config check). */
export function checkRegions(regions: Region[] | undefined): string[] {
  const errs: string[] = [];
  const ids = new Set<string>();
  for (const r of regions ?? []) {
    if (!r.id) errs.push('a region has no id');
    if (ids.has(r.id)) errs.push(`region "${r.id}" is listed twice`);
    ids.add(r.id);
    const shaped = r.r !== undefined || regionPoints(r).length > 2 || (r.w !== undefined && r.h !== undefined);
    if (!shaped) errs.push(`region "${r.id}" needs x/y/w/h, cx/cy/r or points`);
  }
  return errs;
}

/**
 * Side-by-side compare: which item goes on the left. An item whose `edge` is "right" (its interesting
 * edge faces right) goes left, so two edges face each other; otherwise tap order.
 */
export function compareOrder<T extends { edge?: 'left' | 'right' }>(a: T, b: T): [T, T] {
  if (a.edge === 'left' && b.edge !== 'left') return [b, a];
  if (b.edge === 'right' && a.edge !== 'right') return [b, a];
  return [a, b];
}
