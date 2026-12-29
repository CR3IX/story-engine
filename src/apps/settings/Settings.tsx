/** Settings: sound (music, voices, mute), text speed, restart or leave the case. */
import { useState, useSyncExternalStore } from 'react';
import type { AppProps } from '../../phone/types';
import { AppScreen } from '../../phone/AppScreen';
import { audio } from '../../audio/audio';
import { TEXT_SPEEDS } from '../../phone/ControlPanel';

// The same choices as the control panel (pull down the status bar).
const SPEEDS = TEXT_SPEEDS;

export function SettingsApp({ phone, ctx }: AppProps) {
  useSyncExternalStore(
    (fn) => audio.subscribe(fn),
    () => `${audio.settings.muted}|${audio.settings.music}|${audio.settings.voice}`,
  );
  const [confirm, setConfirm] = useState(false);
  const s = audio.settings;
  return (
    <AppScreen className="settingsapp" large="Settings" title="Settings">
      <p className="grouplabel">Sound</p>
      <div className="setgroup">
        <label className="setrow">
          <span>Mute all sound</span>
          <input type="checkbox" className="switch" checked={s.muted} onChange={(e) => { audio.unlock(); audio.setMuted(e.target.checked); }} />
        </label>
        <label className="setrow col">
          <span>Music</span>
          <input type="range" min={0} max={1} step={0.05} value={s.music} onChange={(e) => audio.setMusicVolume(Number(e.target.value))} aria-label="Music volume" />
        </label>
        <label className="setrow col">
          <span>Voices</span>
          <input type="range" min={0} max={1} step={0.05} value={s.voice} onChange={(e) => audio.setVoiceVolume(Number(e.target.value))} aria-label="Voice volume" />
        </label>
      </div>
      <p className="grouplabel">Story</p>
      <div className="setgroup">
        <div className="setrow col">
          <span>Text speed</span>
          <div className="segmented">
            {SPEEDS.map(([label, v]) => (
              <button key={label} className={Math.abs(phone.textSpeed - v) < 0.01 ? 'on' : ''} onClick={() => phone.setTextSpeed(v)}>
                {label}
              </button>
            ))}
          </div>
        </div>
      </div>
      <p className="grouplabel">Case</p>
      <div className="setgroup">
        <div className="setrow">
          <span>{ctx.def.meta.title}</span>
          <span className="muted">{ctx.save.finishedAt ? 'Closed' : 'Open'}</span>
        </div>
        <button className="setrow link" onClick={() => phone.exit()}>
          Back to the case library
        </button>
        {confirm ? (
          <button className="setrow danger" onClick={() => phone.reset()}>
            Yes, erase my progress and start over
          </button>
        ) : (
          <button className="setrow danger" onClick={() => setConfirm(true)}>
            Restart this case
          </button>
        )}
      </div>
    </AppScreen>
  );
}
