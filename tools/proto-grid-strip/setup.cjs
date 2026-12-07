// Plays a Whisper day (2026-12-09) with 5 offers, mostly "not a heart", or a normal day (2026-12-03) with 4.
module.exports.play = async (p, kind = 'whisper') => {
  const seed = { whisper: '2026-11-04', four: '2026-11-06', normal: '2026-11-06', regular: '2026-12-03' }[kind];
  await p.goto(`http://localhost:5178/game.html?seed=${seed}`); await p.waitForSelector('#basket button'); await p.waitForTimeout(700);
  await p.evaluate(() => { for (let i = 0; i < 3 && document.querySelector('#intro')?.open; i++) document.querySelector('#intro-start')?.click(); });
  await p.evaluate(() => document.querySelector('#status-coach .coach-close')?.click());
  const answer = (await (await fetch('http://localhost:5178/api/answer')).json()).answer;
  const all = ['berry','acorn','bell','feather','honey','lamp','ribbon','pinecone']; const w = all.filter((l) => !answer.includes(l));
  const [a, b, c, d] = answer;
  // Whisper: 6 offers with no heart. Four-spot: 4 offers (5 is its last), a mix of ? and z, no heart.
  const taps = kind === 'regular' ? [[b, w[0], w[1]], [a, w[2], b], [c, w[3]]] : kind === 'whisper'
    ? [[w[0], w[1], w[2]], [b, c, w[3]], [c, w[0], a], [w[1], a, b], [w[3], w[4], w[0]], [b, w[2], a]]
    : [[b, w[0], w[1], a], [c, a, w[2], w[3]], [w[0], d, b, c], [d, c, a, b]];
  for (const offer of taps) {
    for (const l of offer) { const el = p.locator(`#basket button[data-lure="${l}"]`); await el.dispatchEvent('pointerdown'); await p.waitForTimeout(60); }
    await p.evaluate(() => document.querySelector('#offer-button').click()); await p.waitForTimeout(2300);
    await p.evaluate(() => document.querySelector('#status-coach .coach-close')?.click());
  }
  await p.waitForTimeout(400);
  return { answer, w, seed };
};
if (require.main === module) (async () => { const { chromium } = require('playwright'); const b = await chromium.launch();
  for (const kind of ['whisper', 'normal']) for (const [w, h] of [[390, 844], [390, 560]]) { const p = await (await b.newContext({ viewport: { width: w, height: h }, isMobile: true, hasTouch: true })).newPage();
    const r = await module.exports.play(p, kind);
    console.log(kind, w, h, JSON.stringify(r.answer), await p.evaluate(() => [...document.querySelectorAll('#history li')].map((li) => [...li.querySelectorAll('.cell')].map((c) => (c.querySelector('canvas')?.getAttribute('aria-label') || '-') + ':' + (c.querySelector('.mark')?.className.replace('mark ', '') || '')).join(' ')).join(' / ')), await p.evaluate(() => [...document.querySelectorAll('#dish .slot')].map((s) => s.className).join('|')));
    await p.screenshot({ path: `base-${kind}-${w}x${h}.png` }); }
  await b.close(); })();
