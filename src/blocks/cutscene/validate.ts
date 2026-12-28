/**
 * Checks a case's cutscenes: the format (shots, transitions, poses), and that every art key, voice
 * clip, sound, music track, effect, motion and shot kind it names exists. Pure: the case checker
 * (tools/checkCase.ts) runs it with what it knows about shared audio.
 */
import type { CaseDef } from '../../engine/types';
import type { CutsceneDef, Shot } from './schema';
import { CORE_EFFECTS, CORE_MOTIONS } from './effects';
import { TRANSITIONS } from './timeline';

export interface CutsceneEnv {
  /** Shared sound library (public/audio/sfx/<id>.*). */
  sharedSound?: (id: string) => boolean;
  /** Shared music (public/audio/music/<id>.*). */
  sharedMusic?: (id: string) => boolean;
}

const isNum = (v: unknown) => typeof v === 'number' && Number.isFinite(v);

export function checkCutscenes(def: CaseDef, env: CutsceneEnv = {}): { errors: string[]; warnings: string[] } {
  const errors: string[] = [];
  const warnings: string[] = [];
  const all = (def.cutscenes ?? {}) as Record<string, CutsceneDef>;
  const reg = def.registry;
  const knownSound = (id: string) => !!def.assets.sfx[id] || reg.sound(id) !== undefined || !!env.sharedSound?.(id);
  const knownEffect = (id: string) => id in CORE_EFFECTS || reg.extension('cutscene.effect', id) !== undefined;
  const knownMotion = (id: string) => id in CORE_MOTIONS || reg.extension('cutscene.motion', id) !== undefined;
  const speakers = new Set([...Object.keys(def.characters ?? {}), ...Object.keys(def.voices ?? {})]);

  if (def.openingCutscene && !all[def.openingCutscene]) errors.push(`openingCutscene "${def.openingCutscene}": no such cutscene`);

  for (const [id, cs] of Object.entries(all)) {
    const at = `cutscene "${id}"`;
    if (!/^[\w-]+$/.test(id)) errors.push(`${at}: id should use only letters, digits, _ and -`);
    if (!cs || typeof cs !== 'object') {
      errors.push(`${at}: not an object`);
      continue;
    }
    if (typeof cs.title !== 'string' || !cs.title.trim()) errors.push(`${at}: needs a "title"`);
    if (!Array.isArray(cs.shots) || !cs.shots.length) {
      errors.push(`${at}: needs at least one shot in "shots"`);
      continue;
    }
    if (cs.aspect !== undefined && (!isNum(cs.aspect) || cs.aspect < 0.25 || cs.aspect > 4)) errors.push(`${at}: aspect should be width / height between 0.25 and 4`);
    if (cs.thumb && !def.assets.art[cs.thumb]) errors.push(`${at}: thumb art "${cs.thumb}" not found in assets/art/`);
    const ids = cs.shots.map((s, i) => s.id ?? `shot${i + 1}`);
    if (new Set(ids).size !== ids.length) errors.push(`${at}: shot ids must be unique`);
    const ref = (r: string | number | undefined, where: string) => {
      if (r === undefined) return;
      if (typeof r === 'number' ? r < 0 || r >= cs.shots.length || !Number.isInteger(r) : !ids.includes(r)) errors.push(`${at} ${where}: no shot "${r}"`);
    };
    for (const [k, beds] of [['music', cs.music], ['ambience', cs.ambience]] as const) {
      for (const b of beds === undefined ? [] : Array.isArray(beds) ? beds : [beds]) {
        if (!b?.id) {
          errors.push(`${at} ${k}: needs an "id"`);
          continue;
        }
        ref(b.from, `${k} "${b.id}" from`);
        ref(b.to, `${k} "${b.id}" to`);
        if (k === 'music') {
          if (!def.assets.music[b.id] && !env.sharedMusic?.(b.id)) warnings.push(`${at}: music track "${b.id}" not found (plays as silence)`);
        } else if (!knownSound(b.id)) errors.push(`${at} ambience: unknown sound "${b.id}" (case assets/sfx/, a plug-in sound, or public/audio/sfx/)`);
      }
    }
    for (const e of cs.effects ?? []) if (!knownEffect(e?.id)) errors.push(`${at}: unknown effect "${e?.id}"`);
    cs.shots.forEach((shot, i) => checkShot(shot, `${at} shot ${ids[i]}`, i));
  }

  function checkShot(shot: Shot, at: string, index: number) {
    if (shot.duration !== undefined && shot.duration !== 'auto' && (!isNum(shot.duration) || shot.duration <= 0)) errors.push(`${at}: duration must be a positive number of ms or "auto"`);
    if (shot.in && !TRANSITIONS.includes(shot.in.type)) errors.push(`${at}: unknown transition "${shot.in.type}" (${TRANSITIONS.join(', ')})`);
    if (index === 0 && shot.in && !['cut', 'black', 'white', 'flash'].includes(shot.in.type)) warnings.push(`${at}: the first shot can only come in from black or white (or cut)`);
    if (shot.kind && !knownEffect(shot.kind)) errors.push(`${at}: unknown shot kind "${shot.kind}" (register it with registerCutsceneEffect)`);
    if (!shot.layers?.length && !shot.kind && !shot.bg) warnings.push(`${at}: has no layers (shows black)`);
    (shot.layers ?? []).forEach((l, j) => {
      const w = `${at} layer ${j + 1}`;
      if (!l.art && !l.fill) errors.push(`${w}: needs "art" or "fill"`);
      if (l.art && !def.assets.art[l.art]) errors.push(`${w}: art "${l.art}" not found in assets/art/`);
      if (l.depth !== undefined && (!isNum(l.depth) || l.depth < 0 || l.depth > 2)) errors.push(`${w}: depth should be 0 (far) to 1 (near), at most 2`);
      if (l.box && !['x', 'y', 'w', 'h'].every((k) => isNum((l.box as any)[k]))) errors.push(`${w}: box needs numbers x, y, w, h (percent)`);
      const m = typeof l.motion === 'string' ? l.motion : l.motion?.id;
      if (m && !knownMotion(m)) errors.push(`${w}: unknown motion "${m}"`);
    });
    (shot.lines ?? []).forEach((l, j) => {
      const w = `${at} line ${j + 1}`;
      if (typeof l.text !== 'string' || !l.text.trim()) errors.push(`${w}: needs "text" (the subtitle)`);
      if (l.voice && !/^[\w-]+$/.test(l.voice)) errors.push(`${w}: clip name "${l.voice}" should use only letters, digits, _ and -`);
      else if (l.voice && !def.assets.voice[l.voice]) errors.push(`${w}: no clip assets/voice/${l.voice}.mp3 (run npm run voices -- ${def.meta.id})`);
      if (l.voice && !l.speaker && !def.voices?.['*']) errors.push(`${w}: a voiced line needs a "speaker" (or a "*" voice in case.json)`);
      if (l.speaker && !speakers.has(l.speaker) && l.voice) errors.push(`${w}: speaker "${l.speaker}" has no voice in case.json "voices"`);
    });
    for (const c of shot.sfx ?? []) if (!c?.id || !knownSound(c.id)) errors.push(`${at}: unknown sound "${c?.id}" (case assets/sfx/, a plug-in sound, or public/audio/sfx/)`);
    for (const t of shot.type ?? []) {
      if (!t.text) errors.push(`${at}: typed text needs "text"`);
      if (t.sound && !knownSound(t.sound)) errors.push(`${at}: unknown typing sound "${t.sound}"`);
    }
    for (const t of shot.titles ?? []) if (!t.text) errors.push(`${at}: title card needs "text"`);
    for (const e of shot.effects ?? []) if (!knownEffect(e?.id)) errors.push(`${at}: unknown effect "${e?.id}"`);
    const shakes = shot.camera?.shake;
    for (const sh of shakes === undefined ? [] : Array.isArray(shakes) ? shakes : [shakes]) if (sh.amp !== undefined && (!isNum(sh.amp) || sh.amp > 10)) errors.push(`${at}: shake amp is percent of the frame, at most 10`);
  }

  return { errors, warnings };
}
