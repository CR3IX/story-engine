/**
 * Full screen (docs/pacing-v5.md): the owner wants "the whole thing a full screen experience" with a way out.
 * - Where the browser has the Fullscreen API (Android Chrome, desktop, iPad), the Play tap enters full screen.
 * - iPhone Safari doesn't let a web page go full screen: there the game offers "Add to Home Screen", which opens it
 *   as a full-screen app (the PWA, manifest display "fullscreen" / "standalone").
 * - Opened from the Home Screen (standalone) the game is already full screen; there is nothing to exit.
 * No case knowledge; the functions take the window so tests can pass a fake one.
 */
import { useEffect, useState } from 'react';

type Win = Window & typeof globalThis;
type Doc = Document & { webkitFullscreenElement?: Element | null; webkitExitFullscreen?: () => Promise<void> | void; webkitFullscreenEnabled?: boolean };
type El = HTMLElement & { webkitRequestFullscreen?: (o?: unknown) => Promise<void> | void };

const w = (): Win | undefined => (typeof window === 'undefined' ? undefined : window);

/** The page can enter full screen with the Fullscreen API (not iPhone Safari). */
export function fullscreenSupported(win: Win | undefined = w()): boolean {
  if (!win) return false;
  const d = win.document as Doc;
  const el = d.documentElement as El;
  const can = typeof el.requestFullscreen === 'function' || typeof el.webkitRequestFullscreen === 'function';
  return can && d.fullscreenEnabled !== false && d.webkitFullscreenEnabled !== false;
}

/** Full screen right now (Fullscreen API). */
export function isFullscreen(win: Win | undefined = w()): boolean {
  if (!win) return false;
  const d = win.document as Doc;
  return !!(d.fullscreenElement ?? d.webkitFullscreenElement);
}

/** Opened as an installed app from the Home Screen (already full screen, no browser bars). */
export function isStandalone(win: Win | undefined = w()): boolean {
  if (!win) return false;
  const nav = win.navigator as Navigator & { standalone?: boolean };
  if (nav.standalone) return true;
  try {
    // (display-mode: fullscreen) also matches a browser tab in Fullscreen API mode: that one isn't the Home Screen app.
    if (win.matchMedia?.('(display-mode: standalone)').matches) return true;
    return !isFullscreen(win) && !!win.matchMedia?.('(display-mode: fullscreen)').matches;
  } catch {
    return false;
  }
}

/** An iPhone or iPod (iPad has the Fullscreen API). */
export function isIPhone(win: Win | undefined = w()): boolean {
  return !!win && /iPhone|iPod/.test(win.navigator.userAgent);
}

/** The way to full screen here: "api" (Play enters it), "home" (Add to Home Screen), or "none" (already, or no way). */
export function fullscreenRoute(win: Win | undefined = w()): 'api' | 'home' | 'none' {
  if (!win || isStandalone(win)) return 'none';
  if (fullscreenSupported(win)) return 'api';
  return isIPhone(win) ? 'home' : 'none';
}

/** Enters full screen. Call it inside the tap (browsers refuse it otherwise). Resolves whether it did. */
export async function enterFullscreen(win: Win | undefined = w()): Promise<boolean> {
  if (!win || isFullscreen(win) || !fullscreenSupported(win)) return isFullscreen(win);
  const el = win.document.documentElement as El;
  try {
    if (el.requestFullscreen) await el.requestFullscreen({ navigationUI: 'hide' });
    else await el.webkitRequestFullscreen?.();
    // A phone game stands upright (Android; ignored where not allowed).
    await (win.screen?.orientation as ScreenOrientation & { lock?: (o: string) => Promise<void> })?.lock?.('portrait').catch(() => {});
    return true;
  } catch {
    return false;
  }
}

export async function exitFullscreen(win: Win | undefined = w()): Promise<void> {
  if (!win || !isFullscreen(win)) return;
  const d = win.document as Doc;
  try {
    if (d.exitFullscreen) await d.exitFullscreen();
    else await d.webkitExitFullscreen?.();
  } catch {
    /* already out */
  }
}

/** Live full-screen state for the UI. */
export function useFullscreen() {
  const read = () => ({ full: isFullscreen(), standalone: isStandalone(), route: fullscreenRoute() });
  const [s, setS] = useState(read);
  useEffect(() => {
    const on = () => setS(read());
    document.addEventListener('fullscreenchange', on);
    document.addEventListener('webkitfullscreenchange', on);
    return () => {
      document.removeEventListener('fullscreenchange', on);
      document.removeEventListener('webkitfullscreenchange', on);
    };
  }, []);
  return s;
}

const A2HS_KEY = 'nightdesk:homescreen-tip';
/** Whether the "Add to Home Screen" sheet was already offered on this device. */
export const homeTipShown = () => {
  try {
    return localStorage.getItem(A2HS_KEY) === '1';
  } catch {
    return false;
  }
};
export const markHomeTipShown = () => {
  try {
    localStorage.setItem(A2HS_KEY, '1');
  } catch {
    /* private mode */
  }
};
