/**
 * `unlock`: a lock screen, app lock, locked note or account security question, over the thing it protects.
 * PIN keypad, password, pattern (smudges) or a security question with its hint. Wrong tries shake the lock;
 * after `tries` wrong ones (default 3) it locks for `cooldown` seconds (default 30, doubling each time), as a
 * real phone does, and the session refuses answers meanwhile. Collected terms are offered as chips.
 */
import { useState, type FC } from 'react';
import type { EvidenceViewProps } from '../../types';
import type { UnlockConfig } from './logic';
import { UNLOCK_DEFAULT } from './logic';
import { PatternView } from '../views';
import { CoverArt } from '../../../phone/AppScreen';
import { TermChips } from '../../ui/Terms';
import { useCountdown } from './ui';
import { sfx } from '../../../audio/audio';

const KEYS = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '', '0', 'del'];

export const UnlockView: FC<EvidenceViewProps<UnlockConfig>> = (props) => {
  const { evidence, solved, submit, lockedFor, triesLeft, ctx, onBack } = props;
  const c = evidence.config;
  const secs = useCountdown(lockedFor);
  const locked = secs > 0 && !solved;
  const [value, setValue] = useState('');
  const [shake, setShake] = useState(0);
  const length = c.length ?? 4;
  const wrong = () => {
    setShake((n) => n + 1);
    setValue('');
    if (navigator.vibrate) navigator.vibrate(80);
  };
  const tryIt = (v: unknown) => {
    if (locked) return false;
    const ok = submit(v, ' ');
    if (!ok) wrong();
    return ok;
  };
  const press = (k: string) => {
    if (locked || solved) return;
    sfx.tap?.();
    if (k === 'del') return setValue((v) => v.slice(0, -1));
    const next = (value + k).slice(0, length);
    setValue(next);
    if (next.length === length) setTimeout(() => tryIt(next), 160);
  };
  const title = c.lock === 'question' ? c.question : c.lock === 'pattern' ? 'Draw pattern' : c.lock === 'password' ? 'Enter password' : 'Enter passcode';
  const status = solved
    ? 'Unlocked'
    : locked
      ? `${c.cooldownLine ?? UNLOCK_DEFAULT.line} ${secs}s`
      : triesLeft !== undefined && triesLeft < (c.tries ?? UNLOCK_DEFAULT.tries)
        ? `Wrong. ${triesLeft} ${triesLeft === 1 ? 'try' : 'tries'} left.`
        : c.hint ?? '';
  return (
    <div className={`lockscreen-ev ${solved ? 'open' : ''} ${locked ? 'cooling' : ''}`}>
      <div className="lockbg" aria-hidden="true">
        {c.wallpaper ? <CoverArt src={c.wallpaper} /> : <span className="lockbg-default" />}
      </div>
      <button className="lockexit" onClick={onBack} aria-label="Back">
        <svg viewBox="0 0 12 20" aria-hidden="true"><path d="M10 2L2 10l8 8" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" /></svg>
      </button>
      <div className="lockhead">
        <svg viewBox="0 0 24 24" className={`padlock ${solved ? 'opened' : ''}`} aria-hidden="true">
          <rect x="5" y="10.5" width="14" height="10" rx="2.6" fill="currentColor" />
          <path d={solved ? 'M8 10.5V7.5a4 4 0 0 1 7.6-1.7' : 'M8 10.5V8a4 4 0 0 1 8 0v2.5'} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
        </svg>
        {c.owner && <span className="lockowner">{c.owner}</span>}
        <h2 className="locktitle">{title}</h2>
        <p className={`lockstatus ${locked ? 'warn' : ''}`} role="status" aria-live="polite">
          {status || '\u00a0'}
        </p>
      </div>
      {c.lock === 'pin' && (
        <>
          <div className={`pindots ${shake ? 'shake' : ''}`} key={shake} aria-label={`${value.length} of ${length} digits`}>
            {Array.from({ length }, (_, i) => (
              <i key={i} className={i < value.length || solved ? 'on' : ''} />
            ))}
          </div>
          <div className="pinpad">
            {KEYS.map((k, i) =>
              k === '' ? (
                <span key={i} />
              ) : k === 'del' ? (
                <button key={i} className="pinkey text" onClick={() => press(k)} disabled={!value || solved} aria-label="Delete">
                  Delete
                </button>
              ) : (
                <button key={i} className="pinkey" onClick={() => press(k)} disabled={locked || solved}>
                  {k}
                </button>
              ),
            )}
          </div>
        </>
      )}
      {(c.lock === 'password' || c.lock === 'question') && (
        <div className={`lockfield ${shake ? 'shake' : ''}`} key={shake}>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (value.trim()) tryIt(value);
            }}
          >
            <input
              value={solved ? '••••••' : value}
              onChange={(e) => setValue(e.target.value)}
              type={c.lock === 'password' ? 'password' : 'text'}
              placeholder={c.lock === 'password' ? 'Password' : 'Answer'}
              aria-label={title}
              disabled={locked || solved}
              autoComplete="off"
              autoCapitalize="off"
              spellCheck={false}
              enterKeyHint="go"
            />
            <button className="lockgo" disabled={!value.trim() || locked || solved} aria-label="Unlock">
              <svg viewBox="0 0 20 20" aria-hidden="true"><path d="M4 10h11M11 5l5 5-5 5" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" /></svg>
            </button>
          </form>
          {c.chips !== false && !solved && <TermChips def={ctx.def} save={ctx.save} onPick={(t) => setValue(t.text)} label="Try a word you collected" />}
        </div>
      )}
      {c.lock === 'pattern' && (
        <div className={`lockpattern ${locked ? 'off' : ''}`}>
          <PatternView {...props} evidence={{ ...evidence, config: { rows: c.rows ?? 3, cols: c.cols ?? 3, smudges: c.smudges, reversible: c.reversible } }} submit={(a: unknown) => tryIt(a)} />
        </div>
      )}
    </div>
  );
};
