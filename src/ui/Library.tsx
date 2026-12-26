import { useEffect, useState } from 'react';
import { library, type LibraryEntry } from '../../cases/index';
import { Art } from '../blocks/ui/Art';
import type { CaseSave } from '../engine/types';

interface Props {
  saves: Record<string, CaseSave>;
  loading: string | null;
  onOpen: (id: string) => void;
}

export function Library({ saves, loading, onOpen }: Props) {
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
        {library.map((entry) => {
          const { meta } = entry;
          const s = saves[meta.id];
          const state = s?.finishedAt ? 'Closed' : s ? 'In progress' : 'New';
          return (
            <article key={meta.id} className="casecard">
              <Cover entry={entry} />
              <div className="cardbody">
                <div className="pills">
                  <span className={`pill ${state === 'Closed' ? 'good' : ''}`}>{state}</span>
                  {meta.sample && <span className="pill">Sample</span>}
                </div>
                <h2>{meta.title}</h2>
                <p>{meta.blurb}</p>
                <p className="facts">
                  {meta.minutes[0]} to {meta.minutes[1]} min · difficulty {meta.difficulty} of 5
                </p>
                <button className="primary" onClick={() => onOpen(meta.id)} disabled={loading === meta.id}>
                  {loading === meta.id ? 'Opening…' : state === 'New' ? 'Take the case' : state === 'Closed' ? 'Read it again' : 'Continue'}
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
      <footer className="foot">Saves stay on this device. Works offline once loaded.</footer>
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
