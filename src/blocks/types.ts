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
}

export type { Beat };
