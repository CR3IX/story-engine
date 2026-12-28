/**
 * One player playing one case: ties the pure runtime, the ink story, the block registry and a SaveStore.
 * The story appends entries to the feed at once; the UI delivers them one at a time (save.delivered).
 * UI subscribes and re-renders on every change.
 */
import type { Beat, CaseDef, CaseSave, Entry, EvidenceDef } from './types';
import { applySolve, autoUnlock, evidenceById, giveClue, newSave, revealHint } from './runtime';
import { isCorrect } from './answers';
import { StoryRunner, type StoryStep } from '../story/storyRunner';
import { migrate, type SaveStore } from '../storage/saveStore';

export interface SubmitResult {
  correct: boolean;
  opened: string[];
}

/** Tags the engine itself acts on when a line arrives (on top of whatever block renders it). */
export const ENGINE_TAGS = { evidence: 'evidence', clue: 'clue', cutscene: 'cutscene' } as const;

export class CaseSession {
  save: CaseSave;
  private story: StoryRunner;
  private listeners = new Set<() => void>();
  private persistTimer: ReturnType<typeof setTimeout> | undefined;
  /** The open collecting entry (e.g. a call gathering its #incall lines) while absorbing. */
  private collector: (Entry & { k: 'beat' }) | null = null;

  private constructor(readonly def: CaseDef, save: CaseSave, private store: SaveStore) {
    this.save = save;
    this.story = new StoryRunner(def.story, this.host(), save.ink);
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
      autoUnlock(def, session.save);
      await session.persist();
    }
    return session;
  }

  private host() {
    return {
      give: (c: string) => giveClue(this.save, c, this.save.feed.length),
      flag: (f: string) => {
        if (!this.save.flags.includes(f)) this.save.flags.push(f);
      },
      solved: (id: string) => !!this.save.solved[id],
      has: (c: string) => this.save.clues[c] !== undefined,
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
      const block = keys.find((k) => reg.storyBlock(k)?.kind !== 'cue' && reg.storyBlock(k)) ?? '';
      const hasCue = keys.some((k) => reg.storyBlock(k)?.kind === 'cue');
      if (!block && !beat.text && !hasCue && !keys.some((k) => k in ENGINE_TAGS)) continue;
      const entry: Entry & { k: 'beat' } = { k: 'beat', block: block || (beat.text ? 'text' : ''), text: beat.text, tags: beat.tags };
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
    autoUnlock(this.def, this.save);
    this.changed();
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

  submit(id: string, answer: unknown): SubmitResult {
    const ev = this.evidence(id);
    if (this.save.solved[id]) return { correct: true, opened: [] };
    if (!isCorrect(this.def.registry, this.def.meta.id, ev, answer)) {
      this.save.mistakes[id] = (this.save.mistakes[id] ?? 0) + 1;
      this.changed();
      return { correct: false, opened: [] };
    }
    // Feed order: solved, new clues, the story's reaction, then anything that opened.
    applySolve(this.def, this.save, ev, answer);
    this.collector = null;
    this.absorb(this.story.run(ev.final ? 'finale' : `after_${id}`));
    const opened = autoUnlock(this.def, this.save);
    this.changed();
    void this.persist();
    return { correct: true, opened };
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
