/**
 * The case library, discovered from the folder layout: every cases/<id>/case.json is a case.
 * Adding a case never touches this file or the engine. Metadata loads up front for the picker;
 * story, art and plug-ins load only when a player opens the case. Audio and images are bundled
 * by Vite (hashed files, precached by the service worker for offline play).
 */
import type { CaseData, CaseDef, CaseMeta } from '../src/engine/types';
import { buildCase, type CaseSource } from '../src/engine/loader';
import { coreRegistry } from '../src/blocks';
import type { PluginSetup } from '../src/plugin-api';

const datas = import.meta.glob<CaseData>('./*/case.json', { eager: true, import: 'default' });
const stories = import.meta.glob<string>('./*/story.ink', { import: 'default' });
const plugins = import.meta.glob<{ default?: PluginSetup }>('./*/plugins.{ts,tsx}');
const svgs = import.meta.glob<string>('./*/assets/**/*.svg', { query: '?raw', import: 'default' });
const cutsceneFiles = import.meta.glob<unknown>('./*/cutscenes/*.json', { eager: true, import: 'default' });
// Art SVGs are inlined (svgs above), so they are not also shipped as files (the loader gives plug-ins a data URL).
const files = import.meta.glob<string>(['./*/assets/**/*.{svg,png,jpg,jpeg,webp,mp3,ogg,m4a,wav}', '!./*/assets/art/**/*.svg'], { eager: true, query: '?url', import: 'default' });

const folderOf = (path: string) => path.split('/')[1];
const inFolder = <T>(map: Record<string, T>, folder: string) => {
  const prefix = `./${folder}/assets/`;
  return Object.fromEntries(Object.entries(map).filter(([p]) => p.startsWith(prefix)).map(([p, v]) => [p.slice(prefix.length), v]));
};

export interface LibraryEntry {
  meta: CaseMeta;
  /** Cover art (inline SVG or URL), loaded lazily. */
  cover: () => Promise<string | undefined>;
  load: () => Promise<CaseDef>;
}

export function caseSource(folder: string): () => Promise<CaseSource> {
  return async () => ({
    folder,
    data: datas[`./${folder}/case.json`],
    story: await stories[`./${folder}/story.ink`](),
    files: inFolder(files, folder),
    svg: inFolder(svgs, folder),
    plugins: plugins[`./${folder}/plugins.ts`] ?? plugins[`./${folder}/plugins.tsx`],
    cutscenes: Object.fromEntries(
      Object.entries(cutsceneFiles)
        .filter(([p]) => p.startsWith(`./${folder}/cutscenes/`))
        .map(([p, v]) => [p.replace(/^.*\//, '').replace(/\.json$/, ''), v]),
    ),
  });
}

export const allCases: LibraryEntry[] = Object.entries(datas)
  .map(([path, data]) => {
    const folder = folderOf(path);
    const coverKey = data.meta.cover;
    const svgLoad = coverKey ? svgs[`./${folder}/assets/art/${coverKey}.svg`] : undefined;
    return {
      meta: data.meta,
      cover: async () => (svgLoad ? svgLoad() : undefined),
      load: async () => buildCase(await caseSource(folder)(), coreRegistry),
    };
  })
  .sort((a, b) => (a.meta.order ?? 100) - (b.meta.order ?? 100) || a.meta.title.localeCompare(b.meta.title));

/** What players see in the library: every case not marked hidden. */
export const library = allCases.filter((c) => !c.meta.hidden);

/** The library with hidden cases too (earlier cases, samples, demos), for the library's ?all=1. */
export const libraryWith = (all: boolean) => (all ? allCases : library);
