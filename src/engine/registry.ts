/**
 * The block registry: every story block, evidence kind and sound is looked up here by id.
 * The core registry holds the engine's built-in blocks; each case gets a child registry
 * that its plugins.ts fills, so a case's plug-ins never leak into another case.
 * React is referenced for types only, so the engine core stays UI-free.
 */
import type { ComponentType } from 'react';
import type { Beat, Entry } from './types';

/** How an evidence kind turns an answer into the canonical string its hash is made from. */
export interface EvidenceLogic<C = any> {
  serialize(answer: unknown, config: C): string;
  /** Problems with a config; empty means fine. Run by the case checker. */
  check?(config: C): string[];
  /**
   * Extra config fields derived from the solution at authoring time (e.g. per-pin hashes).
   * `npm run hashes` merges the result into the evidence's config.
   */
  authorConfig?(caseId: string, evidenceId: string, solution: unknown, config: C): Partial<C>;
}

export interface EvidenceKindDef<C = any> {
  logic: EvidenceLogic<C>;
  View: ComponentType<any>;
  /** Shown on evidence cards, e.g. "Photo", "Safe". */
  label?: string;
}

export interface StoryBlockOptions {
  /**
   * "view" claims the line and renders it in the feed (default).
   * "cue" runs a side effect (music, sound, pause) and can sit on any line alongside a view block.
   */
  kind?: 'view' | 'cue';
  /** Following lines carrying this tag are folded into this entry (e.g. #incall lines into a #call). */
  collect?: string;
  /** Full-screen component shown when the entry is delivered (e.g. the ringing phone). The feed waits for it. */
  Takeover?: ComponentType<any>;
  /** The view calls done() when the feed may move on (e.g. a voice note that autoplays). */
  hold?: boolean;
  /** Milliseconds before this entry arrives, given the text. Default: reading-time pacing. */
  pace?(entry: Entry & { k: 'beat' }): number;
  /** For cues: runs when the line is delivered live (music changes, sounds). */
  cue?(value: string, beat: Beat, ctx: CueContext): void;
  /** For cues: extra milliseconds to wait before the line arrives (a dramatic pause). */
  wait?(value: string): number;
  /** Extra tags this block reads on its line (they validate as known). */
  modifiers?: string[];
  /** What the typing indicator says while this entry is on its way, e.g. "is recording a voice note". */
  indicator?: string;
}

export interface StoryBlockDef extends StoryBlockOptions {
  tag: string;
  View?: ComponentType<any>;
}

/** What a cue can reach. Provided by the UI shell. */
export interface CueContext {
  playMusic(trackId: string): void;
  playSound(id: string): void;
}

/** A sound: a URL, or a function that synthesizes it. */
export type SoundDef = string | (() => void);

export class Registry {
  private blocks = new Map<string, StoryBlockDef>();
  private kinds = new Map<string, EvidenceKindDef>();
  private sounds = new Map<string, SoundDef>();
  private mods = new Set<string>();

  constructor(readonly parent?: Registry, readonly owner = 'core') {}

  registerStoryBlock(tag: string, View?: ComponentType<any> | null, options: StoryBlockOptions = {}): void {
    if (!/^[a-z][a-z0-9_-]*$/.test(tag)) throw new Error(`[${this.owner}] story block tag "${tag}" must be lower-case letters, digits, - or _`);
    if (this.blocks.has(tag) || this.mods.has(tag)) throw new Error(`[${this.owner}] story block "${tag}" is registered twice`);
    if (this.parent?.knowsTag(tag)) throw new Error(`[${this.owner}] story block "${tag}" would replace a core block; pick another tag`);
    this.blocks.set(tag, { tag, View: View ?? undefined, ...options });
  }

  registerEvidenceKind(id: string, def: EvidenceKindDef): void {
    if (this.kinds.has(id) || this.parent?.evidenceKind(id)) throw new Error(`[${this.owner}] evidence kind "${id}" is registered twice`);
    if (typeof def?.logic?.serialize !== 'function' || !def.View) throw new Error(`[${this.owner}] evidence kind "${id}" needs logic.serialize and a View`);
    this.kinds.set(id, def);
  }

  registerSound(id: string, sound: SoundDef): void {
    this.sounds.set(id, sound);
  }

  /** Tags that never claim a line but are read by blocks (#speaker, #me...). */
  registerModifier(tag: string): void {
    this.mods.add(tag);
  }

  storyBlock(tag: string): StoryBlockDef | undefined {
    return this.blocks.get(tag) ?? this.parent?.storyBlock(tag);
  }

  evidenceKind(id: string): EvidenceKindDef | undefined {
    return this.kinds.get(id) ?? this.parent?.evidenceKind(id);
  }

  sound(id: string): SoundDef | undefined {
    return this.sounds.get(id) ?? this.parent?.sound(id);
  }

  knowsTag(tag: string): boolean {
    if (this.blocks.has(tag) || this.mods.has(tag)) return true;
    for (const b of this.blocks.values()) if (b.modifiers?.includes(tag) || b.collect === tag) return true;
    return !!this.parent?.knowsTag(tag);
  }

  /** Ids registered here (not in the parent). For tests and docs. */
  own() {
    return { blocks: [...this.blocks.keys()], kinds: [...this.kinds.keys()], sounds: [...this.sounds.keys()] };
  }

  all(): { blocks: string[]; kinds: string[]; sounds: string[] } {
    const mine = this.own();
    const up = this.parent?.all() ?? { blocks: [], kinds: [], sounds: [] };
    return { blocks: [...up.blocks, ...mine.blocks], kinds: [...up.kinds, ...mine.kinds], sounds: [...up.sounds, ...mine.sounds] };
  }
}
