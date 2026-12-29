/**
 * Core feed blocks: narration and text messages, photos, documents, evidence cards, chapter titles.
 * Each is a plain component over StoryBlockProps; src/blocks/index.ts registers them by tag.
 */
import { useState, type ReactNode } from 'react';
import type { BlockContext, StoryBlockProps } from '../types';
import { cardQuestion } from '../../engine/chapters';
import { Art } from '../ui/Art';
import { TermText } from '../ui/Terms';
import { status } from '../../engine/runtime';
import { examineOnPhoto } from '../../engine/visual';
import { ExamineMark, LeadChips } from '../ui/Examine';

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

/**
 * Message forensics, read from modifiers on any message line:
 * `#deleted` (a "This message was deleted" marker; `#deleted:<gate>` adds Recover once the gate holds:
 * "clue:<id>", "flag:<id>", "evidence:<id>", "term:<id>" or a bare flag), `#edited:<earlier text>`
 * (several versions separated by " | ", oldest first; tap "Edited" to see them) and `#read:HH:MM` (a read receipt).
 */
function Forensics({ entry, ctx, index, children }: { entry: StoryBlockProps['entry']; ctx: BlockContext; index?: number; children: ReactNode }) {
  const [history, setHistory] = useState(false);
  const t = entry.tags;
  const deleted = 'deleted' in t;
  const recovered = deleted && index !== undefined && !!ctx.isRecovered?.(index);
  const canRecover = deleted && !recovered && !!t.deleted && index !== undefined && !!ctx.gate?.(t.deleted) && !!ctx.recover;
  const versions = 'edited' in t ? t.edited.split(/\s+\|\s+/).filter(Boolean) : [];
  return (
    <>
      {deleted && !recovered ? (
        <p className="deletedmsg">
          <svg viewBox="0 0 16 16" aria-hidden="true"><circle cx="8" cy="8" r="6.2" fill="none" stroke="currentColor" strokeWidth="1.5" /><path d="M3.8 12.2l8.4-8.4" stroke="currentColor" strokeWidth="1.5" /></svg>
          {'me' in t ? 'You deleted this message' : 'This message was deleted'}
        </p>
      ) : (
        children
      )}
      {recovered && <span className="forensic recovered">Recovered</span>}
      {canRecover && (
        <button className="forensic recover" onClick={() => ctx.recover!(index!)}>
          <svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3 8a5 5 0 1 0 1.6-3.7M3 2.5v3h3" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" /></svg>
          Recover
        </button>
      )}
      {versions.length > 0 && !(deleted && !recovered) && (
        <button className={`forensic edited ${history ? 'open' : ''}`} onClick={() => setHistory(!history)} aria-expanded={history}>
          Edited
        </button>
      )}
      {history && (
        <ol className="edithistory" aria-label="Earlier versions">
          {versions.map((v, i) => (
            <li key={i}>
              <TermText text={v} />
            </li>
          ))}
        </ol>
      )}
    </>
  );
}

/** A chat bubble: left with avatar for a character, right for the detective. `index` enables recovering deleted messages. */
export function Bubble({ entry, ctx, children, className = '', index }: { entry: StoryBlockProps['entry']; ctx: BlockContext; children: ReactNode; className?: string; index?: number }) {
  const me = 'me' in entry.tags;
  const speaker = entry.tags.speaker;
  const del = 'deleted' in entry.tags && !(index !== undefined && ctx.isRecovered?.(index)) ? 'isdeleted' : '';
  const body = (
    <Forensics entry={entry} ctx={ctx} index={index}>
      {children}
    </Forensics>
  );
  const receipt = entry.tags.read ? <span className="readreceipt">Read {entry.tags.read}</span> : null;
  // A message that gives a lead (#lead:<id>) carries it as a chip: where to look, one tap away.
  const lead = entry.tags.lead ? <LeadChips ids={entry.tags.lead} ctx={ctx} /> : null;
  if (me)
    return (
      <div className={`msg me ${className} ${del}`}>
        <div className="bubble">
          {body}
          {lead}
        </div>
        {receipt}
      </div>
    );
  if (!speaker)
    return (
      <div className={`msg plain ${className}`}>
        {body}
        {lead}
      </div>
    );
  const ch = ctx.character(speaker);
  return (
    <div className={`msg them ${className} ${del}`}>
      <Avatar name={speaker} ctx={ctx} />
      <div className="bubble">
        <span className="who" style={ch.color ? { color: ch.color } : undefined}>
          {ch.name}
        </span>
        {body}
        {lead}
      </div>
      {receipt}
    </div>
  );
}

export function TextBlock({ entry, ctx, index }: StoryBlockProps) {
  if ('speaker' in entry.tags || 'me' in entry.tags)
    return (
      <Bubble entry={entry} ctx={ctx} index={index}>
        <p>
          <TermText text={entry.text} />
        </p>
      </Bubble>
    );
  return (
    <>
      <p className={`narration ${'note' in entry.tags ? 'note' : ''}`}>
        <TermText text={entry.text} />
      </p>
      {entry.tags.lead && <LeadChips ids={entry.tags.lead} ctx={ctx} />}
    </>
  );
}

export function PhotoBlock({ entry, value, ctx, index }: StoryBlockProps) {
  const src = ctx.art(value);
  // A photo that holds open evidence (presentation.photo) carries the examine marker and opens it.
  const ex = examineOnPhoto(ctx.def, ctx.save, value);
  const open = () => (ex ? ctx.openEvidence(ex.id) : ctx.view({ title: entry.text || 'Photo', art: value }));
  const pic = (
    <button className={`photo ${ex ? 'examine' : ''}`} onClick={open} aria-label={`Open photo${entry.text ? `: ${entry.text}` : ''}${ex ? ', something to examine' : ''}`}>
      <Art src={src} />
      {ex && <ExamineMark />}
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
    <Bubble entry={entry} ctx={ctx} className="hasphoto" index={index}>
      {pic}
      {entry.text && (
        <p>
          <TermText text={entry.text} />
        </p>
      )}
    </Bubble>
  );
}

export function DocBlock({ entry, value, ctx, index }: StoryBlockProps) {
  const ex = examineOnPhoto(ctx.def, ctx.save, value);
  const open = () => (ex ? ctx.openEvidence(ex.id) : ctx.view({ title: entry.text || 'Document', art: value }));
  const card = (
    <button className="doccard" onClick={open}>
      <span className="docthumb">
        <Art src={ctx.art(value)} />
      </span>
      <span className="docmeta">
        <span className="kicker">Document</span>
        <strong>{entry.text || 'Document'}</strong>
        <span className="muted">{ex ? 'Something to examine' : 'Tap to read'}</span>
      </span>
    </button>
  );
  return entry.tags.speaker ? (
    <Bubble entry={entry} ctx={ctx} className="hasdoc" index={index}>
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
        <span className="kicker">{st === 'solved' ? 'Evidence' : 'New evidence'}</span>
        <strong>{ev.title}</strong>
        <span className={`evcta ${st}`}>{st === 'solved' ? 'Look again' : st === 'locked' ? 'Not yet' : 'Examine →'}</span>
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

export function TitleBlock({ entry, live, ctx, index }: StoryBlockProps) {
  // The chapter's burning question (case.json "questions"), and its in-game day (#date on the card's line).
  const question = ctx?.save?.feed ? cardQuestion(ctx.def, ctx.save.feed, index) : undefined;
  return (
    <div className={`chapter ${live ? 'live' : ''}`}>
      {entry.tags.title && <span className="kicker">{entry.tags.title}</span>}
      <h2>{entry.text}</h2>
      {entry.tags.date && <p className="chapterdate">{entry.tags.date}</p>}
      {entry.tags.recap && <p className="recap">{entry.tags.recap}</p>}
      {question && (
        <p className="burning">
          <span className="kicker">The question</span>
          {question}
        </p>
      )}
    </div>
  );
}
