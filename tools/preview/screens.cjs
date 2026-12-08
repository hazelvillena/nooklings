/**
 * Screen sweep: every screen of the game at every window size we expect,
 * including Reddit's own expanded windows (the desktop modal and the in-app
 * full screen), checked for page scroll, sideways overflow and controls off
 * screen, with one screenshot per screen.
 *
 *   npm run build && npm run preview     (in another terminal)
 *   node tools/preview/screens.cjs [outDir]
 */
const { chromium } = require('playwright');
const fs = require('node:fs');

const base = 'http://localhost:5178';
const out = process.argv[2] ?? '/tmp/screens';
fs.mkdirSync(out, { recursive: true });
const LURES = ['berry', 'acorn', 'bell', 'feather', 'honey', 'lamp', 'ribbon', 'pinecone'];

// [name, width, height, touch, layout] — layout 'fit' means the page must never scroll.
const SIZES = [
  ['phone-se', 320, 568, true, 'stack'],
  ['phone-in-reddit-app', 375, 667, true, 'stack'],
  ['reddit-mobile-preview', 412, 645, false, 'stack'],
  ['phone', 390, 844, true, 'stack'],
  ['phone-large', 430, 932, true, 'stack'],
  ['tablet-portrait', 768, 1024, true, 'stack'],
  ['reddit-modal-small', 720, 560, false, 'fit'],
  ['reddit-modal', 795, 655, false, 'fit'],
  ['reddit-modal-large', 1000, 760, false, 'fit'],
  ['tablet-landscape', 1024, 768, true, 'fit'],
  ['laptop-fullscreen', 1440, 800, false, 'fit'],
  ['desktop-fullscreen', 1920, 1080, false, 'fit'],
];

async function check(p, label, layout, problems) {
  const r = await p.evaluate(() => {
    const doc = document.documentElement;
    const off = [...document.querySelectorAll('button, input, select, .tile, .slot')]
      .filter((el) => el.offsetParent !== null && !el.closest('details:not([open])'))
      .filter((el) => {
        const b = el.getBoundingClientRect();
        return b.width > 0 && (b.right > innerWidth + 1 || b.left < -1);
      })
      .map((el) => el.id || el.textContent.trim().slice(0, 16));
    // Stacked layout: the scene must never slide under the board's tabs.
    const scene = document.querySelector('.scene-frame')?.getBoundingClientRect();
    const board = document.querySelector('.board')?.getBoundingClientRect();
    const stacked = scene && board && board.left < scene.right - 4 && scene.height > 0;
    const overlap = stacked ? Math.round(scene.bottom - board.top) : 0;
    return { scrollY: doc.scrollHeight - innerHeight, scrollX: doc.scrollWidth - innerWidth, off, overlap };
  });
  const issues = [];
  if (r.scrollX > 1) issues.push(`sideways scroll ${r.scrollX}px`);
  if (layout === 'fit' && r.scrollY > 1) issues.push(`page scrolls ${r.scrollY}px`);
  if (r.overlap > 0) issues.push(`scene overlaps the board by ${r.overlap}px`);
  if (r.off.length) issues.push(`off screen: ${r.off.join(', ')}`);
  if (issues.length) problems.push(`${label}: ${issues.join('; ')}`);
  return r;
}

async function inView(p, selector) {
  return p.evaluate((sel) => {
    const el = document.querySelector(sel);
    if (!el) return false;
    const b = el.getBoundingClientRect();
    return b.top >= 0 && b.bottom <= innerHeight && b.width > 0;
  }, selector);
}

(async () => {
  const browser = await chromium.launch();
  const problems = [];
  const lines = [];
  let day = 1;
  for (const [name, width, height, touch, layout] of SIZES.filter(([n]) => !process.env.ONLY || process.env.ONLY.split(",").includes(n))) {
    const seed = `2027-01-${String(day++).padStart(2, '0')}`;
    const ctx = await browser.newContext({ viewport: { width, height }, deviceScaleFactor: 1, isMobile: touch, hasTouch: touch });
    const p = await ctx.newPage();
    const errors = [];
    p.on('pageerror', (e) => errors.push(e.message));
    const shot = (step) => p.screenshot({ path: `${out}/${name}-${step}.png` });

    await p.goto(`${base}/splash.html?seed=${seed}`);
    await p.waitForTimeout(600);
    await check(p, `${name} feed card`, 'fit', problems);
    await shot('0-feed');

    await p.goto(`${base}/game.html?seed=${seed}`);
    await p.waitForSelector('#basket button');
    await p.waitForTimeout(500);
    await shot('1-intro');
    const ctaIn = await inView(p, '#intro-start');
    // First visits are coached in play now; the rules window only opens from "?".
    const introOpen = await p.evaluate(() => Boolean(document.querySelector('#intro')?.open));
    if (introOpen && !ctaIn) problems.push(`${name} intro: "Let's go" not on screen`);
    await p.evaluate(() => { for (let i = 0; i < 3 && document.querySelector('#intro')?.open; i++) document.querySelector('#intro-start')?.click(); });
    await p.waitForTimeout(400);
    const r = await check(p, `${name} play`, layout, problems);
    await shot('2-play');
    const offerIn = await inView(p, '#offer-button');
    if (!offerIn) problems.push(`${name} play: Offer button below the fold`);

    const answer = (await (await fetch(`${base}/api/answer`)).json()).answer;
    const lures = await p.locator('#basket button').count();
    const wrong = LURES.slice(0, lures).filter((l) => !answer.includes(l));
    const offer = async (picks) => {
      for (let i = 0; i < 5; i += 1) {
        const f = p.locator('#dish .slot.is-filled');
        if ((await f.count()) === 0) break;
        await f.first().click();
      }
      for (const l of picks) {
        await p.locator(`#basket button[aria-label^="${l[0].toUpperCase()}${l.slice(1)}"]`).dispatchEvent('pointerdown');
        await p.waitForTimeout(60);
      }
      await p.click('#offer-button');
      await p.waitForTimeout(4200);
    };
    await offer([answer[1], ...wrong].slice(0, answer.length));
    await check(p, `${name} after 1 offer`, layout, problems);
    await offer([...answer].reverse());
    await check(p, `${name} after 2 offers`, layout, problems);
    await shot('3-offers');
    await p.click('#tips summary');
    await p.waitForTimeout(500);
    await check(p, `${name} tips open`, layout, problems);
    await shot('4-tips');
    await p.click('#tips summary');

    await offer(answer);
    await p.waitForTimeout(1500);
    await shot('5a-finish');
    await p.click('#finish-close');
    await p.waitForTimeout(400);
    await check(p, `${name} result`, layout, problems);
    await shot('5-result');
    // The next step leads the end screen: a wrapped gift if one waits (ADR 0041), else Share.
    const giftWaits = await p.evaluate(() => !document.querySelector('#result-gift')?.hidden);
    const nextIn = await inView(p, giftWaits ? '#result-gift' : '#share-button');
    if (!nextIn) problems.push(`${name} result: ${giftWaits ? 'the gift card' : 'Share'} not on screen after the win`);
    await p.evaluate(() => document.querySelector('#share-button')?.scrollIntoView({ block: 'center' }));
    await p.waitForTimeout(300);
    await shot('6-result-share');

    await p.click('#tab-journal');
    await p.waitForTimeout(1500);
    await check(p, `${name} home`, layout, problems);
    await shot('7-home');
    for (const view of ['guide', 'places']) {
      await p.click(`#seg-${view}`);
      await p.waitForTimeout(400);
      await check(p, `${name} home ${view}`, layout, problems);
      await shot(`8-home-${view}`);
    }
    if (errors.length) problems.push(`${name}: page errors: ${errors.join(' | ')}`);
    lines.push(`${name.padEnd(20)} ${String(width).padStart(4)} x ${String(height).padEnd(4)} ${layout.padEnd(5)} play page ${r.scrollY > 1 ? `scrolls ${r.scrollY}px` : 'fits'}, Offer ${offerIn ? 'on screen' : 'below the fold'}`);
    await ctx.close();
  }
  await browser.close();
  const report = [...lines, '', problems.length ? `Problems (${problems.length}):` : 'No problems.', ...problems.map((x) => `  - ${x}`)].join('\n');
  fs.writeFileSync(`${out}/report.txt`, report);
  console.log(report);
})();
