import { useCallback, useEffect, useState } from 'react';
import { allCases } from '../../cases/index';
import { audio } from '../audio/audio';
import { createStore, type SaveStore } from '../storage/saveStore';
import { CaseSession } from '../engine/session';
import type { CaseSave } from '../engine/types';
import { Library } from './Library';
import { CaseScreen } from './CaseScreen';

const NAME_KEY = 'nightdesk:name';
const savedName = () => {
  try {
    return localStorage.getItem(NAME_KEY) ?? '';
  } catch {
    return '';
  }
};

const caseFromHash = () => (location.hash.startsWith('#case-') ? location.hash.slice(6) : null);

export function App() {
  const [store, setStore] = useState<SaveStore>();
  const [saves, setSaves] = useState<Record<string, CaseSave>>({});
  const [session, setSession] = useState<CaseSession | null>(null);
  const [loading, setLoading] = useState<string | null>(null);
  const [askName, setAskName] = useState<string | null>(null);

  const refresh = useCallback(async (s: SaveStore) => {
    const all = await s.list();
    setSaves(Object.fromEntries(all.map((x) => [x.caseId, x])));
  }, []);

  useEffect(() => {
    createStore().then(async (s) => {
      setStore(s);
      await refresh(s);
    });
  }, [refresh]);

  const open = useCallback(
    async (id: string) => {
      if (!store) return;
      const entry = allCases.find((e) => e.meta.id === id);
      if (!entry) return;
      const name = savedName();
      if (!name && !(await store.get(id))) {
        setAskName(id);
        return;
      }
      setLoading(id);
      try {
        const def = await entry.load();
        setSession(await CaseSession.open(def, store, name ? { name } : {}));
      } finally {
        setLoading(null);
      }
    },
    [store],
  );

  // The URL hash follows the open case, so the phone's back gesture returns to the library.
  useEffect(() => {
    if (!store) return;
    const sync = () => {
      const id = caseFromHash();
      if (id && id !== session?.def.meta.id) void open(id);
      if (!id && session) {
        void session.persist().then(() => refresh(store));
        setSession(null);
      }
    };
    sync();
    addEventListener('hashchange', sync);
    return () => removeEventListener('hashchange', sync);
  }, [store, session, open, refresh]);

  useEffect(() => {
    const unlock = () => audio.unlock();
    addEventListener('pointerdown', unlock, { once: true });
    addEventListener('keydown', unlock, { once: true });
    return () => {
      removeEventListener('pointerdown', unlock);
      removeEventListener('keydown', unlock);
    };
  }, []);

  if (!store) return <div className="boot">Opening the casebook…</div>;
  if (askName)
    return (
      <form
        className="nameask"
        onSubmit={(e) => {
          e.preventDefault();
          const v = String(new FormData(e.currentTarget).get('n') ?? '').trim().slice(0, 20);
          if (!v) return;
          try {
            localStorage.setItem(NAME_KEY, v);
          } catch {
            /* private mode: the name lives for this session only */
          }
          const id = askName;
          setAskName(null);
          void open(id);
        }}
      >
        <h2>What should people call you?</h2>
        <p className="muted">Your first name or a nickname. Characters use it in the story.</p>
        <input name="n" autoFocus maxLength={20} autoComplete="given-name" placeholder="Your name" />
        <button className="primary">Start the case</button>
        <button type="button" className="ghost" onClick={() => { setAskName(null); location.hash = ''; }}>
          Back
        </button>
      </form>
    );
  if (session) {
    return (
      <CaseScreen
        key={session.def.meta.id}
        session={session}
        onExit={() => (location.hash = '')}
        onReset={async () => {
          await session.reset();
          setSession(null);
          await open(session.def.meta.id);
        }}
      />
    );
  }
  return <Library saves={saves} loading={loading} onOpen={(id) => (location.hash = `case-${id}`)} />;
}
