import type { Solutions } from '../../src/engine/types';

/** Plain answers. Never imported by the app: tests and `npm run hashes` use them. */
export const solutions: Solutions = {
  tablet: [0, 1, 2, 4, 6, 7, 8],
  clocks: ['c1', 'c2', 'c3', 'c4'],
  stairs: ['s7'],
  key: ['bell', 'north', 'seven'],
};
