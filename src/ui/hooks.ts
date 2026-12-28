/** Small browser hooks shared by the shell. */
import { useEffect, useState } from 'react';

export function usePageVisible() {
  const [v, setV] = useState(() => typeof document === 'undefined' || document.visibilityState !== 'hidden');
  useEffect(() => {
    const on = () => setV(document.visibilityState !== 'hidden');
    document.addEventListener('visibilitychange', on);
    return () => document.removeEventListener('visibilitychange', on);
  }, []);
  return v;
}

export function useWide(min = 960) {
  const q = typeof matchMedia === 'undefined' ? null : matchMedia(`(min-width: ${min}px)`);
  const [w, setW] = useState(!!q?.matches);
  useEffect(() => {
    if (!q) return;
    const on = () => setW(q.matches);
    q.addEventListener('change', on);
    return () => q.removeEventListener('change', on);
  }, [q]);
  return w;
}
