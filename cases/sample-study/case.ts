import type { CaseDef } from '../../src/engine/types';
import type { AssembleConfig, OrderConfig, PatternConfig, PickConfig } from '../../src/puzzles/logic';
import story from './story.ink';
import { meta } from './meta';
import { clock, hallNote, step } from './art';

const def: CaseDef = {
  meta,
  story,
  art: { hallNote },
  pieces: [
    { id: 'north', label: 'Tablet note', value: 'NORTH', detail: '"Spare key, north side."' },
    { id: 'bell', label: 'Clock photos', value: 'BELL TOWER', detail: 'The last photo shows the bell tower print.' },
    { id: 'seven', label: 'Stair rule', value: '7', detail: 'The marked steps add up to seven.' },
  ],
  puzzles: [
    {
      id: 'tablet',
      type: 'pattern',
      title: 'The tablet',
      prompt: "Unlock Professor Varga's tablet. The smudges show which dots her finger touched.",
      config: { rows: 3, cols: 3, minDots: 4, smudges: [0, 1, 2, 4, 6, 7, 8], reversible: true } satisfies PatternConfig,
      answerHash: '8023114a9b412284a9430e196a70814b68648e7032e66fcfb67f04985a2ab15a',
      gives: ['north'],
      hints: [
        'Dr. Okafor said she always draws the same shape.',
        'The last letter of the alphabet is Z.',
        'Across the top row, diagonally down through the middle, then across the bottom row.',
      ],
    },
    {
      id: 'clocks',
      type: 'order',
      title: 'Four photos of the hall clock',
      prompt: 'The camera lost its timestamps. Put the four photos in the order they were taken one evening.',
      config: {
        items: [
          { id: 'c3', svg: clock(9, 20) },
          { id: 'c1', svg: clock(8, 50) },
          { id: 'c4', svg: clock(9, 35) },
          { id: 'c2', svg: clock(9, 5) },
        ],
        columns: 2,
      } satisfies OrderConfig,
      answerHash: 'f570b53566e229ba35b72921b16a6619991d4d4867de06f4f443151ded3e70d6',
      gives: ['bell'],
      hints: [
        'Read the time on each clock face.',
        'The short hand shows the hour, the long red hand the minutes.',
        '8:50, 9:05, 9:20, 9:35.',
      ],
      requires: { puzzles: ['tablet'] },
    },
    {
      id: 'stairs',
      type: 'pick',
      title: 'The creaking step',
      prompt: 'Her note by the staircase reads: "Stair rule: add the marked steps." Which step hides something?',
      config: {
        items: Array.from({ length: 9 }, (_, i) => ({
          id: `s${i + 1}`,
          label: `Step ${i + 1}`,
          svg: step(i + 1, i + 1 === 2 || i + 1 === 5),
          response: i + 1 === 2 || i + 1 === 5 ? 'A chalk mark, but the board is solid.' : 'Solid. Nothing here.',
        })),
        count: 1,
        columns: 3,
      } satisfies PickConfig,
      answerHash: '0eb8a247fb3211a081e2951ad695a256550a39e95127cea1a8d21a6eeaa1e223',
      gives: ['seven'],
      hints: ['Two of the steps have chalk marks.', 'The marked steps are 2 and 5.', '2 + 5 = 7.'],
      requires: { puzzles: ['tablet'] },
    },
    {
      id: 'key',
      type: 'assemble',
      title: 'Where is the key?',
      prompt: 'Put the three pieces together to say exactly where the spare key is hidden.',
      config: {
        slots: [
          { id: 'where', label: 'Where' },
          { id: 'side', label: 'Which side' },
          { id: 'step', label: 'Which step' },
        ],
      } satisfies AssembleConfig,
      answerHash: 'c7bd7950b55e73fc1bd469475644d0160d24d8c258c62895be6476ecce47ad70',
      gives: [],
      inputs: ['north', 'bell', 'seven'],
      requires: { pieces: { of: ['north', 'bell', 'seven'], atLeast: 3 } },
      hints: [
        'Each piece answers one of the three questions.',
        'The clock photos point to a place, the tablet to a side, the stairs to a number.',
        'Bell tower, north side, step seven.',
      ],
      wrongFeedback: 'That combination leads nowhere. Which piece names a place?',
    },
  ],
  metaPuzzle: 'key',
};

export default def;
