/**
 * `visual-unlock`: a lock whose answer is read from a picture elsewhere (fridge magnets in an order, a pattern in
 * condensation, a date on a photo). Locks: a PIN pad, a pattern, turning wheels (a combination dial, a bike lock,
 * a time), a picture password (tap pictures in order), a slider (a dial or thermostat) or a word. The lock always
 * says what it wants. In the phone it is the lock screen over what it guards; on the board the picture it is read
 * from sits above it. Wrong tries shake it; after `tries` (default 3) it cools down, longer each time.
 */
import { useState, type FC } from 'react';
import type { EvidenceViewProps } from '../../types';
import { VISUAL_LOCK_DEFAULT, type VisualUnlockConfig } from './logic';
import { PatternView } from '../views';
import { CoverArt } from '../../../phone/AppScreen';
import { useCountdown } from '../v3/ui';
import { Picture, Wants, pictureSvg } from './ui';
import { sfx } from '../../../audio/audio';

const KEYS = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '', '0', 'del'];

export const VisualUnlockView: FC<EvidenceViewProps<VisualUnlockConfig>> = (props) => {
  const { evidence, solved, answer, submit, lockedFor, triesLeft, wants, mode = 'board' } = props;
  const c = evidence.config;
  const secs = useCountdown(lockedFor);
  const locked = secs > 0 && !solved;
  const [value, setValue] = useState('');
  const [wheels, setWheels] = useState<string[]>(() => (c.wheels ?? []).map((w) => [...w][0] ?? ''));
  const [taps, setTaps] = useState<string[]>([]);
  const [slide, setSlide] = useState<number>(c.slider?.start ?? c.slider?.min ?? 0);
  const [shake, setShake] = useState(0);
  const length = c.length ?? (c.lock === 'pictures' ? 3 : 4);
  const wrong = () => {
    setShake((n) => n + 1);
    setValue('');
    setTaps([]);
    if (typeof navigator !== 'undefined' && navigator.vibrate) navigator.vibrate(80);
  };
  const tryIt = (v: unknown) => {
    if (locked || solved) return false;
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
  const turn = (i: number, d: number) => {
    if (locked || solved) return;
    const sym = [...(c.wheels ?? [])[i]];
    if (sym.length < 2) return;
    sfx.tap?.();
    setWheels((w) => w.map((x, j) => (j === i ? sym[(sym.indexOf(x) + d + sym.length) % sym.length] : x)));
  };
  const tapPic = (id: string) => {
    if (locked || solved || taps.includes(id)) return;
    sfx.tap?.();
    const next = [...taps, id];
    setTaps(next);
    if (next.length === length) setTimeout(() => tryIt(next), 220);
  };

  const title = c.title ?? (c.lock === 'pattern' ? 'Draw pattern' : c.lock === 'word' ? 'Enter password' : c.lock === 'pictures' ? 'Picture password' : c.lock === 'wheels' ? 'Combination' : c.lock === 'slider' ? 'Set the dial' : 'Enter passcode');
  const status = solved
    ? 'Unlocked'
    : locked
      ? `${c.cooldownLine ?? VISUAL_LOCK_DEFAULT.line} ${secs}s`
      : triesLeft !== undefined && triesLeft < (c.tries ?? VISUAL_LOCK_DEFAULT.tries)
        ? `Wrong. ${triesLeft} ${triesLeft === 1 ? 'try' : 'tries'} left.`
        : (c.hint ?? '');
  const shownWheels = solved && Array.isArray(answer) ? (answer as string[]) : solved && typeof answer === 'string' ? [...answer] : wheels;

  const input = (
    <>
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
      {c.lock === 'pattern' && (
        <div className={`lockpattern ${locked ? 'off' : ''} ${shake ? 'shake' : ''}`} key={`p${shake}`}>
          <PatternView {...props} evidence={{ ...evidence, config: { rows: c.rows ?? 3, cols: c.cols ?? 3, smudges: c.smudges, reversible: c.reversible } }} submit={(a: unknown) => tryIt(a)} />
        </div>
      )}
      {c.lock === 'wheels' && (
        <div className={`vwheels ${shake ? 'shake' : ''}`} key={`w${shake}`}>
          {(c.wheels ?? []).map((w, i) =>
            [...w].length < 2 ? (
              <span key={i} className="vwheel fixed">
                {w}
              </span>
            ) : (
              <span key={i} className="vwheel">
                <button aria-label={`Wheel ${i + 1} up`} onClick={() => turn(i, -1)} disabled={locked || solved}>
                  <svg viewBox="0 0 20 12" aria-hidden="true"><path d="M3 10l7-7 7 7" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" /></svg>
                </button>
                <output aria-live="polite">{shownWheels[i]}</output>
                <button aria-label={`Wheel ${i + 1} down`} onClick={() => turn(i, 1)} disabled={locked || solved}>
                  <svg viewBox="0 0 20 12" aria-hidden="true"><path d="M3 2l7 7 7-7" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" /></svg>
                </button>
              </span>
            ),
          )}
        </div>
      )}
      {c.lock === 'pictures' && (
        <div className={`vpicpass ${shake ? 'shake' : ''}`} key={`g${shake}`} style={{ gridTemplateColumns: `repeat(${(c.pictures?.length ?? 0) > 4 ? 3 : 2}, 1fr)` }}>
          {(c.pictures ?? []).map((p) => {
            const n = (solved ? ((answer as string[]) ?? []) : taps).indexOf(p.id);
            return (
              <button key={p.id} className={`vpicpass-tile ${n >= 0 ? 'on' : ''}`} onClick={() => tapPic(p.id)} disabled={locked || solved} aria-label={`${p.label ?? 'Picture'}${n >= 0 ? `, tapped ${n + 1}` : ''}`}>
                <CoverArt src={p.art} />
                {n >= 0 && <span className="vpicpass-n">{n + 1}</span>}
                {p.label && <span className="vpicpass-label">{p.label}</span>}
              </button>
            );
          })}
        </div>
      )}
      {c.lock === 'slider' && c.slider && (
        <div className={`vslider ${shake ? 'shake' : ''}`} key={`s${shake}`}>
          <output className="vslider-value">
            {solved ? String(answer) : slide}
            {c.slider.unit && <small>{c.slider.unit}</small>}
          </output>
          <input type="range" min={c.slider.min} max={c.slider.max} step={c.slider.step ?? 1} value={solved ? Number(answer) : slide} onChange={(e) => setSlide(Number(e.target.value))} disabled={locked || solved} aria-label={title} />
        </div>
      )}
      {c.lock === 'word' && (
        <form
          className={`lockfield ${shake ? 'shake' : ''}`}
          key={`f${shake}`}
          onSubmit={(e) => {
            e.preventDefault();
            if (value.trim()) tryIt(value);
          }}
        >
          <input value={solved ? '••••••' : value} onChange={(e) => setValue(e.target.value)} type="password" placeholder="Password" aria-label={title} disabled={locked || solved} autoComplete="off" autoCapitalize="off" spellCheck={false} enterKeyHint="go" />
          <button className="lockgo" disabled={!value.trim() || locked || solved} aria-label="Unlock">
            <svg viewBox="0 0 20 20" aria-hidden="true"><path d="M4 10h11M11 5l5 5-5 5" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" /></svg>
          </button>
        </form>
      )}
      {(c.lock === 'wheels' || c.lock === 'slider') && !solved && (
        <button className="primary vgo" disabled={locked} onClick={() => tryIt(c.lock === 'wheels' ? wheels : slide)}>
          {locked ? `Try again in ${secs}s` : 'Open'}
        </button>
      )}
    </>
  );

  const head = (
    <div className="vlockhead">
      <svg viewBox="0 0 24 24" className={`padlock ${solved ? 'opened' : ''}`} aria-hidden="true">
        <rect x="5" y="10.5" width="14" height="10" rx="2.6" fill="currentColor" />
        <path d={solved ? 'M8 10.5V7.5a4 4 0 0 1 7.6-1.7' : 'M8 10.5V8a4 4 0 0 1 8 0v2.5'} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
      </svg>
      {c.owner && <span className="lockowner">{c.owner}</span>}
      <h2 className="locktitle">{title}</h2>
      <Wants text={wants} done={solved} />
      <p className={`lockstatus ${locked ? 'warn' : ''}`} role="status" aria-live="polite">
        {status || '\u00a0'}
      </p>
    </div>
  );

  if (mode === 'phone')
    return (
      <div className={`vkind vunlock phone lockscreen-ev ${solved ? 'open' : ''} ${locked ? 'cooling' : ''}`}>
        <div className="lockbg" aria-hidden="true">
          {c.wallpaper ? <CoverArt src={c.wallpaper} /> : <span className="lockbg-default" />}
        </div>
        {head}
        <div className="vlockinput">{input}</div>
      </div>
    );
  return (
    <div className={`vkind vunlock board ${solved ? 'open' : ''} ${locked ? 'cooling' : ''}`}>
      {c.picture && (
        <figure className="vsource">
          <Picture svg={pictureSvg(c.picture)} label={c.pictureLabel ?? 'The picture to read'} />
          <figcaption>{c.pictureLabel ?? 'Read the answer from this'}</figcaption>
        </figure>
      )}
      <div className="vlockcard">
        {head}
        <div className="vlockinput">{input}</div>
      </div>
    </div>
  );
};
