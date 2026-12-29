/**
 * The block registry: every story block, evidence kind and sound is looked up here by id.
 * The core registry holds the engine's built-in blocks; each case gets a child registry
 * that its plugins.ts fills, so a case's plug-ins never leak into another case.
 * React is referenced for types only, so the engine core stays UI-free.
 */
import type { ComponentType } from 'react';
import type { Beat, CaseDef, Entry } from './types';
import type { Lockout } from './guard';
import type { Pacing, TurnRole } from './pacing';

/** How an evidence kind turns an answer into the canonical string its hash is made from. */
export interface EvidenceLogic<C = any> {
  serialize(answer: unknown, config: C): string;
  /** Problems with a config; empty means fine. Run by the case checker (with the case, for cross-references). */
  check?(config: C, def?: CaseDef): string[];
  /** Problems with a written solution beyond its hash (e.g. an item the player can never hold). Run by the checker. */
  checkSolution?(solution: unknown, config: C, def: CaseDef): string[];
  /** Anti-brute-force rule: wrong tries before a lockout. The session refuses answers while locked. */
  lockout?(config: C): Lockout | undefined;
  /**
   * Extra config fields derived from the solution at authoring time (e.g. per-pin hashes).
   * `npm run hashes` merges the result into the evidence's config.
   */
  authorConfig?(caseId: string, evidenceId: string, solution: unknown, config: C): Partial<C>;
  /**
   * What the input wants, in a few words, e.g. "4 digits", "Tap 1 detail", "Put 5 photos in order".
   * Shown on the board and next to the input (a config's own "wants" wins).
   */
  wants?(config: C): string;
}

export interface EvidenceKindDef<C = any> {
  logic: EvidenceLogic<C>;
  View: ComponentType<any>;
  /** Shown on evidence cards, e.g. "Photo", "Safe". */
  label?: string;
  /** Phone shell: the app this kind opens in by default (evidence can override with "app"). */
  app?: string;
  /**
   * "sheet" (default): title, prompt, the view, hints and the result in a scrolling sheet.
   * "full": the view fills the app screen and draws its own chrome (a lock screen, an archive); hints sit in the bar.
   * "visual": a visual puzzle with two presentations (docs/visual-evidence-v4.md): in the phone (where it lives, with
   * the detective's note) and on its own board (picture, what the answer looks like, rule cards, tiered hints).
   * The view gets `mode` and draws the picture and the input; the shell draws the rest.
   */
  layout?: 'sheet' | 'full' | 'visual';
  /** The kind is a lock: presented on an album or a page it shuts that place until solved. */
  lock?: boolean;
  /** Rule cards the board shows for this kind (a config's own "rules" win). */
  rules?: string[];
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
  /**
   * The feed waits for the view's done() (e.g. a voice note, which calls it when the player has played it).
   * Nothing plays by itself (docs/pacing-v5.md): a held block waits for the player's tap.
   */
  hold?: boolean;
  /**
   * How the entry counts for turn-taking (src/engine/pacing.ts): "incoming" (default for a view), "action"
   * (incoming, and the player can tap it to take their turn: a photo, a document, evidence; default for held
   * blocks), "turn" (the player taps through it: default for takeovers and interstitials) or "none".
   */
  turn?: TurnRole;
  /** Reading time the player needs after this entry before the next arrives (ms). Default: from its words. */
  read?(entry: Entry & { k: 'beat' }, pacing: Pacing): number;
  /** What the phone tells the player while the story waits for them to tap this entry, e.g. "Play the voice note". */
  nudge?: string;
  /** Typing time (ms) of this entry once the previous one has been read. Default: proportional to its length. */
  pace?(entry: Entry & { k: 'beat' }): number;
  /** For cues: runs when the line is delivered live (music changes, sounds). */
  cue?(value: string, beat: Beat, ctx: CueContext): void;
  /** For cues: extra milliseconds to wait before the line arrives (a dramatic pause). */
  wait?(value: string): number;
  /** Extra tags this block reads on its line (they validate as known). */
  modifiers?: string[];
  /** What the typing indicator says while this entry is on its way, e.g. "is recording a voice note". */
  indicator?: string;
  /**
   * Phone shell: the app that keeps this block's entries (e.g. "phone" for calls) instead of a Messages thread.
   * Takeover blocks without an app (cutscenes) and interstitials belong to no thread.
   */
  app?: string;
  /** Phone shell: shown full-screen over the phone when it arrives (e.g. a chapter card); the story waits for it. */
  interstitial?: boolean;
}

/**
 * A phone app (Messages, Browser, a case's own app...). The shell draws its icon on the home screen and
 * mounts View full-screen when opened. Types stay loose here so the engine core stays UI-free;
 * src/phone/types.ts gives the props (AppProps).
 */
export interface AppDef {
  name: string;
  /** Icon: a component drawn in the rounded square, or art markup / URL. */
  icon: ComponentType<any> | string;
  /** Icon background (any CSS background), e.g. "linear-gradient(#5f5, #0a4)". */
  tint?: string;
  View: ComponentType<any>;
  /** Number on the icon's badge (0 or undefined hides it). Gets the same props as View minus navigation. */
  badge?(props: any): number;
  /** Shown in the default home screen when case.json lists no apps (core apps). Default true. */
  standard?: boolean;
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
  private appDefs = new Map<string, AppDef>();
  private ext = new Map<string, Map<string, unknown>>();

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

  /** Adds a phone app by id (lower-case). Core apps can't be replaced. */
  registerApp(id: string, def: AppDef): void {
    if (!/^[a-z][a-z0-9_-]*$/.test(id)) throw new Error(`[${this.owner}] app id "${id}" must be lower-case letters, digits, - or _`);
    if (this.appDefs.has(id) || this.parent?.app(id)) throw new Error(`[${this.owner}] app "${id}" is registered twice`);
    if (!def?.View || !def.name || !def.icon) throw new Error(`[${this.owner}] app "${id}" needs a name, an icon and a View`);
    this.appDefs.set(id, def);
  }

  app(id: string): AppDef | undefined {
    return this.appDefs.get(id) ?? this.parent?.app(id);
  }

  /** Every app id, parent's first, in registration order. */
  appIds(): string[] {
    return [...(this.parent?.appIds() ?? []), ...this.appDefs.keys()];
  }

  /**
   * Named extensions for blocks with plug-in points of their own (e.g. cutscene effects):
   * `kind` groups them ("cutscene.effect"), `id` is what case data names. Core ones can't be replaced.
   */
  registerExtension(kind: string, id: string, value: unknown): void {
    if (!/^[a-z][a-z0-9_-]*$/.test(id)) throw new Error(`[${this.owner}] ${kind} "${id}" must be lower-case letters, digits, - or _`);
    if (this.ext.get(kind)?.has(id) || this.parent?.extension(kind, id) !== undefined) throw new Error(`[${this.owner}] ${kind} "${id}" is registered twice`);
    if (!this.ext.has(kind)) this.ext.set(kind, new Map());
    this.ext.get(kind)!.set(id, value);
  }

  extension<T = unknown>(kind: string, id: string): T | undefined {
    return (this.ext.get(kind)?.get(id) as T | undefined) ?? this.parent?.extension<T>(kind, id);
  }

  /** Every id of one extension kind, parent's first. */
  extensionIds(kind: string): string[] {
    return [...(this.parent?.extensionIds(kind) ?? []), ...(this.ext.get(kind)?.keys() ?? [])];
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
    return { blocks: [...this.blocks.keys()], kinds: [...this.kinds.keys()], sounds: [...this.sounds.keys()], apps: [...this.appDefs.keys()] };
  }

  all(): { blocks: string[]; kinds: string[]; sounds: string[]; apps: string[] } {
    const mine = this.own();
    const up = this.parent?.all() ?? { blocks: [], kinds: [], sounds: [], apps: [] };
    return { blocks: [...up.blocks, ...mine.blocks], kinds: [...up.kinds, ...mine.kinds], sounds: [...up.sounds, ...mine.sounds], apps: [...up.apps, ...mine.apps] };
  }
}
