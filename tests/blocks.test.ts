/**
 * Generic evidence options added for richer cases (none of them knows a case):
 * the straight-line / sightline draw tool, tappable regions on a scene (pick), the side-by-side
 * compare tray, scene variants, and the case board's candidate cards and pinned clue strip.
 */
import { describe, expect, it } from 'vitest';
import { createElement as h } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { addStroke, checkRegions, compareOrder, drawTool, inRegion, lineStroke, rayToEdge, regionCenter } from '../src/blocks/ui/draw';
import { LOGIC } from '../src/blocks/evidence/logic';
import { PickView } from '../src/blocks/evidence/views';
import { RiddleView } from '../src/blocks/evidence/riddle';
import { CaseboardView, boardDraft } from '../src/blocks/evidence/caseboard';
import { VoiceBlock } from '../src/blocks/story/voice';
import { resolveArt } from '../src/engine/loader';
import { checkCase } from '../tools/checkCase';
import { loadCase } from '../tools/cases';
import type { BlockContext } from '../src/blocks/types';
import type { CaseDef, ClueDef, EvidenceDef } from '../src/engine/types';

const SCENE = '<svg viewBox="0 0 300 200"><rect width="300" height="200" fill="#ccc"/></svg>';
const clues: ClueDef[] = [
  { id: 'a', title: 'First clue', text: 'Alpha.' },
  { id: 'b', title: 'Second clue', text: 'Beta.' },
];
const ctx = {
  def: { clues, evidence: [] } as unknown as CaseDef,
  save: {} as never,
  art: (k?: string) => (k ? SCENE : undefined),
  character: (n?: string) => ({ name: n ?? '?' }),
  me: 'You',
  voiceUrl: () => undefined,
  openEvidence: () => {},
  openTakeover: () => {},
  view: () => {},
  playSound: () => {},
} as BlockContext;
const ev = (kind: string, config: object, extra: Partial<EvidenceDef> = {}): EvidenceDef => ({
  id: 'x',
  kind,
  title: 'X',
  prompt: 'P',
  config,
  answerHash: '',
  clues: [],
  hints: [],
  ...extra,
});
const render = (View: any, evidence: EvidenceDef, more: object = {}) =>
  renderToStaticMarkup(h(View, { evidence, solved: false, draft: undefined, setDraft: () => {}, submit: () => false, clues, ctx, ...more }));

describe('draw layer: straight lines and sightlines', () => {
  it('reads the draw option', () => {
    expect(drawTool(undefined)).toBeNull();
    expect(drawTool(true)).toMatchObject({ tool: 'free', ray: false });
    expect(drawTool({ from: [10, 20], ray: true, max: 4 })).toMatchObject({ tool: 'line', ray: true, max: 4, from: [10, 20] });
    expect(drawTool({ tool: 'line' })).toMatchObject({ tool: 'line', ray: false });
  });
  it('runs a ray from its anchor through the finger to the edge of the scene', () => {
    expect(rayToEdge([0, 100], [10, 100], 300, 200)).toEqual([300, 100]);
    expect(rayToEdge([150, 100], [160, 110], 300, 200)).toEqual([250, 200]);
    expect(rayToEdge([150, 100], [140, 90], 300, 200)).toEqual([50, 0]);
    expect(rayToEdge([5, 5], [5, 5], 300, 200)).toEqual([5, 5]);
    expect(lineStroke([16, 120], [40, 120], 300, 200, true)).toEqual([16, 120, 300, 120]);
    expect(lineStroke([16, 120], [40, 130], 300, 200, false)).toEqual([16, 120, 40, 130]);
    // A ray can stop at a box inside the scene (the walls of a plan drawn under a photo).
    expect(lineStroke([16, 410], [40, 410], 300, 560, true, [10, 290, 280, 240])).toEqual([16, 410, 290, 410]);
    expect(lineStroke([16, 410], [26, 400], 300, 560, true, [10, 290, 280, 240])).toEqual([16, 410, 136, 290]);
  });
  it('keeps at most `max` lines, dropping the oldest', () => {
    let s: number[][] = [];
    for (let i = 0; i < 6; i++) s = addStroke(s, [i, 0, 1, 1], 4);
    expect(s.map((x) => x[0])).toEqual([2, 3, 4, 5]);
    expect(addStroke([[1]], [2]).length).toBe(2);
  });
});

describe('scene regions', () => {
  it('hit-tests rectangles, circles and polygons', () => {
    expect(inRegion({ id: 'r', x: 10, y: 10, w: 20, h: 20 }, [15, 25])).toBe(true);
    expect(inRegion({ id: 'r', x: 10, y: 10, w: 20, h: 20 }, [35, 25])).toBe(false);
    expect(inRegion({ id: 'c', cx: 50, cy: 50, r: 10 }, [56, 56])).toBe(true);
    expect(inRegion({ id: 'c', cx: 50, cy: 50, r: 10 }, [58, 58])).toBe(false);
    expect(inRegion({ id: 'p', points: '0,0 40,0 0,40' }, [10, 10])).toBe(true);
    expect(inRegion({ id: 'p', points: [[0, 0], [40, 0], [0, 40]] }, [30, 30])).toBe(false);
    expect(regionCenter({ id: 'r', x: 10, y: 10, w: 20, h: 40 })).toEqual([20, 30]);
  });
  it('the checker catches bad region lists', () => {
    expect(checkRegions([{ id: 'a', x: 0, y: 0, w: 1, h: 1 }, { id: 'a', cx: 1, cy: 1, r: 1 }, { id: 'b' }])).toEqual([
      'region "a" is listed twice',
      'region "b" needs x/y/w/h, cx/cy/r or points',
    ]);
  });
  it('pick accepts a scene with regions, checks it, and answers the same way as tiles', () => {
    const regions = [
      { id: 'a1', x: 0, y: 0, w: 20, h: 20 },
      { id: 'b2', cx: 50, cy: 50, r: 10 },
      { id: 'c3', x: 100, y: 0, w: 20, h: 20 },
    ];
    expect(LOGIC.pick.check!({ scene: SCENE, regions, count: 2 })).toEqual([]);
    expect(LOGIC.pick.check!({ scene: SCENE, regions, count: 5 })).toContain('pick count is larger than the number of regions');
    expect(LOGIC.pick.check!({ scene: '', regions: regions.slice(0, 1) })).toEqual(['pick with regions needs a scene', 'pick needs at least two regions']);
    expect(LOGIC.pick.check!({ items: [{ id: 'a' }, { id: 'b' }] })).toEqual([]);
    expect(LOGIC.pick.serialize(['c3', 'a1'], {})).toBe('a1,c3');
    const html = render(PickView, ev('pick', { scene: SCENE, regions, count: 2, draw: { from: [10, 100], ray: true, max: 4 } }));
    expect(html.match(/data-region=/g)?.length).toBe(3);
    expect(html).toContain('Draw a line');
    expect(html).toContain('Find 2: 2 to go');
    // A draft from a scene pick is restored with its marks.
    const marked = render(PickView, ev('pick', { scene: SCENE, regions, count: 2 }), { draft: { sel: ['b2'] } });
    expect(marked).toContain('aria-pressed="true"');
  });
});

describe('compare tray and scene variants', () => {
  it('puts a right-facing edge on the left so two edges face each other', () => {
    type E = { id: string; edge?: 'left' | 'right' };
    const L: E = { id: 'l', edge: 'left' };
    const R: E = { id: 'r', edge: 'right' };
    expect(compareOrder(L, R).map((x) => x.id)).toEqual(['r', 'l']);
    expect(compareOrder(R, L).map((x) => x.id)).toEqual(['r', 'l']);
    expect(compareOrder<E>({ id: 'a' }, { id: 'b' }).map((x) => x.id)).toEqual(['a', 'b']);
  });
  it('a riddle offers the compare tray and a switch between scene versions', () => {
    const html = render(
      RiddleView,
      ev('riddle', {
        scene: SCENE,
        format: '____',
        sceneLabel: 'Torch right',
        variants: [{ label: 'Torch left', svg: SCENE }],
        compare: { title: 'Torn ends', items: [{ id: 'e1', label: 'End 1', crop: [0, 0, 40, 60], edge: 'right' }, { id: 'e2', label: 'End 2', crop: [60, 0, 40, 60] }] },
      }),
    );
    expect(html).toContain('Torch right');
    expect(html).toContain('Torch left');
    expect(html.match(/class="comparechip[ "]/g)?.length).toBe(2);
    expect(html).toContain('viewBox="0 0 40 60"');
  });
});

describe('case board options', () => {
  it('lays out candidate cards and pins every clue to a strip', () => {
    const config = { question: 'Which?', format: '___', clueStrip: true, cards: [{ id: 'k1', art: SCENE, label: 'One' }, { id: 'k2', art: SCENE, label: 'Two' }] };
    expect(LOGIC.caseboard.check!(config)).toEqual([]);
    expect(LOGIC.caseboard.check!({ ...config, cards: [{ id: 'k', art: '' }, { id: 'k', art: SCENE }] })).toHaveLength(2);
    const html = render(CaseboardView, ev('caseboard', config, { final: true }), { draft: { text: 'AB', struck: ['k2'] } });
    expect(html.match(/class="stripchip[ "]/g)?.length).toBe(2);
    expect(html).toContain('boardcard struck');
    expect(html).not.toContain('class="cork"');
    // Without the strip, clues are pinned cards as before; old string drafts still read.
    expect(render(CaseboardView, ev('caseboard', { question: 'Q', format: '__' }, { final: true }), { draft: 'AB' })).toContain('class="cork"');
    expect(boardDraft('AB')).toEqual({ text: 'AB' });
  });
});

describe('story blocks', () => {
  it('a voice note can carry a photo on the same line', () => {
    const html = renderToStaticMarkup(
      h(VoiceBlock, { entry: { k: 'beat', block: 'voice', text: 'Hi', tags: { speaker: 'A', voice: 'a_1', photo: 'pic' } }, value: 'a_1', index: 0, live: false, done: () => {}, ctx }),
    );
    expect(html).toContain('Open photo');
    expect(html).toContain('voicenote');
  });
});

describe('art references in configs', () => {
  it('a missing @art key is kept as written, and the checker names it', async () => {
    expect(resolveArt({ a: '@art:here', b: ['@art:gone'] }, { here: '<svg/>' })).toEqual({ a: '<svg/>', b: ['@art:gone'] });
    const def = await loadCase('velvet-room');
    const broken: CaseDef = { ...def, evidence: def.evidence.map((e, i) => (i === 0 ? { ...e, config: { ...e.config, scene: '@art:nowhere' } } : e)) };
    const { errors } = await checkCase(broken);
    expect(errors.some((e) => e.includes('config art "nowhere"'))).toBe(true);
  });
});
