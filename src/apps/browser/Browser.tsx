/**
 * Browser: an in-game web. Every page is case data (case.json "phone": { "browser": { "pages": [...] } }):
 * a title, an address and simple blocks (heading, text, image, link, search results). The search box looks
 * through the case's indexed pages. There is no real internet. A message with #link:<url> opens a page here.
 */
import { useEffect, useMemo, useRef, useState, type FormEvent } from 'react';
import type { AppProps } from '../../phone/types';
import type { StoryBlockProps } from '../../blocks/types';
import type { WebBlock, WebPage } from '../../engine/types';
import { normUrl } from '../../phone/config';
import { Art } from '../../blocks/ui/Art';
import { Bubble } from '../../blocks/story/messages';
import { TermText } from '../../blocks/ui/Terms';
import { ExamineCard } from '../../blocks/ui/Examine';
import { examinesAt } from '../../engine/visual';
import { status } from '../../engine/runtime';

const SEARCH = 'search:';

/** Pages matching every word of a query (title, site, address, keywords, text), best first. */
export function searchPages(pages: WebPage[], q: string): WebPage[] {
  const words = q.toLowerCase().split(/[^\p{L}\p{N}']+/u).filter((w) => w.length > 1);
  if (!words.length) return [];
  const scored = pages
    .filter((p) => p.indexed !== false)
    .map((p) => {
      const head = `${p.title} ${p.site ?? ''} ${p.url} ${(p.keywords ?? []).join(' ')}`.toLowerCase();
      const body = p.blocks.map((b) => ('text' in b ? b.text : b.type === 'image' ? (b.caption ?? '') : '')).join(' ').toLowerCase();
      let score = 0;
      for (const w of words) {
        if (head.includes(w)) score += 3;
        else if (body.includes(w)) score += 1;
        else return { p, score: -1 };
      }
      return { p, score };
    })
    .filter((x) => x.score > 0)
    .sort((a, b) => b.score - a.score);
  return scored.map((x) => x.p);
}

const snippet = (p: WebPage) => (p.blocks.find((b) => b.type === 'text') as { text: string } | undefined)?.text.slice(0, 140) ?? '';

export function BrowserApp({ phone, ctx, params }: AppProps) {
  const pages = phone.setup.browser.pages;
  const byUrl = useMemo(() => new Map(pages.map((p) => [normUrl(p.url), p])), [pages]);
  const start = typeof params.url === 'string' ? params.url : (phone.setup.browser.home ?? '');
  const [hist, setHist] = useState<string[]>([start]);
  const [at, setAt] = useState(0);
  const [editing, setEditing] = useState(false);
  const [loading, setLoading] = useState(false);
  const [text, setText] = useState('');
  const scroller = useRef<HTMLDivElement>(null);
  const cur = hist[at] ?? '';

  // A new link from a message while the browser is open.
  useEffect(() => {
    if (typeof params.url === 'string' && params.url !== cur) go(params.url);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [params.url]);

  function go(target: string) {
    setHist((h) => [...h.slice(0, at + 1), target]);
    setAt((a) => a + 1);
    setEditing(false);
    setLoading(true);
    setTimeout(() => setLoading(false), 420);
    scroller.current?.scrollTo({ top: 0 });
  }
  const submit = (e: FormEvent) => {
    e.preventDefault();
    const v = text.trim();
    if (!v) return;
    go(byUrl.has(normUrl(v)) ? v : `${SEARCH}${v}`);
  };

  const page = cur && !cur.startsWith(SEARCH) ? byUrl.get(normUrl(cur)) : undefined;
  const query = cur.startsWith(SEARCH) ? cur.slice(SEARCH.length) : '';
  const shownUrl = query ? `Search: ${query}` : cur ? normUrl(cur) : 'Search or enter address';
  const bookmarks = phone.setup.browser.bookmarks.map((u) => byUrl.get(normUrl(u))).filter(Boolean) as WebPage[];

  const render = (b: WebBlock, i: number) => {
    switch (b.type) {
      case 'heading':
        return b.level === 1 || !b.level ? <h2 key={i} className="wb-h1">{b.text}</h2> : <h3 key={i} className={`wb-h${b.level}`}>{b.text}</h3>;
      case 'text':
        return (
          <p key={i} className="wb-text">
            <TermText text={b.text} />
          </p>
        );
      case 'image':
        return (
          <figure key={i} className="wb-img">
            <button className="photo" onClick={() => ctx.view({ title: b.caption || page?.title || 'Image', art: b.art })}>
              <Art src={ctx.art(b.art)} />
            </button>
            {b.caption && <figcaption>{b.caption}</figcaption>}
          </figure>
        );
      case 'link':
        return (
          <button key={i} className="wb-link" onClick={() => go(b.url)}>
            {b.text} ›
          </button>
        );
      case 'results':
        return <Results key={i} items={b.items.map((it) => ({ ...it, site: byUrl.get(normUrl(it.url))?.site }))} onOpen={go} />;
    }
  };

  return (
    <div className="appscreen browser">
      <div className="webview" ref={scroller}>
        {loading && <span className="webprogress" aria-hidden="true" />}
        {!cur && (
          <div className="startpage">
            <h2>Favourites</h2>
            <div className="favgrid">
              {(bookmarks.length ? bookmarks : pages.filter((p) => p.indexed !== false).slice(0, 8)).map((p) => (
                <button key={p.url} className="fav" onClick={() => go(p.url)}>
                  <span className="favicon">{(p.site ?? p.title).slice(0, 1).toUpperCase()}</span>
                  <span>{p.site ?? p.title}</span>
                </button>
              ))}
            </div>
            {!pages.length && <p className="empty">No connection. Nothing to browse in this case.</p>}
          </div>
        )}
        {query && (
          <div className="webpage serp">
            <p className="serp-brand">Search</p>
            <form className="serp-box" onSubmit={(e) => { e.preventDefault(); const v = String(new FormData(e.currentTarget).get('q') ?? '').trim(); if (v) go(`${SEARCH}${v}`); }}>
              <input name="q" defaultValue={query} key={query} aria-label="Search" />
            </form>
            {(() => {
              const r = searchPages(pages, query);
              return r.length ? <Results items={r.map((p) => ({ url: p.url, title: p.title, snippet: snippet(p), site: p.site }))} onOpen={go} /> : <p className="muted">No results for “{query}”. Try other words.</p>;
            })()}
          </div>
        )}
        {cur && !query && page && page.lock && !ctx.save.solved[page.lock] && ctx.def.evidence.find((e) => e.id === page.lock)?.presentation && (
          <div className="weblocked visual" key={`vlock-${cur}`}>
            {page.site && <p className="wb-site">{page.site}</p>}
            <ExamineCard ev={ctx.def.evidence.find((e) => e.id === page.lock)!} ctx={ctx} locked />
          </div>
        )}
        {cur && !query && page && page.lock && !ctx.save.solved[page.lock] && !ctx.def.evidence.find((e) => e.id === page.lock)?.presentation && (
          <div className="weblocked" key={`lock-${cur}`}>
            <svg viewBox="0 0 24 24" aria-hidden="true"><rect x="5" y="10.5" width="14" height="10" rx="2.5" fill="currentColor" /><path d="M8 10.5V8a4 4 0 0 1 8 0v2.5" fill="none" stroke="currentColor" strokeWidth="2" /></svg>
            <h2>{page.site ?? page.title}</h2>
            <p className="muted">This page is protected.</p>
            <button className="primary" onClick={() => ctx.openEvidence(page.lock!)}>
              Unlock
            </button>
          </div>
        )}
        {cur && !query && page && !(page.lock && !ctx.save.solved[page.lock]) && (
          <article className="webpage" key={cur}>
            {page.site && <p className="wb-site">{page.site}</p>}
            {examinesAt(ctx.def, 'page', page.url, normUrl)
              .filter((e) => status(e, ctx.save) === 'open')
              .map((e) => (
                <ExamineCard key={e.id} ev={e} ctx={ctx} />
              ))}
            {page.blocks.map(render)}
          </article>
        )}
        {cur && !query && !page && (
          <div className="weberror">
            <h2>Can't open this page</h2>
            <p className="muted">The server at {normUrl(cur)} isn't responding.</p>
          </div>
        )}
      </div>
      <div className="webbar">
        <form className={`urlbar ${editing ? 'editing' : ''}`} onSubmit={submit}>
          {editing ? (
            <input autoFocus value={text} onFocus={(e) => e.currentTarget.select()} onChange={(e) => setText(e.target.value)} onBlur={() => setEditing(false)} placeholder="Search or enter address" aria-label="Address" enterKeyHint="go" />
          ) : (
            <button type="button" className="urlshow" onClick={() => { setText(query || (cur ? normUrl(cur) : '')); setEditing(true); }}>
              <svg viewBox="0 0 12 14" aria-hidden="true"><rect x="1.5" y="6" width="9" height="7" rx="1.5" fill="currentColor" /><path d="M3.5 6V4.5a2.5 2.5 0 0 1 5 0V6" fill="none" stroke="currentColor" strokeWidth="1.4" /></svg>
              {shownUrl}
            </button>
          )}
        </form>
        <div className="webtools">
          <button onClick={() => setAt((a) => Math.max(0, a - 1))} disabled={at === 0} aria-label="Back">
            <svg viewBox="0 0 12 20"><path d="M10 2L2 10l8 8" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" /></svg>
          </button>
          <button onClick={() => setAt((a) => Math.min(hist.length - 1, a + 1))} disabled={at >= hist.length - 1} aria-label="Forward">
            <svg viewBox="0 0 12 20"><path d="M2 2l8 8-8 8" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" /></svg>
          </button>
          <button onClick={() => go('')} aria-label="Start page">
            <svg viewBox="0 0 22 20"><path d="M3 9l8-6 8 6v9h-5v-5H8v5H3z" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinejoin="round" /></svg>
          </button>
          <button onClick={() => phone.back()} aria-label="Close browser">
            <svg viewBox="0 0 20 20"><rect x="2.5" y="4.5" width="11" height="11" rx="2" fill="none" stroke="currentColor" strokeWidth="1.8" /><path d="M6.5 2.5h9a2 2 0 0 1 2 2v9" fill="none" stroke="currentColor" strokeWidth="1.8" /></svg>
          </button>
        </div>
      </div>
    </div>
  );
}

function Results({ items, onOpen }: { items: { url: string; title: string; snippet?: string; site?: string }[]; onOpen: (u: string) => void }) {
  return (
    <ol className="results">
      {items.map((it) => (
        <li key={it.url}>
          <button onClick={() => onOpen(it.url)}>
            <span className="res-site">
              <span className="favicon small">{(it.site ?? normUrl(it.url)).slice(0, 1).toUpperCase()}</span>
              <span>
                {it.site && <strong>{it.site}</strong>}
                <span className="muted">{normUrl(it.url)}</span>
              </span>
            </span>
            <span className="res-title">{it.title}</span>
            {it.snippet && <span className="res-snippet">{it.snippet}</span>}
          </button>
        </li>
      ))}
    </ol>
  );
}

/** Story block #link:<url>: a link preview in a message; tap opens the page in the Browser. */
export function LinkBlock({ entry, value, ctx, index }: StoryBlockProps) {
  const page = ctx.def.phone?.browser?.pages?.find((p) => normUrl(p.url) === normUrl(value));
  const img = page?.blocks.find((b) => b.type === 'image') as { art: string } | undefined;
  const card = (
    <button className="linkcard" onClick={() => ctx.openApp?.('browser', { url: value })}>
      {img && (
        <span className="linkimg">
          <Art src={ctx.art(img.art)} />
        </span>
      )}
      <span className="linkmeta">
        <strong>{page?.title ?? normUrl(value)}</strong>
        <span className="muted">{normUrl(value)}</span>
      </span>
    </button>
  );
  return (
    <Bubble entry={entry} ctx={ctx} className="haslink" index={index}>
      {entry.text && (
        <p>
          <TermText text={entry.text} />
        </p>
      )}
      {card}
    </Bubble>
  );
}
