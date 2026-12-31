/** Batch twelve: the twelfth place from each of the twelve kinds of world. */
import { nook, star, type Pt, type World } from './scenes';
import { H, mix, Paint, rng, W } from './paint';

const TAU = Math.PI * 2;
const ring = (cx: number, cy: number, rx: number, ry: number, n: number, off = 0): Pt[] => Array.from({ length: n }, (_, i): Pt => { const a = (i / n) * TAU + off; return [cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]; });
const mod = (a: number, b: number): number => ((a % b) + b) % b;
const clearOf = (x: number, y: number, k = 30): boolean => Math.hypot(x - 100, y - 62) > k;
const curve = (a: Pt, b: Pt, c: Pt, n = 14): Pt[] => Array.from({ length: n + 1 }, (_, i): Pt => { const t = i / n; const u = 1 - t; return [u * u * a[0] + 2 * u * t * b[0] + t * t * c[0], u * u * a[1] + 2 * u * t * b[1] + t * t * c[1]]; });


/* 133. One room, round, with excellent views and a very bright attic. */
export function lighthouse(): World {
  const p = new Paint(); const r = rng('lighthouse');
  p.bands(0, 100, ['#4c5ca4', '#7c74b4', '#b48cb4', '#f0a8a4', '#ffcca4', '#ffe8bc'], 0.8);
  for (const s of [-1, 1]) p.glow((x, y) => { const d = (x - 100) * s; return d > 0 && Math.abs(y - 9 - d * 0.1) < 3 + d * 0.13 ? 0.42 : 0; }, '#fff8c4');
  p.bands(84, H, ['#5cacc4', '#3c8cb4', '#2c6c9c', '#24548a'], 1); for (let i = 0; i < 40; i += 1) { const x = r() * W; const y = 86 + r() * 20; p.stroke([[x, y], [x + 7, y]], 0.8, i % 2 ? '#ffdcbc' : '#2c6c9c'); }
  // Rock, and the sea making its usual remarks.
  p.ink('#2c2040', (q) => q.poly([[18, 124], [28, 108], [42, 104], [50, 94], [64, 96], [136, 95], [150, 93], [174, 94], [182, 102], [190, 110], [196, 124]], (x, y) => { const n = Math.sin(x / 5 + y / 7) + Math.sin(y / 4 - x / 9); return y < 101 + Math.sin(x / 7) * 3 ? '#a4c474' : n > 0.8 ? '#a48c9c' : n < -0.9 ? '#5c4c6c' : '#7c6c84'; }));
  p.ink('#2c2040', (q) => { q.rect(150, 80, 172, 98, '#fffaf0'); q.poly([[147, 81], [161, 68], [175, 81]], '#dc5c54'); q.rect(157, 87, 164, 98, '#5c8cb4'); q.rect(167, 85, 171, 90, '#ffe48c'); });
  const w = (y: number): number => 34 + (y - 20) * 0.2;
  p.ink('#2c2040', (q) => q.poly([[100 - w(22), 22], [100 + w(22), 22], [100 + w(102), 102], [100 - w(102), 102]], (x, y) => { const t = (x - 100) / w(y); const red = mod(Math.floor((y + t * t * 5 - 24) / 16), 2) === 0; return red ? (t < -0.62 ? '#ff9484' : t > 0.6 ? '#a4304c' : '#e4504c') : t < -0.62 ? '#ffffff' : t > 0.6 ? '#bcacc8' : '#fff4ec'; }));
  p.ink('#2c2040', (q) => { q.rect(56, 19, 144, 25, '#5c5478'); for (let x = 58; x < 144; x += 7) q.rect(x, 10, x + 1.2, 19, '#8c84a8'); q.rect(56, 9, 144, 11, '#8c84a8'); q.rect(76, -4, 124, 19, '#fff4a4'); for (const x of [84, 92, 100, 108, 116]) q.rect(x - 0.6, -4, x + 0.6, 19, '#5c5478'); q.oval(100, 8, 9, 8, '#ffffff'); });
  p.ink('#2c2040', (q) => { q.oval(100, 62, 32, 26.4, '#5c5478'); q.oval(100, 62, 28, 22.4, '#fff4dc'); }); for (const [u, v] of ring(100, 62, 30, 24.4, 14)) p.oval(u, v, 0.9, 0.9, '#c4bcd8');
  const rim = nook(p, ['#fffaf0', '#f4a494', '#ac4c5c'], '#180c24', '#2c2040', 4.2, true);
  for (const [x, k] of [[14, 1.2], [44, 0.9], [78, 0.8], [118, 0.9], [156, 1], [190, 1.3]] as Pt[]) { p.ink('#1c3c6c', (q) => { for (let i = 0; i < 6; i += 1) q.oval(x + (i - 2.5) * 7 * k, 122 - Math.sin((i / 5) * Math.PI) * 6 * k, 5.4 * k, 5 * k, '#ffffff'); }); } p.poly([[-2, 121], ...Array.from({ length: 41 }, (_, i): Pt => [i * 5, 121 + Math.sin(i * 1.1) * 2]), [202, 130], [-2, 130]], (x, y) => (Math.sin(y * 1.8 + Math.sin(x / 8)) > 0.5 ? '#74c4d4' : '#3c8cb4'));
  for (const [x, y, k] of [[34, 40, 1.2], [22, 54, 0.8], [172, 46, 1]] as const) p.ink('#2c2040', (q) => q.stroke([[x - 9 * k, y - 4 * k], [x - 3 * k, y - 5 * k], [x, y], [x + 3 * k, y - 5 * k], [x + 9 * k, y - 4 * k]], 2, '#ffffff', 1));
  return { ground: p, rim };
}

/* 134. No two alike. This one has a front door. */
export function snowCloud(): World {
  const p = new Paint(); const r = rng('snowcloud');
  p.bands(0, H, ['#7c84bc', '#8c98cc', '#a4b4dc', '#bcccec', '#d4e0f4'], 1.4);
  for (let i = 0; i < 15; i += 1) { p.oval(i * 15 - 4, 4 + Math.sin(i * 2) * 3, 15, 11, '#5c649c'); } for (let i = 0; i < 14; i += 1) p.oval(i * 16, -2 + Math.sin(i * 1.7) * 3, 14, 9, '#8490c4');
  const flake = (x: number, y: number, k: number, a0: number, c: string, d: string, ink = ''): void => { const go = (q: Paint): void => { for (let i = 0; i < 6; i += 1) { const a = a0 + (i / 6) * TAU; const at = (t: number, b = a): Pt => [x + Math.cos(b) * t * k, y + Math.sin(b) * t * k * 0.94]; q.stroke([[x, y], at(20)], 2.6 * k ** 0.6, c); for (const [t, l] of [[8, 5], [12.6, 6.4], [17, 3.6]] as Pt[]) for (const s of [-1, 1]) { const [u, v] = at(t); q.stroke([[u, v], [u + Math.cos(a + s * 0.95) * l * k, v + Math.sin(a + s * 0.95) * l * k * 0.94]], 2 * k ** 0.6, d); } } }; if (ink) p.ink(ink, go); else go(p); };
  for (const [x, y, k, a] of [[18, 34, 0.5, 0.2], [180, 30, 0.6, 0.4], [30, 108, 0.62, 0.5], [176, 106, 0.54, 0.1], [8, 74, 0.34, 0.3], [192, 70, 0.36, 0], [58, 16, 0.32, 0.2], [142, 14, 0.3, 0.5], [100, 122, 0.3, 0.1]] as const) flake(x, y, k, a, '#ecf4ff', '#d4e4fc');
  // The great one, six arms with feathered ends, plates between them.
  p.ink('#34448c', (q) => { for (let i = 0; i < 6; i += 1) { const a = (i / 6) * TAU + Math.PI / 6; const at = (t: number, b: number): Pt => [100 + Math.cos(b) * t, 62 + Math.sin(b) * t * 0.94]; const e = at(69, a); q.stroke([at(30, a), e], 7, '#c4e4fc', 4); for (const [t, l, w] of [[42, 17, 5], [54, 15, 4.4], [64, 8, 3.6]] as const) for (const s of [-1, 1]) { const o = at(t, a); q.stroke([o, [o[0] + Math.cos(a + s * 0.95) * l, o[1] + Math.sin(a + s * 0.95) * l * 0.94]], w, '#a4ccf4', w * 0.6); } q.poly([at(69, a - 0.06), at(75, a), at(69, a + 0.06), at(64, a)], '#ffffff'); } });
  for (let i = 0; i < 6; i += 1) { const a = (i / 6) * TAU + Math.PI / 6; p.stroke([[100 + Math.cos(a) * 38, 62 + Math.sin(a) * 36], [100 + Math.cos(a) * 67, 62 + Math.sin(a) * 63]], 1.6, '#ffffff'); }
  p.ink('#34448c', (q) => { const h = (k: number, o = 0): Pt[] => ring(100, 62, k, k * 0.9, 6, o); q.poly(h(47), (x, y) => { const s = Math.floor((Math.atan2(y - 62, x - 100) / TAU) * 6 + 12); return ['#ecf8ff', '#c4e0fc', '#d8ecff'][mod(s, 3)] as string; }); q.poly(h(40, Math.PI / 6), '#a4ccf4'); q.poly(h(37, Math.PI / 6), '#e4f4ff'); });
  p.ink('#34448c', (q) => q.oval(100, 62, 27.4, 21.8, '#ffffff'));
  const rim = nook(p, ['#ffffff', '#b4d4fc', '#6c88cc'], '#141c48', '#34448c', 4.4, true);
  for (let i = 0; i < 90; i += 1) { const x = r() * W; const y = r() * H; if (clearOf(x, y)) p.oval(x, y, i % 4 ? 0.7 : 1.4, i % 4 ? 0.7 : 1.4, '#ffffff'); }
  return { ground: p, rim };
}

/* 135. All of next spring, asleep in brown paper. */
export function bulbCellar(): World {
  const p = new Paint(); const r = rng('bulbcellar');
  p.poly([[0, 0], [W, 0], [W, H], [0, H]], (x, y) => { const row = Math.floor(y / 9); const u = mod(x + (row % 2) * 9, 18); return u < 1 || mod(y, 9) < 1 ? '#3c3450' : ['#5c4c68', '#645470', '#544462'][mod(Math.floor((x + (row % 2) * 9) / 18) * 5 + row * 3, 3)] as string; });
  p.glow((x, y) => Math.max(0, 0.5 - Math.hypot((x - 100) / 110, (y - 40) / 80) * 0.5), '#ffb464');
  const bulb = (q: Paint, x: number, y: number, k: number, c: readonly [string, string, string], sprout: string): void => { if (sprout) { q.poly([[x - 2.4 * k, y - 9 * k], [x - 4 * k, y - 19 * k], [x, y - 10 * k]], '#a4d874'); q.poly([[x - 1 * k, y - 9 * k], [x + 1 * k, y - 23 * k], [x + 2.6 * k, y - 9 * k]], '#6cb45c'); if (sprout !== 'g') { q.oval(x + 1 * k, y - 23 * k, 3 * k, 4 * k, sprout); } } q.poly([...curve([x, y - 13 * k], [x - 2 * k, y - 8 * k], [x - 8 * k, y - 3 * k]), ...curve([x - 8 * k, y - 3 * k], [x - 13 * k, y + 8 * k], [x - 2 * k, y + 9 * k]), ...curve([x + 2 * k, y + 9 * k], [x + 13 * k, y + 8 * k], [x + 8 * k, y - 3 * k]), ...curve([x + 8 * k, y - 3 * k], [x + 2 * k, y - 8 * k], [x, y - 13 * k])], (u, v) => { const t = (u - x) / (10 * k); const f = Math.sin(t * 9 * Math.max(0.5, 1 - Math.abs(v - y) / (24 * k))); return t < -0.5 ? c[0] : t > 0.55 ? c[2] : f > 0.7 ? c[0] : f < -0.75 ? c[2] : c[1]; }); };
  const T = [['#ffe0b4', '#dc9c64', '#94584c'], ['#fff0f0', '#e4bccc', '#a47894'], ['#fcc4a4', '#c46c5c', '#7c344c'], ['#fff4c4', '#ecc46c', '#ac7848']] as const;
  const shelf = (y: number, x0: number, x1: number): void => p.ink('#241c34', (q) => { q.rect(x0, y, x1, y + 5, '#b47c5c'); q.rect(x0, y, x1, y + 1.4, '#e4b07c'); });
  shelf(40, -4, 46); shelf(40, 154, 204); shelf(80, -4, 40); shelf(80, 160, 204);
  for (const [x, y, k, t, s] of [[8, 32, 0.9, 0, 'g'], [24, 32, 0.8, 1, ''], [38, 33, 0.7, 2, 'g'], [163, 33, 0.7, 3, ''], [178, 32, 0.9, 0, '#fc7c9c'], [194, 32, 0.8, 2, 'g'], [6, 72, 0.8, 3, ''], [20, 72, 0.9, 2, '#ffd45c'], [34, 73, 0.7, 0, 'g'], [168, 72, 0.8, 1, 'g'], [183, 72, 0.8, 0, ''], [197, 73, 0.7, 3, 'g']] as const) p.ink('#241c34', (q) => bulb(q, x, y, k, T[t] as readonly [string, string, string], s));
  p.ink('#241c34', (q) => { q.poly([[-4, 118], [204, 118], [204, 132], [-4, 132]], (x, y) => (Math.sin(y * 1.6 + Math.sin(x / 23) * 2) > 0.7 ? '#74484c' : '#8c5c54')); });
  // The biggest bulb: papery coats, one peeled back.
  p.oval(102, 121, 58, 5, '#4c2c3c');
  p.ink('#38182c', (q) => { q.poly([[90, 14], [82, -6], [98, 8]], '#a4d874'); q.poly([[94, 14], [102, -14], [108, 14]], '#8ccc64'); q.poly([[104, 14], [118, -6], [112, 16]], '#5ca454'); q.poly([...curve([100, 6], [90, 24], [68, 32]), ...curve([68, 32], [38, 48], [44, 82]), ...curve([44, 82], [52, 112], [90, 116]), [110, 116], ...curve([110, 116], [148, 112], [156, 82]), ...curve([156, 82], [162, 48], [132, 32]), ...curve([132, 32], [110, 24], [100, 6])], (x, y) => { const w = 57 * Math.sqrt(Math.max(0.04, 1 - ((y - 70) / 64) ** 2)); const t = (x - 100) / w; const f = Math.sin(Math.asin(Math.max(-1, Math.min(1, t))) * 9); return t < -0.7 ? '#ffe8bc' : t > 0.74 ? '#a45c4c' : f > 0.93 ? '#ffe0b4' : f < -0.93 ? '#c47c54' : t < 0 ? '#f0b478' : '#e4a068'; }); });
  p.ink('#38182c', (q) => { q.poly([...curve([44, 84], [50, 112], [90, 116]), ...curve([90, 116], [66, 104], [60, 86]), ...curve([60, 86], [54, 94], [44, 84])], '#b46c50'); q.poly([...curve([156, 84], [150, 112], [110, 116]), ...curve([110, 116], [134, 106], [142, 88]), ...curve([142, 88], [150, 94], [156, 84])], '#94503f'); for (let i = 0; i < 11; i += 1) { const x = 88 + i * 2.4; q.stroke(curve([x, 115], [x + (i - 5) * 1.4, 119], [x + (i - 5) * 3, 124]), 1.3, '#fff4dc', 0.6); } });
  p.ink('#38182c', (q) => { q.oval(100, 62, 32, 26.4, '#fffaf0'); q.oval(100, 62, 28, 22.4, '#f4fce4'); });
  const rim = nook(p, ['#ffffff', '#e4f0c4', '#a4b484'], '#1c1024', '#38182c', 4.4, true);
  p.ink('#241c34', (q) => { q.stroke([[52, -2], [52, 8]], 0.8, '#94846c'); q.rect(47, 8, 57, 20, '#ffe89c'); q.rect(46, 6, 58, 9, '#6c5c74'); q.rect(46, 19, 58, 21, '#6c5c74'); }); p.glow((x, y) => Math.max(0, 0.45 - Math.hypot(x - 52, y - 14) / 40), '#ffd474');
  for (const [x, w, t] of [[18, 15, 'a'], [180, 16, 'b']] as const) { p.ink('#241c34', (q) => { q.poly([[x - w, 104], [x + w, 104], [x + w - 2, 124], [x - w + 2, 124]], (_, y) => (mod(y - 104, 7) < 1 ? '#7c5450' : '#c49064')); }); for (let i = 0; i < 4; i += 1) p.ink('#241c34', (q) => bulb(q, x - 9 + i * 6, 102, 0.5, T[(i + (t === 'a' ? 0 : 1)) % 4] as readonly [string, string, string], i % 2 ? 'g' : '')); } void r;
  return { ground: p, rim };
}

/* 136. A century of slow painting. The boulders sat very still. */
export function lichenBoulders(): World {
  const p = new Paint(); const r = rng('lichenboulders');
  p.bands(0, H, ['#b4d4cc', '#94c0b4', '#6ca494', '#4c8478', '#3c6c64'], 1.4); for (const [x, w] of [[12, 5], [38, 3], [66, 3], [136, 3], [160, 4], [188, 6]] as Pt[]) p.rect(x - w, 0, x + w, 100, '#74a498');
  for (let i = 0; i < 26; i += 1) { const x = r() * W; const y = r() * 30; p.oval(x, y, 9, 4, i % 2 ? '#84b4a0' : '#a4ccb4'); }
  const rosette = (x: number, y: number, k: number, c: readonly [string, string, string], n: number): void => { const o = r() * 6; const pts = (m: number): Pt[] => Array.from({ length: 36 }, (_, i): Pt => { const a = (i / 36) * TAU; const d = k * m * (1 + Math.sin(a * n + o) * 0.13 + Math.sin(a * (n * 2 + 1)) * 0.08); return [x + Math.cos(a) * d, y + Math.sin(a) * d * 0.86]; }); p.poly(pts(1.1), c[2]); p.poly(pts(1), c[0]); p.poly(pts(0.72), c[1]); p.poly(pts(0.44), c[0]); for (let i = 0; i < k * 0.7; i += 1) { const a = r() * TAU; const d = r() * k * 0.36; p.oval(x + Math.cos(a) * d, y + Math.sin(a) * d * 0.86, 0.9, 0.8, c[2]); } };
  const C = [['#ffd45c', '#fcb43c', '#c4703c'], ['#d4f4d4', '#a4dcc0', '#6ca494'], ['#ff9c5c', '#f07c44', '#b44c44'], ['#f4f4a4', '#d4dc6c', '#8ca454'], ['#f4e4f4', '#d8bcdc', '#947ca4']] as const;
  const rock = (pts: readonly Pt[], x: number, w: number): void => p.ink('#28283c', (q) => q.poly(pts, (u, v) => { const n = Math.sin(u / 7 + v / 5) + Math.sin(v / 9 - u / 6); return u < x - w * 0.5 ? '#c8ccd4' : u > x + w * 0.52 ? '#5c6478' : n > 1.1 ? '#a8aebc' : n < -1.2 ? '#747c90' : '#8c94a4'; }));
  rock([[-6, 126], [-6, 82], [10, 70], [32, 74], [48, 90], [52, 126]], 22, 30); rock([[150, 126], [152, 88], [168, 72], [190, 68], [206, 78], [206, 126]], 178, 30);
  p.poly([[-2, 118], [202, 114], [202, 130], [-2, 130]], '#3c6454');
  rock([[40, 118], [36, 92], [40, 62], [50, 38], [66, 22], [88, 14], [114, 13], [138, 24], [154, 42], [162, 68], [164, 96], [158, 118], [120, 123], [76, 123]], 100, 66);
  for (const [x, y, k, c, n] of [[67, 42, 11, 0, 7], [134, 38, 11, 1, 8], [54, 74, 9, 1, 7], [150, 66, 9, 2, 6], [66, 104, 13, 3, 8], [138, 101, 14, 0, 9], [100, 24, 9, 2, 7], [78, 24, 6, 4, 6], [122, 22, 5, 3, 6], [102, 109, 9, 4, 7], [46, 96, 6, 2, 6], [157, 86, 6, 4, 6], [84, 112, 5, 0, 6], [120, 114, 5, 1, 6], [16, 90, 10, 2, 7], [36, 102, 7, 0, 6], [178, 88, 11, 3, 8], [194, 106, 8, 2, 7], [166, 108, 6, 1, 6], [6, 112, 7, 1, 7]] as const) rosette(x, y, k, C[c] as readonly [string, string, string], n);
  p.ink('#28283c', (q) => q.oval(100, 62, 29, 23.4, '#dce4e4'));
  const rim = nook(p, ['#ffffff', '#b8c4c8', '#6c7890'], '#14141f', '#28283c', 4.4, true);
  p.ink('#24443c', (q) => { for (let i = 0; i < 16; i += 1) { const x = 4 + i * 13; q.oval(x, 126 + (i % 2) * 2, 8, 6, i % 2 ? '#8cc46c' : '#6ca85c'); } }); for (const [x, y] of [[22, 118], [28, 119], [92, 119], [172, 118], [178, 116]] as Pt[]) { p.stroke([[x, y + 4], [x, y - 3]], 0.9, '#b4bca4'); p.oval(x, y - 4, 1.6, 1.4, '#f0544c'); }
  return { ground: p, rim };
}

/* 137. Ship your oars. We are not going anywhere. */
export function rowingBoat(): World {
  const p = new Paint(); const r = rng('rowingboat');
  for (let y = 0; y < H; y += 0.5) for (let x = 0; x < W; x += 0.5) { const n = Math.sin(y / 5 + Math.sin(x / 19) * 1.7) + Math.sin(x / 27 - y / 11); p.dot(x, y, n > 1.45 ? '#b4f0e4' : n > 0.7 ? '#7cd0cc' : n < -1.1 ? '#3c94a4' : '#5cb4bc'); }
  const pad = (x: number, y: number, k: number, a: number, c: string, d: string): void => { p.oval(x + 1.4, y + 2, k, k * 0.92, '#348494'); p.ink('#1c4c4c', (q) => q.oval(x, y, k, k * 0.92, (dx, dy) => { const t = Math.atan2(dy, dx); const e = Math.abs(Math.atan2(Math.sin(t - a), Math.cos(t - a))); return e < 0.24 ? null : Math.abs(Math.sin(t * 4.5 + a)) < 0.12 ? d : dx + dy < -0.5 ? mix(c, '#ffffff', 0.25) : c; })); };
  const lily = (x: number, y: number, k: number, c: string, l: string): void => p.ink('#5c2454', (q) => { for (let i = 0; i < 9; i += 1) { const a = (i / 9) * TAU; q.oval(x + Math.cos(a) * 3.6 * k, y + Math.sin(a) * 3.4 * k, 2.6 * k, 2.4 * k, c); } for (let i = 0; i < 6; i += 1) { const a = (i / 6) * TAU + 0.4; q.oval(x + Math.cos(a) * 1.9 * k, y + Math.sin(a) * 1.8 * k, 1.9 * k, 1.8 * k, l); } q.oval(x, y, 1.5 * k, 1.4 * k, '#ffd45c'); });
  for (const [x, y, k, a, i] of [[14, 14, 12, 0.6, 0], [36, 8, 8, 2, 1], [184, 12, 13, 2.4, 0], [162, 8, 7, 1, 1], [10, 112, 13, -0.6, 1], [34, 120, 9, -2, 0], [188, 114, 13, -2.4, 1], [164, 121, 8, -1, 0], [100, 6, 8, 1.6, 0], [104, 123, 7, -1.4, 1], [196, 36, 7, 3, 1], [4, 40, 7, 0, 0]] as const) pad(x, y, k, a, i ? '#7cc474' : '#5cac64', i ? '#b4e48c' : '#8ccc74');
  lily(20, 20, 1.5, '#ffb4d4', '#ffe4f0'); lily(180, 106, 1.6, '#ffffff', '#fff0f4'); lily(168, 14, 1.1, '#ffffff', '#fff0f4'); lily(30, 114, 1.2, '#ffb4d4', '#ffe4f0');
  // Boat from above: pointed bow, square stern, planks running fore and aft.
  const hull = (m: number): Pt[] => [...curve([196 - (1 - m) * 150, 62], [158, 62 - 50 * m], [96, 62 - 50 * m]), ...curve([96, 62 - 50 * m], [40, 62 - 50 * m], [12 + (1 - m) * 60, 62 - 34 * m]), ...curve([12 + (1 - m) * 60, 62 + 34 * m], [40, 62 + 50 * m], [96, 62 + 50 * m]), ...curve([96, 62 + 50 * m], [158, 62 + 50 * m], [196 - (1 - m) * 150, 62])];
  p.poly(hull(1).map(([x, y]): Pt => [x + 2, y + 6]), '#2c7484');
  p.ink('#38202c', (q) => { q.poly(hull(1), (_, y) => (y < 40 ? '#fff4e4' : y > 84 ? '#c4a49c' : '#f0dccc')); q.poly(hull(0.88), '#4c94ac'); q.poly(hull(0.82), (x, y) => { const v = Math.abs(y - 62); return mod(v + (x - 100) ** 2 * 0.0007, 7) < 1 ? '#7c4c44' : y < 62 ? '#a46c54' : '#c48c68'; }); });
  for (const x of [38, 154]) p.ink('#38202c', (q) => { const h = x < 100 ? 34 : 25; q.rect(x - 6, 62 - h, x + 6, 62 + h, '#e4ac74'); q.rect(x - 6, 62 - h, x - 3.6, 62 + h, '#ffdca4'); q.rect(x + 3.6, 62 - h, x + 6, 62 + h, '#b47854'); });
  // Oars shipped, cushion, picnic.
  for (const s of [-1, 1]) { p.ink('#38202c', (q) => { q.stroke([[60, 62 + s * 34], [118, 62 + s * 58]], 2.6, '#ecc08c'); q.poly([[116, 62 + s * 54], [140, 62 + s * 60], [142, 62 + s * 66], [118, 62 + s * 61]], '#fc7c6c'); q.oval(82, 62 + s * 43, 2.6, 2.6, '#8c94a4'); }); }
  p.ink('#38202c', (q) => { q.ball(100, 62, 41, 34, '#ffc4bc', '#f08c8c', '#b45470'); for (const [u, v] of ring(100, 62, 36, 29.4, 16)) q.oval(u, v, 1.3, 1.2, '#fff4e4'); });
  p.ink('#38202c', (q) => q.oval(100, 62, 28, 22.4, '#fff4e4'));
  const rim = nook(p, ['#ffffff', '#fcb4ac', '#b45c74'], '#180c1c', '#38202c', 4.4, true);
  p.ink('#38202c', (q) => { q.rect(32, 52, 44, 64, '#fcd45c'); q.rect(32, 56, 44, 58, '#fc7c6c'); q.rect(36, 52, 38, 64, '#fc7c6c'); q.oval(38, 72, 3.4, 3.4, '#e4504c'); });
  for (const [x, y] of [[176, 40], [60, 118], [148, 116]] as Pt[]) { p.stroke([[x - 5, y], [x + 5, y]], 0.6, '#ffffff'); p.stroke([[x, y - 5], [x, y + 5]], 0.6, '#ffffff'); p.oval(x, y, 1.2, 1.2, '#2c4c5c'); } void r;
  return { ground: p, rim };
}

/* 138. Miles of soft, and somebody left their antlers. */
export function reindeerPlain(): World {
  const p = new Paint(); const r = rng('reindeerplain');
  p.bands(0, 84, ['#94c4e4', '#b8d8e8', '#dce8e4', '#fcf0d8'], 0.5); p.poly([[-2, 74], [30, 52], [58, 60], [92, 40], [130, 58], [160, 46], [202, 66], [202, 90], [-2, 90]], (x, y) => (y < 56 + Math.sin(x / 4) * 3 ? '#ffffff' : '#a4b8d4'));
  p.bands(76, H, ['#c46c54', '#d48454', '#b45c54', '#8c4c54'], 1.6); for (let i = 0; i < 160; i += 1) { const x = r() * W; const y = 78 + r() * 50; const k = 1.4 + (y - 76) * 0.05; p.oval(x, y, k * 1.6, k, ['#e4a45c', '#f0c46c', '#a44c5c', '#d4e4c4'][i % 4] as string); }
  const deer = (x: number, y: number, k: number, s: number): void => p.ink('#3c2c3c', (q) => { for (const d of [-5, -3, 4, 6]) q.stroke([[x + d * k, y - 6 * k], [x + d * k, y]], 1.2 * k, '#6c5454'); q.oval(x, y - 9 * k, 8.4 * k, 4.4 * k, '#947868'); q.oval(x + s * 7 * k, y - 11 * k, 4 * k, 4 * k, '#f4ece0'); q.oval(x + s * 11 * k, y - 14 * k, 3.4 * k, 2.2 * k, '#947868'); q.stroke(curve([x + s * 9 * k, y - 16 * k], [x + s * 3 * k, y - 22 * k], [x + s * 8 * k, y - 29 * k]), 1.1 * k, '#ecd8bc'); q.stroke([[x + s * 6 * k, y - 22 * k], [x + s * 11 * k, y - 25 * k]], 0.9 * k, '#ecd8bc'); }); deer(26, 84, 0.8, 1); deer(44, 82, 0.6, 1); deer(174, 86, 0.9, -1);
  // Reindeer lichen in clouds: branching, pale, squashy.
  const puff = (x: number, y: number, k: number): void => p.ink('#4c6474', (q) => { q.oval(x, y, k, k * 0.78, '#a4c4b4'); for (let i = 0; i < 26; i += 1) { const a = r() * TAU; const d = Math.sqrt(r()) * k * 0.86; const u = x + Math.cos(a) * d; const v = y + Math.sin(a) * d * 0.78; const l = Math.cos(a - 3.9) * d; q.oval(u, v, k * 0.2, k * 0.18, l > k * 0.2 ? '#fbfff0' : l < -k * 0.4 ? '#a4c4b4' : '#d8ecd4'); } });
  const antler = (s: number): void => p.ink('#4c3444', (q) => { const X = (d: number): number => 100 + s * d; const main = curve([X(34), 44], [X(92), 40], [X(66), -8], 20); q.stroke(main, 6, '#f4dcbc', 3); for (const [i, u, v] of [[4, 62, 24], [9, 96, 24], [12, 92, 8], [16, 58, 2]] as const) { const [a, b] = main[i] as Pt; q.stroke(curve([a, b], [(a + X(u)) / 2 + s * 3, b], [X(u), v]), 3.6, '#f4dcbc', 1.6); } });
  p.oval(100, 119, 70, 7, '#7c4450'); antler(-1); antler(1);
  for (const [x, y, k] of [[56, 100, 17], [144, 100, 17], [48, 80, 13], [152, 80, 13], [58, 60, 13], [142, 60, 13], [68, 42, 13], [132, 42, 13], [84, 30, 12], [116, 30, 12], [100, 25, 12], [80, 106, 16], [120, 106, 16], [100, 109, 16], [66, 82, 15], [134, 82, 15], [70, 62, 13], [130, 62, 13], [82, 42, 12], [118, 42, 12], [100, 37, 12], [84, 90, 14], [116, 90, 14], [100, 93, 14]] as const) puff(x, y, k);
  p.ink('#4c6474', (q) => q.oval(100, 62, 28, 22.4, '#fbfff0'));
  const rim = nook(p, ['#ffffff', '#d4e8d0', '#8cacac'], '#1c1c2c', '#4c6474', 4.4, true);
  for (const [x, y, k] of [[14, 120, 13], [40, 125, 10], [162, 124, 10], [188, 119, 14]] as const) puff(x, y, k); for (let i = 0; i < 14; i += 1) { const x = r() * W; const y = 110 + r() * 14; p.ink('#5c1c34', (q) => q.oval(x, y, 1.7, 1.6, '#f04c5c')); }
  return { ground: p, rim };
}

/* 139. One tent, one fire, and marshmallows for reasons. */
export function campfire(): World {
  const p = new Paint(); const r = rng('campfire');
  p.bands(0, 100, ['#141c4c', '#1c2c64', '#2c4478', '#446488'], 1); for (let i = 0; i < 90; i += 1) star(p, r() * W, r() * 70, i % 3 ? '#a4bce4' : '#fff4d4', i % 8 === 0);
  for (let i = 0; i < 24; i += 1) { const x = i * 9 - 4; const h = 34 + r() * 26; for (let j = 0; j < 4; j += 1) p.poly([[x - 9 + j * 1.8, 96 - j * h * 0.22], [x, 96 - h * (0.42 + j * 0.2)], [x + 9 - j * 1.8, 96 - j * h * 0.22]], i % 2 ? '#1c3454' : '#24405c'); }
  p.bands(92, H, ['#3c5c5c', '#345054', '#2c4048'], 1); p.oval(100, 122, 104, 22, '#5c6c4c'); p.oval(100, 124, 74, 14, '#8c8450');
  // Tent: two warm walls, flaps rolled back round the window.
  p.ink('#2c1430', (q) => { for (const s of [-1, 1]) q.stroke([[100 + s * 58, 88], [100 + s * 92, 118]], 0.9, '#fff0d4'); q.poly([[100, 2], [174, 112], [146, 118], [54, 118], [26, 112]], (x, y) => { const t = (x - 100) / Math.max(4, (y - 2) * 0.67); return t < -0.55 ? '#c4503c' : t < 0 ? (mod(y, 26) < 1 ? '#dc7440' : '#fc9c4c') : t < 0.6 ? (mod(y, 26) < 1 ? '#c45c3c' : '#f4843c') : '#943c40'; }); q.stroke([[96, -4], [102, 6]], 2, '#ecc48c'); q.stroke([[104, -4], [98, 6]], 2, '#ecc48c'); });
  p.ink('#2c1430', (q) => { q.poly([[100, 22], [138, 78], [134, 104], [118, 118], [82, 118], [66, 104], [62, 78]], (x, y) => (Math.hypot(x - 100, y - 76) < 34 ? '#ffe48c' : '#fcc45c')); for (const s of [-1, 1]) { q.poly([[100 + s * 2, 21], [100 + s * 40, 78], [100 + s * 36, 106], [100 + s * 26, 118], [100 + s * 46, 118], [100 + s * 50, 84]], s < 0 ? '#ffc474' : '#dc6438'); } });
  p.ink('#2c1430', (q) => q.oval(100, 62, 28, 22.4, '#fff4cc'));
  const rim = nook(p, ['#fff4c4', '#fc9c4c', '#a44440'], '#180c1c', '#2c1430', 4.4, true);
  for (let i = 0; i <= 14; i += 1) { const [x, y] = [14 + i * 12.4, 16 + Math.abs(i - 7) * -1.2 + 12] as Pt; if (Math.abs(x - 100) < 22) continue; const at = (j: number): Pt => [14 + j * 12.4, 28 - Math.abs(j - 7) * 1.2]; p.stroke([at(i - 0.55), at(i), at(i + 0.55)], 0.7, '#8c94bc'); p.glow((u, v) => (Math.hypot(u - x, v - y - 3) < 4 ? 0.4 : 0), '#ffe08c'); p.oval(x, y + 3, 1.4, 1.8, '#fff4b4'); }
  // Fire in its ring of stones.
  const fx = 38; const fy = 114; p.glow((x, y) => Math.max(0, 0.5 - Math.hypot(x - fx, y - fy + 6) / 60), '#ffb454'); for (const [i, [u, v]] of ring(fx, fy + 2, 17, 6, 11).entries()) if (Math.sin((i / 11) * TAU) < 0.1) p.ink('#1c1c30', (q) => q.ball(u, v, 4, 3, '#c4bcc4', '#8c849c', '#5c5474')); p.ink('#2c1430', (q) => { q.stroke([[fx - 10, fy + 3], [fx + 10, fy - 2]], 4, '#94604c'); q.stroke([[fx - 10, fy - 2], [fx + 10, fy + 3]], 4, '#7c4c44'); }); p.poly([[fx - 9, fy], [fx - 10, fy - 9], [fx - 5, fy - 13], [fx - 3, fy - 25], [fx + 3, fy - 15], [fx + 7, fy - 19], [fx + 10, fy - 8], [fx + 8, fy]], '#fc6c3c'); p.poly([[fx - 6, fy], [fx - 6, fy - 7], [fx - 1, fy - 16], [fx + 3, fy - 9], [fx + 6, fy - 11], [fx + 6, fy]], '#ffb43c'); p.poly([[fx - 3, fy], [fx - 1, fy - 8], [fx + 3, fy - 4], [fx + 3, fy]], '#fff4b4');
  for (const [i, [u, v]] of ring(fx, fy + 2, 17, 6, 11).entries()) if (Math.sin((i / 11) * TAU) >= 0.1) p.ink('#1c1c30', (q) => q.ball(u, v, 4.4, 3.4, '#ffd4a4', '#a48c94', '#5c5474'));
  p.ink('#2c1430', (q) => { q.stroke([[8, 120], [28, 96]], 1.2, '#c49064'); q.rect(26, 91, 32, 97, '#fff8ec'); q.poly([[148, 122], [186, 118], [192, 124], [152, 128]], '#94604c'); q.oval(150, 125, 3, 3.6, '#ecc48c'); q.poly([[168, 118], [178, 117], [177, 108], [169, 109]], '#5cb4c4'); q.stroke(curve([178, 116], [183, 113], [178, 110]), 1.4, '#5cb4c4'); }); for (let i = 0; i < 16; i += 1) p.dot(fx + (r() - 0.5) * 24, 88 - r() * 44, '#ffc464');
  return { ground: p, rim };
}

/* 140. It is raining out there. In here it is always the tropics. */
export function windowsill(): World {
  const p = new Paint(); const r = rng('windowsill');
  p.bands(0, 104, ['#8ca4c4', '#a4b8d0', '#c0ccdc', '#d8dce4'], 0.4); for (let i = 0; i < 14; i += 1) { const x = i * 15 - 4; const h = 24 + r() * 34; p.rect(x, 98 - h, x + 13, 100, i % 2 ? '#94a4c0' : '#a8b4cc'); for (let k = 0; k < 6; k += 1) if (r() > 0.4) p.rect(x + 2 + (k % 2) * 6, 102 - h + Math.floor(k / 2) * 9, x + 5 + (k % 2) * 6, 106 - h + Math.floor(k / 2) * 9, '#fff0b4'); }
  for (let i = 0; i < 80; i += 1) { const x = r() * W; const y = r() * 98; p.stroke([[x, y], [x - 1, y + 4 + r() * 5]], 0.8, '#ecf4fc'); if (i % 3 === 0) p.oval(x, y + 6, 1.1, 1.4, '#ffffff'); }
  p.ink('#4c3444', (q) => { for (const x of [-3, 97, 193]) q.rect(x, -4, x + 8, 104, '#fffaf0'); q.rect(-4, 40, 204, 45, '#fffaf0'); q.rect(-4, 100, 204, 107, '#ffffff'); q.rect(-4, 107, 204, 132, '#f4dcc4'); }); for (let x = 0; x < W; x += 0.5) if (Math.sin(x / 13) > 0.6) p.rect(x, 116, x + 0.5, 117, '#dcb8a0');
  // Small company: succulent, trailing pearls, cactus in a mug.
  const pot = (x: number, y: number, w: number, h: number, c: readonly [string, string, string]): void => p.ink('#4c2434', (q) => { q.poly([[x - w, y - h], [x + w, y - h], [x + w * 0.76, y], [x - w * 0.76, y]], (u) => (u < x - w * 0.4 ? c[0] : u > x + w * 0.45 ? c[2] : c[1])); q.rect(x - w - 1.4, y - h - 3, x + w + 1.4, y - h + 1.4, c[0]); });
  const tc = ['#ffbc9c', '#e4846c', '#a4504c'] as const; const bl = ['#c4ecf4', '#6cb4d4', '#3c74a4'] as const; const ye = ['#fff0a4', '#f4c45c', '#b47c44'] as const;
  p.ink('#1c4c40', (q) => { for (let i = 0; i < 7; i += 1) { const a = Math.PI * (1.06 + i * 0.147); q.poly([[20, 97], [20 + Math.cos(a - 0.2) * 9, 95 + Math.sin(a - 0.2) * 14], [20 + Math.cos(a) * 14, 95 + Math.sin(a) * 25], [20 + Math.cos(a + 0.2) * 9, 95 + Math.sin(a + 0.2) * 14]], i % 2 ? '#a4e4a4' : '#6cbc84'); } }); pot(20, 116, 13, 17, bl);
  p.ink('#1c4c40', (q) => { q.ball(181, 88, 10, 13, '#b4e88c', '#74b85c', '#448c54'); for (const x of [175, 181, 187]) q.stroke([[x, 78], [x, 98]], 0.6, '#d8f4a4'); }); p.ink('#742c4c', (q) => { for (const [u, v] of ring(181, 75, 3.4, 3, 6)) q.oval(u, v, 2, 1.9, '#fc84ac'); q.oval(181, 75, 1.6, 1.5, '#ffe07c'); }); pot(181, 116, 12, 16, ye);
  // The big pot and its split-leaved resident.
  const mon = (x: number, y: number, a: number, k: number, c: string, d: string): void => p.ink('#143c38', (q) => { const cs = Math.cos(a); const sn = Math.sin(a); const half: Pt[] = [[0, 0.06], [-0.14, 0.4], [0.06, 0.62], [0.24, 0.66], [0.26, 0.3], [0.36, 0.64], [0.54, 0.56], [0.48, 0.26], [0.66, 0.46], [0.8, 0.32], [0.7, 0.16], [0.9, 0.16], [1.06, 0]]; const at = ([t, o]: Pt, s: number): Pt => [x + (cs * t - sn * o * s) * k, y + (sn * t + cs * o * s) * k]; q.poly([...half.map((h) => at(h, 1)), ...[...half].reverse().map((h) => at(h, -1))], (u, v) => { const o = (-(u - x) * sn + (v - y) * cs) / k; return Math.abs(o) < 0.03 ? '#dcf4a4' : o < 0 ? c : d; }); });
  for (const [x, y, a, k, l] of [[74, 26, -2.5, 40, 0], [126, 26, -0.6, 40, 1], [90, 20, -1.9, 32, 1], [112, 20, -1.2, 32, 0], [60, 34, 2.9, 40, 1], [140, 34, 0.24, 40, 0]] as const) { p.ink('#143c38', (q) => q.stroke([[100, 34], [x, y]], 2.4, '#8ccc64')); mon(x, y, a, k, l ? '#7ccc6c' : '#5cb464', l ? '#4ca45c' : '#348854'); }
  p.ink('#143c38', (q) => { q.oval(100, 26, 14, 8, '#348854'); for (const x of [92, 100, 108]) q.stroke([[x, 30], [100 + (x - 100) * 1.4, 14]], 1.6, '#8ccc64'); });
  p.oval(102, 118, 54, 4, '#cca48c');
  p.ink('#4c2434', (q) => { q.poly([[50, 40], [150, 40], [140, 108], [132, 116], [68, 116], [60, 108]], (x, y) => { const t = (x - 100) / (50 - (y - 40) * 0.14); return t < -0.6 ? '#ffbc9c' : t > 0.62 ? '#a4504c' : '#e4846c'; }); q.rect(44, 28, 156, 41, '#f09c80'); q.rect(44, 28, 66, 41, '#ffd0b4'); q.rect(136, 28, 156, 41, '#b45c50'); });
  for (let i = 0; i < 9; i += 1) { const x = 66 + i * 8.6; p.poly([[x - 4, 106], [x, 99], [x + 4, 106]], '#fff0dc'); }
  p.ink('#4c2434', (q) => q.oval(100, 66, 32, 26, '#fff0dc')); p.ink('#4c2434', (q) => q.oval(100, 62, 27, 21.4, '#ffdcc4'));
  const rim = nook(p, ['#fff0e0', '#f0a088', '#a8544c'], '#1c0c1c', '#4c2434', 4.2, true);
  p.ink('#4c3444', (q) => { q.poly([[36, 126], [38, 112], [52, 112], [54, 126]], '#8cd4c4'); q.stroke([[54, 122], [66, 113]], 2, '#8cd4c4'); q.oval(67, 112, 2.6, 2, '#5ca49c'); q.stroke(curve([39, 114], [30, 116], [37, 124]), 1.8, '#5ca49c'); });
  return { ground: p, rim };
}

/* 141. Drip by drip, the cave has been making jewelry. */
export function cavePearls(): World {
  const p = new Paint(); const r = rng('cavepearls');
  p.bands(0, H, ['#3c2c4c', '#4c3458', '#5c3c5c'], 1);
  // Rimstone pools from above: scalloped lips, each a step lower.
  const basin = (x: number, y: number, a: number, b: number, sd: number, w: readonly [string, string]): void => { const e = (m: number, o = 0): Pt[] => Array.from({ length: 48 }, (_, i): Pt => { const t = (i / 48) * TAU; const k = m + Math.abs(Math.sin(t * 5 + sd)) * 0.09; return [x + Math.cos(t) * a * k, y + Math.sin(t) * b * k + o]; }); p.ink('#24142c', (q) => { q.poly(e(1, 5), '#8c5454'); q.poly(e(1, 3), '#b47860'); q.poly(e(1), '#f4d4ac'); }); p.poly(e(0.88), '#d49c7c'); p.poly(e(0.82), (u, v) => { const n = Math.sin(v / 2.4 + Math.sin(u / 9 + sd) * 1.6); return n > 0.84 ? '#e4fff8' : v < y - b * 0.45 ? w[1] : w[0]; }); };
  const aq = ['#5cc8cc', '#3494a8'] as const; const bl = ['#5ca4d8', '#3c70ac'] as const;
  for (const [x, y, a, b, s, c] of [[20, 14, 32, 17, 0, 1], [78, 6, 34, 15, 1, 0], [140, 8, 36, 16, 2, 1], [194, 18, 28, 19, 3, 0], [8, 52, 24, 20, 4, 0], [194, 56, 26, 20, 5, 1], [18, 94, 32, 20, 1.4, 1], [186, 96, 32, 20, 2.4, 0], [56, 122, 34, 16, 3.4, 0], [148, 124, 36, 16, 0.6, 1], [102, 126, 20, 11, 1.2, 0]] as const) basin(x, y, a, b, s, c ? bl : aq);
  const pearl = (x: number, y: number, k: number, i: number): void => { p.oval(x + 1, y + k * 0.5, k, k * 0.8, '#34506c'); p.ink('#4c3454', (q) => { const c = ([['#ffffff', '#fff0e4', '#d8b4b4'], ['#ffffff', '#fce0e8', '#c89cc0'], ['#ffffff', '#e4ecf8', '#a0b0d0'], ['#fffbe4', '#fce4b4', '#d0a074']] as const)[mod(i, 4)] as readonly [string, string, string]; q.ball(x, y, k, k * 0.94, ...c); }); p.oval(x - k * 0.34, y - k * 0.36, k * 0.2, k * 0.18, '#ffffff'); };
  for (const [x, y, k] of [[14, 16, 4], [23, 12, 3], [30, 18, 5], [74, 8, 3.6], [146, 8, 4.6], [136, 12, 3], [192, 22, 5], [184, 16, 3], [8, 54, 5], [190, 58, 4], [198, 52, 5.4], [14, 96, 6], [26, 92, 4], [28, 101, 3], [186, 92, 4], [178, 100, 6], [50, 123, 4], [62, 121, 5.4], [146, 124, 6], [158, 121, 4], [102, 125, 4]] as const) pearl(x, y, k, Math.floor(x));
  basin(100, 63, 68, 53, 0.9, aq);
  const spots: [number, number, number][] = []; for (let t = 0; t < 3000 && spots.length < 60; t += 1) { const a = r() * TAU; const d = 0.5 + r() * 0.28; const x = 100 + Math.cos(a) * 68 * d; const y = 63 + Math.sin(a) * 53 * d; const k = 2.4 + r() * 4.4; if (Math.hypot((x - 100) / 34, (y - 62) / 28) < 1.02 + k * 0.022) continue; if (spots.some(([u, v, m]) => Math.hypot(u - x, v - y) < (m + k) * 0.9)) continue; spots.push([x, y, k]); } spots.sort((a, b) => a[1] - b[1]).forEach(([x, y, k], i) => pearl(x, y, k, i));
  p.ink('#4c2c44', (q) => { q.oval(100, 62, 33, 27, (dx, dy) => (Math.sin(Math.hypot(dx, dy) * 34) > 0.3 ? '#ffe8c8' : '#ecc49c')); q.oval(100, 62, 28, 22.4, '#fff8ec'); });
  const rim = nook(p, ['#ffffff', '#f4d0b4', '#b0807c'], '#1c0c24', '#4c2c44', 4.4, true);
  return { ground: p, rim };
}

/* 142. The hill is asleep. The hill has feet. Tread kindly. */
export function desertBloom(): World {
  const p = new Paint(); const r = rng('desertbloom');
  p.bands(0, 92, ['#5cb8dc', '#8cd0e0', '#bce4dc', '#f4f0cc'], 0.5); p.poly([[-2, 74], [26, 74], [30, 62], [52, 62], [56, 74], [130, 78], [150, 70], [156, 56], [184, 56], [190, 72], [202, 72], [202, 96], [-2, 96]], (_, y) => (mod(y, 7) < 2.4 ? '#d48c84' : '#e8a894'));
  p.bands(84, H, ['#f4cc8c', '#ecb878', '#dca068'], 1); const fl = ['#fc84b4', '#ffd44c', '#b484f4', '#ffffff', '#ff9454'];
  for (let i = 0; i < 520; i += 1) { const y = 85 + r() ** 1.2 * 44; const x = r() * W; const k = 0.7 + (y - 84) * 0.035; p.oval(x, y + k, k * 1.2, k * 0.8, '#7cb468'); p.oval(x, y, k * 1.1, k, fl[Math.floor(x / 23 + y / 9 + r()) % 5] as string); }
  // Tortoise: legs, head, then the dome of plates.
  p.oval(102, 120, 84, 7, '#b88858');
  const skin = (x: number, y: number): string => (Math.sin(x * 1.1 + y * 0.7) * Math.sin(y * 1.2 - x * 0.5) > 0.4 ? '#a4b46c' : '#c4cc84');
  p.ink('#38302c', (q) => { q.poly([[40, 94], [34, 118], [58, 120], [66, 98]], skin); q.poly([[136, 98], [140, 120], [164, 118], [160, 94]], skin); q.poly([[22, 104], [12, 112], [30, 108]], '#c4cc84'); q.poly([[152, 92], [166, 78], [170, 66], [184, 62], [196, 70], [196, 84], [186, 92], [174, 100], [156, 106]], (x, y) => (x + y > 270 ? '#8c9c5c' : skin(x, y))); }); p.stroke(curve([179, 75], [182, 78], [186, 75]), 1.1, '#38302c'); p.stroke(curve([187, 85], [192, 86], [195, 82]), 1, '#38302c'); p.oval(178, 82, 2.6, 1.6, '#fca48c'); for (const x of [38, 45, 52, 143, 150, 157]) p.oval(x, 118, 2, 1.6, '#fff4d4');
  const seeds: Pt[] = [[100, 62], [60, 58], [140, 58], [78, 28], [122, 28], [66, 88], [134, 88], [100, 102], [38, 82], [162, 82], [100, 8], [50, 34], [150, 34]];
  p.ink('#38302c', (q) => q.poly([...curve([22, 100], [30, 6], [100, 6]), ...curve([100, 6], [170, 6], [178, 100]), [170, 107], [100, 110], [30, 107]], (x, y) => { if (y > 98) return mod(x, 14) < 1.2 ? '#6c4438' : y < 101 ? '#fcd484' : '#cc8c4c'; let a = 1e9; let b = 1e9; let k = 0; seeds.forEach(([u, v], i) => { const d = Math.hypot(u - x, (v - y) * 1.1); if (d < a) { b = a; a = d; k = i; } else if (d < b) b = d; }); const e = b - a; return e < 2 ? '#5c3c34' : e < 5 ? '#c4844c' : e > 10 && e < 12 ? '#b47444' : k % 2 ? '#e4ac5c' : '#f0bc6c'; }));
  for (const [x, y, k, c] of [[46, 40, 1.1, 0], [56, 26, 1.3, 1], [70, 16, 1.1, 2], [88, 9, 1.3, 0], [106, 8, 1.1, 4], [122, 13, 1.3, 1], [138, 22, 1.1, 0], [150, 36, 1.2, 2], [36, 60, 1, 4], [163, 58, 1, 1]] as const) { p.ink('#2c4c34', (q) => { q.oval(x - 4 * k, y + 3 * k, 4 * k, 2 * k, '#8ccc6c'); q.oval(x + 4 * k, y + 3 * k, 4 * k, 2 * k, '#5ca45c'); }); p.ink('#5c2444', (q) => { for (const [u, v] of ring(x, y, 3.6 * k, 3.3 * k, 6, k)) q.oval(u, v, 2.4 * k, 2.2 * k, fl[c] as string); q.oval(x, y, 2 * k, 1.8 * k, c === 1 ? '#c4643c' : '#ffe07c'); }); }
  p.ink('#38302c', (q) => q.oval(100, 62, 28, 22.4, '#fff0c4'));
  const rim = nook(p, ['#fff8d4', '#ecb464', '#a46c40'], '#1c1018', '#38302c', 4.4, true);
  for (const [x, y, c] of [[16, 122, 0], [34, 126, 1], [84, 124, 2], [112, 126, 0], [172, 125, 4], [190, 120, 2]] as const) p.ink('#5c2444', (q) => { for (const [u, v] of ring(x, y, 4, 3.4, 6)) q.oval(u, v, 2.6, 2.3, fl[c] as string); q.oval(x, y, 2, 1.8, '#ffe07c'); });
  return { ground: p, rim };
}

/* 143. The barrel says 1987. The tenant says it breathes nicely. */
export function vineyard(): World {
  const p = new Paint(); const r = rng('vineyard');
  p.bands(0, 74, ['#fca47c', '#fcc08c', '#fcd8a4', '#fcecc4'], 0.6); p.oval(38, 40, 13, 13, '#fffae0'); p.poly([[-2, 62], [40, 46], [84, 58], [130, 42], [202, 58], [202, 84], [-2, 84]], '#b494a4'); p.ink('#4c3444', (q) => { q.rect(146, 34, 156, 48, '#fff0dc'); q.poly([[144, 35], [151, 26], [158, 35]], '#d46c54'); q.rect(156, 40, 174, 50, '#fcdcc4'); q.poly([[154, 41], [158, 36], [172, 36], [177, 41]], '#d46c54'); });
  p.poly([[-2, 70], [60, 62], [140, 64], [202, 58], [202, 130], [-2, 130]], '#a4a45c');
  for (let i = -9; i <= 9; i += 1) { for (let t = 0; t < 1; t += 0.03) { const z = 1 / (1 - t * 0.86); const x = 100 + i * 11 * z; const y = 64 + 10 * (z - 1); if (y > 128 || x < -14 || x > 214) continue; const k = 1.5 * z; p.oval(x, y + k * 0.4, k * 1.25, k, '#3c6c44'); p.oval(x - k * 0.2, y - k * 0.2, k * 0.95, k * 0.7, t * 33 % 2 < 1 ? '#7cac4c' : '#94c054'); } }
  p.oval(102, 122, 60, 6, '#4c4c34');
  p.ink('#38182c', (q) => { q.poly([[40, 124], [48, 108], [66, 116], [70, 124]], '#94604c'); q.poly([[160, 124], [152, 108], [134, 116], [130, 124]], '#74443f'); });
  // Barrel end-on: iron hoop, staves, heads.
  p.ink('#38182c', (q) => { q.oval(100, 63, 59, 56, (dx, dy) => { const a = Math.atan2(dy, dx); return mod(a * 5.4, 1) < 0.08 ? '#5c3434' : dx + dy < -0.7 ? '#e4ac74' : dx + dy > 0.8 ? '#7c4840' : '#b47850'; }); q.oval(100, 63, 53, 50, (dx, dy) => (dx + dy < -0.7 ? '#c4ccdc' : dx + dy > 0.7 ? '#5c6480' : '#8c94ac')); q.oval(100, 63, 48.6, 45.8, (dx, dy) => { const x = dx * 48.6; const y = dy * 45.8; const k = Math.floor((x + 60) / 12); return mod(x + 60, 12) < 0.9 ? '#7c4c40' : Math.sin(x * 1.4 + Math.sin(y / 7 + k) * 1.4) > 0.88 ? '#c48c5c' : ['#e8b880', '#dca870', '#f0c48c'][mod(k, 3)] as string; }); });
  for (const a of [0.4, 1.2, 1.94, 2.74, 3.54, 4.34, 5.08, 5.88]) p.ink('#38182c', (q) => q.oval(100 + Math.cos(a) * 50.8, 63 + Math.sin(a) * 47.9, 1.4, 1.4, '#dce4f0'));
  p.ink('#38182c', (q) => { q.oval(100, 62, 32, 26.4, '#8c3c5c'); q.oval(100, 62, 28, 22.4, '#fff0d4'); }); p.ink('#38182c', (q) => { q.rect(96, 96, 104, 101, '#dcac5c'); q.rect(98, 92, 102, 97, '#dcac5c'); q.oval(100, 91, 5, 2, '#fcd484'); });
  const rim = nook(p, ['#fff4dc', '#dcac78', '#8c5448'], '#1c0c1c', '#38182c', 4.4, true);
  // Vine across the top, heavy at both ends.
  const vine = curve([-6, 20], [100, -10], [206, 16], 30); p.ink('#38242c', (q) => q.stroke(vine, 4, '#8c6450')); const grape = (x: number, y: number, k: number, g: readonly [string, string, string]): void => { for (let row = 0; row < 6; row += 1) for (let i = 0; i <= 4 - row * 0.8; i += 1) p.ink('#2c1438', (q) => q.ball(x + (i - (4 - row * 0.8) / 2) * 5 * k, y + row * 4.6 * k, 3.2 * k, 3.1 * k, ...g)); };
  const pu = ['#dcb4f4', '#8c54b4', '#542c74'] as const; const gr = ['#f4fcb4', '#b4cc64', '#7c9c4c'] as const; grape(18, 28, 1.1, pu); grape(40, 18, 0.9, gr); grape(182, 26, 1.1, pu); grape(160, 16, 0.8, pu); 
  const lf = (x: number, y: number, k: number, a: number, c: string, d: string): void => p.ink('#1c4434', (q) => q.poly(Array.from({ length: 30 }, (_, i): Pt => { const t = (i / 30) * TAU; const e = k * (0.8 + 0.2 * Math.cos(t * 5) + 0.08 * Math.cos(t * 15)); return [x + Math.cos(t + a) * e, y + Math.sin(t + a) * e * 0.92]; }), (u, v) => ((u - x) * Math.sin(a) - (v - y) * Math.cos(a) > 0 ? c : d))); vine.forEach(([x, y], i) => { if (i % 2 === 0) lf(x, y + (i % 4 ? 3 : -2), 8 + (i % 3), i, i % 6 === 0 ? '#fcb45c' : '#94cc5c', i % 6 === 0 ? '#dc7c4c' : '#5ca450'); });
  void r; return { ground: p, rim };
}

/* 144. It hugged a tree for two hundred years. The tree has since left. */
export function stranglerFig(): World {
  const p = new Paint(); const r = rng('stranglerfig');
  p.bands(0, H, ['#2c7c74', '#24686c', '#1c5460', '#1c4454'], 1.6); for (let i = 0; i < 20; i += 1) { const x = r() * W; const k = 6 + r() * 12; const y = r() * 90; p.glow((u, v) => (Math.hypot(u - x, v - y) < k ? 0.13 : 0), '#a4f4b4'); } for (const x of [10, 30, 172, 190]) p.poly([[x - 4, -2], [x + 4, -2], [x + 6, 130], [x - 6, 130]], '#1c5054');
  // Hollow middle, lit like a lantern.
  p.ink('#2c1c30', (q) => q.poly([[56, -4], [144, -4], [142, 40], [146, 80], [160, 126], [40, 126], [54, 80], [58, 40]], (x, y) => { const d = Math.hypot((x - 100) / 48, (y - 64) / 62); return d < 0.5 ? '#ffe08c' : d < 0.72 ? '#fcb45c' : d < 0.94 ? '#dc7c4c' : '#a44c4c'; }));
  const root = (pts: readonly Pt[], w: number, i: number): void => { const c = ([['#ecc8a4', '#b48c74', '#74504c'], ['#dcb494', '#a07864', '#644448'], ['#f4dcb8', '#c49c80', '#845c54']] as const)[mod(i, 3)] as readonly [string, string, string]; p.ink('#2c1c30', (q) => { q.stroke(pts, w, c[1], w * 0.9); }); p.stroke(pts.map(([x, y]): Pt => [x + w * 0.24, y + 0.6]), w * 0.4, c[2]); p.stroke(pts.map(([x, y]): Pt => [x - w * 0.24, y - 0.4]), w * 0.34, c[0]); };
  const sway = (x0: number, x1: number, x2: number, o: number): Pt[] => Array.from({ length: 27 }, (_, i): Pt => { const t = i / 26; const u = 1 - t; return [u * u * x0 + 2 * u * t * x1 + t * t * x2 + Math.sin(t * 9 + o) * 3, -6 + t * 138]; });
  [[70, 130, 60, 0], [130, 70, 142, 1], [92, 40, 96, 2], [108, 160, 104, 3], [60, 96, 34, 1.4], [140, 104, 168, 2.4], [84, 150, 76, 4], [116, 50, 126, 5]].forEach(([a, b, c, o], i) => root(sway(a as number, b as number, c as number, o as number), 6 + (i % 3) * 1.6, i));
  for (const [a, b, c, i] of [[[56, 20], [84, 34], [112, 18], 0], [[146, 26], [120, 40], [96, 30], 1], [[50, 96], [80, 108], [112, 96], 2], [[152, 98], [126, 112], [94, 104], 0]] as const) root(curve(a, b, c), 5, i);
  root(sway(54, 62, 24, 0.6), 11, 2); root(sway(146, 138, 178, 1.6), 11, 1);
  for (let k = 0; k < 3; k += 1) root(Array.from({ length: 41 }, (_, i): Pt => { const a = (i / 40) * TAU + k; return [100 + Math.cos(a) * (35 - k * 2 + Math.sin(a * 3 + k * 2) * 2.4), 62 + Math.sin(a) * (29 - k * 1.6 + Math.sin(a * 4 + k) * 1.6)]; }), 5.4, k);
  p.ink('#2c1c30', (q) => q.oval(100, 62, 27.4, 21.8, '#fff0c4'));
  const rim = nook(p, ['#fff0d0', '#c89c80', '#7c544c'], '#180c18', '#2c1c30', 4.4, true);
  p.ink('#143c3c', (q) => { for (let i = 0; i < 40; i += 1) { const x = r() * W; const y = -2 + r() * 18 * (0.4 + Math.abs(x - 100) / 90); const a = r() * TAU; q.poly([[x - Math.cos(a) * 8, y - Math.sin(a) * 5], [x - Math.sin(a) * 3, y + Math.cos(a) * 3.4], [x + Math.cos(a) * 8, y + Math.sin(a) * 5], [x + Math.sin(a) * 3, y - Math.cos(a) * 3.4]], ['#74c46c', '#4ca45c', '#a4dc74'][i % 3] as string); } }); for (const [x, y] of [[52, 34], [148, 44], [44, 82], [156, 84], [66, 14], [138, 12], [150, 38], [48, 40]] as Pt[]) p.ink('#3c142c', (q) => q.ball(x, y, 3.6, 3.8, '#fcac9c', '#c44c6c', '#74244c'));
  for (const [x, y] of [[18, 112], [182, 110], [30, 124], [168, 124]] as Pt[]) p.ink('#143c3c', (q) => { for (let i = -2; i <= 2; i += 1) q.poly([[x, y + 10], [x + i * 6 - 3, y - 6 + Math.abs(i) * 4], [x + i * 8, y - 12 + Math.abs(i) * 5], [x + i * 6 + 3, y - 4 + Math.abs(i) * 4]], i % 2 ? '#74c46c' : '#4ca45c'); });
  return { ground: p, rim };
}
