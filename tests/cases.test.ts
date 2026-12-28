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
import { chapterInfo } from '../src/engine/runtime';

const solutionsOf = (id: string) => JSON.parse(readFileSync(join(import.meta.dirname, '..', 'cases', id, 'solutions.json'), 'utf8'));

describe('case discovery', () => {
  it('finds every case folder with a case.json, and nothing else', () => {
    expect(allCases.map((c) => c.meta.id).sort()).toEqual(caseFolders().sort());
  });
  it('lists only Sparrow; ?all=1 adds the hidden cases (earlier cases, samples, demos)', async () => {
    const { library, libraryWith } = await import('../cases/index');
    expect(library.map((c) => c.meta.id)).toEqual(['sparrow']);
    expect(libraryWith(false)).toBe(library);
    expect(libraryWith(true).map((c) => c.meta.id).sort()).toEqual(caseFolders().sort());
    expect(libraryWith(true).filter((c) => c.meta.hidden).map((c) => c.meta.id).sort()).toEqual(['blue-hour', 'kinds-demo', 'quiet-vault', 'velvet-room']);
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

    it('plays end to end on both choice paths (or to its release stop), collecting every clue', async () => {
      const def = await entry.load();
      const ch = chapterInfo(def);
      for (const strategy of ['first', 'last'] as const) {
        const r = await playthrough(def, solutionsOf(id), strategy);
        expect(r.error).toBeUndefined();
        const s = r.session.save;
        if (ch.partial) {
          // Released chapter by chapter: the story stops at "Chapter <released + 1>, coming soon", not closed.
          expect(s.finishedAt).toBeUndefined();
          expect(r.stoppedAt).toBe(ch.released + 1);
          expect(s.awaiting?.chapter).toBe(ch.released + 1);
          expect(s.delivered).toBe(s.feed.length);
          const stop = s.feed[s.awaiting!.at];
          expect(stop.k === 'beat' && stop.block === 'title' && stop.tags.chapter).toBe(String(ch.released + 1));
          expect(Object.keys(s.solved).sort()).toEqual(def.evidence.map((e) => e.id).sort());
          expect(Object.keys(s.clues).sort()).toEqual(def.clues.map((c) => c.id).sort());
          continue;
        }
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
