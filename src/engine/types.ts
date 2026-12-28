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
  /** Keep the case out of the library (still loadable by id, still checked). */
  hidden?: boolean;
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
}

/** What the player learns by examining evidence (or from the story). Lives on the Clue sheet. */
export interface ClueDef {
  id: string;
  title: string;
  text: string;
  art?: string;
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
  blocks: WebBlock[];
}

export type WebBlock =
  | { type: 'heading'; text: string; level?: 1 | 2 | 3 }
  | { type: 'text'; text: string }
  | { type: 'image'; art: string; caption?: string }
  | { type: 'link'; url: string; text: string }
  | { type: 'results'; query?: string; items: { url: string; title: string; snippet?: string }[] };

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
  /** Photos app albums (art keys). Received photos are added on their own. */
  albums?: { id: string; title: string; photos: string[] }[];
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
}
