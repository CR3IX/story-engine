/**
 * The phone shell, without a browser: the app registry, routing story lines to threads and apps,
 * when a line may arrive (notifications only while the phone is on screen), the app list from case.json,
 * a case's own plug-in app, the phone checks of the case checker, and the in-game web search.
 */
import { describe, expect, it } from 'vitest';
import { Compiler } from 'inkjs/full';
import { buildCase } from '../src/engine/loader';
import { Registry } from '../src/engine/registry';
import { coreRegistry } from '../src/blocks';
import { CaseSession } from '../src/engine/session';
import { MemoryStore } from '../src/storage/saveStore';
import type { CaseData, Entry } from '../src/engine/types';
import { conversationAt, deliveryMode, routeFeed, threadOf } from '../src/phone/routing';
import { checkPhone, DEFAULT_DOCK, resolvePhone, STANDARD_APPS } from '../src/phone/config';
import { searchPages } from '../src/apps/browser/Browser';
import { loadCase } from '../tools/cases';
import { answerHash } from '../src/engine/answers';

const Dummy = () => null;

/** A tiny case built in memory: case data + an ink story. */
async function mini(story: string, extra: Partial<CaseData> = {}) {
  const c = new Compiler(story);
  const json = c.Compile().ToJson() as string;
  const data: CaseData = {
    format: 2,
    meta: { id: 'mini', version: 1, title: 'Mini', blurb: '', minutes: [1, 2], difficulty: 1 },
    characters: { Ann: { name: 'Ann Lee' }, Bo: { name: 'Bo Park' }, Cy: { name: 'Cy Moss', thread: 'team' } },
    clues: [{ id: 'c1', title: 'C1', text: 'one' }],
    evidence: [{ id: 'e1', kind: 'code', title: 'E1', prompt: 'p', config: { length: 1 }, answerHash: '', clues: ['c1'], hints: ['a', 'b', 'c'] }],
    ...extra,
  };
  const def = await buildCase({ folder: 'mini', data, story: json, files: {}, svg: {} }, coreRegistry);
  def.evidence[0].answerHash = answerHash(def.registry, 'mini', def.evidence[0], '0');
  return def;
}

const STORY = `
=== intro ===
Hello. #speaker:Ann
Hi Ann. #me
Bo here. #speaker:Bo
Team news. #speaker:Cy
Psst, just you. #speaker:Cy #thread:Bo
The room goes quiet.
Who answers? #speaker:Ann
Incoming call: Bo #call:Bo
Can you talk? #speaker:Bo #incall
* [Yes]
  Yes. #me
  Good. #speaker:Bo
- Look at this. #evidence:e1
-> DONE
=== after_e1 ===
Nice. #speaker:Ann
-> DONE
=== finale ===
Done. #title
-> END
`;

const where = (r: ReturnType<typeof routeFeed>[number]) => (r ? ('thread' in r ? `t:${r.thread}` : `a:${r.app}`) : '-');
const textOf = (e: Entry) => (e.k === 'beat' ? e.text : e.k === 'choice' ? `> ${e.text}` : `${e.event}:${e.id}`);

describe('app registry', () => {
  it('registers the standard apps in the core registry', () => {
    for (const id of STANDARD_APPS) expect(coreRegistry.app(id)?.View, id).toBeTruthy();
    expect(coreRegistry.appIds()).toEqual(expect.arrayContaining([...STANDARD_APPS]));
  });
  it('keeps a case’s apps in its own registry and refuses to replace or duplicate', () => {
    const child = new Registry(coreRegistry, 'case-x');
    child.registerApp('radio', { name: 'Radio', icon: Dummy, View: Dummy });
    expect(child.app('radio')?.name).toBe('Radio');
    expect(coreRegistry.app('radio')).toBeUndefined();
    expect(child.own().apps).toEqual(['radio']);
    expect(() => child.registerApp('radio', { name: 'R', icon: Dummy, View: Dummy })).toThrow(/twice/);
    expect(() => child.registerApp('messages', { name: 'M', icon: Dummy, View: Dummy })).toThrow(/twice/);
    expect(() => child.registerApp('Bad Id', { name: 'M', icon: Dummy, View: Dummy })).toThrow(/lower-case/);
    expect(() => child.registerApp('noview', { name: 'M', icon: Dummy } as never)).toThrow(/View/);
  });
});

describe('routing story lines to threads and apps', () => {
  it('follows #thread, then the speaker (or their thread), and lets #me and narration join the conversation', async () => {
    const def = await mini(STORY);
    const s = await CaseSession.open(def, new MemoryStore());
    const r = routeFeed(def, s.save.feed);
    const map = Object.fromEntries(s.save.feed.map((e, i) => [textOf(e), where(r[i])]));
    expect(map['Hello.']).toBe('t:Ann');
    expect(map['Hi Ann.']).toBe('t:Bo'); // #me joins the next speaker in the same step
    expect(map['Bo here.']).toBe('t:Bo');
    expect(map['Team news.']).toBe('t:team'); // characters.Cy.thread
    expect(map['Psst, just you.']).toBe('t:Bo'); // explicit #thread wins
    expect(map['The room goes quiet.']).toBe('t:Ann'); // narration joins the next line with a speaker
    expect(map['Incoming call: Bo']).toBe('a:phone'); // calls belong to the Phone app
    // The choice after a call is answered in the caller's thread.
    expect(conversationAt(def, s.save.feed, r, s.save.feed.length)).toBe('Bo');
    s.deliverAll();
    s.choose(0);
    const r2 = routeFeed(def, s.save.feed);
    const i = s.save.feed.findIndex((e) => e.k === 'choice');
    expect(where(r2[i])).toBe('t:Bo');
    // Earlier lines never move when the story grows.
    expect(r2.slice(0, r.length)).toEqual(r);
    const ev = s.save.feed.findIndex((e) => e.k === 'beat' && e.tags.evidence === 'e1');
    expect(where(r2[ev])).toBe('t:Bo');
  });

  it('sends engine events to apps and chapter cards to no thread', async () => {
    const def = await mini(STORY);
    const s = await CaseSession.open(def, new MemoryStore());
    s.deliverAll();
    s.choose(0);
    s.deliverAll();
    s.submit('e1', '0');
    const r = routeFeed(def, s.save.feed);
    const kinds = s.save.feed.map((e, i) => [textOf(e), where(r[i])]);
    expect(kinds).toContainEqual(['solved:e1', '-']);
    expect(kinds).toContainEqual(['clue:c1', 'a:notes']);
    expect(kinds).toContainEqual(['Nice.', 't:Ann']);
    const title = s.save.feed.findIndex((e) => e.k === 'beat' && e.block === 'title');
    if (title >= 0) expect(r[title]).toBeNull();
  });

  it('routes every line of every real case somewhere sensible', async () => {
    for (const id of ['blue-hour', 'velvet-room', 'quiet-vault']) {
      const def = await loadCase(id);
      const s = await CaseSession.open(def, new MemoryStore());
      const r = routeFeed(def, s.save.feed);
      s.save.feed.forEach((e, i) => {
        if (e.k === 'beat' && e.tags.speaker && !e.tags.thread && !('me' in e.tags) && !def.registry.storyBlock(e.block)?.app && def.registry.storyBlock(e.block)?.View)
          expect(threadOf(r[i]), `${id} line ${i}`).toBe(def.characters?.[e.tags.speaker]?.thread ?? e.tags.speaker);
      });
    }
  });
});

describe('delivery: notifications only while the phone is on screen', () => {
  const base = { visible: true, blocked: false, unread: 0 } as const;
  it('waits while the page is hidden or something full-screen is open', () => {
    expect(deliveryMode({ ...base, visible: false, route: { thread: 'Ann' } })).toBe('wait');
    expect(deliveryMode({ ...base, visible: false, route: { app: 'evidence' } })).toBe('wait');
    expect(deliveryMode({ ...base, visible: false, route: null })).toBe('wait');
    expect(deliveryMode({ ...base, blocked: true, route: { thread: 'Ann' } })).toBe('wait');
  });
  it('delivers live into the open thread, as a notification elsewhere, then waits for the player', () => {
    expect(deliveryMode({ ...base, route: { thread: 'Ann' }, viewing: 'Ann', unread: 3 })).toBe('live');
    expect(deliveryMode({ ...base, route: { thread: 'Ann' }, viewing: 'Bo' })).toBe('notify');
    expect(deliveryMode({ ...base, route: { thread: 'Ann' } })).toBe('notify');
    expect(deliveryMode({ ...base, route: { thread: 'Ann' }, unread: 1 })).toBe('wait');
    expect(deliveryMode({ ...base, route: { thread: 'Ann' }, unread: 1, burst: 3 })).toBe('notify');
    expect(deliveryMode({ ...base, route: { app: 'evidence' } })).toBe('notify');
    expect(deliveryMode({ ...base, route: null })).toBe('quiet');
  });
  it('sends the detective’s own line without a banner, but keeps a waiting conversation in order', () => {
    expect(deliveryMode({ ...base, route: { thread: 'Ann' }, own: true })).toBe('quiet');
    expect(deliveryMode({ ...base, route: { thread: 'Ann' }, own: true, viewing: 'Ann' })).toBe('live');
    expect(deliveryMode({ ...base, route: { thread: 'Ann' }, own: true, unread: 1 })).toBe('wait');
    expect(deliveryMode({ ...base, visible: false, route: { thread: 'Ann' }, own: true })).toBe('wait');
  });
});

describe('apps from case.json', () => {
  it('defaults to the standard apps that have something to show, with the default dock', async () => {
    const def = await mini(STORY);
    const p = resolvePhone(def);
    expect(p.apps).toEqual(['messages', 'phone', 'notes', 'evidence', 'board', 'photos', 'settings']); // no pages: no browser; no cutscenes
    expect(p.dock).toEqual(DEFAULT_DOCK.filter((a) => p.apps.includes(a)));
    expect(p.grid).toEqual(['evidence', 'board', 'photos', 'settings']);
  });
  it('takes the case’s apps, order, dock, wallpaper and clock', async () => {
    const def = await mini(STORY, { phone: { apps: ['notes', 'messages', 'settings'], dock: ['messages'], clock: '23:05', threads: { team: { name: 'Team', members: ['Cy'] } } } });
    const p = resolvePhone(def);
    expect(p.apps).toEqual(['notes', 'messages', 'settings']);
    expect(p.dock).toEqual(['messages']);
    expect(p.grid).toEqual(['notes', 'settings']);
    expect(p.clock).toBe(23 * 60 + 5);
    expect(checkPhone(def)).toEqual([]);
  });
  it('reports unknown apps, threads, links and art', async () => {
    const def = await mini(STORY.replace('Hello. #speaker:Ann', 'Hello. #speaker:Ann #thread:nobody').replace('Bo here. #speaker:Bo', 'Bo here. #speaker:Bo #link:nowhere.example'), {
      phone: { apps: ['messages', 'radio'], dock: ['phone'], wallpaper: 'missing', browser: { pages: [{ url: 'a.example', title: 'A', blocks: [{ type: 'link', url: 'b.example', text: 'B' }] }] } },
    });
    const errs = checkPhone(def).join('\n');
    expect(errs).toMatch(/unknown app "radio"/);
    expect(errs).toMatch(/phone.dock: "phone" is not in phone.apps/);
    expect(errs).toMatch(/wallpaper: art "missing"/);
    expect(errs).toMatch(/#thread:nobody/);
    expect(errs).toMatch(/no page "nowhere.example"/);
    expect(errs).toMatch(/no page "b.example"/);
  });
  it('The Blue Hour configures its phone with content only', async () => {
    const def = await loadCase('blue-hour');
    const p = resolvePhone(def);
    expect(p.apps).toContain('browser');
    expect(p.wallpaper).toBeTruthy();
    expect(p.threads.ashgrove.members).toContain('Felix');
    expect(checkPhone(def)).toEqual([]);
  });
});

describe('a case’s own app (plug-in)', () => {
  it('The Quiet Vault adds a Cameras app through plugins.tsx and lists it in case.json', async () => {
    const vault = await loadCase('quiet-vault');
    const velvet = await loadCase('velvet-room');
    expect(vault.registry.own().apps).toEqual(['cams']);
    expect(vault.registry.app('cams')?.name).toBe('Cameras');
    expect(velvet.registry.app('cams')).toBeUndefined();
    expect(resolvePhone(vault).dock).toContain('cams');
    expect(checkPhone(vault)).toEqual([]);
    // Another case naming it fails the check: the app belongs to the case that registered it.
    expect(checkPhone({ ...velvet, phone: { apps: ['cams'] } })).toEqual([expect.stringMatching(/unknown app "cams"/)]);
  });
});

describe('in-game web search', () => {
  it('finds indexed pages by every word, title matches first, and never unindexed pages', async () => {
    const def = await loadCase('blue-hour');
    const pages = def.phone!.browser!.pages;
    const r = searchPages(pages, 'Brandt blue hour');
    expect(r.length).toBeGreaterThan(1);
    expect(r[0].title).toMatch(/Blue Hour/);
    expect(searchPages(pages, 'zzzz')).toEqual([]);
    expect(searchPages([{ ...pages[0], indexed: false }], pages[0].title)).toEqual([]);
  });
});

describe('phone.icons and contacts', () => {
  it('puts case art on an app icon, and reports unknown apps or art', async () => {
    const def = await mini(STORY, { phone: { icons: { notes: 'nope', nosuchapp: 'nope' } } });
    const errs = checkPhone(def).join('\n');
    expect(errs).toMatch(/phone.icons: unknown app "nosuchapp"/);
    expect(errs).toMatch(/icons.notes: art "nope" not found/);
    def.assets.art.nope = '<svg xmlns="http://www.w3.org/2000/svg"/>';
    expect(resolvePhone(def).icons.notes).toBe(def.assets.art.nope);
  });
});
