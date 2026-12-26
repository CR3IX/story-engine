import type { CaseDef, PuzzleDef } from '../../src/engine/types';
import type { BoardConfig, RiddleConfig } from '../../src/puzzles/logic';
import story from './story.ink';
import { meta } from './meta';
import { art as A } from './art/a';
import { art as B, practiceHide } from './art/b';
import { art as C } from './art/c';
import { art as D, boardDetails } from './art/d';
import { HASHES, PIN_HASHES } from './hashes';

const PIECES = [
  'two_loops',
  'kumkum',
  'gone_before_dawn',
  'paatis_notes',
  'not_selvam',
  'line_pulled',
  'ward7',
  'attender_stub',
  'swamimalai',
  'divya_home',
];

const chain = ['kolam', 'sweets', 'slippers', 'notes', 'practice', 'cake', 'wardcall', 'tracker', 'timelapse', 'board', 'whose_hand'];
const after = (id: string) => {
  const i = chain.indexOf(id);
  return i > 0 ? { requires: { puzzles: [chain[i - 1]] } } : {};
};

const riddle = (
  id: string,
  title: string,
  prompt: string,
  config: RiddleConfig,
  gives: string[],
  hints: string[],
): PuzzleDef<RiddleConfig> => ({ id, type: 'riddle', title, prompt, config, answerHash: HASHES[id], gives, hints, ...after(id) });

const stills = [1, 2, 3, 4, 5, 6, 7].map((n) => ({ label: `Still ${n}`, svg: C[`timelapse_${n}`] }));

const board: PuzzleDef<BoardConfig> = {
  id: 'board',
  type: 'board',
  title: 'Whose hand?',
  prompt: 'Five minutes before the police walk in. Every piece explains one thing in these four pictures.',
  config: {
    question: D.doorstep,
    cards: [
      { id: 'bus_stand', title: 'Bus stand', svg: D.bus_stand, details: boardDetails.bus_stand },
      { id: 'tank_lane', title: 'Tank lane', svg: D.tank_lane, details: boardDetails.tank_lane },
      { id: 'car_interior', title: 'Car', svg: D.car_interior, details: boardDetails.car_interior },
      { id: 'midnight_status', title: 'Midnight photo', svg: D.midnight_status, details: boardDetails.midnight_status },
    ],
    pieces: PIECES,
    tiles: Object.fromEntries(PIECES.map((p) => [p, D[`tile_${p}`]])),
    pinHashes: PIN_HASHES,
    ticksAfter: 2,
  },
  answerHash: HASHES.board,
  gives: [],
  inputs: PIECES,
  hints: [
    'Each piece explains one thing in these four pictures. Pin it there.',
    'The nurse said the other slipper is in whatever brought her. Find it.',
    'Two vehicles have trip meters. Which pieces know how far each one went?',
    "The midnight photo: what does Divya's window say about the neem at midnight? And who is at the gate with a box?",
  ],
  requires: { puzzles: ['timelapse'], pieces: { of: PIECES, atLeast: 10 } },
};

const def: CaseDef = {
  meta,
  story,
  art: { ...A, ...B, ...C, ...D },
  pieces: [
    { id: 'two_loops', label: 'The doorstep kolam', value: 'NOT ONE LINE', detail: "Two closed rings, linked corner to corner. Paati's line is always one." },
    { id: 'kumkum', label: 'The kumkum box', value: 'FRESH KUMKUM', detail: "The tin key's brass hook in the kumkum box is bare, with kumkum dust round it. Whoever took the key got kumkum on their fingers." },
    { id: 'gone_before_dawn', label: "Divya's photos", value: 'AHEAD OF THE KOLAM', detail: 'Her slippers left before the kolam went down. The pin is on her left one; the nurse has the right.' },
    { id: 'paatis_notes', label: "Paati's notebook", value: 'CHIT BOOK: NILAS FEES', detail: "Her chit book: PAY THE ARTIST, and last quarter's page: RAVI NO CAR, DIVYA NOT CA, NILAS FEES. Nila is in first-year medicine." },
    { id: 'not_selvam', label: "Selvam's book", value: 'GHOST: NOT HIS HAND', detail: 'Selvam drew her step for eleven months, every kolam one line. The two loops came from another hand, which left rice flour on the tin lid.' },
    { id: 'line_pulled', label: "Ravi's cake photo", value: 'LINE PULLED 9:33', detail: "Ravi's photo from Paati's hall: the boxed cake, string tied in a cross, round bakery sticker; in the black TV, the plug on the floor. He brought the cake at quarter past nine and left at 9:38." },
    { id: 'ward7', label: 'The caller ID', value: 'FEMALE WARD 7, 40 KM', detail: 'Cauvery District Hospital, Thanjavur, forty kilometres away. Admitted 12:50 am. One slipper. Asleep till noon.' },
    { id: 'attender_stub', label: 'The register stub', value: 'COUNTERPART MISSING', detail: 'Ward 7, 12:55 am, "granddaughter", a scrawl, no phone. Top edge torn in a zigzag through the lower half of a printed lotus. Its counterpart, the attender pass, went with her.' },
    { id: 'swamimalai', label: "Murugan's tracker", value: 'PILGRIMS, 34 KM', detail: 'His auto never entered the lane or the Thanjavur road. 34 km all night.' },
    { id: 'divya_home', label: "Divya's timelapse", value: 'DESIGN: AN EMPTY ROAD', detail: 'At her desk 11:30 pm to 1:30 am. Under the neem, the whole time, an empty road.' },
  ],
  puzzles: [
    riddle(
      'kolam',
      'The doorstep',
      "Paati's slate on the gate, and Selvam remembering her rule: one line, and back where it started. Where strands cross, you go straight on.",
      { scene: A.kolam, format: '_ _ _ _ _ _', draw: true, feedback: { E: 'One letter and home? Look below her star.', EGDIRF: 'Which way does her arrow point?' } },
      ['two_loops'],
      [
        'Start at her star. Go the way the arrow points.',
        'Straight on at every crossing; round at every bounce. Note each letter as you pass it.',
        "One letter and you're home? Look at the joint just below the star.",
        'Her magnifier: those strands cross. Go straight on.',
        'F, R, I... Somewhere in the kitchen.',
      ],
    ),
    riddle(
      'sweets',
      "Paati's fridge card",
      '"Kannu. Solve before you eat. Then you\'ll know where the good sweets are."',
      { scene: A.sweets, format: '_ _ _ _ _ _', feedback: { KPHKPK: 'Check the tops.', GJEHJH: 'Only what you can see?' } },
      ['kumkum'],
      [
        'You see three laddus in her E. Why is it 5?',
        'Look at her little views from above. Count the ones behind.',
        'A clean 2 over 3 is her H: a long ridge.',
        'Crumbs on top: what sat there? Which stack has one laddu on top?',
        'Plate 1 is 11: K.',
      ],
    ),
    riddle(
      'slippers',
      'This week, 6:00',
      'Divya: "Here. This week. Same phone, same minute, from my window above the door." Selvam: "Her line goes round whatever\'s sitting on the step. Always."',
      { scene: A.slippers, format: '_ _ _ _ _', feedback: { UAPSD: "That's what the photo shows. What did the line go round?", EHULO: 'Some bends are empty.' } },
      ['gone_before_dawn'],
      [
        'The pinned comment is the rule. What did each line go round?',
        'Some bends have nothing in them.',
        "Monday's loupe: the milk lies across the line. Was it there when the line was drawn?",
        "Sunday's line went round three things.",
        "Today's went round two, and neither was a slipper.",
      ],
    ),
    riddle(
      'notes',
      'Who did Paati owe?',
      'Divya: "She writes it so I can\'t read it. Only you\'d bother."',
      { scene: B.notes, format: '_ _ _ _ _ _', feedback: { RIT: 'Three letters for six boxes.' } },
      ['paatis_notes'],
      [
        'Her square has as many rows and columns as the register.',
        'Which boxes are unpaid? Lay them over her square.',
        "Three letters can't fill six boxes. Look at the pencil.",
        "Pencil is a promise, ink is money. No. 9's month 6 has both.",
        'PAY THE A _ _ _ _ _.',
      ],
    ),
    riddle(
      'practice',
      'Her whole page',
      'Selvam: "Not my pages. Her page. All of it."',
      { scene: B.practice, format: '_ _ _ _ _', hide: practiceHide },
      ['not_selvam'],
      [
        'Forget the drawings. Bright squares and dim squares.',
        'Three to a row. Step back: they almost make shapes.',
        "Selvam's note: Wednesday's post belongs top left. What's in front of it now?",
        "Hiding today's isn't enough. What else went up after Wednesday?",
        "Hide today's post and the 1:40 reel.",
      ],
    ),
    riddle(
      'cake',
      'Surprise tomorrow',
      'Ravi says the line died by itself while he was sending these. By what time was it already dead?',
      { scene: B.cake, format: '_:_ _', keys: 'digits', feedback: { '239': 'At that hour?', '227': 'At that hour?', '921': 'Was the plug out then?', '932': 'Count the ticks again.', '934': 'Count the ticks again.' } },
      ['line_pulled'],
      [
        "Follow the phone's cord. Where is its socket?",
        'A switched-off TV is a black mirror.',
        'Compare the switchboard in the two photos.',
        'That clock is in a mirror. Read it the other way round.',
        'The photo with the plug on the floor.',
      ],
    ),
    riddle(
      'wardcall',
      'Who rang?',
      'It rang once. Call it back.',
      { scene: C.wardcall, format: '04362 _ _ _ _ _ _', keys: 'digits' },
      ['ward7', 'attender_stub'],
      [
        "The first five digits aren't a mystery. They're printed somewhere else in the picture.",
        "Put the file's 0 4 3 6 2 beside how the strip shows them. One kind of bar never lights.",
        "A broken bar can never light. If you see one lit, you're on a different piece of glass.",
        'The crack splits the strip in two. The right piece also shows something you can check: the time of the call.',
        'Left piece: top-left bars are dead. Right piece: bottom bars are dead. Every other dark bar is really off.',
        'Left of the crack: 1 and 5. Now the four on the right.',
      ],
    ),
    riddle(
      'tracker',
      "The financier's box",
      'Murugan: "It knows where I\'ve been better than my wife does."',
      { scene: C.tracker, format: '_ _ _ _ _ _ _ _', draw: true, feedback: { PATIENTS: 'Which way round the tank? Look at the lanes.' } },
      ['swamimalai'],
      [
        'A dot every two minutes. Where do they pile up?',
        "Each pile sits between two lodges. The GPS can't tell which while he's stopped.",
        'Moving dots stay in one lane. Which side of the road?',
        'We keep left. His passengers get out on his left.',
        'Round the tank: which way? Look at the lanes on all four sides.',
        'First pile, heading east: PADMA.',
      ],
    ),
    riddle(
      'timelapse',
      'Night session',
      "Divya's folder of stills, in a jumble. Tap a still to see it full size.",
      { scene: C.timelapse, format: '_ _ _ _ _ _', gallery: stills },
      ['divya_home'],
      [
        "Seven stills, six letters. One of these isn't from last night.",
        'Look at the sky.',
        'Each still shows two of four things: the sketchbook, the battery, the coil, the coffee. Order the stills that share one, then link the groups.',
        'Sketchbook: 2, 6, 11 strokes. Battery: 3, 2, 1 bars. The fullest sketch shares a still with the fullest battery.',
        'Coil: three turns, two, half. Now read the letter on each screen, in order.',
        'The first screen shows D, the last shows N.',
      ],
    ),
    board,
    {
      ...riddle(
        'whose_hand',
        'Seven pieces in one car',
        'Seven pieces in one car. Read them as they sit.',
        { scene: D.car_reveal_pre, reveal: D.car_reveal, format: '_ _ _ _ _ _ _', feedback: { CAFFGNC: 'Their first letters make nothing. Where they sit matters.' } },
        [],
        [
          'Seven pieces in one car, numbered from the left.',
          'Their first letters make nothing. Count from the left.',
          'First piece, first letter; second piece, second letter... C, H, E...',
        ],
      ),
      inputs: PIECES,
    },
  ],
  metaPuzzle: 'whose_hand',
};

export default def;
