import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { Compiler } from 'inkjs/full';

export async function load(url, context, next) {
  if (!url.endsWith('.ink')) return next(url, context);
  const src = await readFile(fileURLToPath(url), 'utf8');
  const c = new Compiler(src);
  const story = c.Compile();
  if (c.errors.length) throw new Error(`ink errors in ${url}:\n${c.errors.join('\n')}`);
  return { format: 'module', shortCircuit: true, source: `export default ${JSON.stringify(story.ToJson())};` };
}
