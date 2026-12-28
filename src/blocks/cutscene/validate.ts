/**
 * Checks a case's cutscenes: the format (shots, transitions, poses), and that every art key, voice
 * clip, sound, music track, effect, motion and shot kind it names exists. Pure: the case checker
 * (tools/checkCase.ts) runs it with what it knows about shared audio.
 */
import type { CaseDef } from '../../engine/types';
import type { CutsceneDef, Shot, SoundCue } from './schema';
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
  let bpm: number | undefined;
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
    if (cs.bpm !== undefined && (!isNum(cs.bpm) || cs.bpm < 20 || cs.bpm > 300)) errors.push(`${at}: bpm should be 20 to 300`);
    bpm = cs.bpm;
    for (const b of cs.ambience ?? []) for (const k of ['lowpass', 'highpass'] as const) if (b?.[k] !== undefined && (!isNum(b[k]) || b[k]! < 20 || b[k]! > 20000)) errors.push(`${at} ambience "${b.id}": ${k} should be 20 to 20000 Hz`);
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
      if (l.depth !== undefined && (!isNum(l.depth) || l.depth < 0 || l.depth > 3)) errors.push(`${w}: depth should be 0 (far) to 1 (moves with the camera), up to 3 for things passing the lens`);
      if (l.box && !['x', 'y', 'w', 'h'].every((k) => isNum((l.box as any)[k]))) errors.push(`${w}: box needs numbers x, y, w, h (percent)`);
      for (const mo of Array.isArray(l.motion) ? l.motion : l.motion ? [l.motion] : []) {
        const m = typeof mo === 'string' ? mo : mo?.id;
        if (!m || !knownMotion(m)) errors.push(`${w}: unknown motion "${m}"`);
      }
      if (typeof l.soft === 'string' && !def.assets.art[l.soft]) errors.push(`${w}: soft art "${l.soft}" not found in assets/art/`);
      if (typeof l.soft === 'number' && (!isNum(l.soft) || l.soft < 0 || l.soft > 60)) errors.push(`${w}: soft blur should be 0 to 60 px`);
      if (l.focus && l.soft === undefined) errors.push(`${w}: "focus" needs a "soft" version (an art key or a blur radius)`);
      if (l.focus && [l.focus.from, l.focus.to].some((v) => v !== undefined && (!isNum(v) || v < 0 || v > 1))) errors.push(`${w}: focus from / to are softness 0 (sharp) to 1 (soft)`);
      if (l.haze && l.haze.amount !== undefined && (!isNum(l.haze.amount) || l.haze.amount < 0 || l.haze.amount > 1)) errors.push(`${w}: haze amount should be 0 to 1`);
      for (const c of Array.isArray(l.sfx) ? l.sfx : l.sfx ? [l.sfx] : []) cueCheck(c, w);
    });
    (shot.lines ?? []).forEach((l, j) => {
      const w = `${at} line ${j + 1}`;
      if (typeof l.text !== 'string' || !l.text.trim()) errors.push(`${w}: needs "text" (the subtitle)`);
      if (l.voice && !/^[\w-]+$/.test(l.voice)) errors.push(`${w}: clip name "${l.voice}" should use only letters, digits, _ and -`);
      else if (l.voice && !def.assets.voice[l.voice]) errors.push(`${w}: no clip assets/voice/${l.voice}.mp3 (run npm run voices -- ${def.meta.id})`);
      if (l.voice && !l.speaker && !def.voices?.['*']) errors.push(`${w}: a voiced line needs a "speaker" (or a "*" voice in case.json)`);
      if (l.speaker && !speakers.has(l.speaker) && l.voice) errors.push(`${w}: speaker "${l.speaker}" has no voice in case.json "voices"`);
    });
    function cueCheck(c: SoundCue | undefined, where: string, music = false) {
      if (!c?.id) return errors.push(`${where}: a sound cue needs an "id"`);
      if (music) {
        if (!def.assets.music[c.id] && !env.sharedMusic?.(c.id)) errors.push(`${where}: unknown score cue "${c.id}" (case assets/music/ or public/audio/music/)`);
      } else if (!knownSound(c.id)) errors.push(`${where}: unknown sound "${c.id}" (case assets/sfx/, a plug-in sound, or public/audio/sfx/)`);
      if (c.beat !== undefined && !bpm) errors.push(`${where}: cue "${c.id}" is placed on a beat but the cutscene has no "bpm"`);
      if (c.align !== undefined && c.align !== 'start' && c.align !== 'end') errors.push(`${where}: cue "${c.id}" align should be "start" or "end"`);
      for (const k of ['lowpass', 'highpass'] as const) if (c[k] !== undefined && (!isNum(c[k]) || c[k]! < 20 || c[k]! > 20000)) errors.push(`${where}: cue "${c.id}" ${k} should be 20 to 20000 Hz`);
    }
    for (const c of shot.sfx ?? []) cueCheck(c, at);
    for (const c of shot.score ?? []) cueCheck(c, at, true);
    for (const k of ['stinger', 'riser'] as const) {
      const v = shot.in?.[k];
      if (v !== undefined) cueCheck(typeof v === 'string' ? { id: v } : v, `${at} transition ${k}`);
    }
    for (const e of shot.effects ?? []) for (const c of Array.isArray(e.sfx) ? e.sfx : e.sfx ? [e.sfx] : []) cueCheck(c, `${at} effect ${e.id}`);
    if (shot.beats !== undefined && (!isNum(shot.beats) || shot.beats <= 0)) errors.push(`${at}: beats must be a positive number`);
    if (shot.beats !== undefined && !bpm) errors.push(`${at}: "beats" needs the cutscene's "bpm"`);
    const keys = shot.camera?.keys;
    if (keys !== undefined && (!Array.isArray(keys) || keys.some((k) => !isNum(k?.at)))) errors.push(`${at}: camera keys need an "at" (ms from the shot start) each`);
    if (shot.camera?.handheld !== undefined && (!isNum(shot.camera.handheld) || shot.camera.handheld < 0 || shot.camera.handheld > 5)) errors.push(`${at}: handheld is percent of the frame, 0 to 5`);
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
