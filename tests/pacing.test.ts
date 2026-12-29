/**
 * Human pace (docs/pacing-v5.md), the owner's rule: "Maximum of two from the other side... there should be zero
 * autoplay... the next one shouldn't appear immediately. Even before I could finish reading it."
 * Pure rules: turn-taking (mayDeliver), reading and typing time (deliveryPlan), the case checker's pacing errors
 * with knot and line, and the case.json "pacing" settings.
 */
import { describe, expect, it } from 'vitest';
import { Compiler } from 'inkjs/full';
import { buildCase } from '../src/engine/loader';
import { coreRegistry } from '../src/blocks';
import { answerHash } from '../src/engine/answers';
import type { CaseData, Entry } from '../src/engine/types';
import { checkPacing, checkPacingConfig, DEFAULT_PACING, deliveryPlan, incomingRun, mayDeliver, pacingIssues, pacingOf, readingMs, turnRole, typingMs } from '../src/engine/pacing';
import { checkCase } from '../tools/checkCase';

const reg = coreRegistry;
const cfg = DEFAULT_PACING;
const text = (t: string, speaker = 'Ann'): Entry => ({ k: 'beat', block: 'text', text: t, tags: { speaker } });
const me = (t: string): Entry => ({ k: 'beat', block: 'text', text: t, tags: { me: '' } });
const voice = (t: string): Entry => ({ k: 'beat', block: 'voice', text: t, tags: { speaker: 'Ann', voice: 'v1' } });
const photo = (t: string): Entry => ({ k: 'beat', block: 'photo', text: t, tags: { speaker: 'Ann', photo: 'p' } });
const cue = (): Entry => ({ k: 'beat', block: '', text: '', tags: { music: 'night' } });
const choice = (t: string): Entry => ({ k: 'choice', text: t });
const call = (): Entry => ({ k: 'beat', block: 'call', text: '', tags: { call: 'Ann' }, lines: [{ text: 'Hi', tags: { incall: '' } }] });

async function mini(story: string, extra: Partial<CaseData> = {}) {
  const c = new Compiler(story);
  const json = c.Compile().ToJson() as string;
  const data: CaseData = {
    format: 2,
    meta: { id: 'pace', version: 1, title: 'Pace', blurb: '', minutes: [1, 2], difficulty: 1 },
    characters: { Ann: { name: 'Ann Lee' }, Bo: { name: 'Bo Park' } },
    clues: [{ id: 'c1', title: 'C1', text: 'one' }],
    evidence: [{ id: 'e1', kind: 'code', title: 'E1', prompt: 'p', config: { length: 1 }, answerHash: '', clues: ['c1'], hints: ['a', 'b', 'c'] }],
    ...extra,
  };
  const def = await buildCase({ folder: 'pace', data, story: json, files: { 'art/p.svg': 'p.svg' }, svg: { 'art/p.svg': async () => '<svg/>' } }, coreRegistry);
  def.evidence[0].answerHash = answerHash(def.registry, 'pace', def.evidence[0], '0');
  return def;
}

describe('pacing settings (case.json "pacing")', () => {
  it('has the owner\'s defaults: 2 incoming, 230 words a minute, 1.8 s minimum', () => {
    const p = pacingOf({});
    expect(p.maxIncoming).toBe(2);
    expect(p.wpm).toBe(230);
    expect(p.minMs).toBe(1800);
    expect(p.check).toBe(true);
  });
  it('takes a case\'s own values over the defaults, and ignores bad ones', () => {
    const p = pacingOf({ pacing: { maxIncoming: 1, wpm: 180, minMs: -5 as number, check: false } });
    expect(p.maxIncoming).toBe(1);
    expect(p.wpm).toBe(180);
    expect(p.minMs).toBe(1800);
    expect(p.check).toBe(false);
  });
  it('reports unknown or out-of-range settings', () => {
    expect(checkPacingConfig({ pacing: { maxIncoming: 2 } })).toEqual([]);
    expect(checkPacingConfig({ pacing: { maxIncoming: 5 } })[0]).toMatch(/maxIncoming/);
    expect(checkPacingConfig({ pacing: { speed: 2 } })[0]).toMatch(/unknown setting/);
    expect(checkPacingConfig({ pacing: { check: 'no' } })[0]).toMatch(/true or false/);
  });
});

describe('turn-taking at runtime', () => {
  it('counts messages, photos and voice notes as incoming; the detective\'s own lines and cues not at all', () => {
    expect(turnRole(reg, text('hi'))).toBe('incoming');
    expect(turnRole(reg, voice('hi'))).toBe('action');
    expect(turnRole(reg, photo('hi'))).toBe('action');
    expect(turnRole(reg, me('hi'))).toBe('none');
    expect(turnRole(reg, cue())).toBe('none');
    expect(turnRole(reg, choice('ok'))).toBe('turn');
    expect(turnRole(reg, call())).toBe('turn');
    expect(turnRole(reg, { k: 'sys', event: 'solved', id: 'e1' } as Entry)).toBe('turn');
    expect(turnRole(reg, { k: 'beat', block: 'text', text: 'x', tags: { speaker: 'Ann', burst: '' } })).toBe('none');
  });

  it('never delivers a 3rd incoming item before the player acts', () => {
    const feed = [text('one'), text('two'), text('three')];
    expect(mayDeliver(reg, cfg, feed, 1).ok).toBe(true);
    expect(mayDeliver(reg, cfg, feed, 2)).toMatchObject({ ok: false, reason: 'turn', at: 1 });
    // A tap action (actedAt = the delivered count then) is the player's turn.
    expect(mayDeliver(reg, cfg, feed, 2, 2).ok).toBe(true);
  });

  it('a reply resets the count; cues and the detective\'s own lines don\'t add to it', () => {
    const feed = [text('one'), text('two'), choice('Go on.'), text('three'), cue(), me('me'), text('four'), text('five')];
    expect(mayDeliver(reg, cfg, feed, 3).ok).toBe(true);
    expect(mayDeliver(reg, cfg, feed, 6).ok).toBe(true);
    expect(incomingRun(reg, feed, 7).run).toBe(2);
    expect(mayDeliver(reg, cfg, feed, 7).ok).toBe(false);
  });

  it('a voice note holds the story until it is played; then a turn', () => {
    const feed = [voice('listen'), text('after')];
    expect(mayDeliver(reg, cfg, feed, 1)).toMatchObject({ ok: false, reason: 'hold', at: 0, action: 0 });
    expect(mayDeliver(reg, cfg, feed, 1, 1).ok).toBe(true);
  });

  it('points the player at the photo they can open to go on', () => {
    const feed = [photo('look'), text('see?'), text('third')];
    const g = mayDeliver(reg, cfg, feed, 2);
    expect(g).toMatchObject({ ok: false, reason: 'turn', action: 0 });
  });

  it('a call is the player\'s turn (it rings and waits for Answer)', () => {
    const feed = [text('one'), text('two'), call(), text('three'), text('four')];
    expect(mayDeliver(reg, cfg, feed, 2).ok).toBe(true); // a call isn't incoming: it rings
    expect(mayDeliver(reg, cfg, feed, 4).ok).toBe(true);
  });

  it('honours a case\'s maxIncoming', () => {
    const feed = [text('one'), text('two')];
    expect(mayDeliver(reg, pacingOf({ pacing: { maxIncoming: 1 } }), feed, 1).ok).toBe(false);
  });
});

describe('reading time and typing', () => {
  it('gives every item at least the minimum, and long ones time at 230 words a minute plus a beat', () => {
    expect(readingMs(reg, cfg, text('Ok.'))).toBe(1800);
    const long = Array.from({ length: 46 }, () => 'word').join(' '); // 46 words = 12 s at 230 wpm
    expect(readingMs(reg, cfg, text(long))).toBe(12000 + cfg.beatMs);
    expect(readingMs(reg, pacingOf({ pacing: { wpm: 115 } }), text(long))).toBe(24000 + cfg.beatMs);
  });
  it('a photo takes longer to look at; after a voice note a longer pause; after the player\'s reply a short one', () => {
    expect(readingMs(reg, cfg, photo('look'))).toBeGreaterThan(readingMs(reg, cfg, text('look')));
    expect(readingMs(reg, cfg, voice('listen'))).toBe(cfg.afterVoiceMs);
    expect(readingMs(reg, cfg, choice('Go on.'))).toBe(cfg.replyPauseMs);
    expect(readingMs(reg, cfg, cue())).toBe(0);
  });
  it('types for a time proportional to the length, within bounds', () => {
    expect(typingMs(cfg, 'Hi')).toBe(cfg.minTypingMs);
    expect(typingMs(cfg, 'x'.repeat(40))).toBeGreaterThan(typingMs(cfg, 'x'.repeat(10)));
    expect(typingMs(cfg, 'x'.repeat(2000))).toBe(cfg.maxTypingMs);
  });
  it('the next item (and its typing indicator) waits for the reading time of the last one', () => {
    const feed = [text('Hello there, detective.'), text('It is about my sister.')];
    const plan = deliveryPlan(reg, cfg, feed, 1, { mode: 'live', speed: 1, elapsed: 0 });
    expect(plan.read).toBe(readingMs(reg, cfg, feed[0]));
    expect(plan.type).toBe(typingMs(cfg, (feed[1] as { text: string }).text));
    // Time already spent reading counts.
    expect(deliveryPlan(reg, cfg, feed, 1, { mode: 'live', speed: 1, elapsed: 1000 }).read).toBe(plan.read - 1000);
    // Text speed scales everything.
    expect(deliveryPlan(reg, cfg, feed, 1, { mode: 'live', speed: 0.5, elapsed: 0 }).read).toBe(Math.round(plan.read / 2));
  });
  it('a reply to the player comes after a human pause, then typing', () => {
    const feed = [text('Will you help?'), choice('Yes. Tell me everything.'), text('Thank you. It started on Thursday.')];
    const plan = deliveryPlan(reg, cfg, feed, 2, { mode: 'live', speed: 1, elapsed: 0 });
    expect(plan.read).toBe(cfg.replyPauseMs);
    expect(plan.type).toBe(typingMs(cfg, (feed[2] as { text: string }).text));
  });
  it('skips cue-only lines when it looks back for what the player is reading', () => {
    const feed = [text('Hello there, detective.'), cue(), text('Next.')];
    expect(deliveryPlan(reg, cfg, feed, 2, { mode: 'live', speed: 1, elapsed: 0 }).read).toBe(readingMs(reg, cfg, feed[0]));
  });
  it('after a tap action only a beat is owed, except after a voice note', () => {
    const feed = [photo('Look at the door.'), text('See?')];
    expect(deliveryPlan(reg, cfg, feed, 1, { mode: 'live', speed: 1, elapsed: 0, afterAct: true }).read).toBe(cfg.beatMs * 2);
    const vf = [voice('listen to this'), text('Well?')];
    expect(deliveryPlan(reg, cfg, vf, 1, { mode: 'live', speed: 1, elapsed: 0, afterAct: true }).read).toBe(cfg.afterVoiceMs);
  });
});

describe('the case checker: turn-taking errors with knot and line', () => {
  const STORY = `
=== intro ===
One. #speaker:Ann
Two. #speaker:Ann
Three. #speaker:Ann
* [Go on.]
  Four. #speaker:Ann
  Five. #speaker:Ann
  -> DONE
* [Later.]
  Six. #speaker:Ann
  -> DONE
=== after_e1 ===
A. #speaker:Bo
Look at this. #speaker:Bo #photo:p
B. #speaker:Bo
C. #speaker:Bo
D. #speaker:Bo #burst
-> DONE
=== finale ===
Done. #title
-> END
`;
  it('reports the 3rd incoming item in a row, with its knot and story.ink line', async () => {
    const def = await mini(STORY);
    const issues = pacingIssues(def, STORY);
    expect(issues).toEqual([{ knot: 'intro', text: 'Three.', run: 3, line: 5 }]);
    const r = checkPacing(def, STORY);
    expect(r.errors).toHaveLength(1);
    expect(r.errors[0]).toMatch(/^pacing: knot "intro", story\.ink line 5: "Three\." is incoming item 3 in a row/);
  });
  it('a tap action (the photo) is a turn, and #burst opts a line out', async () => {
    const def = await mini(STORY);
    expect(pacingIssues(def).filter((i) => i.knot === 'after_e1')).toEqual([]);
  });
  it('explores every choice path', async () => {
    const s = STORY.replace('  Six. #speaker:Ann\n', '  Six. #speaker:Ann\n  Seven. #speaker:Ann\n  Eight. #speaker:Ann\n');
    const def = await mini(s);
    expect(pacingIssues(def, s).map((i) => i.text)).toEqual(['Three.', 'Eight.']);
  });
  it('a case exempt with "pacing": { "check": false } gets one warning instead of errors', async () => {
    const def = await mini(STORY, { pacing: { check: false } });
    const r = checkPacing(def);
    expect(r.errors).toEqual([]);
    expect(r.warnings).toHaveLength(1);
    expect(r.warnings[0]).toMatch(/1 place\(s\) break turn-taking/);
  });
  it('runs inside checkCase', async () => {
    const def = await mini(STORY);
    const r = await checkCase(def, { inkSource: STORY, sharedSound: () => true, sharedMusic: () => true });
    expect(r.errors.filter((e) => e.startsWith('pacing:'))).toHaveLength(1);
  });
});
