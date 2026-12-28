/**
 * Term collection: any text on the phone (messages, transcripts, pages, notes, records) shows the case's terms
 * (case.json "terms") as words the player can collect into the word list in Notes. Kinds that need input offer
 * the collected terms as chips. "marked" terms are underlined and a tap collects them; "hidden" terms carry no
 * mark and a long-press collects them (a long-press elsewhere says there is nothing to note).
 * The shell provides the context; without it TermText renders plain text, so blocks work anywhere.
 */
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type PointerEvent as RPointerEvent, type ReactNode } from 'react';
import type { CaseDef, CaseSave, TermDef } from '../../engine/types';
import { visibleTerms } from '../../engine/runtime';

export type Segment = string | { term: string; text: string };

const isWordChar = (c: string | undefined) => !!c && /[\p{L}\p{N}]/u.test(c);

/** Splits text into plain strings and term occurrences (case-insensitive, whole words, longest first). */
export function matchTerms(text: string, terms: TermDef[] | undefined): Segment[] {
  if (!text || !terms?.length) return [text];
  const forms = terms
    .flatMap((t) => [t.text, ...(t.aliases ?? [])].filter(Boolean).map((f) => ({ id: t.id, f: f.toLowerCase() })))
    .sort((a, b) => b.f.length - a.f.length);
  const low = text.toLowerCase();
  const out: Segment[] = [];
  let plain = '';
  for (let i = 0; i < text.length; ) {
    let hit: { id: string; f: string } | undefined;
    if (!isWordChar(text[i - 1]) || !isWordChar(text[i]))
      hit = forms.find(({ f }) => low.startsWith(f, i) && !(isWordChar(f[f.length - 1]) && isWordChar(text[i + f.length])) && !(isWordChar(f[0]) && isWordChar(text[i - 1])));
    if (hit) {
      if (plain) out.push(plain);
      plain = '';
      out.push({ term: hit.id, text: text.slice(i, i + hit.f.length) });
      i += hit.f.length;
    } else plain += text[i++];
  }
  if (plain) out.push(plain);
  return out;
}

export interface TermsApi {
  terms: TermDef[];
  style: 'marked' | 'hidden';
  has(id: string): boolean;
  collect(id: string): void;
  /** A short message near the top of the screen. */
  toast(text: string): void;
}

const Ctx = createContext<TermsApi | null>(null);
export const useTerms = () => useContext(Ctx);

/** The shell wraps the phone in this: it knows the case's terms and the player's word list. */
export function TermsProvider({ def, save, onCollect, children }: { def: CaseDef; save: CaseSave; onCollect(id: string): boolean; children?: ReactNode }) {
  const [msg, setMsg] = useState<{ text: string; n: number } | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const toast = useCallback((text: string) => {
    clearTimeout(timer.current);
    setMsg((m) => ({ text, n: (m?.n ?? 0) + 1 }));
    timer.current = setTimeout(() => setMsg(null), 1900);
  }, []);
  useEffect(() => () => clearTimeout(timer.current), []);
  const got = save.terms;
  const api = useMemo<TermsApi>(
    () => ({
      terms: def.terms ?? [],
      style: def.termStyle ?? 'marked',
      has: (id) => got?.[id] !== undefined,
      collect: (id) => {
        const t = def.terms?.find((x) => x.id === id);
        if (!t) return;
        if (onCollect(id)) toast(`Added to Notes · ${t.text}`);
        else toast(`Already in Notes · ${t.text}`);
      },
      toast,
    }),
    [def, got, onCollect, toast],
  );
  return (
    <Ctx.Provider value={api}>
      {children}
      {msg && (
        <div className="termtoast" key={msg.n} role="status">
          <svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3 8.5l3 3 7-7" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg>
          {msg.text}
        </div>
      )}
    </Ctx.Provider>
  );
}

/** Text with collectable terms. Use it for any text the player reads on the phone. */
export function TermText({ text, className }: { text: string; className?: string }) {
  const api = useTerms();
  const segs = useMemo(() => (api ? matchTerms(text, api.terms) : [text]), [api, text]);
  const press = useRef<{ t: ReturnType<typeof setTimeout>; fired: boolean } | null>(null);
  if (!api || (segs.length === 1 && typeof segs[0] === 'string')) return className ? <span className={className}>{text}</span> : <>{text}</>;
  const hidden = api.style === 'hidden';
  const parts = segs.map((s, i) =>
    typeof s === 'string' ? (
      s
    ) : (
      <span
        key={i}
        className={`term ${hidden ? 'quiet' : ''} ${api.has(s.term) ? 'got' : ''}`}
        data-term={s.term}
        role={hidden ? undefined : 'button'}
        tabIndex={hidden ? undefined : 0}
        onClick={
          hidden
            ? undefined
            : (e) => {
                e.stopPropagation();
                api.collect(s.term);
              }
        }
        onKeyDown={hidden ? undefined : (e) => (e.key === 'Enter' || e.key === ' ') && api.collect(s.term)}
      >
        {s.text}
      </span>
    ),
  );
  if (!hidden) return <span className={`termtext ${className ?? ''}`}>{parts}</span>;
  // Hidden terms: a long-press collects the term under the finger; anywhere else there is nothing to note.
  const start = (e: RPointerEvent) => {
    const el = (e.target as HTMLElement).closest('[data-term]') as HTMLElement | null;
    press.current = {
      fired: false,
      t: setTimeout(() => {
        if (!press.current) return;
        press.current.fired = true;
        if (el?.dataset.term) api.collect(el.dataset.term);
        else api.toast('Nothing worth noting there.');
      }, 480),
    };
  };
  const end = () => {
    if (press.current) clearTimeout(press.current.t);
    press.current = null;
  };
  return (
    <span className={`termtext hiddenterms ${className ?? ''}`} onPointerDown={start} onPointerUp={end} onPointerLeave={end} onPointerCancel={end} onContextMenu={(e) => e.preventDefault()}>
      {parts}
    </span>
  );
}

/**
 * The player's collected terms as chips (for kinds that need input). `kinds` keeps only those categories;
 * `used` greys out values already placed.
 */
export function TermChips({ def, save, kinds, onPick, used, label = 'Your words' }: { def: CaseDef; save: CaseSave; kinds?: string[]; onPick(t: TermDef): void; used?: string[]; label?: string }) {
  const list = visibleTerms(def, save).filter((t) => !kinds?.length || kinds.includes(t.kind ?? ''));
  return (
    <div className="termchips" aria-label={label}>
      {!list.length && <span className="muted small">No words yet. Tap underlined words in messages, pages and notes to collect them.</span>}
      {list.map((t) => (
        <button key={t.id} className={`termchip ${used?.includes(t.text) ? 'used' : ''}`} onClick={() => onPick(t)}>
          {t.text}
        </button>
      ))}
    </div>
  );
}
