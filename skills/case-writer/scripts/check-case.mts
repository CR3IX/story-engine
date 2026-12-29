/**
 * Check a case before its voices are rendered: runs the case checker and the runtime playthrough (both choice
 * paths) with a silent stand-in for every voice clip the case names, so the only thing it can't catch is a missing
 * mp3. Writes nothing.
 *
 *   npx tsx --import ./tools/ink-loader.mjs skills/case-writer/scripts/check-case.mts <caseId>
 *
 * Run from the repo root. Exit code 1 if there are errors.
 */
import { sourceFromDisk, loadSolutions, CASES_DIR } from '../../../tools/cases.ts';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { buildCase } from '../../../src/engine/loader.ts';
import { coreRegistry } from '../../../src/blocks/index.ts';
import { checkCase, playthrough } from '../../../tools/checkCase.ts';

const id = process.argv[2];
if (!id) {
  console.error('usage: check-case.mts <caseId>');
  process.exit(2);
}
const src = sourceFromDisk(id);
const clips = new Set<string>();
const scan = (s: string) => {
  for (const m of s.matchAll(/"voice":\s*"([\w-]+)"/g)) clips.add(m[1]);
};
scan(JSON.stringify({ ...src.data, voices: undefined })); // the cast map's { voice } entries are not clips
scan(JSON.stringify(src.cutscenes));
for (const m of String(src.story).matchAll(/voice:([\w-]+)/g)) clips.add(m[1]);
const files = src.files as Record<string, string>;
let stand = 0;
for (const c of clips) if (!files[`voice/${c}.mp3`]) (files[`voice/${c}.mp3`] = `/stand-in/${c}.mp3`), stand++;

const def = await buildCase(src, coreRegistry);
const sol = loadSolutions(id);
// The ink source gives pacing errors their story.ink line numbers.
const r = await checkCase(def, { solutions: sol, sharedMusic: () => true, inkSource: readFileSync(join(CASES_DIR, id, 'story.ink'), 'utf8') });
console.log(`${id}: ${clips.size} voice clips named, ${stand} stood in (not rendered yet)`);
for (const e of r.errors) console.log(`  error: ${e}`);
for (const w of r.warnings) console.log(`  warning: ${w}`);
let failed = r.errors.length > 0;
for (const strategy of ['first', 'last'] as const) {
  const p = await playthrough(def, sol, strategy);
  const s = p.session.save;
  // A case released chapter by chapter ends at its release stop ("Chapter N coming soon").
  const ok = !p.error && (!!s.finishedAt || p.stoppedAt !== undefined);
  failed ||= !ok;
  console.log(
    `  playthrough (${strategy} choices): ${p.error ?? (ok ? (p.stoppedAt !== undefined ? `reached the chapter ${p.stoppedAt} stop` : 'finished') : 'did not finish')}; solved ${Object.keys(s.solved).length}/${def.evidence.length}, clues ${Object.keys(s.clues).length}/${def.clues.length}, cutscenes [${s.cutscenes.join(', ')}]`,
  );
}
process.exit(failed ? 1 : 0);
