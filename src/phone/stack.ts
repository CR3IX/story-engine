/**
 * The phone's screen stack, pure: what `push` and `replace` do to it. Kept apart from Phone.tsx so it can be tested.
 * A screen is an app and its params; two screens are the same when both match.
 */
export interface StackScreen {
  app: string;
  params: Record<string, unknown>;
}

export const sameScreen = (a: StackScreen | undefined, b: StackScreen) =>
  !!a && a.app === b.app && JSON.stringify(a.params ?? {}) === JSON.stringify(b.params ?? {});

/**
 * Replaces the top screen with `next`. When the screen below is already `next` (a lead followed from a thread,
 * then the solve's door opens that same thread), the top is dropped instead, so the thread is never mounted twice
 * and Back leaves it at once. Returns the new stack and whether it shrank (the caller then steps history back).
 */
export function replaceTop<T extends StackScreen>(stack: T[], next: StackScreen, make: (s: StackScreen) => T): { stack: T[]; popped: boolean } {
  const below = stack[stack.length - 2];
  if (stack.length >= 2 && sameScreen(below, next)) return { stack: stack.slice(0, -1), popped: true };
  return { stack: [...stack.slice(0, -1), make(next)], popped: false };
}
