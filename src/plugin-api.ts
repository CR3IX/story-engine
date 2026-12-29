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
 *     registerApp('radio', { name: 'Radio', icon: RadioIcon, View: RadioApp }); // "phone": { "apps": ["radio", ...] }
 *   });
 *
 * Registrations go into that case's own registry, so plug-ins never leak into other cases,
 * and a plug-in can't replace a core block. The case checker validates plug-in tags and kinds
 * exactly like core ones.
 */
import type { ComponentType } from 'react';
import type { AppDef, EvidenceKindDef, SoundDef, StoryBlockOptions } from './engine/registry';
import type { CutsceneEffect, CutsceneMotion } from './blocks/cutscene/effects';

export interface PluginApi {
  /** Adds a story block for lines tagged #<tag> (or #<tag>:<value>). Component gets StoryBlockProps. */
  registerStoryBlock(tag: string, Component: ComponentType<any> | null, options?: StoryBlockOptions): void;
  /** Adds an evidence kind usable as `"kind": "<id>"` in case.json. View gets EvidenceViewProps. */
  registerEvidenceKind<C = any>(id: string, def: EvidenceKindDef<C>): void;
  /** Adds a sound for #sfx:<id>: a URL (see asset()) or a function that synthesizes it. */
  registerSound(id: string, sound: SoundDef): void;
  /** Adds a phone app usable in case.json "phone": { "apps": [...] }. View gets AppProps (see src/phone/types.ts). */
  registerApp(id: string, app: AppDef): void;
  /**
   * Adds a cutscene effect (an overlay drawn over a shot, `"effects": [{ "id": "<id>", ...params }]`) or a custom
   * shot kind (`"kind": "<id>"` on a shot). The component gets CutsceneEffectProps; animate with useCutsceneAnimation.
   */
  registerCutsceneEffect(id: string, Component: CutsceneEffect): void;
  /** Adds a layer motion for cutscenes (`"motion": "<id>"` on a layer): returns keyframes for that layer. */
  registerCutsceneMotion(id: string, motion: CutsceneMotion): void;
  /** URL of a file in this case's assets/ folder, e.g. asset('sfx/clunk.mp3'). Throws if missing. */
  asset(path: string): string;
}

export type PluginSetup = (api: PluginApi) => void;

/** Wraps a case's plug-in setup. The loader calls it with an API bound to that case. */
export function definePlugins(setup: PluginSetup): PluginSetup {
  return setup;
}

// Types a plug-in needs.
export type { AppDef, EvidenceKindDef, EvidenceLogic, SoundDef, StoryBlockOptions, CueContext } from './engine/registry';
export type { AppProps, PhoneApi, Route } from './phone/types';
export type { StoryBlockProps, TakeoverProps, EvidenceViewProps, BlockContext, BeatEntry } from './blocks/types';
export type { Beat, ClueDef, EvidenceDef, Character, Entry, WebPage, WebBlock, ThreadDef, PhoneConfig } from './engine/types';

// Building blocks a plug-in may reuse, so custom blocks look and sound like the rest of the game.
export { Art } from './blocks/ui/Art';
export { AnswerSlots, useAnswerSlots } from './blocks/ui/AnswerSlots';
export { Viewer } from './blocks/ui/Viewer';
export { CompareTray, Crop, type CompareConfig, type CompareItem } from './blocks/ui/Compare';
export { ClueStrip } from './blocks/evidence/caseboard';
export { Scene, SceneTools } from './blocks/evidence/riddle';
export { drawTool, rayToEdge, lineStroke, addStroke, inRegion, regionCenter, type DrawConfig, type Region, type Stroke } from './blocks/ui/draw';
export { sfx } from './audio/audio';
// Cutscene extension points: custom effects / shot kinds and layer motions run on the cutscene's clock.
export { useCutsceneAnimation, useCutsceneClock, type CutsceneEffect, type CutsceneEffectProps, type CutsceneMotion } from './blocks/cutscene/effects';
export type { CutsceneDef, Shot as CutsceneShot, Layer as CutsceneLayer, Effect as CutsceneEffectDef } from './blocks/cutscene/schema';
// Phone pieces, so a plug-in app looks like the standard ones.
export { AppScreen, AppHeader } from './phone/AppScreen';
export { normalize } from './engine/answers';
/** Canonical form for typed word answers: letters and digits only, upper case. */
export const lettersOnly = (a: unknown) => String(a ?? '').toUpperCase().replace(/[^A-Z0-9]/g, '');
// Evidence kinds v3 pieces, so a plug-in kind can use terms, the evidence locker, sheets and lockouts like the core ones.
export { TermText, TermChips, matchTerms, useTerms } from './blocks/ui/Terms';
export { Sheet, LockerPicker, LockerCard, LockedBanner, useCountdown } from './blocks/evidence/v3/ui';
export { lockerItems, visibleTerms, gateHolds, type LockerItem } from './engine/runtime';
export { lockoutFrom, type Lockout } from './engine/guard';
export type { TermDef, ArchiveDef, ArchiveRecord } from './engine/types';
// Visual evidence v4 pieces: a plug-in kind with layout "visual" gets both presentations (phone and board) from the
// shell; these let it draw its picture and input like the core visual kinds.
export { Picture, Rings, Ripple, Wants, Line, RegionShape, pictureSvg, regionAt, unitOf } from './blocks/evidence/visual/ui';
export { ExamineMark, ExamineCard, LeadChips } from './blocks/ui/Examine';
export { VISUAL_LOGIC, rulesOf, formatWants, type VisualFields, type InspectConfig, type VisualUnlockConfig, type CompareKindConfig, type SequenceConfig, type MatchConfig } from './blocks/evidence/visual/logic';
export { placeOf, leadPlace, openLeads, visibleLeads, doorOf, type Place } from './engine/visual';
export type { Presentation, DoorDef, LeadDef } from './engine/types';

// Blocks v6 (docs/blocks-v6.md): social data, ambient lines, tone, recap, so a plug-in app can read them like the core.
export type { SocialConfig, SocialAccount, SocialPost, SocialStory, SocialComment } from './engine/social';
export { visiblePosts, visibleStories, postEvidence, postPhotos, profilePosts } from './engine/social';
export { isAmbient, ambientThreads } from './engine/ambient';
export { moodOfEntry, attitude, type Mood, type ToneConfig } from './engine/tone';
export { recapLine, type RecapConfig } from './engine/recap';
