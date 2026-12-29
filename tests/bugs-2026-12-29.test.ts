// @vitest-environment happy-dom
/**
 * Regression tests for docs/bugs-2026-12-29.md (the Sparrow chapter 1 bug hunt on a phone) and the engine gaps the
 * case writer reported the same day. Each test names its bug number.
 */
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, createElement as h } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { Compiler } from 'inkjs/full';
import { audio } from '../src/audio/audio';
import { VoiceBlock } from '../src/blocks/story/voice';
import { CallScreen } from '../src/blocks/story/call';
import { PauseCard } from '../src/blocks/cutscene/Player';
import { RiddleView } from '../src/blocks/evidence/riddle';
import { nextSlotValue, useAnswerSlots } from '../src/blocks/ui/AnswerSlots';
import { replaceTop } from '../src/phone/stack';
import { readInThread } from '../src/phone/read';
import { unheard } from '../src/engine/runtime';
import { placeOf } from '../src/engine/visual';
import { albumShown, chapterAt, chaptersSeen, checkChapters, dateAt, questionOf } from '../src/engine/chapters';
import { buildCase } from '../src/engine/loader';
import { coreRegistry } from '../src/blocks';
import { CaseSession } from '../src/engine/session';
import { MemoryStore } from '../src/storage/saveStore';
import { answerHash } from '../src/engine/answers';
import { playthrough } from '../tools/checkCase';
import type { BlockContext } from '../src/blocks/types';
import type { CaseData, CaseDef, Entry } from '../src/engine/types';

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
const button = (label: RegExp) => [...host.querySelectorAll('button')].find((b) => label.test(b.getAttribute('aria-label') ?? b.textContent ?? '')) as HTMLButtonElement | undefined;
const tick = (ms = 0) => act(async () => void (await new Promise((r) => setTimeout(r, ms))));

const def = { meta: { id: 'x', title: 'X' }, characters: { Ann: { name: 'Ann Lee' } }, assets: { art: {}, voice: { v1: 'v1.mp3' } }, registry: undefined } as unknown as CaseDef;
const ctx = {
  def,
  save: { takeovers: {}, feed: [] },
  art: () => undefined,
  character: (n?: string) => ({ name: n === 'Ann' ? 'Ann Lee' : (n ?? '') }),
  me: 'You',
  voiceUrl: (c?: string) => (c ? `${c}.mp3` : undefined),
  openEvidence: () => {},
  openTakeover: () => {},
  view: () => {},
  playSound: () => {},
} as unknown as BlockContext;

/** A stand-in for audio.playVoice: records plays, and lets a test end, interrupt or resume the clip. */
function fakeVoice() {
  const calls: (string | undefined)[] = [];
  let end: ((ok: boolean) => void) | undefined;
  let pause: ((p: boolean) => void) | undefined;
  const resume = vi.fn(() => pause?.(false));
  vi.spyOn(audio, 'playVoice').mockImplementation((url, _t, onPause) => {
    calls.push(url);
    pause = onPause;
    const done = new Promise<boolean>((r) => (end = r));
    return { done, stop: () => end?.(true), resume };
  });
  return { calls, resume, finish: () => end?.(true), interrupt: () => pause?.(true) };
}

describe('bug 1: an interrupted call or voice note never freezes', () => {
  it('a call whose audio is paused (iPhone in the background) shows Continue, stops its timer, and carries on from the tap', async () => {
    const v = fakeVoice();
    const close = vi.fn();
    const entry = { k: 'beat', block: 'call', text: '', tags: { call: 'Ann' }, lines: [{ text: 'One.', tags: { voice: 'v1' } }, { text: 'Two.', tags: { voice: 'v1' } }] } as Entry & { k: 'beat' };
    render(h(CallScreen, { entry, ctx, index: 0, close, replay: false } as never));
    act(() => button(/Answer/)!.click());
    await tick(20);
    expect(v.calls.length).toBe(1);
    act(() => v.interrupt());
    expect(button(/Continue the call/)).toBeTruthy();
    expect(host.querySelector('.callwave')).toBeNull();
    act(() => button(/Continue the call/)!.click());
    expect(v.resume).toHaveBeenCalledTimes(1);
    expect(button(/Continue the call/)).toBeUndefined();
    // The same line then ends and the call moves on to the next one.
    await act(async () => {
      v.finish();
      await new Promise((r) => setTimeout(r, 400));
    });
    expect(v.calls.length).toBe(2);
  });

  it('a paused voice note offers "Continue" and its tap resumes it (not a new play)', async () => {
    const v = fakeVoice();
    const done = vi.fn();
    render(h(VoiceBlock, { entry: { k: 'beat', block: 'voice', text: 'Listen.', tags: { speaker: 'Ann', voice: 'v1' } }, value: 'v1', index: 0, live: true, done, ctx }));
    act(() => button(/Play voice note/)!.click());
    act(() => v.interrupt());
    act(() => button(/Continue voice note/)!.click());
    expect(v.resume).toHaveBeenCalledTimes(1);
    expect(v.calls.length).toBe(1);
    await act(async () => {
      v.finish();
      await new Promise((r) => setTimeout(r, 0));
    });
    expect(done).toHaveBeenCalledTimes(1);
  });
});

describe('bug 8: sound comes back after the page returns from the background', () => {
  it('revive() resumes a suspended audio context (iOS) and restarts the music', async () => {
    const a = audio as unknown as { ctx?: unknown; unlocked: boolean; wantedTrack: string | null; startTrack: (k: string) => Promise<void> };
    const prev = { ctx: a.ctx, unlocked: a.unlocked, wanted: a.wantedTrack };
    const fake = { state: 'suspended', resume: vi.fn(async () => void (fake.state = 'running')) };
    a.ctx = fake;
    a.unlocked = true;
    a.wantedTrack = 'theme.mp3';
    const start = vi.spyOn(a, 'startTrack').mockResolvedValue(undefined);
    audio.revive();
    await tick(0);
    expect(fake.resume).toHaveBeenCalled();
    expect(start).toHaveBeenCalledWith('theme.mp3');
    Object.assign(a, { ctx: prev.ctx, unlocked: prev.unlocked, wantedTrack: prev.wanted });
  });
});

describe('bugs 2 and 9: no voice note ever plays by itself', () => {
  it('remounting a thread (going back to it) plays nothing', async () => {
    const v = fakeVoice();
    const props = { entry: { k: 'beat', block: 'voice', text: 'Hi.', tags: { speaker: 'Ann', voice: 'v1' } }, value: 'v1', index: 0, live: true, done: () => {}, ctx } as never;
    render(h(VoiceBlock, props));
    act(() => root.render(h('div')));
    render(h(VoiceBlock, props));
    await tick(50);
    expect(v.calls).toEqual([]);
  });
});

describe('bug 3: a door into the thread below does not stack a second copy', () => {
  const mk = (s: { app: string; params: Record<string, unknown> }) => ({ ...s, key: 1 });
  it('replace pops to the identical screen below', () => {
    const stack = [mk({ app: 'messages', params: {} }), mk({ app: 'messages', params: { thread: 'Dan' } }), mk({ app: 'photos', params: { evidence: 'p' } })];
    const r = replaceTop(stack, { app: 'messages', params: { thread: 'Dan' } }, mk);
    expect(r.popped).toBe(true);
    expect(r.stack.map((s) => s.params.thread ?? s.app)).toEqual(['messages', 'Dan']);
  });
  it('otherwise replaces the top', () => {
    const r = replaceTop([mk({ app: 'messages', params: {} }), mk({ app: 'photos', params: {} })], { app: 'messages', params: { thread: 'Dan' } }, mk);
    expect(r.popped).toBe(false);
    expect(r.stack.length).toBe(2);
  });
});

describe('bug 4: a lead into a search lands on the app that holds it', () => {
  it('placeOf uses the kind\'s app (a search lives in its archive app)', () => {
    const d = { evidence: [], registry: { evidenceKind: (k: string) => (k === 'search' ? { app: 'archive' } : undefined) } } as unknown as CaseDef;
    const ev = { id: 's', kind: 'search' } as never;
    expect(placeOf(d, ev, ['archive', 'evidence'])).toEqual({ app: 'archive', params: { evidence: 's' } });
    expect(placeOf(d, ev, ['evidence'])).toEqual({ app: 'evidence', params: { id: 's' } });
  });
});

describe('bug 5: two taps never skip a film', () => {
  it('a tap on the pause card resumes; Skip needs a second tap', async () => {
    const onResume = vi.fn();
    const onSkip = vi.fn();
    vi.spyOn(performance, 'now').mockReturnValue(0);
    render(h(PauseCard, { onResume, onSkip }));
    (host.querySelector('.cs-pause') as HTMLElement).click();
    expect(onResume).toHaveBeenCalledTimes(1);
    vi.spyOn(performance, 'now').mockReturnValue(1000);
    act(() => button(/Skip cutscene/)!.click());
    expect(onSkip).not.toHaveBeenCalled();
    expect(button(/Tap again to skip/)).toBeTruthy();
    act(() => button(/Tap again to skip/)!.click());
    expect(onSkip).toHaveBeenCalledTimes(1);
    expect(onResume).toHaveBeenCalledTimes(1);
  });
});

describe('bug 6: answer boxes can be corrected', () => {
  const clean = (s: string) => s.replace(/[^0-9]/g, '').slice(0, 4);
  it('keys fill from the end; a full box drops a key, unless a wrong answer was just checked', () => {
    expect(nextSlotValue('11', '112', clean, 4, false)).toBe('112');
    expect(nextSlotValue('1119', '11192', clean, 4, false)).toBe('1119');
    expect(nextSlotValue('1119', '11192', clean, 4, true)).toBe('2');
    expect(nextSlotValue('1119', '111', clean, 4, true)).toBe('111');
  });
  it('the format helper still counts boxes', () => {
    let n = 0;
    function Probe() {
      n = useAnswerSlots('_ _ : _ _', 'digits').fmt.count;
      return null;
    }
    render(h(Probe));
    expect(n).toBe(4);
  });
});

describe('bug 7: a riddle lockout says so', () => {
  it('the check button is disabled with a countdown and the cooldown line shows', () => {
    const ev = { id: 'r', kind: 'riddle', title: 'R', prompt: '', config: { scene: '<svg viewBox="0 0 10 10"></svg>', format: '_ _ : _ _', keys: 'digits', cooldownLine: 'Look again.' }, hints: [], clues: [] };
    render(h(RiddleView, { evidence: ev, solved: false, draft: { text: '1234' }, setDraft: () => {}, submit: () => false, ctx, clues: [], lockedFor: 20000, attempts: 3, mode: 'phone' } as never));
    const b = [...host.querySelectorAll('button.primary')].pop() as HTMLButtonElement;
    expect(b.disabled).toBe(true);
    expect(b.textContent).toMatch(/Look again in 20s/);
    expect(host.querySelector('.v3locked')?.textContent).toMatch(/Look again\./);
  });
});

describe('bug 13: hanging up early is not hearing the call', () => {
  it('End before the last line closes the call as "cut", which holds the story like a missed call', async () => {
    fakeVoice();
    const close = vi.fn();
    const entry = { k: 'beat', block: 'call', text: '', tags: { call: 'Ann' }, lines: [{ text: 'One.', tags: {} }, { text: 'Two.', tags: {} }] } as Entry & { k: 'beat' };
    render(h(CallScreen, { entry, ctx, index: 0, close, replay: false } as never));
    act(() => button(/Answer/)!.click());
    await tick(20);
    act(() => button(/End call/)!.click());
    expect(close).toHaveBeenCalledWith('cut');
    expect(unheard('cut')).toBe(true);
    expect(unheard('declined')).toBe(true);
    expect(unheard('answered')).toBe(false);
  });
});

describe('bug 22: things seen in a conversation are not "new" in Photos or Notes', () => {
  it('readInThread', () => {
    const phone = { routes: [{ thread: 'Ann' }, { thread: 'Ann' }, { app: 'notes' }] as never, seen: (k: string) => (k === 'thread:Ann' ? 2 : 0) };
    expect(readInThread(phone, 1)).toBe(true);
    expect(readInThread(phone, 2)).toBe(false);
    expect(readInThread({ ...phone, seen: () => 1 }, 1)).toBe(false);
  });
});

/* ------------------------------------------------------------------ engine gaps (case writer, Dec 29) */

const evd = (id: string, clue: string, final = false) => ({ id, kind: 'code', title: id, prompt: 'p', config: { length: 1 }, answerHash: '', clues: [clue], hints: ['a', 'b', 'c'], ...(final ? { final: true } : {}) });

async function build(story: string, evidence: ReturnType<typeof evd>[], extra: Partial<CaseData> = {}): Promise<CaseDef> {
  const json = new Compiler(story).Compile().ToJson() as string;
  const data: CaseData = {
    format: 2,
    meta: { id: 'gaps', version: 1, title: 'Gaps', blurb: '', minutes: [1, 2], difficulty: 1 },
    characters: { Ann: { name: 'Ann Lee' } },
    clues: evidence.map((e) => ({ id: e.clues[0], title: e.clues[0], text: 'x' })),
    evidence,
    ...extra,
  };
  const d = await buildCase({ folder: 'gaps', data, story: json, files: {}, svg: {} }, coreRegistry);
  for (const e of d.evidence) e.answerHash = answerHash(d.registry, 'gaps', e, '0');
  return d;
}

const texts = (feed: Entry[]) => feed.filter((e) => e.k === 'beat').map((e) => (e as { text: string }).text);

describe('a solve never drops an open choice', () => {
  const STORY = `
=== intro ===
Chapter 1 #title #date:Saturday 12 December
Look at this. #speaker:Ann #evidence:e1
* [Tell me more.]
  Tell me more. #me
  It was raining that night. #speaker:Ann #clue:c_rain
- -> DONE
=== after_e1 ===
You found it. #speaker:Ann
Chapter 2 #title
-> DONE
=== finale ===
That's it. #speaker:Ann
* [Thank you.]
  Thank you. #me
- Case closed. #speaker:Ann
-> DONE
`;
  it('the solve reaction waits until the reply is made, and the lines after the choice still come', async () => {
    const d = await build(STORY, [evd('e1', 'c1'), evd('fin', 'c2', true)]);
    d.evidence[1] = { ...d.evidence[1], requires: { evidence: ['e1'] } };
    const s = await CaseSession.open(d, new MemoryStore());
    s.deliverAll();
    expect(s.save.choices.length).toBe(1);
    expect(s.submit('e1', '0').correct).toBe(true);
    // Nothing jumped: the choice is still open, the reaction is owed.
    expect(s.save.choices.length).toBe(1);
    expect(s.save.queued).toEqual(['after_e1']);
    expect(texts(s.save.feed)).not.toContain('You found it.');
    s.choose(s.save.choices[0].index);
    const t = texts(s.save.feed);
    expect(t.indexOf('It was raining that night.')).toBeGreaterThan(-1);
    expect(t.indexOf('You found it.')).toBeGreaterThan(t.indexOf('It was raining that night.'));
    expect(s.save.clues.c_rain).toBeDefined();
    expect(s.save.queued).toBeUndefined();
  });

  it('the finale can offer a reply after the solve, and the playthrough plays it out', async () => {
    const d = await build(STORY, [evd('e1', 'c1'), evd('fin', 'c2', true)]);
    d.evidence[1] = { ...d.evidence[1], requires: { evidence: ['e1'] } };
    const r = await playthrough(d, { e1: '0', fin: '0' });
    expect(r.error).toBeUndefined();
    expect(r.session.save.finishedAt).toBeTruthy();
    expect(r.session.save.choices).toEqual([]);
    expect(texts(r.session.save.feed)).toContain('Case closed.');
  });

  it('chapter cards know their chapter, its burning question, and #date sets the in-game date', async () => {
    const d = await build(STORY, [evd('e1', 'c1'), evd('fin', 'c2', true)], { questions: { '1': 'Who opened it?', '2': 'Who was in the hall?' } });
    d.meta.chapters = 2;
    const s = await CaseSession.open(d, new MemoryStore());
    s.deliverAll();
    expect(chapterAt(s.save.feed, 0)).toBe(1);
    expect(questionOf(d, 1)).toBe('Who opened it?');
    expect(dateAt(s.save.feed, s.save.delivered, 'Friday')).toBe('Saturday 12 December');
    expect(dateAt(s.save.feed, 0, 'Friday')).toBe('Friday');
    s.choose(s.save.choices[0].index);
    s.submit('e1', '0');
    s.deliverAll();
    expect(chaptersSeen(d, s.save).map((c) => [c.chapter, c.question])).toEqual([
      [1, 'Who opened it?'],
      [2, 'Who was in the hall?'],
    ]);
    expect(checkChapters(d)).toEqual([]);
    expect(checkChapters({ ...d, questions: { '5': 'x', '1': ' ' } } as CaseDef).length).toBe(2);
  });
});

describe('albums can be hidden until a gate holds', () => {
  it('albumShown follows requires', () => {
    const save = { solved: {}, flags: [], clues: {}, delivered: 0 } as never;
    expect(albumShown({}, save)).toBe(true);
    expect(albumShown({ requires: { evidence: ['e1'] } }, save)).toBe(false);
    expect(albumShown({ requires: { evidence: ['e1'] } }, { ...(save as object), solved: { e1: 1 } } as never)).toBe(true);
  });
});
