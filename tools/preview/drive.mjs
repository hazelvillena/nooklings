/**
 * Drive the preview in headless Chrome and save screenshots of key moments.
 * Usage: node tools/preview/drive.mjs [outDir]  (preview server must be running)
 * Uses the Chrome DevTools Protocol directly; no extra dependencies.
 */
import { spawn } from 'node:child_process';
import { mkdirSync, writeFileSync } from 'node:fs';

const out = process.argv[2] ?? '/tmp/nooklings-shots';
const seed = process.argv[3] ?? '2026-12-03';
mkdirSync(out, { recursive: true });
const chrome = spawn('google-chrome', ['--headless=new', '--no-sandbox', '--disable-gpu', '--hide-scrollbars', '--remote-debugging-port=9333', '--window-size=420,900', 'about:blank'], { stdio: 'ignore' });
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
  if (msg.id && pending.has(msg.id)) { pending.get(msg.id)(msg); pending.delete(msg.id); }
});
const send = (method, params = {}) => new Promise((resolve) => { id += 1; pending.set(id, resolve); ws.send(JSON.stringify({ id, method, params })); });
const evaluate = async (expression) => (await send('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true })).result?.result?.value;
const shot = async (name) => {
  const { result } = await send('Page.captureScreenshot', { format: 'png', captureBeyondViewport: false });
  writeFileSync(`${out}/${name}.png`, Buffer.from(result.data, 'base64'));
};
await send('Emulation.setDeviceMetricsOverride', { width: 420, height: 900, deviceScaleFactor: 1, mobile: true });
await send('Page.navigate', { url: `http://localhost:5178/game.html?seed=${seed}` });
await sleep(1500);
await shot('01-start');
const answer = (await (await fetch('http://localhost:5178/api/answer')).json()).answer;
const all = ['berry', 'acorn', 'bell', 'feather', 'honey', 'lamp'];
const labels = { berry: 'Berry', acorn: 'Acorn', bell: 'Bell', feather: 'Feather', honey: 'Honey', lamp: 'Moth-lamp' };
const wrong = all.filter((l) => !answer.includes(l));
const offers = [
  [wrong[0], answer[1], wrong[1]],
  [answer[0], answer[2], answer[1]],
  answer,
];
const pickAndOffer = async (offer, name) => {
  for (const lure of offer) {
    await evaluate(`[...document.querySelectorAll('#basket button')].find(b => b.textContent.includes(${JSON.stringify(labels[lure])})).click()`);
    await sleep(150);
  }
  await shot(`${name}-picked`);
  await evaluate(`document.querySelector('#offer-button').click()`);
  await sleep(900);
  await shot(`${name}-reacting`);
  await sleep(3200);
  await shot(`${name}-after`);
};
await pickAndOffer(offers[0], '02-offer1');
await evaluate(`document.querySelector('#tab-notes').click()`);
await sleep(800);
await shot('03-notes');
await evaluate(`document.querySelector('#tab-offer').click()`);
await pickAndOffer(offers[1], '04-offer2');
await pickAndOffer(offers[2], '05-offer3');
await sleep(800);
await send('Emulation.setDeviceMetricsOverride', { width: 420, height: 1200, deviceScaleFactor: 1, mobile: true });
await sleep(400);
await shot('06-result');
await evaluate(`document.querySelector('#note-button').click()`);
await sleep(500);
await shot('07-note-form');
await evaluate(`document.querySelector('#journal-button').click()`);
await sleep(1200);
await shot('08-journal');
ws.close();
chrome.kill();
console.log('saved to', out);
