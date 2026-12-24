import { describe, expect, it } from 'vitest';
import { devCases } from '../tools/cases';
import { library } from '../cases/index';
import { checkCase } from '../tools/checkCase';

describe('every case', () => {
  for (const [id, c] of Object.entries(devCases)) {
    it(`${id} passes the checker and matches its solutions`, async () => {
      const def = await c.load();
      expect(checkCase(def, await c.solutions())).toEqual([]);
      expect(def.meta.id).toBe(id);
      expect(library.some((e) => e.meta.id === id)).toBe(true);
    });
  }
});
