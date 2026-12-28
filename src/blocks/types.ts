/** Props every story block and evidence view receives from the shell. Re-exported by the plug-in API. */
import type { Beat, CaseDef, CaseSave, Character, ClueDef, Entry, EvidenceDef } from '../engine/types';

export interface BlockContext {
  def: CaseDef;
  save: CaseSave;
  /** Art asset by key: inline SVG markup or an image URL. */
  art(key: string | undefined): string | undefined;
  /** The character for a #speaker / #call name (falls back to just the name). */
  character(name: string | undefined): Character;
  /** Display name for the detective. */
  me: string;
  /** Voice clip URL by clip name (#voice:<clip>). */
  voiceUrl(clip: string | undefined): string | undefined;
  openEvidence(id: string): void;
  /** Re-opens a takeover block (e.g. replay or return a call). */
  openTakeover(index: number): void;
  /** Full-screen picture viewer. */
  view(item: { title: string; art?: string; text?: string }): void;
  playSound(id: string): void;
  /** Opens an app of the shell (phone shell only), e.g. openApp('browser', { url }). */
  openApp?(app: string, params?: Record<string, unknown>): void;
  /** Whether a gate holds: "clue:<id>", "flag:<id>", "evidence:<id>", "term:<id>" or a bare flag. */
  gate?(gate: string): boolean;
  /** Message forensics: recover a deleted message (feed index), and whether it was. */
  recover?(index: number): boolean;
  isRecovered?(index: number): boolean;
  /** Archive records: the player opened one (it joins the evidence locker, gives its terms). */
  openRecord?(id: string): void;
  /** URL of a sound by id (case sfx or the shared kit), for players that need a URL. */
  soundUrl?(id: string): string | undefined;
  /** Swaps the screen on top for another (phone shell only), e.g. a solved lock giving way to its album. */
  replaceApp?(app: string, params?: Record<string, unknown>): void;
  /**
   * Phone shell: after a solve, takes the player through the evidence's door (docs/visual-evidence-v4.md):
   * the unlocked place, the conversation the next line arrives in, or back so a call can ring.
   */
  openDoor?(evidenceId: string): void;
}

export type BeatEntry = Entry & { k: 'beat' };

export interface StoryBlockProps {
  entry: BeatEntry;
  /** This block's own tag value, e.g. the clip name for #voice:<clip>. */
  value: string;
  index: number;
  /** True when the line was delivered just now (animate, autoplay); false when re-shown from a save. */
  live: boolean;
  /** For blocks registered with hold: tell the feed it may move on. */
  done(): void;
  ctx: BlockContext;
}

export interface TakeoverProps {
  entry: BeatEntry;
  index: number;
  /** How this takeover ended before, if it did (e.g. "declined"). */
  outcome?: string;
  /** Opened again from the feed (replay or call back) rather than arriving live. */
  replay: boolean;
  close(outcome: string): void;
  ctx: BlockContext;
}

export interface EvidenceViewProps<C = any> {
  evidence: EvidenceDef<C>;
  solved: boolean;
  answer?: unknown;
  draft: unknown;
  setDraft(d: unknown): void;
  /** Checks an answer; shows `wrongMessage` (or the default) if wrong. Returns whether it was right. */
  submit(answer: unknown, wrongMessage?: string): boolean;
  /** Clues the player holds right now. */
  clues: ClueDef[];
  ctx: BlockContext;
  /** Whether an answer is right, recording nothing (e.g. is this opened record the key one). */
  check?(answer: unknown): boolean;
  /** Records a wrong partial check (e.g. a case-file group): a mistake, and a step toward a lockout. */
  miss?(): void;
  /** Milliseconds left in a lockout (0: open). Views show a cooldown. */
  lockedFor?: number;
  /** Wrong tries so far (mistakes) on this evidence. */
  attempts?: number;
  /** Wrong tries left before the next lockout (undefined: no lockout rule). */
  triesLeft?: number;
  /** Full-layout views: leave the evidence (back to where it was opened). */
  onBack?(): void;
  /** Visual kinds: "phone" (where the puzzle lives, compact) or "board" (laid out on its own board). */
  mode?: 'phone' | 'board';
  /** What the input wants ("4 digits", "Tap 1 detail"), from the kind or the config's "wants". */
  wants?: string;
}

export type { Beat };
