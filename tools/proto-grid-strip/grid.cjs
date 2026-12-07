const { chromium } = require('playwright'); const { play } = require('./setup.cjs');
const CSS = `
.mk-hide{display:none!important}
.oc{position:relative;flex:none;width:22px;height:22px;box-sizing:border-box;border:1px solid var(--color-ink);display:grid;place-items:center;background:var(--color-paper)}
.oc canvas{width:18px;height:18px;image-rendering:pixelated}
.oc.loves{background:var(--color-loves)}.oc.curious{background:var(--color-curious)}.oc.ignores{background:var(--color-ignores)}
.oc.hush{background:var(--color-paper);border-style:dashed}
.oc b{position:absolute;top:-1px;right:-1px;width:8px;height:8px;display:grid;place-items:center;background:var(--color-ink);color:var(--color-paper);font:600 7px/1 var(--font-display)}
.orow{display:flex;align-items:center;gap:2px;width:var(--roww);box-sizing:border-box}
.orow .n{flex:none;width:10px;margin-right:1px;font:10px/1 var(--font-display);color:var(--color-ink-soft);text-align:right}
.orow.is-new{outline:2px solid var(--accent);outline-offset:2px;animation:ohop .36s steps(3) 1}
@keyframes ohop{50%{transform:translateY(-3px)}}
@media (prefers-reduced-motion:reduce){.orow.is-new{animation:none}}
.ostrip{display:grid;grid-template-columns:repeat(auto-fill,var(--roww));grid-auto-flow:row dense;justify-content:start;column-gap:8px;row-gap:8px;align-items:center;min-height:26px;padding:8px;border-top:var(--border);background:var(--color-paper)}
.ostrip > .hud{grid-row:1;grid-column:-2/-1;justify-self:end;position:static!important;padding:0!important;background:none!important;border:0!important;box-shadow:none!important;margin:0!important;white-space:nowrap}
.ostrip > .hud.span2{grid-column:-3/-1}
.status > .hud.in-status{position:static!important;padding:0!important;background:none!important;border:0!important;box-shadow:none!important;margin:0!important;flex:none}
.ocbox{position:absolute;z-index:1;display:grid;grid-template-columns:repeat(var(--cols),var(--roww));column-gap:10px;row-gap:6px;padding:6px 8px;background:var(--color-paper);border:var(--border);box-shadow:var(--shadow-sm)}
.shell .scene-frame{min-height:26dvh!important}
`;
async function inject(p) {
  await p.addStyleTag({ content: CSS });
  await p.evaluate(() => window.dispatchEvent(new Event('resize'))); await p.waitForTimeout(300);
  return p.evaluate(() => {
    const R = (e) => e.getBoundingClientRect();
    const tileCanvas = (l) => document.querySelector(`#basket .tile[data-lure="${l}"] canvas`);
    const GLYPH = { loves: '♥', curious: '?', ignores: 'z' };
    const cell = (l, kind) => { const s = document.createElement('span'); s.className = 'oc ' + kind; const c = document.createElement('canvas'); const src = tileCanvas(l); c.width = src.width; c.height = src.height; c.getContext('2d').drawImage(src, 0, 0); s.append(c); if (GLYPH[kind]) { const g = document.createElement('b'); g.textContent = GLYPH[kind]; s.append(g); } return s; };
    const rows = [...document.querySelectorAll('#history li')].map((li) => [...li.querySelectorAll('.cell')].map((c) => ({ lure: (c.querySelector('canvas').getAttribute('aria-label') || '').toLowerCase(), kind: (c.querySelector('.mark').className.match(/mark-(\w+)/) || [])[1] })));
    const k = rows[0].length; const roww = 11 + k * 22 + (k - 1) * 2;
    const rowEls = () => rows.map((r, i) => { const row = document.createElement('div'); row.className = 'orow' + (i === rows.length - 1 ? ' is-new' : ''); row.style.setProperty('--roww', roww + 'px'); const n = document.createElement('span'); n.className = 'n'; n.textContent = i + 1; row.append(n); r.forEach((c) => row.append(cell(c.lure, c.kind))); return row; });
    const frame = document.querySelector('.scene-frame'); const hud = document.querySelector('.hud'); const realHud = hud; const gameBox = document.querySelector('#offers-box'); const bar = document.querySelector('#scene-bar');
    const nook = () => window.__nook();
    const hits = (a, b) => a.right > b.left && a.left < b.right && a.bottom > b.top && a.top < b.bottom;
    let mode = 'strip';
    gameBox.classList.add('mk-hide');
    if (innerWidth >= 700) {
      const box = document.createElement('div'); box.className = 'ocbox'; box.style.setProperty('--roww', roww + 'px'); rowEls().forEach((r) => box.append(r)); frame.append(box);
      const hr = hud && frame.contains(hud) && R(hud).width ? R(hud) : null; const fr = R(frame);
      outer: for (const cols of [1, 2]) for (const side of ['left', 'right']) {
        box.style.setProperty('--cols', cols); box.style.left = box.style.right = '';
        const hudHere = hr && (side === 'left' ? hr.left < fr.left + fr.width / 2 : hr.left >= fr.left + fr.width / 2);
        box.style.top = (hudHere ? hr.bottom - fr.top + 8 : 12) + 'px'; box.style[side] = '12px';
        const b = R(box);
        if (!hits(b, nook()) && !(hr && hits(b, hr)) && b.bottom <= fr.bottom - 8) { mode = `corner ${side}, ${cols} col`; break outer; }
      }
      if (mode === 'strip') box.remove();
    }
    if (mode === 'strip') {
      const strip = document.createElement('div'); strip.className = 'ostrip'; strip.style.setProperty('--roww', roww + 'px'); rowEls().forEach((r) => strip.append(r));
      bar.classList.add('mk-hide'); frame.after(strip);
      if (realHud) { const hud = realHud.cloneNode(true); hud.querySelectorAll('[id]').forEach((e) => e.removeAttribute('id')); hud.removeAttribute('id'); hud.classList.add('mock-hud'); realHud.classList.add('mk-hide'); strip.prepend(hud); hud.classList.remove('is-count', 'is-untagged');
        const colW = roww; const fits = () => R(hud).width <= colW + 0.5 && [...strip.querySelectorAll('.orow')].every((r) => !hits(R(r), R(hud)));
        const steps = [() => {}, () => hud.classList.add('is-count'), () => hud.classList.add('is-untagged'), () => { hud.classList.remove('is-untagged'); hud.classList.add('span2'); }];
        for (const s of steps) { s(); if (fits() || hud.classList.contains('span2')) break; }
        // If the badge would add a line of rows, it joins the status line instead.
        const lines = () => new Set([...strip.querySelectorAll('.orow')].map((r) => Math.round(R(r).top))).size;
        const withHud = lines(); const ph = document.createComment('hud'); hud.replaceWith(ph); const without = lines(); ph.replaceWith(hud);
        if (withHud > without) { const st = document.querySelector('#status'); hud.classList.add('is-count', 'is-untagged', 'in-status'); st.style.display = 'flex'; st.style.alignItems = 'baseline'; st.style.gap = '8px'; const t = document.createElement('span'); t.style.flex = '1'; t.append(...st.childNodes); st.append(t, hud); mode += ', badge joins the status line'; }
        else mode += hud.classList.contains('span2') ? ', badge on 2 columns' : hud.classList.contains('is-untagged') ? ', "N left" only' : hud.classList.contains('is-count') ? ', badge + "N left"' : ', badge + dots'; }
    }
    return mode;
  });
}
async function measure(p) {
  return p.evaluate(() => { const H = innerHeight; const R = (e) => e.getBoundingClientRect(); const out = []; const num = {};
    const hits = (a, b) => a.right > b.left + 0.5 && a.left < b.right - 0.5 && a.bottom > b.top + 0.5 && a.top < b.bottom - 0.5;
    const panel = document.querySelector('#panel-play'); const pr = R(panel); const dr = R(document.querySelector('.dish-row'));
    const tiles = [...document.querySelectorAll('#basket .tile')]; const tb = Math.max(...tiles.map((t) => R(t).bottom));
    const beside = dr.left >= Math.min(...tiles.map((t) => R(t).right)) - 1;
    const under = beside ? 0 : tb - dr.top; if (under > 0.5) out.push(`lures under the dish ${Math.ceil(under)}px`);
    const ob = R(document.querySelector('#offer-button')).bottom - Math.min(H, pr.bottom); if (ob > 0.5) out.push(`Offer cut ${Math.ceil(ob)}px`);
    const nt = Math.max(0, pr.top) - R(document.querySelector('#field-note')).top; if (nt > 0.5) out.push(`note cut ${Math.ceil(nt)}px`);
    const over = document.scrollingElement.scrollHeight - H; if (over > 0.5) out.push(`page scrolls ${over}px`);
    const nook = window.__nook(); const hist = document.querySelector('.ostrip,.ocbox');
    if (hits(R(hist), nook)) out.push('offers cover the nook');
    const hud = document.querySelector('.mock-hud') || document.querySelector('.hud'); if (hud && R(hud).width) { if (hits(R(hud), nook)) out.push('badge covers the nook'); for (const r of hist.querySelectorAll('.orow')) if (hits(R(r), R(hud))) { out.push('badge overlaps a row'); break; } }
    const rowsOut = [...hist.querySelectorAll('.orow')].some((r) => R(r).right > Math.min(innerWidth, R(hist).right) + 0.5); if (rowsOut) out.push('rows run off');
    const st = document.querySelector('#status'); if (st && R(st).height && hits(R(st), R(hist))) out.push('status overlaps');
    const small = [...document.querySelectorAll('#basket .tile, #dish .slot, #offer-button')].filter((e) => R(e).height < 43.5 || R(e).width < 43.5).length; if (small) out.push(`${small} taps under 44px`);
    num.scene = Math.round(R(document.querySelector('.scene-frame')).height / H * 100) + '%';
    num.perLine = (() => { const ys = new Set([...hist.querySelectorAll('.orow')].map((r) => Math.round(R(r).top))); return Math.ceil(hist.querySelectorAll('.orow').length / ys.size) + ' per line, ' + ys.size + ' lines'; })();
    num.history = Math.round(R(hist).height) + 'px';
    return { miss: out, ...num }; });
}
(async () => { const b = await chromium.launch(); const res = {};
  const sizes = (process.env.SIZES || '320x568,375x667,390x844,430x932,412x645,720x560,795x655,1000x760,768x1024,1280x800,1440x900').split(',');
  const kinds = (process.env.KINDS || 'regular,whisper,four').split(',');
  for (const s of sizes) for (const kind of kinds) { const [w, h] = s.split('x').map(Number);
    const ctx = await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 2, isMobile: w < 700, hasTouch: w < 700, reducedMotion: 'reduce' }); const p = await ctx.newPage();
    await play(p, kind); const mode = await inject(p); await p.waitForTimeout(250);
    await p.evaluate(() => { document.querySelector('#panel-play').scrollTop = 0; document.activeElement?.blur?.(); });
    const m = { mode, ...(await measure(p)) }; m.hudAt = await p.evaluate(() => { const h = document.querySelector('.mock-hud') || document.querySelector('.hud'); return h ? (h.closest('.ostrip') ? 'strip' : h.closest('.status') ? 'status line' : h.closest('.scene-frame') ? 'scene' : h.closest('#scene-bar') ? 'bar' : '?') + (h.getBoundingClientRect().width ? '' : ' (hidden!)') : 'none'; }); const name = `g-${s}-${kind}`; res[name] = m; console.log(name, JSON.stringify(m));
    await p.screenshot({ path: `${name}.png` }); await ctx.close(); }
  const f = 'grid.json'; const fs = require('fs'); const all = fs.existsSync(f) ? JSON.parse(fs.readFileSync(f)) : {}; fs.writeFileSync(f, JSON.stringify({ ...all, ...res }, null, 1)); await b.close(); })();
