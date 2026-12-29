/**
 * The recap card (docs/blocks-v6.md, block 3). When the player comes back after a break, one short card says
 * where the case stands before anything else moves: "the world has to react to me". One line, tap to continue.
 *
 * case.json (all optional; `"recap": false` turns it off):
 *   "recap": { "after": 20, "newSession": false, "kicker": "Where you left off" }
 *  - `after`: minutes away (page hidden, or the case closed) before the card shows on return. Default 20.
 *  - `newSession`: also show it every time the case is opened again, however short the break. Default false.
 *  - `kicker`: the small line above the recap. Default "Where you left off".
 * The line itself is the latest of:
 *  - a `#recap:<one sentence>` tag on any story line the player has seen (a chapter card's, or the first line of a
 *    knot: `=== after_lock === ... #speaker:Iris #recap:Her hidden album showed the stairs at 23:39.`);
 *  - the `fact` of the first clue (with a fact) of the evidence solved last.
 * With neither, no card shows. Pure: no UI.
 */
import type { CaseDef, CaseSave } from './types';

export interface RecapConfig {
  /** Minutes away before the card shows on return. Default 20. */
  after?: number;
  /** Show it whenever the case is opened again. Default false. */
  newSession?: boolean;
  /** Small line above the recap. Default "Where you left off". */
  kicker?: string;
}

export interface ResolvedRecap {
  on: boolean;
  afterMs: number;
  newSession: boolean;
  kicker: string;
}

export const RECAP_TAG = 'recap';

export function recapOf(def: Pick<CaseDef, 'recap'>): ResolvedRecap {
  const r = def.recap;
  if (r === false) return { on: false, afterMs: Infinity, newSession: false, kicker: '' };
  const after = typeof r?.after === 'number' && r.after >= 0 ? r.after : 20;
  return { on: true, afterMs: after * 60000, newSession: r?.newSession === true, kicker: r?.kicker?.trim() || 'Where you left off' };
}

/** The recap line for the player now: the latest #recap the player has seen, or the last solve's fact. */
export function recapLine(def: CaseDef, save: CaseSave): string | undefined {
  for (let i = Math.min(save.delivered, save.feed.length) - 1; i >= 0; i--) {
    const e = save.feed[i];
    if (e.k === 'beat') {
      const own = e.tags[RECAP_TAG]?.trim();
      if (own) return own;
      for (const l of e.lines ?? []) if (l.tags[RECAP_TAG]?.trim()) return l.tags[RECAP_TAG].trim();
    } else if (e.k === 'sys' && e.event === 'solved') {
      const ev = def.evidence.find((x) => x.id === e.id);
      const fact = ev?.clues.map((c) => def.clues.find((x) => x.id === c)?.fact?.trim()).find(Boolean);
      if (fact) return fact;
    }
  }
  return undefined;
}

/**
 * Whether to show the card now. `away` is how long the player was gone (ms), `fresh` whether the case was just
 * opened (a new session). Never before the story has said anything, and never once the case is closed.
 */
export function shouldRecap(def: CaseDef, save: CaseSave, o: { away: number; fresh: boolean }): boolean {
  const cfg = recapOf(def);
  if (!cfg.on || save.finishedAt || save.delivered === 0) return false;
  if (!(o.away >= cfg.afterMs || (o.fresh && cfg.newSession))) return false;
  return !!recapLine(def, save);
}

/** Problems with case.json "recap" (for the checker). */
export function checkRecapConfig(def: Pick<CaseDef, 'recap'>): string[] {
  const r = def.recap;
  if (r === undefined || r === false) return [];
  if (typeof r !== 'object' || r === null) return ['recap: must be an object or false'];
  const out: string[] = [];
  for (const k of Object.keys(r)) if (!['after', 'newSession', 'kicker'].includes(k)) out.push(`recap.${k}: unknown setting (known: after, newSession, kicker)`);
  if (r.after !== undefined && !(typeof r.after === 'number' && r.after >= 0)) out.push('recap.after: must be minutes, from 0');
  if (r.newSession !== undefined && typeof r.newSession !== 'boolean') out.push('recap.newSession: must be true or false');
  return out;
}
