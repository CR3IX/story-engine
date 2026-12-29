/**
 * Builds a playable CaseDef from a case folder's parts. The same function serves the app
 * (cases/index.ts discovers folders with import.meta.glob) and Node tools (tools/cases.ts reads the disk).
 * The loader never knows any case: it only follows the folder convention.
 */
import { Registry } from './registry';
import type { AssetBank, CaseData, CaseDef, CutsceneData } from './types';
import { scanTags } from '../story/storyRunner';
import type { PluginApi, PluginSetup } from '../plugin-api';

export interface CaseSource {
  /** Folder name under cases/. Must equal meta.id. */
  folder: string;
  data: CaseData;
  /** Compiled ink JSON. */
  story: string;
  /** Every file under assets/: path relative to assets/ → URL. */
  files: Record<string, string>;
  /** SVG markup loaders by path relative to assets/ (so SVG can be inlined and drawn over). */
  svg: Record<string, () => Promise<string>>;
  /** The case's optional plugins.ts. */
  plugins?: () => Promise<{ default?: PluginSetup }>;
  /** cutscenes/<id>.json files: id → parsed JSON. */
  cutscenes?: Record<string, unknown>;
}

const stem = (p: string) => p.replace(/^.*\//, '').replace(/\.[^.]+$/, '');
const dir = (p: string) => p.split('/')[0];

export async function buildAssets(src: CaseSource): Promise<AssetBank> {
  const bank: AssetBank = { art: {}, voice: {}, music: {}, sfx: {}, files: { ...src.files } };
  const audioExt = /\.(mp3|ogg|m4a|wav)$/i;
  for (const [path, url] of Object.entries(src.files)) {
    const d = dir(path);
    if (d !== 'art' && !audioExt.test(path)) continue;
    if (d === 'voice') bank.voice[stem(path)] = url;
    else if (d === 'music') bank.music[stem(path)] = url;
    else if (d === 'sfx') bank.sfx[stem(path)] = url;
    else if (d === 'art' && /\.(png|jpe?g|webp)$/i.test(path)) bank.art[stem(path)] = url;
  }
  await Promise.all(
    Object.entries(src.svg)
      .filter(([p]) => dir(p) === 'art')
      .map(async ([p, load]) => {
        const svg = await load();
        bank.art[stem(p)] = svg;
        // Shipped inline only: a plug-in's asset("art/x.svg") still gets a URL.
        if (!(p in bank.files)) bank.files[p] = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
      }),
  );
  return bank;
}

/** Replaces every "@art:<key>" string inside a value with that art asset. */
export function resolveArt<T>(value: T, art: Record<string, string>, missing: string[] = []): T {
  if (typeof value === 'string' && value.startsWith('@art:')) {
    const key = value.slice(5);
    // A missing key stays as written, so the case checker reports it.
    if (!(key in art)) {
      missing.push(key);
      return value;
    }
    return art[key] as T;
  }
  if (Array.isArray(value)) return value.map((v) => resolveArt(v, art, missing)) as T;
  if (value && typeof value === 'object') {
    return Object.fromEntries(Object.entries(value).map(([k, v]) => [k, resolveArt(v, art, missing)])) as T;
  }
  return value;
}

/** A plug-in API bound to one case's registry. */
export function pluginApi(registry: Registry, assets: AssetBank): PluginApi {
  return {
    registerStoryBlock: (tag, Component, options) => registry.registerStoryBlock(tag, Component, options),
    registerEvidenceKind: (id, def) => registry.registerEvidenceKind(id, def),
    registerSound: (id, url) => registry.registerSound(id, url),
    registerApp: (id, app) => registry.registerApp(id, app),
    registerCutsceneEffect: (id, Component) => registry.registerExtension('cutscene.effect', id, Component),
    registerCutsceneMotion: (id, motion) => registry.registerExtension('cutscene.motion', id, motion),
    asset: (path) => {
      const url = assets.files[path];
      if (!url) throw new Error(`[${registry.owner}] plugins.ts asked for missing asset "${path}"`);
      return url;
    },
  };
}

export async function buildCase(src: CaseSource, base: Registry): Promise<CaseDef> {
  const data = src.data;
  if (data.format !== 2) throw new Error(`case ${src.folder}: case.json needs "format": 2`);
  const assets = await buildAssets(src);
  const registry = new Registry(base, data.meta.id);
  for (const [id, url] of Object.entries(assets.sfx)) registry.registerSound(id, url);
  if (src.plugins) {
    const mod = await src.plugins();
    if (typeof mod.default !== 'function') throw new Error(`case ${src.folder}: plugins.ts must "export default definePlugins(...)"`);
    mod.default(pluginApi(registry, assets));
  }
  const handed = [...new Set(scanTags(src.story).filter((t) => t.key === 'evidence').map((t) => t.value))];
  const cutscenes: Record<string, CutsceneData> = { ...(data.cutscenes ?? {}) };
  for (const [id, cs] of Object.entries(src.cutscenes ?? {})) {
    if (id in cutscenes) throw new Error(`case ${src.folder}: cutscene "${id}" is defined in case.json and in cutscenes/${id}.json`);
    cutscenes[id] = cs as CutsceneData;
  }
  return {
    ...data,
    ...(Object.keys(cutscenes).length ? { cutscenes } : {}),
    evidence: data.evidence.map((e) => ({ ...e, config: resolveArt(e.config, assets.art) })),
    story: src.story,
    assets,
    registry,
    handed,
  };
}
