/**
 * Core feed blocks: narration and text messages, photos, documents, evidence cards, chapter titles.
 * Each is a plain component over StoryBlockProps; src/blocks/index.ts registers them by tag.
 */
import type { ReactNode } from 'react';
import type { BlockContext, StoryBlockProps } from '../types';
import { Art } from '../ui/Art';
import { status } from '../../engine/runtime';

export function Avatar({ name, ctx, size = 32 }: { name?: string; ctx: BlockContext; size?: number }) {
  const ch = ctx.character(name);
  const src = ctx.art(ch.art);
  const initials = ch.name
    .split(/\s+/)
    .map((w) => w[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();
  return (
    <span className="avatar" style={{ width: size, height: size, background: ch.color ?? undefined }} aria-hidden="true">
      {src ? <Art src={src} /> : initials}
    </span>
  );
}

/** A chat bubble: left with avatar for a character, right for the detective. */
export function Bubble({ entry, ctx, children, className = '' }: { entry: StoryBlockProps['entry']; ctx: BlockContext; children: ReactNode; className?: string }) {
  const me = 'me' in entry.tags;
  const speaker = entry.tags.speaker;
  if (me)
    return (
      <div className={`msg me ${className}`}>
        <div className="bubble">{children}</div>
      </div>
    );
  if (!speaker) return <div className={`msg plain ${className}`}>{children}</div>;
  const ch = ctx.character(speaker);
  return (
    <div className={`msg them ${className}`}>
      <Avatar name={speaker} ctx={ctx} />
      <div className="bubble">
        <span className="who" style={ch.color ? { color: ch.color } : undefined}>
          {ch.name}
        </span>
        {children}
      </div>
    </div>
  );
}

export function TextBlock({ entry, ctx }: StoryBlockProps) {
  if ('speaker' in entry.tags || 'me' in entry.tags)
    return (
      <Bubble entry={entry} ctx={ctx}>
        <p>{entry.text}</p>
      </Bubble>
    );
  return <p className={`narration ${'note' in entry.tags ? 'note' : ''}`}>{entry.text}</p>;
}

export function PhotoBlock({ entry, value, ctx }: StoryBlockProps) {
  const src = ctx.art(value);
  const open = () => ctx.view({ title: entry.text || 'Photo', art: value });
  const pic = (
    <button className="photo" onClick={open} aria-label={`Open photo${entry.text ? `: ${entry.text}` : ''}`}>
      <Art src={src} />
    </button>
  );
  if (!entry.tags.speaker && !('me' in entry.tags))
    return (
      <figure className="photocard">
        {pic}
        {entry.text && <figcaption>{entry.text}</figcaption>}
      </figure>
    );
  return (
    <Bubble entry={entry} ctx={ctx} className="hasphoto">
      {pic}
      {entry.text && <p>{entry.text}</p>}
    </Bubble>
  );
}

export function DocBlock({ entry, value, ctx }: StoryBlockProps) {
  const open = () => ctx.view({ title: entry.text || 'Document', art: value });
  const card = (
    <button className="doccard" onClick={open}>
      <span className="docthumb">
        <Art src={ctx.art(value)} />
      </span>
      <span className="docmeta">
        <span className="kicker">Document</span>
        <strong>{entry.text || 'Document'}</strong>
        <span className="muted">Tap to read</span>
      </span>
    </button>
  );
  return entry.tags.speaker ? (
    <Bubble entry={entry} ctx={ctx} className="hasdoc">
      {card}
    </Bubble>
  ) : (
    card
  );
}

export function EvidenceBlock({ entry, value, ctx }: StoryBlockProps) {
  const ev = ctx.def.evidence.find((e) => e.id === value);
  if (!ev) return null;
  const st = status(ev, ctx.save);
  const card = (
    <button className={`evcard ${st}`} onClick={() => ctx.openEvidence(ev.id)} disabled={st === 'locked'}>
      <span className="evthumb">{ev.thumb ? <Art src={ctx.art(ev.thumb)} /> : <span className="evglyph">?</span>}</span>
      <span className="evmeta">
        <span className="kicker">{st === 'solved' ? 'Evidence · examined' : 'New evidence'}</span>
        <strong>{ev.title}</strong>
        <span className={`evcta ${st}`}>{st === 'solved' ? 'Clue found ✓' : st === 'locked' ? 'Not yet' : 'Examine →'}</span>
      </span>
    </button>
  );
  return (
    <div className="evblock">
      {entry.text &&
        (entry.tags.speaker || 'me' in entry.tags ? (
          <Bubble entry={entry} ctx={ctx}>
            <p>{entry.text}</p>
          </Bubble>
        ) : (
          <p className="narration">{entry.text}</p>
        ))}
      {card}
    </div>
  );
}

export function TitleBlock({ entry, live }: StoryBlockProps) {
  return (
    <div className={`chapter ${live ? 'live' : ''}`}>
      {entry.tags.title && <span className="kicker">{entry.tags.title}</span>}
      <h2>{entry.text}</h2>
      {entry.tags.recap && <p className="recap">{entry.tags.recap}</p>}
    </div>
  );
}
