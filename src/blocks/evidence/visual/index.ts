/**
 * Registers the visual evidence kinds v4 (docs/visual-evidence-v4.md): inspect, visual-unlock, compare, sequence,
 * match and riddle-board (the classic visual riddle, laid out on a board and reachable from the phone). Each is a
 * generic block configured by case content only, with layout "visual": the shell shows it in the phone where it
 * lives (with the detective's note) or on its own board (picture, what the answer looks like, rule cards, hints).
 */
import type { Registry } from '../../../engine/registry';
import { VISUAL_LOGIC, VISUAL_LOCKS } from './logic';
import { InspectView } from './inspect';
import { VisualUnlockView } from './unlock';
import { CompareView } from './compare';
import { SequenceView } from './sequence';
import { MatchView } from './match';
import { RiddleView } from '../riddle';

export const VISUAL_KINDS = {
  inspect: { View: InspectView, label: 'Look closer', rules: ['Not every detail matters.', 'One detail answers the question.', 'A tap on nothing costs nothing.'] },
  'visual-unlock': { View: VisualUnlockView, label: 'Lock', rules: ['The answer is in a picture you already have.', 'The lock says what it wants.', 'Too many wrong tries and it locks for a while.'] },
  compare: { View: CompareView, label: 'Compare', rules: ['Same place, different moments.', 'Not every change matters: find the ones asked for.', 'Try the slider, overlay and flicker.'] },
  sequence: { View: SequenceView, label: 'Sequence', rules: ['The pictures say their own order: light, shadows, what moved.', 'The order is checked as a whole.'] },
  match: { View: MatchView, label: 'Match', rules: ['Match by what you see, not by names.', 'Some cards on the right may be left over.'] },
  'riddle-board': { View: RiddleView, label: 'Riddle', rules: ['Not all details will be important.', 'Finding the answer may take more than one step.'] },
} as const;

export function registerVisualKinds(r: Registry) {
  for (const [id, k] of Object.entries(VISUAL_KINDS)) {
    r.registerEvidenceKind(id, { logic: VISUAL_LOGIC[id], View: k.View, label: k.label, layout: 'visual', lock: VISUAL_LOCKS.has(id), rules: [...k.rules] });
  }
}
