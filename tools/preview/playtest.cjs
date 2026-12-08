/**
 * Full playtest and stress test of the preview, on a phone and a desktop.
 *
 *   npm run preview                      (in another terminal, port 5178)
 *   node tools/preview/playtest.cjs [outDir] [--network]   (--network: only the server tests)
 *
 * Plays every path (win, lose, return visit, tips, share, join, home,
 * places), then stresses it: tiny and huge screens, keyboard only, reduced
 * motion, rapid tapping, failing and slow APIs. Saves a screenshot per step
 * and prints a report of console errors, page errors, overflow and timings.
 */
const { chromium } = require('playwright');
const fs = require('node:fs');

const base = 'http://localhost:5178';
const out = process.argv[2] ?? '/tmp/playtest';
fs.mkdirSync(out, { recursive: true });
const LURES = ['berry', 'acorn', 'bell', 'feather', 'honey', 'lamp', 'ribbon', 'pinecone'];
// The basket is in a new order each day, so tiles are found by name.
const tile = (page, lure) => page.locator(`#basket button[aria-label^="${lure[0].toUpperCase()}${lure.slice(1)}"]`);
const basketIndex = (page, lure) =>
  page.evaluate((name) => [...document.querySelectorAll('#basket button')].findIndex((el) => el.getAttribute('aria-label').toLowerCase().startsWith(name)), lure);
const report = [];
const note = (line) => {
  report.push(line);
  console.log(line);
};

const DEVICES = {
  phone: {
    viewport: { width: 390, height: 844 },
    deviceScaleFactor: 2,
    isMobile: true,
    hasTouch: true,
  },
  desktop: { viewport: { width: 1280, height: 800 }, deviceScaleFactor: 2 },
};

async function newPage(browser, device, extra = {}) {
  const context = await browser.newContext({ ...DEVICES[device], ...extra });
  const page = await context.newPage();
  page.problems = [];
  page.on(
    'console',
    (msg) =>
      msg.type() === 'error' && page.problems.push(`console: ${msg.text()}`)
  );
  page.on('pageerror', (error) =>
    page.problems.push(`pageerror: ${error.message}`)
  );
  return page;
}

const sleep = (page, ms) => page.waitForTimeout(ms);
const shot = async (page, name) =>
  page.screenshot({ path: `${out}/${name}.png` });
const answer = async () =>
  (await (await fetch(`${base}/api/answer`)).json()).answer;

async function openGame(page, seed, { skipIntro = true } = {}) {
  await page.goto(`${base}/game.html?seed=${seed}`);
  await page.waitForSelector('#basket button');
  await sleep(page, 500);
  if (skipIntro) {
    await page.evaluate(() => { for (let i = 0; i < 3 && document.querySelector('#intro')?.open; i++) document.querySelector('#intro-start')?.click(); });
    await sleep(page, 400);
  }
}

async function clearDish(page) {
  for (let guard = 0; guard < 4; guard += 1) {
    const filled = page.locator('#dish .slot.is-filled');
    if ((await filled.count()) === 0) return;
    await filled.first().click();
    await sleep(page, 80);
  }
}

async function pick(page, lures) {
  for (const lure of lures) {
    await tile(page, lure).dispatchEvent('pointerdown');
    await sleep(page, 120);
  }
}

async function offer(page, lures) {
  // Hearts carry over into the next dish; clear it so the offer is exactly `lures`.
  await clearDish(page);
  await pick(page, lures);
  await page.click('#offer-button');
  // Wait for the reactions to finish playing.
  await page
    .waitForFunction(
      () =>
        !document.querySelector('#offer-button')?.classList.contains('is-busy'),
      null,
      { timeout: 8000 }
    )
    .catch(() => {});
  await sleep(page, 3200);
}

/** Layout problems: horizontal overflow, or controls outside the screen. */
async function layoutCheck(page, label) {
  const result = await page.evaluate(() => {
    const doc = document.documentElement;
    const overflowX = doc.scrollWidth > window.innerWidth + 1;
    const offscreen = [...document.querySelectorAll('button:not([hidden])')]
      .filter((el) => el.offsetParent !== null)
      .filter((el) => {
        const r = el.getBoundingClientRect();
        return r.right > window.innerWidth + 1 || r.left < -1;
      })
      .map((el) => el.id || el.textContent.trim().slice(0, 20));
    const small = [...document.querySelectorAll('button:not([hidden]), select')]
      .filter(
        (el) => el.offsetParent !== null && !el.closest('dialog:not([open])')
      )
      .filter((el) => {
        const r = el.getBoundingClientRect();
        return r.width > 0 && (r.height < 24 || r.width < 24);
      })
      .map((el) => el.id || el.className || el.textContent.trim().slice(0, 20));
    return {
      overflowX,
      offscreen,
      small,
      scroll: doc.scrollHeight,
      height: window.innerHeight,
    };
  });
  if (result.overflowX) note(`  ! ${label}: page scrolls sideways`);
  if (result.offscreen.length)
    note(`  ! ${label}: buttons off screen: ${result.offscreen.join(', ')}`);
  if (result.small.length)
    note(
      `  ~ ${label}: targets under 24px: ${[...new Set(result.small)].join(', ')}`
    );
  return result;
}

function flush(page, label) {
  const problems = [...new Set(page.problems)];
  if (problems.length) note(`  ! ${label}: ${problems.join(' | ')}`);
  else note(`  ok ${label}: no console or page errors`);
  page.problems.length = 0;
}

async function winPath(browser, device) {
  note(`\n[${device}] Win path, tips, share, join, home, places`);
  const p = await newPage(browser, device);
  const seed = '2026-12-03';
  await p.goto(`${base}/splash.html?seed=${seed}`);
  await sleep(p, 1200);
  await shot(p, `${device}-00-feed-card`);
  await openGame(p, seed, { skipIntro: false });
  await sleep(p, 600);
  await shot(p, `${device}-01-intro`);
  await p.evaluate(() => { for (let i = 0; i < 3 && document.querySelector('#intro')?.open; i++) document.querySelector('#intro-start')?.click(); });
  await sleep(p, 500);
  await shot(p, `${device}-02-start`);
  await layoutCheck(p, 'start');

  const right = await answer();
  const wrong = LURES.filter((l) => !right.includes(l));
  await pick(p, [wrong[0], right[1]]);
  await shot(p, `${device}-03-two-picked`);
  await tile(p, right[1]).dispatchEvent('pointerdown'); // tap again: undo
  await sleep(p, 200);
  const afterUndo = await p.evaluate(
    () =>
      document.querySelectorAll('#dish .is-filled, #dish .slot.filled').length
  );
  note(`  tap a picked lure again -> spots filled: ${afterUndo} (expect 1)`);
  await pick(p, [right[1], wrong[1]]);
  await p.click('#offer-button');
  await sleep(p, 1100);
  await shot(p, `${device}-04-reacting`);
  await sleep(p, 3200);
  await shot(p, `${device}-05-after-offer-1`);
  await offer(p, [right[0], right[2], right[1]]);
  await shot(p, `${device}-06-after-offer-2`);
  await layoutCheck(p, 'after 2 offers');

  await p.click('#tips summary');
  await sleep(p, 700);
  await shot(p, `${device}-07-tips`);
  await p.click('#tips summary');
  await sleep(p, 300);

  await offer(p, right);
  await sleep(p, 1200);
  await shot(p, `${device}-08-reveal`);
  await layoutCheck(p, 'reveal');
  await sleep(p, 1200);
  await shot(p, `${device}-09a-finish-modal`);
  note(`  end modal open: ${await p.locator('#finish').evaluate((d) => d.open)}`);
  await p.click('#finish-close');
  await sleep(p, 400);
  await shot(p, `${device}-09b-card`);
  await p.click('#tab-journal');
  await sleep(p, 1600);
  await shot(p, `${device}-09-home-arrival`);
  await layoutCheck(p, 'home');
  await p.click('#seg-places');
  await sleep(p, 300);
  await sleep(p, 600);
  await shot(p, `${device}-10-places`);

  await p.click('#tab-play');
  await sleep(p, 500);
  await p.evaluate(() => window.scrollTo(0, 0));
  await shot(p, `${device}-11-result`);
  await p.evaluate(() =>
    document.querySelector('#result')?.scrollIntoView({ block: 'start' })
  );
  await sleep(p, 300);
  await shot(p, `${device}-12-result-actions`);
  await layoutCheck(p, 'result');

  await p.click('#share-button');
  await sleep(p, 800);
  const shareText = await p.locator('#share-button').textContent();
  note(`  share -> button reads "${shareText.trim()}"`);
  // The tip sits in its own folded row under "With the sub".
  await p.evaluate(() => { document.querySelector('#more-help').open = true; });
  // One-tap tips first; the builder sits behind "Write your own".
  await shot(p, `${device}-13a-tip-chips`);
  note(`  tip chips offered: ${await p.locator('#tip-chips button').count()}`);
  await p.click((await p.locator('#note-own').isVisible()) ? '#note-own' : '#note-button');
  await sleep(p, 500);
  await shot(p, `${device}-13-tip-form`);
  await p.evaluate(() => {
    const select = document.querySelector('#note-template');
    if (select && select.options.length > 1) {
      select.selectedIndex = 1;
      select.dispatchEvent(new Event('change', { bubbles: true }));
    }
  });
  await sleep(p, 200);
  await p.evaluate(() => {
    for (const id of ['#note-lure', '#note-slot']) {
      const el = document.querySelector(id);
      if (el && !el.hidden && el.options.length > 1) {
        el.selectedIndex = 1;
        el.dispatchEvent(new Event('change', { bubbles: true }));
      }
    }
  });
  await p.evaluate(() =>
    document.querySelector('#note-form button[type=submit]')?.click()
  );
  await sleep(p, 800);
  await shot(p, `${device}-14-tip-left`);
  const join = await p.locator('#join-button').isVisible();
  note(`  join button visible: ${join}`);
  if (join) {
    await p.click('#join-button');
    await sleep(p, 600);
    note(
      `  after join, button visible: ${await p.locator('#join-button').isVisible()}`
    );
  }

  // Return visit: reload, should land on the finished state.
  await p.goto(`${base}/game.html`);
  await sleep(p, 1500);
  await shot(p, `${device}-15-return-visit`);
  const resultShown = await p.locator('#result').isVisible();
  note(`  return visit shows result: ${resultShown}`);
  await p.goto(`${base}/splash.html`);
  await sleep(p, 1200);
  await shot(p, `${device}-16-feed-card-after`);
  note(
    `  feed card after playing: "${(await p.locator('button').first().textContent()).trim()}"`
  );
  flush(p, 'win path');
  await p.context().close();
}

async function losePath(browser, device) {
  note(`\n[${device}] Lose path (5 misses)`);
  const p = await newPage(browser, device);
  await openGame(p, '2026-12-05');
  const right = await answer();
  const tries = [];
  for (const a of LURES)
    for (const b of LURES)
      for (const c of LURES) {
        if (
          a !== b &&
          b !== c &&
          a !== c &&
          [a, b, c].join() !== right.join() &&
          tries.length < 5
        )
          tries.push([a, b, c]);
      }
  for (const [index, t] of tries.entries()) {
    await offer(p, t);
    if (index === 2) await shot(p, `${device}-20-three-misses`);
  }
  await sleep(p, 1200);
  await shot(p, `${device}-21-lost-reveal`);
  await sleep(p, 1200);
  await shot(p, `${device}-22-lost-result`);
  await layoutCheck(p, 'lost');
  flush(p, 'lose path');
  await p.context().close();
}

async function stress(browser, onlyNetwork = false) {
  if (!onlyNetwork) await stressScreensAndInput(browser);
  await stressNetwork(browser);
}

async function stressScreensAndInput(browser) {
  note('\n[stress] Screens');
  for (const [name, width, height, mobile] of [
    ['iphone-se', 320, 568, true],
    ['android-small', 360, 640, true],
    ['iphone-pro-max', 430, 932, true],
    ['tablet', 768, 1024, true],
    ['tablet-landscape', 1024, 768, true],
    ['laptop-short', 1280, 640, false],
    ['wide', 1920, 1080, false],
    ['ultrawide', 2560, 1080, false],
  ]) {
    const p = await (
      await browser.newContext({
        viewport: { width, height },
        deviceScaleFactor: 1,
        isMobile: mobile,
        hasTouch: mobile,
      })
    ).newPage();
    p.problems = [];
    p.on('pageerror', (e) => p.problems.push(e.message));
    await openGame(p, '2026-12-07');
    const r = await layoutCheck(p, `${name} ${width}x${height}`);
    note(
      `  ${name}: page ${r.scroll}px for a ${r.height}px screen${r.scroll > r.height ? ' (scrolls)' : ''}`
    );
    await shot(p, `stress-${name}`);
    for (const h of ['short', 'regular', 'tall']) {
      const px = { short: 320, regular: 384, tall: 512 }[h];
      await p.setViewportSize({ width: Math.min(width, 700), height: px });
      await p.goto(`${base}/splash.html`);
      await sleep(p, 700);
      const s = await p.evaluate(() => ({
        sx: document.documentElement.scrollWidth > innerWidth,
        sy: document.documentElement.scrollHeight > innerHeight + 1,
      }));
      if (s.sx || s.sy) note(`  ! feed card ${h} at ${name} width scrolls`);
    }
    if (p.problems.length) note(`  ! ${name}: ${p.problems.join(' | ')}`);
    await p.context().close();
  }

  note('\n[stress] Keyboard only (desktop)');
  {
    const p = await newPage(browser, 'desktop');
    await openGame(p, '2026-12-08');
    const right = await answer();
    for (const lure of right)
      await p.keyboard.press(String((await basketIndex(p, lure)) + 1));
    await shot(p, 'stress-keyboard-picked');
    await p.keyboard.press('Enter');
    await sleep(p, 6000);
    note(
      `  keys 1-6 + Enter win: reward card shown = ${await p.locator('#reveal').isVisible()}`
    );
    await p.keyboard.press('Tab');
    const focus = await p.evaluate(
      () =>
        document.activeElement?.id ||
        document.activeElement?.textContent?.trim().slice(0, 20)
    );
    note(`  first Tab after the win lands on: ${focus}`);
    await sleep(p, 300);
    flush(p, 'keyboard');
    await p.context().close();
  }

  note('\n[stress] Rapid tapping');
  {
    const p = await newPage(browser, 'phone');
    await openGame(p, '2026-12-09');
    for (let i = 0; i < 30; i += 1)
      await p
        .locator('#basket button')
        .nth(i % 6)
        .dispatchEvent('pointerdown');
    const filled = await p.evaluate(
      () =>
        [...document.querySelectorAll('#dish > *')].filter(
          (el) => el.textContent.trim() || el.querySelector('canvas')
        ).length
    );
    note(`  30 fast taps -> spots used: ${filled} (max 3)`);
    await pick(p, []);
    const offers = await p.evaluate(async () => {
      const button = document.querySelector('#offer-button');
      for (let i = 0; i < 5; i += 1) button.click();
      await new Promise((r) => setTimeout(r, 4500));
      return document.querySelectorAll('#history > li').length;
    });
    note(
      `  5 clicks on Offer at once -> offers recorded: ${offers} (expect 1)`
    );
    flush(p, 'rapid tapping');
    await p.context().close();
  }

  note('\n[stress] Reduced motion');
  {
    const p = await newPage(browser, 'phone', { reducedMotion: 'reduce' });
    await openGame(p, '2026-12-10');
    const right = await answer();
    const started = Date.now();
    await pick(p, right);
    await p.click('#offer-button');
    await p.waitForSelector('#reveal', { state: 'visible', timeout: 10000 }).catch(() => {});
    note(
      `  win to reward card: ${Date.now() - started} ms with reduced motion`
    );
    await shot(p, 'stress-reduced-motion-reveal');
    flush(p, 'reduced motion');
    await p.context().close();
  }
}

async function stressNetwork(browser) {
  note('\n[stress] Failing server');
  for (const [label, pattern, status] of [
    ['puzzle 500', '**/api/puzzle', 500],
    ['offer 500', '**/api/offer', 500],
    ['journal 500', '**/api/journal', 500],
    ['notes 500', '**/api/notes', 500],
  ]) {
    const p = await newPage(browser, 'phone');
    await p.route(pattern, (route) =>
      route.fulfill({
        status,
        contentType: 'application/json',
        body: JSON.stringify({ error: 'Server hiccup' }),
      })
    );
    await p.goto(`${base}/game.html?seed=2026-12-12`);
    await sleep(p, 1500);
    await p.evaluate(() => { for (let i = 0; i < 3 && document.querySelector('#intro')?.open; i++) document.querySelector('#intro-start')?.click(); });
    await sleep(p, 300);
    if (label === 'offer 500') {
      await pick(p, ['berry', 'acorn', 'bell']);
      await p.click('#offer-button').catch(() => {});
      await sleep(p, 1500);
    }
    if (label === 'journal 500') {
      await p.click('#tab-journal').catch(() => {});
      await sleep(p, 800);
    }
    if (label === 'notes 500') {
      await p.click('#tips summary').catch(() => {});
      await sleep(p, 800);
    }
    const seen = await p.evaluate(() =>
      [
        document.querySelector('#status')?.textContent,
        document.querySelector('.toast, [role=alert]')?.textContent,
      ]
        .filter(Boolean)
        .join(' / ')
    );
    note(
      `  ${label}: player sees "${(seen || '(nothing)').trim().slice(0, 110)}"`
    );
    await shot(p, `stress-${label.replace(' ', '-')}`);
    p.problems = p.problems.filter((x) => !x.includes('500'));
    flush(p, label);
    await p.context().close();
  }

  note('\n[stress] Slow network (400 ms latency, 1.6 Mbps)');
  {
    const p = await newPage(browser, 'phone');
    const cdp = await p.context().newCDPSession(p);
    await cdp.send('Network.emulateNetworkConditions', {
      offline: false,
      latency: 400,
      downloadThroughput: 200000,
      uploadThroughput: 90000,
    });
    for (const file of ['splash.html', 'game.html']) {
      const t0 = Date.now();
      await p.goto(`${base}/${file}?seed=2026-12-12`, { waitUntil: 'load' });
      const timing = await p.evaluate(() => {
        const paint = performance.getEntriesByName('first-contentful-paint')[0];
        const bytes =
          performance
            .getEntriesByType('resource')
            .reduce((s, r) => s + (r.transferSize || 0), 0) +
          (performance.getEntriesByType('navigation')[0]?.transferSize || 0);
        return {
          fcp: Math.round(paint?.startTime ?? -1),
          kb: Math.round(bytes / 1024),
        };
      });
      note(
        `  ${file}: first paint ${timing.fcp} ms, load ${Date.now() - t0} ms, ${timing.kb} KB`
      );
    }
    await p.context().close();
  }
}

(async () => {
  const browser = await chromium.launch();
  const onlyNetwork = process.argv.includes('--network');
  if (!onlyNetwork) {
    for (const device of ['phone', 'desktop']) {
      await winPath(browser, device);
      await losePath(browser, device);
    }
  }
  await stress(browser, onlyNetwork);
  await browser.close();
  fs.writeFileSync(`${out}/report.txt`, report.join('\n') + '\n');
  console.log(`\nSaved screenshots and report.txt to ${out}`);
})();
