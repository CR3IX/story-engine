/**
 * Messages: one thread per contact or group. The story's lines arrive here (routed by #thread or the speaker),
 * drip-fed with typing indicators while the thread is open; replies are the story's choices.
 */
import { useEffect, useRef, useState, type ReactNode } from 'react';
import type { AppProps, BadgeProps } from '../../phone/types';
import type { Entry } from '../../engine/types';
import { AppScreen } from '../../phone/AppScreen';
import { preview, ThreadAvatar } from '../../phone/preview';
import { conversationAt, threadOf } from '../../phone/routing';
import { shows } from '../../phone/useDelivery';
import { Avatar } from '../../blocks/story/messages';
import { coreSounds } from '../../audio/audio';
import { moodClass } from '../../engine/tone';

/** The name a thread uses in "… is typing" and group lines: the first name, skipping a title ("Sgt Femi Okafor" → "Femi"). */
const TITLES = /^(sgt|sergeant|dr|mr|mrs|ms|miss|mx|det|detective|di|ds|dci|insp|inspector|prof|rev|officer|pc|cpt|capt|captain|lt|sir|dame)\.?$/i;
function firstName(name: string): string {
  const words = name.trim().split(/\s+/);
  return (words.length > 1 && TITLES.test(words[0]) ? words[1] : words[0]) ?? '';
}

const toMin = (t?: string) => (t ? Number(t.slice(0, 2)) * 60 + Number(t.slice(3, 5)) : 0);

/** Thread where the story's open choices belong: the conversation of the last line delivered. */
export function choiceThread(p: BadgeProps): string | undefined {
  return conversationAt(p.ctx.def, p.save.feed, p.phone.routes, p.save.delivered);
}

/** A reply the player owes counts as one more on the icon. */
const owesReply = (p: BadgeProps) => p.save.delivered >= p.save.feed.length && p.save.choices.length > 0;

export function messagesBadge(p: BadgeProps) {
  const n = p.phone.threadList().reduce((n, t) => n + p.phone.unread(t), 0);
  return n || (owesReply(p) ? 1 : 0);
}

export function MessagesApp(props: AppProps) {
  const thread = typeof props.params.thread === 'string' ? props.params.thread : undefined;
  return thread ? <ThreadView {...props} thread={thread} /> : <ThreadList {...props} />;
}

function ThreadList({ phone, ctx, save, session }: AppProps) {
  const list = phone.threadList();
  const replyIn = save.delivered >= save.feed.length && save.choices.length ? choiceThread({ id: 'messages', phone, ctx, save, session }) : undefined;
  return (
    <AppScreen className="msglist" large="Messages" title="Messages">
      <div className="searchpill" aria-hidden="true">
        <svg viewBox="0 0 16 16"><circle cx="7" cy="7" r="5" fill="none" stroke="currentColor" strokeWidth="1.8" /><path d="M11 11l3.5 3.5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" /></svg>
        Search
      </div>
      {!list.length && <p className="empty">No messages yet.</p>}
      <ul className="threads">
        {list.map((t) => {
          const info = phone.thread(t);
          const n = phone.unread(t);
          let last = -1;
          for (let i = save.delivered - 1; i >= 0; i--)
            if (threadOf(phone.routes[i]) === t && shows(session, save.feed[i])) {
              last = i;
              break;
            }
          const e = save.feed[last];
          const who = info.members?.length && e?.k === 'beat' && e.tags.speaker && !('me' in e.tags) ? `${firstName(ctx.character(e.tags.speaker).name || '')}: ` : '';
          return (
            <li key={t}>
              <button className={`threadrow ${n ? 'unread' : ''}`} onClick={() => phone.open('messages', { thread: t })}>
                <span className="unreaddot" aria-hidden="true" />
                <ThreadAvatar def={ctx.def} id={t} ctx={ctx} size={50} />
                <span className="threadmeta">
                  <span className="threadtop">
                    <strong>{info.name}</strong>
                    <span className="threadtime">{phone.timeOf(last)}</span>
                    <svg viewBox="0 0 8 14" className="chev" aria-hidden="true"><path d="M1 1l6 6-6 6" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" /></svg>
                  </span>
                  <span className="threadprev">{replyIn === t ? <em className="replyhint">Waiting for your reply</em> : e ? `${who}${preview(ctx.def, e)}` : ''}</span>
                </span>
              </button>
            </li>
          );
        })}
      </ul>
    </AppScreen>
  );
}

function ThreadView({ phone, ctx, save, session, thread }: AppProps & { thread: string }) {
  const info = phone.thread(thread);
  const def = ctx.def;
  const reg = def.registry;
  const group = !!info.members?.length;
  const bodyRef = useRef<HTMLDivElement>(null);
  const stick = useRef(true);
  const [nudge, setNudge] = useState(0);
  const onTop = phone.current?.app === 'messages' && phone.current.params.thread === thread;

  useEffect(() => {
    if (onTop) phone.markSeen(`thread:${thread}`);
  });

  const idx: number[] = [];
  for (let i = 0; i < save.delivered; i++) if (threadOf(phone.routes[i]) === thread) idx.push(i);
  const incoming = phone.incoming?.thread === thread ? phone.incoming : null;
  const allIn = save.delivered >= save.feed.length;
  const replying = allIn && save.choices.length > 0 && choiceThread({ id: 'messages', phone, ctx, save, session }) === thread;

  useEffect(() => {
    const el = bodyRef.current;
    if (!el || !stick.current) return;
    el.scrollTo({ top: el.scrollHeight, behavior: idx.length && phone.isLive(idx[idx.length - 1]) ? 'smooth' : 'auto' });
  }, [idx.length, !!incoming, replying, phone]);

  // Turn-taking (docs/pacing-v5.md): the other side has said its piece; the story waits for the player's tap.
  const wait = !replying && !incoming && phone.waiting?.thread === thread ? phone.waiting : null;
  const otherUnread = phone.threadList().filter((t) => t !== thread).reduce((n, t) => n + phone.unread(t), 0);
  // Opened from a notification: back goes to the thread list, as on a real phone.
  const back = () => (phone.below?.app === 'messages' || phone.below ? phone.back() : phone.replace('messages', {}));

  const rows: ReactNode[] = [];
  let prev: Entry | undefined;
  let prevMin = -1e9;
  idx.forEach((i, n) => {
    const e = save.feed[i];
    if (!shows(session, e)) return;
    const time = phone.timeOf(i);
    const m = toMin(time);
    if (n === 0 || Math.abs(m - prevMin) >= 12) {
      rows.push(
        <p key={`t${i}`} className="threadstamp">
          {n === 0 ? 'Today ' : ''}
          {time}
        </p>,
      );
      prev = undefined;
    }
    prevMin = m;
    const live = phone.isLive(i);
    const nudged = wait?.action === i ? 'nudged' : '';
    if (e.k === 'choice') {
      rows.push(
        <div key={i} className={`row ${live ? 'live' : ''}`}>
          <div className="msg me">
            <div className="bubble">
              <p>{e.text}</p>
            </div>
          </div>
        </div>,
      );
      prev = e;
      return;
    }
    if (e.k !== 'beat') return;
    const block = reg.storyBlock(e.block);
    if (!block?.View) return;
    const View = block.View;
    const same = prev?.k === 'beat' && prev.tags.speaker && prev.tags.speaker === e.tags.speaker && !prev.lines && !('me' in prev.tags) && !('me' in e.tags);
    const mine = prev && ('me' in (prev.k === 'beat' ? prev.tags : {}) || prev.k === 'choice') && 'me' in e.tags;
    const other = !group && e.tags.speaker && e.tags.speaker !== info.speaker;
    rows.push(
      <div key={i} className={`row ${live ? 'live' : ''} ${same || mine ? 'cont' : ''} ${other ? 'other' : ''} ${nudged} ${moodClass(def, e)}`}>
        <View entry={e} value={e.tags[e.block] ?? ''} index={i} live={live} done={() => phone.release(i)} ctx={ctx} />
      </div>,
    );
    prev = e;
  });
  const lastIsMine = idx.length > 0 && (() => {
    const e = save.feed[idx[idx.length - 1]];
    return e.k === 'choice' || (e.k === 'beat' && 'me' in e.tags);
  })();

  return (
    <AppScreen
      className={`threadview ${group ? 'group' : 'dm'}`}
      back={otherUnread ? String(otherUnread) : ''}
      onBack={back}
      title={
        <span className="threadtitle">
          <ThreadAvatar def={def} id={thread} ctx={ctx} size={34} />
          <span>
            {info.name}
            <svg viewBox="0 0 8 14" className="chev" aria-hidden="true"><path d="M1 1l6 6-6 6" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" /></svg>
          </span>
        </span>
      }
      footer={
        <div className="composerwrap">
          {replying && (
            <div className="suggestions" key={nudge}>
              {save.choices.map((c) => (
                <button
                  key={c.index}
                  className="suggestion"
                  onClick={() => {
                    coreSounds.send?.();
                    stick.current = true;
                    session.choose(c.index);
                  }}
                >
                  {c.text}
                </button>
              ))}
            </div>
          )}
          <div className="composer">
            <span className="composer-plus" aria-hidden="true">+</span>
            <button className={`composer-field ${replying ? 'ready' : ''}`} onClick={() => (replying ? setNudge((x) => x + 1) : bodyRef.current?.animate?.({ transform: ['translateX(0)', 'translateX(-5px)', 'translateX(5px)', 'translateX(0)'] }, 260))} aria-label={replying ? 'Pick a reply' : 'Nothing to reply yet'}>
              {replying ? 'Pick a reply…' : 'Message'}
            </button>
            <span className="composer-mic" aria-hidden="true">
              <svg viewBox="0 0 24 24"><rect x="9" y="3" width="6" height="11" rx="3" fill="currentColor" /><path d="M6 11a6 6 0 0 0 12 0M12 17v4" stroke="currentColor" strokeWidth="1.8" fill="none" strokeLinecap="round" /></svg>
            </span>
          </div>
        </div>
      }
    >
      <div
        className="threadbody feedinner"
        ref={bodyRef}
        onScroll={(e) => {
          const el = e.currentTarget;
          stick.current = el.scrollHeight - el.scrollTop - el.clientHeight < 140;
        }}
        onClick={(e) => {
          if (!(e.target as HTMLElement).closest('button,a,input')) phone.skip();
        }}
      >
        <div className="threadhead">
          <ThreadAvatar def={def} id={thread} ctx={ctx} size={64} />
          <strong>{info.name}</strong>
          {info.speaker && ctx.character(info.speaker).role && <span className="muted">{ctx.character(info.speaker).role}</span>}
          {group && <span className="muted">{info.members!.map((m) => firstName(ctx.character(m).name)).join(', ')} and you</span>}
        </div>
        {rows}
        {lastIsMine && !incoming && <p className="receipt">Delivered</p>}
        {wait &&
          (wait.action !== undefined && wait.nudge ? (
            <p className="turnnudge" key={`n${wait.at}`} role="status">
              {wait.nudge} to go on
            </p>
          ) : (
            <button className="turnnudge go" key={`n${wait.at}`} onClick={() => phone.act()}>
              Continue
            </button>
          ))}
        {incoming && (
          <div className="row live">
            <div className="msg them typing" aria-live="polite">
              {incoming.speaker && <Avatar name={incoming.speaker} ctx={ctx} />}
              <div className="bubble">
                {group && incoming.who && <span className="who">{firstName(incoming.who)}</span>}
                <span className="dots">
                  <i />
                  <i />
                  <i />
                </span>
              </div>
            </div>
            <span className="typinglabel">
              {incoming.who ? firstName(incoming.who) : ''} {incoming.label}
            </span>
          </div>
        )}
      </div>
    </AppScreen>
  );
}
