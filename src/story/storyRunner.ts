/**
 * Thin adapter over inkjs. The engine owns game state (solved evidence, clues);
 * ink owns narration and dialogue. Knot names are a convention: intro, after_<evidenceId>, finale.
 * Every line comes out as a Beat: its text plus its tags (#key:value → { key: value }).
 * What a tag means is up to the block registry, not this file.
 * External functions ink may declare: give(clueId), flag(name), solved(evidenceId), has(clueId)
 */
import { Story } from 'inkjs';
import type { Beat, Choice } from '../engine/types';

export interface StoryHost {
  give(clue: string): void;
  flag(name: string): void;
  solved(evidence: string): boolean;
  has(clue: string): boolean;
  /**
   * Blocks v6: the tags of every line as it comes out, and of a choice as it is picked (before the story goes on),
   * so a tag can change ink state the very next lines read (e.g. #tone sets tone_<name>).
   */
  tags?(tags: Record<string, string>): void;
}

export interface StoryStep {
  beats: Beat[];
  choices: Choice[];
}

export function parseTags(tags: string[]): Record<string, string> {
  const out: Record<string, string> = {};
  for (const raw of tags) {
    const i = raw.indexOf(':');
    const key = (i < 0 ? raw : raw.slice(0, i)).trim();
    if (!key) continue;
    out[key] = i < 0 ? '' : raw.slice(i + 1).trim();
  }
  return out;
}

export class StoryRunner {
  private story: Story;
  private host: StoryHost;

  constructor(json: string, host: StoryHost, saved?: string) {
    this.story = new Story(json);
    this.host = host;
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
    if (!this.hasKnot(knot)) return { beats: [], choices: [] };
    this.story.ChoosePathString(knot);
    return this.continue();
  }

  choose(index: number): StoryStep {
    const picked = this.story.currentChoices[index];
    if (picked?.tags?.length) this.host.tags?.(parseTags(picked.tags));
    this.story.ChooseChoiceIndex(index);
    return this.continue();
  }

  private continue(): StoryStep {
    const beats: Beat[] = [];
    while (this.story.canContinue) {
      const text = (this.story.Continue() ?? '').trim();
      const tags = this.story.currentTags ?? [];
      if (tags.length) this.host.tags?.(parseTags(tags));
      if (text || tags.length) beats.push({ text, tags: parseTags(tags) });
    }
    const choices = this.story.currentChoices.map((c) => ({ index: c.index, text: c.text }));
    return { beats, choices };
  }

  save(): string {
    return this.story.state.toJson();
  }
}

/** Every tag written anywhere in a compiled story, with its value (static scan, no playing needed). */
export function scanTags(json: string): { key: string; value: string }[] {
  const out: { key: string; value: string }[] = [];
  const root = JSON.parse(json);
  const walk = (node: unknown) => {
    if (Array.isArray(node)) {
      for (let i = 0; i < node.length; i++) {
        if (node[i] === '#') {
          // ink 1.1+: "#", "^text", ..., "/#"
          let s = '';
          let j = i + 1;
          for (; j < node.length && node[j] !== '/#'; j++) if (typeof node[j] === 'string' && node[j].startsWith('^')) s += node[j].slice(1);
          push(s);
          i = j;
        } else walk(node[i]);
      }
    } else if (node && typeof node === 'object') {
      const o = node as Record<string, unknown>;
      if (typeof o['#'] === 'string') push(o['#'] as string); // older ink
      for (const [k, v] of Object.entries(o)) if (k !== '#') walk(v);
    }
  };
  const push = (raw: string) => {
    for (const [key, value] of Object.entries(parseTags([raw.trim()]))) out.push({ key, value });
  };
  walk(root.root);
  return out;
}

/** Knot names in a compiled story. */
export function knotNames(json: string): string[] {
  const root = JSON.parse(json).root as unknown[];
  const named = root[root.length - 1];
  return named && typeof named === 'object' ? Object.keys(named).filter((k) => !k.startsWith('#')) : [];
}
