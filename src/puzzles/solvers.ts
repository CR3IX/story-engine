/**
 * Small solvers the case checker uses to prove logic puzzles have exactly one solution.
 * A logic puzzle with two answers is broken, so this runs before every build.
 */

/* ---------- nonogram ---------- */

export function cluesOf(line: ArrayLike<number>): number[] {
  const out: number[] = [];
  let run = 0;
  for (let i = 0; i < line.length; i++) {
    if (line[i] === 1) run++;
    else if (run) {
      out.push(run);
      run = 0;
    }
  }
  if (run) out.push(run);
  return out;
}

function placements(clue: number[], len: number): Uint8Array[] {
  const out: Uint8Array[] = [];
  const blocks = clue.filter((n) => n > 0);
  const place = (i: number, pos: number, acc: Uint8Array) => {
    if (i === blocks.length) {
      out.push(acc.slice());
      return;
    }
    const rest = blocks.slice(i + 1).reduce((a, b) => a + b + 1, 0);
    for (let p = pos; p + blocks[i] + rest <= len; p++) {
      const next = acc.slice();
      for (let k = 0; k < blocks[i]; k++) next[p + k] = 1;
      place(i + 1, p + blocks[i] + 1, next);
    }
  };
  place(0, 0, new Uint8Array(len));
  return out;
}

/** Counts solutions, stopping at `limit`. */
export function countNonogram(rowClues: number[][], colClues: number[][], limit = 2): number {
  const R = rowClues.length;
  const C = colClues.length;
  const rowOpts = rowClues.map((c) => placements(c, C));
  const colOpts = colClues.map((c) => placements(c, R));
  const solve = (grid: Int8Array, ro: Uint8Array[][], co: Uint8Array[][]): number => {
    let changed = true;
    while (changed) {
      changed = false;
      for (let r = 0; r < R; r++) {
        ro[r] = ro[r].filter((o) => o.every((v, c) => grid[r * C + c] < 0 || grid[r * C + c] === v));
        if (!ro[r].length) return 0;
        for (let c = 0; c < C; c++) {
          if (grid[r * C + c] >= 0) continue;
          const v = ro[r][0][c];
          if (ro[r].every((o) => o[c] === v)) {
            grid[r * C + c] = v;
            changed = true;
          }
        }
      }
      for (let c = 0; c < C; c++) {
        co[c] = co[c].filter((o) => o.every((v, r) => grid[r * C + c] < 0 || grid[r * C + c] === v));
        if (!co[c].length) return 0;
        for (let r = 0; r < R; r++) {
          if (grid[r * C + c] >= 0) continue;
          const v = co[c][0][r];
          if (co[c].every((o) => o[r] === v)) {
            grid[r * C + c] = v;
            changed = true;
          }
        }
      }
    }
    const i = grid.indexOf(-1);
    if (i < 0) return 1;
    let total = 0;
    for (const v of [1, 0]) {
      const g = grid.slice();
      g[i] = v;
      total += solve(g, ro.slice(), co.slice());
      if (total >= limit) break;
    }
    return total;
  };
  return solve(new Int8Array(R * C).fill(-1), rowOpts, colOpts);
}

/* ---------- route tracing ("tracks") ---------- */

export interface TrackSpec {
  rows: number;
  cols: number;
  rowCounts: number[];
  colCounts: number[];
  start: [number, number];
  end: [number, number];
  blocked?: [number, number][];
}

/** Counts simple paths from start to end whose cells match every row and column count. */
export function countTracks(t: TrackSpec, limit = 2): number {
  const { rows, cols, rowCounts, colCounts } = t;
  const blocked = new Set((t.blocked ?? []).map(([r, c]) => r * cols + c));
  const used = new Uint8Array(rows * cols);
  const rc = new Array(rows).fill(0);
  const cc = new Array(cols).fill(0);
  const endI = t.end[0] * cols + t.end[1];
  let found = 0;
  const visit = (r: number, c: number) => {
    if (found >= limit) return;
    const i = r * cols + c;
    if (used[i] || blocked.has(i) || rc[r] >= rowCounts[r] || cc[c] >= colCounts[c]) return;
    used[i] = 1;
    rc[r]++;
    cc[c]++;
    if (i === endI) {
      if (rc.every((v, k) => v === rowCounts[k]) && cc.every((v, k) => v === colCounts[k])) found++;
    } else {
      // A finished row above the current one that is still short can never be filled.
      for (const [dr, dc] of [[0, 1], [1, 0], [0, -1], [-1, 0]]) {
        const nr = r + dr, nc = c + dc;
        if (nr >= 0 && nr < rows && nc >= 0 && nc < cols) visit(nr, nc);
      }
    }
    used[i] = 0;
    rc[r]--;
    cc[c]--;
  };
  visit(t.start[0], t.start[1]);
  return found;
}

/* ---------- card grille ---------- */

/** Where a hole at (r, c) sits after turning an n×n card clockwise `turns` times. */
export function turn([r, c]: [number, number], n: number, turns: number): [number, number] {
  let p: [number, number] = [r, c];
  for (let k = 0; k < ((turns % 4) + 4) % 4; k++) p = [p[1], n - 1 - p[0]];
  return p;
}

/** The letters the holes show, read row by row, for a card turned `turns` times. */
export function readGrille(letters: string[], holes: [number, number][], turns: number): string {
  const n = letters.length;
  return holes
    .map((h) => turn(h, n, turns))
    .sort((a, b) => a[0] - b[0] || a[1] - b[1])
    .map(([r, c]) => letters[r][c])
    .join('');
}
