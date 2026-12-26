/**
 * One player playing one case: ties the pure runtime, the ink story and a SaveStore together.
 * UI subscribes and re-renders on every change.
 */
import type { CaseDef, CaseSave, PuzzleDef } from './types';
import { applySolve, givePiece, newSave, newlyOpened, openPuzzles, puzzleById, revealHint } from './runtime';
import { isCorrect } from './answers';
import { StoryRunner, type StoryStep } from '../story/storyRunner';
import { migrate, type SaveStore } from '../storage/saveStore';

export interface SubmitResult {
  correct: boolean;
  opened: string[];
}

export class CaseSession {
  save: CaseSave;
  private story: StoryRunner;
  private listeners = new Set<() => void>();
  private persistTimer: ReturnType<typeof setTimeout> | undefined;

  private constructor(readonly def: CaseDef, save: CaseSave, private store: SaveStore) {
    this.save = save;
    this.story = new StoryRunner(def.story, this.host(), save.ink);
  }

  static async open(def: CaseDef, store: SaveStore, vars: Record<string, string> = {}): Promise<CaseSession> {
    let save = migrate(await store.get(def.meta.id));
    // A case whose puzzles changed shape starts fresh rather than breaking.
    if (save && save.caseVersion !== def.meta.version) save = undefined;
    const fresh = !save;
    const session = new CaseSession(def, save ?? newSave(def), store);
    if (fresh) {
      const before = new Set<string>();
      for (const [k, v] of Object.entries(vars)) session.story.setVar(k, v);
      session.absorb(session.story.run('intro'));
      newlyOpened(def, session.save, before);
      await session.persist();
    }
    return session;
  }

  private host() {
    return {
      give: (p: string) => givePiece(this.save, p),
      flag: (f: string) => {
        if (!this.save.flags.includes(f)) this.save.flags.push(f);
      },
      solved: (id: string) => !!this.save.solved[id],
      has: (p: string) => this.save.pieces.includes(p),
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

  private absorb(step: StoryStep) {
    this.save.feed.push(...step.lines);
    this.save.choices = step.choices;
  }

  choose(index: number) {
    const before = new Set(openPuzzles(this.def, this.save).map((p) => p.id));
    this.save.feed.push({ k: 'line', text: this.save.choices.find((c) => c.index === index)?.text ?? '', style: 'me' });
    this.absorb(this.story.choose(index));
    newlyOpened(this.def, this.save, before);
    this.changed();
  }

  puzzle(id: string): PuzzleDef {
    return puzzleById(this.def, id);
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
    const puzzle = this.puzzle(id);
    if (this.save.solved[id]) return { correct: true, opened: [] };
    if (!isCorrect(this.def.meta.id, puzzle, answer)) {
      this.save.mistakes[id] = (this.save.mistakes[id] ?? 0) + 1;
      this.changed();
      return { correct: false, opened: [] };
    }
    // Order in the feed: solved, new pieces, the story's reaction, then any puzzles that opened.
    const before = new Set(openPuzzles(this.def, this.save).map((p) => p.id));
    applySolve(this.def, this.save, puzzle, answer);
    this.absorb(this.story.run(id === this.def.metaPuzzle ? 'finale' : `after_${id}`));
    const opened = newlyOpened(this.def, this.save, before);
    this.changed();
    void this.persist();
    return { correct: true, opened };
  }

  hint(id: string): number {
    const n = revealHint(this.save, this.puzzle(id));
    this.changed();
    return n;
  }

  async reset() {
    await this.store.remove(this.def.meta.id);
  }
}
