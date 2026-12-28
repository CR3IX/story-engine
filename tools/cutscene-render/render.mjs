// Renders a cutscene to a video with its exact sound mix, for review on a phone (or a trailer).
// Frames are captured with deterministic time stepping (the player is paused and seeked to each frame),
// and the sound is the player's own offline mixdown (same cues, fades, ducking and filters as in play).
//
//   npm run dev   (then, in another shell)
//   node tools/cutscene-render/render.mjs <caseId> <cutsceneId> <out.mp4>
//        [--from ms] [--to ms] [--fps 30] [--width 360] [--scale 2] [--tail ms] [--stills ms,ms,...]
//        [--base http://localhost:5173] [--frames dir]
//
// --tail adds black frames after `to` while the sound rings out. --stills writes PNGs next to out.mp4.
// Needs ffmpeg, and puppeteer-core + @sparticuz/chromium in PUPPETEER_DIR (default /tmp/pw/node_modules).
import { mkdirSync, rmSync, writeFileSync, existsSync } from 'node:fs';
import { dirname, join, basename } from 'node:path';
import { execFileSync } from 'node:child_process';

const args = process.argv.slice(2);
const opt = (k, d) => {
  const i = args.indexOf(k);
  if (i < 0) return d;
  const v = args[i + 1];
  args.splice(i, 2);
  return v;
};
const fps = Number(opt('--fps', '30'));
const width = Number(opt('--width', '360'));
const scale = Number(opt('--scale', '2'));
const from = Number(opt('--from', '0'));
let to = opt('--to', '');
const tail = Number(opt('--tail', '0'));
const stills = opt('--stills', '').split(',').filter(Boolean).map(Number);
const base = opt('--base', 'http://localhost:5173');
const framesDir = opt('--frames', '/tmp/cutscene-render-frames');
const [caseId, id, out] = args;
if (!caseId || !id || !out) {
  console.error('usage: node tools/cutscene-render/render.mjs <caseId> <cutsceneId> <out.mp4> [options]');
  process.exit(1);
}
const dir = process.env.PUPPETEER_DIR ?? '/tmp/pw/node_modules';
const puppeteer = (await import(join(dir, 'puppeteer-core/lib/puppeteer/puppeteer-core.js'))).default;
const chromium = (await import(join(dir, '@sparticuz/chromium/build/index.js'))).default;
const height = Math.round((width * 16) / 9);
const browser = await puppeteer.launch({ executablePath: await chromium.executablePath(), args: [...chromium.args, '--autoplay-policy=no-user-gesture-required'], headless: true, protocolTimeout: 600000 });
const page = await browser.newPage();
await page.setViewport({ width, height, deviceScaleFactor: scale });
const errors = [];
page.on('pageerror', (e) => errors.push(String(e)));
await page.goto(`${base}/tools/cutscene-preview/?case=${caseId}&id=${id}`, { waitUntil: 'networkidle0', timeout: 120000 });
await page.addStyleTag({ content: '.cs-skipwrap,.cs-pause{display:none!important}' });
await page.mouse.click(width / 2, height / 2);
for (let i = 0; i < 300 && !(await page.evaluate(() => !!window.__cutscene)); i++) await new Promise((r) => setTimeout(r, 100));
await page.evaluate(() => window.__cutscene.pause());
const duration = await page.evaluate(() => window.__cutscene.timeline.duration);
to = to ? Number(to) : duration;
console.log(`cutscene ${caseId}/${id}: ${Math.round(duration)} ms; rendering ${from}..${to} (+${tail} tail) at ${fps} fps, ${width * scale}x${height * scale}`);

const settle = () =>
  page.evaluate(
    () =>
      new Promise((res) => {
        requestAnimationFrame(() =>
          requestAnimationFrame(async () => {
            await Promise.all([...document.images].map((im) => (im.complete ? 0 : im.decode().catch(() => 0))));
            requestAnimationFrame(() => res(0));
          }),
        );
      }),
  );
const frameAt = async (t) => {
  await page.evaluate((t) => {
    window.__cutscene.seek(t);
    window.__cutscene.pause();
  }, t);
  await settle();
  await new Promise((r) => setTimeout(r, 30));
};
const clip = await page.evaluate(() => {
  const r = document.querySelector('.cs-frame').getBoundingClientRect();
  return { x: r.x, y: r.y, width: r.width, height: r.height };
});

// The DevTools capture straight from the compositor surface is several times faster than page.screenshot.
const cdp = await page.createCDPSession();
const capture = async (file, format = 'jpeg') => {
  const r = await cdp.send('Page.captureScreenshot', { format, ...(format === 'jpeg' ? { quality: 93 } : {}), fromSurface: true, captureBeyondViewport: false, clip: { ...clip, scale } });
  writeFileSync(file, Buffer.from(r.data, 'base64'));
};
rmSync(framesDir, { recursive: true, force: true });
mkdirSync(framesDir, { recursive: true });
const n = Math.ceil(((to - from) / 1000) * fps);
const t0 = Date.now();
for (let i = 0; i < n; i++) {
  await frameAt(from + (i * 1000) / fps);
  await capture(join(framesDir, `f${String(i).padStart(5, '0')}.jpg`));
  if (i % 60 === 0) console.log(`  frame ${i}/${n} (${Math.round((Date.now() - t0) / 1000)} s)`);
}
const outDir = dirname(out);
mkdirSync(outDir, { recursive: true });
for (const t of stills) {
  await frameAt(t);
  await capture(join(outDir, `${basename(out, '.mp4')}-${String(Math.round(t)).padStart(5, '0')}ms.png`), 'png');
}
const wav = join(framesDir, 'mix.wav');
// Sounds that start after the last rendered frame are left out; the tail lets the rest ring out, then fades.
const b64 = await page.evaluate((a, b, c) => window.__cutscene.mix(a, b, 48000, c), from, to + tail, to);
writeFileSync(wav, Buffer.from(b64, 'base64'));
await browser.close();
if (errors.length) console.log('page errors:', errors);

const vf = `scale=${width * scale}:${height * scale}:flags=lanczos,format=yuv420p${tail ? `,tpad=stop_mode=add:stop_duration=${tail / 1000}:color=black` : ''}`;
const total = (to - from + tail) / 1000;
const af = tail ? `afade=t=out:st=${Math.max(0, total - Math.min(1.5, tail / 1000)).toFixed(3)}:d=${Math.min(1.5, tail / 1000).toFixed(3)}` : 'anull';
execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-framerate', String(fps), '-i', join(framesDir, 'f%05d.jpg'), '-i', wav, '-vf', vf, '-af', af, '-c:v', 'libx264', '-preset', 'slow', '-crf', '17', '-profile:v', 'high', '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', '192k', '-ar', '48000', '-movflags', '+faststart', '-shortest', out], { stdio: 'inherit' });
console.log(`wrote ${out}${existsSync(out) ? '' : ' (failed)'}`);
