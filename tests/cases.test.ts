/**
 * Every case folder, loaded exactly the way the app loads it (Vite import.meta.glob in cases/index.ts),
 * must pass the checker and play from intro to finale at the runtime level.
 */
import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { allCases } from '../cases/index';
import { checkCase, playthrough } from '../tools/checkCase';
import { caseFolders, loadCase } from '../tools/cases';
import { sharedMusicExists } from './helpers';

const solutionsOf = (id: string) => JSON.parse(readFileSync(join(import.meta.dirname, '..', 'cases', id, 'solutions.json'), 'utf8'));

describe('case discovery', () => {
  it('finds every case folder with a case.json, and nothing else', () => {
    expect(allCases.map((c) => c.meta.id).sort()).toEqual(caseFolders().sort());
  });
  it('lists The Blue Hour first, then the two v2 sample cases (legacy folders stay unlisted)', async () => {
    const { library } = await import('../cases/index');
    expect(library.map((c) => c.meta.id)).toEqual(['blue-hour', 'velvet-room', 'quiet-vault']);
  });
});

for (const entry of allCases) {
  const id = entry.meta.id;
  describe(`case ${id}`, () => {
    it('validates: knots, tags, assets, voice clips, reachability, hashes', async () => {
      const def = await entry.load();
      const r = await checkCase(def, { solutions: solutionsOf(id), sharedMusic: sharedMusicExists });
      expect(r.errors).toEqual([]);
      expect(r.warnings).toEqual([]);
    });

    it('plays end to end on both choice paths, collecting every clue', async () => {
      const def = await entry.load();
      for (const strategy of ['first', 'last'] as const) {
        const r = await playthrough(def, solutionsOf(id), strategy);
        expect(r.error).toBeUndefined();
        const s = r.session.save;
        expect(s.finishedAt).toBeTruthy();
        expect(Object.keys(s.solved).sort()).toEqual(def.evidence.map((e) => e.id).sort());
        expect(Object.keys(s.clues).sort()).toEqual(def.clues.map((c) => c.id).sort());
        expect(s.delivered).toBe(s.feed.length);
        // The finale was told.
        expect(s.feed.some((e) => e.k === 'beat' && e.block === 'title' && /^Case closed/.test(e.tags.title || e.text))).toBe(true);
      }
    });

    it('builds the same case from disk (tools) as from the bundle (app)', async () => {
      const a = await entry.load();
      const b = await loadCase(id);
      expect(b.evidence).toEqual(a.evidence);
      expect(b.clues).toEqual(a.clues);
      expect(Object.keys(b.assets.voice).sort()).toEqual(Object.keys(a.assets.voice).sort());
      expect(b.registry.own()).toEqual(a.registry.own());
    });
  });
}
