import type { Plugin } from 'vite';
import { Compiler } from 'inkjs/full';

/** Compiles `.ink` files at build time so players never download the ink compiler. */
export function compileInk(source: string, file = 'story.ink'): string {
  const compiler = new Compiler(source);
  const story = compiler.Compile();
  if (compiler.errors.length) {
    throw new Error(`ink errors in ${file}:\n${compiler.errors.join('\n')}`);
  }
  return story.ToJson() as string;
}

export default function inkPlugin(): Plugin {
  return {
    name: 'ink',
    transform(code, id) {
      if (!id.endsWith('.ink')) return null;
      const json = compileInk(code, id);
      return { code: `export default ${JSON.stringify(json)};`, map: null };
    },
  };
}
