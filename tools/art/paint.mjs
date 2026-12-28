// Paints layered art with Canvas 2D in headless Chromium and saves each layer as WebP (with alpha):
// lighting, blur, texture and glow are baked into the pixels, so the game only decodes images
// (cheap on phones) and animates transforms and opacity.
//
//   node tools/art/paint.mjs <scene.js> <outDir> [key ...] [--preview /tmp/dir] [--quality 0.86]
//
// A scene is a plain script (no imports) run after tools/art/paintkit.js, defining
//   LAYERS = { key: { w, h, paint(ctx, w, h) } , ... }
// Helpers of the kit (rng, fbm, glow, light, poly...) are globals. Chromium comes from
// PUPPETEER_DIR (default /tmp/pw/node_modules: puppeteer-core + @sparticuz/chromium).
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const args = process.argv.slice(2);
const opt = (k, d) => {
  const i = args.indexOf(k);
  if (i < 0) return d;
  const v = args[i + 1];
  args.splice(i, 2);
  return v;
};
const preview = opt('--preview', '');
const quality = Number(opt('--quality', '0.86'));
const [scene, out, ...only] = args;
if (!scene || !out) {
  console.error('usage: node tools/art/paint.mjs <scene.js> <outDir> [key ...] [--preview dir] [--quality q]');
  process.exit(1);
}
const here = dirname(fileURLToPath(import.meta.url));
const dir = process.env.PUPPETEER_DIR ?? '/tmp/pw/node_modules';
const puppeteer = (await import(join(dir, 'puppeteer-core/lib/puppeteer/puppeteer-core.js'))).default;
const chromium = (await import(join(dir, '@sparticuz/chromium/build/index.js'))).default;
const browser = await puppeteer.launch({ executablePath: await chromium.executablePath(), args: [...chromium.args, '--disable-gpu'], headless: true });
const page = await browser.newPage();
page.on('pageerror', (e) => console.error('page error:', e.message));
page.on('console', (m) => m.type() === 'error' && console.error('console:', m.text()));
await page.setContent('<html><body style="margin:0;background:#000"></body></html>');
await page.addScriptTag({ content: readFileSync(join(here, 'paintkit.js'), 'utf8') + '\n' + readFileSync(resolve(scene), 'utf8') + '\nwindow.LAYERS = LAYERS;' });
const keys = (await page.evaluate(() => Object.keys(window.LAYERS))).filter((k) => !only.length || only.includes(k));
mkdirSync(out, { recursive: true });
if (preview) mkdirSync(preview, { recursive: true });
for (const key of keys) {
  const t0 = Date.now();
  const res = await page.evaluate(
    async (key, quality, preview) => {
      const L = window.LAYERS[key];
      const c = document.createElement('canvas');
      c.width = L.w;
      c.height = L.h;
      const ctx = c.getContext('2d');
      await L.paint(ctx, L.w, L.h);
      const webp = c.toDataURL('image/webp', L.quality ?? quality);
      let png = '';
      if (preview) {
        // preview on a checker-free dark ground so transparent layers read
        const p = document.createElement('canvas');
        p.width = Math.round(L.w / 3);
        p.height = Math.round(L.h / 3);
        const x = p.getContext('2d');
        x.fillStyle = '#202024';
        x.fillRect(0, 0, p.width, p.height);
        x.drawImage(c, 0, 0, p.width, p.height);
        png = p.toDataURL('image/png');
      }
      return { webp, png };
    },
    key,
    quality,
    preview,
  );
  const buf = Buffer.from(res.webp.split(',')[1], 'base64');
  writeFileSync(join(out, `${key}.webp`), buf);
  if (preview) writeFileSync(join(preview, `${key}.png`), Buffer.from(res.png.split(',')[1], 'base64'));
  console.log(`${key.padEnd(28)} ${(buf.length / 1024).toFixed(0).padStart(5)} KB  ${Date.now() - t0} ms`);
}
await browser.close();
