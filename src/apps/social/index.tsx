/**
 * Registers the `social` app (docs/blocks-v6.md, block 1) and its story tags in a registry:
 *   #post:<id>   reveals a hidden post when the line arrives (a cue: it rides on any line)
 *   #story:<id>  reveals a hidden story
 *   #share:<id>  a shared post in a message (a card that opens the post in the app); it reveals the post too
 * Generic: nothing here names a case.
 */
import type { Registry } from '../../engine/registry';
import type { StoryBlockProps } from '../../blocks/types';
import { Bubble } from '../../blocks/story/messages';
import { TermText } from '../../blocks/ui/Terms';
import { CoverArt } from '../../phone/AppScreen';
import { ICON_INK } from '../icons';
import { account, postPhotos, posts } from '../../engine/social';
import { SocialApp, socialBadge, AccountAvatar } from './Social';

const { cream: C, brass: B, ember: E } = ICON_INK;

/** Social: a photo card with a heart, on the set's cream and ember. */
export const SocialIcon = () => (
  <svg viewBox="0 0 60 60" aria-hidden="true" className="glyph">
    <rect x="13" y="12" width="34" height="36" rx="9" fill="none" stroke={C} strokeWidth="3.4" />
    <circle cx="40" cy="19.5" r="2.4" fill={B} />
    <path d="M30 40.5s-8.6-5-8.6-10.6c0-2.9 2.2-4.9 4.7-4.9 1.7 0 3 .9 3.9 2.2.9-1.3 2.2-2.2 3.9-2.2 2.5 0 4.7 2 4.7 4.9 0 5.6-8.6 10.6-8.6 10.6z" fill={E} />
  </svg>
);

const SOCIAL_TILE = 'linear-gradient(160deg, #8a3f5e 0%, #3a1630 100%)';

/** A post someone shares in a message: who posted it, the photo and the caption; tap opens it in the app. */
export function SharedPostBlock({ entry, value, ctx, index }: StoryBlockProps) {
  const post = posts(ctx.def).find((p) => p.id === value);
  const acc = post ? account(ctx.def, post.account) : undefined;
  const art = post ? postPhotos(post)[0] : undefined;
  return (
    <Bubble entry={entry} ctx={ctx} className="haslink hasshare" index={index}>
      {entry.text && (
        <p>
          <TermText text={entry.text} />
        </p>
      )}
      <button className="soc-share" onClick={() => ctx.openApp?.('social', { post: value })} aria-label={`Open ${post?.account ?? 'the'} post`}>
        <span className="soc-sharehead">
          {post && <AccountAvatar ctx={ctx} handle={post.account} size={24} />}
          <strong>{post?.account ?? 'Post'}</strong>
        </span>
        {art && (
          <span className="soc-sharepic">
            <CoverArt src={ctx.art(art)} />
          </span>
        )}
        {post?.caption && (
          <span className="soc-sharecap">
            <strong>{acc ? post.account : ''}</strong> {post.caption}
          </span>
        )}
      </button>
    </Bubble>
  );
}

export function registerSocialApp(r: Registry) {
  r.registerApp('social', { name: 'Social', icon: SocialIcon, tint: SOCIAL_TILE, View: SocialApp, badge: socialBadge });
  // Reveals ride on any line (cues: nothing to show, no turn).
  r.registerStoryBlock('post', null, { kind: 'cue' });
  r.registerStoryBlock('story', null, { kind: 'cue' });
  // A shared post is something to tap, like a link: it is the player's action.
  r.registerStoryBlock('share', SharedPostBlock, { pace: () => 1100, indicator: 'is sharing a post', turn: 'action', nudge: 'Open the post' });
}
