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
  /**
   * A camera path with holds (crane, dolly then settle, push then drift): poses at times in the shot.
   * Overrides from / to. Each key's `ease` shapes the move into that key (default: the camera's ease).
   */
  keys?: CameraKey[];
  /** Handheld operator: a slow sway plus a small nervous jitter, percent of frame (0.15 to 0.5 reads well). */
  handheld?: number;
}

export interface CameraKey extends Pose {
  /** ms from the shot start. */
  at: number;
  ease?: Ease;
}

/** Rack focus on a layer: softness 0 (sharp) to 1 (its soft version), crossfaded between them. */
export interface Focus {
  from?: number;
  to?: number;
  at?: number;
  dur?: number;
  ease?: Ease;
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
  /** A motion effect on this layer: "flicker", "sway", "breathe", "pulse", or a plug-in motion; a list stacks them. */
  motion?: Motion | Motion[];
  /**
   * The layer's out-of-focus version, for depth of field and rack focus without animating a blur:
   * an art key (a pre-blurred image, cheapest on phones), or a blur radius in px (SVG art is re-rendered
   * blurred once at load; raster art gets a static CSS blur). Shown alone unless `focus` crossfades it.
   */
  soft?: string | number;
  /** Rack focus between the sharp and soft versions (needs `soft`). */
  focus?: Focus;
  /** Atmospheric perspective: a colour laid over the art's own shape (far things go grey-blue in the rain). */
  haze?: { color?: string; amount?: number };
  /** Foley tied to this layer's own move: `at` counts from the move's start, so retiming the move moves the sound. */
  sfx?: SoundCue | SoundCue[];
  /** A label for authors (shown in checker messages). */
  name?: string;
  /** Clip the art to the layer's box (a shape passing behind a window moves inside it with a `pass` motion). */
  clip?: boolean;
}

export type Motion = string | { id: string; [param: string]: unknown };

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
  /** "end": `at` is when the sound ends (a riser or reverse swell landing on a cut). Default "start". */
  align?: 'start' | 'end';
  /** Position in beats (needs the cutscene's `bpm`), instead of `at`. */
  beat?: number;
  /** Low-pass in Hz (heard through a wall or a closed door), high-pass in Hz (a tinny far sound). */
  lowpass?: number;
  highpass?: number;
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
  pan?: number;
  /** Low-pass in Hz: the same rain outside heard from inside the house. */
  lowpass?: number;
  highpass?: number;
  /** Level under speech (0..1). Music ducks to the cutscene's `duck` by default; beds don't unless set. */
  duck?: number;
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
  /**
   * Built-in: rain, grain, vignette, flash, lightning, fog, dust, lightleak, glow, tint, and for film
   * lighting practical, rays, sweep, grade, lens, breath; or a plug-in effect.
   */
  id: string;
  at?: number;
  dur?: number;
  /** Sound tied to the effect (thunder after the lightning): `at` counts from the effect's start. */
  sfx?: SoundCue | SoundCue[];
  /**
   * Ride the camera as if at this depth (like a layer), instead of sitting on the lens: rays from a lamp
   * in the picture, a glow on a window. Drawn among the layers at `z` (layer index order; default above all).
   */
  depth?: number;
  z?: number;
  [param: string]: unknown;
}

export interface Transition {
  /**
   * cut (default), crossfade, black (dip to black), white (flash), wipe (wipe-left / wipe-right / wipe-up /
   * wipe-down), iris, whip-left / whip-right (a whip pan: both shots smear sideways), match (a match cut:
   * the new shot settles from `scale` around `x`, `y` in a quick dissolve).
   */
  type: string;
  ms?: number;
  /** Match cut anchor (percent of frame) and start scale (default 50, 50, 1.12). */
  x?: number;
  y?: number;
  scale?: number;
  /** A sound that hits on the cut (sub_hit, impact, whip...). */
  stinger?: string | SoundCue;
  /** A sound that ends exactly on the cut (riser, reverse_swell): it starts its own length before. */
  riser?: string | SoundCue;
}

export interface Shot {
  id?: string;
  /** ms, or "auto" / omitted: follows the voice lines (+ tail), at least `min`. */
  duration?: number | 'auto';
  /** Length in beats of the cutscene's `bpm` (cut on the music), instead of `duration`. */
  beats?: number;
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
  /** Score cues for this shot: music tracks (case assets/music or the shared music) on the music bus, ducked under speech. */
  score?: SoundCue[];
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
  /** Tempo for cutting on the beat: shots can last `beats`, cues can sit on a `beat`. */
  bpm?: number;
  /** Always-on overlays for every shot (e.g. grain, vignette). */
  effects?: Effect[];
  shots: Shot[];
}
