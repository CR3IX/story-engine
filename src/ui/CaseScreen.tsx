import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import type { CaseSession } from '../engine/session';
import type { Entry } from '../engine/types';
import type { CueContext } from '../engine/registry';
import type { BlockContext } from '../blocks/types';
import { finalEvidence, progress, rating, status, visibleClues } from '../engine/runtime';
import { useSave } from './useSession';
import { EvidenceSheet } from './EvidenceSheet';
import { useDrip, usePageVisible, useWide } from './useDrip';
import { audio } from '../audio/audio';
import { Art } from '../blocks/ui/Art';
import { Viewer } from '../blocks/ui/Viewer';
import { Avatar } from '../blocks/story/messages';
import { SoundButton, SoundMenu } from './SoundControls';

type Tab = 'story' | 'evidence' | 'clues';

interface Props {
  session: CaseSession;
  onExit: () => void;
  onReset: () => void;
}

const BASE = import.meta.env?.BASE_URL ?? '/';

export function CaseScreen({ session, onExit, onReset }: Props) {
  const save = useSave(session);
  const def = session.def;
  const reg = def.registry;
  const [tab, setTab] = useState<Tab>('story');
  const [openId, setOpenId] = useState<string | null>(null);
  const [takeover, setTakeover] = useState<{ index: number; replay: boolean } | null>(null);
  const [viewer, setViewer] = useState<{ title: string; art?: string; text?: string } | null>(null);
  const [menu, setMenu] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);
  const pageVisible = usePageVisible();
  const wide = useWide();
  const liveFrom = useRef(save.delivered);
  const feedRef = useRef<HTMLDivElement>(null);
  const prog = progress(def, save);

  const playMusic = useCallback(
    (id: string) => {
      if (!id || id === 'off') return audio.playMusic(null);
      const urls = [def.assets.music[id], `${BASE}audio/music/${id}.mp3`, `${BASE}audio/music/${id}.ogg`].filter(Boolean) as string[];
      audio.playMusic(urls);
    },
    [def],
  );
  const playSound = useCallback(
    (id: string) => {
      const s = reg.sound(id);
      if (typeof s === 'function') s();
      else if (typeof s === 'string') audio.playUrl(s);
    },
    [reg],
  );
  // A solve is announced once, by the clue card in the evidence sheet (with its own sound), so the
  // feed's copy of a clue the player just earned stays silent; clues the story gives still chime.
  const cueSound = useCallback(
    (id: string) => {
      if (id === 'clue') {
        const e = session.save.feed[session.save.delivered - 1];
        if (e?.k === 'sys' && e.event === 'clue' && session.save.clues[e.id] === -1) return;
      }
      playSound(id);
    },
    [session, playSound],
  );
  const cues: CueContext = useMemo(() => ({ playMusic, playSound: cueSound }), [playMusic, cueSound]);
  const openTakeoverLive = useCallback((index: number) => setTakeover({ index, replay: false }), []);

  const active = (wide || tab === 'story') && pageVisible && !openId && !takeover && !viewer;
  const drip = useDrip(session, active, cues, openTakeoverLive);

  // Resume: the last music cue already delivered keeps playing; an unanswered call rings again.
  useEffect(() => {
    let track = '';
    let pendingCall: number | null = null;
    session.save.feed.slice(0, session.save.delivered).forEach((e, i) => {
      if (e.k !== 'beat') return;
      if (e.tags.music) track = e.tags.music;
      if (reg.storyBlock(e.block)?.Takeover && !session.save.takeovers[i]) pendingCall = i;
    });
    if (track) playMusic(track);
    if (pendingCall !== null) setTakeover({ index: pendingCall, replay: false });
    return () => audio.playMusic(null);
  }, [session, reg, playMusic]);

  // Keep the newest line in view while the player is at the bottom.
  const stick = useRef(true);
  useEffect(() => {
    const el = feedRef.current;
    if (!el || !stick.current) return;
    el.scrollTo({ top: el.scrollHeight, behavior: save.delivered > liveFrom.current ? 'smooth' : 'auto' });
  }, [save.delivered, drip.incoming, tab, save.choices.length]);

  const ctx: BlockContext = useMemo(
    () => ({
      def,
      save,
      art: (k) => (k ? def.assets.art[k] : undefined),
      character: (name) => def.characters?.[name ?? ''] ?? { name: name ?? '' },
      me: def.me ?? 'You',
      voiceUrl: (clip) => (clip ? def.assets.voice[clip] : undefined),
      openEvidence: (id) => setOpenId(id),
      openTakeover: (index) => setTakeover({ index, replay: true }),
      view: (v) => setViewer(v),
      playSound,
    }),
    [def, save, playSound],
  );

  const clues = visibleClues(def, save);
  const visibleEv = def.evidence.filter((e) => status(e, save) !== 'hidden');
  const finalEv = finalEvidence(def);
  const newEv = visibleEv.filter((e) => status(e, save) === 'open' && !save.seen[e.id]).length;
  const chapter = [...save.feed.slice(0, save.delivered)].reverse().find((e) => e.k === 'beat' && e.block === 'title') as (Entry & { k: 'beat' }) | undefined;

  const chapterLabel = chapter ? (chapter.text !== def.meta.title ? chapter.text : chapter.tags.title || 'Case file') : 'Case file';
  const evTitle = (id: string) => def.evidence.find((e) => e.id === id)?.title ?? id;
  const clueTitle = (id: string) => def.clues.find((c) => c.id === id)?.title ?? id;

  const row = (e: Entry, i: number, prev: Entry | undefined): ReactNode => {
    const live = i >= liveFrom.current;
    if (e.k === 'choice')
      return (
        <div key={i} className={`msg me ${live ? 'live' : ''}`}>
          <div className="bubble">
            <p>{e.text}</p>
          </div>
        </div>
      );
    if (e.k === 'sys') {
      // Solving already showed its clue card; the feed doesn't repeat it ("Examined", "New clue").
      if (e.event === 'solved') return null;
      if (e.event === 'clue' && save.clues[e.id] === -1) return null;
      if (e.event === 'clue')
        return (
          <button key={i} className={`sys clue ${live ? 'live' : ''}`} onClick={() => setTab('clues')}>
            <span className="sysicon">✦</span> New clue on your sheet: <strong>{clueTitle(e.id)}</strong>
          </button>
        );
      const st = status(def.evidence.find((x) => x.id === e.id)!, save);
      return (
        <button key={i} className={`sys unlock ${live ? 'live' : ''}`} onClick={() => setOpenId(e.id)} disabled={st === 'solved'}>
          {e.id === finalEv.id ? <strong>Every clue is in: {evTitle(e.id).toLowerCase()} is ready</strong> : <>New evidence: <strong>{evTitle(e.id)}</strong></>} {st !== 'solved' && '→'}
        </button>
      );
    }
    const block = e.block ? reg.storyBlock(e.block) : undefined;
    if (!block?.View) return null;
    const View = block.View;
    const cont = prev?.k === 'beat' && prev.tags.speaker && prev.tags.speaker === e.tags.speaker && !prev.lines;
    return (
      <div key={i} className={`row ${live ? 'live' : ''} ${cont ? 'cont' : ''}`}>
        <View entry={e} value={e.tags[e.block] ?? ''} index={i} live={live} done={() => drip.release(i)} ctx={ctx} />
      </div>
    );
  };

  const delivered = save.feed.slice(0, save.delivered);
  const allIn = save.delivered >= save.feed.length;
  const stars = rating(def, save);

  const story = (
    <section className="panel story" aria-label="Story">
      <div
        className="feed"
        ref={feedRef}
        onScroll={(e) => {
          const el = e.currentTarget;
          stick.current = el.scrollHeight - el.scrollTop - el.clientHeight < 160;
        }}
        onClick={(e) => {
          if (!(e.target as HTMLElement).closest('button,a,input')) drip.skip();
        }}
      >
        <div className="feedinner">
          {delivered.map((e, i) => row(e, i, delivered[i - 1]))}
          {drip.incoming && (
            <div className="msg them typing" aria-live="polite">
              {drip.incoming.who && <Avatar name={Object.keys(def.characters ?? {}).find((k) => def.characters![k].name === drip.incoming!.who) ?? drip.incoming.who} ctx={ctx} />}
              <div className="bubble">
                {drip.incoming.who && (
                  <span className="who">
                    {drip.incoming.who} {drip.incoming.label}
                  </span>
                )}
                <span className="dots">
                  <i />
                  <i />
                  <i />
                </span>
              </div>
            </div>
          )}
          {allIn && save.choices.length > 0 && (
            <div className="choices">
              <span className="kicker">Your move</span>
              {save.choices.map((c) => (
                <button key={c.index} onClick={() => session.choose(c.index)}>
                  {c.text}
                </button>
              ))}
            </div>
          )}
          {allIn && !save.choices.length && !prog.finished && (
            <NextStep save={save} visible={visibleEv} onOpen={setOpenId} finalId={finalEv.id} clues={clues.length} total={def.clues.length} />
          )}
          {prog.finished && allIn && (
            <div className="closed">
              <p className="stamp">Case closed</p>
              <p className="stars" aria-label={`${stars} of 3 stars`}>
                {'★'.repeat(stars)}
                <span className="dim">{'★'.repeat(3 - stars)}</span>
              </p>
              <p>
                {prog.clues} clues · {prog.hints} {prog.hints === 1 ? 'hint' : 'hints'} · {prog.mistakes} wrong {prog.mistakes === 1 ? 'guess' : 'guesses'}
              </p>
              <button className="primary" onClick={onExit}>
                Back to the case library
              </button>
            </div>
          )}
        </div>
      </div>
      {drip.incoming && !wide && <p className="skiphint">Tap to skip ahead</p>}
    </section>
  );

  const evidencePanel = (
    <section className="panel" aria-label="Evidence">
      <h3 className="ph">Evidence</h3>
      <p className="phsub">Examine each piece to find its clue.</p>
      <ul className="evgrid">
        {visibleEv
          .filter((e) => e.id !== finalEv.id)
          .map((e) => {
            const st = status(e, save);
            return (
              <li key={e.id}>
                <button className={`evtile ${st}`} onClick={() => setOpenId(e.id)} disabled={st === 'locked'}>
                  <span className="evthumb">{e.thumb ? <Art src={def.assets.art[e.thumb]} /> : <span className="evglyph">?</span>}</span>
                  <span className={`evstate ${st}`}>{st === 'solved' ? 'Clue found ✓' : st === 'locked' ? 'Locked' : save.seen[e.id] ? 'Examining' : 'New'}</span>
                  <strong>{e.title}</strong>
                </button>
              </li>
            );
          })}
        {visibleEv.length <= (status(finalEv, save) === 'hidden' ? 0 : 1) && <li className="evempty muted">Nothing yet. Evidence turns up as the story goes.</li>}
      </ul>
      <button className={`boardteaser ${status(finalEv, save)}`} onClick={() => status(finalEv, save) !== 'hidden' && setOpenId(finalEv.id)} disabled={status(finalEv, save) === 'hidden' || status(finalEv, save) === 'locked'}>
        <span className="kicker">Final</span>
        <strong>{finalEv.title}</strong>
        <span className="muted">
          {status(finalEv, save) === 'solved' ? 'Solved' : status(finalEv, save) === 'open' ? 'Ready: every clue is pinned up' : `Opens when your clues are in · ${clues.length} of ${def.clues.length}`}
        </span>
      </button>
    </section>
  );

  const cluePanel = (
    <section className="panel" aria-label="Clue sheet">
      <h3 className="ph">Clue sheet</h3>
      <p className="phsub">Everything you have worked out. It stays here until the case is closed.</p>
      <div className="cluesheet">
        {clues.map((c) => (
          <article key={c.id} className="cluecard">
            {c.art && <Art src={def.assets.art[c.art]} className="clueart" />}
            <strong>{c.title}</strong>
            <span className="cluetext">{c.text}</span>
          </article>
        ))}
        {Array.from({ length: def.clues.length - clues.length }, (_, i) => (
          <div key={i} className="cluecard missing">
            <strong>?</strong>
            <span className="cluetext">Not found yet</span>
          </div>
        ))}
      </div>
    </section>
  );

  const tdef = takeover ? (save.feed[takeover.index] as Entry & { k: 'beat' }) : null;
  const Takeover = tdef ? reg.storyBlock(tdef.block)?.Takeover : undefined;

  return (
    <div className="casescreen" onPointerDown={() => audio.unlock()}>
      <header className="topbar">
        <button className="ghost iconbtn" onClick={onExit} aria-label="Back to the case library">
          ‹
        </button>
        <div className="tb-title">
          <strong>{def.meta.title}</strong>
          <span className="tb-sub">{chapterLabel}</span>
        </div>
        <SoundButton />
        <button className="ghost iconbtn" onClick={() => setMenu((m) => !m)} aria-expanded={menu} aria-label="Case menu">
          ⋯
        </button>
        {menu && (
          <div className="menu">
            <SoundMenu />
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
        {evidencePanel}
        {cluePanel}
      </div>

      <nav className="tabs" aria-label="Case sections">
        {(['story', 'evidence', 'clues'] as Tab[]).map((t) => (
          <button key={t} className={tab === t ? 'on' : ''} onClick={() => setTab(t)} aria-current={tab === t}>
            <span className="tabicon" aria-hidden="true">
              {t === 'story' ? '✉' : t === 'evidence' ? '⌕' : '✦'}
            </span>
            <span>{t === 'story' ? 'Story' : t === 'evidence' ? 'Evidence' : 'Clues'}</span>
            {t === 'story' && tab !== 'story' && drip.waiting > 0 && <span className="dotbadge">{drip.waiting}</span>}
            {t === 'evidence' && newEv > 0 && <span className="dotbadge">{newEv}</span>}
            {t === 'clues' && (
              <span className="count">
                {clues.length}/{def.clues.length}
              </span>
            )}
          </button>
        ))}
      </nav>

      {openId && (
        <EvidenceSheet
          session={session}
          id={openId}
          ctx={ctx}
          onClose={(solvedNow) => {
            setOpenId(null);
            if (solvedNow) setTab('story');
          }}
        />
      )}
      {takeover && tdef && Takeover && (
        <Takeover
          key={`${takeover.index}-${takeover.replay}`}
          entry={tdef}
          index={takeover.index}
          replay={takeover.replay}
          outcome={save.takeovers[takeover.index]}
          ctx={ctx}
          close={(o: string) => {
            const prev = session.save.takeovers[takeover.index];
            session.setTakeover(takeover.index, prev === 'answered' ? 'answered' : o);
            setTakeover(null);
          }}
        />
      )}
      {viewer && (
        <Viewer title={viewer.title} onClose={() => setViewer(null)} caption={viewer.text}>
          <Art src={viewer.art ? def.assets.art[viewer.art] : undefined} />
        </Viewer>
      )}
    </div>
  );
}

/** When the story has said everything for now, point at what to do next. */
function NextStep({ save, visible, onOpen, finalId, clues, total }: { save: ReturnType<typeof useSave>; visible: { id: string; title: string }[]; onOpen: (id: string) => void; finalId: string; clues: number; total: number }) {
  const open = visible.filter((e) => !save.solved[e.id] && e.id !== finalId);
  const fin = visible.find((e) => e.id === finalId && !save.solved[e.id]);
  const target = fin ?? open[0];
  if (!target) return null;
  return (
    <div className="nextstep">
      <span className="kicker">{fin ? 'Every clue is in' : 'Your move'}</span>
      <p>{fin ? 'Put it all together on the case board.' : open.length > 1 ? `${open.length} pieces of evidence are waiting to be examined.` : 'There is evidence waiting to be examined.'}</p>
      <button className="primary" onClick={() => onOpen(target.id)}>
        {fin ? 'Open the case board' : `Examine: ${target.title}`}
      </button>
      {!fin && (
        <span className="muted">
          {clues} of {total} clues found
        </span>
      )}
    </div>
  );
}
