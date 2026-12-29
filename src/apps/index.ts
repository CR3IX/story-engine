/**
 * The standard phone apps, registered by id in the core registry (src/blocks/index.ts calls this).
 * A case picks which appear in case.json "phone": { "apps": [...] }, and may add its own with
 * registerApp in plugins.ts. Also registers the phone's story tags: #thread, #time and #link.
 */
import type { Registry } from '../engine/registry';
import { MessagesApp, messagesBadge } from './messages/Messages';
import { PhoneApp, phoneBadge } from './phone/PhoneApp';
import { PhotosApp, photosBadge } from './photos/Photos';
import { BrowserApp, LinkBlock } from './browser/Browser';
import { NotesApp, notesBadge } from './notes/Notes';
import { BoardApp, EvidenceApp, boardBadge, evidenceBadge } from './evidence/Evidence';
import { CutscenesApp } from './cutscenes/Cutscenes';
import { SettingsApp } from './settings/Settings';
import { HostedEvidenceApp, hostedBadge } from './archive/Archive';
import { registerSocialApp } from './social';
import { ArchiveIcon, BoardIcon, BrowserIcon, CutscenesIcon, EvidenceIcon, MessagesIcon, NotesIcon, PhoneIcon, PhotosIcon, SettingsIcon, TILE } from './icons';

export function registerPhoneApps(r: Registry) {
  r.registerApp('messages', { name: 'Messages', icon: MessagesIcon, tint: TILE.teal, View: MessagesApp, badge: messagesBadge });
  r.registerApp('phone', { name: 'Phone', icon: PhoneIcon, tint: TILE.brass, View: PhoneApp, badge: phoneBadge });
  r.registerApp('browser', { name: 'Browser', icon: BrowserIcon, tint: TILE.indigo, View: BrowserApp });
  r.registerApp('notes', { name: 'Notes', icon: NotesIcon, tint: TILE.oxblood, View: NotesApp, badge: notesBadge });
  r.registerApp('evidence', { name: 'Evidence', icon: EvidenceIcon, tint: TILE.graphite, View: EvidenceApp, badge: evidenceBadge });
  r.registerApp('board', { name: 'Case board', icon: BoardIcon, tint: TILE.moss, View: BoardApp, badge: boardBadge });
  r.registerApp('photos', { name: 'Photos', icon: PhotosIcon, tint: TILE.plum, View: PhotosApp, badge: photosBadge });
  r.registerApp('cutscenes', { name: 'Cutscenes', icon: CutscenesIcon, tint: TILE.sienna, View: CutscenesApp });
  r.registerApp('settings', { name: 'Settings', icon: SettingsIcon, tint: TILE.slate, View: SettingsApp });
  // Holds evidence that opens in it (every `search` by default): a call archive, a mail backup, a drive.
  r.registerApp('archive', { name: 'Archive', icon: ArchiveIcon, tint: TILE.indigo, View: HostedEvidenceApp, badge: hostedBadge });

  // Blocks v6: the social app (feed, profiles, posts, stories) and its tags #post, #story, #share.
  registerSocialApp(r);

  // Story tags the phone reads: #thread:<id> routes a line, #time:HH:MM sets the in-game clock.
  r.registerModifier('thread');
  r.registerModifier('time');
  // #date:<text> sets the in-game date (the lock screen's date line) from that line on: a new chapter's day.
  r.registerModifier('date');
  // #link:<url>: a link preview in a message that opens the page in the Browser.
  r.registerStoryBlock('link', LinkBlock, { pace: () => 1100, indicator: 'is sending a link', turn: 'action', nudge: 'Open the link' });
}
