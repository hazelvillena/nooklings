/**
 * Plays the built app like a person would, at phone sizes with a notch and a
 * home bar, and checks that nothing hides under them, scrolls sideways,
 * reaches the network or still talks about Reddit. Saves a screenshot a step.
 *
 *   npm run build && npm run play [-- outDir]
 */
import { createRequire } from 'node:module';
import { mkdirSync, rmSync } from 'node:fs';
import { preview } from 'vite';
import { getAnswer } from '../dist-test/answers.mjs';

const { chromium } = createRequire(import.meta.url)('playwright');
const out = process.argv[2] ?? '/tmp/nooklings-app';
// Pictures from an earlier run would mix with this one's.
if (!process.env.ONLY) rmSync(out, { recursive: true, force: true });
mkdirSync(out, { recursive: true });
const server = await preview({ root: new URL('..', import.meta.url).pathname, preview: { port: Number(process.env.PORT ?? 5199), strictPort: true }, logLevel: 'warn' });
const url = `http://localhost:${process.env.PORT ?? 5199}/`;

const PHONES = [
  { name: 'iphone', width: 393, height: 852, top: 59, bottom: 34, scale: 3 },
  { name: 'android-small', width: 360, height: 640, top: 24, bottom: 24, scale: 2 },
  { name: 'iphone-se', width: 375, height: 667, top: 20, bottom: 0, scale: 2 },
  { name: 'ipad', width: 1032, height: 1376, top: 24, bottom: 20, scale: 2 },
];
const REDDIT_WORDS = /\b(sub|subs|reddit|comments?|upvotes?|votes?|flair|r\/\w+|u\/\w*|players?|sign in)\b/i;
const problems = [];
const browser = await chromium.launch();
process.on('uncaughtException', (error) => {
  console.error([...problems, error.message].join('\n'));
  process.exit(1);
});

for (const phone of PHONES.filter(({ name }) => !process.env.ONLY || process.env.ONLY.split(',').includes(name))) {
  const context = await browser.newContext({ viewport: { width: phone.width, height: phone.height }, deviceScaleFactor: phone.scale, isMobile: true, hasTouch: true });
  const page = await context.newPage();
  page.setDefaultTimeout(8000);
  await page.clock.install({ time: new Date(2027, 0, 4, 9) });
  const cdp = await context.newCDPSession(page);
  await cdp.send('Emulation.setSafeAreaInsetsOverride', { insets: { top: phone.top, bottom: phone.bottom, left: 0, right: 0 } });
  page.on('pageerror', (error) => problems.push(`${phone.name}: ${error.message}`));
  page.on('request', (request) => {
    if (!request.url().startsWith(url) && !request.url().startsWith('data:') && !request.url().startsWith('blob:')) problems.push(`${phone.name}: asked the network for ${request.url()}`);
  });
  let step = 0;
  const look = async (label) => {
    await page.waitForTimeout(450);
    step += 1;
    await page.screenshot({ path: `${out}/${phone.name}-${String(step).padStart(2, '0')}-${label}.png` });
    const seen = await page.evaluate(({ top, bottom }) => {
      const open = document.querySelector('dialog[open]');
      const visible = (element) => element.checkVisibility({ visibilityProperty: true, opacityProperty: true });
      const controls = [...(open ?? document).querySelectorAll('button, input')].filter(visible);
      const boxes = controls.map((element) => ({ name: element.id || element.textContent.trim().slice(0, 20), box: element.getBoundingClientRect() }));
      return {
        sideways: document.documentElement.scrollWidth - innerWidth,
        // At the top of the page nothing may sit under the clock; only a docked bar can reach the home bar.
        underClock: scrollY < 1 ? boxes.filter(({ box }) => box.height && box.top < top - 1 && box.bottom > 0).map(({ name }) => name) : [],
        offSide: boxes.filter(({ box }) => box.width && (box.right > innerWidth + 1 || box.left < -1)).map(({ name }) => name),
        words: (open ?? document.body).innerText,
        play: !document.querySelector('#play-area').hidden && !open && !document.querySelector('#panel-play').hidden,
        offerBottom: innerHeight - bottom - document.querySelector('#offer-button').getBoundingClientRect().bottom,
      };
    }, phone);
    const say = (text) => problems.push(`${phone.name} ${label}: ${text}`);
    if (seen.sideways > 0) say(`scrolls sideways by ${seen.sideways}px`);
    if (seen.underClock.length) say(`under the clock: ${seen.underClock.join(', ')}`);
    if (seen.offSide.length) say(`off the side: ${seen.offSide.join(', ')}`);
    if (seen.play && seen.offerBottom < 0) say(`Offer reaches ${-seen.offerBottom}px into the home bar`);
    const word = REDDIT_WORDS.exec(seen.words);
    if (word) say(`says "${seen.words.slice(Math.max(0, word.index - 30), word.index + 30).replace(/\n/g, ' ')}"`);
  };
  const tap = (selector) => page.locator(selector).first().tap();
  const closeAny = () => page.evaluate(() => { for (const dialog of document.querySelectorAll('dialog[open]')) dialog.close(); });
  const makeOffer = async (lures) => {
    await page.waitForFunction(() => !document.querySelector('.tile')?.disabled, undefined, { timeout: 15000 });
    // Clear hearts carried over, then set the dish in order.
    for (const slot of await page.locator('#dish .slot.is-filled').all()) {
      await page.waitForTimeout(650);
      await slot.tap();
    }
    await page.waitForTimeout(100);
    for (const lure of lures) await tap(`.tile[data-lure="${lure}"]`);
    await tap('#offer-button');
    await page.waitForTimeout(400);
  };
  const seedToday = (day) => page.evaluate((date) => {
    const save = JSON.parse(localStorage.getItem('CapacitorStorage.nooklings.save') ?? '{}');
    const place = save.places?.[date];
    return place ? `${date}@${place.toLowerCase().replace(/[^a-z]+/g, '-')}` : date;
  }, day);
  const wrong = (answer) => {
    const out = ['berry', 'acorn', 'bell', 'feather', 'honey', 'lamp', 'ribbon', 'pinecone'].filter((lure) => !answer.includes(lure));
    return [[out[0], answer[2], answer[1]], [out[1], answer[1], out[2]], [answer[0], answer[2], answer[1]], [out[0], out[1], out[2]], [out[3], out[1], out[0]]];
  };

  // Day one: the welcome, three offers, a new friend and everything after.
  await page.goto(url);
  await page.waitForSelector('#intro[open]');
  await look('welcome');
  await tap('#intro-start');
  await look('every-day');
  await tap('#intro-start');
  await look('first-look');
  const first = getAnswer('2027-01-04');
  await makeOffer(wrong(first)[0]);
  await page.waitForFunction(() => !document.querySelector('.tile').disabled, undefined, { timeout: 15000 });
  await look('after-one-offer');
  await makeOffer(first);
  await page.waitForSelector('#finish[open]', { timeout: 20000 });
  await look('new-friend');
  await tap('#finish-gift');
  await tap('.gift-box');
  await page.waitForSelector('.gift-choice');
  await look('gift');
  await tap('.gift-choice');
  await page.waitForTimeout(1500);
  await look('home');
  await tap('#tab-play');
  await page.evaluate(() => { document.querySelector('#fold-name').open = true; });
  await page.locator('#name-input').fill('Clementine');
  await page.locator('#name-form button').tap();
  await page.waitForTimeout(1200);
  await page.locator('#fold-name').scrollIntoViewIfNeeded();
  await look('named');
  await page.evaluate(() => { document.querySelector('#place-vote').open = true; });
  await tap('#place-chips .name-chip');
  const picked = await page.locator('#place-chips .is-mine strong').textContent();
  await page.waitForTimeout(1500);
  if (await page.locator('#finale[open]').count()) {
    await look('all-done');
    await tap('#finale-close');
  }
  await page.evaluate(() => scrollTo(0, 1e6));
  await look('end-of-result');
  await tap('#join-button');
  await page.waitForTimeout(300);
  if (!(await page.evaluate(() => document.querySelector('#join-button').hidden))) problems.push(`${phone.name}: the reminder button stayed`);
  await page.evaluate(() => scrollTo(0, 0));
  await tap('#settings-button');
  await look('settings');
  await tap('#settings .window-close');

  // Closed and opened again: everything is still there.
  await page.reload();
  await page.waitForFunction(() => !document.querySelector('#result').hidden);
  if (!(await page.locator('#reveal-title').textContent()).includes('Clementine')) problems.push(`${phone.name}: the name was forgotten`);
  await page.waitForSelector('#again[open]');
  await look('welcome-back');
  await tap('#again-x');
  await tap('#tab-journal');
  await page.waitForTimeout(700);
  await page.locator('.segments').scrollIntoViewIfNeeded();
  await look('friends');
  await tap('#seg-places');
  await page.evaluate(() => document.querySelector('.segments').scrollIntoView());
  await look('places');

  // The next morning: a new nookling, in the place picked, missed this time.
  await page.clock.setSystemTime(new Date(2027, 0, 5, 9));
  await page.reload();
  await page.waitForSelector('.tile');
  await page.waitForTimeout(500);
  await page.waitForTimeout(1500);
  await closeAny();
  if ((await page.locator('#place-name').textContent()) !== picked) problems.push(`${phone.name}: the next day isn't in ${picked}`);
  const second = getAnswer(await seedToday('2027-01-05'));
  const misses = wrong(second);
  for (const lures of misses.slice(0, 3)) await makeOffer(lures);
  await page.waitForFunction(() => !document.querySelector('.tile').disabled, undefined, { timeout: 15000 });
  await page.evaluate(() => { document.querySelector('#tips').open = true; });
  await page.waitForSelector('#notes li');
  await page.locator('#notes').scrollIntoViewIfNeeded();
  await look('hints');
  await page.evaluate(() => { document.querySelector('#tips').open = false; });
  for (const lures of misses.slice(3)) await makeOffer(lures);
  await page.waitForSelector('#finish[open]', { timeout: 20000 });
  await look('slipped-away');
  await context.close();
  console.log(`${phone.name}: ${step} screens`);
}
await browser.close();
await server.close();
if (problems.length) {
  console.error(problems.join('\n'));
  process.exit(1);
}
console.log('Played through with no problems.');
