/**
 * Incoming calls. A line tagged #call:<caller> rings the phone full-screen (Answer / Decline).
 * The #incall lines after it play in order with captions and audio. The feed keeps a call-log card:
 * replay an answered call, or call back after declining, so no information is ever lost.
 */
import { useEffect, useRef, useState } from 'react';
import type { StoryBlockProps, TakeoverProps } from '../types';
import { Avatar } from './messages';
import { usePlayer } from './voice';
import { TermText } from '../ui/Terms';
import { audio, coreSounds } from '../../audio/audio';
import { unheard } from '../../engine/runtime';

export { unheard };

const clock = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;

export function CallLogBlock({ entry, value, index, ctx }: StoryBlockProps) {
  const ch = ctx.character(value);
  const outcome = ctx.save.takeovers[index];
  const missed = unheard(outcome);
  return (
    <div className={`calllog ${missed ? 'missed' : ''}`}>
      <Avatar name={value} ctx={ctx} size={40} />
      <div className="callmeta">
        <strong>{outcome === 'cut' ? `Call ended early · ${ch.name}` : missed ? `Missed call · ${ch.name}` : outcome ? `Call with ${ch.name}` : `${ch.name} is calling…`}</strong>
        <span className="muted">{entry.text || ch.role || (entry.lines?.length ? `${entry.lines.length} lines` : '')}</span>
      </div>
      {outcome && (
        <button className={missed ? 'primary small' : 'ghost small'} onClick={() => ctx.openTakeover(index)}>
          {missed ? 'Call back' : 'Replay'}
        </button>
      )}
    </div>
  );
}

export function CallScreen({ entry, ctx, replay, close }: TakeoverProps) {
  const caller = entry.tags.call;
  const ch = ctx.character(caller);
  const lines = entry.lines ?? [];
  const [phase, setPhase] = useState<'ringing' | 'dialing' | 'talking' | 'ended'>(replay ? 'dialing' : 'ringing');
  const [at, setAt] = useState(-1);
  const [secs, setSecs] = useState(0);
  const current = lines[at];
  const player = usePlayer(current ? ctx.voiceUrl(current.tags.voice) : undefined, current?.text ?? '');
  const cancelled = useRef(false);

  // Ring until answered.
  useEffect(() => {
    if (phase !== 'ringing') return;
    coreSounds.ring();
    const t = setInterval(() => coreSounds.ring(), 3000);
    return () => clearInterval(t);
  }, [phase]);

  // Calling back: a short ring-back, then talk.
  useEffect(() => {
    if (phase !== 'dialing') return;
    const t = setTimeout(() => setPhase('talking'), 1400);
    return () => clearTimeout(t);
  }, [phase]);

  // Music ducking while connected; the call starts at its first line.
  useEffect(() => {
    if (phase !== 'talking') return;
    audio.duck(true);
    setAt(0);
    return () => audio.duck(false);
  }, [phase]);
  // The call timer runs while the call talks, not while it waits for "Continue" after an interruption.
  const held = player.state === 'paused';
  useEffect(() => {
    if (phase !== 'talking' || held) return;
    const t = setInterval(() => setSecs((s) => s + 1), 1000);
    return () => clearInterval(t);
  }, [phase, held]);

  // Play each line in order.
  useEffect(() => {
    if (phase !== 'talking' || at < 0) return;
    if (at >= lines.length) {
      setPhase('ended');
      coreSounds.hangup();
      return;
    }
    let alive = true;
    void player.play().then(() => {
      if (alive && !cancelled.current) setTimeout(() => alive && setAt((i) => i + 1), 350);
    });
    return () => {
      alive = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase, at]);

  // When the last line has played, close the call screen. Kept in its own effect so the phase
  // change that triggers it can't cancel its own timer.
  useEffect(() => {
    if (phase !== 'ended') return;
    const t = setTimeout(() => close('answered'), 900);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase]);

  // Hanging up before the last line is not hearing the call: it is kept as "ended early", which holds the story
  // like a missed call until the player calls back (the whole call plays again), so nothing is skipped.
  const hangUp = () => {
    cancelled.current = true;
    player.stop();
    if (phase !== 'ended') coreSounds.hangup();
    const heard = phase === 'ended' || (phase === 'talking' && at >= lines.length - 1 && player.state === 'done') || lines.length === 0;
    close(heard ? 'answered' : 'cut');
  };

  return (
    <div className={`callscreen ${phase}`} role="dialog" aria-label={`Call from ${ch.name}`}>
      <div className="callhead">
        <span className="kicker">{phase === 'ringing' ? 'Incoming call' : phase === 'dialing' ? 'Calling…' : phase === 'ended' ? 'Call ended' : clock(secs)}</span>
        <div className={`callavatar ${phase === 'ringing' || phase === 'dialing' ? 'pulse' : ''}`}>
          <Avatar name={caller} ctx={ctx} size={128} />
        </div>
        <h2>{ch.name}</h2>
        {ch.role && <p className="muted">{ch.role}</p>}
      </div>
      <div className="captions" aria-live="polite">
        {lines.slice(Math.max(0, at - 2), at + 1).map((l, i, arr) => {
          const me = 'me' in l.tags;
          return (
            <p key={at - arr.length + 1 + i} className={`caption ${i === arr.length - 1 ? 'now' : 'past'} ${me ? 'mine' : ''}`}>
              <span className="who">{me ? ctx.me : ch.name}</span>
              <TermText text={l.text} />
            </p>
          );
        })}
        {phase === 'talking' && current && held && (
          // iPhone paused the call's audio (locked, another app, a real call): carry on with a tap, never stall.
          <button className="callcontinue" onClick={() => void player.play()} aria-label="Continue the call">
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z" /></svg>
            <span>Call paused · Tap to continue</span>
          </button>
        )}
        {phase === 'talking' && current && player.state === 'playing' && (
          <div className="callwave" aria-hidden="true">
            {Array.from({ length: 5 }, (_, i) => (
              <span key={i} style={{ animationDelay: `${i * 0.12}s` }} />
            ))}
          </div>
        )}
      </div>
      <div className="callactions">
        {phase === 'ringing' ? (
          <>
            <button className="round decline" onClick={() => close('declined')} aria-label="Decline">
              <svg viewBox="0 0 24 24"><path d="M3 15.5c5-4.7 13-4.7 18 0l-2.4 2.4c-.4.4-1 .4-1.4.1l-2.3-1.7c-.3-.2-.4-.5-.4-.9v-2a12 12 0 0 0-5 0v2c0 .4-.1.7-.4.9l-2.3 1.7c-.4.3-1 .3-1.4-.1z" /></svg>
              <span>Decline</span>
            </button>
            <button className="round answer" onClick={() => setPhase('talking')} aria-label="Answer">
              <svg viewBox="0 0 24 24"><path d="M6.6 10.8a15 15 0 0 0 6.6 6.6l2.2-2.2c.3-.3.7-.4 1-.2 1.1.4 2.3.6 3.6.6.6 0 1 .4 1 1V20c0 .6-.4 1-1 1A17 17 0 0 1 3 4c0-.6.4-1 1-1h3.5c.6 0 1 .4 1 1 0 1.3.2 2.5.6 3.6.1.3 0 .7-.2 1z" /></svg>
              <span>Answer</span>
            </button>
          </>
        ) : (
          <button className="round decline" onClick={hangUp} aria-label="End call">
            <svg viewBox="0 0 24 24"><path d="M3 15.5c5-4.7 13-4.7 18 0l-2.4 2.4c-.4.4-1 .4-1.4.1l-2.3-1.7c-.3-.2-.4-.5-.4-.9v-2a12 12 0 0 0-5 0v2c0 .4-.1.7-.4.9l-2.3 1.7c-.4.3-1 .3-1.4-.1z" /></svg>
            <span>End</span>
          </button>
        )}
      </div>
    </div>
  );
}
