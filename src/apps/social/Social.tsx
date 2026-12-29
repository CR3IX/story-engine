/**
 * The `social` app (docs/blocks-v6.md, block 1): a feed, profiles, posts (photos, caption, time, location, likes,
 * comments, tagged people) and stories that expire, all from case.json "social" (src/engine/social.ts).
 * A post can be an evidence presentation: its photo carries the examine marker and opens the puzzle.
 * Nothing moves by itself: stories advance on a tap (zero autoplay, docs/pacing-v5.md).
 *
 * Screens (params): {} the feed; { account } a profile; { post } one post with every comment; { story } a story
 * open over the feed. Evidence opened from a post shows in the app's context ({ evidence }, drawn by the shell).
 */
import { useEffect, useMemo, useState, type ReactNode } from 'react';
import type { AppProps, BadgeProps, PhoneApi } from '../../phone/types';
import type { BlockContext } from '../../blocks/types';
import type { CaseSave } from '../../engine/types';
import { AppScreen, CoverArt } from '../../phone/AppScreen';
import { Art } from '../../blocks/ui/Art';
import { TermText } from '../../blocks/ui/Terms';
import { ExamineMark } from '../../blocks/ui/Examine';
import { status } from '../../engine/runtime';
import { parseClock } from '../../phone/config';
import { account, postEvidence, postPhotos, profilePosts, visiblePosts, visibleStories, type SocialPost, type SocialStory } from '../../engine/social';

/** What the app keeps in save.shell.social. */
interface SocialShell {
  /** Story ids the player has opened. */
  stories?: string[];
  /** Post ids the player has liked (a gesture only: it changes nothing in the case). */
  liked?: string[];
}

const shellOf = (save: CaseSave) => (save.shell?.social ?? {}) as SocialShell;

/** In-game minutes since feed index `at` (-1: since the case started), from the phone's clock. */
export function minutesSince(phone: PhoneApi, at: number): number {
  const now = parseClock(phone.clock());
  const then = at < 0 ? phone.setup.clock : parseClock(phone.timeOf(at));
  return (((now - then) % 1440) + 1440) % 1440;
}

const storiesNow = (p: BadgeProps) => visibleStories(p.ctx.def, p.save, (at) => minutesSince(p.phone, at));

/** New on the icon: posts and stories the story has revealed since the player last looked (never the start set). */
export function socialBadge(p: BadgeProps): number {
  const seen = p.phone.seen('social');
  const opened = new Set(shellOf(p.save).stories ?? []);
  const posts = visiblePosts(p.ctx.def, p.save).filter((x) => x.at >= 0 && x.at >= seen).length;
  const stories = storiesNow(p).filter((s) => s.at >= 0 && !opened.has(s.id)).length;
  return posts + stories;
}

export function SocialApp(props: AppProps) {
  const { params, phone } = props;
  const [story, setStory] = useState<string | null>(typeof params.story === 'string' ? params.story : null);
  useEffect(() => {
    if (typeof params.story === 'string') setStory(params.story);
  }, [params.story]);
  const onTop = phone.current?.app === 'social';
  useEffect(() => {
    if (onTop && !params.account && !params.post) phone.markSeen('social');
  });
  const name = phone.setup.names.social ?? props.ctx.def.registry.app('social')?.name ?? 'Social';
  let body: ReactNode;
  if (typeof params.post === 'string') body = <PostScreen {...props} id={params.post} name={name} openStory={setStory} />;
  else if (typeof params.account === 'string') body = <Profile {...props} handle={params.account} name={name} openStory={setStory} />;
  else body = <Feed {...props} name={name} openStory={setStory} />;
  return (
    <>
      {body}
      {story && <StoryViewer {...props} id={story} onClose={() => setStory(null)} />}
    </>
  );
}

type ScreenProps = AppProps & { name: string; openStory: (id: string) => void };

/* ------------------------------------------------------------------ feed */

function Feed(props: ScreenProps) {
  const { ctx, save, phone, name, openStory } = props;
  const posts = visiblePosts(ctx.def, save);
  const stories = storiesNow(props);
  const opened = new Set(shellOf(save).stories ?? []);
  // One ring per account, in story order; unseen first.
  const rings = useMemo(() => {
    const by = new Map<string, SocialStory & { at: number }>();
    for (const s of stories) if (!by.has(s.account)) by.set(s.account, s);
    const list = [...by.values()];
    const unseen = (acc: string) => stories.some((s) => s.account === acc && !opened.has(s.id));
    return list.sort((a, b) => Number(unseen(b.account)) - Number(unseen(a.account)));
  }, [stories, opened]);
  const seenAt = phone.seen('social');
  return (
    <AppScreen className="socialapp" large={<span className="soc-wordmark">{name}</span>} title={name}>
      {rings.length > 0 && (
        <div className="soc-stories" role="list" aria-label="Stories">
          {rings.map((s) => {
            const acc = account(ctx.def, s.account);
            const fresh = stories.some((x) => x.account === s.account && !opened.has(x.id));
            return (
              <button key={s.account} role="listitem" className="soc-ringbtn" onClick={() => openStory(s.id)} aria-label={`${acc?.name ?? s.account}'s story${fresh ? ', new' : ''}`}>
                <AccountAvatar ctx={ctx} handle={s.account} size={62} ring={fresh ? 'new' : 'seen'} />
                <span className="soc-ringname">{s.account}</span>
              </button>
            );
          })}
        </div>
      )}
      {!posts.length && <p className="empty">Nothing here yet.</p>}
      <div className="soc-feed">
        {posts.map((p) => (
          <PostCard key={p.id} {...props} post={p} fresh={p.at >= 0 && p.at >= seenAt} />
        ))}
      </div>
    </AppScreen>
  );
}

/* ------------------------------------------------------------------ a post */

function PostCard({ ctx, save, phone, session, post, full, fresh, openStory }: ScreenProps & { post: SocialPost & { at: number }; full?: boolean; fresh?: boolean }) {
  const def = ctx.def;
  const acc = account(def, post.account);
  const photos = postPhotos(post);
  const [page, setPage] = useState(0);
  const ev = postEvidence(def, post);
  const examine = ev && status(ev, save) === 'open' ? ev : undefined;
  const liked = (shellOf(save).liked ?? []).includes(post.id);
  const likes = (post.likes ?? 0) + (liked ? 1 : 0);
  const comments = post.comments ?? [];
  const shown = full ? comments : comments.slice(0, 2);
  const stories = storiesNow({ id: 'social', phone, ctx, session, save });
  const hasStory = stories.find((s) => s.account === post.account);
  const like = () => {
    const sh = shellOf(session.save);
    const cur = sh.liked ?? [];
    session.setShell('social', { ...sh, liked: cur.includes(post.id) ? cur.filter((x) => x !== post.id) : [...cur, post.id] });
  };
  const openPhoto = (art: string) => {
    if (examine) return ctx.openEvidence(examine.id);
    ctx.view({ title: acc?.name ?? post.account, art, text: [post.caption, post.location, post.time].filter(Boolean).join(' · ') || undefined });
  };
  const profile = (h: string) => phone.open('social', { account: h });
  return (
    <article className={`soc-post ${fresh ? 'fresh' : ''}`} aria-label={`Post by ${acc?.name ?? post.account}`}>
      <header className="soc-posthead">
        <button className="soc-avbtn" onClick={() => (hasStory ? openStory(hasStory.id) : profile(post.account))} aria-label={hasStory ? `${post.account}'s story` : `${post.account}'s profile`}>
          <AccountAvatar ctx={ctx} handle={post.account} size={34} ring={hasStory ? ((shellOf(save).stories ?? []).includes(hasStory.id) ? 'seen' : 'new') : undefined} />
        </button>
        <button className="soc-who" onClick={() => profile(post.account)}>
          <strong>
            {post.account}
            {acc?.verified && <Verified />}
          </strong>
          {post.location && <span className="soc-loc">{post.location}</span>}
        </button>
        {fresh && <span className="soc-new">New</span>}
        {post.time && <span className="soc-time">{post.time}</span>}
      </header>
      {photos.length > 0 && (
        <div className="soc-media">
          <div
            className="soc-strip"
            onScroll={(e) => {
              const el = e.currentTarget;
              setPage(Math.round(el.scrollLeft / Math.max(1, el.clientWidth)));
            }}
          >
            {photos.map((art, i) => (
              <button key={`${art}-${i}`} className={`soc-photo ${examine ? 'examine' : ''}`} onClick={() => openPhoto(art)} aria-label={examine ? `Photo, something to examine: ${examine.title}` : 'Open photo'}>
                <CoverArt src={ctx.art(art)} />
                {examine && i === 0 && <ExamineMark label={ev?.presentation?.marker ?? 'Examine'} />}
              </button>
            ))}
          </div>
          {post.tags?.length ? (
            <span className="soc-tagged" aria-label={`Tagged: ${post.tags.join(', ')}`}>
              <svg viewBox="0 0 16 16" aria-hidden="true"><circle cx="8" cy="5.6" r="3" fill="currentColor" /><path d="M2.5 14.2c.6-3 2.8-4.6 5.5-4.6s4.9 1.6 5.5 4.6z" fill="currentColor" /></svg>
            </span>
          ) : null}
          {photos.length > 1 && (
            <span className="soc-dots" aria-hidden="true">
              {photos.map((_, i) => (
                <i key={i} className={i === page ? 'on' : ''} />
              ))}
            </span>
          )}
        </div>
      )}
      <div className="soc-actions">
        <button className={`soc-act ${liked ? 'liked' : ''}`} onClick={like} aria-pressed={liked} aria-label={liked ? 'Unlike' : 'Like'}>
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20.3s-7.6-4.6-9-9.6C2.1 7.4 4.2 4.5 7.3 4.5c2 0 3.5 1.1 4.7 2.7 1.2-1.6 2.7-2.7 4.7-2.7 3.1 0 5.2 2.9 4.3 6.2-1.4 5-9 9.6-9 9.6z" /></svg>
        </button>
        <button className="soc-act" onClick={() => phone.open('social', { post: post.id })} aria-label={`Comments (${comments.length})`}>
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20.5 11.6a8.2 8.2 0 0 1-11.8 7.4L4 20.4l1.4-4.3a8.2 8.2 0 1 1 15.1-4.5z" /></svg>
        </button>
      </div>
      <div className="soc-text">
        {likes > 0 && (
          <p className="soc-likes">
            {post.likedBy?.length ? (
              <>
                Liked by{' '}
                <button className="soc-handle" onClick={() => profile(post.likedBy![0])}>
                  {post.likedBy[0]}
                </button>
                {likes > 1 ? ` and ${likes - 1} ${likes - 1 === 1 ? 'other' : 'others'}` : ''}
              </>
            ) : (
              `${likes} ${likes === 1 ? 'like' : 'likes'}`
            )}
          </p>
        )}
        {post.tags?.length ? (
          <p className="soc-with">
            with{' '}
            {post.tags.map((h, i) => (
              <span key={h}>
                {i > 0 ? ', ' : ''}
                <button className="soc-handle" onClick={() => profile(h)}>
                  {h}
                </button>
              </span>
            ))}
          </p>
        ) : null}
        {post.caption && (
          <p className="soc-caption">
            <button className="soc-handle" onClick={() => profile(post.account)}>
              {post.account}
            </button>{' '}
            <TermText text={post.caption} />
          </p>
        )}
        {!full && comments.length > 2 && (
          <button className="soc-more" onClick={() => phone.open('social', { post: post.id })}>
            View all {comments.length} comments
          </button>
        )}
        {shown.map((c, i) => (
          <p key={i} className="soc-comment">
            <button className="soc-handle" onClick={() => profile(c.account)}>
              {c.account}
            </button>{' '}
            <TermText text={c.text} />
            {full && (c.time || c.likes) ? (
              <span className="soc-cmeta">
                {c.time}
                {c.likes ? ` · ${c.likes} ${c.likes === 1 ? 'like' : 'likes'}` : ''}
              </span>
            ) : null}
          </p>
        ))}
      </div>
    </article>
  );
}

function PostScreen(props: ScreenProps & { id: string }) {
  const { ctx, save, phone, id, name } = props;
  const post = visiblePosts(ctx.def, save).find((p) => p.id === id);
  return (
    <AppScreen className="socialapp soc-single" back={name} onBack={() => phone.back()} title="Post">
      {post ? <PostCard {...props} post={post} full /> : <p className="empty">This post isn't available.</p>}
    </AppScreen>
  );
}

/* ------------------------------------------------------------------ a profile */

function Profile(props: ScreenProps & { handle: string }) {
  const { ctx, save, phone, handle, openStory, name } = props;
  const acc = account(ctx.def, handle);
  const [tab, setTab] = useState<'posts' | 'tagged'>('posts');
  const { own, tagged } = profilePosts(ctx.def, save, handle);
  const stories = storiesNow(props).filter((s) => s.account === handle);
  const opened = new Set(shellOf(save).stories ?? []);
  const list = tab === 'posts' ? own : tagged;
  const fmt = (n?: number) => (n === undefined ? '' : n >= 10000 ? `${(n / 1000).toFixed(n >= 100000 ? 0 : 1)}K` : n.toLocaleString('en-US'));
  return (
    <AppScreen className="socialapp soc-profile" back={phone.below?.app === 'social' ? '' : name} onBack={() => phone.back()} title={handle}>
      {!acc ? (
        <p className="empty">This account doesn't exist.</p>
      ) : (
        <>
          <div className="soc-prohead">
            <button className="soc-avbtn" onClick={() => stories[0] && openStory(stories[0].id)} disabled={!stories.length} aria-label={stories.length ? `${handle}'s story` : acc.name}>
              <AccountAvatar ctx={ctx} handle={handle} size={84} ring={stories.length ? (stories.every((s) => opened.has(s.id)) ? 'seen' : 'new') : undefined} />
            </button>
            <div className="soc-counts">
              <span>
                <strong>{own.length}</strong>
                posts
              </span>
              {acc.followers !== undefined && (
                <span>
                  <strong>{fmt(acc.followers)}</strong>
                  followers
                </span>
              )}
              {acc.following !== undefined && (
                <span>
                  <strong>{fmt(acc.following)}</strong>
                  following
                </span>
              )}
            </div>
          </div>
          <p className="soc-name">
            {acc.name}
            {acc.verified && <Verified />}
          </p>
          {acc.bio && (
            <p className="soc-bio">
              <TermText text={acc.bio} />
            </p>
          )}
          <div className="soc-tabs" role="tablist">
            <button role="tab" aria-selected={tab === 'posts'} className={tab === 'posts' ? 'on' : ''} onClick={() => setTab('posts')}>
              <svg viewBox="0 0 20 20" aria-hidden="true"><path d="M3 3h6v6H3zM11 3h6v6h-6zM3 11h6v6H3zM11 11h6v6h-6z" fill="none" stroke="currentColor" strokeWidth="1.6" /></svg>
              Posts
            </button>
            <button role="tab" aria-selected={tab === 'tagged'} className={tab === 'tagged' ? 'on' : ''} onClick={() => setTab('tagged')}>
              <svg viewBox="0 0 20 20" aria-hidden="true"><circle cx="10" cy="7.4" r="3.2" fill="none" stroke="currentColor" strokeWidth="1.6" /><path d="M3.6 17c.8-3.3 3.3-5 6.4-5s5.6 1.7 6.4 5" fill="none" stroke="currentColor" strokeWidth="1.6" /></svg>
              Tagged
            </button>
          </div>
          {!list.length && <p className="empty">{tab === 'posts' ? 'No posts yet.' : `No posts ${handle} is tagged in.`}</p>}
          <div className="soc-grid">
            {list.map((p) => {
              const art = postPhotos(p)[0];
              const ev = postEvidence(ctx.def, p);
              const ex = ev && status(ev, save) === 'open';
              return (
                <button key={p.id} className="soc-cell" onClick={() => phone.open('social', { post: p.id })} aria-label={p.caption ?? 'Post'}>
                  {art ? <CoverArt src={ctx.art(art)} /> : <span className="soc-textcell">{p.caption}</span>}
                  {ex && <ExamineMark small />}
                  {postPhotos(p).length > 1 && <i className="soc-multi" aria-hidden="true" />}
                </button>
              );
            })}
          </div>
        </>
      )}
    </AppScreen>
  );
}

/* ------------------------------------------------------------------ stories */

function StoryViewer({ ctx, save, phone, session, id, onClose }: AppProps & { id: string; onClose: () => void }) {
  const all = storiesNow({ id: 'social', phone, ctx, session, save });
  const start = all.find((s) => s.id === id);
  const set = start ? all.filter((s) => s.account === start.account) : [];
  const [i, setI] = useState(() => Math.max(0, set.findIndex((s) => s.id === id)));
  const cur = set[i];
  // Opening a story is the player's own look: mark it seen (the ring greys out).
  useEffect(() => {
    if (!cur) return;
    const sh = shellOf(session.save);
    if ((sh.stories ?? []).includes(cur.id)) return;
    session.setShell('social', { ...sh, stories: [...(sh.stories ?? []), cur.id] });
  }, [cur, session]);
  if (!cur) {
    return (
      <div className="soc-storyview gone" role="dialog" aria-label="Story">
        <p>This story has expired.</p>
        <button className="soc-close big" onClick={onClose}>
          Close
        </button>
      </div>
    );
  }
  const acc = account(ctx.def, cur.account);
  const go = (d: number) => {
    const n = i + d;
    if (n < 0) return;
    if (n >= set.length) return onClose();
    setI(n);
  };
  return (
    <div className="soc-storyview" role="dialog" aria-label={`${acc?.name ?? cur.account}'s story`}>
      <div className="soc-bars" aria-hidden="true">
        {set.map((s, n) => (
          <i key={s.id} className={n < i ? 'done' : n === i ? 'on' : ''} />
        ))}
      </div>
      <div className="soc-storyhead">
        <AccountAvatar ctx={ctx} handle={cur.account} size={32} />
        <strong>{cur.account}</strong>
        {cur.time && <span className="soc-time">{cur.time}</span>}
        <button className="soc-close" onClick={onClose} aria-label="Close story">
          <svg viewBox="0 0 20 20" aria-hidden="true"><path d="M4 4l12 12M16 4L4 16" stroke="currentColor" strokeWidth="2" strokeLinecap="round" /></svg>
        </button>
      </div>
      <div className="soc-storypic">{cur.photo ? <Art src={ctx.art(cur.photo)} /> : null}</div>
      {(cur.text || cur.location) && (
        <div className="soc-storytext">
          {cur.location && <span className="soc-sticker">{cur.location}</span>}
          {cur.text && (
            <p>
              <TermText text={cur.text} />
            </p>
          )}
        </div>
      )}
      <button className="soc-tapzone left" onClick={() => go(-1)} aria-label="Previous" />
      <button className="soc-tapzone right" onClick={() => go(1)} aria-label={i + 1 < set.length ? 'Next' : 'Close story'} />
      <span className="soc-taphint" aria-hidden="true">{i + 1 < set.length ? 'Tap for next' : 'Tap to close'}</span>
    </div>
  );
}

/* ------------------------------------------------------------------ pieces */

export function AccountAvatar({ ctx, handle, size, ring }: { ctx: BlockContext; handle: string; size: number; ring?: 'new' | 'seen' }) {
  const acc = account(ctx.def, handle);
  const ch = acc?.character ? ctx.def.characters?.[acc.character] : undefined;
  const src = ctx.art(acc?.art ?? ch?.art);
  const initials = (acc?.name ?? handle)
    .split(/[\s._]+/)
    .filter(Boolean)
    .map((w) => w[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();
  return (
    <span className={`soc-av ${ring ? `ring ${ring}` : ''}`} style={{ width: size, height: size }} aria-hidden="true">
      <span className="soc-avin" style={{ background: src ? undefined : (ch?.color ?? '#3a3644') }}>
        {src ? <CoverArt src={src} /> : <span style={{ fontSize: Math.round(size * 0.36) }}>{initials}</span>}
      </span>
    </span>
  );
}

function Verified() {
  return (
    <svg viewBox="0 0 16 16" className="soc-verified" aria-label="Verified" role="img">
      <path d="M8 1l1.8 1.4 2.3-.2.6 2.2 1.9 1.3-.9 2.1.9 2.1-1.9 1.3-.6 2.2-2.3-.2L8 15l-1.8-1.4-2.3.2-.6-2.2L1.4 10.3l.9-2.1-.9-2.1 1.9-1.3.6-2.2 2.3.2z" fill="#4f8ef7" />
      <path d="M5.2 8.2l1.9 1.9 3.8-4" fill="none" stroke="#fff" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
