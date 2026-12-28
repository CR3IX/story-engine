/**
 * Registers the v3 evidence kinds (docs/evidence-kinds-v3.md) in a registry: search, unlock, contradiction,
 * timeline, casefile, trace. Each is a generic block configured by case content only; each opens full screen
 * in its app context (the kind's default app, or the evidence's own "app").
 */
import type { Registry } from '../../../engine/registry';
import { V3_LOGIC } from './logic';
import { SearchView } from './search';
import { UnlockView } from './unlock';
import { ContradictionView } from './contradiction';
import { TimelineView } from './timeline';
import { CasefileView } from './casefile';
import { TraceView } from './trace';

export const V3_KINDS = {
  search: { View: SearchView, label: 'Search', app: 'archive' },
  unlock: { View: UnlockView, label: 'Lock' },
  contradiction: { View: ContradictionView, label: 'Statement' },
  timeline: { View: TimelineView, label: 'Timeline' },
  casefile: { View: CasefileView, label: 'Case file', app: 'notes' },
  trace: { View: TraceView, label: 'Identity' },
} as const;

export function registerV3Kinds(r: Registry) {
  for (const [id, k] of Object.entries(V3_KINDS)) {
    r.registerEvidenceKind(id, { logic: V3_LOGIC[id], View: k.View, label: k.label, app: 'app' in k ? k.app : undefined, layout: 'full', lock: id === 'unlock' });
  }
}
