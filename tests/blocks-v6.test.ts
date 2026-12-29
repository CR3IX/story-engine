/**
 * Blocks v6 (docs/blocks-v6.md, from the owner's call on Dec 29, 2026): the social app's data, ambient threads,
 * the recap card, tone choices and the checker's lived-in / hook / clean-ending rules. All pure: no browser.
 */
import { describe, expect, it } from 'vitest';
import { Compiler } from 'inkjs/full';
import { buildCase } from '../src/engine/loader';
import { coreRegistry } from '../src/blocks';
import { CaseSession } from '../src/engine/session';
import { MemoryStore } from '../src/storage/saveStore';
import type { CaseData, CaseDef, Entry } from '../src/engine/types';
import { answerHash } from '../src/engine/answers';
import { conversationAt, deliveryMode, routeFeed, threadOf } from '../src/phone/routing';
import { defaultApps } from '../src/phone/config';
import { DEFAULT_PACING, deliveryPlan, mayDeliver, pacingIssues, pacingOf, turnRole } from '../src/engine/pacing';
import { isAmbient, withAmbient } from '../src/engine/ambient';
import { applyTone, moodClass, parseTone, toneDelay, toneVars } from '../src/engine/tone';
import { recapLine, recapOf, shouldRecap, checkRecapConfig } from '../src/engine/recap';
import { checkSocial, postEvidence, profilePosts, visiblePosts, visibleStories } from '../src/engine/social';
import { checkV6 } from '../src/engine/checksV6';
import { scanTags } from '../src/story/storyRunner';
import { checkCase } from '../tools/checkCase';
import { loadCase, loadSolutions } from '../tools/cases';

async function mini(story: string, extra: Partial<CaseData> = {}): Promise<CaseDef> {
  const c = new Compiler(story);
  const json = c.Compile().ToJson() as string;
  if (c.errors.length) throw new Error(c.errors.join('\n'));
  const data: CaseData = {
    format: 2,
    meta: { id: 'mini', version: 1, title: 'Mini', blurb: '', minutes: [1, 2], difficulty: 1 },
    characters: { Ann: { name: 'Ann Lee' }, Bo: { name: 'Bo Park' }, Lena: { name: 'Lena' } },
    clues: [{ id: 'c1', title: 'C1', text: 'one', fact: 'The tin was by the door.' }],
    evidence: [{ id: 'e1', kind: 'code', title: 'E1', prompt: 'p', config: { length: 1 }, answerHash: '', clues: ['c1'], hints: ['a', 'b', 'c'], final: true }],
    phone: { threads: { cake: { name: 'Cake', members: ['Lena'], ambient: true } } },
    ...extra,
  };
  const def = await buildCase({ folder: 'mini', data, story: json, files: {}, svg: { 'art/pic.svg': async () => '<svg/>' } }, coreRegistry);
  def.evidence[0].answerHash = answerHash(def.registry, 'mini', def.evidence[0], '0');
  return def;
}

const textOf = (e: Entry) => (e.k === 'beat' ? e.text : e.k === 'choice' ? `> ${e.text}` : `${e.event}:${e.id}`);

/* ------------------------------------------------------------------ ambient */

const AMBIENT_STORY = `
=== intro ===
Hello. #speaker:Ann
Lemon or chocolate? #speaker:Lena #thread:cake
Are you there? #speaker:Ann
Chocolate. #speaker:Lena #thread:cake
* [Yes.]
  Good. #speaker:Ann
- -> DONE
=== finale ===
Case closed. #title
-> END
`;

describe('ambient threads', () => {
  it('stamps #ambient on lines of a thread marked ambient, and on #ambient lines', async () => {
    const def = await mini(AMBIENT_STORY);
    expect(withAmbient(def, { speaker: 'Lena', thread: 'cake' })).toHaveProperty('ambient');
    expect(withAmbient(def, { speaker: 'Ann' })).not.toHaveProperty('ambient');
    expect(withAmbient(def, { speaker: 'Ann', ambient: '' })).toHaveProperty('ambient');
    const s = await CaseSession.open(def, new MemoryStore());
    const amb = s.save.feed.filter(isAmbient).map(textOf);
    expect(amb).toEqual(['Lemon or chocolate?', 'Chocolate.']);
  });

  it('never counts toward turn-taking, so the story keeps its two incoming items', async () => {
    const def = await mini(AMBIENT_STORY);
    const s = await CaseSession.open(def, new MemoryStore());
    const reg = def.registry;
    for (const e of s.save.feed.filter(isAmbient)) expect(turnRole(reg, e)).toBe('none');
    // Ann, (ambient), Ann, (ambient): two incoming, nothing waits.
    for (let i = 0; i <= s.save.feed.length; i++) expect(mayDeliver(reg, pacingOf(def), s.save.feed, i).ok, `at ${i}`).toBe(true);
    expect(pacingIssues(def)).toEqual([]);
  });

  it('never becomes the conversation: replies go back to the story thread', async () => {
    const def = await mini(AMBIENT_STORY);
    const s = await CaseSession.open(def, new MemoryStore());
    const r = routeFeed(def, s.save.feed);
    expect(s.save.feed.map((e, i) => `${textOf(e)}@${threadOf(r[i])}`)).toEqual(['Hello.@Ann', 'Lemon or chocolate?@cake', 'Are you there?@Ann', 'Chocolate.@cake']);
    expect(conversationAt(def, s.save.feed, r, s.save.feed.length)).toBe('Ann');
  });

  it('arrives quietly: no banner, never waits for its thread to be opened, a soft gap', async () => {
    const route = { thread: 'cake' };
    expect(deliveryMode({ visible: true, blocked: false, route, unread: 3, ambient: true })).toBe('quiet');
    expect(deliveryMode({ visible: true, blocked: false, route, unread: 3, viewing: 'cake', ambient: true })).toBe('live');
    expect(deliveryMode({ visible: false, blocked: false, route, unread: 0, ambient: true })).toBe('wait');
    const def = await mini(AMBIENT_STORY);
    const s = await CaseSession.open(def, new MemoryStore());
    const plan = deliveryPlan(def.registry, pacingOf(def), s.save.feed, 1, { mode: 'quiet', speed: 1, elapsed: 0 });
    expect(plan).toEqual({ read: DEFAULT_PACING.ambientMs, type: 0 });
  });

  it('may arrive while a voice note waits to be played (it never interrupts)', async () => {
    const def = await mini(AMBIENT_STORY);
    const feed: Entry[] = [
      { k: 'beat', block: 'voice', text: 'Listen.', tags: { speaker: 'Ann', voice: 'x' } },
      { k: 'beat', block: 'text', text: 'Cake?', tags: { speaker: 'Lena', thread: 'cake', ambient: '' } },
      { k: 'beat', block: 'text', text: 'Next.', tags: { speaker: 'Ann' } },
    ];
    expect(mayDeliver(def.registry, pacingOf(def), feed, 1).ok).toBe(true);
    expect(mayDeliver(def.registry, pacingOf(def), feed, 2)).toMatchObject({ ok: false, reason: 'hold' });
  });
});

/* ------------------------------------------------------------------ tone */

const TONE_STORY = `
VAR tone_Bo = 0
=== intro ===
Hi. #speaker:Bo
* [Be kind. #tone:Bo+1]
* [Be harsh.] #tone:Bo-2
- {tone_Bo < 0:Fine.|Thank you.} #speaker:Bo
Look at this. #speaker:Bo #evidence:e1
-> DONE
=== finale ===
Case closed. #title
-> END
`;

describe('tone choices', () => {
  it('parses #tone values and names the ink variables', () => {
    expect(parseTone('Daniel+1 Agnes-2 Bo')).toEqual([{ name: 'Daniel', delta: 1 }, { name: 'Agnes', delta: -2 }, { name: 'Bo', delta: 1 }]);
    expect(toneVars('Daniel')).toEqual(['tone_Daniel', 'tone_daniel']);
  });

  it('clamps to the range', async () => {
    const def = await mini(TONE_STORY, { tone: { range: [-2, 2] } });
    const save = { tone: {} } as never as Parameters<typeof applyTone>[1];
    applyTone(def, save, { tone: 'Bo+5' });
    expect(save.tone).toEqual({ Bo: 2 });
    applyTone(def, save, { tone: 'Bo-9' });
    expect(save.tone).toEqual({ Bo: -2 });
  });

  it('a choice tag moves the attitude before the next lines, which branch on tone_<Name>', async () => {
    const def = await mini(TONE_STORY);
    const kind = await CaseSession.open(def, new MemoryStore());
    kind.choose(0);
    expect(kind.save.tone).toEqual({ Bo: 1 });
    expect(kind.save.feed.map(textOf)).toContain('Thank you.');
    const harsh = await CaseSession.open(def, new MemoryStore());
    harsh.choose(1);
    expect(harsh.save.tone).toEqual({ Bo: -2 });
    expect(harsh.save.feed.map(textOf)).toContain('Fine.');
  });

  it('stamps a cold or warm mood on the character\'s lines: slower or quicker replies, a faint bubble edge', async () => {
    const def = await mini(TONE_STORY, { tone: { cold: { delay: 1.6 }, warm: { delay: 0.85 } } });
    const s = await CaseSession.open(def, new MemoryStore());
    s.choose(1);
    const line = s.save.feed.find((e) => e.k === 'beat' && e.text === 'Look at this.')!;
    expect(line.k === 'beat' && line.tags.mood).toBe('cold');
    expect(toneDelay(def, line)).toBe(1.6);
    expect(moodClass(def, line)).toBe('mood-cold');
    expect(toneDelay(def, s.save.feed[0])).toBe(1);
  });

  it('the checker fails tone that gates evidence or the ending', async () => {
    const ok = await mini(TONE_STORY);
    expect(checkV6(ok).errors).toEqual([]);
    const gated = await mini(TONE_STORY.replace('Look at this. #speaker:Bo #evidence:e1', '{tone_Bo > 0:Look at this. #speaker:Bo #evidence:e1}'));
    expect(checkV6(gated).errors.join('\n')).toMatch(/tone: knot "intro" hands over different things.*evidence e1/);
    const unknown = await mini(TONE_STORY.replace('#tone:Bo+1', '#tone:Zed+1'));
    expect(checkV6(unknown).errors.join('\n')).toMatch(/"Zed" is not in "characters"/);
  });
});

/* ------------------------------------------------------------------ recap */

describe('the recap card', () => {
  const STORY = `
=== intro ===
Hello. #speaker:Ann #recap:Ann found the tin.
Look. #speaker:Ann #evidence:e1
-> DONE
=== finale ===
Case closed. #title
-> END
`;
  it('shows the latest #recap the player has seen, or the last solve\'s fact', async () => {
    const def = await mini(STORY.replace('#evidence:e1', '#evidence:e1').replace('final: true', ''), { evidence: [{ id: 'e1', kind: 'code', title: 'E1', prompt: 'p', config: { length: 1 }, answerHash: '', clues: ['c1'], hints: ['a', 'b', 'c'] }] });
    def.evidence[0].answerHash = answerHash(def.registry, 'mini', def.evidence[0], '0');
    const s = await CaseSession.open(def, new MemoryStore());
    expect(recapLine(def, s.save)).toBeUndefined(); // nothing seen yet
    s.deliverAll();
    expect(recapLine(def, s.save)).toBe('Ann found the tin.');
    s.submit('e1', '0');
    s.deliverAll();
    expect(recapLine(def, s.save)).toBe('The tin was by the door.');
  });

  it('shows after the configured break, or on a new session when asked; never before the story or after the end', async () => {
    const def = await mini(STORY);
    const s = await CaseSession.open(def, new MemoryStore());
    expect(shouldRecap(def, s.save, { away: 60 * 60000, fresh: true })).toBe(false); // nothing delivered
    s.deliverAll();
    expect(shouldRecap(def, s.save, { away: 5 * 60000, fresh: false })).toBe(false);
    expect(shouldRecap(def, s.save, { away: 21 * 60000, fresh: false })).toBe(true);
    expect(shouldRecap({ ...def, recap: { after: 5 } }, s.save, { away: 6 * 60000, fresh: false })).toBe(true);
    expect(shouldRecap({ ...def, recap: { newSession: true } }, s.save, { away: 1000, fresh: true })).toBe(true);
    expect(shouldRecap({ ...def, recap: false }, s.save, { away: 1e9, fresh: true })).toBe(false);
    expect(shouldRecap(def, { ...s.save, finishedAt: 1 }, { away: 1e9, fresh: true })).toBe(false);
    expect(recapOf(def)).toMatchObject({ on: true, afterMs: 20 * 60000, kicker: 'Where you left off' });
    expect(checkRecapConfig({ recap: { after: -1, color: 'x' } as never })).toHaveLength(2);
  });
});

/* ------------------------------------------------------------------ social */

const SOCIAL: CaseData['social'] = {
  accounts: { 'ann.lee': { name: 'Ann Lee', character: 'Ann' }, bo: { name: 'Bo Park' } },
  posts: [
    { id: 'p1', account: 'ann.lee', photo: 'pic', caption: 'Look.', evidence: 'e1', hidden: true, tags: ['bo'] },
    { id: 'p2', account: 'bo', caption: 'Cake on Monday.', ambient: true },
    { id: 'p3', account: 'bo', caption: 'Later.', after: 'flag:late' },
  ],
  stories: [
    { id: 's1', account: 'bo', text: 'Tonight.', until: 'evidence:e1' },
    { id: 's2', account: 'ann.lee', text: 'Short.', hidden: true, minutes: 30 },
  ],
};

const SOCIAL_STORY = `
=== intro ===
Hello. #speaker:Ann
See what I posted. #speaker:Ann #share:p1 #story:s2
-> DONE
=== finale ===
Case closed. #title
-> END
`;

describe('the social app', () => {
  it('shows posts from the start, reveals hidden ones when their line arrives, and honours gates', async () => {
    const def = await mini(SOCIAL_STORY, { social: SOCIAL });
    const s = await CaseSession.open(def, new MemoryStore());
    expect(visiblePosts(def, s.save).map((p) => p.id)).toEqual(['p2']);
    s.deliverAll();
    expect(visiblePosts(def, s.save).map((p) => [p.id, p.at])).toEqual([['p1', 1], ['p2', -1]]);
    s.save.flags.push('late');
    expect(visiblePosts(def, s.save).map((p) => p.id)).toEqual(['p1', 'p2', 'p3']);
    expect(profilePosts(def, s.save, 'bo').tagged.map((p) => p.id)).toEqual(['p1']);
  });

  it('a post presents evidence: revealing it hands the evidence over', async () => {
    const def = await mini(SOCIAL_STORY, { social: SOCIAL });
    const s = await CaseSession.open(def, new MemoryStore());
    expect(postEvidence(def, SOCIAL!.posts![0])?.id).toBe('e1');
    expect(s.save.found.e1).toBe(1);
  });

  it('stories expire: when their gate holds, or minutes after they showed', async () => {
    const def = await mini(SOCIAL_STORY, { social: SOCIAL });
    const s = await CaseSession.open(def, new MemoryStore());
    s.deliverAll();
    expect(visibleStories(def, s.save).map((x) => x.id)).toEqual(['s1', 's2']);
    expect(visibleStories(def, s.save, () => 31).map((x) => x.id)).toEqual(['s1']);
    s.submit('e1', '0');
    expect(visibleStories(def, s.save).map((x) => x.id)).toEqual(['s2']);
  });

  it('is a standard app only when the case has social content; the checker reads its data and tags', async () => {
    const def = await mini(SOCIAL_STORY, { social: SOCIAL });
    expect(defaultApps(def)).toContain('social');
    expect(defaultApps(await mini(AMBIENT_STORY))).not.toContain('social');
    expect(checkSocial(def, scanTags(def.story))).toEqual([]);
    const bad = await mini(SOCIAL_STORY.replace('#story:s2', '#story:nope'), {
      social: { accounts: { 'Bad Handle': { name: '' } }, posts: [{ id: 'p1', account: 'ghost', photo: 'nope', evidence: 'zz' }] },
    });
    const errs = checkSocial(bad, scanTags(bad.story)).join('\n');
    for (const m of [/handle is lower-case/, /needs a name/, /no account "ghost"/, /art "nope"/, /no evidence "zz"/, /#story:nope: no story "nope"/]) expect(errs).toMatch(m);
    const none = await mini(SOCIAL_STORY);
    expect(checkSocial(none, scanTags(none.story)).join('\n')).toMatch(/the case has no "social"/);
  });
});

/* ------------------------------------------------------------------ checker advice */

describe('the checker: lived-in, hook, clean ending', () => {
  it('warns when a case has no ambient content', async () => {
    const bare = await mini(TONE_STORY, { phone: {} });
    expect(checkV6(bare).warnings.join('\n')).toMatch(/^lived-in:/m);
    expect(checkV6(await mini(AMBIENT_STORY)).warnings.filter((w) => w.startsWith('lived-in'))).toEqual([]);
    expect(checkV6(await mini(TONE_STORY, { phone: {}, social: { accounts: { bo: { name: 'Bo' } }, posts: [{ id: 'p', account: 'bo', caption: 'Rain.', ambient: true }] } })).warnings.filter((w) => w.startsWith('lived-in'))).toEqual([]);
  });

  it('warns when the first "wait, that\'s wrong" moment comes after about two minutes', async () => {
    const long = Array.from({ length: 40 }, (_, i) => `This is a long line of reading number ${i}, with quite a few words in it to read slowly. #speaker:Ann`).join('\n');
    const slow = await mini(`=== intro ===\n${long}\nLook. #speaker:Ann #evidence:e1\n-> DONE\n=== finale ===\nDone. #title\n-> END\n`);
    expect(checkV6(slow).warnings.join('\n')).toMatch(/^hook: the first "wait, that's wrong" moment comes after about \d+ s/m);
    expect(checkV6(await mini(TONE_STORY)).warnings.filter((w) => w.startsWith('hook'))).toEqual([]);
    const none = await mini(`=== intro ===\nHello. #speaker:Ann\n-> DONE\n=== finale ===\nDone. #title\n-> END\n`);
    expect(checkV6(none).warnings.join('\n')).toMatch(/^hook: the intro hands the player nothing/m);
  });

  it('warns when the story after the final solve sets up a new mystery', async () => {
    const story = (fin: string) => `${TONE_STORY.split('=== finale ===')[0]}=== finale ===\n${fin}\n-> END\n`;
    expect(checkV6(await mini(story('Case closed. #title\nThank you. #speaker:Bo'))).warnings.filter((w) => w.startsWith('ending'))).toEqual([]);
    const cliff = checkV6(await mini(story('Case closed. #title\nWho sent this, then? #speaker:Bo\nUnknown caller #call:Ann\nIt is not over. #incall\nOne more thing. #speaker:Bo #lead:x'))).warnings.join('\n');
    expect(cliff).toMatch(/ending: after the final solve it gives a new lead/);
    expect(cliff).toMatch(/someone new turns up \(Ann\)/);
    expect(cliff).toMatch(/reads like a cliffhanger \("One more thing\."\)/);
    expect(checkV6(await mini(story('Case closed. #title\nBut who was he really? #speaker:Bo'))).warnings.join('\n')).toMatch(/ends on a question/);
  });
});

/* ------------------------------------------------------------------ the demo */

describe('the kinds demo shows every v6 block', () => {
  it('has social, an ambient thread, tone and recap, and checks clean', async () => {
    const def = await loadCase('kinds-demo');
    expect(def.social?.posts?.length).toBeGreaterThan(0);
    expect(def.phone?.apps).toContain('social');
    expect(Object.values(def.phone?.threads ?? {}).some((t) => t.ambient)).toBe(true);
    const r = await checkCase(def, { solutions: loadSolutions('kinds-demo'), sharedMusic: () => true });
    expect(r.errors.filter((e) => !e.startsWith('pacing:'))).toEqual([]);
    expect(r.warnings.filter((w) => /^(lived-in|hook|ending|recap|tone):/.test(w))).toEqual([]);
  });
});
