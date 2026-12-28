/**
 * Node-side case discovery for tools (`npm run hashes`, `npm run validate`): reads cases/<id>/ from disk
 * and builds each case with the same loader the app uses. Never bundled into the app.
 */
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';
import { pathToFileURL } from 'node:url';
import { Compiler } from 'inkjs/full';
import { buildCase, type CaseSource } from '../src/engine/loader';
import { coreRegistry } from '../src/blocks';
import type { CaseData, CaseDef, Solutions } from '../src/engine/types';

export const CASES_DIR = join(import.meta.dirname, '..', 'cases');

const walk = (dir: string): string[] =>
  existsSync(dir) ? readdirSync(dir).flatMap((f) => (statSync(join(dir, f)).isDirectory() ? walk(join(dir, f)) : [join(dir, f)])) : [];

/** Folders that hold a v2 case (a case.json). Legacy folders without one are ignored. */
export const caseFolders = () => readdirSync(CASES_DIR).filter((f) => existsSync(join(CASES_DIR, f, 'case.json')));

export function compileInk(file: string): string {
  const c = new Compiler(readFileSync(file, 'utf8'));
  const story = c.Compile();
  if (c.errors.length) throw new Error(`ink errors in ${file}:\n${c.errors.join('\n')}`);
  return story.ToJson() as string;
}

export function sourceFromDisk(folder: string): CaseSource {
  const dir = join(CASES_DIR, folder);
  const assetDir = join(dir, 'assets');
  const files = Object.fromEntries(walk(assetDir).map((f) => [relative(assetDir, f).split('\\').join('/'), f]));
  const plugin = ['plugins.ts', 'plugins.tsx'].map((f) => join(dir, f)).find((f) => existsSync(f));
  return {
    folder,
    data: JSON.parse(readFileSync(join(dir, 'case.json'), 'utf8')) as CaseData,
    story: compileInk(join(dir, 'story.ink')),
    files,
    svg: Object.fromEntries(Object.entries(files).filter(([p]) => p.endsWith('.svg')).map(([p, f]) => [p, async () => readFileSync(f, 'utf8')])),
    plugins: plugin ? () => import(pathToFileURL(plugin).href) : undefined,
    cutscenes: Object.fromEntries(
      (existsSync(join(dir, 'cutscenes')) ? readdirSync(join(dir, 'cutscenes')) : [])
        .filter((f) => f.endsWith('.json'))
        .map((f) => [f.slice(0, -5), JSON.parse(readFileSync(join(dir, 'cutscenes', f), 'utf8'))]),
    ),
  };
}

export const loadCase = (folder: string): Promise<CaseDef> => buildCase(sourceFromDisk(folder), coreRegistry);

export function loadSolutions(folder: string): Solutions {
  const f = join(CASES_DIR, folder, 'solutions.json');
  return existsSync(f) ? JSON.parse(readFileSync(f, 'utf8')) : {};
}
