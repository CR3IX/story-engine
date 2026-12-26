/**
 * The public plug-in API: the ONLY engine module a case may import (enforced by a test).
 *
 * A case that needs something the core blocks don't cover adds cases/<id>/plugins.ts:
 *
 *   import { definePlugins } from '../../src/plugin-api';
 *   export default definePlugins(({ registerStoryBlock, registerEvidenceKind, registerSound, asset }) => {
 *     registerStoryBlock('radio', RadioMessage);                   // story tag #radio:<art>
 *     registerEvidenceKind('combo', { logic, View: ComboLock });    // evidence kind "combo"
 *     registerSound('clunk', asset('sfx/clunk.mp3'));              // #sfx:clunk
 *   });
 *
 * Registrations go into that case's own registry, so plug-ins never leak into other cases,
 * and a plug-in can't replace a core block. The case checker validates plug-in tags and kinds
 * exactly like core ones.
 */
import type { ComponentType } from 'react';
import type { EvidenceKindDef, SoundDef, StoryBlockOptions } from './engine/registry';

export interface PluginApi {
  /** Adds a story block for lines tagged #<tag> (or #<tag>:<value>). Component gets StoryBlockProps. */
  registerStoryBlock(tag: string, Component: ComponentType<any> | null, options?: StoryBlockOptions): void;
  /** Adds an evidence kind usable as `"kind": "<id>"` in case.json. View gets EvidenceViewProps. */
  registerEvidenceKind<C = any>(id: string, def: EvidenceKindDef<C>): void;
  /** Adds a sound for #sfx:<id>: a URL (see asset()) or a function that synthesizes it. */
  registerSound(id: string, sound: SoundDef): void;
  /** URL of a file in this case's assets/ folder, e.g. asset('sfx/clunk.mp3'). Throws if missing. */
  asset(path: string): string;
}

export type PluginSetup = (api: PluginApi) => void;

/** Wraps a case's plug-in setup. The loader calls it with an API bound to that case. */
export function definePlugins(setup: PluginSetup): PluginSetup {
  return setup;
}

// Types a plug-in needs.
export type { EvidenceKindDef, EvidenceLogic, SoundDef, StoryBlockOptions, CueContext } from './engine/registry';
export type { StoryBlockProps, TakeoverProps, EvidenceViewProps, BlockContext, BeatEntry } from './blocks/types';
export type { Beat, ClueDef, EvidenceDef, Character, Entry } from './engine/types';

// Building blocks a plug-in may reuse, so custom blocks look and sound like the rest of the game.
export { Art } from './blocks/ui/Art';
export { AnswerSlots, useAnswerSlots } from './blocks/ui/AnswerSlots';
export { Viewer } from './blocks/ui/Viewer';
export { CompareTray, Crop, type CompareConfig, type CompareItem } from './blocks/ui/Compare';
export { ClueStrip } from './blocks/evidence/caseboard';
export { Scene, SceneTools } from './blocks/evidence/riddle';
export { drawTool, rayToEdge, lineStroke, addStroke, inRegion, regionCenter, type DrawConfig, type Region, type Stroke } from './blocks/ui/draw';
export { sfx } from './audio/audio';
export { normalize } from './engine/answers';
/** Canonical form for typed word answers: letters and digits only, upper case. */
export const lettersOnly = (a: unknown) => String(a ?? '').toUpperCase().replace(/[^A-Z0-9]/g, '');
