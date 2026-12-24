import { useSyncExternalStore } from 'react';
import type { CaseSession } from '../engine/session';

/** Re-renders whenever the session's save changes. */
export function useSave(session: CaseSession) {
  return useSyncExternalStore(
    (fn) => {
      const off = session.subscribe(fn);
      return () => void off();
    },
    () => session.save,
  );
}
