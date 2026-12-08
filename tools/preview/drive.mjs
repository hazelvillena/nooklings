/**
 * Drive the preview in headless Chrome and save screenshots of key moments.
 *
 *   node tools/preview/drive.mjs [outDir] [seed]          full play-through
 *   node tools/preview/drive.mjs [outDir] --places        one scene per place
 *
 * The preview server (npm run preview) must be running on :5178.
 * Uses the Chrome DevTools Protocol directly; no extra dependencies.
 */
import { spawn } from 'node:child_process';
import { mkdirSync, writeFileSync } from 'node:fs';

const out = process.argv[2] ?? '/tmp/nooklings-shots';
const mode = process.argv[3] ?? '2026-12-03';
const base = 'http://localhost:5178';
const chromePath =
  process.env.CHROME ?? (process.platform === 'darwin' ? '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome' : '/opt/pw-browsers/chromium');
mkdirSync(out, { recursive: true });

const chrome = spawn(chromePath, ['--headless=new', '--no-sandbox', '--disable-gpu', '--hide-scrollbars', '--remote-debugging-port=9333', 'about:blank'], { stdio: 'ignore' });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
await sleep(1500);
const targets = await (await fetch('http://127.0.0.1:9333/json')).json();
const page = targets.find((t) => t.type === 'page');
const ws = new WebSocket(page.webSocketDebuggerUrl);
await new Promise((r) => ws.addEventListener('open', r));
let id = 0;
const pending = new Map();
ws.addEventListener('message', (event) => {
  const msg = JSON.parse(event.data);
  if (msg.id && pending.has(msg.id)) {
    pending.get(msg.id)(msg);
    pending.delete(msg.id);
  }
});
const send = (method, params = {}) =>
  new Promise((resolve) => {
    id += 1;
    pending.set(id, resolve);
    ws.send(JSON.stringify({ id, method, params }));
  });
const evaluate = async (expression) => (await send('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true })).result?.result?.value;
const viewport = (height) => send('Emulation.setDeviceMetricsOverride', { width: 400, height, deviceScaleFactor: 2, mobile: true });
const shot = async (name, clipSelector) => {
  const params = { format: 'png' };
  if (clipSelector) {
    const box = await evaluate(`(() => { const r = document.querySelector(${JSON.stringify(clipSelector)}).getBoundingClientRect(); return { x: r.x, y: r.y, width: r.width, height: r.height }; })()`);
    params.clip = { ...box, scale: 1 };
  }
  const { result } = await send('Page.captureScreenshot', params);
  writeFileSync(`${out}/${name}.png`, Buffer.from(result.data, 'base64'));
};
const open = async (seed, { fresh = true } = {}) => {
  if (fresh) await send('Network.clearBrowserCookies');
  await send('Page.navigate', { url: `${base}/game.html?seed=${seed}` });
  await sleep(1600);
};
const click = (selector) => evaluate(`document.querySelector(${JSON.stringify(selector)})?.click()`);

await send('Page.enable');
await viewport(860);

if (mode === '--places') {
  // Walk days until every place has been seen once; save the scene window.
  const seen = new Set();
  for (let day = 1; day <= 60 && seen.size < 13; day += 1) {
    const date = new Date(Date.UTC(2026, 11, day)).toISOString().slice(0, 10);
    await open(date);
    await click('#intro-start');
    await click('#intro-start');
    await sleep(300);
    const place = await evaluate(`document.querySelector('#place-name').textContent`);
    if (!place || seen.has(place)) continue;
    seen.add(place);
    await shot(`place-${seen.size}-${place.toLowerCase().replace(/\W+/g, '-')}`, '.scene-window');
  }
  console.log('places:', [...seen].join(', '));
} else {
  const seed = mode;
  await viewport(420);
  await send('Page.navigate', { url: `${base}/splash.html?seed=${seed}` });
  await sleep(1500);
  await shot('00-feed-card');
  await viewport(860);
  await evaluate(`localStorage.clear()`);
  await open(seed);
  await shot('01-onboarding');
  await click('#intro-start');
  await sleep(300);
  await shot('01b-onboarding-together');
  await click('#intro-start');
  await sleep(500);
  await shot('02-start');

  const answer = (await (await fetch(`${base}/api/answer`)).json()).answer;
  const all = ['berry', 'acorn', 'bell', 'feather', 'honey', 'lamp', 'ribbon', 'pinecone'];
  const wrong = all.filter((l) => !answer.includes(l));
  // The basket is shuffled daily, so find each lure by its label.
  const labels = await evaluate(`[...document.querySelectorAll('#basket button')].map((b) => b.textContent.trim().toLowerCase())`);
  const offers = [[wrong[0], answer[1], wrong[1]], [answer[0], answer[2], answer[1]], answer];
  const pickAndOffer = async (offer, name) => {
    for (const lure of offer) {
      const index = labels.findIndex((label) => label.includes(lure));
      await evaluate(`document.querySelectorAll('#basket button')[${index}].dispatchEvent(new PointerEvent('pointerdown', { bubbles: true }))`);
      await sleep(150);
    }
    await shot(`${name}-picked`);
    await click('#offer-button');
    await sleep(1100);
    await shot(`${name}-reacting`);
    await sleep(3000);
    await shot(`${name}-after`);
  };
  await pickAndOffer(offers[0], '03-offer1');
  await pickAndOffer(offers[1], '04-offer2');
  await click('#tips summary');
  await sleep(800);
  await shot('05-tips');
  await click('#tab-play');
  await sleep(300);
  await pickAndOffer(offers[2], '06-offer3');
  await sleep(1200);
  await shot('07-reveal');
  await click('#tab-journal');
  await sleep(1600);
  await shot('08-home-arrival');
  await click('#tab-play');
  await sleep(400);
  await viewport(1300);
  await sleep(400);
  await shot('09-result');
  await viewport(2400);
  await click('#tab-journal');
  await sleep(2000);
  await shot('10-home');
}

ws.close();
chrome.kill();
console.log('saved to', out);
