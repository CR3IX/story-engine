/**
 * Core data model. A case is pure data plus an ink story:
 * puzzles give pieces, and the case's meta puzzle needs the pieces together.
 */

export interface CaseMeta {
  id: string;
  /** Bump when puzzles change in a way old saves can't follow. */
  version: number;
  title: string;
  blurb: string;
  /** Expected play time in minutes, [low, high]. */
  minutes: [number, number];
  difficulty: 1 | 2 | 3 | 4 | 5;
  tags?: string[];
  /** Marks engine test content, not a real case. */
  sample?: boolean;
  /** Inline SVG markup for the library card. */
  cover?: string;
}

/** A piece of evidence a puzzle hands over. Feeds the meta puzzle. */
export interface PieceDef {
  id: string;
  /** Short name shown on the evidence board, e.g. "The tablet note". */
  label: string;
  /** The piece itself: a word, number, symbol or phrase. */
  value: string;
  /** One line of context shown under the value. */
  detail?: string;
}

/** What must be true before a puzzle opens. All listed conditions must hold. */
export interface Requirement {
  puzzles?: string[];
  flags?: string[];
  pieces?: { of: string[]; atLeast: number };
}

export interface PuzzleDef<C = unknown> {
  id: string;
  /** Puzzle type id from the registry, e.g. "pattern". */
  type: string;
  title: string;
  prompt: string;
  config: C;
  /** sha256 of `${caseId}:${puzzleId}:${canonical answer}`. Generate with `npm run hashes`. */
  answerHash: string;
  /** Pieces handed over on solve. */
  gives: string[];
  /** Three to six hints, from a nudge to nearly the answer. */
  hints: string[];
  requires?: Requirement;
  /** Pieces shown beside this puzzle (the meta's feeders). */
  inputs?: string[];
  /** Shown after a wrong answer when the type has nothing more specific. */
  wrongFeedback?: string;
}

export interface CaseDef {
  meta: CaseMeta;
  /** Compiled ink JSON. Knots: intro, after_<puzzleId>, finale. */
  story: string;
  pieces: PieceDef[];
  puzzles: PuzzleDef[];
  /** Id of the meta puzzle that closes the case. */
  metaPuzzle: string;
  /** Inline SVG markup the story can show with the tag #img:<key>. */
  art?: Record<string, string>;
}

/** Plain-language solutions, kept out of the app bundle. Used by tests and `npm run hashes`. */
export type Solutions = Record<string, unknown>;

export type FeedItem =
  | { k: 'line'; text: string; speaker?: string; style?: 'say' | 'me' | 'note' | 'title'; img?: string; recap?: string }
  | { k: 'piece'; piece: string }
  | { k: 'solved'; puzzle: string }
  | { k: 'unlock'; puzzle: string };

export interface Choice {
  index: number;
  text: string;
}

/** Everything about one player's progress in one case. Plain JSON so any store can keep it. */
export interface CaseSave {
  schema: 1;
  caseId: string;
  caseVersion: number;
  startedAt: number;
  updatedAt: number;
  finishedAt?: number;
  ink?: string;
  feed: FeedItem[];
  choices: Choice[];
  solved: Record<string, number>;
  answers: Record<string, unknown>;
  pieces: string[];
  flags: string[];
  hints: Record<string, number>;
  mistakes: Record<string, number>;
  drafts: Record<string, unknown>;
  /** Puzzle ids the player has opened at least once. */
  seen: Record<string, true>;
}
