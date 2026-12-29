/**
 * `search`: a searchable archive (call transcripts, voice notes, emails, a cloud drive), Her Story style.
 * The player types words they noticed (or taps collected terms); at most `cap` results show, oldest first,
 * with the word highlighted, and a line says how many more matched. Opening a record plays and shows it,
 * puts it in the evidence locker and gives its terms; opening the key record solves the evidence.
 */
import { useMemo, useState, type FC, type FormEvent } from 'react';
import type { EvidenceViewProps } from '../../types';
import type { ArchiveRecord } from '../../../engine/types';
import { searchableRecords } from '../../../engine/runtime';
import { searchArchive, snippet, type SearchConfig } from './logic';
import { TermChips, TermText } from '../../ui/Terms';
import { Art } from '../../ui/Art';
import { usePlayer } from '../../story/voice';
import { Avatar } from '../../story/messages';
import { sfx } from '../../../audio/audio';

/** A search draft that shows record `id` (the rest of the draft, its query and history, is kept). */
export function withOpenRecord(draft: unknown, id: string): { q?: string; open?: string; history?: string[] } {
  return { ...((draft ?? {}) as { q?: string; open?: string; history?: string[] }), open: id };
}

export const SearchView: FC<EvidenceViewProps<SearchConfig>> = ({ evidence, solved, draft, setDraft, ctx, submit, check, onBack }) => {
  const c = evidence.config;
  const def = ctx.def;
  const archive = def.archives?.[c.archive];
  const d = (draft ?? {}) as { q?: string; open?: string; history?: string[] };
  const [text, setText] = useState(d.q ?? '');
  const q = d.q ?? '';
  const names = useMemo(() => Object.fromEntries(Object.entries(def.characters ?? {}).map(([k, v]) => [k, v.name])), [def]);
  const res = useMemo(() => searchArchive(searchableRecords(def, c.archive, ctx.save), q, { cap: c.cap, minLength: c.minLength, names }), [def, c, ctx.save, q, names]);
  const open = d.open ? archive?.records.find((r) => r.id === d.open) : undefined;
  const opened = new Set(ctx.save.opened ?? []);

  const run = (v: string) => {
    const query = v.trim();
    setText(query);
    const history = query ? [query, ...(d.history ?? []).filter((h) => h !== query)].slice(0, 6) : d.history;
    setDraft({ ...d, q: query, open: undefined, history });
  };
  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    run(text);
  };
  const openRecord = (r: ArchiveRecord) => {
    sfx.tap?.();
    ctx.openRecord?.(r.id);
    setDraft({ ...d, open: r.id });
    // The key record solves the evidence (checked against its hash; nothing is recorded for other records).
    if (!solved && check?.(r.id)) setTimeout(() => submit(r.id), 650);
  };

  if (open) return <RecordView record={open} ctx={ctx} onClose={() => setDraft({ ...d, open: undefined })} />;

  return (
    <div className="archive">
      <div className="archive-head">
        <button className="navback" onClick={onBack} aria-label="Back">
          <svg viewBox="0 0 12 20" aria-hidden="true"><path d="M10 2L2 10l8 8" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" /></svg>
        </button>
        <span className="archive-count">{archive?.records.length ?? 0} records</span>
      </div>
      <h1 className="largetitle">{c.title ?? archive?.title ?? evidence.title}</h1>
      <p className="v3prompt">{evidence.prompt}</p>
      <form className="archive-search" onSubmit={onSubmit} role="search">
        <svg viewBox="0 0 16 16" aria-hidden="true"><circle cx="7" cy="7" r="5" fill="none" stroke="currentColor" strokeWidth="1.8" /><path d="M11 11l3.5 3.5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" /></svg>
        <input value={text} onChange={(e) => setText(e.target.value)} placeholder={c.placeholder ?? 'Search words'} aria-label="Search the archive" enterKeyHint="search" autoComplete="off" autoCapitalize="off" spellCheck={false} />
        {text && (
          <button type="button" className="clearq" aria-label="Clear" onClick={() => { setText(''); run(''); }}>
            ×
          </button>
        )}
      </form>
      <TermChips def={def} save={ctx.save} onPick={(t) => run(t.text)} label="Search a word you collected" />
      {!q && (d.history?.length ?? 0) > 0 && (
        <div className="recentq">
          <span className="muted small">Recent</span>
          {d.history!.map((h) => (
            <button key={h} className="pillbtn" onClick={() => run(h)}>
              {h}
            </button>
          ))}
        </div>
      )}
      {q && (
        <>
          <p className="resultcount">{res.total ? `${res.total} ${res.total === 1 ? 'result' : 'results'} for “${q}”` : `No records match “${q}”.`}</p>
          <ol className="records">
            {res.shown.map((r) => (
              <li key={r.id}>
                <button className={`recordrow ${opened.has(r.id) ? 'seen' : ''}`} onClick={() => openRecord(r)}>
                  <span className="rec-icon">{r.voice ? <WaveGlyph /> : r.art ? <Art src={ctx.art(r.art)} /> : <DocGlyph />}</span>
                  <span className="rec-meta">
                    <span className="rec-top">
                      <strong>{r.title ?? (r.speaker ? (names[r.speaker] ?? r.speaker) : 'Record')}</strong>
                      <span className="muted">{r.date}</span>
                    </span>
                    <span className="rec-snip">
                      {snippet(r.text, res.query).map((p, i) => (p.hit ? <mark key={i}>{p.s}</mark> : <span key={i}>{p.s}</span>))}
                    </span>
                  </span>
                </button>
              </li>
            ))}
          </ol>
          {res.more > 0 && <p className="moreresults">+{res.more} more {res.more === 1 ? 'record' : 'records'}. Add a word to narrow it down.</p>}
        </>
      )}
    </div>
  );
};

function RecordView({ record, ctx, onClose }: { record: ArchiveRecord; ctx: EvidenceViewProps['ctx']; onClose(): void }) {
  const url = record.voice ? ctx.voiceUrl(record.voice) : undefined;
  const p = usePlayer(url, record.text);
  const who = record.speaker ? ctx.character(record.speaker) : undefined;
  return (
    <div className="archive record">
      <div className="archive-head">
        <button className="navback" onClick={() => { p.stop(); onClose(); }} aria-label="Back to results">
          <svg viewBox="0 0 12 20" aria-hidden="true"><path d="M10 2L2 10l8 8" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" /></svg>
          <span>Results</span>
        </button>
      </div>
      <header className="recordhead">
        {record.speaker && <Avatar name={record.speaker} ctx={ctx} size={48} />}
        <div>
          <strong>{record.title ?? who?.name ?? 'Record'}</strong>
          <span className="muted">
            {who && record.title ? `${who.name} · ` : ''}
            {record.date && <TermText text={record.date} />}
          </span>
        </div>
      </header>
      {record.voice !== undefined && (
        <div className={`recplayer ${p.state}`}>
          <button className="vplay" onClick={() => (p.state === 'playing' ? p.stop() : void p.play())} aria-label={p.state === 'playing' ? 'Pause' : 'Play recording'}>
            {p.state === 'playing' ? <svg viewBox="0 0 24 24"><rect x="6" y="5" width="4" height="14" rx="1" /><rect x="14" y="5" width="4" height="14" rx="1" /></svg> : <svg viewBox="0 0 24 24"><path d="M8 5v14l11-7z" /></svg>}
          </button>
          <span className="recbar"><i style={{ width: `${p.pos * 100}%` }} /></span>
        </div>
      )}
      {record.art && (
        <button className="photo recart" onClick={() => ctx.view({ title: record.title ?? 'Record', art: record.art })}>
          <Art src={ctx.art(record.art)} />
        </button>
      )}
      <p className="rectext">
        <TermText text={record.text} />
      </p>
      <p className="muted small">Saved to your evidence.</p>
    </div>
  );
}

const WaveGlyph = () => (
  <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 10v4M8 7v10M12 4v16M16 8v8M20 11v2" stroke="currentColor" strokeWidth="2" strokeLinecap="round" /></svg>
);
const DocGlyph = () => (
  <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 3h8l4 4v14H6z" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" /><path d="M9 11h6M9 14h6M9 17h4" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" /></svg>
);
