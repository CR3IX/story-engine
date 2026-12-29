/**
 * Turns case.json "phone" into a full phone setup. Every field is optional, so a case written before the
 * phone shell gets every standard app, a thread per character and a neutral wallpaper with no edits.
 * Pure: used by the shell, the tests and the case checker.
 */
import type { CaseDef } from '../engine/types';
import type { Registry } from '../engine/registry';
import { scanTags } from '../story/storyRunner';
import type { PhoneSetup } from './types';
import { placeLocks } from '../engine/visual';

/** Standard apps in their default home-screen order. */
export const STANDARD_APPS = ['messages', 'phone', 'browser', 'archive', 'notes', 'evidence', 'board', 'photos', 'social', 'cutscenes', 'settings'] as const;
/** Default dock, when case.json gives none. */
export const DEFAULT_DOCK = ['messages', 'phone', 'browser', 'notes'];

export function parseClock(v: string | undefined, fallback = 21 * 60 + 47): number {
  const m = /^(\d{1,2}):(\d{2})$/.exec(v?.trim() ?? '');
  return m ? (Number(m[1]) % 24) * 60 + (Number(m[2]) % 60) : fallback;
}

export const fmtClock = (minutes: number) => {
  const m = ((Math.floor(minutes) % 1440) + 1440) % 1440;
  return `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`;
};

/** The apps a case shows by default: the standard ones that have something to show in this case. */
export function defaultApps(def: CaseDef, reg: Registry = def.registry): string[] {
  const tags = new Set(scanTags(def.story).map((t) => t.key));
  return STANDARD_APPS.filter((id) => {
    if (!reg.app(id)) return false;
    if (id === 'browser') return !!def.phone?.browser?.pages?.length || tags.has('link');
    if (id === 'cutscenes') return tags.has('cutscene') || !!def.openingCutscene || Object.keys(def.cutscenes ?? {}).length > 0;
    if (id === 'social') return !!def.social && ((def.social.posts?.length ?? 0) > 0 || (def.social.stories?.length ?? 0) > 0);
    if (id === 'archive') return def.evidence.some((e) => (e.app ?? reg.evidenceKind(e.kind)?.app) === 'archive');
    return true;
  });
}

export function resolvePhone(def: CaseDef): PhoneSetup {
  const p = def.phone ?? {};
  const reg = def.registry;
  const apps = (p.apps ?? defaultApps(def)).filter((id) => !!reg.app(id));
  const dock = (p.dock ?? DEFAULT_DOCK).filter((id) => apps.includes(id)).slice(0, 4);
  const art = (k?: string) => (k ? def.assets.art[k] : undefined);
  // Locks written in "phone" plus evidence presented as a lock over an app, an album or a page.
  const pl = placeLocks(def);
  const pageLock = (u: string) => Object.entries(pl.pages).find(([url]) => normUrl(url) === normUrl(u))?.[1];
  return {
    apps,
    dock,
    grid: apps.filter((id) => !dock.includes(id)),
    wallpaper: art(p.wallpaper),
    lockWallpaper: art(p.lockWallpaper ?? p.wallpaper),
    clock: parseClock(p.clock),
    date: p.date ?? '',
    carrier: p.carrier ?? '',
    threads: p.threads ?? {},
    defaultThread: p.defaultThread,
    albums: (p.albums ?? []).map((a) => (pl.albums[a.id] && !a.lock ? { ...a, lock: pl.albums[a.id] } : a)),
    locks: pl.apps,
    names: p.names ?? {},
    icons: Object.fromEntries(Object.entries(p.icons ?? {}).flatMap(([id, k]) => (art(k) ? [[id, art(k)!]] : []))),
    browser: {
      home: p.browser?.home,
      bookmarks: p.browser?.bookmarks ?? [],
      pages: (p.browser?.pages ?? []).map((pg) => (!pg.lock && pageLock(pg.url) ? { ...pg, lock: pageLock(pg.url) } : pg)),
    },
  };
}

/** Problems with case.json "phone" (unknown apps, art, threads, pages). Run by the case checker. */
export function checkPhone(def: CaseDef): string[] {
  const errs: string[] = [];
  const p = def.phone;
  const reg = def.registry;
  const art = (k: string | undefined, where: string) => {
    if (k && !(k in def.assets.art)) errs.push(`phone ${where}: art "${k}" not found in assets/art/`);
  };
  for (const id of p?.apps ?? []) if (!reg.app(id)) errs.push(`phone.apps: unknown app "${id}" (not a core app and not registered by plugins.ts)`);
  for (const id of p?.dock ?? []) if (!(p?.apps ?? defaultApps(def)).includes(id)) errs.push(`phone.dock: "${id}" is not in phone.apps`);
  if ((p?.dock?.length ?? 0) > 4) errs.push('phone.dock: at most 4 apps');
  if (p?.clock && !/^\d{1,2}:\d{2}$/.test(p.clock)) errs.push(`phone.clock: "${p.clock}" is not HH:MM`);
  for (const [id, k] of Object.entries(p?.icons ?? {})) {
    if (!reg.app(id)) errs.push(`phone.icons: unknown app "${id}"`);
    art(k, `icons.${id}`);
  }
  art(p?.wallpaper, 'wallpaper');
  art(p?.lockWallpaper, 'lockWallpaper');
  for (const [id, t] of Object.entries(p?.threads ?? {})) {
    art(t.art, `thread "${id}"`);
    for (const m of t.members ?? []) if (!def.characters?.[m]) errs.push(`phone thread "${id}": member "${m}" is not in "characters"`);
  }
  const threadIds = new Set([...Object.keys(p?.threads ?? {}), ...Object.keys(def.characters ?? {})]);
  for (const [name, ch] of Object.entries(def.characters ?? {})) if (ch.thread && !threadIds.has(ch.thread)) errs.push(`character "${name}": thread "${ch.thread}" is not in phone.threads`);
  if (p?.defaultThread && !threadIds.has(p.defaultThread)) errs.push(`phone.defaultThread: "${p.defaultThread}" is not a thread`);
  for (const a of p?.albums ?? []) for (const ph of a.photos) art(ph, `album "${a.id}"`);
  const pages = p?.browser?.pages ?? [];
  const urls = new Set(pages.map((pg) => normUrl(pg.url)));
  if (urls.size !== pages.length) errs.push('phone.browser: duplicate page urls');
  const url = (u: string, where: string) => {
    if (!urls.has(normUrl(u))) errs.push(`phone.browser ${where}: no page "${u}"`);
  };
  if (p?.browser?.home) url(p.browser.home, 'home');
  for (const b of p?.browser?.bookmarks ?? []) url(b, 'bookmark');
  for (const pg of pages) {
    for (const b of pg.blocks) {
      if (b.type === 'image') art(b.art, `page "${pg.url}"`);
      if (b.type === 'link') url(b.url, `page "${pg.url}" link`);
      if (b.type === 'results') for (const it of b.items) url(it.url, `page "${pg.url}" result`);
    }
  }
  for (const { key, value } of scanTags(def.story)) {
    if (key === 'thread' && !threadIds.has(value)) errs.push(`story tag #thread:${value}: no such thread (phone.threads or a character)`);
    if (key === 'link') url(value, `story tag #link`);
  }
  return errs;
}

/** "https://www.Site.example/a/" → "site.example/a": how page addresses are compared. */
export function normUrl(u: string): string {
  return u
    .trim()
    .replace(/^[a-z]+:\/\//i, '')
    .replace(/^www\./i, '')
    .replace(/\/+$/, '')
    .toLowerCase();
}
