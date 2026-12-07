/**
 * Draw the demo video thumbnails (1280x720) from the game's own art.
 *
 *   npm run build && npm run preview     (in another terminal)
 *   node tools/library/thumbnail.mjs [outDir]
 */
import { execFileSync } from 'node:child_process';
import { createRequire } from 'node:module';
import { mkdirSync, writeFileSync } from 'node:fs';

const require = createRequire(import.meta.url);
const { chromium } = require('playwright');
const out = process.argv[2] ?? 'docs/images/thumbnails';
mkdirSync(out, { recursive: true });

execFileSync('node_modules/.bin/rolldown', ['tools/library/thumbnail.ts', '--platform', 'browser', '--format', 'esm', '--file', 'dist/client/thumbnail.js'], { stdio: 'inherit' });
writeFileSync(
  'dist/client/thumbnail.html',
  `<!doctype html><html><head><meta charset="utf-8"><link rel="stylesheet" href="/game.css"><style>
html, body { display: block !important; height: auto !important; overflow: visible !important; margin: 0; background: #333; }
.th { position: relative; width: 1280px; height: 720px; overflow: hidden; background: var(--color-paper); margin-bottom: 20px; }
.th-bg { position: absolute; inset: 0; width: 1280px; height: 720px; image-rendering: pixelated; --scene-fit: cover; --home-fit: fill; }
.th-sprite { position: absolute; image-rendering: pixelated; filter: drop-shadow(0 10px 0 rgb(29 26 36 / 0.28)); }
.th-sprite.th-shadow { filter: drop-shadow(5px 0 0 #ffd23f) drop-shadow(-5px 0 0 #ffd23f) drop-shadow(0 5px 0 #ffd23f) drop-shadow(0 -5px 0 #ffd23f); }
.th-vignette { position: absolute; inset: 0; background: linear-gradient(100deg, rgb(251 243 220 / 0.92) 0%, rgb(251 243 220 / 0.55) 34%, rgb(251 243 220 / 0) 56%); }
.th-dark { background: radial-gradient(ellipse at 50% 55%, rgb(29 26 36 / 0.35), rgb(29 26 36 / 0.75)); }
.th-title { position: absolute; margin: 0; font-family: var(--font-display); font-weight: 600; line-height: 1; color: #ffd23f; letter-spacing: 2px;
  -webkit-text-stroke: 14px var(--color-ink); paint-order: stroke fill; text-shadow: 0 12px 0 var(--color-ink); white-space: nowrap; }
.th-title.th-center { width: 1280px; text-align: center; }
.th-tag { position: absolute; margin: 0; padding: 12px 24px 14px; font-family: var(--font-display); font-weight: 600; font-size: 44px; line-height: 1; color: var(--color-ink);
  background: var(--color-highlight); border: 5px solid var(--color-ink); box-shadow: 8px 8px 0 var(--color-ink); white-space: nowrap; }
.th-tag.th-sticky { background: var(--color-sticky); }
.th-tag.th-brand { font-size: 60px; background: #ffd23f; }
.th-heart { position: absolute; color: var(--color-loves); line-height: 1; -webkit-text-stroke: 5px var(--color-ink); paint-order: stroke fill; }
.th-arrow { position: absolute; left: 580px; top: 360px; width: 0; height: 0; border-top: 70px solid transparent; border-bottom: 70px solid transparent; border-left: 120px solid #ffd23f; filter: drop-shadow(6px 0 0 var(--color-ink)) drop-shadow(-6px 0 0 var(--color-ink)) drop-shadow(0 6px 0 var(--color-ink)) drop-shadow(0 -6px 0 var(--color-ink)); }
.th-burst { position: absolute; inset: -400px; background: repeating-conic-gradient(from 0deg at 50% 62%, #fbf3dc 0deg 9deg, #f6e7bd 9deg 18deg); }
</style></head><body><script type="module" src="/thumbnail.js"></script></body></html>`
);

const scale = Number(process.env.SCALE ?? 1);
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1280, height: 900 }, deviceScaleFactor: scale });
const errors = [];
page.on('pageerror', (error) => errors.push(error.message));
await page.goto('http://localhost:5178/thumbnail.html');
await page.waitForSelector('body[data-ready="1"]');
await page.evaluate(() => document.fonts.ready);
await page.waitForTimeout(2500);
for (const id of await page.$$eval('.th', (frames) => frames.map((frame) => frame.id))) {
  const path = `${out}/${id}${scale === 1 ? '' : `@${scale}x`}.png`;
  await page.locator(`#${id}`).screenshot({ path });
  console.log(path);
}
await browser.close();
if (errors.length) {
  console.error(errors.join('\n'));
  process.exit(1);
}
