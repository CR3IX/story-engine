/**
 * Render art to PNG at phone width for review.
 * Usage: npx tsx tools/art/render.ts <module path> [width=340] [outDir=/tmp/art]
 * The module's exports may be SVG strings, records of SVG strings, or { svg } objects.
 * Writes <outDir>/<name>.png for every SVG found.
 */
import { mkdirSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

const [mod, w = '340', out = '/tmp/art'] = process.argv.slice(2);
const m = await import(pathToFileURL(resolve(mod)).href);
const found: Record<string, string> = {};
const walk = (v: unknown, name: string) => {
  if (typeof v === 'string' && v.trim().startsWith('<svg')) found[name] = v;
  else if (v && typeof v === 'object') for (const [k, x] of Object.entries(v)) walk(x, `${name}.${k}`);
};
for (const [k, v] of Object.entries(m)) walk(v, k);
mkdirSync(out, { recursive: true });
const puppeteer = (await import('/tmp/pw/node_modules/puppeteer-core/lib/puppeteer/puppeteer-core.js')).default;
const chromium = (await import('/tmp/pw/node_modules/@sparticuz/chromium/build/index.js')).default;
const browser = await puppeteer.launch({ executablePath: await chromium.executablePath(), args: chromium.args, headless: true });
const page = await browser.newPage();
const width = Number(w);
for (const [name, svg] of Object.entries(found)) {
  const vb = /viewBox="([\d.\s-]+)"/.exec(svg)?.[1].split(/\s+/).map(Number) ?? [0, 0, 300, 300];
  const h = Math.ceil((width * vb[3]) / vb[2]);
  await page.setViewport({ width, height: h, deviceScaleFactor: 2 });
  await page.setContent(`<html><body style="margin:0;background:#1f1119">${svg.replace('<svg', `<svg width="${width}" height="${h}"`)}</body></html>`);
  const file = `${out}/${name}.png`;
  await page.screenshot({ path: file });
  writeFileSync(`${out}/${name}.svg`, svg);
  console.log(file);
}
await browser.close();
