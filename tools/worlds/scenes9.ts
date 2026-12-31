/** Batch nine: the ninth place from each of the twelve kinds of world. */
import { nook, star, type Pt, type World } from './scenes';
import { H, mix, Paint, rng, W } from './paint';

const TAU = Math.PI * 2;
const ring = (cx: number, cy: number, rx: number, ry: number, n: number, off = 0): Pt[] => Array.from({ length: n }, (_, i): Pt => { const a = (i / n) * TAU + off; return [cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]; });
const mod = (a: number, b: number): number => ((a % b) + b) % b;
const clearOf = (x: number, y: number, k = 30): boolean => Math.hypot(x - 100, y - 62) > k;
const curve = (a: Pt, b: Pt, c: Pt, n = 14): Pt[] => Array.from({ length: n + 1 }, (_, i): Pt => { const t = i / n; const u = 1 - t; return [u * u * a[0] + 2 * u * t * b[0] + t * t * c[0], u * u * a[1] + 2 * u * t * b[1] + t * t * c[1]]; });


/* 97. A lost glass float, settled in the softest grass in the sea. */
export function seagrass(): World {
  const p = new Paint(); const r = rng('seagrass');
  p.bands(0, 104, ['#d4fce4', '#a4f0dc', '#74e0d4', '#4cc8cc', '#38acc0'], 2);
  for (const [x, w] of [[14, 16], [62, 10], [122, 18], [176, 12]] as Pt[]) p.glow((u, v) => { const c = x + v * 0.24; return Math.abs(u - c) < w * (0.6 + v / 160) ? 0.3 * (1 - v / 120) : 0; }, '#ffffff');
  p.poly([[-2, 104], [50, 98], [120, 102], [202, 96], [202, 130], [-2, 130]], (x, y) => (Math.sin(y * 1.5 + Math.sin(x / 11) * 2) > 0.5 ? '#fcecb8' : '#ecd49c'));
  const blade = (x: number, y: number, h: number, w: number, c: string, d: string, o: number): Pt[] => { const pts = Array.from({ length: 13 }, (_, i): Pt => { const t = i / 12; return [x + Math.sin(t * 3.2 + o) * 5 * t + t * t * 9, y - h * t]; }); p.stroke(pts, w, d, w * 0.5); p.stroke(pts.map(([u, v]): Pt => [u - w * 0.22, v]), w * 0.4, c, w * 0.2); return pts; };
  for (let i = 0; i < 60; i += 1) blade(i * 3.6 - 10, 104 + r() * 4, 34 + r() * 34, 3, '#7cdcac', '#5cc8a8', r() * 2);
  for (let i = 0; i < 44; i += 1) blade(i * 5 - 12, 112 + r() * 4, 30 + r() * 40 + Math.abs(i - 22) * 0.8, 3.6, '#6cc87c', '#38a07c', r() * 2);
  // The float, with its net gone soft and green.
  p.oval(102, 112, 48, 8, '#c4a878');
  p.ink('#0c4c54', (q) => { q.oval(100, 63, 50, 49, (dx, dy) => { const d = Math.hypot(dx, dy); const l = dx + dy; return d > 0.93 ? '#1c8c7c' : l < -0.85 ? '#d4fce0' : l > 0.8 ? '#2ca48c' : d > 0.8 ? '#4cc4a0' : '#74dcb4'; }); });
  p.stroke([[62, 48], [66, 36], [76, 26]], 4, '#ffffff', 2); p.oval(60, 57, 2, 3, '#ffffff');
  p.ink('#4c3034', (q) => { for (const s of [-1, 1]) { q.stroke(curve([100 + s * 10, 14], [100 + s * 44, 46], [100 + s * 32, 101]), 1.6, '#f0cc8c'); q.stroke(curve([100 + s * 48, 50], [100 + s * 36, 96], [100 - s * 6, 112]), 1.6, '#f0cc8c'); } q.stroke(curve([57, 88], [100, 118], [143, 88]), 1.6, '#f0cc8c'); q.stroke(curve([63, 30], [100, 14], [137, 30]), 1.6, '#f0cc8c'); q.stroke(curve([100, 14], [92, 2], [108, -6]), 2, '#dcac6c'); });
  p.ink('#0c4c54', (q) => q.oval(100, 62, 27, 21.4, '#d4fce4'));
  const rim = nook(p, ['#f4fff0', '#84dcb4', '#2c9484'], '#0c2434', '#0c4c54', 4.2, true);
  for (let i = 0; i < 46; i += 1) { const x = i * 4.7 - 10; const n = Math.abs(x - 100) / 100; if (n < 0.44 && i % 2) continue; p.ink('#145c54', (q) => { const h = 16 + n * 44 + r() * 16; const o = r() * 2; const pts = Array.from({ length: 11 }, (_, k): Pt => { const t = k / 10; return [x + Math.sin(t * 3 + o) * 4 * t + t * t * 8, 130 - h * t]; }); q.stroke(pts, 4, i % 3 ? '#8cdc6c' : '#5cc070', 1.6); }); }
  const fish = (x: number, y: number, s: number, c: string): void => p.ink('#2c3c64', (q) => { q.oval(x, y, 4.6, 2.6, c); q.poly([[x - s * 4, y], [x - s * 8, y - 3], [x - s * 8, y + 3]], c); q.dot(x + s * 2.4, y - 0.6, '#1d1a24'); });
  fish(28, 34, 1, '#ffd45c'); fish(38, 42, 1, '#ffd45c'); fish(20, 44, 1, '#ffd45c'); fish(170, 28, -1, '#ff9c84');
  p.ink('#7c3c54', (q) => { const h: Pt[] = [[176, 60], [180, 63], [180, 69], [177, 74], [178, 80], [182, 82], [183, 78]]; q.stroke(h, 4, '#ffb45c', 1.6); q.oval(177, 58, 3.4, 3, '#ffb45c'); q.stroke([[175, 59], [169, 61]], 1.8, '#ffb45c'); q.oval(176, 57.4, 0.8, 0.9, '#1d1a24'); });
  return { ground: p, rim };
}

/* 98. Someone has hung a hammock between the horns of the moon. */
export function moonHammock(): World {
  const p = new Paint(); const r = rng('moonhammock');
  p.bands(0, H, ['#2c2464', '#3c2c7c', '#543c94', '#7c54a8', '#ac74b4', '#e09cb8'], 1.4);
  for (let i = 0; i < 80; i += 1) { const x = r() * W; const y = r() * 100; if (clearOf(x, y, 34)) star(p, x, y, i % 3 ? '#e4d4ff' : '#fff4c4', i % 6 === 0); }
  p.glow((x, y) => Math.max(0, 0.5 - Math.abs(Math.hypot(x - 100, y - 56) - 60) / 60), '#ffd48c');
  // Moon: one big disc with a bite of night taken from above.
  p.ink('#4c2454', (q) => { q.poly(Array.from({ length: 81 }, (_, i): Pt => { const a = -0.62 + (i / 80) * (Math.PI + 1.24); return [100 + Math.cos(a) * 76, 52 + Math.sin(a) * 70]; }).concat(Array.from({ length: 81 }, (_, i): Pt => { const a = Math.PI + 0.72 - (i / 80) * (Math.PI + 1.44); return [100 + Math.cos(a) * 66 * (1 + 0.23 * Math.max(0, -Math.sin(a))), 42 + Math.sin(a) * 49]; })), (x, y) => { const d = Math.hypot(x - 100, y - 52); const c = Math.sin(x / 7) + Math.sin(y / 5 + x / 13); return d > 70 ? '#e8a05c' : c > 1.2 ? '#f4c06c' : x < 70 ? '#fff4b4' : '#ffdc84'; }); });
  for (const [x, y, k] of [[60, 102, 4], [128, 112, 5], [100, 104, 3], [150, 92, 3], [82, 114, 2.4]] as const) { p.oval(x, y, k, k * 0.7, '#e8a85c'); p.oval(x + 0.5, y + 0.7, k * 0.84, k * 0.54, '#f8cc74'); }
  // Hammock: striped cloth sagging from two pegs.
  const L: Pt = [34, 18]; const R: Pt = [166, 18];
  p.ink('#38204c', (q) => { for (const d of [-8, 0, 8]) { q.stroke([L, [50, 40 + d]], 0.9, '#fff0d4'); q.stroke([R, [150, 40 + d]], 0.9, '#fff0d4'); } q.oval(L[0], L[1], 3, 3, '#ff8c8c'); q.oval(R[0], R[1], 3, 3, '#ff8c8c'); });
  const stripes = ['#ff8ca4', '#fff0e0', '#74c8dc', '#fff0e0', '#ffc464', '#fff0e0'];
  p.ink('#38204c', (q) => q.poly([...curve([48, 30], [100, 44], [152, 30], 20), ...curve([153, 48], [100, 142], [47, 48], 24)], (x, y) => { const t = (x - 100) / 54; const v = y + 26 * t * t; return stripes[mod(Math.floor((v - 30) / 5.6), 6)] as string; }));
  for (let i = 0; i < 25; i += 1) { const t = (i + 0.5) / 25; const x = 47 + t * 106; const y = 48 + 2 * t * (1 - t) * 94; p.stroke([[x, y], [x + Math.sin(i) * 0.8, y + 6]], 1.1, i % 2 ? '#ffc464' : '#fff0e0'); }
  p.ink('#38204c', (q) => q.oval(100, 62, 28, 22.4, '#fff4e8'));
  const rim = nook(p, ['#ffffff', '#ffb4bc', '#c46c94'], '#180c30', '#38204c', 4.4, true);
  // Lamps on threads and a low sea of cloud.
  for (const [x, y] of [[14, 30], [186, 36], [72, 14], [128, 12]] as Pt[]) { p.stroke([[x, -2], [x, y - 4]], 0.6, '#fff0d4'); p.ink('#4c2454', (q) => q.poly(Array.from({ length: 10 }, (_, i): Pt => { const a = (i / 10) * TAU - Math.PI / 2; const k = i % 2 ? 2.4 : 5.4; return [x + Math.cos(a) * k, y + Math.sin(a) * k]; }), '#fff08c')); }
  for (let i = 0; i < 17; i += 1) p.oval(i * 13 - 4, 127 + Math.sin(i * 2.1) * 2, 12, 7, i % 2 ? '#fcd4e0' : '#ffe8ec');
  return { ground: p, rim };
}

/* 99. Good soil is mostly corridors. */
export function wormTunnels(): World {
  const p = new Paint(); const r = rng('wormtunnels');
  for (let y = 0; y < H; y += 0.5) for (let x = 0; x < W; x += 0.5) { const v = y + Math.sin(x / 24) * 5 + Math.sin(x / 9) * 1.4; const c = v < 26 ? '#5c4468' : v < 58 ? '#74506c' : v < 92 ? '#8c5c6c' : '#a46c68'; const n = Math.sin(x * 0.9 + Math.sin(y * 0.7) * 2) + Math.sin(y * 1.1 + x * 0.3); p.dot(x, y, n > 1.7 ? mix(c, '#ffc4a4', 0.2) : n < -1.7 ? mix(c, '#241834', 0.28) : c); }
  // The corridors, all roads leading home.
  const ways: (readonly Pt[])[] = [[...curve([-6, 26], [30, 10], [44, 34]), ...curve([44, 34], [54, 54], [80, 56])], [...curve([206, 40], [176, 52], [168, 30]), ...curve([168, 30], [152, 6], [138, 34]), ...curve([138, 34], [130, 54], [120, 58])], [...curve([-6, 100], [20, 118], [34, 94]), ...curve([34, 94], [46, 68], [62, 88]), ...curve([62, 88], [76, 104], [92, 80])], [...curve([206, 104], [184, 88], [164, 104]), ...curve([164, 104], [144, 122], [134, 98]), ...curve([134, 98], [126, 78], [112, 74])], curve([92, -6], [70, 16], [94, 42]), curve([102, 84], [120, 112], [98, 134]), curve([168, 32], [186, 14], [178, -6]), curve([34, 94], [12, 74], [20, 56]), curve([164, 104], [176, 76], [188, 72])];
  p.ink('#2c1434', (q) => { for (const w of ways) q.stroke(w, 15, '#c47c74'); }); for (const w of ways) { p.stroke(w, 13, '#f0b48c'); } for (const w of ways) p.stroke(w.map(([x, y]): Pt => [x, y + 2.6]), 7, '#ffd8a4');
  for (const [k, w] of ways.entries()) for (let i = 2; i < w.length; i += 3) { const [x, y] = w[i] as Pt; if (clearOf(x, y, 34) && (i + k) % 2) p.oval(x, y + 3, 1.1, 0.8, '#dc9c7c'); }
  p.ink('#2c1434', (q) => q.oval(100, 62, 41, 35, (dx, dy) => { const d = Math.hypot(dx, dy); return d > 0.86 ? '#c47c74' : Math.sin(Math.atan2(dy, dx) * 9 + d * 16) > 0.7 ? '#fcc898' : '#f0b48c'; }));
  p.ink('#2c1434', (q) => q.oval(100, 62, 27, 21.4, '#ffe8bc'));
  const rim = nook(p, ['#fff4d4', '#f4b494', '#a85c6c'], '#1c0c24', '#2c1434', 4.4, true);
  // Things that ended up down here.
  p.ink('#241434', (q) => { q.oval(20, 48, 6, 6, '#74c4dc'); for (const [a, b] of [[-1.6, -1.6], [1.6, -1.6], [-1.6, 1.6], [1.6, 1.6]] as Pt[]) q.oval(20 + a, 48 + b, 0.9, 0.9, '#2c5c84'); q.ball(152, 72, 6, 5.6, '#fff4a4', '#f4c44c', '#b47c3c'); q.rect(150, 70, 154, 71, '#b47c3c'); q.rect(150, 73, 154, 74, '#b47c3c'); });
  p.ink('#241434', (q) => { q.stroke([[56, 118], [80, 112]], 2, '#dce4f0'); q.oval(52, 119, 5.4, 3.6, '#ffffff'); }); 
  for (const [x, y, k] of [[66, 24, 4], [150, 56, 3], [118, 20, 5], [10, 118, 4], [190, 124, 5], [120, 122, 3], [56, 66, 3], [192, 20, 4], [30, 70, 3], [144, 82, 3.4]] as const) p.ink('#241434', (q) => q.ball(x, y, k * 1.3, k, '#dcc8dc', '#a48cac', '#6c5884'));
  for (const [x, y] of [[40, 0], [120, 0], [150, 0]] as Pt[]) { const pts = curve([x, y], [x + 8, 12], [x - 2, 24]); p.stroke(pts, 1.8, '#f4dcc0', 0.5); p.stroke(curve([x + 3, 10], [x + 10, 14], [x + 12, 20]), 1, '#f4dcc0', 0.4); }
  for (const [x, y, s] of [[26, 18, 1], [174, 95, -1], [62, 91, 1], [150, 14, -1]] as const) { p.ink('#5c1c3c', (q) => { const pts = Array.from({ length: 9 }, (_, i): Pt => [x + s * i * 1.7, y + Math.sin(i * 0.9) * 2]); q.stroke(pts, 4, '#ff9ca4', 3); q.oval(x + s * 5, y + Math.sin(2.7) * 2, 2.2, 2.4, '#ffc4bc'); q.dot(x + s * 13.6, y + 0.4, '#1d1a24'); }); }
  return { ground: p, rim };
}

/* 100. For two weeks in May the wood floor turns to sky. */
export function bluebells(): World {
  const p = new Paint(); const r = rng('bluebells');
  p.bands(0, 80, ['#e4f89c', '#d4f4a4', '#ccf0c4', '#d4ecec'], 1); for (let i = 0; i < 70; i += 1) { const x = r() * W; const y = r() * 34; p.oval(x, y, 4 + r() * 5, 2 + r() * 3, ['#b4e474', '#f4ffc4', '#9cd46c'][i % 3] as string); }
  for (const [x, w, c, d] of [[12, 5, '#a4bca4', '#8cac9c'], [44, 4, '#a4bca4', '#8cac9c'], [74, 4, '#b4c8ac', '#9cb8a4'], [136, 5, '#a4bca4', '#8cac9c'], [164, 4, '#b4c8ac', '#9cb8a4'], [190, 6, '#94ac98', '#7c9c90']] as const) { p.rect(x - w, 0, x + w, 78, c); p.rect(x + w * 0.3, 0, x + w, 78, d); }
  p.bands(68, H, ['#b4b4f4', '#9494ec', '#7474dc', '#5c5cc4', '#4848a4'], 2); for (let i = 0; i < 420; i += 1) { const y = 68 + r() ** 1.3 * 60; const x = r() * W; const k = 0.7 + (y - 66) / 40; p.oval(x, y, 1.1 * k, 1.4 * k, ['#c4c4ff', '#8484ec', '#a49cf8', '#64a474'][i % 4] as string); }
  p.poly([[96, 70], [106, 70], [150, 130], [70, 130]], (x, y) => (Math.sin(x / 4 + y) > 0.4 ? '#d4b08c' : '#e8c8a0'));
  const bell = (x: number, y: number, k: number, s: number): void => p.ink('#28205c', (q) => { q.poly([[x - 2 * k, y - 6 * k], [x + 2 * k, y - 6 * k], [x + 4 * k, y - 1 * k], [x + 4 * k, y + 5 * k], [x + 7 * k, y + 7 * k], [x + 3 * k, y + 9 * k], [x, y + 7 * k], [x - 3 * k, y + 9 * k], [x - 7 * k, y + 7 * k], [x - 4 * k, y + 5 * k], [x - 4 * k, y - 1 * k]], (u) => (u < x - 1.4 * k ? '#acacff' : u > x + 1.8 * k ? '#5450c0' : '#7c78ec')); void s; });
  const spray = (x: number, h: number, s: number, k: number): void => { const pts = curve([x, 132], [x - s * 2, 132 - h * 0.9], [x + s * h * 0.36, 134 - h]); p.ink('#1c4c44', (q) => q.stroke(pts, 2.6 * k, '#7cbc64', 1.4 * k)); for (const i of [7, 9, 11, 13]) { const [u, v] = pts[i] as Pt; p.stroke([[u, v], [u + s * 3 * k, v + 4 * k]], 1, '#5c8cac'); bell(u + s * 3 * k, v + 9 * k, k * (1.15 - (i - 7) * 0.06), s); } };
  spray(14, 96, 1, 1); spray(186, 104, -1, 1); spray(38, 54, -1, 0.9); spray(166, 56, 1, 0.9);
  // The great bell and its stem.
  p.ink('#1c4c44', (q) => q.stroke(curve([170, 134], [190, -30], [102, 6], 24), 6, '#84c468', 4)); p.ink('#1c4c44', (q) => q.poly([[86, 14], [94, 2], [108, 2], [116, 14]], '#9cd46c'));
  p.ink('#28205c', (q) => q.poly([[84, 12], [116, 12], [132, 22], [142, 40], [144, 66], [146, 88], [156, 98], [168, 98], [160, 108], [146, 110], [132, 102], [118, 116], [100, 120], [82, 116], [68, 102], [54, 110], [40, 108], [32, 98], [44, 98], [54, 88], [56, 66], [58, 40], [68, 22]], (x, y) => { const t = (x - 100) / (24 + y * 0.28); const l = Math.abs(mod(t * 2.5 + 0.5, 1) - 0.5); return y > 99 && Math.abs(x - 100) > 42 ? '#c8c8ff' : l > 0.45 ? '#4c48b4' : x < 74 ? '#b4b4ff' : x > 128 ? '#5c58c8' : l > 0.32 ? '#706ce0' : '#8c88f4'; }));
  p.ink('#28205c', (q) => q.oval(100, 62, 28, 22.4, '#dcdcff'));
  const rim = nook(p, ['#ffffff', '#b4b0ff', '#6460cc'], '#140c30', '#28205c', 4.4, true);
  p.glow((x, y) => Math.max(0, 0.3 - Math.hypot((x - 30) / 70, y / 60) * 0.3), '#fffcc4');
  p.ink('#4c3434', (q) => { q.oval(52, 34, 4, 3, '#ffd45c'); q.rect(51, 31, 53, 37, '#5c3c3c'); q.oval(50, 30, 3, 2, '#ffffff'); q.oval(55, 30, 3, 2, '#ffffff'); });
  return { ground: p, rim };
}

/* 101. Raked gravel, one red maple, and a lantern that is occupied. */
export function gardenPool(): World {
  const p = new Paint(); const r = rng('gardenpool');
  p.bands(0, 50, ['#f4e4d4', '#f8ece0', '#fcf4e8'], 0.4); p.poly([[-2, 44], [30, 30], [70, 38], [120, 26], [160, 36], [202, 28], [202, 60], [-2, 60]], '#b4c8b4');
  p.ink('#5c4448', (q) => { q.rect(-2, 44, 202, 62, '#fffaf0'); q.rect(-2, 58, 202, 62, '#a48474'); for (let x = -4; x < 204; x += 8) q.poly([[x, 45], [x + 1, 38], [x + 7, 38], [x + 8, 45]], x % 16 ? '#647484' : '#7c8c9c'); q.rect(-2, 36, 202, 39, '#4c5c6c'); });
  // Gravel, combed round the stones.
  const stones: readonly (readonly [number, number, number])[] = [[26, 82, 13], [174, 78, 11]];
  for (let y = 62; y < H; y += 0.5) for (let x = 0; x < W; x += 0.5) { let d = y * 1.5 + Math.sin(x / 26) * 3; for (const [sx, sy, k] of stones) { const e = Math.hypot(x - sx, (y - sy) * 2.2); if (e < k * 2.3) d = e; } p.dot(x, y, mod(d, 6) < 1.4 ? '#c8c0b8' : mod(d, 6) < 2.4 ? '#ffffff' : '#ece4dc'); }
  // Pool with two koi.
  p.ink('#34444c', (q) => q.poly(ring(100, 122, 92, 21, 40).map(([x, y], i): Pt => [x + Math.sin(i * 1.7) * 3, y + Math.sin(i * 2.3)]), (x, y) => (y < 104 ? '#2c6c84' : Math.sin(y * 1.4 + Math.sin(x / 9) * 1.6) > 0.8 ? '#8cd4d4' : y < 113 ? '#3c94a4' : '#54b0b4')));
  for (let i = 0; i < 15; i += 1) { const a = Math.PI + (i / 14) * Math.PI; const x = 100 + Math.cos(a) * 95; const y = 122 + Math.sin(a) * 22; if (Math.abs(x - 100) < 24) continue; const k = 6 + mod(i * 5, 4); p.ink('#34343c', (q) => { q.oval(x, y + 1.4, k, 4, '#6c7880'); q.oval(x, y - 0.6, k, 3.4, (dx, dy) => (dx + dy < -0.5 ? '#e8ece4' : '#b4bab8')); }); }
  const koi = (x: number, y: number, s: number, c: string): void => p.ink('#5c3444', (q) => { q.poly([[x - s * 9, y - 1], [x - s * 16, y - 4], [x - s * 14, y], [x - s * 16, y + 4]], '#fff4ec'); q.oval(x, y, 10, 3.8, (dx) => (Math.sin(dx * 5 + x) > 0.1 ? c : '#ffffff')); q.poly([[x + s * 2, y + 3], [x - s * 2, y + 6], [x - s * 3, y + 3]], '#fff4ec'); q.oval(x + s * 7, y - 1, 0.7, 0.7, '#1d1a24'); });
  koi(58, 119, 1, '#ff7c4c'); koi(146, 121, -1, '#ffb43c');
  for (const [x, y, k] of stones) p.ink('#34343c', (q) => { q.poly([[x - k, y + 2], [x - k * 0.8, y - k * 0.7], [x - k * 0.1, y - k * 1.3], [x + k * 0.7, y - k * 0.8], [x + k, y + 2], [x, y + 5]], (u, v) => (u < x - k * 0.3 ? '#c4ccc8' : u > x + k * 0.4 ? '#6c7c80' : v < y - k * 0.8 ? '#a4d474' : '#949ea0')); });
  // Maple leaning in.
  p.ink('#38242c', (q) => { q.stroke(curve([206, 74], [186, 40], [150, 12]), 6, '#7c5450', 2.4); q.stroke(curve([184, 40], [176, 20], [186, 2]), 3, '#7c5450', 1.4); });
  for (let i = 0; i < 74; i += 1) { const a = r() * TAU; const d = Math.sqrt(r()); const x = 172 + Math.cos(a) * 42 * d; const y = 10 + Math.sin(a) * 19 * d; p.ink('#742034', (q) => q.poly(Array.from({ length: 10 }, (_, k): Pt => { const b = (k / 10) * TAU + i; const m = k % 2 ? 1.9 : 5; return [x + Math.cos(b) * m, y + Math.sin(b) * m]; }), ['#f4545c', '#ff8454', '#dc3c54', '#ffa45c'][i % 4] as string)); }
  // The lantern: cap, light box, table, post.
  p.ink('#2c2c3c', (q) => { q.poly([[84, 96], [116, 96], [122, 114], [78, 114]], (x) => (x < 92 ? '#ccd0cc' : x > 109 ? '#747c88' : '#a4aaac')); q.poly([[54, 88], [146, 88], [134, 99], [66, 99]], (x) => (x < 82 ? '#dce0dc' : x > 122 ? '#747c88' : '#b0b6b6')); q.poly([[62, 34], [138, 34], [142, 89], [58, 89]], (x, y) => { const n = Math.sin(x * 1.3 + y * 2.1) + Math.sin(y * 1.7 - x * 0.7); return x < 68 ? '#dce0dc' : x > 131 ? '#747c88' : n > 1.7 ? '#949ea0' : '#b8bebc'; }); q.poly([[36, 36], [48, 32], [74, 16], [92, 9], [108, 9], [126, 16], [152, 32], [164, 36], [160, 42], [40, 42]], (x, y) => (y > 36 ? '#747c88' : Math.abs(mod(x - 100 + 200, 26) - 13) > 12.2 ? '#848c94' : x < 88 ? '#d4dad4' : '#a4acac')); q.ball(100, 4, 7, 7, '#e4e8e4', '#a8b0b0', '#6c7480'); });
  p.ink('#3c6444', (q) => { q.poly([[40, 35], [48, 31.4], [61, 23.6], [74, 15.4], [82, 12.6], [80, 17], [74, 18.6], [70, 24], [64, 24.6], [60, 30], [53, 31], [50, 35.6]], (x, y) => (y < 47 - x * 0.41 ? '#b4e47c' : '#7cb85c')); });
  p.ink('#2c2c3c', (q) => q.oval(100, 62, 28, 22.4, '#ffe4a4'));
  const rim = nook(p, ['#ffffff', '#c4c8c4', '#7c8490'], '#1c1420', '#2c2c3c', 4.2, true);
  p.glow((x, y) => (Math.hypot((x - 100) / 25, (y - 63) / 19) < 1 ? 0 : Math.max(0, 0.36 - Math.hypot(x - 100, y - 64) / 130)), '#ffc864');
  for (const [x, y] of [[126, 112], [76, 108], [20, 104], [160, 96], [120, 70]] as Pt[]) if (clearOf(x, y)) p.ink('#742034', (q) => q.poly(Array.from({ length: 10 }, (_, k): Pt => { const b = (k / 10) * TAU + x; const m = k % 2 ? 1.4 : 3.8; return [x + Math.cos(b) * m, y + Math.sin(b) * m * 0.7]; }), '#ff7454'));
  return { ground: p, rim };
}

/* 102. A whole town under glass. Population: one, plus carrots. */
export function snowGlobe(): World {
  const p = new Paint(); const r = rng('snowglobe');
  // A warm room, out of focus, behind it.
  p.bands(0, 112, ['#6c2c4c', '#843c54', '#9c4c54'], 1); for (const [x, y, k, c] of [[14, 22, 11, '#ffc464'], [36, 52, 7, '#ff8c74'], [8, 74, 9, '#ffe08c'], [186, 18, 10, '#ff9c74'], [170, 46, 6, '#ffe08c'], [192, 70, 12, '#ffc464'], [28, 94, 6, '#ffb48c'], [174, 92, 7, '#ff9c74']] as const) p.glow((u, v) => (Math.hypot(u - x, v - y) < k ? 0.5 : Math.hypot(u - x, v - y) < k + 1 ? 0.7 : 0), c);
  p.poly([[-2, 112], [202, 112], [202, 130], [-2, 130]], (x, y) => (y < 114 ? '#e4a46c' : Math.sin(y * 1.8 + Math.sin(x / 19) * 2) > 0.7 ? '#a4603c' : '#bc7848')); p.oval(104, 121, 62, 6, '#7c4438');
  // Glass and the evening inside.
  p.ink('#2c2454', (q) => q.oval(100, 53, 68, 60, (dx, dy) => { const d = Math.hypot(dx, dy); const y = dy; return d > 0.965 ? '#d4ecfc' : y < -0.5 ? '#3c5ca4' : y < -0.1 ? '#5c84c4' : y < 0.25 ? '#8cacdc' : '#c4d4f0'; }));
  const inside = (x: number, y: number): boolean => Math.hypot((x - 100) / 65.4, (y - 53) / 57.6) < 1;
  const tmp = (f: (x: number, y: number) => string | null): void => { for (let y = 0; y < 112; y += 0.5) for (let x = 32; x < 168; x += 0.5) if (inside(x, y)) { const c = f(x, y); if (c) p.dot(x, y, c); } };
  tmp((x, y) => (y > 74 + Math.sin(x / 13) * 4 ? '#dce8fc' : null));
  const house = (x: number, y: number, w: number, h: number, c: string): void => p.ink('#38244c', (q) => { q.rect(x - w, y - h, x + w, y, c); q.poly([[x - w - 3, y - h], [x, y - h - w * 1.1], [x + w + 3, y - h]], '#ffffff'); q.rect(x + w * 0.3, y - h - w, x + w * 0.7, y - h - w * 0.4, '#a45c5c'); for (const s of [-0.5, 0.5]) q.rect(x + s * w - 1.6, y - h * 0.66, x + s * w + 1.6, y - h * 0.66 + 4, '#ffe48c'); });
  house(50, 78, 7, 13, '#f49c84'); house(150, 78, 7, 14, '#84c4b4'); p.ink('#38244c', (q) => { q.rect(63, 28, 71, 60, '#f4d49c'); q.poly([[61, 28], [67, 12], [73, 28]], '#ffffff'); q.oval(67, 35, 2.6, 2.6, '#fffbe4'); q.stroke([[67, 35], [67, 33]], 0.6, '#38244c'); });
  const tree = (x: number, y: number, k: number): void => p.ink('#1c3c4c', (q) => { q.rect(x - 1, y - 3, x + 1, y + 1, '#7c5444'); for (let i = 0; i < 3; i += 1) { q.poly([[x - (8 - i * 2) * k, y - (2 + i * 6) * k], [x, y - (13 + i * 6) * k], [x + (8 - i * 2) * k, y - (2 + i * 6) * k]], '#3c8c7c'); q.poly([[x - (4 - i) * k, y - (7.5 + i * 6) * k], [x, y - (13 + i * 6) * k], [x + (4 - i) * k, y - (7.5 + i * 6) * k]], '#ffffff'); } });
  tree(136, 72, 0.9);
  // Home: a round-doored cottage in the drift.
  p.ink('#38244c', (q) => { q.poly([[64, 44], [136, 44], [138, 98], [62, 98]], (x, y) => (x < 70 ? '#ffe4c4' : x > 129 ? '#c47c74' : mod(y, 9) < 1 ? '#d49484' : '#f0b49c')); q.poly([[54, 48], [100, 8], [146, 48], [138, 52], [100, 22], [62, 52]], (x, y) => (y > 46 - Math.abs(Math.sin(x / 4)) * 3 ? '#c4d8f4' : '#ffffff')); q.poly([[63, 50], [100, 21], [137, 50]], '#e49c8c'); });
  p.ink('#38244c', (q) => { q.oval(100, 32, 4.6, 4.6, '#ffe48c'); q.rect(99.6, 27.6, 100.4, 36.4, '#a4604c'); q.rect(95.6, 31.6, 104.4, 32.4, '#a4604c'); });
  p.ink('#38244c', (q) => q.oval(100, 62, 28, 22.4, '#fff4e4'));
  const rim = nook(p, ['#fffaf0', '#f4a49c', '#b45c6c'], '#1c1030', '#38244c', 4.2, true);
  tmp((x, y) => (y > 91 + Math.sin(x / 11 + 1) * 3 ? (y < 93.6 + Math.sin(x / 11 + 1) * 3 ? '#ffffff' : '#ecf4ff') : null)); tree(56, 92, 0.8); tree(149, 90, 0.7);
  p.ink('#38405c', (q) => { q.ball(134, 97, 6, 5.4, '#ffffff', '#ecf4ff', '#b4c8e8'); q.ball(134, 89, 4.4, 4, '#ffffff', '#ecf4ff', '#b4c8e8'); q.poly([[134, 89], [140, 90], [134, 91]], '#ff9c3c'); q.oval(132, 88, 0.7, 0.7, '#1d1a24'); q.oval(135.4, 88, 0.7, 0.7, '#1d1a24'); });
  for (let i = 0; i < 90; i += 1) { const x = 36 + r() * 128; const y = 2 + r() * 96; if (inside(x, y) && clearOf(x, y, 31)) p.oval(x, y, i % 3 ? 0.7 : 1.2, i % 3 ? 0.7 : 1.2, '#ffffff'); }
  p.stroke([[44, 44], [48, 28], [60, 13]], 3.4, '#f4fcff', 1.6); p.oval(42, 53, 1.6, 2.4, '#f4fcff');
  p.ink('#2c1830', (q) => { q.poly([[46, 102], [154, 102], [164, 120], [36, 120]], (x, y) => (y < 105 ? '#ffd47c' : x < 58 ? '#d4845c' : x > 144 ? '#74383c' : '#a4544c')); q.oval(100, 112.5, 24, 5, '#ffd47c'); q.oval(100, 112.5, 22, 3.6, '#fff0c4'); }); for (const x of [84, 92, 100, 108, 116]) p.oval(x, 112.5, 1.6, 1.6, '#c46c5c');
  return { ground: p, rim };
}

/* 103. The lake in the crater is the wrong color, and gorgeous. */
export function crater(): World {
  const p = new Paint(); const r = rng('crater');
  p.bands(0, 40, ['#ffb48c', '#ffc89c', '#ffe0b4'], 0.4);
  p.poly([[-2, 34], [14, 14], [36, 22], [62, 10], [88, 20], [120, 12], [146, 22], [172, 8], [202, 20], [202, 90], [-2, 90]], (x, y) => { const v = Math.floor((y + Math.sin(x / 13) * 4 + Math.sin(x / 5) * 1.2) / 7); const c = ['#8c4458', '#a45460', '#c46c64', '#6c3454'][mod(v, 4)] as string; return mod(x + Math.sin(y / 6) * 4, 23) < 2.4 ? mix(c, '#4c2444', 0.4) : c; });
  p.bands(66, H, ['#a4fce4', '#5ce8d4', '#34ccc8', '#24a8b8', '#2088a4'], 1.4); for (let i = 0; i < 50; i += 1) { const x = r() * W; const y = 70 + r() * 56; p.stroke([[x, y], [x + 6 + r() * 6, y]], 0.8, i % 2 ? '#d4fff0' : '#1c94a8'); }
  for (let x = 0; x < W; x += 0.5) p.rect(x, 64 + Math.sin(x / 9) * 1.4, x + 0.5, 68 + Math.sin(x / 9) * 1.4, '#ffe45c');
  // Sulphur terraces the cone sits on, stepping out of the lake.
  for (const [i, c] of ['#fff4a4', '#ffd844', '#ec9c3c', '#c4603c'].entries()) p.ink('#7c3440', (q) => q.oval(100, 116 - i * 4, 82 - i * 9, 11 - i * 1.4, c));
  // Cone.
  p.ink('#341838', (q) => q.poly([[46, 106], [58, 86], [64, 60], [72, 40], [82, 30], [90, 33], [100, 29], [110, 33], [119, 29], [128, 40], [136, 60], [142, 86], [154, 106], [128, 111], [72, 111]], (x, y) => { const n = Math.sin(x / 5 + y / 9) + Math.sin(y / 6 - x / 8); const run = Math.abs(mod(x + Math.sin(y / 7) * 3, 19) - 9.5) < 1.6 && y < 56 + mod(Math.floor(x / 19) * 13, 22); return run ? '#ffdc4c' : x < 72 - (y - 60) * 0.2 ? '#bc7884' : x > 128 + (y - 60) * 0.2 ? '#5c3454' : n > 1.2 ? '#a46478' : n < -1.2 ? '#6c4060' : '#8c5068'; }));
  p.ink('#341838', (q) => q.oval(100, 62, 28, 22.4, '#ffe48c'));
  const rim = nook(p, ['#fff4b4', '#ec9c4c', '#a44c50'], '#1c0c20', '#341838', 4.4, true);
  // Steam: three round breaths.
  for (const [x, y, k] of [[98, 24, 8], [90, 14, 10], [106, 10, 11], [96, 0, 14], [116, -2, 13]] as const) p.oval(x, y, k, k * 0.8, '#ffe8dc'); for (const [x, y, k] of [[96, 22, 5.4], [87, 12, 7], [103, 8, 8], [93, -3, 10], [113, -4, 9]] as const) p.oval(x, y, k, k * 0.76, '#ffffff');
  for (const [x, y, k] of [[20, 92, 1], [180, 96, 1.1], [30, 118, 0.8], [172, 120, 0.8]] as const) { p.ink('#5c2c44', (q) => q.poly([[x - 11 * k, y], [x - 7 * k, y - 7 * k], [x, y - 10 * k], [x + 8 * k, y - 6 * k], [x + 11 * k, y], [x, y + 3 * k]], (u) => (u < x - 3 * k ? '#ffe45c' : u > x + 4 * k ? '#8c4c54' : '#d48c4c'))); for (const d of [-3, 3]) p.stroke([[x + d, y - 12 * k], [x + d + 2, y - 16 * k], [x + d, y - 20 * k]], 1.1, '#ffffff', 0.6); }
  for (let i = 0; i < 16; i += 1) { const x = 20 + r() * 160; const y = 112 + r() * 14; p.ink('#1c94a8', (q) => q.oval(x, y, 1.8, 1.6, '#d4fff0')); }
  return { ground: p, rim };
}

/* 104. A canyon carved, over many years, by one very slow reader. */
export function bookshelf(): World {
  const p = new Paint(); const r = rng('bookshelf');
  p.bands(0, H, ['#3c2438', '#4c2c40', '#5c3444'], 1);
  const cols = [['#ff9c8c', '#dc5c64', '#943c54'], ['#8cd4c8', '#3c9c9c', '#24647c'], ['#ffe08c', '#eca84c', '#ac6c3c'], ['#c4acf4', '#8468c8', '#543c8c'], ['#a4dc8c', '#58a464', '#34704c'], ['#9cc8f8', '#4c84d0', '#2c5494'], ['#fff0dc', '#e4ccb4', '#a48c84']] as const;
  const book = (x: number, y: number, w: number, h: number, i: number, tilt = 0): void => { const c = cols[mod(i, 7)] as readonly [string, string, string]; p.ink('#241428', (q) => q.poly([[x + tilt, y - h], [x + w + tilt, y - h], [x + w, y], [x, y]], (u, v) => { const t = (u - x - tilt * ((y - v) / h)) / w; const d = y - v; return t < 0.2 ? c[0] : t > 0.8 ? c[2] : (d > h - 9 && d < h - 6) || (d > 5 && d < 8) ? (i % 2 ? '#ffe4a4' : c[0]) : i % 3 === 0 && d > h * 0.42 && d < h * 0.62 ? '#fff4dc' : c[1]; })); };
  const shelf = (y: number): void => p.ink('#241428', (q) => { q.rect(-2, y, 202, y + 6, '#b47850'); q.rect(-2, y, 202, y + 1.6, '#e4ac74'); });
  let i = 0; for (let x = -3; x < 200; i += 1) { const w = 7 + r() * 7; book(x, 14, w, 34, i * 3 + 1); x += w; } shelf(14);
  for (let x = -3; x < 58; i += 1) { const w = 7 + r() * 6; book(x, 104, w, 56 + r() * 22, i * 3); x += w; } for (let x = 142; x < 202; i += 1) { const w = 7 + r() * 6; book(x, 104, w, 56 + r() * 22, i * 5 + 2); x += w; } shelf(104);
  p.bands(110, H, ['#2c1830', '#341c34'], 0.4); for (let x = -4; x < 200;) { const w = 18 + r() * 18; p.ink('#241428', (q) => { const c = cols[mod(i, 7)] as readonly [string, string, string]; q.rect(x, 118, x + w, 128, '#fff0d8'); q.rect(x, 118, x + w, 120, c[1]); for (let k = 0; k < 3; k += 1) q.rect(x + 2, 122 + k * 2, x + w - 1, 122.5 + k * 2, '#dcc4b0'); }); i += 1; x += w + 2; }
  // The big book, cover out, corners in brass.
  p.ink('#241428', (q) => { q.poly([[144, 22], [150, 26], [150, 101], [144, 104]], (_, y) => (mod(y, 2) < 1 ? '#dcc4a4' : '#fff4dc')); q.poly([[54, 20], [146, 20], [146, 104], [54, 104]], (x, y) => (x < 61 ? '#1c5c74' : x < 63 ? '#7cc8cc' : Math.sin(x * 0.8) + Math.sin(y * 0.8) > 1.8 ? '#4cacac' : '#349098')); });
  p.ink('#241428', (q) => { for (const [x, y, a, b] of [[146, 20, -1, 1], [146, 104, -1, -1], [66, 20, 1, 1], [66, 104, 1, -1]] as const) q.poly([[x, y], [x + a * 14, y], [x, y + b * 14]], '#ffcc5c'); });
  for (const [x0, y0, x1, y1] of [[84, 27, 128, 27], [84, 97, 128, 97], [71, 38, 71, 86], [141, 38, 141, 86]] as const) p.stroke([[x0, y0], [x1, y1]], 1.2, '#ffdc7c');
  for (const s of [-1, 1]) { p.stroke(curve([106 + s * 6, 93], [106 + s * 18, 86], [106 + s * 26, 92]), 1.1, '#ffdc7c'); p.oval(106 + s * 27, 91, 1.6, 1.6, '#ffdc7c'); }
  p.ink('#241428', (q) => { q.oval(100, 62, 31, 25.4, '#ffcc5c'); q.oval(100, 62, 28, 22.4, '#fff4d4'); });
  const rim = nook(p, ['#fff8d4', '#f4bc5c', '#a8703c'], '#180c1c', '#241428', 4.2, true);
  p.ink('#241428', (q) => q.poly([[122, 104], [130, 104], [130, 122], [126, 117], [122, 122]], '#ff6c74'));
  // Ladder, lamp, one loose page.
  p.ink('#241428', (q) => { q.stroke([[20, 130], [32, 14]], 2.4, '#ecbc7c'); q.stroke([[36, 130], [44, 14]], 2.4, '#ecbc7c'); for (let k = 0; k < 9; k += 1) { const t = (k + 0.6) / 9; q.stroke([[20 + 12 * t, 130 - 116 * t], [36 + 8 * t, 130 - 116 * t]], 1.8, '#d49c60'); } });
  p.glow((x, y) => (y > 36 && Math.abs(x - 174) < (y - 30) * 0.5 ? Math.max(0, 0.34 - (y - 36) / 240) : 0), '#ffe48c'); p.ink('#241428', (q) => { q.stroke([[174, 20], [174, 29]], 1, '#ffcc5c'); q.poly([[168, 29], [180, 29], [186, 40], [162, 40]], '#ff8c74'); q.oval(174, 41, 4, 2.4, '#fffbd4'); });
  p.ink('#5c4450', (q) => { q.poly([[60, 122], [76, 114], [82, 122], [66, 130]], '#fffaf0'); }); for (let k = 0; k < 3; k += 1) p.stroke([[66 + k * 1.6, 121 + k * 2], [74 + k * 1.6, 117 + k * 2]], 0.6, '#b4a4b4');
  for (let k = 0; k < 22; k += 1) { const x = r() * W; const y = 18 + r() * 90; if (clearOf(x, y, 34)) p.dot(x, y, '#ffecb4'); }
  return { ground: p, rim };
}

/* 105. No sun has ever been down here. Nobody has needed one. */
export function mushroomGrotto(): World {
  const p = new Paint(); const r = rng('mushroomgrotto');
  p.bands(0, H, ['#1c1c48', '#24245c', '#2c306c', '#28446c'], 1.6); p.glow((x, y) => Math.max(0, 0.6 - Math.hypot((x - 100) / 96, (y - 70) / 66) * 0.6), '#34a4b4');
  for (const [x, w, h] of [[-2, 22, 60], [26, 12, 36], [48, 9, 22], [72, 8, 14], [134, 9, 18], [156, 13, 34], [184, 20, 56], [202, 12, 40]] as const) p.ink('#10102c', (q) => q.poly([[x - w, -2], [x + w, -2], [x + w * 0.3, h * 0.6], [x, h], [x - w * 0.4, h * 0.5]], (u) => (u < x - w * 0.2 ? '#4c4c8c' : u > x + w * 0.4 ? '#24204c' : '#34346c')));
  const shroom = (x: number, y: number, k: number, c: string, d: string, l: string): void => { p.glow((u, v) => Math.max(0, 0.5 - Math.hypot(u - x, v - y + 16 * k) / (34 * k)), c); p.ink('#14143c', (q) => { q.poly([[x - 2.6 * k, y - 16 * k], [x + 2.6 * k, y - 16 * k], [x + 3.6 * k, y], [x - 3.6 * k, y]], (u) => (u < x ? '#f4fcff' : '#a4c4e4')); q.oval(x, y - 16 * k, 11 * k, 3 * k, l); q.poly([...curve([x - 13 * k, y - 15 * k], [x - 11 * k, y - 34 * k], [x, y - 35 * k]), ...curve([x, y - 35 * k], [x + 11 * k, y - 34 * k], [x + 13 * k, y - 15 * k]), ...curve([x + 13 * k, y - 15 * k], [x, y - 20 * k], [x - 13 * k, y - 15 * k])], (u, v) => (u - x + (v - y + 24 * k) < -7 * k ? l : u > x + 6 * k ? d : c)); for (const [a, b, e] of [[-4, -26, 1.8], [3, -29, 1.5], [6, -22, 1.6], [-8, -20, 1.2]] as const) q.oval(x + a * k, y + b * k, e * k, e * k, '#ffffff'); }); };
  shroom(20, 92, 1.5, '#5ce4e4', '#2c94b4', '#d4fffc'); shroom(182, 96, 1.7, '#ac7cfc', '#6c48c4', '#ecd8ff'); shroom(48, 98, 0.9, '#fc84c4', '#b44c9c', '#ffd8ec'); shroom(154, 98, 0.9, '#5ce4e4', '#2c94b4', '#d4fffc');
  p.poly([[-2, 98], [40, 94], [100, 100], [160, 94], [202, 98], [202, 130], [-2, 130]], (x, y) => (Math.sin(x / 7 + y / 3) > 0.6 ? '#344c80' : '#283868'));
  // A puffball the size of a house.
  p.oval(100, 113, 58, 7, '#1c2450');
  p.ink('#14143c', (q) => { q.poly([[84, 100], [116, 100], [122, 116], [78, 116]], '#a4d4e4'); q.oval(100, 62, 54, 50, (dx, dy) => { const d = Math.hypot(dx, dy); const a = Math.atan2(dy, dx); const k = Math.floor(d * 9); const sp = Math.hypot(mod(a * (k * 2.2 + 1) + (k % 2) * 0.5, 1) - 0.5, (d * 9 - k - 0.5) * 0.8) < 0.24 && d < 0.94; return dx + dy < -0.82 ? (sp ? '#c4f8f4' : '#f8ffff') : dx + dy > 0.84 ? (sp ? '#a494dc' : '#6c9cc8') : sp ? '#74d0dc' : d > 0.9 ? '#7cc0dc' : '#acecec'; }); });
  p.ink('#14143c', (q) => q.oval(100, 62, 28, 22.4, '#f4ffff'));
  const rim = nook(p, ['#ffffff', '#94dce4', '#5c84c4'], '#0c0c28', '#14143c', 4.4, true);
  for (const [x, y, k, c, l] of [[70, 122, 0.36, '#fc84c4', '#ffd8ec'], [82, 125, 0.28, '#fc84c4', '#ffd8ec'], [128, 122, 0.4, '#5ce4e4', '#d4fffc'], [140, 126, 0.3, '#5ce4e4', '#d4fffc'], [30, 122, 0.4, '#ac7cfc', '#ecd8ff'], [12, 118, 0.3, '#fc84c4', '#ffd8ec'], [172, 124, 0.36, '#fc84c4', '#ffd8ec']] as const) shroom(x, y, k, c, mix(c, '#241c5c', 0.4), l);
  for (let i = 0; i < 44; i += 1) { const x = r() * W; const y = 14 + r() * 104; if (clearOf(x, y, 34)) p.oval(x, y, 0.8, 0.8, i % 3 ? '#a4fff0' : '#ffc4f0'); }
  return { ground: p, rim };
}

/* 106. Six o'clock at the only bar in town. */
export function waterhole(): World {
  const p = new Paint(); const r = rng('waterhole');
  p.bands(0, 84, ['#f4745c', '#fc946c', '#ffb474', '#ffd484', '#ffeca4'], 0.6); p.oval(100, 44, 66, 66, '#ffdc84'); p.oval(100, 44, 58, 58, '#fff0ac');
  p.poly([[-2, 74], [50, 70], [110, 76], [202, 70], [202, 96], [-2, 96]], '#c4604c'); for (const [x, k] of [[16, 1], [186, 1.2], [44, 0.6]] as Pt[]) { p.poly([[x - 1.4 * k, 78], [x + 1.4 * k, 78], [x + 1 * k, 50], [x - 1 * k, 50]], '#8c4048'); p.oval(x, 78 - 28 * k, 17 * k, 5 * k, '#8c4048'); p.oval(x + 5 * k, 74 - 28 * k, 9 * k, 3 * k, '#8c4048'); }
  // Kopje: great balanced boulders.
  const rock = (q: Paint, pts: readonly Pt[], x: number, w: number): void => q.poly(pts, (u, v) => { const n = Math.sin(u / 6 + v / 9) + Math.sin(v / 5 - u / 13); return u < x - w * 0.62 ? '#ffcc94' : u > x + w * 0.58 ? '#94485c' : n > 1.25 ? '#ec9c74' : n < -1.3 ? '#b86460' : '#d47c68'; });
  const egg = (x: number, y: number, a: number, b: number, o = 0): Pt[] => ring(x, y, a, b, 30).map(([u, v], i): Pt => [u + Math.sin(i * 0.63 + o) * a * 0.035, v + Math.cos(i * 0.42 + o) * b * 0.05]);
  p.ink('#4c2040', (q) => rock(q, egg(44, 80, 22, 16), 44, 22)); p.ink('#4c2040', (q) => rock(q, egg(158, 78, 24, 18, 2), 158, 24)); p.ink('#4c2040', (q) => rock(q, egg(140, 50, 13, 10, 1), 140, 13)); p.ink('#4c2040', (q) => rock(q, egg(100, 62, 45, 37, 0.6), 100, 45)); p.ink('#4c2040', (q) => rock(q, egg(92, 20, 20, 9, 3), 92, 20));
  p.ink('#4c2040', (q) => q.oval(100, 62, 28, 22.4, '#ffd8a4'));
  const rim = nook(p, ['#fff0c4', '#e49474', '#94485c'], '#200c20', '#4c2040', 4.4, true);
  // Still water: the picture again, upside down and wobbly.
  for (let y = 94; y < H; y += 0.5) for (let x = 0; x < W; x += 0.5) { const e = 94 + Math.sin(x / 15) * 1.4; if (y < e) continue; if (y < e + 2) { p.dot(x, y, '#ffe4ac'); continue; } const u = x + Math.sin(y * 1.3) * (0.6 + (y - 94) / 14); const d = (y - 94) * 1.5; const a = Math.hypot((u - 100) / 47, d / 34) < 1; const b = Math.hypot((u - 44) / 23, d / 9) < 1 || Math.hypot((u - 158) / 25, d / 10) < 1; const sun = Math.abs(u - 100) < 62 - d * 0.3; const base = a ? '#a45468' : b ? '#94506c' : sun ? '#ffc484' : '#ec8474'; p.dot(x, y, Math.sin(y * 2.1 + Math.sin(x / 21) * 2) > 0.86 ? mix(base, '#fff0c4', 0.5) : base); }
  // Regulars: zebra left, flamingos right, oxpecker on top.
  const stripe = (x: number, y: number): string => (Math.sin(x * 1.5 + Math.sin(y * 0.5) * 1.6) > 0 ? '#fffaf0' : '#3c2c44');
  p.ink('#3c2440', (q) => { for (const x of [12, 17, 30, 35]) q.poly([[x - 1.6, 88], [x + 1.6, 88], [x + 1.2, 105], [x - 1.2, 105]], (_, y) => (mod(y, 4) < 2 ? '#fffaf0' : '#3c2c44')); q.poly(ring(23, 84, 15, 8.6, 30), stripe); q.poly([[32, 80], [38, 78], [50, 96], [46, 100], [36, 90]], stripe); q.poly([[44, 94], [51, 94], [54, 104], [49, 106], [44, 100]], (x, y) => (y > 101 ? '#3c2c44' : stripe(x, y))); q.stroke([[34, 79], [46, 94]], 1.8, '#3c2c44'); q.stroke([[8, 82], [5, 94]], 1.4, '#3c2c44'); q.poly([[43, 93], [43, 88], [47, 92]], '#fffaf0'); });
  p.ink('#7c2c54', (q) => { for (const [x, y, s] of [[166, 104, -1], [184, 108, -1]] as const) { q.stroke([[x, y - 12], [x, y + 6]], 1, '#ff8ca4'); q.stroke([[x + 3, y - 12], [x + 4, y - 4], [x + 1, y - 1]], 1, '#ff8ca4'); q.oval(x + 1, y - 16, 8, 5, '#ff9cb4'); q.stroke([[x + s * 5, y - 17], [x + s * 11, y - 21], [x + s * 6, y - 27], [x + s * 10, y - 31]], 2.2, '#ff9cb4'); q.poly([[x + s * 10, y - 33], [x + s * 15, y - 30], [x + s * 14, y - 27], [x + s * 10, y - 29.6]], '#ffe4c4'); } });
  p.ink('#4c2040', (q) => { q.oval(84, 8, 4, 3, '#a4705c'); q.oval(80.6, 5.6, 2.2, 2, '#a4705c'); q.poly([[79, 5], [75.6, 6], [79, 7]], '#ff5c4c'); q.stroke([[88, 9], [93, 12]], 1.6, '#7c5050'); });
  for (let i = 0; i < 20; i += 1) { const x = i < 10 ? 58 + i * 2 : 118 + (i - 10) * 2; const h = 6 + r() * 9; p.stroke([[x, 100], [x + (r() - 0.5) * 4, 100 - h]], 1, i % 2 ? '#ffd46c' : '#c47c4c', 0.5); }
  return { ground: p, rim };
}

/* 107. He has one job. He is not good at it. Everyone loves him. */
export function scarecrow(): World {
  const p = new Paint(); const r = rng('scarecrow');
  p.bands(0, 88, ['#5c8cc4', '#8cacd0', '#d4c4c8', '#fcd4a4', '#ffc47c'], 0.8); for (const [x, y, k] of [[32, 66, 1], [164, 60, 1.2]] as const) for (const [dx, dy, s] of [[-14, 1, 6], [-4, -2, 9], [8, 0, 8], [17, 2, 5]] as const) p.oval(x + dx * k, y + dy * k, s * k, s * 0.4 * k, '#ffe8d0');
  p.poly([[-2, 84], [40, 74], [96, 82], [150, 72], [202, 80], [202, 130], [-2, 130]], '#a4744c');
  // Rows of corn stubble running off to a barn.
  for (let y = 84; y < H; y += 0.5) for (let x = 0; x < W; x += 0.5) { const z = (y - 74) / 20; const u = mod((x - 100) / z + 400, 11); p.dot(x, y, u < 4 ? '#8c5c48' : u < 5.4 ? '#e4ac5c' : '#c48850'); }
  p.ink('#4c2430', (q) => { q.rect(8, 66, 30, 84, '#d45c4c'); q.poly([[4, 67], [10, 56], [28, 56], [34, 67]], '#8c4850'); q.rect(15, 73, 23, 84, '#fff0dc'); });
  for (const [x, y, k] of [[22, 116, 1.2], [178, 114, 1.3], [46, 124, 0.8], [160, 125, 0.7]] as const) p.ink('#6c2c24', (q) => { q.oval(x, y - 6 * k, 12 * k, 8.4 * k, (dx, dy) => (Math.abs(Math.sin(dx * 5.4)) < 0.22 ? '#c4541c' : dx + dy < -0.6 ? '#ffc46c' : dx > 0.6 ? '#d4641c' : '#ff8c34')); q.stroke([[x, y - 14 * k], [x + 2 * k, y - 18 * k]], 2.4 * k, '#7ca44c'); });
  // Pole, straw, coat.
  p.ink('#3c2030', (q) => { q.rect(96, 100, 104, 130, '#a47850'); q.poly([[-4, 38], [204, 38], [204, 44], [-4, 44]], '#a47850'); });
  const straw = (x: number, y: number, a: number, n: number, l: number): void => p.ink('#7c4c2c', (q) => { for (let i = 0; i < n; i += 1) { const b = a + (i / (n - 1) - 0.5) * 1.3; q.stroke([[x, y + (i - n / 2) * 0.8], [x + Math.cos(b) * l, y + Math.sin(b) * l]], 1.6, i % 2 ? '#ffe08c' : '#f4bc54', 0.7); } });
  straw(18, 42, Math.PI, 9, 13); straw(182, 42, 0, 9, 13); for (const x of [70, 86, 114, 130]) straw(x, 104, Math.PI / 2, 8, 12);
  const plaid = (x: number, y: number): string => { const a = mod(x, 14); const b = mod(y, 14); return a < 1 || b < 1 ? '#ffe08c' : a > 7 && b > 7 ? '#a43444' : a > 7 || b > 7 ? '#c84c50' : '#e4685c'; };
  p.ink('#3c1c34', (q) => { q.poly([[62, 26], [82, 20], [118, 20], [138, 26], [184, 32], [184, 52], [142, 54], [144, 104], [56, 104], [58, 54], [16, 52], [16, 32]], plaid); });
  p.ink('#3c1c34', (q) => { q.rect(62, 92, 76, 104, '#5c8ccc'); q.rect(150, 38, 162, 49, '#ffc45c'); }); for (const [x0, y0, w, h] of [[62, 92, 14, 12], [150, 38, 12, 11]] as const) for (let i = 0; i <= w; i += 4) { p.rect(x0 + i, y0 - 1.4, x0 + i + 0.8, y0 + 1.2, '#fff4dc'); p.rect(x0 + i, y0 + h - 1.4, x0 + i + 0.8, y0 + h + 0.6, '#fff4dc'); }
  // Head: flour sack, stitched smile, hat.
  p.ink('#3c1c34', (q) => { q.poly([[84, 24], [82, 8], [86, -4], [114, -4], [118, 8], [116, 24], [108, 31], [92, 31]], (x) => (x < 90 ? '#fff4d4' : x > 111 ? '#d4a878' : '#f4d8a4')); q.poly([[86, 26], [100, 31], [114, 26], [120, 35], [100, 37], [80, 35]], '#5cb4a4'); }); p.ink('#3c1c34', (q) => { q.oval(100, 1, 34, 5, '#dca454'); q.rect(84, -4, 116, 0, '#c4604c'); });
  p.oval(93, 12, 2.2, 2.4, '#3c2434'); p.oval(107, 12, 2.2, 2.4, '#3c2434'); p.poly([[98, 15], [102, 15], [100, 18]], '#ff8c5c'); p.stroke(curve([90, 20], [100, 27], [110, 20]), 1, '#7c3c3c'); for (const x of [94, 100, 106]) p.stroke([[x, 21], [x, 25]], 0.7, '#7c3c3c'); p.oval(88, 18, 2.4, 1.6, '#ffa48c'); p.oval(112, 18, 2.4, 1.6, '#ffa48c');
  p.ink('#3c1c34', (q) => { q.oval(100, 65, 34, 29, (dx, dy) => (Math.sin(dx * 26) * Math.sin(dy * 22) > 0.7 ? '#4c74bc' : '#6c9cdc')); }); for (const [u, v] of ring(100, 65, 31, 26.2, 34)) p.oval(u, v, 0.9, 0.9, '#fff4dc'); p.ink('#3c1c34', (q) => q.oval(100, 62, 26.6, 21, '#ffe8b4'));
  const rim = nook(p, ['#fff0bc', '#ecb45c', '#a4684c'], '#1c0c1c', '#3c1c34', 4, true);
  const crow = (x: number, y: number, s: number): void => p.ink('#1c1830', (q) => { q.oval(x, y - 6, 7, 5, '#4c4c74'); q.poly([[x - s * 5, y - 7], [x - s * 13, y - 3], [x - s * 5, y - 3]], '#38385c'); q.oval(x + s * 5, y - 11, 4, 3.8, '#4c4c74'); q.poly([[x + s * 8, y - 12.4], [x + s * 13, y - 10.4], [x + s * 8, y - 9]], '#ffb44c'); q.oval(x + s * 6, y - 11.8, 1.1, 1.1, '#ffffff'); q.dot(x + s * 6.2, y - 11.8, '#1d1a24'); q.stroke([[x, y - 2], [x, y]], 1, '#ffb44c'); }); crow(38, 33, 1); crow(166, 32, -1); crow(24, 32, 1); crow(148, 121, -1);
  for (let i = 0; i < 9; i += 1) { const x = r() * W; const y = 60 + r() * 60; if (clearOf(x, y, 48)) p.poly([[x - 2.4, y], [x, y - 1.4], [x + 2.4, y], [x, y + 1.4]], '#ffb45c'); }
  return { ground: p, rim };
}

/* 108. Three months of rain, and one good jar to hear it in. */
export function monsoon(): World {
  const p = new Paint(); const r = rng('monsoon');
  p.bands(0, 104, ['#5c9ca4', '#6cac9c', '#7cb894', '#94c88c'], 1.4); for (let i = 0; i < 26; i += 1) { const x = i * 8 + r() * 6; p.stroke(curve([x, 100], [x + (r() - 0.5) * 20, 50], [x + (r() - 0.5) * 50, 20 + r() * 40]), 4, '#5ca484', 1); } for (const x of [22, 60, 150, 178]) { p.rect(x, 0, x + 5, 100, '#4c8c80'); }
  p.bands(96, H, ['#5cb0a4', '#48948c', '#3c7c80'], 0.8);
  const big = (x: number, y: number, a: number, l: number, c: string, d: string): void => { const cs = Math.cos(a); const sn = Math.sin(a); p.ink('#14403c', (q) => { const at = (u: number, v: number): Pt => [x + cs * u * l - sn * v * l, y + sn * u * l + cs * v * l]; q.poly([at(-0.16, -0.05), at(-0.36, -0.2), at(-0.32, -0.42), at(0, -0.5), at(0.4, -0.36), at(0.78, -0.12), at(1, 0), at(0.78, 0.12), at(0.4, 0.36), at(0, 0.5), at(-0.32, 0.42), at(-0.36, 0.2), at(-0.16, 0.05)], (px, py) => { const u = ((px - x) * cs + (py - y) * sn) / l; const v = (-(px - x) * sn + (py - y) * cs) / l; const vein = Math.abs(v) < 0.018 || Math.abs(mod(u - Math.abs(v) * 0.7 + 1, 0.22) - 0.02) < 0.014; return vein ? '#dcf4a4' : v < 0 ? c : d; }); }); };
  p.ink('#14403c', (q) => { q.stroke(curve([20, 132], [6, 70], [34, 14]), 5, '#7cb45c', 3); q.stroke(curve([182, 132], [196, 70], [164, 12]), 5, '#7cb45c', 3); });
  // The jar: ash glaze run down over red clay.
  p.oval(100, 119, 58, 6, '#2c6470');
  p.ink('#3c1c2c', (q) => q.poly([[78, 16], [122, 16], [120, 25], [134, 32], [146, 48], [149, 66], [144, 86], [130, 106], [122, 119], [78, 119], [70, 106], [56, 86], [51, 66], [54, 48], [66, 32], [80, 25]], (x, y) => { const e = 88 + Math.sin(x / 4.4) * 6 + Math.sin(x / 9 + 1) * 5; const gl = y < e; const drip = gl && y > e - 2.4; const s = x < 64 + Math.abs(y - 66) * 0.18 ? 0 : x > 134 - Math.abs(y - 66) * 0.18 ? 2 : 1; if (drip) return '#d4fcec'; if (gl) return ['#a4f0dc', '#4cb8a8', '#2c8088'][s] as string; return mod(y, 6) < 1 ? '#a4504c' : ['#f4a47c', '#d47058', '#94444c'][s] as string; }));
  for (let x = 58; x < 143; x += 0.5) for (const y0 of [36, 90]) if (y0 === 36 && Math.abs(x - 100) < 33) p.rect(x, y0 + Math.sin(x / 2) * 1.6, x + 0.5, y0 + 1.4 + Math.sin(x / 2) * 1.6, '#e4fff0');
  p.ink('#3c1c2c', (q) => { q.oval(100, 16, 25, 6, '#a4f0dc'); q.oval(100, 16, 20.6, 4, '#2c6c8c'); q.oval(96, 15.4, 9, 1.6, '#8cdcec'); q.poly([[120, 17], [125, 18], [128, 30], [126, 34], [123, 30]], '#b4f0fc'); });
  p.ink('#3c1c2c', (q) => q.oval(100, 62, 28, 22.4, '#e4fff0'));
  const rim = nook(p, ['#f4fff8', '#74d0bc', '#2c8088'], '#101828', '#3c1c2c', 4.4, true);
  big(34, 18, 0.28, 60, '#74c45c', '#4c9c54'); big(166, 14, 2.86, 56, '#8cd464', '#58ac58'); big(8, 74, 0.7, 44, '#58ac58', '#3c8c54'); big(194, 72, 2.4, 44, '#6cbc5c', '#449858');
  for (let i = 0; i < 100; i += 1) { const x = r() * W; const y = r() * 118; if (clearOf(x, y, 33)) p.stroke([[x, y], [x - 1.6, y + 8]], 0.7, i % 3 ? '#d4f4f4' : '#ffffff'); }
  for (const [x, y] of [[92, 6], [106, 4], [84, 9]] as Pt[]) if (clearOf(x, y, 30)) p.ink('#2c6484', (q) => { q.poly([[x - 1.8, y], [x, y - 5], [x + 1.8, y]], '#d4f8ff'); q.oval(x, y + 0.6, 2, 1.9, '#d4f8ff'); });
  for (const [x, y, k] of [[24, 114, 9], [160, 112, 10], [60, 124, 7], [134, 125, 8], [184, 124, 7], [36, 125, 5]] as const) { for (let i = 0; i < 60; i += 1) { const a = (i / 60) * TAU; p.dot(x + Math.cos(a) * k, y + Math.sin(a) * k * 0.3, '#c4f4e8'); p.dot(x + Math.cos(a) * k * 0.5, y + Math.sin(a) * k * 0.15, '#c4f4e8'); } p.stroke([[x, y], [x, y - 4]], 1, '#ffffff'); }
  p.ink('#742c4c', (q) => { for (const [x, y] of [[44, 104], [152, 102]] as Pt[]) { q.stroke([[x, y], [x, y + 10]], 1.6, '#7cb45c'); for (const a of [-2.5, -2.0, -1.57, -1.14, -0.64]) q.poly([[x, y], [x + Math.cos(a - 0.24) * 7, y + Math.sin(a - 0.24) * 7], [x + Math.cos(a) * 11, y + Math.sin(a) * 11], [x + Math.cos(a + 0.24) * 7, y + Math.sin(a + 0.24) * 7]], '#ff8cb4'); } });
  return { ground: p, rim };
}
