/**
 * One player playing one case: ties the pure runtime, the ink story, the block registry and a SaveStore.
 * The story appends entries to the feed at once; the UI delivers them one at a time (save.delivered).
 * UI subscribes and re-renders on every change.
 */
import type { Beat, CaseDef, CaseSave, Entry, EvidenceDef } from './types';
import { applySolve, autoUnlock, chapterInfo, chapterOf, evidenceById, gateHolds, giveClue, giveTerm, newSave, openedRecord, revealHint } from './runtime';
import { isCorrect } from './answers';
import { afterMiss, lockedFor, type Lockout } from './guard';
import { claimBlock } from './pacing';
import { StoryRunner, type StoryStep } from '../story/storyRunner';
import { doorOf, giveLead, presentedOnPhoto, reachPresentations } from './visual';
import { migrate, type SaveStore } from '../storage/saveStore';
import { withAmbient } from './ambient';
import { applyTone, withMood } from './tone';
import { reachSocial, socialLineFound } from './social';

export interface SubmitResult {
  correct: boolean;
  opened: string[];
  /** Set when the answer was refused because the evidence is locked out (ms left). */
  lockedFor?: number;
}

/** Tags the engine itself acts on when a line arrives (on top of whatever block renders it). */
export const ENGINE_TAGS = { evidence: 'evidence', clue: 'clue', cutscene: 'cutscene', term: 'term', chapter: 'chapter', lead: 'lead' } as const;

/** Evidence that opens by itself (requires hold), and presented evidence the player can now walk up to. */
function unlockAll(def: CaseDef, save: CaseSave): string[] {
  const opened = autoUnlock(def, save);
  reachPresentations(def, save);
  reachSocial(def, save); // blocks v6: a post on show presents its evidence
  return opened;
}

export class CaseSession {
  save: CaseSave;
  private story: StoryRunner;
  private listeners = new Set<() => void>();
  private persistTimer: ReturnType<typeof setTimeout> | undefined;
  /** The open collecting entry (e.g. a call gathering its #incall lines) while absorbing. */
  private collector: (Entry & { k: 'beat' }) | null = null;
  /** The clock lockouts run on (tests replace it). */
  now: () => number = () => Date.now();

  private constructor(readonly def: CaseDef, save: CaseSave, private store: SaveStore) {
    this.save = save;
    // A save that stopped at a chapter this build now releases may hold ink state from the older story;
    // if that state no longer loads, the story restarts its state (the feed and the engine state stay).
    const resumable = !!save.awaiting && save.awaiting.chapter <= chapterInfo(def).released;
    try {
      this.story = new StoryRunner(def.story, this.host(), save.ink);
    } catch (e) {
      if (!resumable) throw e;
      this.story = new StoryRunner(def.story, this.host());
    }
  }

  static async open(def: CaseDef, store: SaveStore, vars: Record<string, string> = {}): Promise<CaseSession> {
    let save = migrate(await store.get(def.meta.id));
    // A case whose evidence changed shape starts fresh rather than breaking.
    if (save && save.caseVersion !== def.meta.version) save = undefined;
    const fresh = !save;
    const session = new CaseSession(def, save ?? newSave(def), store);
    if (fresh) {
      for (const [k, v] of Object.entries(vars)) session.story.setVar(k, v);
      // The case's opening cutscene plays before the first line (a #cutscene entry at the top of the feed).
      const open = def.openingCutscene;
      if (open) session.save.feed.push({ k: 'beat', block: ENGINE_TAGS.cutscene, text: def.cutscenes?.[open]?.title ?? '', tags: { [ENGINE_TAGS.cutscene]: open } });
      session.absorb(session.story.run('intro'));
      unlockAll(def, session.save);
      await session.persist();
    } else if (session.resumeRelease(vars)) {
      await session.persist();
    }
    return session;
  }

  /**
   * A save that reached a release stop ("Chapter 2 coming soon") carries over once a build releases that
   * chapter: the story goes on from knot `chapter_<n>`. Returns whether it resumed.
   */
  private resumeRelease(vars: Record<string, string>): boolean {
    const a = this.save.awaiting;
    if (!a || a.chapter > chapterInfo(this.def).released) return false;
    delete this.save.awaiting;
    for (const [k, v] of Object.entries(vars)) this.story.setVar(k, v);
    this.collector = null;
    this.absorb(this.story.run(`chapter_${a.chapter}`));
    unlockAll(this.def, this.save);
    this.save = { ...this.save };
    return true;
  }

  private host() {
    return {
      give: (c: string) => giveClue(this.save, c, this.save.feed.length),
      flag: (f: string) => {
        if (!this.save.flags.includes(f)) this.save.flags.push(f);
      },
      solved: (id: string) => !!this.save.solved[id],
      has: (c: string) => this.save.clues[c] !== undefined,
      // Blocks v6: #tone:<Name>+1 on a choice or a line moves that character's attitude (mirrored into ink at once).
      tags: (t: Record<string, string>) => void applyTone(this.def, this.save, t, (n, v) => this.story.setVar(n, v)),
    };
  }

  subscribe(fn: () => void) {
    this.listeners.add(fn);
    return () => this.listeners.delete(fn);
  }

  private changed() {
    this.save.updatedAt = Date.now();
    this.save = { ...this.save };
    this.listeners.forEach((l) => l());
    clearTimeout(this.persistTimer);
    this.persistTimer = setTimeout(() => void this.persist(), 250);
  }

  async persist() {
    clearTimeout(this.persistTimer);
    this.save.ink = this.story.save();
    await this.store.put(this.save);
  }

  /** Turns story beats into feed entries, using the registry to decide which block claims each line. */
  private absorb(step: StoryStep) {
    const reg = this.def.registry;
    for (const beat of step.beats) {
      const keys = Object.keys(beat.tags);
      if (this.collector) {
        const c = reg.storyBlock(this.collector.block)?.collect;
        if (c && c in beat.tags) {
          const child: Beat = { text: beat.text, tags: { ...beat.tags } };
          this.collector.lines!.push(child);
          this.engineTags(child, this.save.feed.indexOf(this.collector));
          continue;
        }
        this.collector = null;
      }
      const block = claimBlock(reg, beat.tags);
      const hasCue = keys.some((k) => reg.storyBlock(k)?.kind === 'cue');
      if (!block && !beat.text && !hasCue && !keys.some((k) => k in ENGINE_TAGS)) continue;
      // Blocks v6: lines of ambient threads carry #ambient; a cold or warm character's lines carry #mood.
      const tags = withMood(this.def, this.save, withAmbient(this.def, beat.tags));
      const entry: Entry & { k: 'beat' } = { k: 'beat', block: block || (beat.text ? 'text' : ''), text: beat.text, tags };
      const def = block ? reg.storyBlock(block) : undefined;
      if (def?.collect) {
        entry.lines = [];
        // A tag-only #call line merges into the first collected line (ink attaches tags to the next line).
        if (def.collect in beat.tags) {
          const { [block]: head, ...rest } = beat.tags;
          entry.text = '';
          entry.tags = { [block]: head };
          entry.lines.push({ text: beat.text, tags: rest });
        }
        this.collector = entry;
      }
      this.save.feed.push(entry);
      const at = this.save.feed.length - 1;
      this.engineTags(entry, at);
      for (const l of entry.lines ?? []) this.engineTags(l, at);
    }
    this.save.choices = step.choices;
  }

  /** Engine semantics of a line: #evidence hands evidence over, #clue gives a clue. */
  private engineTags(beat: Beat, at: number) {
    const ev = beat.tags[ENGINE_TAGS.evidence];
    if (ev && this.save.found[ev] === undefined) this.save.found[ev] = at;
    const clue = beat.tags[ENGINE_TAGS.clue];
    if (clue) for (const c of clue.split(/[\s,]+/).filter(Boolean)) giveClue(this.save, c, at);
    const term = beat.tags[ENGINE_TAGS.term];
    if (term) for (const t of term.split(/[\s,]+/).filter(Boolean)) giveTerm(this.save, t, at);
    // #lead:<id>: a pointer to where to look next (Notes > Open leads, a badge on the app it points to).
    const lead = beat.tags[ENGINE_TAGS.lead];
    if (lead) for (const l of lead.split(/[\s,]+/).filter(Boolean)) giveLead(this.save, l, at);
    // A photo that carries a visual evidence item (presentation.photo) hands it over when it arrives.
    // Blocks v6: #post / #share reveal a social post; the evidence it presents is handed over with it.
    socialLineFound(this.def, this.save, beat.tags, at);
    const pic = beat.tags.photo ?? beat.tags.doc;
    if (pic) for (const e of presentedOnPhoto(this.def, pic)) if (this.save.found[e.id] === undefined) this.save.found[e.id] = at;
    // #chapter:<n> for a chapter this build doesn't release yet is the release stop.
    const ch = chapterOf(beat.tags);
    if (ch > chapterInfo(this.def).released && !this.save.awaiting) this.save.awaiting = { chapter: ch, at };
  }

  /** Shows the next `n` feed entries to the player. */
  deliver(n = 1) {
    const next = Math.min(this.save.feed.length, this.save.delivered + n);
    if (next === this.save.delivered) return;
    for (const e of this.save.feed.slice(this.save.delivered, next)) {
      if (e.k === 'beat' && e.tags[ENGINE_TAGS.cutscene]) this.noteCutscene(e.tags[ENGINE_TAGS.cutscene]);
    }
    this.save.delivered = next;
    this.changed();
  }

  deliverAll() {
    this.deliver(this.save.feed.length);
  }

  get waiting() {
    return this.save.feed.length - this.save.delivered;
  }

  private noteCutscene(id: string) {
    const list = this.save.cutscenes ?? [];
    if (!list.includes(id)) this.save.cutscenes = [...list, id];
  }

  /** Records that a cutscene was seen (delivering a #cutscene line does this by itself). */
  recordCutscene(id: string) {
    if (this.save.cutscenes?.includes(id)) return;
    this.noteCutscene(id);
    this.changed();
  }

  /** Records how a takeover (e.g. a call) ended: "answered", "declined"... */
  setTakeover(index: number, outcome: string) {
    if (this.save.takeovers[index] === outcome) return;
    this.save.takeovers = { ...this.save.takeovers, [index]: outcome };
    this.changed();
  }

  /** Stores UI shell state (e.g. the phone's read markers) in the save. `quiet` skips listeners (no re-render). */
  setShell(key: string, value: unknown, quiet = false) {
    this.save.shell = { ...(this.save.shell ?? {}), [key]: value };
    if (quiet) {
      clearTimeout(this.persistTimer);
      this.persistTimer = setTimeout(() => void this.persist(), 1000);
      return;
    }
    this.changed();
  }

  choose(index: number) {
    const text = this.save.choices.find((c) => c.index === index)?.text ?? '';
    this.save.feed.push({ k: 'choice', text });
    this.save.delivered = Math.max(this.save.delivered, this.save.feed.length);
    this.collector = null;
    const step = this.story.choose(index);
    // Ink often repeats the chosen words as the detective's own line; the choice already shows them.
    const first = step.beats[0];
    if (first && 'me' in first.tags && first.text.trim() === text.trim()) step.beats.shift();
    this.absorb(step);
    this.runQueued();
    unlockAll(this.def, this.save);
    this.changed();
  }

  /** Once the conversation has no reply open, the knots a solve owed (see submit) run in order. */
  private runQueued() {
    while (!this.save.choices.length && this.save.queued?.length) {
      const [knot, ...rest] = this.save.queued;
      this.save.queued = rest.length ? rest : undefined;
      this.collector = null;
      this.absorb(this.story.run(knot));
    }
  }

  evidence(id: string): EvidenceDef {
    return evidenceById(this.def, id);
  }

  markSeen(id: string) {
    if (this.save.seen[id]) return;
    this.save.seen[id] = true;
    this.changed();
  }

  setDraft(id: string, draft: unknown) {
    this.save.drafts[id] = draft;
    this.changed();
  }

  /** The kind's anti-brute-force rule for this evidence, if any. */
  lockout(id: string): Lockout | undefined {
    const ev = this.evidence(id);
    return this.def.registry.evidenceKind(ev.kind)?.logic.lockout?.(ev.config);
  }

  /** Milliseconds this evidence stays locked out (0: answers are taken). */
  lockedFor(id: string): number {
    return lockedFor(this.save.guard?.[id], this.now());
  }

  /** Records a wrong check that isn't a full answer (e.g. a case-file group): a mistake, and a step toward a lockout. */
  miss(id: string) {
    this.save.mistakes[id] = (this.save.mistakes[id] ?? 0) + 1;
    this.save.guard = { ...(this.save.guard ?? {}), [id]: afterMiss(this.save.guard?.[id], this.lockout(id), this.now()) };
    this.changed();
  }

  /** Whether an answer is right, without recording anything (e.g. whether an opened record is the key one). */
  check(id: string, answer: unknown): boolean {
    return isCorrect(this.def.registry, this.def.meta.id, this.evidence(id), answer);
  }

  submit(id: string, answer: unknown): SubmitResult {
    const ev = this.evidence(id);
    if (this.save.solved[id]) return { correct: true, opened: [] };
    const wait = this.lockedFor(id);
    if (wait > 0) return { correct: false, opened: [], lockedFor: wait };
    if (!isCorrect(this.def.registry, this.def.meta.id, ev, answer)) {
      this.miss(id);
      return { correct: false, opened: [], lockedFor: this.lockedFor(id) || undefined };
    }
    if (this.save.guard?.[id]) {
      const { [id]: _, ...rest } = this.save.guard;
      this.save.guard = rest;
    }
    // Feed order: solved, new clues, the story's reaction, then anything that opened.
    applySolve(this.def, this.save, ev, answer);
    // The door may hand over leads at once (shown in Notes > Open leads and as a badge on their app).
    for (const l of doorOf(this.def, ev).leads) giveLead(this.save, l, -1);
    // A reply still open (the player hasn't answered yet): the story's reaction waits until that conversation
    // ends, instead of jumping away and dropping the choice (and every line after it).
    const knot = ev.final ? 'finale' : `after_${id}`;
    if (this.save.choices.length) this.save.queued = [...(this.save.queued ?? []), knot];
    else {
      this.collector = null;
      this.absorb(this.story.run(knot));
    }
    const opened = unlockAll(this.def, this.save);
    this.changed();
    void this.persist();
    return { correct: true, opened };
  }

  /** The player collects a term from text on the phone. Returns false if it was already in the word list. */
  collectTerm(id: string): boolean {
    if (!this.def.terms?.some((t) => t.id === id)) return false;
    if (!giveTerm(this.save, id, -1)) return false;
    this.changed();
    return true;
  }

  /** The player opened an archive record: it joins the evidence locker and gives its terms. */
  openRecord(id: string) {
    const r = openedRecord(this.def, id);
    if (!r) return;
    let changed = false;
    if (!this.save.opened?.includes(id)) {
      this.save.opened = [...(this.save.opened ?? []), id];
      changed = true;
    }
    for (const t of r.terms ?? []) changed = giveTerm(this.save, t, -1) || changed;
    if (changed) this.changed();
  }

  /** Recovers a deleted message (feed index) once its gate holds. Returns whether it is recovered now. */
  recover(index: number): boolean {
    const e = this.save.feed[index];
    if (!e || e.k !== 'beat' || !('deleted' in e.tags)) return false;
    if (this.save.recovered?.includes(index)) return true;
    // A bare #deleted can't be recovered; #deleted:<gate> can, once the gate holds.
    if (!e.tags.deleted || !gateHolds(e.tags.deleted, this.save)) return false;
    this.save.recovered = [...(this.save.recovered ?? []), index];
    this.changed();
    return true;
  }

  hint(id: string): number {
    const n = revealHint(this.save, this.evidence(id));
    this.changed();
    return n;
  }

  async reset() {
    await this.store.remove(this.def.meta.id);
  }
}
