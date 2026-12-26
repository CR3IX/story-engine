import { useEffect, useRef, useState } from 'react';
import type { CaseSession } from '../engine/session';
import type { FeedItem } from '../engine/types';
import { progress, rating, status } from '../engine/runtime';
import { useSave } from './useSession';
import { PuzzleSheet } from './PuzzleSheet';
import { isMuted, setMuted } from './sound';

type Tab = 'story' | 'puzzles' | 'evidence';

interface Props {
  session: CaseSession;
  onExit: () => void;
  onReset: () => void;
}

export function CaseScreen({ session, onExit, onReset }: Props) {
  const save = useSave(session);
  const def = session.def;
  const [tab, setTab] = useState<Tab>('story');
  const [openId, setOpenId] = useState<string | null>(null);
  const [menu, setMenu] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);
  const [muted, setMute] = useState(isMuted());
  const feedEnd = useRef<HTMLDivElement>(null);
  const prog = progress(def, save);
  const piece = (id: string) => def.pieces.find((p) => p.id === id)!;
  const puzzleTitle = (id: string) => def.puzzles.find((p) => p.id === id)?.title ?? id;
  const newPuzzles = def.puzzles.filter((p) => status(p, save) === 'open' && !save.seen[p.id]).length;

  useEffect(() => {
    feedEnd.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
  }, [save.feed.length, tab]);

  const renderItem = (f: FeedItem, i: number) => {
    switch (f.k) {
      case 'line':
        if (f.style === 'title')
          return (
            <div key={i} className="ftitlebox">
              <h2 className="ftitle">{f.text}</h2>
              {f.recap && <p className="recap">{f.recap}</p>}
            </div>
          );
        return (
          <div key={i} className={`line ${f.style}`}>
            {f.speaker && <span className="who">{f.speaker}</span>}
            {f.text && <p>{f.text}</p>}
            {f.img && def.art?.[f.img] && <span className="art fig" dangerouslySetInnerHTML={{ __html: def.art[f.img] }} />}
          </div>
        );
      case 'piece':
        return (
          <div key={i} className="event piece">
            New piece for the board: <strong>{piece(f.piece).value}</strong>
          </div>
        );
      case 'solved':
        return (
          <div key={i} className="event solved">
            Solved: {puzzleTitle(f.puzzle)}
          </div>
        );
      case 'unlock':
        if (save.solved[f.puzzle]) return null;
        return (
          <button key={i} className="event unlock" onClick={() => setOpenId(f.puzzle)}>
            New puzzle: {puzzleTitle(f.puzzle)}. Open it
          </button>
        );
    }
  };

  const stars = rating(def, save);
  const story = (
    <section className="panel story" aria-label="Story">
      <div className="feed">
        {save.feed.map(renderItem)}
        {save.choices.length > 0 && (
          <div className="choices">
            {save.choices.map((c) => (
              <button key={c.index} onClick={() => session.choose(c.index)}>
                {c.text}
              </button>
            ))}
          </div>
        )}
        {prog.finished && (
          <div className="closed">
            <p className="stamp">Case closed</p>
            <p className="stars" aria-label={`${stars} of 3 stars`}>
              {'★'.repeat(stars)}
              <span className="dim">{'★'.repeat(3 - stars)}</span>
            </p>
            <p>
              {prog.solved} puzzles · {prog.hints} {prog.hints === 1 ? 'hint' : 'hints'} · {prog.mistakes} wrong {prog.mistakes === 1 ? 'guess' : 'guesses'}
            </p>
            <button className="primary" onClick={onExit}>
              Back to the case library
            </button>
          </div>
        )}
        <div ref={feedEnd} />
      </div>
    </section>
  );

  const puzzles = (
    <section className="panel" aria-label="Puzzles">
      <h3 className="ph">Puzzles</h3>
      <ul className="plist">
        {def.puzzles.map((p) => {
          const st = status(p, save);
          const isMeta = p.id === def.metaPuzzle;
          const inputs = p.inputs ?? [];
          const have = inputs.filter((x) => save.pieces.includes(x)).length;
          return (
            <li key={p.id}>
              <button className={`pcard ${st} ${isMeta ? 'meta' : ''}`} disabled={st === 'locked'} onClick={() => setOpenId(p.id)}>
                <span className="pstate">{st === 'solved' ? 'Solved' : st === 'open' ? (save.seen[p.id] ? 'Open' : 'New') : 'Locked'}</span>
                <span className="pname">{st === 'locked' && !isMeta ? 'Not found yet' : p.title}</span>
                {isMeta && (
                  <span className="pmeta">
                    Final puzzle · {have} of {inputs.length} pieces
                  </span>
                )}
              </button>
            </li>
          );
        })}
      </ul>
    </section>
  );

  const evidence = (
    <section className="panel" aria-label="Evidence board">
      <h3 className="ph">Evidence board</h3>
      <div className="board">
        {def.pieces.map((p) =>
          save.pieces.includes(p.id) ? (
            <div key={p.id} className="evi">
              <span className="evlabel">{p.label}</span>
              <strong>{p.value}</strong>
              {p.detail && <span className="evdetail">{p.detail}</span>}
            </div>
          ) : (
            <div key={p.id} className="evi missing">
              <span className="evlabel">Missing piece</span>
              <strong>?</strong>
            </div>
          ),
        )}
      </div>
    </section>
  );

  return (
    <div className="casescreen">
      <header className="topbar">
        <button className="ghost" onClick={onExit} aria-label="Back to the case library">
          ‹ Cases
        </button>
        <div className="tb-title">
          <strong>{def.meta.title}</strong>
          <span className="progressbar" aria-label={`${prog.solved} of ${prog.total} puzzles solved`}>
            <span style={{ width: `${(prog.solved / prog.total) * 100}%` }} />
          </span>
        </div>
        <button className="ghost" onClick={() => setMenu((m) => !m)} aria-expanded={menu} aria-label="Case menu">
          ···
        </button>
        {menu && (
          <div className="menu">
            <button
              onClick={() => {
                setMuted(!muted);
                setMute(!muted);
              }}
            >
              {muted ? 'Turn sound on' : 'Turn sound off'}
            </button>
            {confirmReset ? (
              <button className="danger" onClick={onReset}>
                Yes, erase my progress
              </button>
            ) : (
              <button onClick={() => setConfirmReset(true)}>Start this case over</button>
            )}
          </div>
        )}
      </header>

      <div className={`columns show-${tab}`}>
        {story}
        {puzzles}
        {evidence}
      </div>

      <nav className="tabs" aria-label="Case sections">
        {(['story', 'puzzles', 'evidence'] as Tab[]).map((t) => (
          <button key={t} className={tab === t ? 'on' : ''} onClick={() => setTab(t)} aria-current={tab === t}>
            {t === 'story' ? 'Story' : t === 'puzzles' ? 'Puzzles' : 'Evidence'}
            {t === 'puzzles' && newPuzzles > 0 && <span className="dotbadge">{newPuzzles}</span>}
            {t === 'evidence' && <span className="count">{save.pieces.length}/{def.pieces.length}</span>}
          </button>
        ))}
      </nav>

      {openId && (
        <PuzzleSheet
          session={session}
          id={openId}
          onClose={(solvedNow) => {
            setOpenId(null);
            if (solvedNow) setTab('story');
          }}
        />
      )}
    </div>
  );
}
