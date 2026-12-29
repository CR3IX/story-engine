/**
 * Chapter furniture, pure and generic: which chapter a chapter card opens, that chapter's burning question
 * (case.json `questions`), the in-game date (`#date:<text>` story tags over case.json `phone.date`) and whether a
 * Photos album shows yet (`phone.albums[].requires`).
 */
import type { AlbumDef, CaseDef, CaseSave, Entry } from './types';
import { meets } from './runtime';

const isCard = (e: Entry | undefined): e is Entry & { k: 'beat' } => !!e && e.k === 'beat' && 'title' in e.tags;

/**
 * The chapter a chapter card (a `#title` line) opens: its `#chapter:n` tag, else its place among the cards so far
 * (the first card is chapter 1). Undefined when the entry is no chapter card.
 */
export function chapterAt(feed: Entry[], index: number): number | undefined {
  const e = feed[index];
  if (!isCard(e)) return undefined;
  const n = Number(e.tags.chapter);
  if ('chapter' in e.tags && Number.isFinite(n) && n >= 1) return n;
  let count = 0;
  for (let i = 0; i <= index; i++) if (isCard(feed[i])) count++;
  return count;
}

/** The burning question of chapter `n` (case.json `questions`), trimmed, or undefined. */
export function questionOf(def: Pick<CaseDef, 'questions'>, n: number | undefined): string | undefined {
  if (n === undefined) return undefined;
  const q = def.questions?.[String(n)];
  return typeof q === 'string' && q.trim() ? q.trim() : undefined;
}

/** The burning question shown on the chapter card at feed `index`. */
export const cardQuestion = (def: Pick<CaseDef, 'questions'>, feed: Entry[], index: number) => questionOf(def, chapterAt(feed, index));

/** Chapters the player has reached (delivered cards), each with its title and burning question, in order. */
export function chaptersSeen(def: Pick<CaseDef, 'questions'>, save: Pick<CaseSave, 'feed' | 'delivered'>): { chapter: number; title: string; recap?: string; question?: string; index: number }[] {
  const out: { chapter: number; title: string; recap?: string; question?: string; index: number }[] = [];
  for (let i = 0; i < save.delivered; i++) {
    const e = save.feed[i];
    if (!isCard(e)) continue;
    const chapter = chapterAt(save.feed, i)!;
    out.push({ chapter, title: e.text, recap: e.tags.recap || undefined, question: questionOf(def, chapter), index: i });
  }
  return out;
}

/** The in-game date line at feed index `upto` (exclusive): the last `#date` tag delivered, else `fallback`. */
export function dateAt(feed: Entry[], upto: number, fallback = ''): string {
  for (let i = Math.min(upto, feed.length) - 1; i >= 0; i--) {
    const e = feed[i];
    if (e.k !== 'beat') continue;
    for (const l of [...(e.lines ?? [])].reverse()) if (l.tags.date?.trim()) return l.tags.date.trim();
    if (typeof e.tags.date === 'string' && e.tags.date.trim()) return e.tags.date.trim();
  }
  return fallback;
}

/** Whether an album shows on the phone yet (its `requires` hold). A lock is separate: a shown album may be locked. */
export const albumShown = (a: Pick<AlbumDef, 'requires'>, save: CaseSave) => meets(a.requires, save);

/** Problems with chapter questions, for the case checker. */
export function checkChapters(def: CaseDef): string[] {
  const errs: string[] = [];
  const total = Math.max(1, Math.floor(def.meta.chapters ?? 1));
  for (const [k, v] of Object.entries(def.questions ?? {})) {
    const n = Number(k);
    if (!Number.isInteger(n) || n < 1 || n > total) errs.push(`questions."${k}": not a chapter number (1 to ${total})`);
    if (typeof v !== 'string' || !v.trim()) errs.push(`questions."${k}": needs text`);
  }
  return errs;
}
