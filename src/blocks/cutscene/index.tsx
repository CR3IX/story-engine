/**
 * The cutscene block: `#cutscene:<id>` in the story (or "openingCutscene" in case.json) plays a
 * cinematic full-screen film authored as data in cases/<id>/cutscenes/<id>.json. The feed keeps a
 * card to watch it again; the save lists every cutscene seen, in order (save.cutscenes), for a
 * Cutscenes app to replay. Case-agnostic: shots, art, voices, music, sound and effects are all data.
 */
import type { Registry } from '../../engine/registry';
import type { CaseDef, CaseSave } from '../../engine/types';
import type { StoryBlockProps, TakeoverProps } from '../types';
import type { CutsceneDef } from './schema';
import { artUrl, CutscenePlayer } from './Player';
import { ensureStyles } from './styles';

export { CutscenePlayer, artUrl, soundUrlFor, cutsceneArt, type CutscenePlayerProps, type CutsceneOutcome } from './Player';
export { compileTimeline, type Timeline } from './timeline';
export { checkCutscenes } from './validate';
export { useCutsceneAnimation, useCutsceneClock, type CutsceneEffect, type CutsceneEffectProps, type CutsceneMotion } from './effects';
export type * from './schema';

export interface CutsceneInfo {
  id: string;
  title: string;
  blurb?: string;
  /** Image URL for a thumbnail (thumb art, or the first shot's first art layer). */
  thumb?: string;
}

export function cutsceneInfo(def: CaseDef, id: string): CutsceneInfo | undefined {
  const cs = def.cutscenes?.[id] as CutsceneDef | undefined;
  if (!cs) return undefined;
  const key = cs.thumb ?? cs.shots.flatMap((s) => s.layers ?? []).find((l) => l.art)?.art;
  return { id, title: cs.title, blurb: cs.blurb, thumb: artUrl(def, key) };
}

/** The cutscenes the player has seen, in the order they first saw them (for a Cutscenes app). */
export function seenCutscenes(def: CaseDef, save: Pick<CaseSave, 'cutscenes'>): CutsceneInfo[] {
  return (save.cutscenes ?? []).map((id) => cutsceneInfo(def, id)).filter((x): x is CutsceneInfo => !!x);
}

/** Feed card: the cutscene's still and title; tap to watch it again. */
export function CutsceneCard({ value, index, ctx }: StoryBlockProps) {
  const info = cutsceneInfo(ctx.def, value);
  ensureStyles();
  if (!info) return null;
  const watched = !!ctx.save.takeovers?.[index];
  return (
    <button className="cs-card" onClick={() => ctx.openTakeover(index)} disabled={!watched} aria-label={`Watch again: ${info.title}`}>
      <span className="cs-card-thumb">{info.thumb && <img src={info.thumb} alt="" />}</span>
      <span className="cs-card-meta">
        <span className="k">Cutscene</span>
        <strong>{info.title}</strong>
        <span className="s">{watched ? 'Watch again' : 'Playing…'}</span>
      </span>
    </button>
  );
}

/**
 * Full-screen playback when the line is delivered (and on replay). Closes with "answered", the outcome
 * the shell treats as complete, so the story moves on whether it was watched or skipped.
 */
export function CutsceneTakeover({ entry, ctx, close, replay }: TakeoverProps) {
  return <CutscenePlayer def={ctx.def} id={entry.tags.cutscene} replay={replay} gate={!replay} onEnd={() => close('answered')} />;
}

/** Registers the block in a registry (the core registry does this in src/blocks/index.ts). */
export function registerCutsceneBlock(r: Registry) {
  r.registerStoryBlock('cutscene', CutsceneCard, { Takeover: CutsceneTakeover, pace: () => 350 });
}
