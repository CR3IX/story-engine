/**
 * Glyphs for the standard apps: the "Nightdesk" icon set, drawn on the shell's rounded tile (60 x 60 view box).
 * One original family: flat glyphs in warm cream (INK_CREAM) with one accent (brass or ember), on muted,
 * moody tile colours (TILE, used by src/apps/index.ts). Every glyph keeps to the same safe area (about 12..48)
 * and the same stroke weight, so the set reads as one at 60 px and at 38 px in banners.
 * Plug-in apps bring their own (a component or art markup); to fit the set, use the same cream and brass glyphs.
 */
import type { ReactNode } from 'react';

/** The set's palette: glyph colours and tile gradients. */
export const ICON_INK = { cream: '#f3e7cf', brass: '#f0b24a', ember: '#e5604f', ink: '#1b1823' } as const;
const grad = (a: string, b: string) => `linear-gradient(160deg, ${a} 0%, ${b} 100%)`;
export const TILE = {
  teal: grad('#2f7f7b', '#143d3c'),
  brass: grad('#e0a54c', '#94601f'),
  indigo: grad('#4b5ba6', '#1c2352'),
  oxblood: grad('#9a4246', '#4a1a20'),
  graphite: grad('#3a3644', '#15131a'),
  moss: grad('#667a43', '#2b3719'),
  plum: grad('#76519a', '#2f1d47'),
  sienna: grad('#b3653a', '#5a2a15'),
  slate: grad('#66707f', '#2b3039'),
} as const;

const { cream: C, brass: B, ember: E, ink: K } = ICON_INK;

const G = ({ children }: { children: ReactNode }) => (
  <svg viewBox="0 0 60 60" aria-hidden="true" className="glyph">
    {children}
  </svg>
);

/** Messages: two squared chat cards, one typing. */
export const MessagesIcon = () => (
  <G>
    <path d="M15 12h22a5 5 0 0 1 5 5v11a5 5 0 0 1-5 5H22l-7 6v-6a5 5 0 0 1-5-5V17a5 5 0 0 1 5-5z" fill={C} opacity=".45" />
    <path d="M25 22h21a5 5 0 0 1 5 5v12a5 5 0 0 1-5 5v6l-7-6H25a5 5 0 0 1-5-5V27a5 5 0 0 1 5-5z" fill={C} />
    <circle cx="28.5" cy="33" r="2.4" fill="#1f5856" />
    <circle cx="35.5" cy="33" r="2.4" fill="#1f5856" />
    <circle cx="42.5" cy="33" r="2.4" fill="#1f5856" />
  </G>
);

/** Phone: an old desk telephone with a rotary dial. */
export const PhoneIcon = () => (
  <G>
    <path d="M14 23.5c0-6 7.5-9.5 16-9.5s16 3.5 16 9.5" fill="none" stroke={K} strokeWidth="5" strokeLinecap="round" />
    <rect x="9.5" y="20" width="12" height="7.5" rx="3.5" fill={K} />
    <rect x="38.5" y="20" width="12" height="7.5" rx="3.5" fill={K} />
    <path d="M21 30h18a3 3 0 0 1 2.8 2l4.4 12.6A2.5 2.5 0 0 1 43.8 48H16.2a2.5 2.5 0 0 1-2.4-3.4L18.2 32a3 3 0 0 1 2.8-2z" fill={K} />
    <circle cx="30" cy="39.5" r="6.2" fill="#e8b25c" />
    <circle cx="30" cy="39.5" r="2" fill={K} />
    {[0, 1, 2, 3, 4, 5].map((i) => {
      const a = ((-150 + i * 50) * Math.PI) / 180;
      return <circle key={i} cx={30 + Math.cos(a) * 4.2} cy={39.5 + Math.sin(a) * 4.2} r=".95" fill={K} />;
    })}
  </G>
);

/** Browser: a line globe with a brass pointer. */
export const BrowserIcon = () => (
  <G>
    <circle cx="28" cy="28" r="15.5" fill="none" stroke={C} strokeWidth="3" />
    <ellipse cx="28" cy="28" rx="6.8" ry="15.5" fill="none" stroke={C} strokeWidth="2.4" />
    <path d="M13 28h30M15.5 20h25M15.5 36h25" stroke={C} strokeWidth="2.2" />
    <path d="M35 33l15 6.2-6.4 2.2 4.6 4.6-3 3-4.6-4.6-2.2 6.4z" fill={B} stroke="#1c2352" strokeWidth="2" strokeLinejoin="round" />
  </G>
);

/** Notes: a pocket notebook with an elastic band. */
export const NotesIcon = () => (
  <G>
    <rect x="16" y="11" width="28" height="38" rx="4" fill={C} />
    <rect x="16" y="11" width="5" height="38" rx="2" fill="#d9c8a6" />
    {[21, 27, 33, 39].map((y, i) => (
      <rect key={y} x="24.5" y={y} width={i === 3 ? 8 : 13} height="2.2" rx="1.1" fill="#7f3438" opacity=".75" />
    ))}
    <rect x="38" y="9.5" width="3.6" height="41" rx="1.6" fill={B} />
  </G>
);

/** Evidence: a fingerprint. */
export const EvidenceIcon = () => (
  <G>
    <g fill="none" stroke={B} strokeWidth="2.5" strokeLinecap="round">
      <path d="M19 21.5a14 14 0 0 1 22 0" />
      <path d="M15.8 31.5a14.2 14.2 0 0 1 28.4 0c0 3-.4 5.5-1.1 7.8" />
      <path d="M21 44a19 19 0 0 1-1.2-12.5 10.2 10.2 0 0 1 20.4 0c0 4.8-.8 9-2.3 12.5" />
      <path d="M25.6 46.5a22 22 0 0 1-2-15 6.4 6.4 0 0 1 12.8 0c0 5.6-1 10.3-2.8 14" />
      <path d="M30 31.5c0 5.6-.5 10.4-1.6 15" />
      <path d="M15.4 37.5c.3 1.6.8 3.1 1.4 4.6" />
    </g>
  </G>
);

/** Case board: three cards pinned to a board. */
export const BoardIcon = () => (
  <G>
    <rect x="10" y="13" width="18" height="15" rx="2" fill={C} transform="rotate(-6 19 20.5)" />
    <rect x="32" y="12" width="18" height="17" rx="2" fill={C} opacity=".8" transform="rotate(5 41 20.5)" />
    <rect x="18" y="32" width="24" height="16" rx="2" fill={C} transform="rotate(-2 30 40)" />
    <path d="M14 17.5h10M14 21.5h7M22 38h16M22 42h11" stroke="#405028" strokeWidth="1.8" strokeLinecap="round" transform="rotate(-2 30 40)" />
    <circle cx="19" cy="14.5" r="2.7" fill={E} />
    <circle cx="41" cy="13.5" r="2.7" fill={B} />
    <circle cx="30" cy="33" r="2.7" fill={E} />
  </G>
);

/** Photos: two instant prints, the front one showing a moon over hills. */
export const PhotosIcon = () => (
  <G>
    <rect x="12" y="13" width="26" height="30" rx="2.5" fill={C} opacity=".45" transform="rotate(-11 25 28)" />
    <g transform="rotate(7 32 31)">
      <rect x="19" y="14" width="26" height="32" rx="2.5" fill={C} />
      <rect x="22" y="17" width="20" height="19" rx="1" fill="#3a2652" />
      <circle cx="36.5" cy="22.5" r="3" fill={B} />
      <path d="M22 36v-6l6-5 5 5 4-3 5 4.5V36z" fill="#9a7ab8" />
    </g>
  </G>
);

/** Cutscenes: a film frame with a play mark. */
export const CutscenesIcon = () => (
  <G>
    <rect x="11" y="15" width="38" height="30" rx="4" fill={C} />
    {[16, 24, 32, 40].map((x) => (
      <g key={x} fill="#6e3419">
        <rect x={x - 1} y="17.5" width="4.5" height="3.6" rx="1" />
        <rect x={x - 1} y="38.9" width="4.5" height="3.6" rx="1" />
      </g>
    ))}
    <rect x="14" y="23.5" width="32" height="13" rx="1.5" fill="#3a1a0c" />
    <path d="M27 25.8v8.4l7.4-4.2z" fill={B} />
  </G>
);

/** Settings: three sliders. */
export const SettingsIcon = () => (
  <G>
    <g stroke={C} strokeWidth="3" strokeLinecap="round">
      <path d="M15 19h30M15 30h30M15 41h30" />
    </g>
    <g fill={B} stroke="#2b3039" strokeWidth="2">
      <circle cx="36" cy="19" r="5" />
      <circle cx="22" cy="30" r="5" />
      <circle cx="38" cy="41" r="5" />
    </g>
  </G>
);

/** Archive: a box file with a waveform on its label and a brass search lens. */
export const ArchiveIcon = () => (
  <G>
    <rect x="12" y="15" width="30" height="34" rx="3.5" fill={C} />
    <rect x="16" y="11" width="22" height="7" rx="2" fill={C} opacity=".55" />
    <rect x="17" y="23" width="20" height="10" rx="2" fill="#1c2352" />
    <g stroke={C} strokeWidth="1.8" strokeLinecap="round">
      <path d="M21 28v0M24 25.5v5M27 26.5v3M30 24.8v6.4M33 27v2" />
    </g>
    <circle cx="40" cy="40" r="7.5" fill="none" stroke={B} strokeWidth="3.4" />
    <path d="M45.5 45.5l4.5 4.5" stroke={B} strokeWidth="4" strokeLinecap="round" />
  </G>
);
