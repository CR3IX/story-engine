/**
 * Thin adapter over inkjs. The engine owns game state (solved puzzles, pieces);
 * ink owns narration and dialogue state. Knot names are a convention:
 *   intro, after_<puzzleId>, finale
 * Tags on a line: #speaker:Name  #me  #note  #title  #img:key
 * External functions ink may declare: give(piece), flag(name), solved(puzzleId), has(piece)
 */
import { Story } from 'inkjs';
import type { Choice, FeedItem } from '../engine/types';

export interface StoryHost {
  give(piece: string): void;
  flag(name: string): void;
  solved(puzzle: string): boolean;
  has(piece: string): boolean;
}

export interface StoryStep {
  lines: FeedItem[];
  choices: Choice[];
}

export function parseLine(text: string, tags: string[]): FeedItem {
  const item: Extract<FeedItem, { k: 'line' }> = { k: 'line', text: text.trim(), style: 'note' };
  for (const raw of tags) {
    const [key, ...rest] = raw.split(':');
    const value = rest.join(':').trim();
    switch (key.trim()) {
      case 'speaker':
        item.speaker = value;
        item.style = 'say';
        break;
      case 'me':
        item.style = 'me';
        break;
      case 'note':
        item.style = 'note';
        break;
      case 'title':
        item.style = 'title';
        break;
      case 'img':
        item.img = value;
        break;
      case 'recap':
        item.recap = value;
        break;
    }
  }
  return item;
}

export class StoryRunner {
  private story: Story;

  constructor(json: string, host: StoryHost, saved?: string) {
    this.story = new Story(json);
    const s = this.story;
    const bind = (name: string, fn: (...a: any[]) => any, lookaheadSafe: boolean) => {
      try {
        s.BindExternalFunction(name, fn, lookaheadSafe);
      } catch {
        /* the story doesn't declare it */
      }
    };
    bind('give', (id: string) => host.give(String(id)), false);
    bind('flag', (id: string) => host.flag(String(id)), false);
    bind('solved', (id: string) => host.solved(String(id)), true);
    bind('has', (id: string) => host.has(String(id)), true);
    s.allowExternalFunctionFallbacks = true;
    if (saved) s.state.LoadJson(saved);
  }

  /** Sets a global ink variable the story declares (e.g. the player's name). */
  setVar(name: string, value: string | number | boolean): void {
    try {
      this.story.variablesState.$(name, value);
    } catch {
      /* not declared */
    }
  }

  hasKnot(name: string): boolean {
    return !!this.story.mainContentContainer.namedContent.get(name);
  }

  /** Runs a knot from the top until it ends or offers choices. */
  run(knot: string): StoryStep {
    if (!this.hasKnot(knot)) return { lines: [], choices: [] };
    this.story.ChoosePathString(knot);
    return this.continue();
  }

  choose(index: number): StoryStep {
    this.story.ChooseChoiceIndex(index);
    return this.continue();
  }

  private continue(): StoryStep {
    const lines: FeedItem[] = [];
    while (this.story.canContinue) {
      const text = this.story.Continue() ?? '';
      const tags = this.story.currentTags ?? [];
      if (text.trim() || tags.some((t) => t.startsWith('img:'))) lines.push(parseLine(text, tags));
    }
    const choices = this.story.currentChoices.map((c) => ({ index: c.index, text: c.text }));
    return { lines, choices };
  }

  save(): string {
    return this.story.state.toJson();
  }
}
