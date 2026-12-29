// @vitest-environment happy-dom
/**
 * Human pace in the UI (docs/pacing-v5.md): zero autoplay (voice notes, calls, story cutscenes play only on a tap),
 * the control panel (pull down the status bar: volume, mute, text speed, full screen, back to the library) and
 * the way to full screen on each browser.
 */
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, createElement as h } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { audio } from '../src/audio/audio';
import { VoiceBlock } from '../src/blocks/story/voice';
import { CallScreen } from '../src/blocks/story/call';
import { CutscenePlayer } from '../src/blocks/cutscene/Player';
import { ControlPanel } from '../src/phone/ControlPanel';
import { StatusBar } from '../src/phone/Phone';
import { fullscreenRoute } from '../src/ui/fullscreen';
import type { BlockContext } from '../src/blocks/types';
import type { CaseDef } from '../src/engine/types';

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

let root: Root;
let host: HTMLDivElement;
beforeEach(() => {
  host = document.createElement('div');
  document.body.appendChild(host);
  root = createRoot(host);
});
afterEach(() => {
  act(() => root.unmount());
  host.remove();
  vi.restoreAllMocks();
});
const render = (el: ReturnType<typeof h>) => act(() => root.render(el));
const button = (label: RegExp) => [...host.querySelectorAll('button')].find((b) => label.test(b.getAttribute('aria-label') ?? b.textContent ?? '')) as HTMLButtonElement;

const def = { meta: { id: 'x', title: 'X' }, characters: { Ann: { name: 'Ann Lee' } }, assets: { art: {}, voice: { v1: 'v1.mp3' } }, registry: undefined } as unknown as CaseDef;
const ctx = {
  def,
  save: { takeovers: {} },
  art: () => undefined,
  character: (n?: string) => ({ name: n === 'Ann' ? 'Ann Lee' : (n ?? '') }),
  me: 'You',
  voiceUrl: (c?: string) => (c ? `${c}.mp3` : undefined),
  openEvidence: () => {},
  openTakeover: () => {},
  view: () => {},
  playSound: () => {},
} as unknown as BlockContext;

/** A stand-in for audio.playVoice that records calls and finishes when told. */
function fakeVoice() {
  const calls: (string | undefined)[] = [];
  let end: ((ok: boolean) => void) | undefined;
  vi.spyOn(audio, 'playVoice').mockImplementation((url) => {
    calls.push(url);
    const done = new Promise<boolean>((r) => (end = r));
    return { done, stop: () => end?.(true), resume: () => {} };
  });
  return { calls, finish: () => end?.(true) };
}

describe('zero autoplay', () => {
  it('a voice note that arrives live does not play by itself, even with sound unlocked', async () => {
    audio.unlocked = true;
    const v = fakeVoice();
    const done = vi.fn();
    render(h(VoiceBlock, { entry: { k: 'beat', block: 'voice', text: 'Listen to me.', tags: { speaker: 'Ann', voice: 'v1' } }, value: 'v1', index: 0, live: true, done, ctx }));
    await act(async () => {
      await new Promise((r) => setTimeout(r, 50));
    });
    expect(v.calls).toEqual([]);
    expect(done).not.toHaveBeenCalled();
    // The player's tap plays it; playing it through is their turn (done).
    act(() => button(/Play voice note/).click());
    expect(v.calls).toEqual(['v1.mp3']);
    await act(async () => {
      v.finish();
      await new Promise((r) => setTimeout(r, 0));
    });
    expect(done).toHaveBeenCalledTimes(1);
  });

  it('a call rings and waits for Answer before any voice plays', async () => {
    audio.unlocked = true;
    const v = fakeVoice();
    const close = vi.fn();
    const entry = { k: 'beat' as const, block: 'call', text: '', tags: { call: 'Ann' }, lines: [{ text: 'Detective?', tags: { incall: '', speaker: 'Ann', voice: 'v1' } }] };
    render(h(CallScreen, { entry, index: 0, replay: false, ctx, close }));
    await act(async () => {
      await new Promise((r) => setTimeout(r, 1600));
    });
    expect(v.calls).toEqual([]);
    expect(host.textContent).toMatch(/Incoming call/);
    act(() => button(/^Answer$/).click());
    await act(async () => {
      await new Promise((r) => setTimeout(r, 20));
    });
    expect(v.calls).toEqual(['v1.mp3']);
  });

  it('a story cutscene waits on "Tap to play" even when sound is unlocked', async () => {
    audio.unlocked = true;
    // happy-dom rejects an animation's finished promise on cancel (browsers don't surface it): quiet it here.
    const A = (globalThis as { Animation?: { prototype: { cancel(): void } } }).Animation;
    if (A) vi.spyOn(A.prototype, 'cancel').mockImplementation(() => {});
    const cdef = { ...def, cutscenes: { open: { title: 'The night', shots: [{ duration: 1000, layers: [] }] } }, assets: { art: {}, voice: {}, music: {}, sfx: {} } } as unknown as CaseDef;
    const onEnd = vi.fn();
    render(h(CutscenePlayer, { def: cdef, id: 'open', onEnd, gate: true }));
    await act(async () => {
      await new Promise((r) => setTimeout(r, 100));
    });
    expect(host.textContent).toMatch(/Tap to play/);
    expect(host.querySelector('.cs-stage')?.className).toMatch(/gate/);
  });
});

describe('control panel', () => {
  it('mutes, sets the volume and text speed, and goes back to the library', () => {
    audio.setMuted(false);
    const setSpeed = vi.fn();
    const onLibrary = vi.fn();
    const onClose = vi.fn();
    render(h(ControlPanel, { speed: 1, setSpeed, onLibrary, onClose }));
    expect(host.querySelector('[role=dialog]')?.getAttribute('aria-label')).toBe('Control panel');
    act(() => button(/Sound on/).click());
    expect(audio.settings.muted).toBe(true);
    act(() => button(/Muted/).click());
    expect(audio.settings.muted).toBe(false);
    act(() => button(/^Slow$/).click());
    expect(setSpeed).toHaveBeenCalledWith(1.5);
    expect(button(/^Normal$/).getAttribute('aria-pressed')).toBe('true');
    const music = host.querySelector('input[aria-label="Music volume"]') as HTMLInputElement;
    expect(music).toBeTruthy();
    act(() => button(/Back to the case library/).click());
    expect(onLibrary).toHaveBeenCalled();
    // Escape and a tap outside the panel close it.
    act(() => {
      window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
    });
    expect(onClose).toHaveBeenCalledTimes(1);
    act(() => (host.querySelector('.cc') as HTMLElement).click());
    expect(onClose).toHaveBeenCalledTimes(2);
  });

  it('offers Exit full screen while in full screen', () => {
    const exit = vi.fn(async () => {});
    Object.defineProperty(document, 'fullscreenElement', { configurable: true, get: () => document.documentElement });
    Object.defineProperty(document, 'exitFullscreen', { configurable: true, value: exit });
    try {
      render(h(ControlPanel, { speed: 1, setSpeed: () => {}, onLibrary: () => {}, onClose: () => {} }));
      act(() => button(/Exit full screen/).click());
      expect(exit).toHaveBeenCalled();
    } finally {
      delete (document as { fullscreenElement?: unknown }).fullscreenElement;
      delete (document as { exitFullscreen?: unknown }).exitFullscreen;
    }
  });

  it('opens when the status bar is pulled down (or tapped)', () => {
    const open = vi.fn();
    render(h(StatusBar, { time: '07:52', onPull: open }));
    const bar = host.querySelector('.statusbar') as HTMLElement;
    expect(bar.getAttribute('role')).toBe('button');
    const ev = (type: string, y: number) => new PointerEvent(type, { bubbles: true, clientY: y, pointerId: 1 });
    act(() => {
      bar.dispatchEvent(ev('pointerdown', 10));
      bar.dispatchEvent(ev('pointermove', 50));
      bar.dispatchEvent(ev('pointerup', 50));
    });
    expect(open).toHaveBeenCalledTimes(1);
    act(() => {
      bar.dispatchEvent(ev('pointerdown', 10));
      bar.dispatchEvent(ev('pointerup', 12));
    });
    expect(open).toHaveBeenCalledTimes(2);
  });
});

describe('the way to full screen', () => {
  const fake = (ua: string, api: boolean, standalone = false) =>
    ({
      navigator: { userAgent: ua, standalone },
      matchMedia: () => ({ matches: false }),
      document: { documentElement: api ? { requestFullscreen: () => {} } : {}, fullscreenEnabled: api },
    }) as unknown as Window & typeof globalThis;
  it('Play enters full screen where the Fullscreen API exists (Android, desktop, iPad)', () => {
    expect(fullscreenRoute(fake('Mozilla/5.0 (Linux; Android 14) Chrome/130', true))).toBe('api');
  });
  it('iPhone Safari gets the Add to Home Screen sheet', () => {
    expect(fullscreenRoute(fake('Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) Safari', false))).toBe('home');
  });
  it('opened from the Home Screen it is already full screen', () => {
    expect(fullscreenRoute(fake('Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X)', false, true))).toBe('none');
  });
});
