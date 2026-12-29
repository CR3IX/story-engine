/**
 * Phone: the call log (every call the story placed, missed ones in red with Call back), and contacts.
 * Incoming calls themselves take over the screen (the call block's Takeover), wherever the player is.
 */
import { useState } from 'react';
import type { AppProps, BadgeProps } from '../../phone/types';
import { AppScreen } from '../../phone/AppScreen';
import { appOf } from '../../phone/routing';
import { unheard } from '../../engine/runtime';
import { Avatar } from '../../blocks/story/messages';

const callsOf = (p: BadgeProps) => {
  const out: number[] = [];
  for (let i = 0; i < p.save.delivered; i++) if (appOf(p.phone.routes[i]) === 'phone') out.push(i);
  return out.reverse();
};

export const phoneBadge = (p: BadgeProps) => callsOf(p).filter((i) => unheard(p.save.takeovers[i])).length;

export function PhoneApp(props: AppProps) {
  const { phone, ctx, save } = props;
  const [tab, setTab] = useState<'recents' | 'contacts'>(props.params.tab === 'contacts' ? 'contacts' : 'recents');
  const calls = callsOf(props);
  // A character with "contact": false joins Contacts once they have written or called.
  const met = new Set(save.feed.slice(0, save.delivered).flatMap((e) => (e.k === 'beat' ? [e.tags.speaker, e.tags.call].filter(Boolean) : [])));
  const contacts = Object.keys(ctx.def.characters ?? {}).filter((k) => ctx.def.characters?.[k]?.contact !== false || met.has(k));
  return (
    <AppScreen
      className="phoneapp"
      large={tab === 'recents' ? 'Recents' : 'Contacts'}
      footer={
        <nav className="tabbar">
          {(['recents', 'contacts'] as const).map((t) => (
            <button key={t} className={tab === t ? 'on' : ''} onClick={() => setTab(t)}>
              {t === 'recents' ? (
                <svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" strokeWidth="2" /><path d="M12 7v5l3 2" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" /></svg>
              ) : (
                <svg viewBox="0 0 24 24"><circle cx="12" cy="9" r="4" fill="currentColor" /><path d="M4 20c1.5-4 4.5-6 8-6s6.5 2 8 6" fill="currentColor" /></svg>
              )}
              <span>{t === 'recents' ? 'Recents' : 'Contacts'}</span>
            </button>
          ))}
        </nav>
      }
    >
      {tab === 'recents' ? (
        <ul className="listgroup">
          {!calls.length && <li className="empty">No calls yet.</li>}
          {calls.map((i) => {
            const e = save.feed[i];
            if (e.k !== 'beat') return null;
            const name = e.tags[e.block] ?? '';
            const ch = ctx.character(name);
            const o = save.takeovers[i];
            const missed = unheard(o);
            return (
              <li key={i}>
                <div className={`callrow ${missed ? 'missed' : ''}`}>
                  <Avatar name={name} ctx={ctx} size={40} />
                  <span className="callrowmeta">
                    <strong>{ch.name}</strong>
                    <span className="muted">
                      <svg viewBox="0 0 16 16" aria-hidden="true"><path d="M11 5L5 11M5 11h5M5 11V6" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" /></svg>
                      {o === 'cut' ? 'Ended early' : missed ? 'Missed' : o ? 'Incoming' : 'Ringing'}
                      {ch.role ? ` · ${ch.role}` : ''}
                    </span>
                  </span>
                  <span className="calltime">{phone.timeOf(i)}</span>
                  {o && (
                    <button className={missed ? 'pillbtn red' : 'pillbtn'} onClick={() => phone.openTakeover(i, true)}>
                      {missed ? 'Call back' : 'Replay'}
                    </button>
                  )}
                </div>
              </li>
            );
          })}
        </ul>
      ) : (
        <ul className="listgroup">
          {contacts.map((k) => {
            const ch = ctx.character(k);
            const t = ch.thread ?? k;
            const has = phone.threadList().includes(t);
            return (
              <li key={k}>
                <div className="contactrow">
                  <Avatar name={k} ctx={ctx} size={40} />
                  <span className="callrowmeta">
                    <strong>{ch.name}</strong>
                    {ch.role && <span className="muted">{ch.role}</span>}
                  </span>
                  {has && (
                    <button className="iconround" onClick={() => phone.open('messages', { thread: t })} aria-label={`Message ${ch.name}`}>
                      <svg viewBox="0 0 24 24"><path d="M12 4C7 4 3 7.2 3 11.2c0 2.3 1.3 4.3 3.4 5.7-.2 1.2-.7 2.3-1.6 3.1 1.6 0 3.1-.6 4.2-1.5.9.3 1.9.4 3 .4 5 0 9-3.2 9-7.2S17 4 12 4z" fill="currentColor" /></svg>
                    </button>
                  )}
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </AppScreen>
  );
}
