/** Every case with its solutions, for tests and tools only (never bundled into the app). */
import type { CaseDef, Solutions } from '../src/engine/types';

export const devCases: Record<string, { load: () => Promise<CaseDef>; solutions: () => Promise<Solutions> }> = {
  'sample-study': {
    load: () => import('../cases/sample-study/case').then((m) => m.default),
    solutions: () => import('../cases/sample-study/solutions').then((m) => m.solutions),
  },
};
