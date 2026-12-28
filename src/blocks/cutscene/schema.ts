/**
 * Cutscene format: a data-only, case-authored film made of shots.
 * Lives in cases/<id>/cutscenes/<cutsceneId>.json (or inline under "cutscenes" in case.json).
 * Times are milliseconds. Positions are percent of the frame. Nothing here knows a case.
 */

/** A camera or layer pose. x / y are percent of the frame, zoom and scale are factors, rotate in degrees. */
export interface Pose {
  x?: number;
  y?: number;
  zoom?: number;
  scale?: number;
  rotate?: number;
  opacity?: number;
  /** Gaussian blur in px (depth of field, a rack focus). Use sparingly on phones. */
  blur?: number;
}

/** Easing name (see EASINGS in timeline.ts) or any CSS easing string. */
export type Ease = string;

export interface Camera {
  from?: Pose;
  to?: Pose;
  ease?: Ease;
  /** Handheld drift (subtle, continuous) in percent of frame. */
  drift?: number;
  /** A shake burst: amplitude percent of frame, at / dur in ms from the shot start. */
  shake?: Shake | Shake[];
}

export interface Shake {
  amp?: number;
  at?: number;
  dur?: number;
  /** Shakes per second. */
  freq?: number;
}

export interface Layer {
  /** Art key from assets/art (SVG or image). Optional for a pure colour or effect layer. */
  art?: string;
  /** Solid colour or CSS gradient instead of art. */
  fill?: string;
  /** 0 = far away (doesn't move with the camera), 1 = moves with the camera (default 1). */
  depth?: number;
  /** Placement in percent of the frame; default fills the frame (with bleed for camera moves). */
  box?: { x: number; y: number; w: number; h: number };
  /** How art fits its box: cover (default, crops) or contain. */
  fit?: 'cover' | 'contain';
  /** The layer's own move over the shot (on top of the camera). */
  from?: Pose;
  to?: Pose;
  ease?: Ease;
  /** Start and length of the layer's own move, ms from shot start (default: whole shot). */
  at?: number;
  dur?: number;
  /** CSS mix-blend-mode (screen for light, multiply for shadow). */
  blend?: string;
  /** A motion effect on this layer: "flicker", "sway", "breathe", "pulse", or a plug-in motion. */
  motion?: string | { id: string; [param: string]: unknown };
}

export interface Line {
  /** The subtitle. */
  text: string;
  /** Character key (case.json characters / voices) or a free name; shown above the subtitle. */
  speaker?: string;
  /** Clip name: assets/voice/<clip>.mp3, rendered by `npm run voices`. */
  voice?: string;
  /** Spoken text when it differs from the subtitle (pronunciation). */
  say?: string;
  /** Telephone band-pass for this line (voices tool). */
  phone?: boolean;
  /** Start, ms from shot start. Default: after the previous line (+ gap), the first at `lead`. */
  at?: number;
  /** Length when there is no clip (default: reading time). */
  dur?: number;
  /** Pause after the previous line (default 250). */
  gap?: number;
  /** Voice volume 0..1 (default 1). */
  volume?: number;
}

export interface SoundCue {
  /** Sound id: case assets/sfx/<id>, a plug-in sound, or the shared kit public/audio/sfx/<id>. */
  id: string;
  /** ms from shot start (shot cues) or from the cutscene start (cutscene-level). */
  at?: number;
  volume?: number;
  loop?: boolean;
  /** Stop after this many ms (loops; default: to the end of the shot, or `until`). */
  dur?: number;
  fadeIn?: number;
  fadeOut?: number;
  /** -1 (left) .. 1 (right). */
  pan?: number;
  /** Playback rate (pitch). */
  rate?: number;
}

/** A sound bed across shots (ambience, music): from the start of one shot to the end of another. */
export interface Bed {
  /** Sound id (beds) or music track id (music). */
  id: string;
  /** Shot id or index where it starts (default: first shot). */
  from?: string | number;
  /** Shot id or index whose end it lasts to (default: last shot). */
  to?: string | number;
  /** Offset ms from the start of `from`. */
  at?: number;
  volume?: number;
  fadeIn?: number;
  fadeOut?: number;
  rate?: number;
}

export interface TitleCard {
  text: string;
  /** Small line above the title. */
  kicker?: string;
  /** Small line below the title. */
  sub?: string;
  at?: number;
  dur?: number;
  /** Look: "main" (big serif title), "place" (small caps place and date), "chapter". */
  style?: 'main' | 'place' | 'chapter';
  /** Screen position. */
  align?: 'center' | 'bottom' | 'top' | 'left';
}

export interface TypeOn {
  /** Text typed on screen one character at a time. */
  text: string;
  at?: number;
  /** ms per character (default 55). */
  speed?: number;
  /** How long it stays after it's typed (default 1800). */
  hold?: number;
  /** Sound per character (e.g. "key_click"); none by default. */
  sound?: string;
  align?: 'center' | 'bottom' | 'top' | 'left';
}

export interface Effect {
  /** Built-in: rain, grain, vignette, flash, lightning, fog, dust, lightleak, glow; or a plug-in effect. */
  id: string;
  at?: number;
  dur?: number;
  [param: string]: unknown;
}

export interface Transition {
  /** cut (default), crossfade, black (dip to black), white (flash), wipe (wipe-left / wipe-right / wipe-up / wipe-down), iris. */
  type: string;
  ms?: number;
}

export interface Shot {
  id?: string;
  /** ms, or "auto" / omitted: follows the voice lines (+ tail), at least `min`. */
  duration?: number | 'auto';
  /** Silence after the last line when the duration is automatic (default 1100). */
  tail?: number;
  /** First line's start when lines have no `at` (default 500). */
  lead?: number;
  /** Background colour behind the layers. */
  bg?: string;
  layers?: Layer[];
  camera?: Camera;
  /** How this shot comes in. */
  in?: Transition;
  lines?: Line[];
  sfx?: SoundCue[];
  titles?: TitleCard[];
  type?: TypeOn[];
  effects?: Effect[];
  /** A plug-in shot kind (renders instead of / on top of the layers). */
  kind?: string;
  [param: string]: unknown;
}

export interface CutsceneDef {
  /** Shown in the Cutscenes app and on the feed card. */
  title: string;
  /** One line under the title in the Cutscenes app. */
  blurb?: string;
  /** Art key for the replay card (default: the first shot's first art layer). */
  thumb?: string;
  /** Frame aspect, width / height (default 9/16, portrait). The frame is letterboxed inside the screen. */
  aspect?: number;
  /** Extra cinema bars inside the frame, percent of frame height each (default 0). */
  bars?: number;
  /** The frame opens from a slit at the start (default true). */
  open?: boolean;
  /** Fade out at the end, ms (default 1200). */
  fadeOut?: number;
  music?: Bed | Bed[];
  ambience?: Bed[];
  /** Music volume while a line is spoken (default 0.45 of its level). */
  duck?: number;
  /** Always-on overlays for every shot (e.g. grain, vignette). */
  effects?: Effect[];
  shots: Shot[];
}
