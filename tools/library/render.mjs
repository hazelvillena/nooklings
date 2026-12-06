/**
 * Redraw the art library from the game's own code: one PNG per sheet in
 * docs/images/library/, at 2x on the game's paper. Rerun after any art change.
 *
 *   npm run build && npm run preview     (in another terminal)
 *   node tools/library/render.mjs
 */
import { execFileSync } from 'node:child_process';
import { createRequire } from 'node:module';
import { mkdirSync, writeFileSync } from 'node:fs';

const require = createRequire(import.meta.url);
const { chromium } = require('playwright');
const out = 'docs/images/library';
mkdirSync(out, { recursive: true });

// The sheets ride along with the preview build, so they use its fonts and styles.
execFileSync('node_modules/.bin/rolldown', ['tools/library/sheets.ts', '--platform', 'browser', '--format', 'esm', '--file', 'dist/client/library.js'], { stdio: 'inherit' });
writeFileSync(
  'dist/client/library.html',
  `<!doctype html><html><head><meta charset="utf-8"><link rel="stylesheet" href="/game.css"><style>
html, body { display: block !important; height: auto !important; overflow: visible !important; margin: 0; background: var(--color-paper); color: var(--color-ink); font-family: var(--font-body); }
.lib-sheet { width: 1200px; padding: 48px; box-sizing: border-box; background: var(--color-paper); }
.lib-sheet h2 { margin: 0; font-family: var(--font-display); font-weight: 400; font-size: 40px; }
.lib-sheet h3 { margin: 32px 0 12px; font-family: var(--font-display); font-weight: 400; font-size: 20px; }
.lib-lede { margin: 8px 0 24px; font-size: 18px; color: var(--color-ink-soft); }
.lib-grid { display: grid; gap: 12px; }
.lib-tile { margin: 0; display: flex; flex-direction: column; align-items: center; gap: 2px; padding: 10px 8px 12px; background: var(--color-highlight); border: 2px solid var(--color-ink); text-align: center; min-width: 0; }
.lib-tile .lib-art { display: flex; align-items: flex-end; justify-content: center; gap: 8px; width: 100%; min-height: 72px; padding: 8px 0; margin-bottom: 6px; }
.lib-tile canvas { image-rendering: pixelated; max-width: 100%; }
.lib-tile canvas.lib-world, .lib-tile canvas.lib-yard { width: 100%; height: auto; aspect-ratio: 4 / 3; --scene-fit: cover; --home-fit: fill; }
.lib-tile figcaption { font-family: var(--font-display); font-size: 15px; overflow-wrap: anywhere; }
.lib-tile small { font-size: 12px; color: var(--color-ink-soft); line-height: 1.3; }
.lib-swatches { display: flex; gap: 0; width: 100%; height: 56px; border: 2px solid var(--color-ink); }
.lib-swatch { flex: 1; }
</style></head><body><script type="module" src="/library.js"></script></body></html>`
);

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1200, height: 900 }, deviceScaleFactor: 2 });
const errors = [];
page.on('pageerror', (error) => errors.push(error.message));
await page.goto('http://localhost:5178/library.html');
await page.waitForSelector('body[data-ready="1"]');
await page.waitForTimeout(2500);
for (const id of await page.$$eval('.lib-sheet', (sheets) => sheets.map((sheet) => sheet.id))) {
  await page.locator(`#${id}`).screenshot({ path: `${out}/${id}.png` });
  console.log(`${out}/${id}.png`);
}
await browser.close();
if (errors.length) {
  console.error(errors.join('\n'));
  process.exit(1);
}
