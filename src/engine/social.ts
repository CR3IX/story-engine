/**
 * The `social` app's data (docs/blocks-v6.md, block 1): a social feed and profiles, all from case.json.
 *
 *   "social": {
 *     "accounts": { "<handle>": { "name": "Ruth Hale", "character": "Ruth", "art": "avatar", "bio": "...",
 *                                 "followers": 312, "following": 180 } },
 *     "posts":    [{ "id": "p1", "account": "<handle>", "photo": "<art>", "photos": ["<art>", ...], "caption": "...",
 *                    "time": "Thu 22:58", "location": "Harbour Steps", "likes": 41, "likedBy": ["<handle>"],
 *                    "tags": ["<handle>"], "comments": [{ "account": "<handle>", "text": "...", "time": "2h", "likes": 3 }],
 *                    "evidence": "<evidence id>", "hidden": true, "after": "<gate>", "ambient": true }],
 *     "stories":  [{ "id": "s1", "account": "<handle>", "photo": "<art>", "text": "...", "time": "23:10",
 *                    "location": "...", "hidden": true, "after": "<gate>", "until": "<gate>", "minutes": 30 }]
 *   }
 *
 * Posts list newest first. A post or story shows from the start unless `hidden` (then a story line tagged
 * `#post:<id>`, `#story:<id>` or `#share:<id>` reveals it when that line arrives) and while `after` holds (a gate:
 * "clue:x", "flag:x", "evidence:x", "term:x"). A story expires: it is gone once `until` holds, or `minutes` in-game
 * minutes after it showed (the phone's clock). A post is an evidence presentation when it names `evidence`, or when
 * its photo is an evidence's `presentation.photo`: the photo carries the examine marker and opens the puzzle.
 * Pure: no UI.
 */
import type { CaseDef, CaseSave, EvidenceDef } from './types';
import { gateHolds, seenAt } from './runtime';
import { presentedOnPhoto } from './visual';

export interface SocialAccount {
  /** Display name. */
  name: string;
  /** The character this account belongs to (avatar and colour fall back to theirs). */
  character?: string;
  /** Art key for the avatar. */
  art?: string;
  bio?: string;
  followers?: number;
  following?: number;
  /** A small check by the name. */
  verified?: boolean;
}

export interface SocialComment {
  account: string;
  text: string;
  time?: string;
  likes?: number;
}

export interface SocialPost {
  id: string;
  account: string;
  /** One photo (art key), or several in `photos` (a swipeable set). A post may also be text only. */
  photo?: string;
  photos?: string[];
  caption?: string;
  /** As written, e.g. "Thu 22:58" or "2h". */
  time?: string;
  location?: string;
  likes?: number;
  /** Handles shown as "Liked by ..." (tap opens the profile). */
  likedBy?: string[];
  /** Handles tagged in the photo ("with ..."); the post shows on their profile's Tagged tab. */
  tags?: string[];
  comments?: SocialComment[];
  /** Evidence this post presents: its photo carries the examine marker and opens the puzzle. */
  evidence?: string;
  /** Hidden until a #post:<id> or #share:<id> line arrives. */
  hidden?: boolean;
  /** Shows only while this gate holds ("clue:x", "flag:x", "evidence:x", "term:x"). */
  after?: string;
  /** A lived-in post with no clue in it (counts as ambient content for the checker). */
  ambient?: boolean;
}

export interface SocialStory {
  id: string;
  account: string;
  photo?: string;
  text?: string;
  time?: string;
  location?: string;
  hidden?: boolean;
  after?: string;
  /** Gone once this gate holds. */
  until?: string;
  /** Gone this many in-game minutes after it showed. */
  minutes?: number;
  ambient?: boolean;
}

export interface SocialConfig {
  accounts: Record<string, SocialAccount>;
  posts?: SocialPost[];
  stories?: SocialStory[];
}

/** Story tags that reveal social content: #post:<id> and #story:<id> (cues), #share:<id> (a shared-post card). */
export const SOCIAL_TAGS = ['post', 'story', 'share'] as const;

export const posts = (def: Pick<CaseDef, 'social'>) => def.social?.posts ?? [];
export const stories = (def: Pick<CaseDef, 'social'>) => def.social?.stories ?? [];
export const account = (def: Pick<CaseDef, 'social'>, handle: string) => def.social?.accounts?.[handle];

/** Feed index of the line that revealed a post or story (#post / #story / #share), if the story has sent one. */
export function revealIndex(save: CaseSave, id: string, kind: 'post' | 'story'): number | undefined {
  const tags = kind === 'post' ? ['post', 'share'] : ['story'];
  for (let i = 0; i < save.feed.length; i++) {
    const e = save.feed[i];
    if (e.k === 'beat' && tags.some((t) => splitIds(e.tags[t]).includes(id))) return i;
  }
  return undefined;
}

const splitIds = (v: string | undefined) => (v ? v.split(/[\s,]+/).filter(Boolean) : []);

/** Where a post or story stands: hidden (not yet), shown (with the index that revealed it, -1 from the start). */
export function shownAt(save: CaseSave, item: { id: string; hidden?: boolean; after?: string }, kind: 'post' | 'story'): number | undefined {
  if (item.after && !gateHolds(item.after, save)) return undefined;
  if (!item.hidden) return -1;
  const at = revealIndex(save, item.id, kind);
  return at !== undefined && seenAt(save, at) ? at : undefined;
}

export function visiblePosts(def: CaseDef, save: CaseSave): (SocialPost & { at: number })[] {
  return posts(def).flatMap((p) => {
    const at = shownAt(save, p, 'post');
    return at === undefined ? [] : [{ ...p, at }];
  });
}

/**
 * Stories showing now. `minutesSince(at)` gives the in-game minutes since feed index `at` (-1: since the case
 * started); the phone passes its clock. Without it, `minutes` never expires a story.
 */
export function visibleStories(def: CaseDef, save: CaseSave, minutesSince?: (at: number) => number): (SocialStory & { at: number })[] {
  return stories(def).flatMap((s) => {
    const at = shownAt(save, s, 'story');
    if (at === undefined) return [];
    if (s.until && gateHolds(s.until, save)) return [];
    if (s.minutes !== undefined && minutesSince && minutesSince(at) >= s.minutes) return [];
    return [{ ...s, at }];
  });
}

/** The photos of a post, in order. */
export const postPhotos = (p: SocialPost) => [...(p.photo ? [p.photo] : []), ...(p.photos ?? [])];

/** The evidence a post presents: its own `evidence`, else an evidence presented on one of its photos. */
export function postEvidence(def: CaseDef, p: SocialPost): EvidenceDef | undefined {
  if (p.evidence) return def.evidence.find((e) => e.id === p.evidence);
  for (const art of postPhotos(p)) {
    const e = presentedOnPhoto(def, art)[0];
    if (e) return e;
  }
  return undefined;
}

/**
 * A line arrived (feed index `at`): the posts it reveals hand over the evidence they present, as a photo does
 * (the session calls this for every line).
 */
export function socialLineFound(def: CaseDef, save: CaseSave, tags: Record<string, string>, at: number): void {
  if (!def.social) return;
  for (const id of [...splitIds(tags.post), ...splitIds(tags.share)]) {
    const p = posts(def).find((x) => x.id === id);
    const ev = p && postEvidence(def, p);
    if (ev && save.found[ev.id] === undefined) save.found[ev.id] = at;
  }
}

/** Posts on show from the start (not hidden) hand over their evidence at once, like a page presentation. */
export function reachSocial(def: CaseDef, save: CaseSave): void {
  if (!def.social) return;
  for (const p of posts(def)) {
    if (p.hidden || (p.after && !gateHolds(p.after, save))) continue;
    const ev = postEvidence(def, p);
    if (ev && save.found[ev.id] === undefined) save.found[ev.id] = -1;
  }
}

/** Posts on an account's profile (its own) and the posts it is tagged in. */
export function profilePosts(def: CaseDef, save: CaseSave, handle: string) {
  const all = visiblePosts(def, save);
  return { own: all.filter((p) => p.account === handle), tagged: all.filter((p) => p.tags?.includes(handle)) };
}

/** Problems with case.json "social" and the #post / #story / #share tags (for the checker). */
export function checkSocial(def: CaseDef, tags: { key: string; value: string }[]): string[] {
  const errs: string[] = [];
  const s = def.social;
  const usesTags = tags.filter((t) => (SOCIAL_TAGS as readonly string[]).includes(t.key));
  if (!s) {
    for (const t of usesTags) errs.push(`story tag #${t.key}:${t.value}: the case has no "social"`);
    return errs;
  }
  const art = (k: string | undefined, where: string) => {
    if (k && !(k in def.assets.art)) errs.push(`social ${where}: art "${k}" not found in assets/art/`);
  };
  const accounts = s.accounts ?? {};
  if (!Object.keys(accounts).length) errs.push('social.accounts: needs at least one account');
  const handle = (h: string, where: string) => {
    if (!accounts[h]) errs.push(`social ${where}: no account "${h}" in social.accounts`);
  };
  for (const [h, a] of Object.entries(accounts)) {
    if (!/^[a-z0-9._]{1,30}$/.test(h)) errs.push(`social account "${h}": a handle is lower-case letters, digits, . or _ (at most 30)`);
    if (!a.name) errs.push(`social account "${h}": needs a name`);
    art(a.art, `account "${h}"`);
    if (a.character && !def.characters?.[a.character]) errs.push(`social account "${h}": character "${a.character}" is not in "characters"`);
  }
  const gate = (g: string | undefined, where: string) => {
    if (g !== undefined && !/^((clue|flag|evidence|term):)?[A-Za-z0-9_-]+$/.test(g)) errs.push(`social ${where}: gate "${g}" must be clue:<id>, flag:<id>, evidence:<id> or term:<id>`);
    const [k, v] = g?.includes(':') ? g.split(':') : ['flag', g];
    if (k === 'evidence' && v && !def.evidence.some((e) => e.id === v)) errs.push(`social ${where}: no evidence "${v}"`);
    if (k === 'clue' && v && !def.clues.some((c) => c.id === v)) errs.push(`social ${where}: no clue "${v}"`);
  };
  const ids = new Set<string>();
  for (const p of s.posts ?? []) {
    const at = `post "${p.id}"`;
    if (!p.id) errs.push('social.posts: every post needs an id');
    if (ids.has(p.id)) errs.push(`social ${at}: id used twice (posts and stories share ids)`);
    ids.add(p.id);
    handle(p.account, at);
    for (const ph of postPhotos(p)) art(ph, at);
    for (const h of [...(p.tags ?? []), ...(p.likedBy ?? [])]) handle(h, `${at} tag/like`);
    for (const c of p.comments ?? []) {
      handle(c.account, `${at} comment`);
      if (!c.text?.trim()) errs.push(`social ${at}: a comment needs text`);
    }
    if (!postPhotos(p).length && !p.caption) errs.push(`social ${at}: needs a photo or a caption`);
    if (p.evidence && !def.evidence.some((e) => e.id === p.evidence)) errs.push(`social ${at}: no evidence "${p.evidence}"`);
    if (p.evidence && !postPhotos(p).length) errs.push(`social ${at}: a post that presents evidence needs a photo`);
    gate(p.after, at);
  }
  for (const st of s.stories ?? []) {
    const at = `story "${st.id}"`;
    if (!st.id) errs.push('social.stories: every story needs an id');
    if (ids.has(st.id)) errs.push(`social ${at}: id used twice (posts and stories share ids)`);
    ids.add(st.id);
    handle(st.account, at);
    art(st.photo, at);
    if (!st.photo && !st.text) errs.push(`social ${at}: needs a photo or text`);
    if (st.minutes !== undefined && !(typeof st.minutes === 'number' && st.minutes > 0)) errs.push(`social ${at}: minutes must be above 0`);
    gate(st.after, at);
    gate(st.until, `${at} until`);
  }
  const postIds = new Set((s.posts ?? []).map((p) => p.id));
  const storyIds = new Set((s.stories ?? []).map((x) => x.id));
  for (const t of usesTags)
    for (const id of splitIds(t.value)) {
      if (t.key === 'story' ? !storyIds.has(id) : !postIds.has(id)) errs.push(`story tag #${t.key}:${t.value}: no ${t.key === 'story' ? 'story' : 'post'} "${id}" in social`);
    }
  for (const t of usesTags) if (!splitIds(t.value).length) errs.push(`story tag #${t.key}: needs an id`);
  return errs;
}
