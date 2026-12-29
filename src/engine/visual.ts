/**
 * Visual evidence v4 (docs/visual-evidence-v4.md), the pure side: where an evidence item lives on the phone
 * (its presentation), the place a lead or a marker opens, leads given and cleared, and the door a solve opens.
 * No UI and no case knowledge here: everything is read from case data.
 */
import type { CaseDef, CaseSave, DoorDef, EvidenceDef, LeadDef, Presentation } from './types';
import { albumLock, gateHolds, meets, seenAt, status } from './runtime';

/** A place on the phone: an app and its params (what PhoneApi.open takes). */
export interface Place {
  app: string;
  params: Record<string, unknown>;
}

export type PlaceKind = 'photo' | 'app' | 'album' | 'page';
const PLACES: PlaceKind[] = ['photo', 'app', 'album', 'page'];

/** Which in-phone place a presentation names (the first of photo, app, album, page), or null: board only. */
export function placeKind(p: Presentation | undefined): PlaceKind | null {
  if (!p) return null;
  return PLACES.find((k) => typeof p[k] === 'string' && p[k]) ?? null;
}

/** Whether an evidence kind is a lock (solving it opens what it covers). Kinds say so with `lock: true`. */
export function isLockKind(def: CaseDef, kind: string): boolean {
  return !!def.registry.evidenceKind(kind)?.lock;
}

/** Whether a presented evidence shuts its album or page until solved (an app presentation always does). */
export function locksPlace(def: CaseDef, ev: EvidenceDef): boolean {
  const k = placeKind(ev.presentation);
  if (k === 'app') return true;
  if (k !== 'album' && k !== 'page') return false;
  return ev.presentation!.lock ?? isLockKind(def, ev.kind);
}

/**
 * Locks over apps, albums and pages: those written in case.json "phone" (locks, albums[].lock, pages[].lock) plus
 * every evidence whose presentation shuts an app, album or page.
 */
export function placeLocks(def: CaseDef): { apps: Record<string, string>; albums: Record<string, string>; pages: Record<string, string> } {
  const apps: Record<string, string> = { ...(def.phone?.locks ?? {}) };
  const albums: Record<string, string> = {};
  const pages: Record<string, string> = {};
  for (const a of def.phone?.albums ?? []) if (a.lock) albums[a.id] = a.lock;
  for (const p of def.phone?.browser?.pages ?? []) if (p.lock) pages[p.url] = p.lock;
  for (const ev of def.evidence) {
    const p = ev.presentation;
    if (!p || !locksPlace(def, ev)) continue;
    if (p.app) apps[p.app] ??= ev.id;
    else if (p.album) albums[p.album] ??= ev.id;
    else if (p.page) pages[p.page] ??= ev.id;
  }
  return { apps, albums, pages };
}

/** Evidence shown as an examine card at the top of an album or a page (presented there, not locking it). */
export function examinesAt(def: CaseDef, where: 'album' | 'page', id: string, norm: (s: string) => string = (s) => s): EvidenceDef[] {
  return def.evidence.filter((e) => e.presentation?.[where] && norm(e.presentation[where]!) === norm(id) && placeKind(e.presentation) === where && !locksPlace(def, e));
}

/** Open evidence presented on a photo (art key): the photo shows an examine marker until it is solved. */
export function examineOnPhoto(def: CaseDef, save: CaseSave, art: string | undefined): EvidenceDef | undefined {
  if (!art) return undefined;
  return def.evidence.find((e) => placeKind(e.presentation) === 'photo' && e.presentation!.photo === art && status(e, save) === 'open');
}

/** The app an evidence opens in from its presentation (photo and album → Photos, page → Browser, app → that app). */
export function presentationApp(ev: EvidenceDef): string | undefined {
  const k = placeKind(ev.presentation);
  if (k === 'photo' || k === 'album') return 'photos';
  if (k === 'page') return 'browser';
  if (k === 'app') return ev.presentation!.app;
  return undefined;
}

/**
 * The exact place where an evidence item lives, for a lead or a marker: the photo opened as the puzzle in Photos,
 * the locked app, the album, the page; or its board in the Evidence app. Falls back to the Evidence app when the
 * place's app isn't on this phone.
 */
export function placeOf(def: CaseDef, ev: EvidenceDef, apps: string[]): Place {
  const p = ev.presentation;
  const k = placeKind(p);
  const has = (a: string) => apps.includes(a);
  if (k === 'photo' && has('photos')) return { app: 'photos', params: { evidence: ev.id } };
  if (k === 'app' && has(p!.app!)) return { app: p!.app!, params: {} };
  if (k === 'album' && has('photos')) return { app: 'photos', params: { album: p!.album } };
  if (k === 'page' && has('browser')) return { app: 'browser', params: { url: p!.page } };
  // The app that holds it (its own "app", else its kind's app, as hostApp decides): a search lives in its archive app.
  const host = ev.app ?? def.registry.evidenceKind(ev.kind)?.app;
  if (host && has(host)) return { app: host, params: { evidence: ev.id } };
  return { app: 'evidence', params: { id: ev.id } };
}

/** The board view of an evidence item: the same puzzle laid out on its own board. */
export function boardPlace(ev: EvidenceDef): Place {
  return { app: 'evidence', params: { id: ev.id, board: true } };
}

/* ------------------------------------------------------------------ presentations reached */

/**
 * Presented evidence the player can walk up to is found without being handed over: a lock over an app or a page
 * from the start, an album's once the album shows, a photo in an album once that album is open. (A photo the
 * story sends is found when that line is delivered: the session does that.) Requirements still apply.
 */
export function reachPresentations(def: CaseDef, save: CaseSave): void {
  const albumOpen = (id: string) => {
    const a = def.phone?.albums?.find((x) => x.id === id);
    const lock = a ? albumLock(def, a) : undefined;
    return !!a && meets(a.requires, save) && (!lock || !!save.solved[lock]);
  };
  for (const ev of def.evidence) {
    if (save.found[ev.id] !== undefined || !ev.presentation || !meets(ev.requires, save)) continue;
    const p = ev.presentation;
    const k = placeKind(p);
    let reach = false;
    if (k === 'app' || k === 'page') reach = true;
    else if (k === 'album') reach = !!def.phone?.albums?.some((a) => a.id === p.album && meets(a.requires, save));
    else if (k === 'photo') reach = (def.phone?.albums ?? []).some((a) => a.photos.includes(p.photo!) && albumOpen(a.id));
    if (reach) save.found[ev.id] = -1;
  }
}

/** Evidence presented on this photo (art key), whatever its status: the session finds it when the photo arrives. */
export function presentedOnPhoto(def: CaseDef, art: string): EvidenceDef[] {
  return def.evidence.filter((e) => placeKind(e.presentation) === 'photo' && e.presentation!.photo === art);
}

/* ------------------------------------------------------------------ leads */

export function leadById(def: CaseDef, id: string): LeadDef | undefined {
  return def.leads?.find((l) => l.id === id);
}

/** Gives a lead. `at` is the feed index that gives it, or -1 to show it at once. Returns whether it is new. */
export function giveLead(save: CaseSave, id: string, at: number): boolean {
  const leads = save.leads ?? {};
  if (leads[id] !== undefined) return false;
  save.leads = { ...leads, [id]: at };
  return true;
}

/** Whether a lead is done: its gate holds, or its evidence is solved. */
export function leadCleared(lead: LeadDef, save: CaseSave): boolean {
  if (lead.until) return gateHolds(lead.until, save);
  return !!lead.evidence && !!save.solved[lead.evidence];
}

/** Leads the player has been given (delivered), in the order given, with whether each is still open. */
export function visibleLeads(def: CaseDef, save: CaseSave): { lead: LeadDef; at: number; open: boolean }[] {
  const got = save.leads ?? {};
  return Object.keys(got)
    .filter((id) => got[id] === -1 || seenAt(save, got[id]))
    .map((id) => ({ lead: leadById(def, id), at: got[id] }))
    .filter((x): x is { lead: LeadDef; at: number } => !!x.lead)
    .map((x) => ({ ...x, open: !leadCleared(x.lead, save) }));
}

/** Open leads only. */
export function openLeads(def: CaseDef, save: CaseSave): LeadDef[] {
  return visibleLeads(def, save)
    .filter((x) => x.open)
    .map((x) => x.lead);
}

/** Where a lead opens: its own `open`, else where its evidence lives. */
export function leadPlace(def: CaseDef, lead: LeadDef, apps: string[]): Place | undefined {
  if (lead.open) return { app: lead.open.app, params: lead.open.params ?? {} };
  const ev = lead.evidence ? def.evidence.find((e) => e.id === lead.evidence) : undefined;
  return ev ? placeOf(def, ev, apps) : undefined;
}

/** Open leads that point into an app (for its badge). */
export function leadsInto(def: CaseDef, save: CaseSave, app: string, apps: string[]): LeadDef[] {
  return openLeads(def, save).filter((l) => leadPlace(def, l, apps)?.app === app);
}

/* ------------------------------------------------------------------ the next door */

export interface Door {
  kind: 'voice' | 'call' | 'open' | 'lead';
  open?: Place;
  leads: string[];
  delay: number;
}

export const DOOR_DELAY = 1100;

/**
 * The door a solve opens, with defaults filled in: a lock over an album, a page or an app opens it; otherwise the
 * story's next line (a voice note: go to its conversation).
 */
export function doorOf(def: CaseDef, ev: EvidenceDef): Door {
  const d: DoorDef = ev.door ?? {};
  const leads = d.lead === undefined ? [] : Array.isArray(d.lead) ? d.lead : [d.lead];
  let open: Place | undefined = d.open ? { app: d.open.app, params: d.open.params ?? {} } : undefined;
  const p = ev.presentation;
  if (!open && p && locksPlace(def, ev)) {
    const k = placeKind(p);
    if (k === 'app') open = { app: p.app!, params: {} };
    if (k === 'album') open = { app: 'photos', params: { album: p.album } };
    if (k === 'page') open = { app: 'browser', params: { url: p.page } };
  }
  const kind = d.kind ?? (open ? 'open' : 'voice');
  return { kind, open, leads, delay: Math.max(0, Math.min(6000, d.delay ?? DOOR_DELAY)) };
}

/** Problems with presentations, doors and leads (run by the case checker). */
export function checkVisual(def: CaseDef, storyTags: { key: string; value: string }[]): string[] {
  const errs: string[] = [];
  const evIds = new Set(def.evidence.map((e) => e.id));
  const leadIds = new Set((def.leads ?? []).map((l) => l.id));
  const albums = new Set((def.phone?.albums ?? []).map((a) => a.id));
  const norm = (u: string) => u.trim().replace(/^[a-z]+:\/\//i, '').replace(/^www\./i, '').replace(/\/+$/, '').toLowerCase();
  const pages = new Set((def.phone?.browser?.pages ?? []).map((p) => norm(p.url)));
  const shownPhotos = new Set<string>();
  for (const t of storyTags) if (t.key === 'photo' || t.key === 'doc') shownPhotos.add(t.value);
  for (const a of def.phone?.albums ?? []) for (const p of a.photos) shownPhotos.add(p);
  const appOk = (a: string) => !!def.registry.app(a);
  for (const ev of def.evidence) {
    const at = `evidence "${ev.id}"`;
    const p = ev.presentation;
    if (p) {
      const named = PLACES.filter((k) => p[k] !== undefined);
      if (named.length > 1) errs.push(`${at}: presentation names ${named.join(' and ')}; give one place (photo, app, album or page)`);
      if (p.photo !== undefined) {
        if (!(p.photo in def.assets.art)) errs.push(`${at}: presentation photo "${p.photo}" not found in assets/art/`);
        else if (!shownPhotos.has(p.photo) && !def.handed.includes(ev.id) && !ev.requires) errs.push(`${at}: presentation photo "${p.photo}" is never shown (no #photo:${p.photo} in the story, in no album)`);
      }
      if (p.app !== undefined && !appOk(p.app)) errs.push(`${at}: presentation app "${p.app}" is not an app`);
      if (p.album !== undefined && !albums.has(p.album)) errs.push(`${at}: presentation album "${p.album}" is not in phone.albums`);
      if (p.page !== undefined && !pages.has(norm(p.page))) errs.push(`${at}: presentation page "${p.page}" is not in phone.browser.pages`);
      if (p.note !== undefined && typeof p.note !== 'string') errs.push(`${at}: presentation note must be text`);
    }
    const d = ev.door;
    if (d) {
      if (d.kind && !['voice', 'call', 'open', 'lead'].includes(d.kind)) errs.push(`${at}: door kind "${d.kind}" must be voice, call, open or lead`);
      if (d.open && !appOk(d.open.app)) errs.push(`${at}: door opens unknown app "${d.open.app}"`);
      if (d.kind === 'open' && !d.open && !(p && locksPlace(def, ev))) errs.push(`${at}: door kind "open" needs "open" (or a presentation that locks a place)`);
      for (const l of d.lead === undefined ? [] : Array.isArray(d.lead) ? d.lead : [d.lead]) if (!leadIds.has(l)) errs.push(`${at}: door gives unknown lead "${l}"`);
      if (d.kind === 'lead' && d.lead === undefined) errs.push(`${at}: door kind "lead" needs "lead"`);
    }
  }
  if (leadIds.size !== (def.leads ?? []).length) errs.push('duplicate lead ids');
  const given = new Set<string>();
  for (const t of storyTags) if (t.key === 'lead') for (const l of t.value.split(/[\s,]+/).filter(Boolean)) given.add(l);
  for (const ev of def.evidence) for (const l of doorOf(def, ev).leads) given.add(l);
  for (const l of def.leads ?? []) {
    const at = `lead "${l.id}"`;
    if (!l.text?.trim()) errs.push(`${at}: needs text`);
    if (l.evidence && !evIds.has(l.evidence)) errs.push(`${at}: no evidence "${l.evidence}"`);
    if (!l.evidence && !l.open) errs.push(`${at}: needs "evidence" or "open" (where it points)`);
    if (l.open && !appOk(l.open.app)) errs.push(`${at}: opens unknown app "${l.open.app}"`);
    if (!l.evidence && !l.until) errs.push(`${at}: never clears (give "evidence" or "until")`);
    if (!given.has(l.id)) errs.push(`${at}: never given (no #lead:${l.id} in the story and no door gives it)`);
  }
  for (const id of given) if (!leadIds.has(id)) errs.push(`story tag #lead:${id}: no such lead in "leads"`);
  return errs;
}
