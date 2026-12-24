/**
 * The case library. Metadata loads up front for the picker; the case itself
 * (story, puzzles, art) loads only when a player opens it.
 */
import type { CaseDef, CaseMeta } from '../src/engine/types';
import { meta as sampleStudy } from './sample-study/meta';

export interface LibraryEntry {
  meta: CaseMeta;
  load: () => Promise<CaseDef>;
}

export const library: LibraryEntry[] = [
  { meta: sampleStudy, load: () => import('./sample-study/case').then((m) => m.default) },
];

