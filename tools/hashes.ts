/**
 * Writes answer hashes (and any kind-specific derived config, e.g. pin hashes) into cases/<id>/case.json
 * from cases/<id>/solutions.json. Usage: npm run hashes -- <caseId>
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { CASES_DIR, caseFolders, loadCase, loadSolutions } from './cases';
import { answerHash } from '../src/engine/answers';
import type { CaseData } from '../src/engine/types';

const id = process.argv[2];
if (!id || !caseFolders().includes(id)) {
  console.error(`Usage: npm run hashes -- <caseId>\nCases: ${caseFolders().join(', ')}`);
  process.exit(1);
}
const file = join(CASES_DIR, id, 'case.json');
const data = JSON.parse(readFileSync(file, 'utf8')) as CaseData;
const def = await loadCase(id);
const sol = loadSolutions(id);
for (const ev of data.evidence) {
  if (!(ev.id in sol)) {
    console.log(`${ev.id}: no solution in solutions.json, skipped`);
    continue;
  }
  const logic = def.registry.evidenceKind(ev.kind)?.logic;
  const extra = logic?.authorConfig?.(id, ev.id, sol[ev.id], ev.config);
  if (extra) Object.assign(ev.config, extra);
  const resolved = def.evidence.find((e) => e.id === ev.id)!;
  ev.answerHash = answerHash(def.registry, id, { ...resolved, config: { ...resolved.config, ...extra } }, sol[ev.id]);
  console.log(`${ev.id}: ${ev.answerHash}`);
}
writeFileSync(file, JSON.stringify(data, null, 2) + '\n');
console.log(`wrote ${file}`);
