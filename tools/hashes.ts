/** Prints the answerHash for every puzzle in a case from its solutions.ts. Usage: npm run hashes -- <caseId> */
import { devCases } from './cases';
import { answerHash } from '../src/engine/answers';

const id = process.argv[2];
const c = id && devCases[id];
if (!c) {
  console.error(`Usage: npm run hashes -- <caseId>\nCases: ${Object.keys(devCases).join(', ')}`);
  process.exit(1);
}
const def = await c.load();
const sol = await c.solutions();
for (const p of def.puzzles) {
  if (!(p.id in sol)) console.log(`${p.id}: (no solution in solutions.ts)`);
  else console.log(`${p.id}: '${answerHash(def.meta.id, p, sol[p.id])}'`);
}
