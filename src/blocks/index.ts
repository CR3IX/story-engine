/**
 * The core block library, registered by id. Everything a case can use without code lives here;
 * a case's plugins.ts adds more to its own child registry through src/plugin-api.ts.
 */
import { Registry } from '../engine/registry';
import { DocBlock, EvidenceBlock, PhotoBlock, TextBlock, TitleBlock } from './story/messages';
import { VoiceBlock, readMs } from './story/voice';
import { CallLogBlock, CallScreen } from './story/call';
import { LOGIC } from './evidence/logic';
import { AssembleView, CodeView, OrderView, PatternView, PickView } from './evidence/views';
import { BoardView, RiddleView } from './evidence/riddle';
import { CaseboardView } from './evidence/caseboard';
import { coreSounds } from '../audio/audio';
import { registerPhoneApps } from '../apps';
import { registerCutsceneBlock } from './cutscene';
import { registerV3Kinds } from './evidence/v3';
import { registerVisualKinds } from './evidence/visual';

export const coreRegistry = new Registry(undefined, 'core');
const r = coreRegistry;

/* ---- story blocks (claim a line and render it in the feed) ---- */
const typing = (text: string) => Math.min(2600, Math.max(700, 350 + text.length * 26));
r.registerStoryBlock('text', TextBlock, { pace: (e) => typing(e.text), indicator: 'is typing' });
r.registerStoryBlock('voice', VoiceBlock, { hold: true, pace: (e) => Math.min(2400, 900 + readMs(e.text) / 6), indicator: 'is recording a voice note' });
r.registerStoryBlock('call', CallLogBlock, { collect: 'incall', Takeover: CallScreen, pace: () => 1200, modifiers: ['endcall'], app: 'phone' });
r.registerStoryBlock('photo', PhotoBlock, { pace: () => 1300, indicator: 'is sending a photo' });
r.registerStoryBlock('doc', DocBlock, { pace: () => 1200, indicator: 'is sending a document' });
r.registerStoryBlock('evidence', EvidenceBlock, { pace: () => 1100 });
r.registerStoryBlock('title', TitleBlock, { pace: () => 900, modifiers: ['recap'], interstitial: true });
registerCutsceneBlock(r); // #cutscene:<id>: full-screen film (src/blocks/cutscene), replayable from the feed and the Cutscenes app

/* ---- cues (side effects; can ride on any line, and run just before it appears) ---- */
r.registerStoryBlock('music', null, { kind: 'cue', cue: (v, _b, ctx) => ctx.playMusic(v) });
r.registerStoryBlock('sfx', null, { kind: 'cue', cue: (v, _b, ctx) => ctx.playSound(v) });
r.registerStoryBlock('pause', null, { kind: 'cue', wait: (v) => Math.max(0, Math.min(10000, Number(v) || 0)) });

/* ---- modifiers read by blocks, and engine tags ---- */
// say / phone / nophone are read by `npm run voices` (spoken text override, telephone filter).
for (const m of ['speaker', 'me', 'note', 'clue', 'say', 'phone', 'nophone']) r.registerModifier(m);
// Message forensics (read by every message bubble): #deleted[:<gate>], #edited:<earlier text>, #read:HH:MM;
// a voice note's background layer (#bg:<clip or sound>, #bgtext:<caption>); #item:<id> puts a message in the
// evidence locker (to present or attach). #term:<ids> gives terms (an engine tag, like #clue).
for (const m of ['deleted', 'edited', 'read', 'bg', 'bgtext', 'item']) r.registerModifier(m);

/* ---- evidence kinds ---- */
const views = {
  riddle: RiddleView,
  caseboard: CaseboardView,
  board: BoardView,
  code: CodeView,
  pattern: PatternView,
  order: OrderView,
  pick: PickView,
  assemble: AssembleView,
} as const;
const labels: Record<string, string> = { riddle: 'Examine', caseboard: 'Case board', board: 'Pin board', code: 'Lock', pattern: 'Pattern lock', order: 'Sequence', pick: 'Choose', assemble: 'Assemble' };
for (const [id, View] of Object.entries(views)) {
  if (LOGIC[id]) r.registerEvidenceKind(id, { logic: LOGIC[id], View, label: labels[id] });
}

// v3: detective work on the phone (search, unlock, contradiction, timeline, casefile, trace).
registerV3Kinds(r);

// v4: visual evidence with two presentations, in the phone and on a board (inspect, visual-unlock, compare,
// sequence, match, riddle-board).
registerVisualKinds(r);

/* ---- sounds ---- */
for (const [id, play] of Object.entries(coreSounds)) r.registerSound(id, play);

/* ---- phone apps and the phone's story tags (#thread, #time, #link) ---- */
registerPhoneApps(r);
