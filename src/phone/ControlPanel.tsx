/**
 * The control panel: pull down the in-game status bar (or tap it) and it slides down over the phone, like a real
 * phone's control centre: volume, mute, text speed, full screen (enter, exit, or how to on iPhone) and back to the
 * case library. Works in a browser tab, in full screen and opened from the Home Screen. Generic: no case knowledge.
 */
import { useEffect, useRef, useState, useSyncExternalStore, type PointerEvent as RPointerEvent } from 'react';
import { audio } from '../audio/audio';
import { enterFullscreen, exitFullscreen, useFullscreen } from '../ui/fullscreen';
import { HomeScreenSheet } from '../ui/HomeScreenSheet';

export const TEXT_SPEEDS: [string, number][] = [
  ['Slow', 1.5],
  ['Normal', 1],
  ['Fast', 0.55],
];

export interface ControlPanelProps {
  speed: number;
  setSpeed(v: number): void;
  onLibrary(): void;
  onClose(): void;
}

export function ControlPanel({ speed, setSpeed, onLibrary, onClose }: ControlPanelProps) {
  useSyncExternalStore(
    (fn) => audio.subscribe(fn),
    () => `${audio.settings.muted}|${audio.settings.music}|${audio.settings.voice}`,
  );
  const fs = useFullscreen();
  const [tip, setTip] = useState(false);
  const s = audio.settings;
  const y0 = useRef<number | null>(null);
  const [dy, setDy] = useState(0);

  useEffect(() => {
    const on = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    addEventListener('keydown', on);
    return () => removeEventListener('keydown', on);
  }, [onClose]);

  // Swipe the panel back up to close it.
  const down = (e: RPointerEvent) => {
    if ((e.target as HTMLElement).closest('input,button')) return;
    y0.current = e.clientY;
  };
  const move = (e: RPointerEvent) => y0.current !== null && setDy(Math.min(0, e.clientY - y0.current));
  const up = () => {
    const d = dy;
    y0.current = null;
    setDy(0);
    if (d < -50) onClose();
  };

  const fsTile = fs.standalone ? null : fs.full ? (
    <button className="cc-tile on" onClick={() => void exitFullscreen()} aria-label="Exit full screen">
      <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 4v5H4M15 4v5h5M9 20v-5H4M15 20v-5h5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg>
      <span>Exit full screen</span>
    </button>
  ) : fs.route === 'api' ? (
    <button className="cc-tile" onClick={() => void enterFullscreen()} aria-label="Full screen">
      <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg>
      <span>Full screen</span>
    </button>
  ) : fs.route === 'home' ? (
    <button className="cc-tile" onClick={() => setTip(true)} aria-label="Full screen: add to Home Screen">
      <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg>
      <span>Full screen</span>
    </button>
  ) : null;

  return (
    <div className="cc" role="dialog" aria-modal="true" aria-label="Control panel" onClick={onClose}>
      <div
        className="cc-panel"
        style={dy ? { transform: `translateY(${dy}px)`, transition: 'none' } : undefined}
        onClick={(e) => e.stopPropagation()}
        onPointerDown={down}
        onPointerMove={move}
        onPointerUp={up}
        onPointerCancel={up}
      >
        <div className="cc-grid">
          <button
            className={`cc-tile ${s.muted ? 'on warn' : ''}`}
            aria-pressed={s.muted}
            onClick={() => {
              audio.unlock();
              audio.setMuted(!s.muted);
            }}
          >
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z" fill="currentColor" />
              {s.muted ? <path d="M16 9.5l5 5M21 9.5l-5 5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" /> : <path d="M15.5 9a4 4 0 0 1 0 6M18 6.5a7.5 7.5 0 0 1 0 11" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />}
            </svg>
            <span>{s.muted ? 'Muted' : 'Sound on'}</span>
          </button>
          {fsTile}
        </div>
        <label className="cc-slider">
          <span>Music</span>
          <input type="range" min={0} max={1} step={0.05} value={s.music} aria-label="Music volume" onChange={(e) => audio.setMusicVolume(Number(e.target.value))} />
        </label>
        <label className="cc-slider">
          <span>Voices</span>
          <input type="range" min={0} max={1} step={0.05} value={s.voice} aria-label="Voice volume" onChange={(e) => audio.setVoiceVolume(Number(e.target.value))} />
        </label>
        <div className="cc-row">
          <span>Text speed</span>
          <div className="segmented" role="group" aria-label="Text speed">
            {TEXT_SPEEDS.map(([label, v]) => (
              <button key={label} className={Math.abs(speed - v) < 0.01 ? 'on' : ''} aria-pressed={Math.abs(speed - v) < 0.01} onClick={() => setSpeed(v)}>
                {label}
              </button>
            ))}
          </div>
        </div>
        <button className="cc-wide" onClick={onLibrary}>
          ‹ Back to the case library
        </button>
        <i className="cc-grab" aria-hidden="true" />
      </div>
      {tip && <HomeScreenSheet onClose={() => setTip(false)} />}
    </div>
  );
}

/**
 * Pull-down on the status bar: a downward drag of 28 px (or a tap, or Enter) opens the panel. Spread on the
 * status bar element.
 */
export function usePullDown(open: () => void) {
  const y0 = useRef<number | null>(null);
  const fired = useRef(false);
  return {
    role: 'button',
    tabIndex: 0,
    'aria-label': 'Open the control panel',
    onPointerDown: (e: RPointerEvent) => {
      y0.current = e.clientY;
      fired.current = false;
      (e.currentTarget as HTMLElement).setPointerCapture?.(e.pointerId);
    },
    onPointerMove: (e: RPointerEvent) => {
      if (y0.current === null || fired.current) return;
      if (e.clientY - y0.current > 28) {
        fired.current = true;
        open();
      }
    },
    onPointerUp: (e: RPointerEvent) => {
      const d = y0.current === null ? 99 : Math.abs(e.clientY - y0.current);
      y0.current = null;
      if (!fired.current && d < 10) open();
      fired.current = false;
    },
    onKeyDown: (e: { key: string }) => (e.key === 'Enter' || e.key === ' ') && open(),
  };
}
