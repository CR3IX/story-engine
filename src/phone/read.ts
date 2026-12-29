/**
 * Whether the player has already seen feed entry `index` where it arrived: in its Messages thread (the thread's read
 * marker is past it). A photo or a story clue the player saw in a conversation is not "new" in Photos or Notes.
 */
import { threadOf } from './routing';
import type { PhoneApi } from './types';

export function readInThread(phone: Pick<PhoneApi, 'routes' | 'seen'>, index: number): boolean {
  const t = threadOf(phone.routes[index]);
  return !!t && phone.seen(`thread:${t}`) > index;
}
