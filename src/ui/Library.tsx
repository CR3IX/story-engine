import { useEffect, useState } from 'react';
import { libraryWith, type LibraryEntry } from '../../cases/index';
import { chapterInfo } from '../engine/runtime';
import { Art } from '../blocks/ui/Art';
import type { CaseSave } from '../engine/types';
import { enterFullscreen, exitFullscreen, homeTipShown, markHomeTipShown, useFullscreen } from './fullscreen';
import { HomeScreenSheet } from './HomeScreenSheet';

interface Props {
  saves: Record<string, CaseSave>;
  loading: string | null;
  onOpen: (id: string) => void;
}

/** ?all=1 also lists hidden cases (earlier cases, samples, demos). */
const showAll = () => {
  try {
    return new URLSearchParams(location.search).get('all') === '1';
  } catch {
    return false;
  }
};

export function Library({ saves, loading, onOpen }: Props) {
  const list = libraryWith(showAll());
  const fs = useFullscreen();
  const [tip, setTip] = useState<string | null | true>(null);
  // Play: the tap that opens a case also enters full screen where the browser allows it; on iPhone Safari (no
  // full screen for pages) the first Play offers "Add to Home Screen", which opens the game full screen.
  const play = (id: string) => {
    if (fs.route === 'api') void enterFullscreen();
    else if (fs.route === 'home' && !homeTipShown()) {
      markHomeTipShown();
      setTip(id);
      return;
    }
    onOpen(id);
  };
  return (
    <main className="library">
      <header className="hero">
        <div className="herotext">
          <h1>Nightdesk</h1>
          <p>Detective cases you solve by thinking. Your phone buzzes, witnesses send voice notes, someone calls. Examine the evidence, keep every clue, and close the case on the board.</p>
        </div>
        <svg className="heroart" viewBox="0 0 360 220" aria-hidden="true">
          <polygon points="70,40 30,220 250,220 120,40" fill="#f4c24f" opacity=".12" />
          <rect x="0" y="170" width="360" height="50" fill="#3d2230" />
          <path d="M60 10 L90 10 L118 42 L72 42Z" fill="#c8423b" />
          <line x1="75" y1="0" x2="75" y2="10" stroke="#8a6c7a" strokeWidth="3" />
          <g transform="rotate(-6 170 170)">
            <rect x="110" y="128" width="170" height="60" rx="3" fill="#e9c77b" />
            <rect x="110" y="120" width="60" height="14" rx="3" fill="#e9c77b" />
            <text x="124" y="163" fontFamily="Archivo, sans-serif" fontWeight="800" fontSize="18" fill="#3d2230">CASE FILE</text>
          </g>
          <g transform="rotate(10 290 150)">
            <rect x="262" y="96" width="56" height="96" rx="9" fill="#120a10" />
            <rect x="267" y="104" width="46" height="78" rx="4" fill="#5b3348" />
            <rect x="272" y="114" width="34" height="6" rx="3" fill="#fbf6ef" opacity=".7" />
            <rect x="272" y="126" width="26" height="6" rx="3" fill="#fbf6ef" opacity=".5" />
          </g>
          <path d="M20 80 Q120 60 200 96 T340 70" stroke="#ff5b4d" strokeWidth="2" fill="none" />
          <circle cx="20" cy="80" r="5" fill="#ff5b4d" />
          <circle cx="340" cy="70" r="5" fill="#ff5b4d" />
        </svg>
      </header>

      <section className="cases">
        {list.map((entry) => {
          const { meta } = entry;
          const s = saves[meta.id];
          const ch = chapterInfo(entry);
          const waiting = s?.awaiting && !s.finishedAt ? s.awaiting.chapter : 0;
          const state = s?.finishedAt
            ? 'Closed'
            : waiting && waiting > ch.released
              ? `Chapter ${waiting} coming soon`
              : waiting
                ? `Chapter ${waiting} is here`
                : s
                  ? 'In progress'
                  : 'New';
          return (
            <article key={meta.id} className="casecard">
              <Cover entry={entry} />
              <div className="cardbody">
                <div className="pills">
                  <span className={`pill ${state === 'Closed' ? 'good' : ''}`}>{state}</span>
                  {ch.partial && <span className="pill">{ch.released === 1 ? 'Chapter 1' : `Chapters 1 to ${ch.released}`} of {ch.total}</span>}
                  {meta.sample && <span className="pill">Sample</span>}
                  {meta.hidden && <span className="pill">Hidden</span>}
                </div>
                <h2>{meta.title}</h2>
                <p>{meta.blurb}</p>
                <p className="facts">
                  {meta.minutes[0]} to {meta.minutes[1]} min · difficulty {meta.difficulty} of 5
                </p>
                <button className="primary" onClick={() => play(meta.id)} disabled={loading === meta.id}>
                  {loading === meta.id ? 'Opening…' : state === 'New' ? 'Take the case' : state === 'Closed' ? 'Read it again' : waiting > ch.released ? 'Open the phone' : 'Continue'}
                </button>
              </div>
            </article>
          );
        })}
        <article className="casecard soon">
          <div className="cardbody">
            <h2>More cases on the way</h2>
            <p>New cases drop into this library. Each one stands alone, so you can play them in any order.</p>
          </div>
        </article>
      </section>
      <footer className="foot">
        <span>Saves stay on this device. Works offline once loaded.</span>
        {fs.route === 'api' && !fs.full && <span> Cases open full screen; pull down the phone's top bar for controls and to exit.</span>}
        {fs.route === 'home' && (
          <button className="linkbtn" onClick={() => setTip(true)}>
            Play full screen: add Nightdesk to your Home Screen
          </button>
        )}
        {fs.full && (
          <button className="linkbtn" onClick={() => void exitFullscreen()}>
            Exit full screen
          </button>
        )}
      </footer>
      {tip && (
        <HomeScreenSheet
          onClose={() => setTip(null)}
          onPlay={
            typeof tip === 'string'
              ? () => {
                  setTip(null);
                  onOpen(tip);
                }
              : undefined
          }
        />
      )}
    </main>
  );
}

function Cover({ entry }: { entry: LibraryEntry }) {
  const [src, setSrc] = useState<string>();
  useEffect(() => {
    void entry.cover().then(setSrc);
  }, [entry]);
  return <div className="cover">{src ? <Art src={src} /> : <div className="coverph" />}</div>;
}
