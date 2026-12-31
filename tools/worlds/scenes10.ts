/** Batch ten: the tenth place from each of the twelve kinds of world. */
import { nook, star, type Pt, type World } from './scenes';
import { H, mix, Paint, rng, W } from './paint';

const TAU = Math.PI * 2;
const ring = (cx: number, cy: number, rx: number, ry: number, n: number, off = 0): Pt[] => Array.from({ length: n }, (_, i): Pt => { const a = (i / n) * TAU + off; return [cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]; });
const mod = (a: number, b: number): number => ((a % b) + b) % b;
const clearOf = (x: number, y: number, k = 30): boolean => Math.hypot(x - 100, y - 62) > k;
const curve = (a: Pt, b: Pt, c: Pt, n = 14): Pt[] => Array.from({ length: n + 1 }, (_, i): Pt => { const t = i / n; const u = 1 - t; return [u * u * a[0] + 2 * u * t * b[0] + t * t * c[0], u * u * a[1] + 2 * u * t * b[1] + t * t * c[1]]; });

/** A five-lobed maple leaf as an outline, tip pointing along a. */
const maple = (x: number, y: number, k: number, a: number): Pt[] => ([[0, 1], [0.13, 0.62], [0.32, 0.72], [0.28, 0.42], [0.72, 0.56], [0.62, 0.34], [0.95, 0.18], [0.5, -0.06], [0.56, -0.34], [0.1, -0.24], [0, -0.7], [-0.1, -0.24], [-0.56, -0.34], [-0.5, -0.06], [-0.95, 0.18], [-0.62, 0.34], [-0.72, 0.56], [-0.28, 0.42], [-0.32, 0.72], [-0.13, 0.62]] as Pt[]).map(([u, v]): Pt => [x + (v * Math.cos(a) - u * Math.sin(a)) * k, y + (v * Math.sin(a) + u * Math.cos(a)) * k]);

/* 109. The clams keep the best seats, and keep them warm. */
export function clamBed(): World {
  const p = new Paint(); const r = rng('clambed');
  p.bands(0, H, ['#54d4e4', '#38b8dc', '#2c98cc', '#2c78b4', '#34609c'], 2); for (let i = 0; i < 40; i += 1) { const x = r() * W; const y = r() * 40; p.stroke([[x, y], [x + 5, y - 2], [x + 10, y]], 0.8, '#a4f4f4'); }
  p.poly([[-2, 96], [40, 90], [90, 96], [150, 89], [202, 95], [202, 130], [-2, 130]], (x, y) => (Math.sin(x / 6 + y / 2) > 0.7 ? '#d4c4d4' : '#b4a4c4'));
  // A clam: back shell, ruffled lips, front shell in big folds.
  const clam = (q: Paint, x: number, y: number, k: number, c: readonly [string, string, string], m: readonly [string, string, string]): void => {
    const lip = (s: number, a: number, e: number): Pt[] => Array.from({ length: 61 }, (_, i): Pt => { const t = i / 60; const u = (t - 0.5) * 2; return [x + u * 66 * k * s, y + (a * Math.sqrt(Math.max(0, 1 - u * u)) + Math.sin(t * TAU * 4.5) * e * (1 - Math.abs(u) ** 6)) * k]; });
    q.oval(x, y + 2 * k, 65 * k, 34 * k, c[1]);
    q.poly([...lip(1, -52, 6), ...lip(0.96, 10, 3).reverse()], (u, v) => { const f = Math.sin(((u - x) / (66 * k)) * 14.1 + 1.57); return v < y - 40 * k ? c[0] : f > 0.6 ? c[0] : f < -0.6 ? c[2] : c[1]; });
    q.poly([...lip(0.95, -42, 6), ...lip(0.95, 34, 6).reverse()], (u, v) => { const d = Math.sin(((u - x) / (66 * k)) * 14 + (v - y) / (9 * k)); return d > 0.75 ? m[0] : d < -0.8 ? m[2] : m[1]; });
    q.poly([...lip(1, 32, 6), ...Array.from({ length: 21 }, (_, i): Pt => { const t = 1 - i / 20; const u = (t - 0.5) * 2; return [x + u * 58 * k, y + (24 + 36 * Math.sqrt(Math.max(0, 1 - u * u))) * k]; })], (u) => { const f = Math.sin(((u - x) / (66 * k)) * 14.1 + 1.57); return f > 0.55 ? c[0] : f < -0.55 ? c[2] : c[1]; }); };
  p.ink('#24285c', (q) => clam(q, 24, 88, 0.3, ['#fff4e4', '#f0d4cc', '#b494ac'], ['#a4fcc4', '#3cc48c', '#24846c'])); p.ink('#24285c', (q) => clam(q, 178, 86, 0.32, ['#fff4e4', '#f0d4cc', '#b494ac'], ['#ffd48c', '#f4945c', '#b45464']));
  p.ink('#24285c', (q) => clam(q, 100, 62, 1.1, ['#fffaf0', '#f4dcd0', '#b89cb4'], ['#b4a4ff', '#6c5ce4', '#4038a4']));
  for (let i = 0; i < 90; i += 1) { const a = r() * TAU; const d = 0.5 + r() * 0.42; const x = 100 + Math.cos(a) * 64 * d; const y = 60 + Math.sin(a) * 38 * d; if (Math.hypot((x - 100) / 33, (y - 62) / 27) > 1) p.oval(x, y, 1.2, 1, i % 3 ? '#5ce4f4' : '#d4c8ff'); }
  p.ink('#24285c', (q) => { q.oval(100, 62, 29, 23.6, '#5ce4f4'); q.oval(100, 62, 27, 21.4, '#d4fcff'); });
  const rim = nook(p, ['#ffffff', '#d4b8fc', '#7c68cc'], '#10143c', '#24285c', 4.4, true);
  for (const [x, y, c, k] of [[12, 122, '#ff8c9c', 1], [46, 125, '#ffc46c', 0.8], [190, 122, '#ff8c9c', 1], [160, 126, '#ffc46c', 0.7]] as const) p.ink('#5c2c5c', (q) => { for (let i = 0; i < 9; i += 1) { const a = Math.PI + 0.2 + (i / 8) * (Math.PI - 0.4); q.stroke([[x, y], [x + Math.cos(a) * 9 * k, y + Math.sin(a) * 13 * k]], 3 * k, c, 3.4 * k); } });
  for (const [x, y, s] of [[34, 34, 1], [168, 40, -1], [176, 22, -1]] as const) p.ink('#5c2434', (q) => { q.poly([[x - s * 6, y], [x - s * 11, y - 4], [x - s * 11, y + 4]], '#ff9c3c'); q.oval(x, y, 7, 4.4, (dx) => (Math.abs(dx * s - 0.35) < 0.16 || Math.abs(dx * s + 0.4) < 0.14 ? '#ffffff' : '#ff9c3c')); q.oval(x + s * 4.6, y - 1, 0.8, 0.9, '#1d1a24'); });
  return { ground: p, rim };
}

/* 110. Land that got tired of holding still. */
export function floatingIslands(): World {
  const p = new Paint(); const r = rng('floatingislands');
  p.bands(0, H, ['#74b4fc', '#94ccfc', '#bce4fc', '#e4f0f4', '#fce8d4', '#fcd0c4'], 1);
  const cloud = (x: number, y: number, k: number): void => { for (const [dx, dy, s] of [[-16, 2, 8], [-5, -4, 11], [9, -1, 10], [20, 3, 6]] as const) p.oval(x + dx * k, y + (dy + 3) * k, s * k, s * 0.6 * k, '#d8dcf8'); for (const [dx, dy, s] of [[-16, 1, 7.6], [-5, -5, 10.6], [9, -2, 9.6], [20, 2, 5.6]] as const) p.oval(x + dx * k, y + dy * k, s * k, s * 0.56 * k, '#ffffff'); };
  cloud(30, 104, 1.2); cloud(176, 112, 1.3); cloud(164, 16, 0.7);
  const isle = (x: number, y: number, w: number, h: number, sd: number): void => { p.ink('#3c2c54', (q) => { const n = 9; const pts: Pt[] = [[x - w, y]]; for (let i = 1; i < n; i += 1) { const t = i / n; const e = Math.sin(t * Math.PI) ** 0.8; pts.push([x - w + 2 * w * t, y + h * e * (i % 2 ? 1 : 0.72 + mod(i * sd, 3) * 0.06)]); } pts.push([x + w, y]); q.poly(pts, (u, v) => { const f = mod(Math.floor((u - x + 200 + (v - y) * 0.16) / (w * 0.22)), 3); return u < x - w * 0.6 ? '#f0c4a4' : u > x + w * 0.6 ? '#8c5c74' : ['#d4a08c', '#bc8480', '#e0b098'][f] as string; }); }); p.ink('#1c5444', (q) => { const pts: Pt[] = curve([x - w - 2, y - 2], [x, y - 11 * (w / 50)], [x + w + 2, y - 2], 20); for (let i = 0; i <= 20; i += 1) pts.push([x + w + 2 - ((2 * w + 4) * i) / 20, y + (i % 2 ? 5 : 1.6) * Math.min(1, w / 26)]); q.poly(pts, (u, v) => (v < y - 3 * (w / 50) - Math.abs(u - x) * 0.02 ? '#b4ec74' : '#6cc464')); }); };
  isle(26, 44, 19, 19, 2); isle(178, 58, 17, 18, 1); isle(168, 92, 9, 9, 2); isle(34, 82, 9, 10, 1);
  const puff = (x: number, y: number, k: number, c: string, l: string, d: string): void => p.ink('#2c3c54', (q) => { q.rect(x - 1.1 * k, y - 8 * k, x + 1.1 * k, y, '#a4705c'); q.ball(x, y - 13 * k, 7 * k, 7 * k, l, c, d); });
  puff(20, 42, 0.8, '#fc9cb4', '#ffd4dc', '#c45c84'); puff(33, 42, 0.6, '#84d47c', '#c8f4a4', '#449464'); puff(178, 56, 0.9, '#ffc464', '#ffe8a4', '#d4844c');
  isle(100, 32, 60, 88, 2);
  puff(62, 28, 0.9, '#84d47c', '#c8f4a4', '#449464'); puff(132, 27, 1.1, '#fc9cb4', '#ffd4dc', '#c45c84'); puff(120, 26, 0.7, '#fc9cb4', '#ffd4dc', '#c45c84');
  // A stream with nowhere to land.
  p.ink('#2c6cac', (q) => q.poly([[138, 32], [148, 33], [151, 60], [152, 96], [146, 112], [140, 96], [140, 60]], (x, y) => (mod(x + Math.sin(y / 7) * 1.4, 4) < 1.4 ? '#ffffff' : '#8cdcfc'))); for (let i = 0; i < 26; i += 1) p.oval(146 + (r() - 0.5) * 16, 100 + r() * 20, 1.5, 1.3, i % 2 ? '#ffffff' : '#c4f0ff');
  for (const [x, y] of [[62, 62], [78, 96], [118, 92]] as Pt[]) { p.stroke(curve([x, y - 12], [x - 4, y + 4], [x + 2, y + 14]), 1.4, '#6c4458', 0.4); }
  p.ink('#3c2c54', (q) => q.oval(100, 62, 28, 22.4, '#fce4cc'));
  const rim = nook(p, ['#fff4dc', '#e4ac94', '#945c74'], '#1c1434', '#3c2c54', 4.4, true);
  for (const [x, y, s] of [[60, 104, 1], [70, 112, 1], [178, 88, -1]] as const) p.ink('#2c2c54', (q) => { q.stroke([[x - 6, y - 3], [x, y], [x + 6, y - 3]], 1.8, s > 0 ? '#ff7c6c' : '#ffd45c', 1); });
  return { ground: p, rim };
}

/* 111. Grand design, dug by small teeth. */
export function moleHalls(): World {
  const p = new Paint(); const r = rng('molehalls');
  for (let y = 0; y < H; y += 0.5) for (let x = 0; x < W; x += 0.5) { const n = Math.sin(x / 9 + y / 14) + Math.sin(y / 7 - x / 19); p.dot(x, y, n > 1.2 ? '#a45c5c' : n < -1.2 ? '#6c3848' : '#844850'); }
  p.fleck(['#a45c5c', '#844850'], '#c47c6c', 90, r, [[0, 0], [1, 0]]);
  // Rooms: lit arches on three floors.
  const room = (x: number, y: number, w: number, h: number): void => { p.ink('#34182c', (q) => { q.poly([[x - w, y], [x - w, y - h * 0.5], ...curve([x - w, y - h * 0.5], [x - w * 0.9, y - h], [x, y - h]), ...curve([x, y - h], [x + w * 0.9, y - h], [x + w, y - h * 0.5]), [x + w, y]], (u, v) => (Math.hypot((u - x) / w, (v - y + h * 0.4) / h) < 0.62 ? '#ffd494' : '#ecac74')); q.rect(x - w - 1, y, x + w + 1, y + 2.6, '#fce0b4'); }); };
  room(26, 34, 18, 26); room(174, 34, 18, 26); room(24, 80, 17, 28); room(176, 80, 17, 28); room(34, 122, 22, 24); room(166, 122, 22, 24); room(76, 20, 10, 14); room(124, 20, 10, 14);
  for (const [a, b, c] of [[[42, 30], [54, 34], [62, 44]], [[158, 30], [146, 34], [138, 44]], [[40, 76], [48, 78], [56, 72]], [[160, 76], [152, 78], [144, 72]]] as const) { p.ink('#34182c', (q) => q.stroke(curve(a, b, c), 9, '#ecac74')); p.stroke(curve(a, b, c), 5, '#ffd494'); }
  const pot = (x: number, y: number, c: string): void => p.ink('#34182c', (q) => { q.poly([[x - 3, y], [x - 4, y - 5], [x + 4, y - 5], [x + 3, y]], c); q.stroke([[x, y - 5], [x - 2, y - 10]], 1.4, '#6cbc6c'); q.stroke([[x, y - 5], [x + 3, y - 9]], 1.4, '#6cbc6c'); });
  const rat = (x: number, y: number, s: number): void => p.ink('#5c2440', (q) => { q.oval(x, y - 3.6, 6, 3.8, '#ffb4b4'); q.oval(x + s * 5, y - 5, 3.2, 2.8, '#ffccc8'); q.stroke([[x - s * 5, y - 3], [x - s * 9, y - 1]], 1, '#ffb4b4'); q.dot(x + s * 5.6, y - 5.6, '#1d1a24'); q.rect(x + s * 7.4 - 0.5, y - 4, x + s * 7.4 + 0.5, y - 2, '#ffffff'); });
  pot(14, 34, '#5c9ccc'); rat(28, 34, 1); p.ink('#34182c', (q) => { q.rect(162, 26, 184, 34, '#8c5ca4'); q.rect(162, 22, 166, 34, '#6c4484'); q.oval(170, 25, 4, 2.4, '#ffffff'); }); rat(178, 26, -1); 
  p.ink('#34182c', (q) => { q.rect(14, 70, 30, 72, '#c47c4c'); q.rect(16, 72, 18, 80, '#c47c4c'); q.rect(26, 72, 28, 80, '#c47c4c'); q.ball(22, 66, 4.4, 4, '#ffd4a4', '#dc8c5c', '#a45444'); }); rat(34, 80, -1); pot(186, 80, '#ff8c74'); rat(172, 80, 1);
  for (const x of [22, 30, 38, 46]) p.ink('#34182c', (q) => q.ball(x, 118.6, 4, 3.6, '#fce4ac', '#d4a464', '#94643c')); rat(168, 122, -1); pot(152, 122, '#5c9ccc'); for (const x of [76, 124]) p.ink('#34182c', (q) => q.oval(x, 15, 2.4, 3, '#fff8d4'));
  // The rotunda: columns, a dome, and a stair of honour.
  p.ink('#34182c', (q) => { q.poly([[56, 104], [56, 48], ...curve([56, 48], [60, 22], [100, 20]), ...curve([100, 20], [140, 22], [144, 48]), [144, 104]], (x, y) => { const d = Math.hypot((x - 100) / 44, (y - 58) / 38); return d > 0.93 && y < 58 ? '#fcd4a4' : Math.abs(Math.sin(Math.atan2(y - 62, x - 100) * 10)) < 0.16 ? '#d48c6c' : '#f0b484'; }); });
  for (const s of [-1, 1]) p.ink('#34182c', (q) => { const x = 100 + s * 40; q.rect(x - 5, 46, x + 5, 104, '#fce0b4'); for (const d of [-2.4, 0.6]) q.rect(x + d, 50, x + d + 1.4, 101, '#d49c84'); q.rect(x - 7, 42, x + 7, 47, '#fff0d0'); q.rect(x - 7, 101, x + 7, 105, '#fff0d0'); });
  for (let i = 0; i < 5; i += 1) p.ink('#34182c', (q) => q.rect(74 - i * 6, 101 + i * 5.4, 126 + i * 6, 108 + i * 5.4, i % 2 ? '#fce0b4' : '#fff0d0')); p.poly([[92, 101], [108, 101], [116, 128], [84, 128]], (_, y) => (mod(y - 101, 5.4) < 1 ? '#a43c54' : '#dc5c6c'));
  p.ink('#34182c', (q) => q.oval(100, 62, 28, 22.4, '#fff0d0'));
  const rim = nook(p, ['#fffae4', '#f0b88c', '#ac6860'], '#1c0c1c', '#34182c', 4.4, true);
  return { ground: p, rim };
}

/* 112. Someone raked for an hour. Someone else has plans. */
export function autumnMaples(): World {
  const p = new Paint(); const r = rng('autumnmaples');
  p.bands(0, 86, ['#7cc4e4', '#a4d8e4', '#d4ece0', '#fcf0c8'], 0.6);
  for (let i = 0; i < 13; i += 1) p.oval(i * 17, 74, 14, 14 + mod(i * 5, 9), ['#f4b464', '#ec9454', '#fccc7c'][i % 3] as string); p.bands(78, H, ['#c4cc64', '#a4b854', '#84a44c'], 1.6);
  for (const [x, k] of [[16, 1], [184, 1.1]] as Pt[]) { p.ink('#3c2434', (q) => { q.poly([[x - 6 * k, 98], [x - 3.4 * k, 70], [x - 4 * k, 30], [x + 4 * k, 30], [x + 3.4 * k, 70], [x + 7 * k, 98]], (u) => (u < x - 1.4 * k ? '#a4746c' : '#7c5058')); q.stroke([[x, 52], [x + (x < 100 ? 15 : -15), 34]], 3, '#7c5058', 1.4); }); }
  for (let i = 0; i < 150; i += 1) { const s = i % 2 ? 1 : -1; const x = 100 + s * (54 + r() ** 0.7 * 56); const y = -2 + r() * 44 * Math.min(1, (Math.abs(x - 100) - 30) / 50); p.poly(maple(x, y, 6.4, r() * TAU), ['#e4443c', '#f4743c', '#fca444', '#c43444', '#ffc85c'][i % 5] as string); }
  // The heap, laid back to front.
  p.oval(100, 119, 84, 8, '#5c7c3c');
  const cs: readonly (readonly [string, string])[] = [['#f4743c', '#ffac64'], ['#e4443c', '#ff8464'], ['#fca444', '#ffd47c'], ['#c43444', '#ec6464'], ['#ffc85c', '#fff0a4']];
  p.ink('#5c1c2c', (q) => q.poly([[20, 119], [34, 96], [48, 66], [66, 38], [88, 22], [112, 22], [134, 38], [152, 66], [166, 96], [180, 119], [140, 124], [60, 124]], '#c4483c'));
  const spots: [number, number, number][] = []; for (let row = 0; row < 11; row += 1) { const y = 26 + row * 9; const w = 16 + row * 6.8; const n = Math.floor(w / 6); for (let i = 0; i <= n; i += 1) spots.push([100 - w + (2 * w * (i + (row % 2) * 0.5)) / (n + 0.5) + (r() - 0.5) * 3, y + (r() - 0.5) * 3, row]); }
  spots.forEach(([x, y, row], i) => { const [c, l] = cs[mod(i * 3 + row, 5)] as readonly [string, string]; const a = Math.PI / 2 + (r() - 0.5) * 2.4; const k = 11 + r() * 2.4; p.ink('#74242c', (q) => { const m = maple(x, y, k, a); q.poly(m, (u, v) => ((u - x) * Math.sin(a) - (v - y) * Math.cos(a) > 0 ? c : l)); q.stroke([m[10] as Pt, m[0] as Pt], 0.6, '#fff0b4'); }); });
  p.ink('#5c1c2c', (q) => q.oval(100, 62, 28, 22.4, '#ffe8a4'));
  const rim = nook(p, ['#fff0b4', '#f49c4c', '#b4483c'], '#200c1c', '#5c1c2c', 4.4, true);
  p.ink('#4c2430', (q) => { q.stroke([[176, 50], [154, 112]], 2.4, '#dcac6c'); q.stroke([[142, 110], [164, 118]], 2.6, '#74a4bc'); for (let i = 0; i < 6; i += 1) q.stroke([[143 + i * 4, 111 + i * 1.5], [141 + i * 4, 119 + i * 1.5]], 1.2, '#74a4bc'); });
  for (const [x, y] of [[40, 56], [58, 14], [150, 46], [128, 10], [28, 76]] as Pt[]) p.ink('#74242c', (q) => q.poly(maple(x, y, 5.4, x), '#fca444')); for (const [x, y] of [[26, 122], [60, 126], [184, 121]] as Pt[]) p.ink('#4c2430', (q) => { q.oval(x, y, 3.4, 3.6, '#dca454'); q.oval(x, y - 3, 4, 2.2, '#8c5448'); q.rect(x - 0.6, y - 6.4, x + 0.6, y - 4.6, '#8c5448'); });
  return { ground: p, rim };
}

/* 113. Ten million berries, bobbing. One of them is a house. */
export function cranberryBog(): World {
  const p = new Paint(); const r = rng('cranberrybog');
  p.bands(0, 52, ['#b4d8f4', '#d4e4f4', '#f4e8e8'], 0.4); for (let i = 0; i < 40; i += 1) { const x = i * 5.4 - 4; const h = 13 + r() * 13; p.poly([[x - 5, 50], [x, 50 - h], [x + 5, 50]], i % 3 ? '#5c8c84' : '#7ca898'); } p.rect(0, 48, W, 54, '#c49c5c');
  p.bands(53, H, ['#7cb4dc', '#5c94cc', '#4c7cbc'], 0.6);
  // Berries in drifts: tiny far off, plump up close.
  const berry = (x: number, y: number, k: number, i: number): void => { const c = ([['#ffa49c', '#e43c4c', '#941c44'], ['#ff8c8c', '#cc2c4c', '#7c1840'], ['#ffc4b4', '#f46464', '#ac2c4c']] as const)[mod(i, 3)] as readonly [string, string, string]; if (k < 1.6) { p.oval(x, y, k, k, c[1]); p.dot(x - 0.5, y - 0.5, c[0]); } else p.ink('#5c1434', (q) => { q.ball(x, y, k, k * 0.92, c[0], c[1], c[2]); q.dot(x - k * 0.4, y - k * 0.4, '#ffffff'); }); };
  for (let y = 56; y < 134; y += Math.max(1.6, (y - 50) * 0.075)) { const k = 0.8 + (y - 54) * 0.062; for (let x = -4; x < 206; x += k * 2.1) { const open = Math.sin(x / 21 + y / 8) + Math.sin(y / 5 - x / 33); if (open > 0.95 && y < 112) continue; berry(x + (r() - 0.5) * k, y + (r() - 0.5) * k * 0.7, k * (0.9 + r() * 0.2), Math.floor(r() * 9)); } }
  for (const y of [70]) p.ink('#5c4430', (q) => q.stroke(curve([-4, y + 4], [30, y - 10], [58, y - 6]), 2.6, '#fcc454'));
  // The big one.
  p.ink('#5c1434', (q) => { q.oval(100, 64, 55, 52, (dx, dy) => { const l = dx + dy; const d = Math.hypot(dx, dy); return l < -0.95 ? '#ff9c94' : l > 0.86 ? '#94204c' : d > 0.9 && l > 0 ? '#ac2850' : l > 0.4 ? '#cc3050' : '#e84454'; }); q.poly(Array.from({ length: 10 }, (_, i): Pt => { const a = (i / 10) * TAU - Math.PI / 2; const k = i % 2 ? 5 : 11; return [100 + Math.cos(a) * k, 17 + Math.sin(a) * k * 0.5]; }), '#7c1c44'); });
  p.stroke(curve([57, 52], [62, 32], [78, 24]), 5, '#fff0e8', 2.4); p.oval(55, 61, 2.2, 3, '#fff0e8');
  p.ink('#5c1434', (q) => q.oval(100, 62, 28, 22.4, '#ffe0d4'));
  const rim = nook(p, ['#fff4ec', '#ff8c84', '#b43454'], '#200c1c', '#5c1434', 4.4, true);
  for (let i = 0; i < 20; i += 1) { const x = 44 + i * 6; berry(x, 116 + Math.sin(i * 1.7) * 2 - Math.abs(x - 100) * 0.05, 5, i); }
  p.ink('#1c4c3c', (q) => { for (const [x, y, a] of [[24, 30, 0.3], [178, 26, 2.8]] as const) { const e: Pt = [x + Math.cos(a) * 26, y + Math.sin(a) * 10 - 8]; q.stroke([[x - Math.cos(a) * 30, y + 6], [x, y], e], 1.4, '#8c5c54'); for (let i = 0; i < 6; i += 1) { const t = i / 5; const u = x + (e[0] - x) * t; const v = y + (e[1] - y) * t; q.oval(u, v + (i % 2 ? 4 : -4), 3, 4.4, i % 2 ? '#5ca464' : '#9cd474'); } } }); berry(32, 38, 4.6, 0); berry(166, 34, 4.6, 2); berry(40, 34, 4, 1);
  return { ground: p, rim };
}

/* 114. A waterfall that stopped mid-sentence. */
export function frozenFalls(): World {
  const p = new Paint(); const r = rng('frozenfalls');
  p.bands(0, 60, ['#3c3478', '#5c4c98', '#9470b4', '#e4a4c4'], 0.8); for (let i = 0; i < 24; i += 1) star(p, r() * W, r() * 26, '#fff4e4', i % 5 === 0);
  const pine = (x: number, y: number, k: number): void => p.ink('#1c1c44', (q) => { for (let i = 0; i < 4; i += 1) { q.poly([[x - (11 - i * 2.2) * k, y - i * 8 * k], [x, y - (15 + i * 8) * k], [x + (11 - i * 2.2) * k, y - i * 8 * k]], '#34547c'); q.poly([[x - (6 - i) * k, y - (6.6 + i * 8) * k], [x, y - (15 + i * 8) * k], [x + (6 - i) * k, y - (6.6 + i * 8) * k]], '#ecf0ff'); } });
  for (const [x, y, k] of [[8, 34, 0.7], [24, 30, 0.8], [178, 30, 0.8], [194, 35, 0.7], [160, 26, 0.6], [42, 26, 0.6]] as const) pine(x, y, k);
  p.rect(34, 12, 166, 110, '#34407c'); p.fleck(['#34407c'], '#4c60a4', 60, r, [[0, 0], [0, 1], [0, 2]]);
  // Cliff on both sides, snow on the ledges.
  p.ink('#1c1c44', (q) => { for (const s of [-1, 1]) { const X = (d: number): number => 100 + s * d; q.poly([[X(104), 26], [X(70), 24], [X(58), 30], [X(64), 52], [X(56), 76], [X(62), 104], [X(104), 112]], (x, y) => { const v = Math.floor((y + Math.sin(x / 9) * 3) / 11); return ['#6c5c8c', '#54487c', '#7c6c9c'][mod(v, 3)] as string; }); q.poly([[X(106), 28], [X(70), 26], [X(56), 32], [X(58), 24], [X(74), 18], [X(106), 20]], '#ffffff'); q.poly([[X(106), 62], [X(80), 58], [X(62), 62], [X(64), 57], [X(84), 52], [X(106), 56]], '#ecf0ff'); q.poly([[X(106), 90], [X(88), 87], [X(74), 91], [X(80), 84], [X(106), 82]], '#ecf0ff'); } });
  // Icicles as organ pipes, long ones either side of the bay.
  const pipe = (x: number, t: number, w: number, l: number, i: number): void => p.ink('#24387c', (q) => q.poly([[x - w, t], [x + w, t], [x + w * 0.9, t + l * 0.7], [x + w * 0.3, t + l * 0.94], [x, t + l], [x - w * 0.4, t + l * 0.92], [x - w * 0.9, t + l * 0.66]], (u, v) => { const d = (u - x) / w; const c = i % 2 ? '#a4e4f4' : '#8cccf0'; return d < -0.4 ? '#f4ffff' : d > 0.5 ? '#6c9cdc' : mod(v + i * 5, 23) < 1.2 ? '#e4fcff' : c; }));
  for (let i = 0; i < 17; i += 1) { const x = 44 + i * 7; pipe(x, 18, 5, 84 + Math.sin(i * 1.9) * 8, i); }
  for (let i = 0; i < 12; i += 1) { const x = 46 + i * 9.8; const e = Math.abs(x - 100) / 54; pipe(x, 16, 5.6, 20 + e * 58 + Math.sin(i * 2.3) * 6, i + 1); }
  p.ink('#1c1c44', (q) => q.poly([[38, 14], [62, 8], [100, 11], [140, 7], [162, 14], [160, 24], [146, 21], [130, 25], [112, 21], [92, 25], [74, 21], [56, 25], [40, 22]], (_, y) => (y > 20 ? '#c8d4f8' : '#ffffff')));
  p.ink('#24387c', (q) => { q.oval(100, 63, 38, 32, (dx, dy) => { const f = mod(Math.floor((Math.atan2(dy, dx) + Math.PI) * 2.6), 3); return dx + dy < -0.7 ? '#ffffff' : ['#d4f8fc', '#b4e8f8', '#94d0f4'][f] as string; }); q.oval(100, 62, 28, 22.4, '#f4ffff'); });
  const rim = nook(p, ['#ffffff', '#b4e4f8', '#6c94dc'], '#101440', '#24387c', 4.4, true);
  // Pool of ice, snow banks, footprints.
  p.poly([[-2, 104], [40, 99], [100, 102], [160, 99], [202, 104], [202, 130], [-2, 130]], '#ecf0ff'); p.ink('#5c7cc4', (q) => q.oval(100, 112, 64, 9, (dx, dy) => (Math.abs(mod(dx * 5 + dy * 1.4, 2) - 1) < 0.1 ? '#ffffff' : '#a4d4f4'))); for (const [x, k] of [[52, 5], [70, 7], [88, 5], [116, 6], [134, 8], [150, 5]] as Pt[]) p.ink('#24387c', (q) => q.poly([[x - k * 0.8, 107], [x - k * 0.2, 107 - k * 1.6], [x + k * 0.8, 107]], (u) => (u < x ? '#f4ffff' : '#8cccf0')));
  for (let i = 0; i < 9; i += 1) { const x = 14 + i * 5.6; const y = 124 - i * 1.3 + (i % 2) * 2.6; p.oval(x, y, 1.6, 1.1, '#a4acdc'); } for (let i = 0; i < 50; i += 1) { const x = r() * W; const y = r() * H; if (clearOf(x, y)) p.dot(x, y, '#ffffff'); }
  return { ground: p, rim };
}

/* 115. Stones that float. Nobody here finds it odd. */
export function pumiceShore(): World {
  const p = new Paint(); const r = rng('pumiceshore');
  p.bands(0, 62, ['#fcb4c4', '#fcc8c4', '#fcdcc8', '#fcf0d4'], 0.5); p.oval(158, 40, 13, 13, '#fffaec'); p.poly([[-2, 62], [14, 50], [30, 32], [38, 32], [56, 52], [72, 62]], (x, y) => (y < 39 ? '#fff0ec' : x < 34 ? '#c49cc4' : '#a47cb4')); for (const [x, y, k] of [[36, 27, 5], [42, 20, 6], [52, 14, 7]] as const) p.oval(x, y, k, k * 0.7, '#fff4f4');
  p.bands(62, H, ['#8cecdc', '#5cdcd4', '#3cc4cc', '#34a8bc', '#2c8ca8'], 1.4); for (let i = 0; i < 60; i += 1) { const x = r() * W; const y = 65 + r() * 60; p.stroke([[x, y], [x + 7, y]], 0.8, i % 2 ? '#d4fff4' : '#34a8bc'); }
  const stone = (x: number, y: number, a: number, b: number, sd: number, ink = '#54405c'): void => { const pts = Array.from({ length: 16 }, (_, i): Pt => { const t = (i / 16) * TAU; const k = 1 + Math.sin(i * 2.4 + sd) * 0.07; return [x + Math.cos(t) * a * k, y + Math.sin(t) * b * k]; }); p.ink(ink, (q) => q.poly(pts, (u, v) => { const l = (u - x) / a + (v - y) / b; return l < -0.62 ? '#fffaf0' : l > 0.68 ? '#a894ac' : '#e0d0d0'; })); const n = Math.floor(a * b * 0.06) + 3; for (let i = 0; i < n; i += 1) { const t = r() * TAU; const d = Math.sqrt(r()) * 0.82; const k = Math.min(3.4, 0.7 + r() * a * 0.07); const u = x + Math.cos(t) * a * d; const v = y + Math.sin(t) * b * d; if (a > 40 && Math.hypot((u - 100) / 31, (v - 62) / 26) < 1.1) continue; p.oval(u + 0.5, v + 0.5, k, k * 0.8, '#fffaf0'); p.oval(u, v, k, k * 0.8, '#947c9c'); } };
  for (let i = 0; i < 34; i += 1) { const y = 67 + (i / 34) * 26; stone(mod(i * 47, 206) - 2, y, 2.4 + (y - 64) * 0.12, 1.6 + (y - 64) * 0.08, i); }
  p.oval(100, 105, 68, 9, '#2c8ca8'); stone(100, 63, 57, 46, 1.4);
  p.ink('#54405c', (q) => q.oval(100, 62, 28, 22.4, '#fffaf0'));
  const rim = nook(p, ['#ffffff', '#e4d0cc', '#a48cac'], '#1c1430', '#54405c', 4.4, true);
  for (let x = 60; x < 140; x += 0.5) { const y = 97 + Math.sin(x / 6) * 1.1 + (1 - ((x - 100) / 40) ** 2) * 7; p.rect(x, y, x + 0.5, y + 1.8, '#f4fffa'); if (y + 1.8 < 112) p.rect(x, y + 1.8, x + 0.5, 112, '#2c8ca8'); }
  for (const [x, y, a, i] of [[14, 104, 12, 3], [184, 102, 13, 5], [40, 118, 9, 1], [160, 119, 10, 2], [72, 122, 6, 7], [128, 121, 7, 4], [100, 125, 5, 6], [8, 124, 8, 8], [194, 124, 7, 9]] as const) { p.oval(x, y + a * 0.5, a * 1.2, a * 0.36, '#d4fff4'); stone(x, y, a, a * 0.66, i); }
  p.ink('#3c2c48', (q) => { const x = 184; const y = 94; q.oval(x, y - 8, 5, 7, '#ffffff'); q.oval(x + 2, y - 8, 3, 6, '#8c6c64'); q.oval(x - 1, y - 17, 3.6, 3.4, '#a88474'); q.poly([[x - 4, y - 18], [x - 10, y - 16], [x - 4, y - 15]], '#8cb4cc'); q.dot(x - 2, y - 17.6, '#1d1a24'); q.oval(x - 2.6, y, 2.6, 1.3, '#3cb4f4'); q.oval(x + 2.6, y, 2.6, 1.3, '#3cb4f4'); });
  return { ground: p, rim };
}

/* 116. Every button here has lost its coat and found its friends. */
export function buttonBox(): World {
  const p = new Paint(); const r = rng('buttonbox');
  p.poly([[0, 0], [W, 0], [W, H], [0, H]], (x, y) => (mod(x + y, 16) < 8 !== mod(x - y, 16) < 8 ? '#5c4470' : '#543c68'));
  const cs = [['#ffb4b4', '#fc6c7c', '#b43c64'], ['#b4e8ff', '#5cb4ec', '#3474b4'], ['#fff0a4', '#fcc84c', '#c4843c'], ['#c4f4b4', '#6cc474', '#3c8c64'], ['#e4ccff', '#a47ce4', '#6c4cac'], ['#ffffff', '#f4e4dc', '#b8a0ac'], ['#ffd0a4', '#fc944c', '#b85444'], ['#b4fcec', '#4cc8b8', '#2c8890']] as const;
  const button = (x: number, y: number, k: number, i: number): void => { const c = cs[mod(i, 8)] as readonly [string, string, string]; const n = i % 3 === 0 ? 2 : 4; p.oval(x + 1.4, y + 2, k, k, '#38244c'); p.ink('#2c1c40', (q) => { if (i % 5 === 4) q.poly(Array.from({ length: 24 }, (_, j): Pt => { const a = (j / 24) * TAU; const d = k * (1 + Math.sin(a * 6) * 0.08); return [x + Math.cos(a) * d, y + Math.sin(a) * d]; }), c[1]); else q.ball(x, y, k, k, c[0], c[1], c[2]); q.oval(x, y, k * 0.72, k * 0.72, (dx, dy) => (Math.hypot(dx, dy) > 0.86 ? (dx + dy > 0 ? c[0] : c[2]) : c[1])); }); for (let j = 0; j < n; j += 1) { const a = (j / n) * TAU + i * 0.7 + 0.78; p.oval(x + Math.cos(a) * k * 0.27, y + Math.sin(a) * k * 0.27, Math.max(0.8, k * 0.12), Math.max(0.8, k * 0.12), '#2c1c40'); } };
  const set: [number, number, number][] = []; for (let t = 0; t < 2600 && set.length < 130; t += 1) { const k = t < 500 ? 11 + r() * 5 : t < 1300 ? 7 + r() * 4 : 3.4 + r() * 3; const x = r() * W; const y = r() * H; if (Math.hypot(x - 100, (y - 62) * 1.06) < 54 + k * 0.86) continue; if (set.some(([a, b, c]) => Math.hypot(a - x, b - y) < (c + k) * 0.96)) continue; set.push([x, y, k]); } set.forEach(([x, y, k], i) => button(x, y, k, i * 3 + (i % 7)));
  // The best button: coral enamel, gilt edge, stitched with sky thread.
  p.oval(103, 67, 54, 51, '#38244c');
  p.ink('#2c1c40', (q) => { q.oval(100, 62, 53, 50, (dx, dy) => (dx + dy < -0.8 ? '#fff4b4' : dx + dy > 0.8 ? '#c4803c' : '#fccc5c')); q.oval(100, 62, 47, 44, (dx, dy) => { const d = Math.hypot(dx, dy); const a = Math.atan2(dy, dx); const pet = Math.abs(Math.sin(a * 4)) * 0.16 + 0.74; return Math.abs(d - pet) < 0.035 ? '#ffe4c4' : d < pet ? '#fc8474' : dx + dy < -0.7 ? '#ff9c8c' : '#e8606c'; }); });
  for (let i = 0; i < 16; i += 1) { const a = (i / 16) * TAU; p.ink('#2c1c40', (q) => q.oval(100 + Math.cos(a) * 50, 62 + Math.sin(a) * 47, 1.4, 1.4, '#ffffff')); }
  p.ink('#2c1c40', (q) => q.oval(100, 62, 28, 22.4, '#ffe8d4'));
  const rim = nook(p, ['#fff4e4', '#ff9c84', '#b8485c'], '#180c24', '#2c1c40', 4.4, true);
  p.ink('#2c3c64', (q) => { q.stroke([...curve([8, 116], [40, 96], [60, 114]), ...curve([60, 114], [80, 130], [104, 119]), ...curve([104, 119], [130, 106], [150, 122])], 1.6, '#8ce4fc'); q.stroke([[146, 119], [178, 98]], 1.8, '#e4ecf8', 0.6); q.oval(148, 118, 2.2, 1.6, '#e4ecf8'); });
  return { ground: p, rim };
}

/* 117. Crack a dull brown rock and get the whole sunset at once. */
export function opalSeam(): World {
  const p = new Paint(); const r = rng('opalseam');
  for (let y = 0; y < H; y += 0.5) for (let x = 0; x < W; x += 0.5) { const v = Math.floor((y + Math.sin(x / 21) * 5 + Math.sin(x / 8) * 1.4) / 8); const c = ['#5c3c40', '#6c4848', '#50343c', '#7c5650'][mod(v * 3 + (v >> 1), 4)] as string; p.dot(x, y, Math.sin(x * 0.8 + y * 1.9) > 0.95 ? '#94705c' : c); }
  // Opal: seeded cells, each flashing its own color, brighter at the edge.
  const seeds: [number, number, number][] = Array.from({ length: 260 }, (_, i): [number, number, number] => [r() * W, r() * H, i]);
  const hues = ['#5ce4d4', '#4ca4f4', '#a47cf4', '#fc7cb4', '#ffb45c', '#8cec7c', '#5cd0fc', '#f4e46c', '#dc74ec'];
  const top = (x: number): number => 34 + Math.sin(x / 19) * 7 + Math.sin(x / 7) * 2 - 24 * Math.exp(-(((x - 100) / 42) ** 2)); const bot = (x: number): number => 92 + Math.sin(x / 16 + 2) * 6 + Math.sin(x / 6) * 2 + 20 * Math.exp(-(((x - 100) / 42) ** 2));
  const opal = (x: number, y: number): string => { let a = 1e9; let b = 1e9; let k = 0; for (const [u, v, i] of seeds) { const d = (u - x) ** 2 + ((v - y) * 1.2) ** 2; if (d < a) { b = a; a = d; k = i; } else if (d < b) b = d; } const e = Math.sqrt(b) - Math.sqrt(a); const c = hues[mod(k * 5 + (k >> 2), 9)] as string; const band = mod(x * 0.6 + y + k * 3, 9); return e < 0.7 ? '#fffaf4' : band < 2 ? mix(c, '#ffffff', 0.6) : band > 6.6 ? mix(c, '#4c4cac', 0.28) : mix(c, '#ffffff', 0.14); };
  for (let x = 0; x < W; x += 0.5) for (let y = 0; y < H; y += 0.5) { const t = top(x); const b = bot(x); if (y < t - 3 || y > b + 3) continue; p.dot(x, y, y < t - 1.4 || y > b + 1.4 ? '#24142c' : y < t || y > b ? '#e4c4a4' : opal(x, y)); }
  for (const [x, y, a, b] of [[24, 112, 13, 6], [170, 10, 15, 6], [176, 116, 9, 5], [36, 12, 9, 4]] as const) { p.ink('#24142c', (q) => q.oval(x, y, a + 1.6, b + 1.6, '#e4c4a4')); for (let u = -a; u < a; u += 0.5) for (let v = -b; v < b; v += 0.5) if (Math.hypot(u / a, v / b) < 1) p.dot(x + u, y + v, opal(x + u, y + v)); }
  p.ink('#24142c', (q) => { q.oval(100, 62, 32, 26.4, (dx, dy) => (dx + dy < -0.5 ? '#ffffff' : dx + dy > 0.8 ? '#c4a8dc' : '#f0e4fc')); q.oval(100, 62, 28, 22.4, '#fffaf4'); });
  const rim = nook(p, ['#ffffff', '#d4c4fc', '#8c74bc'], '#140c24', '#24142c', 4.4, true);
  for (const [x, y] of [[40, 46], [160, 52], [66, 28], [138, 96], [22, 76], [184, 80], [70, 100]] as Pt[]) star(p, x, y, '#ffffff', true);
  p.ink('#24142c', (q) => { q.stroke([[122, 124], [146, 106]], 2.6, '#d4a064'); q.poly([[138, 100], [144, 98], [156, 108], [154, 114], [148, 109], [141, 105]], '#b4c4d4'); });
  return { ground: p, rim };
}

/* 118. After dark, the termite towers switch their lights on. */
export function termitePlain(): World {
  const p = new Paint(); const r = rng('termiteplain');
  p.bands(0, 96, ['#141c4c', '#1c2c64', '#2c407c', '#48588c', '#7c7494'], 1.2);
  for (let i = 0; i < 420; i += 1) { const t = r(); const x = -10 + t * 220; const y = 74 - t * 74 + (r() + r() + r() - 1.5) * 24; if (y < 88) p.dot(x, y, ['#fff4e4', '#a4b4ec', '#c4a4e4', '#6c7cc4'][i % 4] as string); } for (let i = 0; i < 26; i += 1) star(p, r() * W, r() * 70, '#ffffff', i % 4 === 0);
  p.bands(90, H, ['#4c4464', '#3c3858', '#2c2c4c', '#24243f'], 1.6);
  const tower = (x: number, y: number, w: number, h: number, sd: number): void => { p.ink('#1c1030', (q) => { const n = 5; const tips = Array.from({ length: n }, (_, i): Pt => [x - w * 0.62 + (i * w * 1.24) / (n - 1), y - h * (1 - Math.abs(i - 2 + Math.sin(sd) * 0.6) * 0.17)]); const pts: Pt[] = [[x - w, y]]; tips.forEach(([u, v], i) => { pts.push([u - w * 0.16, v + h * 0.09], [u, v], [u + w * 0.15, v + h * 0.1]); if (i < n - 1) pts.push([u + w * 0.17, v + h * 0.2]); }); pts.push([x + w, y]); q.poly(pts, (u, v) => { const f = Math.sin(((u - x) / w) * 10 + Math.sin(v / 9) * 0.5); return u < x - w * 0.5 ? '#c47c7c' : u > x + w * 0.52 ? '#5c3458' : f > 0.6 ? '#b46c74' : f < -0.7 ? '#744464' : '#94546c'; }); }); const m = Math.floor(w * h * 0.013) + 6; for (let i = 0; i < m; i += 1) { const v = y - 2 - r() * h * 0.74; const t = (y - v) / h; const u = x + (r() - 0.5) * 2 * w * (0.86 - t * 0.35); if (w > 40 && Math.hypot((u - 100) / 31, (v - 62) / 26) < 1.1) continue; p.glow((a, b) => { const d = Math.hypot(a - u, b - v); return d < 3.4 ? 0.4 : 0; }, '#8cfc7c'); p.oval(u, v, 0.8, 0.8, '#e4ffc4'); } };
  tower(22, 96, 8, 26, 1); tower(56, 94, 5, 16, 2); tower(150, 95, 6, 20, 3); tower(176, 98, 11, 36, 4); tower(10, 112, 12, 34, 5); tower(192, 116, 11, 30, 2);
  tower(100, 116, 56, 114, 0);
  p.ink('#1c1030', (q) => q.oval(100, 62, 28, 22.4, '#f0b49c'));
  const rim = nook(p, ['#ffd8bc', '#c47c7c', '#643c5c'], '#100818', '#1c1030', 4.4, true);
  for (let i = 0; i < 150; i += 1) { const x = r() * W; const y = 104 + r() * 24; const h = 4 + (y - 100) * 0.28; p.stroke([[x, y], [x + (r() - 0.5) * 3, y - h]], 0.8, ['#6c6484', '#948494', '#4c4868'][i % 3] as string, 0.4); }
  for (let i = 0; i < 16; i += 1) { const x = r() * W; const y = 20 + r() * 96; if (!clearOf(x, y, 60)) continue; p.glow((a, b) => (Math.hypot(a - x, b - y) < 2.6 ? 0.5 : 0), '#8cfc7c'); p.dot(x, y, '#f4ffd4'); }
  return { ground: p, rim };
}

/* 119. Stripes to the horizon, and one very comfortable shoe. */
export function tulipFields(): World {
  const p = new Paint(); const r = rng('tulipfields');
  p.bands(0, 52, ['#8cc8f4', '#b0dcf8', '#d4ecf8', '#f4f4ec'], 0.4); for (const [x, y, k] of [[40, 18, 1.3], [160, 14, 1.1], [100, 30, 0.7]] as const) for (const [dx, dy, s] of [[-14, 1, 6], [-5, -4, 9], [7, -1, 8], [16, 2, 5]] as const) p.oval(x + dx * k, y + dy * k, s * k, s * 0.6 * k, '#ffffff');
  p.rect(0, 50, W, 54, '#8cb494'); for (let i = 0; i < 24; i += 1) p.oval(i * 9, 50, 4, 3 + mod(i * 3, 4), '#74a484');
   for (const x of [164, 172, 180, 188]) p.poly([[x - 1.6, 52], [x, 32], [x + 1.6, 52]], '#5c9474');
  const rows = [['#ff8c9c', '#e4406c'], ['#ffe474', '#fcb434'], ['#ffffff', '#ecd4e4'], ['#d49cfc', '#9454d4'], ['#ffb474', '#f46c3c'], ['#ffb4dc', '#ec64a4']] as const;
  for (let y = 53; y < H; y += 0.5) for (let x = 0; x < W; x += 0.5) { const z = (y - 46) / 18; const u = (x - 100) / z + 600; const i = Math.floor(u / 18); const f = mod(u, 18); const c = rows[mod(i, 6)] as readonly [string, string]; const v = Math.log(z) * 34; const cell = Math.floor(f / 3) + Math.floor(v) * 1; const g = f < 3; p.dot(x, y, g ? (f < 1.4 ? '#4c8c54' : '#74b45c') : mod(cell, 2) ? c[0] : mod(cell * 7 + i, 5) ? c[1] : '#5ca45c'); }
  // The clog, big as a barge, painted for best.
  p.oval(102, 112, 88, 8, '#4c7c4c');
  const body: Pt[] = [...curve([20, 104], [10, 70], [22, 44]), ...curve([22, 44], [38, 28], [70, 24]), ...curve([70, 24], [120, 14], [146, 44]), ...curve([146, 44], [160, 64], [186, 50]), ...curve([186, 50], [194, 54], [188, 76]), ...curve([188, 76], [180, 108], [146, 112]), [130, 112], [126, 107], [66, 107], [62, 112], [24, 112]];
  p.ink('#54302c', (q) => q.poly(body, (x, y) => { const n = Math.sin(y / 3.4 + Math.sin(x / 26) * 3); return y > 100 ? '#d48c34' : x < 30 ? '#ffec9c' : y < 40 - (x - 100) * 0.05 && x < 150 ? '#ffec9c' : x > 170 && y > 66 ? '#e09c38' : n > 0.93 ? '#f0b440' : '#fccc54'; }));
  p.ink('#54302c', (q) => { q.poly([...curve([26, 44], [40, 31], [72, 27]), ...curve([72, 27], [62, 40], [26, 44])], '#8c5434'); });
  const bloom = (x: number, y: number, k: number, c: readonly [string, string]): void => p.ink('#54302c', (q) => { q.poly([[x - 4 * k, y - 4 * k], [x - 2 * k, y - 1.4 * k], [x, y - 5 * k], [x + 2 * k, y - 1.4 * k], [x + 4 * k, y - 4 * k], [x + 3.6 * k, y + 2 * k], [x, y + 4 * k], [x - 3.6 * k, y + 2 * k]], (u) => (u < x ? c[0] : c[1])); });
  p.ink('#2c5c44', (q) => { q.stroke(curve([140, 96], [160, 96], [168, 70]), 2, '#5cac5c'); q.stroke(curve([150, 94], [152, 80], [146, 70]), 2, '#5cac5c'); q.oval(162, 92, 6, 2.6, '#8cd46c'); q.oval(142, 86, 5, 2.4, '#8cd46c'); q.stroke(curve([36, 98], [48, 96], [54, 88]), 2, '#5cac5c'); q.oval(44, 98, 5, 2.4, '#8cd46c'); }); bloom(168, 68, 1.5, rows[0]); bloom(146, 70, 1.1, rows[3]); bloom(55, 88, 1.1, rows[0]);
  p.ink('#54302c', (q) => { q.oval(100, 62, 32, 26.4, '#4c94d4'); q.oval(100, 62, 28, 22.4, '#fff4d4'); }); for (const [u, v] of ring(100, 62, 30.2, 24.6, 26)) p.oval(u, v, 0.9, 0.9, '#ffffff');
  const rim = nook(p, ['#fff4c4', '#fcc45c', '#b8743c'], '#1c0c1c', '#54302c', 4.4, true);
  for (let i = 0; i < 14; i += 1) { const x = 6 + i * 14.6; const y = 118 + mod(i * 5, 6); p.ink('#2c5c44', (q) => { q.stroke([[x, 132], [x, y + 3]], 1.6, '#74b45c'); q.poly([[x, 130], [x - 5, y + 5], [x - 1, y + 10]], '#8cd46c'); }); bloom(x, y, 1.2, rows[i % 6] as readonly [string, string]); }
  void r; return { ground: p, rim };
}

/* 120. The river takes the scenic route. All of it is scenic. */
export function riverBend(): World {
  const p = new Paint(); const r = rng('riverbend');
  // Straight down: canopy like broccoli, river like ribbon.
  const river: Pt[] = [...curve([-10, 22], [34, 2], [44, 34]), ...curve([44, 34], [50, 62], [26, 72]), ...curve([26, 72], [-4, 88], [22, 108]), ...curve([22, 108], [60, 132], [100, 114]), ...curve([100, 114], [136, 98], [158, 112]), ...curve([158, 112], [196, 124], [180, 88]), ...curve([180, 88], [164, 62], [168, 40]), ...curve([168, 40], [174, 16], [210, 18])];
  p.bands(0, H, ['#2c7450', '#286848'], 1);
  const near = (x: number, y: number): number => { let d = 1e9; for (const [u, v] of river) d = Math.min(d, Math.hypot(u - x, v - y)); return d; };
  const trees: [number, number, number, number][] = []; for (let i = 0; i < 420; i += 1) { const x = r() * 212 - 6; const y = r() * 140 - 6; const k = 5 + r() * 5; const d = near(x, y); if (d > 7 + k * 0.7) trees.push([x, y, k, i]); } trees.sort((a, b) => a[1] - b[1]);
  p.ink('#143c3c', (q) => q.stroke(river, 20, '#e4cc8c')); p.stroke(river, 15, '#4c9cb4'); p.stroke(river, 11, '#5cbcc4'); for (const [i, n, d] of [[4, 14, -3.4], [20, 9, 3], [33, 13, -3], [50, 12, 3.4], [66, 11, -3.2], [80, 14, 3], [97, 7, -3]] as const) p.stroke(river.slice(i, i + n).map(([x, y], k): Pt => [x + d * Math.sin((k / n) * Math.PI), y + d * 0.6]), 1.4, '#a4ece4', 0.4);
  const tone = [['#b4e874', '#74c45c', '#3c8c50'], ['#94d874', '#54ac5c', '#2c7450'], ['#d4f08c', '#94cc5c', '#549c50'], ['#ffd49c', '#f49c5c', '#b45c4c'], ['#ffc4dc', '#ec7cac', '#a84478']] as const;
  const crown = (x: number, y: number, k: number, i: number): void => { const t = tone[i % 17 === 0 ? 3 : i % 23 === 0 ? 4 : i % 3] as readonly [string, string, string]; p.oval(x + 1.6, y + 2.4, k * 1.05, k, '#1c5444'); p.ink('#143c3c', (q) => { for (let j = 0; j < 7; j += 1) { const a = (j / 7) * TAU + i; q.oval(x + Math.cos(a) * k * 0.55, y + Math.sin(a) * k * 0.55, k * 0.5, k * 0.5, Math.cos(a - 3.9) > 0.3 ? t[0] : Math.cos(a - 3.9) < -0.4 ? t[2] : t[1]); } q.oval(x, y, k * 0.5, k * 0.5, t[1]); q.oval(x - k * 0.2, y - k * 0.24, k * 0.3, k * 0.26, t[0]); }); };
  for (const [x, y, k, i] of trees) if (Math.hypot(x - 100, y - 62) > 44) crown(x, y, k, i);
  // The tallest crown of all, with a stick nest set in it.
  p.oval(106, 71, 54, 48, '#1c5444'); p.ink('#143c3c', (q) => { for (let ringN = 0; ringN < 3; ringN += 1) { const n = 15 - ringN * 3; for (let j = 0; j < n; j += 1) { const a = (j / n) * TAU + ringN * 0.3; const d = 46 - ringN * 8; const l = Math.cos(a - 3.9); q.oval(100 + Math.cos(a) * d, 62 + Math.sin(a) * d * 0.9, 10 - ringN, 9 - ringN, l > 0.4 ? '#d4f48c' : l < -0.4 ? '#4c9c54' : ringN % 2 ? '#8cd064' : '#74bc5c'); } } });
  p.ink('#38242c', (q) => { q.oval(100, 62, 32, 26.6, '#8c6450'); for (let i = 0; i < 90; i += 1) { const a = r() * TAU; const d = 0.9 + r() * 0.2; const x = 100 + Math.cos(a) * 30 * d; const y = 62 + Math.sin(a) * 24.8 * d; const b = a + Math.PI / 2 + (r() - 0.5) * 0.7; q.stroke([[x - Math.cos(b) * 7, y - Math.sin(b) * 6], [x + Math.cos(b) * 7, y + Math.sin(b) * 6]], 1.4, ['#dcb484', '#b48460', '#f0d4a4', '#947054'][i % 4] as string, 0.8); } });
  p.ink('#38242c', (q) => q.oval(100, 62, 26.6, 21, '#fce8c0'));
  const rim = nook(p, ['#fff4d4', '#dcb080', '#94684c'], '#1c1018', '#38242c', 4.2, true);
  p.ink('#38242c', (q) => { q.poly([[22, 84], [27, 80], [21, 96], [16, 99], [16, 93]], '#e4744c'); q.oval(21, 90, 1.8, 2, '#ffe08c'); }); for (const [x, y] of [[140, 26], [150, 32], [138, 38]] as Pt[]) { p.poly([[x - 5, y + 5], [x, y + 3], [x + 5, y + 5], [x, y + 6]], '#1c5444'); p.ink('#5c1c34', (q) => { q.poly([[x - 7, y + 1], [x, y - 1.6], [x + 7, y + 1], [x, y + 1.6]], '#ff5c5c'); q.poly([[x - 1, y + 1], [x + 1, y + 1], [x, y + 7]], '#4c94ec'); q.oval(x, y - 1.4, 1.3, 1.6, '#ffd45c'); }); }
  return { ground: p, rim };
}
