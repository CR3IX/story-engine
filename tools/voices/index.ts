/**
 * npm run voices -- <caseId> [--force] [--dry-run] [--only a,b] [--prune] [--case-dir <path>]
 *
 * Pre-renders every voiced line of a case's story.ink with Kokoro TTS:
 *   - lines tagged #voice:<clip> (with their #speaker), including #incall lines inside a #call
 *   - cutscene lines with a `voice`, archive records with a `voice` (search evidence), and any object in an
 *     evidence config with a `voice` and `text`
 *   - each speaker's Kokoro voice comes from the case data: `voices` in case.json or case.ts,
 *     falling back to cases/<id>/voices.json; a value is a palette role (tools/voices/palette.json),
 *     a raw Kokoro voice id, or { voice, speed?, phone? }. A '*' key is the default voice.
 *   - output: cases/<id>/assets/voice/<clip>.mp3 (mono, 24 kHz, 48 kbps) and manifest.json there.
 *   - re-runnable: clips whose text+voice hash is unchanged are skipped.
 *
 * Line tags understood here (all optional besides #voice):
 *   #say:<spoken text>  what to speak instead of the shown text (pronunciation fixes, {variables})
 *   #phone / #nophone   force the telephone band-pass on or off (#incall lines get it by default)
 */
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, readdirSync, unlinkSync, writeFileSync } from 'node:fs';
import { homedir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { compileInk } from '../vite-plugin-ink';
import { extractCutsceneLines, extractDataLines, extractVoiceLines, type VoiceLine } from './extract';

const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = resolve(HERE, '..', '..');
/** Bump when the render pipeline changes in a way that should re-render every clip. */
const RENDER_VERSION = 1;

type VoiceSpec = string | { voice: string; speed?: number; phone?: boolean; lang?: string };
interface Resolved {
  voice: string;
  speed: number;
  lang: string;
  phone?: boolean;
}
interface ManifestClip {
  hash: string;
  speaker: string;
  voice: string;
  speed: number;
  phone: boolean;
  text: string;
  seconds?: number;
  bytes?: number;
}
interface Manifest {
  generator: string;
  clips: Record<string, ManifestClip>;
}

function parseArgs(argv: string[]) {
  const o = { caseId: '', force: false, dry: false, prune: false, only: [] as string[], caseDir: '' };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === '--force') o.force = true;
    else if (a === '--dry-run' || a === '--list') o.dry = true;
    else if (a === '--prune') o.prune = true;
    else if (a === '--only') o.only = (argv[++i] ?? '').split(',').filter(Boolean);
    else if (a === '--case-dir') o.caseDir = argv[++i] ?? '';
    else if (!a.startsWith('--') && !o.caseId) o.caseId = a;
    else throw new Error(`unknown argument: ${a}`);
  }
  if (!o.caseId && !o.caseDir) throw new Error('usage: npm run voices -- <caseId> [--force] [--dry-run] [--only a,b] [--prune]');
  return o;
}

/** Cutscenes of a case: "cutscenes" in case.json plus cutscenes/<id>.json files. */
function loadCutscenes(caseDir: string): Record<string, any> {
  const out: Record<string, any> = {};
  const json = join(caseDir, 'case.json');
  if (existsSync(json)) Object.assign(out, JSON.parse(readFileSync(json, 'utf8')).cutscenes ?? {});
  const dir = join(caseDir, 'cutscenes');
  if (existsSync(dir)) for (const f of readdirSync(dir).filter((x) => x.endsWith('.json'))) out[f.slice(0, -5)] = JSON.parse(readFileSync(join(dir, f), 'utf8'));
  return out;
}

async function loadCaseVoices(caseDir: string): Promise<{ voices: Record<string, VoiceSpec>; vars: Record<string, string>; from: string[] }> {
  const voices: Record<string, VoiceSpec> = {};
  let vars: Record<string, string> = {};
  const from: string[] = [];
  const fallback = join(caseDir, 'voices.json');
  if (existsSync(fallback)) {
    const j = JSON.parse(readFileSync(fallback, 'utf8'));
    Object.assign(voices, j.voices ?? j);
    if (j.voiceVars) vars = { ...vars, ...j.voiceVars };
    from.push('voices.json');
  }
  let data: any = null;
  const json = join(caseDir, 'case.json');
  const ts = join(caseDir, 'case.ts');
  if (existsSync(json)) {
    data = JSON.parse(readFileSync(json, 'utf8'));
    from.push('case.json');
  } else if (existsSync(ts)) {
    try {
      const mod = await import(pathToFileURL(ts).href);
      data = mod.default ?? mod.caseDef ?? mod;
      from.push('case.ts');
    } catch (e) {
      console.warn(`! could not import case.ts (${(e as Error).message.split('\n')[0]}); using voices.json only`);
    }
  }
  if (data?.voices) Object.assign(voices, data.voices); // case data wins over the fallback file
  if (data?.voiceVars) vars = { ...vars, ...data.voiceVars };
  return { voices, vars, from };
}

function loadPalette(): Record<string, { voice: string; speed?: number; phone?: boolean }> {
  return JSON.parse(readFileSync(join(HERE, 'palette.json'), 'utf8')).roles;
}

function langFor(voice: string): string {
  // Kokoro voice ids start with a language letter: a = American English, b = British English.
  // Other voices still read English text through the American pipeline unless `lang` is given.
  const c = voice.split(',')[0].trim()[0];
  return c === 'b' ? 'b' : 'a';
}

function resolveVoice(line: VoiceLine, voices: Record<string, VoiceSpec>, palette: ReturnType<typeof loadPalette>): Resolved | null {
  const keys = [line.speaker, line.callerId, line.speaker === 'me' ? 'Me' : undefined, '*'].filter(Boolean) as string[];
  let spec: VoiceSpec | undefined;
  for (const k of keys) if (voices[k] !== undefined) { spec = voices[k]; break; }
  if (spec === undefined) return null;
  let obj = typeof spec === 'string' ? { voice: spec } : { ...spec };
  const role = palette[obj.voice];
  if (role) obj = { ...role, ...obj, voice: role.voice, speed: (obj as any).speed ?? role.speed };
  const voice = obj.voice;
  return { voice, speed: obj.speed ?? 1, lang: (obj as any).lang ?? langFor(voice), phone: obj.phone };
}

function findPython(): string {
  const candidates = [
    process.env.KOKORO_PYTHON,
    '/home/user/.venv-kokoro/bin/python',
    join(homedir(), '.venv-kokoro', 'bin', 'python'),
    join(homedir(), '.cache', 'kokoro-venv', 'bin', 'python'),
  ].filter(Boolean) as string[];
  for (const c of candidates) if (existsSync(c)) return c;
  throw new Error('Kokoro venv not found. Run: bash tools/voices/setup.sh (or set KOKORO_PYTHON).');
}

async function main() {
  const opts = parseArgs(process.argv.slice(2));
  const caseDir = opts.caseDir ? resolve(opts.caseDir) : join(ROOT, 'cases', opts.caseId);
  const inkPath = join(caseDir, 'story.ink');
  if (!existsSync(inkPath)) throw new Error(`no story.ink in ${caseDir}`);
  const source = readFileSync(inkPath, 'utf8');
  compileInk(source, inkPath); // fail early on ink errors, the same way the build would

  const { voices, vars, from } = await loadCaseVoices(caseDir);
  const palette = loadPalette();
  const { lines, warnings } = extractVoiceLines(source, vars);
  // Cutscene lines are voiced the same way (same cast, same clip folder).
  const cut = extractCutsceneLines(loadCutscenes(caseDir), vars);
  lines.push(...cut.lines);
  warnings.push(...cut.warnings);
  // Voices carried by case data: archive records (search evidence) and voiced objects in evidence configs.
  const caseJson = join(caseDir, 'case.json');
  const data = extractDataLines(existsSync(caseJson) ? JSON.parse(readFileSync(caseJson, 'utf8')) : undefined, vars);
  lines.push(...data.lines);
  warnings.push(...data.warnings);
  warnings.forEach((w) => console.warn('! ' + w));

  const outDir = join(caseDir, 'assets', 'voice');
  const manPath = join(outDir, 'manifest.json');
  const manifest: Manifest = existsSync(manPath)
    ? JSON.parse(readFileSync(manPath, 'utf8'))
    : { generator: 'tools/voices (Kokoro-82M)', clips: {} };

  const missing = new Set<string>();
  const seen = new Map<string, string>();
  const jobs: any[] = [];
  const current: Record<string, ManifestClip> = {};
  for (const l of lines) {
    const prev = seen.get(l.clip);
    if (prev !== undefined && prev !== l.spoken) throw new Error(`clip "${l.clip}" is used for two different lines (line ${l.line})`);
    seen.set(l.clip, l.spoken);
    const r = resolveVoice(l, voices, palette);
    if (!r) {
      missing.add(l.speaker || l.callerId || '(no speaker)');
      continue;
    }
    const phone = l.phone ?? r.phone ?? l.inCall;
    const hash = createHash('sha256')
      .update(JSON.stringify({ t: l.spoken, v: r.voice, s: r.speed, l: r.lang, p: phone, rv: RENDER_VERSION }))
      .digest('hex')
      .slice(0, 16);
    const old = manifest.clips[l.clip];
    current[l.clip] = { hash, speaker: l.speaker || l.callerId || '', voice: r.voice, speed: r.speed, phone, text: l.spoken };
    const file = join(outDir, `${l.clip}.mp3`);
    const fresh = old?.hash === hash && existsSync(file);
    const wanted = opts.only.length ? opts.only.includes(l.clip) : true;
    if (fresh && !opts.force) {
      Object.assign(current[l.clip], { seconds: old.seconds, bytes: old.bytes });
      continue;
    }
    if (!wanted) {
      if (old) current[l.clip] = old;
      else delete current[l.clip];
      continue;
    }
    jobs.push({ clip: l.clip, text: l.spoken, voice: r.voice, speed: r.speed, lang: r.lang, phone, out: file });
  }
  if (missing.size) {
    throw new Error(
      `no voice for: ${[...missing].join(', ')}. Add them to voices in case.json/case.ts (or voices.json), ` +
        `e.g. "voices": { "${[...missing][0]}": "woman_warm" }. Roles: ${Object.keys(palette).join(', ')}`,
    );
  }

  const skipped = Object.keys(current).length - jobs.length;
  console.log(`${opts.caseId || caseDir}: ${seen.size} voiced clips (voices from ${from.join(' + ') || 'nowhere'}), ${jobs.length} to render, ${skipped} unchanged`);
  if (opts.dry) {
    for (const j of jobs) console.log(`  ${j.clip.padEnd(20)} ${j.voice}${j.phone ? ' [phone]' : ''} x${j.speed}  "${j.text}"`);
    return;
  }

  if (jobs.length) {
    mkdirSync(outDir, { recursive: true });
    const py = findPython();
    const res = spawnSync(py, [join(HERE, 'render.py')], { input: JSON.stringify({ jobs }), stdio: ['pipe', 'pipe', 'inherit'], maxBuffer: 1 << 26 });
    if (res.status !== 0) throw new Error(`render.py failed (exit ${res.status})`);
    const out = JSON.parse(res.stdout.toString().trim().split('\n').pop() || '{}');
    for (const [clip, info] of Object.entries<any>(out.results ?? {})) Object.assign(current[clip], info);
  }

  // stale clips: files on disk that no line uses any more
  const used = new Set(Object.keys(current));
  const stale = existsSync(outDir) ? readdirSync(outDir).filter((f) => f.endsWith('.mp3') && !used.has(f.slice(0, -4))) : [];
  if (stale.length) {
    if (opts.prune) stale.forEach((f) => unlinkSync(join(outDir, f)));
    console.log(`${opts.prune ? 'removed' : 'unused (run with --prune to delete)'}: ${stale.join(', ')}`);
  }
  manifest.clips = Object.fromEntries(Object.entries(current).sort(([a], [b]) => a.localeCompare(b)));
  if (Object.keys(manifest.clips).length || existsSync(outDir)) {
    mkdirSync(outDir, { recursive: true });
    writeFileSync(manPath, JSON.stringify(manifest, null, 2) + '\n');
  }
  console.log(`done: ${jobs.length} rendered, ${skipped} skipped -> ${outDir}`);
}

main().catch((e) => {
  console.error('voices: ' + (e as Error).message);
  process.exit(1);
});
