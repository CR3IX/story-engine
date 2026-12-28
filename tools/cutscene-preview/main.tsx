/**
 * Cutscene preview for authors (dev server only, never built into the app):
 *   npm run dev, then open /tools/cutscene-preview/?case=<caseId>&id=<cutsceneId>
 * Lists every cutscene of every case without a query. `&t=<ms>` seeks there and pauses (frame checks),
 * `&loop` plays it again when it ends. window.__cutscene has seek / pause / play while it runs.
 */
import { createRoot } from 'react-dom/client';
import { useEffect, useState } from 'react';
import '@fontsource/archivo/800.css';
import { allCases } from '../../cases/index';
import { CutscenePlayer } from '../../src/blocks/cutscene';
import type { CaseDef } from '../../src/engine/types';

const q = new URLSearchParams(location.search);

function Preview() {
  const [def, setDef] = useState<CaseDef | null>(null);
  const [list, setList] = useState<{ caseId: string; ids: string[] }[]>([]);
  const [run, setRun] = useState(0);
  const [ended, setEnded] = useState<string | null>(null);
  useEffect(() => {
    const caseId = q.get('case');
    if (caseId) {
      void allCases.find((c) => c.meta.id === caseId)?.load().then(setDef);
      return;
    }
    void Promise.all(allCases.map(async (c) => ({ caseId: c.meta.id, ids: Object.keys((await c.load()).cutscenes ?? {}) }))).then(setList);
  }, []);
  useEffect(() => {
    const t = Number(q.get('t'));
    if (!def || !Number.isFinite(t) || !q.has('t')) return;
    const i = setInterval(() => {
      const c = (window as any).__cutscene;
      if (c) {
        c.seek(t);
        c.pause();
        clearInterval(i);
      }
    }, 50);
    return () => clearInterval(i);
  }, [def, run]);
  if (!q.get('case'))
    return (
      <div className="pick">
        {list.flatMap((c) => c.ids.map((id) => <a key={c.caseId + id} href={`?case=${c.caseId}&id=${id}`}>{c.caseId} / {id}</a>))}
      </div>
    );
  if (!def) return null;
  if (ended)
    return (
      <div className="pick">
        <p>Ended: {ended}</p>
        <button onClick={() => { setEnded(null); setRun((r) => r + 1); }}>Play again</button>
      </div>
    );
  return (
    <CutscenePlayer
      key={run}
      def={def}
      id={q.get('id') ?? Object.keys(def.cutscenes ?? {})[0]}
      onEnd={(o) => (q.has('loop') ? setRun((r) => r + 1) : setEnded(o))}
    />
  );
}

createRoot(document.getElementById('root')!).render(<Preview />);
