/**
 * Storyboard of the game inside a schematic Reddit feed (phone and desktop).
 * Needs the preview server (npm run preview). Usage:
 *   node tools/preview/in-reddit/shoot.cjs [outDir]
 * The frame is neutral grey chrome on purpose: not Reddit's real UI.
 */
const { chromium } = require('playwright');
const path = require('node:path');
const out = process.argv[2] ?? '/tmp/in-reddit';
require('node:fs').mkdirSync(out, { recursive: true });
const frame = 'file://' + path.join(__dirname, 'frame.html');
(async () => {
  const b = await chromium.launch();
  for (const [mode, w, h, intro] of [['phone-feed',390,844,false],['phone-game',390,844,true],['desk-feed',1280,800,false],['desk-game',1280,800,true]]) {
    const phone = mode.startsWith('phone');
    const ctx = await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 2, isMobile: phone, hasTouch: phone });
    const p = await ctx.newPage();
    await p.goto(`${frame}#${mode}`);
    await p.waitForTimeout(1800);
    await p.screenshot({ path: `${out}/${mode}-0.png` });
    if (intro) {
      const f = p.frames().find((fr) => fr.url().includes('game.html'));
      await f.waitForSelector('#intro[open]', { timeout: 5000 }).catch(() => {});
      await f.evaluate(() => document.querySelector('#intro-start').click());
      await p.waitForTimeout(500);
      console.log(mode, 'intro open after click:', await f.evaluate(() => document.querySelector('#intro').open));
      for (const i of [0, 2, 4]) { await f.locator('#basket button').nth(i).dispatchEvent('pointerdown'); await p.waitForTimeout(120); }
      await p.waitForTimeout(300);
      await p.screenshot({ path: `${out}/${mode}-1.png` });
    }
    await ctx.close();
  }
  await b.close();
})();
