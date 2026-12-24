import { devCases } from './cases';
import { library } from '../cases/index';
import { checkCase } from './checkCase';

let failed = false;
for (const [id, c] of Object.entries(devCases)) {
  const def = await c.load();
  const errs = checkCase(def, await c.solutions());
  if (def.meta.id !== id) errs.push(`case id "${def.meta.id}" doesn't match its folder "${id}"`);
  if (!library.some((e) => e.meta.id === id)) errs.push('not listed in cases/index.ts');
  console.log(errs.length ? `✗ ${id}\n  - ${errs.join('\n  - ')}` : `✓ ${id}`);
  failed ||= errs.length > 0;
}
process.exit(failed ? 1 : 0);
