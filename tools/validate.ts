/** Checks every case folder (npm run validate; also runs before every build). */
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { caseFolders, loadCase, loadSolutions } from './cases';
import { checkCase } from './checkCase';

export const sharedMusic = (id: string) => ['mp3', 'ogg', 'm4a'].some((x) => existsSync(join(import.meta.dirname, '..', 'public', 'audio', 'music', `${id}.${x}`)));

let failed = false;
for (const folder of caseFolders()) {
  let errs: string[] = [];
  let warns: string[] = [];
  try {
    const def = await loadCase(folder);
    const ink = join(import.meta.dirname, '..', 'cases', folder, 'story.ink');
    const r = await checkCase(def, { solutions: loadSolutions(folder), sharedMusic, inkSource: existsSync(ink) ? readFileSync(ink, 'utf8') : undefined });
    errs = r.errors;
    warns = r.warnings;
    if (def.meta.id !== folder) errs.push(`case id "${def.meta.id}" doesn't match its folder "${folder}"`);
  } catch (e) {
    errs = [(e as Error).message];
  }
  console.log(errs.length ? `✗ ${folder}\n  - ${errs.join('\n  - ')}` : `✓ ${folder}`);
  for (const w of warns) console.log(`  ! ${w}`);
  failed ||= errs.length > 0;
}
process.exit(failed ? 1 : 0);
