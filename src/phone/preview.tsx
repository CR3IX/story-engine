/** One-line previews of feed entries (thread list, banners, lock screen) and thread pictures. */
import type { CaseDef, Entry } from '../engine/types';
import type { BlockContext } from '../blocks/types';
import { Avatar } from '../blocks/story/messages';
import { threadInfo } from './routing';
import { Art } from '../blocks/ui/Art';

export function preview(def: CaseDef, e: Entry): string {
  if (e.k === 'choice') return `You: ${e.text}`;
  if (e.k === 'sys') return '';
  const t = e.tags;
  const ev = t.evidence ? def.evidence.find((x) => x.id === t.evidence) : undefined;
  const page = t.link ? def.phone?.browser?.pages?.find((p) => p.url === t.link) : undefined;
  let s = e.text;
  if ('deleted' in t) s = 'This message was deleted';
  else if (t.voice) s = 'Voice note';
  else if (t.photo && !e.text) s = 'Photo';
  else if (t.photo) s = `Photo: ${e.text}`;
  else if (t.doc) s = `Document: ${e.text || 'attachment'}`;
  else if (ev) s = `Evidence: ${ev.title}`;
  else if (t.link) s = page ? `Link: ${page.title}` : `Link: ${t.link}`;
  else if (!s && e.block) s = e.block[0].toUpperCase() + e.block.slice(1);
  return 'me' in t ? `You: ${s}` : s;
}

/** Name of who said a line, for previews in group threads. */
export const speakerName = (def: CaseDef, e: Entry) => (e.k === 'beat' && e.tags.speaker && !('me' in e.tags) ? (def.characters?.[e.tags.speaker]?.name ?? e.tags.speaker).split(/\s+/)[0] : undefined);

/** A thread's picture: the character's avatar, the thread's own art, or two members' avatars overlapped. */
export function ThreadAvatar({ def, id, ctx, size = 44 }: { def: CaseDef; id: string; ctx: BlockContext; size?: number }) {
  const t = threadInfo(def, id);
  if (t.art && (!t.speaker || t.art !== def.characters?.[t.speaker]?.art))
    return (
      <span className="avatar threadart" style={{ width: size, height: size }} aria-hidden="true">
        <Art src={ctx.art(t.art)} />
      </span>
    );
  if (t.members?.length) {
    const [a, b] = t.members;
    return (
      <span className="groupavatar" style={{ width: size, height: size }} aria-hidden="true">
        <Avatar name={a} ctx={ctx} size={Math.round(size * 0.68)} />
        {b && <Avatar name={b} ctx={ctx} size={Math.round(size * 0.68)} />}
      </span>
    );
  }
  return <Avatar name={t.speaker ?? id} ctx={ctx} size={size} />;
}
