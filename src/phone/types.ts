/**
 * The phone shell's public types. A phone app (core or a case's plug-in) is a component that gets AppProps;
 * it reaches the rest of the phone through PhoneApi (open another app, read routing, mark things seen).
 * Nothing here names a case.
 */
import type { CaseSession } from '../engine/session';
import type { AlbumDef, CaseSave, ThreadDef, WebPage } from '../engine/types';
import type { BlockContext } from '../blocks/types';

/** Where a feed entry lives on the phone: a Messages thread, another app (calls → "phone"), or nowhere (cues, overlays). */
export type Route = { thread: string } | { app: string } | null;

/** case.json "phone" with every default filled in and art resolved. */
export interface PhoneSetup {
  /** Home-screen apps (not in the dock), in order. */
  grid: string[];
  dock: string[];
  /** Every app shown (grid + dock). */
  apps: string[];
  wallpaper?: string;
  lockWallpaper?: string;
  /** Minutes after midnight when the case starts. */
  clock: number;
  date: string;
  carrier: string;
  threads: Record<string, ThreadDef>;
  defaultThread?: string;
  albums: AlbumDef[];
  /** Locks over apps (app id → evidence id) and app renames, from case.json "phone". */
  locks: Record<string, string>;
  names: Record<string, string>;
  /** App id → icon art (inline SVG or URL) from case.json phone.icons. */
  icons: Record<string, string>;
  browser: { home?: string; bookmarks: string[]; pages: WebPage[] };
}

export interface Screen {
  app: string;
  params: Record<string, unknown>;
}

export interface Banner {
  id: number;
  app: string;
  title: string;
  body?: string;
  /** Art key or markup for the picture (e.g. the sender's avatar). */
  art?: string;
  /** Where a tap goes. */
  open: Screen;
}

export interface Incoming {
  /** Thread the line is on its way to. */
  thread: string;
  who?: string;
  speaker?: string;
  label: string;
}

export interface PhoneApi {
  setup: PhoneSetup;
  /** Route of every feed entry, by index (same length as save.feed). */
  routes: Route[];
  /** The screen on top, or null on the home screen. */
  current: Screen | null;
  /** The screen under the current one (null when the current one sits on the home screen). */
  below: Screen | null;
  open(app: string, params?: Record<string, unknown>): void;
  /** Swaps the screen on top without an animation. */
  replace(app: string, params?: Record<string, unknown>): void;
  /** Goes back one screen (to the home screen from an app's first screen). */
  back(): void;
  home(): void;
  /** Feed index up to which the player has seen a thread or an app ("thread:<id>" / app id). */
  seen(key: string): number;
  markSeen(key: string): void;
  /** Delivered entries in a thread the player hasn't seen yet (lines that show something). */
  unread(threadId: string): number;
  /** Thread info (name, art, members), for a thread id. */
  thread(id: string): ThreadDef & { id: string; speaker?: string };
  /** Threads that have at least one delivered line, newest activity first. */
  threadList(): string[];
  /** In-game clock "HH:MM" now, and the time an entry arrived. */
  clock(): string;
  timeOf(index: number): string | undefined;
  /** The line on its way to the open thread (typing indicator), if any. */
  incoming: Incoming | null;
  /** First index delivered live this visit (older entries render without animation). */
  liveFrom: number;
  /** Whether a feed entry arrived live in an open thread this visit (animate it, autoplay a voice note). */
  isLive(index: number): boolean;
  /** For hold blocks (voice notes): the player has played it, the feed may move on (a tap action, see act). */
  release(index: number): void;
  /** Skips the current reading / typing delay (never the player's turn). */
  skip(): void;
  /** What the story waits for from the player, if anything (turn-taking, docs/pacing-v5.md). */
  waiting: Waiting | null;
  /** The player made a tap action (played a voice note, opened a photo, examined...): their turn is taken. */
  act(): void;
  /** Opens the control panel (volume, mute, text speed, full screen, back to the library). */
  controls(open: boolean): void;
  /** Opens a takeover (replay or call back) for a feed index. */
  openTakeover(index: number, replay?: boolean): void;
  /** Plays a story block's takeover outside the feed (e.g. a cutscene replay). */
  playTakeover(block: string, value: string): void;
  banner(b: Omit<Banner, 'id'>): void;
  /** Settings shared by apps. */
  textSpeed: number;
  setTextSpeed(v: number): void;
  exit(): void;
  reset(): void;
}

/** Props every phone app's View gets. */
export interface AppProps {
  id: string;
  params: Record<string, unknown>;
  phone: PhoneApi;
  ctx: BlockContext;
  session: CaseSession;
  save: CaseSave;
}

/** What an app's badge() gets. */
export type BadgeProps = Omit<AppProps, 'params'>;

/** What the story waits for from the player (src/engine/pacing.ts mayDeliver). */
export interface Waiting {
  /** "turn": the other side has sent its two; "hold": a voice note waits to be played. */
  reason: 'turn' | 'hold';
  /** Feed index of the item the wait follows. */
  at: number;
  /** Feed index of an item the player can tap to go on (voice note, photo, evidence), if any. */
  action?: number;
  /** Thread of that item (where the phone shows the nudge). */
  thread?: string;
  /** What to say, e.g. "Play the voice note". */
  nudge?: string;
}
