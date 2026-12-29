/**
 * Core data model (engine v2). A case is pure data (case.json) plus an ink story and assets.
 * Players examine evidence; solving evidence gives clues; every clue stays on the Clue sheet,
 * and the final evidence (usually a case board) needs the clues together.
 * No UI and no case knowledge in this folder.
 */

export interface CaseMeta {
  id: string;
  /** Bump when evidence changes in a way old saves can't follow. */
  version: number;
  title: string;
  blurb: string;
  /** Expected play time in minutes, [low, high]. */
  minutes: [number, number];
  difficulty: 1 | 2 | 3 | 4 | 5;
  tags?: string[];
  /** Marks engine sample content, not a full case. */
  sample?: boolean;
  /** Art key for the library card (assets/art/<key>.svg). */
  cover?: string;
  /** Library sort key, lower first. */
  order?: number;
  /** Keep the case out of the library (still loadable by id, still checked; the library's ?all=1 shows it). */
  hidden?: boolean;
  /**
   * Chapters the whole case will have when it is complete (default 1). With `released` lower, the case ships
   * chapter by chapter: the story stops at the line tagged `#chapter:<released + 1>` ("Chapter 2 coming soon"),
   * the library shows "Chapter 1 of N", and saves carry over when the next chapter ships (keep `version`).
   */
  chapters?: number;
  /** Chapters playable in this build (default: all of `chapters`). */
  released?: number;
}

/** Someone who texts, sends voice notes or calls. Keyed by the name used in #speaker / #call. */
export interface Character {
  name: string;
  /** Art key for the avatar. */
  art?: string;
  /** One line under the name on the call screen, e.g. "Inspector, Colaba police". */
  role?: string;
  /** Bubble colour for this character's messages. */
  color?: string;
  /** Phone shell: the Messages thread this character's lines go to by default (default: their own, keyed by name). */
  thread?: string;
  /**
   * Phone shell: false keeps the character out of Contacts until they have written or called (an anonymous
   * number that only turns up later). Default true: every character is a contact from the start.
   */
  contact?: boolean;
}

/** What the player learns by examining evidence (or from the story). Lives on the Clue sheet. */
export interface ClueDef {
  id: string;
  title: string;
  text: string;
  art?: string;
  /**
   * The clue as one line on the clue sheet (e.g. "Ruth's PIN was the 11th of August."). With it, the clue sheet
   * shows the line instead of a card, and a solve shows no clue card: the next door opens instead.
   */
  fact?: string;
}

/** What must be true before evidence opens. All listed conditions must hold. */
export interface Requirement {
  evidence?: string[];
  flags?: string[];
  clues?: string[] | { of: string[]; atLeast: number };
}

export interface EvidenceDef<C = any> {
  id: string;
  /** Evidence kind id from the registry (core or plug-in), e.g. "riddle", "caseboard". */
  kind: string;
  title: string;
  /** What the player is asked to do, one or two sentences. */
  prompt: string;
  /** Art key for the evidence card thumbnail. */
  thumb?: string;
  /** Kind-specific settings. Strings of the form "@art:<key>" resolve to the art asset. */
  config: C;
  /** sha256 of `${caseId}:${evidenceId}:${canonical answer}`. Written by `npm run hashes`. */
  answerHash: string;
  /** Clue ids handed over on solve. */
  clues: string[];
  /** Three to six hints, from a nudge to nearly the answer. */
  hints: string[];
  requires?: Requirement;
  /** The evidence that closes the case. Exactly one per case. */
  final?: boolean;
  /** Shown after a wrong answer when the kind has nothing more specific. */
  wrongFeedback?: string;
  /**
   * Phone shell: the app this evidence opens in (e.g. "notes" for a case file, "archive" for a search,
   * "photos" for a lock over an album). Default: the kind's own app, else the Evidence app.
   */
  app?: string;
  /** Flags set when it is solved (e.g. "backup" lets deleted messages be recovered). */
  flags?: string[];
  /** Hashes of other accepted answers (written by `npm run hashes` from a solution { "$any": [...] }). */
  altHashes?: string[];
  /**
   * Where the evidence lives on the phone (docs/visual-evidence-v4.md): attached to a photo (in Photos and in any
   * chat attachment of that art), a lock over an app or an album, or on a Browser page. Without it the evidence
   * lives on its board only (the Evidence app). The board view is always reachable from the in-phone one.
   */
  presentation?: Presentation;
  /** What a solve opens within seconds: the next door (a voice note, a call, an app / album / page, a new lead). */
  door?: DoorDef;
}

/** Where a visual evidence item appears on the phone. Give exactly one of photo, app, album, page (or none: board only). */
export interface Presentation {
  /** Art key of a photo: the photo carries an examine marker in Photos and in chat attachments. */
  photo?: string;
  /** App id: the evidence is a lock over that app (like phone.locks). */
  app?: string;
  /** Album id (phone.albums): a lock over the album, or with lock false an examine card at the top of it. */
  album?: string;
  /** Browser page url: a lock over the page, or with lock false an examine card at the top of it. */
  page?: string;
  /** For album and page: whether the place stays shut until solved. Default: true for lock kinds, false otherwise. */
  lock?: boolean;
  /** The detective's own note shown with the marker, e.g. "This photo bothers me. Look at the fridge." */
  note?: string;
  /** Label of the examine marker (default "Examine"). */
  marker?: string;
}

/**
 * The next door a solve opens (docs/visual-evidence-v4.md rule 4). The story's after_<id> knot still says what
 * happens (a voice note, a call); the door says how the phone gets the player there within seconds.
 */
export interface DoorDef {
  /**
   * "voice": go to the conversation the next story line arrives in; "call": close the evidence so the call rings;
   * "open": go to `open` (an unlocked app, album or page); "lead": stay, and announce the new lead.
   * Default: "open" when `open` is set or the evidence locks a place, else "voice".
   */
  kind?: 'voice' | 'call' | 'open' | 'lead';
  /** Where "open" goes: an app and its params, e.g. { "app": "photos", "params": { "album": "hidden" } }. */
  open?: { app: string; params?: Record<string, unknown> };
  /** Lead id(s) given at the solve. */
  lead?: string | string[];
  /** Milliseconds between the solve and the door (default 1100). */
  delay?: number;
}

/**
 * A lead: an in-world pointer to where to look next ("Check her photos from that night."). Given by a story
 * line tagged #lead:<id> (a character's message or the detective's note) or by a solve (door.lead). It badges the
 * app it points to, is listed in Notes > Open leads with that app's icon, opens the exact place on tap, and
 * clears when its evidence is solved (or its `until` gate holds).
 */
export interface LeadDef {
  id: string;
  /** The pointer, as the player reads it in Notes. */
  text: string;
  /** The evidence it points to: the lead opens where that evidence lives, and clears when it is solved. */
  evidence?: string;
  /** Where the lead opens, when not the evidence's place: an app and its params. */
  open?: { app: string; params?: Record<string, unknown> };
  /** A gate that clears the lead ("clue:x", "flag:x", "evidence:x", "term:x"); default: evidence solved. */
  until?: string;
}

/**
 * A word or phrase the player can collect from any text on the phone (messages, transcripts, pages, notes)
 * into the word list in Notes. Kinds that need input offer collected terms as chips.
 */
export interface TermDef {
  id: string;
  /** The words as they appear (matching ignores case); also the value a chip enters. */
  text: string;
  /** A category the input kinds filter by: "person", "place", "time", "object", or any word. */
  kind?: string;
  /** Other spellings that collect the same term. */
  aliases?: string[];
}

/** One record in a searchable archive (call transcripts, voice notes, emails, a cloud drive). */
export interface ArchiveRecord {
  id: string;
  /** The words search looks through (a transcript, an email body). Shown in full when opened. */
  text: string;
  title?: string;
  /** A character key (or any name) shown as who said / wrote it. */
  speaker?: string;
  /** Shown as written, e.g. "12 Nov, 23:47". Results list oldest first in archive order. */
  date?: string;
  /** Voice clip (assets/voice/<clip>.mp3) played when opened. */
  voice?: string;
  /** Art key shown when opened. */
  art?: string;
  /** The record is left out of results until this holds. */
  requires?: Requirement;
  /**
   * The record only shows when the search includes one of these words (case-insensitive), so a common
   * word can't reach it early. Default: any matching search finds it.
   */
  findBy?: string[];
  /** Term ids the player collects by opening it. */
  terms?: string[];
  /** Voices tool: what to speak instead of `text` (pronunciation fixes). */
  say?: string;
  /** Voices tool: force the telephone filter on (true) or off (false). Default off. */
  phone?: boolean;
}

export interface ArchiveDef {
  /** Shown at the top of the search screen, e.g. "Line archive". */
  title?: string;
  records: ArchiveRecord[];
}

/** The contents of cases/<id>/case.json. Data only: no code, no markup outside assets. */
export interface CaseData {
  format: 2;
  meta: CaseMeta;
  /** Display name for the detective's own lines (#me). Default "You". */
  me?: string;
  characters?: Record<string, Character>;
  /** Speaker name → TTS voice id, read by `npm run voices`. */
  voices?: Record<string, string | { voice: string; speed?: number; phone?: boolean }>;
  /** Values for {variables} in voiced lines (e.g. the player's name as spoken). */
  voiceVars?: Record<string, string>;
  clues: ClueDef[];
  evidence: EvidenceDef[];
  /** How the phone shell looks for this case: apps, home screen, threads, browser pages, albums. All optional. */
  phone?: PhoneConfig;
  /**
   * Cutscenes by id (also read from cutscenes/<id>.json files in the case folder).
   * Format: src/blocks/cutscene/schema.ts (CutsceneDef). Played with #cutscene:<id>.
   */
  cutscenes?: Record<string, CutsceneData>;
  /** A cutscene that plays before the first line of the story. */
  openingCutscene?: string;
  /** Collectable words and phrases (see TermDef). */
  terms?: TermDef[];
  /** "marked" (default): terms are underlined and a tap collects them. "hidden": no marks; a long-press collects. */
  termStyle?: 'marked' | 'hidden';
  /** Searchable archives by id, used by the `search` evidence kind. */
  archives?: Record<string, ArchiveDef>;
  /** Leads (pointers to where to look next), given by #lead:<id> or a solve's door. */
  leads?: LeadDef[];
  /**
   * The burning question of each chapter, by chapter number: `{ "1": "Who opened Sparrow's last message?" }`.
   * Shown on that chapter's card and in Notes. A chapter card is chapter n by its `#chapter:n` tag, else by its
   * place among the `#title` cards. (A per-chapter in-game date is the `#date:<text>` story tag.)
   */
  questions?: Record<string, string>;
  /**
   * Human pace (docs/pacing-v5.md), all optional: `{ "maxIncoming": 2, "wpm": 230, "minMs": 1800 }` and more
   * (src/engine/pacing.ts Pacing). `"check": false` makes the checker's pacing errors warnings (hidden samples).
   */
  pacing?: Partial<import('./pacing').Pacing>;
  /** Blocks v6 (docs/blocks-v6.md): the `social` app's accounts, posts and stories (src/engine/social.ts). */
  social?: import('./social').SocialConfig;
  /** Blocks v6: the recap card shown on return after a break (src/engine/recap.ts); false turns it off. */
  recap?: import('./recap').RecapConfig | false;
  /** Blocks v6: per-character attitude set by #tone choices (src/engine/tone.ts). Never gates evidence or the ending. */
  tone?: import('./tone').ToneConfig;
}

/** The engine's view of a cutscene: the block (src/blocks/cutscene) owns the full format. */
export interface CutsceneData {
  title: string;
  shots: unknown[];
  [key: string]: unknown;
}

/** A Messages thread: one contact or a group. Keyed by id; a character's own thread is keyed by their name. */
export interface ThreadDef {
  name: string;
  /** Art key for the thread's picture (default: the character's avatar). */
  art?: string;
  /** Character keys in a group thread (for avatars and names). */
  members?: string[];
  /**
   * Blocks v6: a lived-in thread with no clues (a group chat about a cake, a dentist reminder). Its lines arrive
   * gently (no banner, no sound, at most one unread on its badge), never count toward turn-taking and never interrupt.
   */
  ambient?: boolean;
}

/** A page of the in-game web (Browser app). No real internet: every page is case data. */
export interface WebPage {
  /** Address shown in the bar, e.g. "ashgroves.example/sale". Unique. */
  url: string;
  title: string;
  /** Site name shown above the title. */
  site?: string;
  /** Extra words search should match. */
  keywords?: string[];
  /** false keeps the page out of search (reachable by link only). Default true. */
  indexed?: boolean;
  /** Evidence id of a lock (e.g. kind `unlock`) that must be solved before the page shows. */
  lock?: string;
  blocks: WebBlock[];
}

export type WebBlock =
  | { type: 'heading'; text: string; level?: 1 | 2 | 3 }
  | { type: 'text'; text: string }
  | { type: 'image'; art: string; caption?: string }
  | { type: 'link'; url: string; text: string }
  | { type: 'results'; query?: string; items: { url: string; title: string; snippet?: string }[] };

/** A Photos album (case.json phone.albums). */
export interface AlbumDef {
  id: string;
  title: string;
  photos: string[];
  /** Evidence id: the album shows locked and opens that evidence until it is solved. */
  lock?: string;
  /** The album is hidden (not listed, its photos not reachable) until these hold, like evidence `requires`. */
  requires?: Requirement;
}

/** case.json "phone": everything optional; defaults give every standard app and one thread per character. */
export interface PhoneConfig {
  /** App ids on the home screen, in order (core apps or plug-in apps). Default: every standard app. */
  apps?: string[];
  /** App ids in the dock (up to 4). Default: the first four of apps that are messaging-like. */
  dock?: string[];
  /** Art key for the home-screen wallpaper (and the lock screen unless lockWallpaper is set). */
  wallpaper?: string;
  lockWallpaper?: string;
  /** In-game time when the case starts, "HH:MM" (24 h). #time:HH:MM in the story moves it. */
  clock?: string;
  /** Date line on the lock screen, e.g. "Friday 12 December". */
  date?: string;
  /** Carrier name in the status bar. */
  carrier?: string;
  /** Group or renamed threads. Character threads need no entry. */
  threads?: Record<string, ThreadDef>;
  /** Thread for narration that has no speaker anywhere near it. Default: the first thread used. */
  defaultThread?: string;
  /**
   * Photos app albums (art keys). Received photos are added on their own. `lock`: evidence that must be solved before
   * the album opens (it shows locked). `requires`: the album is hidden until these hold (a later chapter's album).
   */
  albums?: AlbumDef[];
  /**
   * Locks over apps: app id → evidence id (usually kind `unlock`). Until it is solved, opening the app shows
   * that evidence instead (a lock screen over the app).
   */
  locks?: Record<string, string>;
  /** Renames apps on the home screen, e.g. { "archive": "Line archive" }. */
  names?: Record<string, string>;
  /** Replaces app icons with case art: app id → art key (a square image; the tile rounds its corners). */
  icons?: Record<string, string>;
  /** The in-game web. */
  browser?: { home?: string; bookmarks?: string[]; pages: WebPage[] };
}

/** Assets of one case after loading. Art is inline SVG markup or a URL; audio is URLs. */
export interface AssetBank {
  art: Record<string, string>;
  voice: Record<string, string>;
  music: Record<string, string>;
  sfx: Record<string, string>;
  /** Every file under assets/, by path relative to assets/ (e.g. "sfx/clunk.mp3"). */
  files: Record<string, string>;
}

/** A fully loaded, playable case. */
export interface CaseDef extends CaseData {
  /** Compiled ink JSON. Knots: intro, after_<evidenceId>, finale. */
  story: string;
  assets: AssetBank;
  /** Core blocks plus this case's plug-ins. */
  registry: import('./registry').Registry;
  /** Evidence ids the story hands over with #evidence (found by scanning the story). */
  handed: string[];
}

/** Plain-language solutions (solutions.json), never bundled. Used by tests and `npm run hashes`. */
export type Solutions = Record<string, unknown>;

/** One line of story as ink produced it: text plus tags (key → value; bare tags map to ""). */
export interface Beat {
  text: string;
  tags: Record<string, string>;
}

export type Entry =
  /** A story line, claimed by a story block ("text" when no block tag claims it; "" for cue-only lines). */
  | (Beat & { k: 'beat'; block: string; lines?: Beat[] })
  /** Engine events, told in the feed. */
  | { k: 'sys'; event: 'unlock' | 'solved' | 'clue'; id: string }
  /** The detective's chosen reply. */
  | { k: 'choice'; text: string };

export interface Choice {
  index: number;
  text: string;
}

/** Everything about one player's progress in one case. Plain JSON so any store can keep it. */
export interface CaseSave {
  schema: 2;
  caseId: string;
  caseVersion: number;
  startedAt: number;
  updatedAt: number;
  finishedAt?: number;
  ink?: string;
  /** Everything the story has said so far; the player has seen feed[0 .. delivered-1]. */
  feed: Entry[];
  delivered: number;
  choices: Choice[];
  solved: Record<string, number>;
  answers: Record<string, unknown>;
  /** Clue id → feed index of the line that gave it (-1: given by solving evidence, shown at once). */
  clues: Record<string, number>;
  /** Evidence id → feed index where the player is handed it. */
  found: Record<string, number>;
  flags: string[];
  hints: Record<string, number>;
  mistakes: Record<string, number>;
  drafts: Record<string, unknown>;
  /** Evidence ids the player has examined at least once. */
  seen: Record<string, true>;
  /** Feed index of a takeover block (e.g. a call) → how it ended. */
  takeovers: Record<number, string>;
  /** UI shell state (e.g. the phone's read markers and clock), opaque to the engine. */
  shell?: Record<string, unknown>;
  /** Cutscene ids in the order the player first saw them (the Cutscenes app replays these). */
  cutscenes: string[];
  /** Collected terms: term id → feed index of the line that gave it (-1: collected by the player, shown at once). */
  terms?: Record<string, number>;
  /**
   * The release stop the player has reached: the chapter that isn't released yet and the feed index of its
   * `#chapter` line. When a build releases that chapter, the session resumes at knot `chapter_<n>`.
   */
  awaiting?: { chapter: number; at: number };
  /** Archive record ids the player has opened, in order. */
  opened?: string[];
  /** Feed indexes of deleted messages the player has recovered. */
  recovered?: number[];
  /**
   * Story knots a solve owes while the player still had a reply open (after_<id>, finale): they run, in order, once
   * that conversation ends, so a solve never drops the open choice.
   */
  queued?: string[];
  /** Anti-brute-force state per evidence id: wrong tries in a row and the lockout end (ms epoch). */
  guard?: Record<string, GuardState>;
  /** Leads given: lead id → feed index of the line that gave it (-1: given by a solve, shown at once). */
  leads?: Record<string, number>;
  /** Blocks v6: attitude per character (#tone choices), e.g. { "Daniel": 1 }. Mirrored into ink as tone_<name>. */
  tone?: Record<string, number>;
}

export interface GuardState {
  fails: number;
  /** Locked until this time (ms since epoch). */
  until?: number;
  /** How many lockouts so far (each one lasts longer when the rule grows). */
  lockouts?: number;
}
