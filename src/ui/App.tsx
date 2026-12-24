import { useCallback, useEffect, useState } from 'react';
import { library } from '../../cases/index';
import { createStore, type SaveStore } from '../storage/saveStore';
import { CaseSession } from '../engine/session';
import type { CaseSave } from '../engine/types';
import { Library } from './Library';
import { CaseScreen } from './CaseScreen';

const caseFromHash = () => (location.hash.startsWith('#case-') ? location.hash.slice(6) : null);

export function App() {
  const [store, setStore] = useState<SaveStore>();
  const [saves, setSaves] = useState<Record<string, CaseSave>>({});
  const [session, setSession] = useState<CaseSession | null>(null);
  const [loading, setLoading] = useState<string | null>(null);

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
      const entry = library.find((e) => e.meta.id === id);
      if (!entry) return;
      setLoading(id);
      try {
        const def = await entry.load();
        setSession(await CaseSession.open(def, store));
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

  if (!store) return <div className="boot">Opening the casebook…</div>;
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
