import { useSyncExternalStore } from 'react';
import { audio } from '../audio/audio';

const useAudio = () => useSyncExternalStore((fn) => audio.subscribe(fn), () => `${audio.settings.muted}|${audio.settings.music}`);

export function SoundButton() {
  useAudio();
  const m = audio.settings.muted;
  return (
    <button className="ghost iconbtn" onClick={() => { audio.unlock(); audio.setMuted(!m); }} aria-label={m ? 'Turn sound on' : 'Turn sound off'} aria-pressed={!m}>
      <svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor" aria-hidden="true">
        <path d="M4 9h4l5-4v14l-5-4H4z" />
        {m ? <path d="M16 9l5 6M21 9l-5 6" stroke="currentColor" strokeWidth="2" fill="none" strokeLinecap="round" /> : <path d="M16 8.5a5 5 0 0 1 0 7M18.5 6a8.5 8.5 0 0 1 0 12" stroke="currentColor" strokeWidth="2" fill="none" strokeLinecap="round" />}
      </svg>
    </button>
  );
}

export function SoundMenu() {
  useAudio();
  return (
    <div className="soundmenu">
      <label>
        <span>Music</span>
        <input type="range" min={0} max={1} step={0.05} value={audio.settings.music} onChange={(e) => audio.setMusicVolume(Number(e.target.value))} aria-label="Music volume" />
      </label>
      <button onClick={() => audio.setMuted(!audio.settings.muted)}>{audio.settings.muted ? 'Turn all sound on' : 'Mute all sound'}</button>
    </div>
  );
}
