/**
 * The plug-and-play rule, enforced:
 *  - a case may import nothing from the engine except src/plugin-api.ts (plus React for its components);
 *  - case data is JSON (no code);
 *  - the engine (src/) never imports case code and never names a case, its plug-in tags or kinds,
 *    which proves both sample cases were added without engine edits.
 */
import { describe, expect, it } from 'vitest';
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { dirname, join, relative, resolve } from 'node:path';
import { caseFolders } from '../tools/cases';

const ROOT = resolve(import.meta.dirname, '..');
const walk = (dir: string): string[] =>
  readdirSync(dir).flatMap((f) => (statSync(join(dir, f)).isDirectory() ? walk(join(dir, f)) : [join(dir, f)]));
const importsOf = (src: string) => [...src.matchAll(/(?:import|export)\s[^'"]*?from\s*['"]([^'"]+)['"]|import\(\s*['"]([^'"]+)['"]\s*\)|^\s*import\s*['"]([^'"]+)['"]/gm)].map((m) => m[1] ?? m[2] ?? m[3]);

describe('case files import only the public plug-in API', () => {
  for (const folder of caseFolders()) {
    const files = walk(join(ROOT, 'cases', folder)).filter((f) => /\.(m?[jt]sx?)$/.test(f));
    it(`${folder}: ${files.length ? files.map((f) => relative(ROOT, f)).join(', ') : 'no code files'}`, () => {
      for (const f of files) {
        expect(/plugins\.tsx?$/.test(f), `${relative(ROOT, f)}: the only code file a case may have is plugins.ts(x)`).toBe(true);
        for (const spec of importsOf(readFileSync(f, 'utf8'))) {
          if (!spec.startsWith('.')) {
            expect(['react'], `${relative(ROOT, f)} imports package "${spec}"`).toContain(spec);
            continue;
          }
          const target = resolve(dirname(f), spec);
          const inSrc = relative(join(ROOT, 'src'), target);
          if (!inSrc.startsWith('..')) expect(inSrc.replace(/\.tsx?$/, ''), `${relative(ROOT, f)} imports ${spec}`).toBe('plugin-api');
          else expect(relative(join(ROOT, 'cases', folder), target).startsWith('..'), `${relative(ROOT, f)} reaches outside its folder: ${spec}`).toBe(false);
        }
      }
    });
    it(`${folder}: case.json is plain data`, () => {
      const data = JSON.parse(readFileSync(join(ROOT, 'cases', folder, 'case.json'), 'utf8'));
      expect(data.format).toBe(2);
      expect(data.meta.id).toBe(folder);
      expect(existsSync(join(ROOT, 'cases', folder, 'story.ink'))).toBe(true);
    });
  }
});

describe('the engine knows no case', () => {
  const srcFiles = walk(join(ROOT, 'src')).filter((f) => /\.(tsx?|css)$/.test(f));
  const names = ['velvet-room', 'quiet-vault', 'two-loops', 'sample-study', 'cctv', 'safedial', 'Bhatt', 'Kapoor'];
  it('src/ never imports from cases/ except the folder discovery (cases/index.ts)', () => {
    for (const f of srcFiles) {
      for (const spec of importsOf(readFileSync(f, 'utf8'))) {
        if (!spec.startsWith('.')) continue;
        const rel = relative(join(ROOT, 'cases'), resolve(dirname(f), spec));
        if (!rel.startsWith('..')) expect(rel.replace(/\.ts$/, ''), `${relative(ROOT, f)} imports ${spec}`).toBe('index');
      }
    }
  });
  it('src/ never mentions a case, its plug-in tags or its kinds', () => {
    for (const f of srcFiles) {
      const text = readFileSync(f, 'utf8');
      for (const n of names) expect(text.includes(n), `${relative(ROOT, f)} mentions "${n}"`).toBe(false);
    }
  });
  it('cases/index.ts discovers folders by convention, naming none', () => {
    const text = readFileSync(join(ROOT, 'cases', 'index.ts'), 'utf8');
    for (const n of names) expect(text.includes(n)).toBe(false);
  });
});
