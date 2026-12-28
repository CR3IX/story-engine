/**
 * Writes answer hashes (and any kind-specific derived config, e.g. pin hashes) into cases/<id>/case.json
 * from cases/<id>/solutions.json. Usage: npm run hashes -- <caseId>
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { CASES_DIR, caseFolders, loadCase, loadSolutions } from './cases';
import { answerHash, solutionList } from '../src/engine/answers';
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
  // { "$any": [main, other...] }: the first answer is the main one; the rest become altHashes.
  const [main, ...others] = solutionList(sol[ev.id]);
  const extra = logic?.authorConfig?.(id, ev.id, main, ev.config);
  if (extra) Object.assign(ev.config, extra);
  const resolved = def.evidence.find((e) => e.id === ev.id)!;
  const full = { ...resolved, config: { ...resolved.config, ...extra } };
  ev.answerHash = answerHash(def.registry, id, full, main);
  if (others.length) ev.altHashes = others.map((o) => answerHash(def.registry, id, full, o));
  else delete ev.altHashes;
  console.log(`${ev.id}: ${ev.answerHash}`);
}
writeFileSync(file, JSON.stringify(data, null, 2) + '\n');
console.log(`wrote ${file}`);
