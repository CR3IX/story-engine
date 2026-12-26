import { existsSync } from 'node:fs';
import { join } from 'node:path';

export const sharedMusicExists = (id: string) =>
  ['mp3', 'ogg', 'm4a'].some((x) => existsSync(join(import.meta.dirname, '..', 'public', 'audio', 'music', `${id}.${x}`)));
