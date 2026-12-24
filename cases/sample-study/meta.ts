import type { CaseMeta } from '../../src/engine/types';

export const meta: CaseMeta = {
  id: 'sample-study',
  version: 1,
  title: 'The Locked Study',
  blurb: 'A short sample case for testing the engine: three puzzles, three pieces, one meta puzzle.',
  minutes: [5, 10],
  difficulty: 1,
  tags: ['sample'],
  sample: true,
  cover: `<svg viewBox="0 0 320 200" xmlns="http://www.w3.org/2000/svg">
  <rect width="320" height="200" fill="#3a1f33"/>
  <rect x="96" y="28" width="128" height="172" rx="4" fill="#5b3348"/>
  <rect x="108" y="40" width="104" height="160" fill="#2a1524"/>
  <circle cx="196" cy="124" r="6" fill="#f4c24f"/>
  <path d="M0 200 L96 120 L96 200Z M320 200 L224 120 L224 200Z" fill="#2a1524"/>
  <g transform="translate(150 150) rotate(-28)">
    <circle r="13" fill="none" stroke="#f4c24f" stroke-width="5"/>
    <rect x="10" y="-3" width="44" height="6" fill="#f4c24f"/>
    <rect x="40" y="3" width="5" height="9" fill="#f4c24f"/><rect x="48" y="3" width="5" height="6" fill="#f4c24f"/>
  </g>
</svg>`,
};
