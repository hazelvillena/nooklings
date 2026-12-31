/** The last six: one puddle, and the five special days. */
import { nook, star, type Pt, type World } from './scenes';
import { H, mix, Paint, rng, W } from './paint';

const TAU = Math.PI * 2;
const ring = (cx: number, cy: number, rx: number, ry: number, n: number, off = 0): Pt[] => Array.from({ length: n }, (_, i): Pt => { const a = (i / n) * TAU + off; return [cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]; });
const mod = (a: number, b: number): number => ((a % b) + b) % b;
const clearOf = (x: number, y: number, k = 30): boolean => Math.hypot(x - 100, y - 62) > k;
const curve = (a: Pt, b: Pt, c: Pt, n = 14): Pt[] => Array.from({ length: n + 1 }, (_, i): Pt => { const t = i / n; const u = 1 - t; return [u * u * a[0] + 2 * u * t * b[0] + t * t * c[0], u * u * a[1] + 2 * u * t * b[1] + t * t * c[1]]; });


/* 145. Seaworthy until Tuesday. */
export function paperBoat(): World {
  const p = new Paint(); const r = rng('paperboat');
  for (let y = 0; y < H; y += 0.5) for (let x = 0; x < W; x += 0.5) { const row = Math.floor(y / 14); const u = mod(x + (row % 2) * 13, 26); const n = mod(Math.floor((x + (row % 2) * 13) / 26) * 7 + row * 5, 4); p.dot(x, y, u < 1.4 || mod(y, 14) < 1.4 ? '#4c4c6c' : u < 3 || mod(y, 14) < 3 ? '#9c94b4' : ['#7c789c', '#847ca0', '#747094', '#8c84a4'][n] as string); }
  const e = (m: number): Pt[] => Array.from({ length: 60 }, (_, i): Pt => { const a = (i / 60) * TAU; const k = m * (1 + Math.sin(a * 3 + 1) * 0.05 + Math.sin(a * 5) * 0.035); return [100 + Math.cos(a) * 96 * k, 76 + Math.sin(a) * 58 * k]; });
  p.ink('#2c3464', (q) => q.poly(e(1), '#bcdcf0')); p.poly(e(0.965), (x, y) => { const n = Math.sin(y / 4 + Math.sin(x / 17) * 1.5); return y > 96 ? (n > 0.8 ? '#a4dcf4' : '#5c9cd4') : y > 60 ? (n > 0.86 ? '#c4ecfc' : '#74b4e0') : n > 0.88 ? '#e4f8ff' : '#94cce8'; });
  for (const [x, y, k] of [[28, 66, 9], [172, 62, 10], [30, 98, 8], [166, 104, 9], [100, 122, 8], [184, 84, 5]] as const) { for (const m of [1, 0.55]) { for (const [u, v] of ring(x, y, k * m, k * 0.45 * m, 40)) p.oval(u, v, 0.6, 0.5, '#f4fcff'); } p.stroke([[x, y - 13], [x, y - 3]], 1, '#f4fcff'); }
  // Folded from a page of blue-ruled paper: a peak, then two swept-up sides.
  p.poly([[20, 104], [180, 104], [150, 119], [50, 119]], '#4c84c0');
  p.ink('#2c3464', (q) => { q.poly([[100, -2], [152, 74], [48, 74]], (x, y) => (x < 100 ? (mod(y + (x - 100) * 0.1, 9) < 1 ? '#a4c4e8' : '#ffffff') : mod(y - (x - 100) * 0.1, 9) < 1 ? '#94b0dc' : '#dce4f4')); });
  p.ink('#2c3464', (q) => { q.poly([[4, 48], [58, 68], [100, 24], [142, 68], [196, 48], [158, 108], [42, 108]], (x, y) => { const f = x < 100 ? (y - 48) - (x - 4) * 0.62 : (y - 48) - (196 - x) * 0.62; const rule = mod(y - Math.abs(x - 100) * 0.06, 9) < 1; if (Math.abs(x - 100) > 64 && f < 6) return rule ? '#94b0dc' : '#d4dcf0'; return rule ? '#acc8ec' : x > 142 ? '#e4eaf8' : '#ffffff'; }); q.stroke([[42, 108], [58, 68]], 0.8, '#a4b0d0'); q.stroke([[158, 108], [142, 68]], 0.8, '#a4b0d0'); });
  p.stroke([[60, 72], [56, 106]], 1, '#fc9cac');
  p.ink('#2c3464', (q) => { q.oval(100, 62, 31, 25.4, '#fc7c84'); q.oval(100, 62, 28, 22.4, '#fff8ec'); });
  const rim = nook(p, ['#ffffff', '#c4d4f0', '#7c8cc4'], '#14142c', '#2c3464', 4.4, true);
  for (let i = 0; i < 9; i += 1) p.stroke([[46 + i * 13, 112], [53 + i * 13, 112]], 0.9, '#e4f8ff');
  for (const [x, y, c, d, a] of [[18, 20, '#fcac4c', '#dc6c3c', 0.5], [178, 24, '#f46c5c', '#b43c54', 2.2], [24, 116, '#fcd45c', '#dc9c3c', -0.4], [182, 116, '#fcac4c', '#dc6c3c', 3.4]] as const) p.ink('#4c2440', (q) => { const w = 14; const cs = Math.cos(a); const sn = Math.sin(a); const at = (u: number, v: number): Pt => [x + cs * u - sn * v, y + sn * u + cs * v]; q.stroke([at(-w, 0), at(-w - 6, 1)], 1.2, d); q.poly([...curve(at(-w, 0), at(0, -13), at(w, 0)), ...curve(at(w, 0), at(0, 13), at(-w, 0))], (u, v) => ((v - y) * cs - (u - x) * sn > 0 ? d : c)); q.stroke([at(-w, 0), at(w - 2, 0)], 0.7, '#fff0c4'); });
  for (let i = 0; i < 26; i += 1) { const x = r() * W; const y = r() * 46; if (Math.abs(x - 100) > 54) p.stroke([[x, y], [x, y + 5]], 0.8, '#dcecfc'); }
  return { ground: p, rim };
}

/* 146. January 1. Three, two, one, everyone out of bed. */
export function newYear(): World {
  const p = new Paint(); const r = rng('newyear');
  p.bands(0, H, ['#14144c', '#1c1c5c', '#2c2870', '#443484', '#644494'], 1); for (let i = 0; i < 80; i += 1) star(p, r() * W, r() * 90, '#c4c4fc', i % 11 === 0);
  const burst = (x: number, y: number, k: number, n: number, c: string, d: string, tip: string): void => { p.glow((u, v) => Math.max(0, 0.36 - Math.hypot(u - x, v - y) / (k * 3.4)), c); for (let i = 0; i < n; i += 1) { const a = (i / n) * TAU + k; const l = k * (i % 2 ? 0.72 : 1); const at = (t: number): Pt => [x + Math.cos(a) * l * t, y + Math.sin(a) * l * t * 0.95 + t * t * k * 0.12]; p.stroke([at(0.26), at(0.6), at(0.9)], i % 2 ? 1 : 1.5, i % 2 ? d : c); const [u, v] = at(1.06); p.oval(u, v, 1.5, 1.5, tip); } };
  burst(28, 30, 27, 18, '#fc7cac', '#ffc4dc', '#fff4fc'); burst(172, 28, 28, 20, '#5ce4dc', '#b4fcec', '#ffffff'); burst(100, 4, 18, 16, '#ffd45c', '#fff4b4', '#ffffff'); burst(18, 82, 15, 14, '#ac8cfc', '#dcccff', '#ffffff'); burst(184, 80, 16, 14, '#fcac5c', '#ffe4b4', '#ffffff');
  for (let i = 0; i < 12; i += 1) { const x = i * 18 - 6; const h = 16 + r() * 16; p.ink('#1c1444', (q) => { q.rect(x, 116 - h, x + 16, 120, i % 2 ? '#3c3074' : '#483884'); q.poly([[x - 2, 117 - h], [x + 8, 107 - h], [x + 18, 117 - h]], '#dce4fc'); }); for (let k = 0; k < 3; k += 1) if (r() > 0.3) p.rect(x + 3 + k * 4, 122 - h, x + 5.4 + k * 4, 126 - h, '#ffdc84'); }
  p.ink('#5c64a4', (q) => { for (let i = 0; i < 9; i += 1) q.oval(i * 26 - 4, 128, 20, 12, '#ecf0ff'); });
  // The big clock at midnight, snow on its hat.
  p.ink('#3c1c3c', (q) => { q.poly([[62, 108], [138, 108], [146, 124], [54, 124]], '#a4504c'); q.oval(100, 62, 55, 53, (dx, dy) => (dx + dy < -0.6 ? '#ffe49c' : dx + dy > 0.75 ? '#b46c3c' : '#f4b44c')); q.oval(100, 62, 47, 45, '#fff8e4'); });
  for (let i = 0; i < 60; i += 1) { const a = (i / 60) * TAU; if (i % 5) p.oval(100 + Math.cos(a) * 43.6, 62 + Math.sin(a) * 41.6, 0.6, 0.6, '#b48c8c'); else p.ink('#3c1c3c', (q) => q.oval(100 + Math.cos(a) * 40, 62 + Math.sin(a) * 37.6, i % 15 ? 1.6 : 2.8, i % 15 ? 1.6 : 2.8, i % 15 ? '#fc7c9c' : '#5cb4d4')); }
  p.ink('#3c1c3c', (q) => { q.poly([[97.4, 40], [100, 18], [102.6, 40]], '#e4506c'); q.poly([[101, 40], [107, 25], [106, 41]], '#5c54a4'); }); p.ink('#5c64a4', (q) => { for (let i = 0; i < 9; i += 1) { const a = Math.PI * (1.2 + i * 0.075); q.oval(100 + Math.cos(a) * 54, 62 + Math.sin(a) * 53, 7, 4.6, '#ffffff'); } });
  p.ink('#3c1c3c', (q) => q.oval(100, 62, 28, 22.4, '#ffe49c'));
  const rim = nook(p, ['#fff4c4', '#f4b44c', '#a4603c'], '#180c2c', '#3c1c3c', 4.4, true);
  for (let i = 0; i < 90; i += 1) { const x = r() * W; const y = r() * H; if (clearOf(x, y, 34)) p.rect(x, y, x + 1.6, y + 1.1, ['#fc7cac', '#5ce4dc', '#ffd45c', '#ffffff'][i % 4] as string); }
  return { ground: p, rim };
}

/* 147. February 14. Plant one kind word, water weekly. */
export function heartGarden(): World {
  const p = new Paint(); const r = rng('heartgarden');
  p.bands(0, 92, ['#ffc4d4', '#ffd4dc', '#ffe4e0', '#fff4e4'], 0.7); p.bands(84, H, ['#b4dc94', '#94cc84', '#74b478'], 1.2);
  const heart = (x: number, y: number, k: number, a = 0): Pt[] => Array.from({ length: 48 }, (_, i): Pt => { const t = (i / 48) * TAU; const u = 16 * Math.sin(t) ** 3 * k; const v = -(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t)) * k; return [x + u * Math.cos(a) - v * Math.sin(a), y + u * Math.sin(a) + v * Math.cos(a)]; });
  for (const [x, y, k] of [[22, 22, 0.8], [178, 18, 0.9], [52, 8, 0.5], [146, 6, 0.4], [8, 52, 0.4], [194, 50, 0.4]] as const) { p.poly(heart(x, y, k), '#fff0f0'); }
  for (const [x, k] of [[-2, 1], [26, 0.8], [174, 0.8], [202, 1]] as Pt[]) p.ink('#4c8464', (q) => { for (let i = 0; i < 9; i += 1) { const [u, v] = ring(x, 88, 13 * k, 11 * k, 9)[i] as Pt; q.oval(u, v, 8 * k, 8 * k, '#7cbc7c'); } q.oval(x, 88, 13 * k, 12 * k, '#a4d48c'); });
  // Topiary heart, thick with roses.
  p.oval(100, 121, 50, 5, '#5c9c6c'); p.ink('#4c2c34', (q) => { q.rect(94, 104, 106, 118, '#a46c54'); q.poly([[78, 114], [122, 114], [117, 126], [83, 126]], '#fff4ec'); q.rect(75, 111, 125, 116, '#ffffff'); }); p.poly(heart(100, 121, 0.22), '#f4607c');
  p.ink('#24544c', (q) => { const h = heart(100, 55, 3.55); h.forEach(([x, y]) => q.oval(x, y, 7, 6.6, '#4c9c64')); q.poly(h, '#5cac6c'); }); { const h = heart(100, 55, 3.6); const inside = (x: number, y: number): boolean => { let c = false; h.forEach(([a, b], i) => { const [u, v] = h[(i + 47) % 48] as Pt; if (b > y !== v > y && x < ((u - a) * (y - b)) / (v - b) + a) c = !c; }); return c; }; for (let i = 0; i < 900; i += 1) { const x = r() * W; const y = r() * 116; if (inside(x, y)) p.oval(x, y, 2.4, 1.6, y < 40 && x < 100 ? '#94d484' : ['#74c07c', '#3c8c5c', '#5cac6c'][i % 3] as string); } }
  const rose = (x: number, y: number, k: number, c: readonly [string, string, string]): void => p.ink('#641c3c', (q) => { q.oval(x, y, 5 * k, 4.8 * k, c[1]); q.oval(x - 1.2 * k, y - 1.2 * k, 3.4 * k, 3 * k, c[0]); q.stroke(ring(x, y, 2.6 * k, 2.4 * k, 9).slice(0, 7), 0.9, c[2]); q.oval(x, y, 1 * k, 1 * k, c[2]); });
  const R = [['#ffb4c4', '#f46c8c', '#b43460'], ['#ffffff', '#ffdce4', '#e494ac'], ['#ff9c94', '#e4485c', '#94244c'], ['#ffdcc4', '#fcac9c', '#cc6470']] as const;
  heart(100, 55, 3.5).forEach(([x, y], i) => { if (i % 3 === 0 && i !== 0) rose(x, y, 1.05 + (i % 3) * 0.12, R[(i / 3) % 4] as readonly [string, string, string]); });
  p.ink('#24544c', (q) => { q.oval(100, 62, 31, 25.4, '#fc94ac'); q.oval(100, 62, 28, 22.4, '#fff4f0'); });
  const rim = nook(p, ['#ffffff', '#fcacbc', '#bc5c7c'], '#240c24', '#641c3c', 4.4, true);
  for (const [x, y, c] of [[14, 112, '#f46c8c'], [34, 118, '#ffffff'], [54, 110, '#fc9cac'], [146, 110, '#ffffff'], [168, 118, '#f46c8c'], [188, 110, '#fc9cac']] as const) p.ink('#4c2c44', (q) => { q.stroke([[x, y + 14], [x, y]], 1.4, '#5cac6c'); q.oval(x - 4, y + 7, 3.4, 1.8, '#7cc47c'); q.oval(x + 4, y + 9, 3.4, 1.8, '#7cc47c'); q.poly(heart(x, y - 3, 0.42), c); });
  return { ground: p, rim };
}

/* 148. Easter. Somebody hid the eggs. Somebody hid in the eggs. */
export function eggMeadow(): World {
  const p = new Paint(); const r = rng('eggmeadow');
  p.bands(0, 80, ['#a4dcf4', '#bce8f4', '#d8f4f0', '#fcfce4'], 0.7); for (const [x, y, k] of [[30, 18, 1], [170, 14, 1.1], [146, 34, 0.6]] as const) { for (const [u, v, w] of [[-10, 2, 8], [0, -2, 10], [11, 2, 8]] as const) p.oval(x + u * k, y + v * k, w * k, 6 * k, '#ffffff'); }
  p.oval(40, 104, 90, 40, '#b4e08c'); p.oval(168, 108, 84, 42, '#a4d880'); p.bands(94, H, ['#94d078', '#7cc070', '#64ac68'], 1.4);
  const egg = (x: number, y: number, a: number, b: number, c: readonly string[], n: number, ink = '#5c3464'): void => p.ink(ink, (q) => { const pts = Array.from({ length: 48 }, (_, i): Pt => { const t = (i / 48) * TAU; return [x + Math.cos(t) * a * (1 + Math.sin(t) * 0.13), y + Math.sin(t) * b]; }); q.poly(pts, (u, v) => { const s = (u - x) / a; const t = (v - y) / b; const k = t + s * s * 0.14; const m = mod(k * n + 40, 4); const j = Math.floor(m); const f = m - j; let col = c[j] as string; if (j === 0 && Math.abs(f - 0.5 - Math.sin(s * 14) * 0.24) < 0.17) col = c[4] as string; if (j === 2 && Math.hypot(mod(s * 5.5, 1) - 0.5, (f - 0.5) * 0.9) < 0.27) col = c[4] as string; return s < -0.62 - t * 0.1 ? mix(col, '#ffffff', 0.4) : s > 0.66 ? mix(col, '#8c5c9c', 0.32) : col; }); });
  const S = [['#fc9cbc', '#fff4e4', '#8ccce4', '#ffe08c', '#ffffff'], ['#a4d8b4', '#ffffff', '#fcac8c', '#fff0a4', '#ffffff'], ['#bca4ec', '#fff0f8', '#ffc45c', '#a4e4dc', '#ffffff'], ['#ffdc74', '#ffffff', '#fc8cac', '#b4e4a4', '#ffffff']] as const;
  egg(16, 92, 11, 14, S[1], 5); egg(184, 88, 12, 15, S[2], 5); egg(38, 82, 7, 9, S[3], 4); egg(164, 78, 7, 9, S[0], 4);
  p.oval(102, 121, 56, 6, '#549c5c'); egg(100, 60, 55, 60, S[0], 5.2);
  p.ink('#5c3464', (q) => { q.oval(100, 62, 32, 26.4, '#ffe08c'); q.oval(100, 62, 28, 22.4, '#fffaf0'); }); for (const [u, v] of ring(100, 62, 30, 24.4, 20)) p.oval(u, v, 1, 0.9, '#fc8cac');
  const rim = nook(p, ['#ffffff', '#fcc4d4', '#bc7ca4'], '#200c2c', '#5c3464', 4.4, true);
  egg(28, 114, 10, 12, S[2], 5); egg(172, 115, 10, 12, S[3], 5); egg(52, 119, 7, 8.4, S[1], 4); egg(150, 120, 7, 8, S[2], 4);
  p.ink('#2c6c54', (q) => { for (let i = 0; i < 46; i += 1) { const x = i * 4.5; const h = 6 + r() * 6; q.poly([[x - 2.4, 130], [x + (r() - 0.5) * 5, 126 - h], [x + 2.4, 130]], i % 2 ? '#8cd474' : '#64b464'); } });
  for (const [x, y, c] of [[8, 116, '#ffffff'], [68, 122, '#ffe07c'], [84, 120, '#fc9cbc'], [118, 121, '#ffffff'], [134, 118, '#c4a4f4'], [192, 114, '#fc9cbc'], [62, 108, '#ffffff'], [142, 106, '#ffe07c']] as const) p.ink('#4c5474', (q) => { for (const [u, v] of ring(x, y, 2.5, 2.3, 5)) q.oval(u, v, 1.7, 1.6, c); q.oval(x, y, 1.2, 1.2, '#fcac4c'); });
  return { ground: p, rim };
}

/* 149. June 21. The longest day, kept up past its bedtime. */
export function midsummer(): World {
  const p = new Paint(); const r = rng('midsummer');
  p.bands(0, 96, ['#4c4894', '#7c5ca4', '#b474a4', '#ec9494', '#fcbc8c', '#ffe0a4'], 0.7); p.oval(100, 84, 40, 38, '#fff0b4');
  p.poly([[-2, 84], [36, 72], [70, 82], [130, 82], [166, 70], [202, 84], [202, 130], [-2, 130]], '#5c6494'); p.bands(90, H, ['#5c8c7c', '#4c7c74', '#3c6468'], 1.2);
  // Maypole wreath hung over the fire: birch crossbar, two ribbons.
  p.ink('#38203c', (q) => { for (const s of [-1, 1]) { q.poly([[100 + s * 84, -2], [100 + s * 76, -2], [100 + s * 78, 122], [100 + s * 88, 122]], (x, y) => (mod(y * 1.3 + x, 19) < 2.4 ? '#4c3c54' : s < 0 ? '#fff8ec' : '#e4d4e0')); } q.poly([[10, 4], [190, 2], [190, 9], [10, 11]], (x) => (mod(x, 21) < 2.4 ? '#4c3c54' : '#fff8ec')); });
  p.glow((x, y) => Math.max(0, 0.46 - Math.hypot((x - 100) / 100, (y - 112) / 52) * 0.46), '#ffb45c');
  p.ink('#4c1c34', (q) => { for (const [a, b, c, d, w] of [[56, 122, 128, 106, 9], [144, 122, 72, 106, 9], [62, 124, 138, 120, 8]] as const) { q.stroke([[a, b], [c, d]], w, '#94604c'); q.oval(a, b, w * 0.5, w * 0.5, '#ecc08c'); } });
  const tongue = (x: number, h: number, w: number, k: number, c: string): void => p.poly([...curve([x, 119], [x - w * 1.5 * k, 118 - h * 0.2 * k], [x - w * 0.5 * k, 119 - h * 0.6 * k]), ...curve([x - w * 0.5 * k, 119 - h * 0.6 * k], [x - w * 0.2 * k, 119 - h * 0.8 * k], [x + w * 0.2 * k, 119 - h * k]), ...curve([x + w * 0.2 * k, 119 - h * k], [x + w * 1.7 * k, 119 - h * 0.4 * k], [x, 119])], c); for (const [k, c] of [[1, '#f4603c'], [0.72, '#fc9c3c'], [0.44, '#ffe07c']] as const) for (const [x, h, w] of [[56, 34, 11], [144, 34, 11], [72, 44, 14], [128, 44, 14], [88, 34, 14], [112, 34, 14], [100, 40, 16]] as const) tongue(x, h, w, k, c);
  for (const s of [-1, 1]) p.ink('#38203c', (q) => q.stroke(curve([100 + s * 18, 6], [100 + s * 26, 18], [100 + s * 28, 32]), 3, s < 0 ? '#fc8ca4' : '#8cd4e4'));
  p.ink('#1c4c44', (q) => { for (let i = 0; i < 70; i += 1) { const a = (i / 70) * TAU; const m = 1 + (i % 3 - 1) * 0.12; const x = 100 + Math.cos(a) * 41 * m; const y = 62 + Math.sin(a) * 35 * m; q.poly([[x + Math.sin(a) * 8, y - Math.cos(a) * 8], [x + Math.cos(a) * 3.4, y + Math.sin(a) * 3.4], [x - Math.sin(a) * 8, y + Math.cos(a) * 8], [x - Math.cos(a) * 3.4, y - Math.sin(a) * 3.4]], ['#7ccc6c', '#4ca45c', '#a4dc7c'][i % 3] as string); } });
  for (const [i, [x, y]] of ring(100, 62, 41, 35, 13, 0.2).entries()) p.ink('#5c2448', (q) => { const c = ['#ffffff', '#fc8cac', '#ffdc6c', '#8ca4f4'][i % 4] as string; const k = 1 + (i % 2) * 0.24; for (const [u, v] of ring(x, y, 4 * k, 3.8 * k, 7, i)) q.oval(u, v, 2.4 * k, 2.3 * k, c); q.oval(x, y, 2 * k, 1.9 * k, i % 4 === 2 ? '#c4643c' : '#ffc44c'); });
  p.ink('#1c4c44', (q) => q.oval(100, 62, 28, 22.4, '#fff4c4'));
  const rim = nook(p, ['#fff4cc', '#e4ac6c', '#945c4c'], '#1c0c24', '#38203c', 4.4, true);
  for (let i = 0; i < 40; i += 1) { const x = 50 + r() * 100; const y = r() * 96; if (clearOf(x, y, 46)) p.oval(x, y, 0.8, 0.8, '#ffdc7c'); } for (const [x, y] of [[34, 52], [166, 58], [40, 100], [160, 98], [32, 78], [170, 32]] as Pt[]) { p.glow((u, v) => (Math.hypot(u - x, v - y) < 5 ? 0.4 : 0), '#f4ffa4'); p.oval(x, y, 1.4, 1.4, '#ffffdc'); }
  p.ink('#1c3c44', (q) => { for (let i = 0; i < 30; i += 1) { const x = i * 7; if (Math.abs(x - 100) < 50) continue; q.poly([[x - 3, 130], [x + (r() - 0.5) * 7, 112 + r() * 6], [x + 3, 130]], i % 2 ? '#5ca474' : '#7cbc7c'); } });
  return { ground: p, rim };
}

/* 150. October 31. The scariest thing here is the bedtime. */
export function pumpkinNight(): World {
  const p = new Paint(); const r = rng('pumpkinnight');
  p.bands(0, 100, ['#241850', '#342064', '#542c78', '#843c84', '#b45480'], 0.9); for (let i = 0; i < 60; i += 1) star(p, r() * W, r() * 60, '#e4c4fc', i % 9 === 0); p.oval(154, 26, 19, 19, '#ffeca4'); p.oval(150, 22, 4, 3.6, '#f4d484'); p.oval(161, 31, 3, 2.6, '#f4d484');
  p.poly([[-2, 92], [40, 78], [90, 88], [150, 76], [202, 90], [202, 130], [-2, 130]], '#3c2458'); p.ink('#180c34', (q) => { q.poly([[16, 84], [16, 56], [24, 44], [32, 56], [32, 62], [46, 62], [46, 84]], '#54307c'); q.poly([[12, 57], [24, 34], [36, 57]], '#743c8c'); q.poly([[30, 63], [39, 52], [50, 63]], '#743c8c'); }); for (const [x, y] of [[22, 62], [22, 74], [38, 70]] as Pt[]) p.rect(x, y, x + 4, y + 5, '#ffcc5c');
  p.ink('#180c34', (q) => { q.stroke(curve([206, 104], [186, 80], [190, 52]), 7, '#4c3068', 3); q.stroke(curve([190, 74], [176, 62], [164, 62]), 3, '#4c3068', 1.4); q.stroke(curve([189, 60], [196, 46], [204, 44]), 3, '#4c3068', 1.4); });
  p.bands(100, H, ['#4c2c5c', '#40244e', '#341c44'], 1.2); p.oval(102, 119, 74, 7, '#241034');
  // Jack-o'-lantern with the nook for a nose.
  const lobe = (x: number, w: number, c: readonly [string, string, string]): void => p.ink('#4c1430', (q) => q.oval(x, 66, w, 50, (dx, dy) => (dx + dy * 0.5 < -0.55 ? c[0] : dx + dy * 0.4 > 0.62 ? c[2] : c[1])));
  const A = ['#ffb45c', '#f48434', '#bc4c30'] as const; lobe(44, 24, A); lobe(156, 24, ['#fc9c48', '#dc6c30', '#943c34']); lobe(64, 28, A); lobe(136, 28, ['#ffa850', '#e87830', '#a84430']); lobe(82, 28, A); lobe(118, 28, A); lobe(100, 28, ['#ffc46c', '#fc9440', '#dc6430']);
  p.ink('#1c3430', (q) => { q.stroke(curve([100, 20], [98, 6], [112, -4]), 10, '#6c9c54', 6); q.stroke(curve([98, 14], [70, 0], [58, 12]), 2, '#8cbc5c'); q.poly([[62, 6], [46, 0], [38, 8], [46, 12], [44, 20], [56, 18], [64, 14]], '#8cbc5c'); });
  const cut = (pts: readonly Pt[]): void => { p.ink('#4c1430', (q) => q.poly(pts, '#c44c2c')); const cx = pts.reduce((s, q) => s + q[0], 0) / pts.length; const cy = pts.reduce((s, q) => s + q[1], 0) / pts.length; p.poly(pts.map(([x, y]): Pt => [cx + (x - cx) * 0.84, cy + (y - cy) * 0.82 + 0.8]), (_, y) => (y > cy ? '#fff4a4' : '#ffd454')); };
  cut([[48, 58], [59, 34], [71, 50]]); cut([[152, 58], [141, 34], [129, 50]]);
  cut([[42, 80], [54, 88], [62, 84], [66, 94], [80, 98], [86, 92], [92, 100], [108, 100], [114, 92], [120, 98], [134, 94], [138, 84], [146, 88], [158, 80], [146, 102], [124, 111], [100, 113], [76, 111], [54, 102]]);
  p.ink('#4c1430', (q) => q.oval(100, 62, 28, 22.4, '#ffe48c'));
  const rim = nook(p, ['#fff0ac', '#fcac44', '#b4502c'], '#200c2c', '#4c1430', 4.4, true);
  const bat = (x: number, y: number, k: number): void => { p.poly([[x, y - 2 * k], [x + 3 * k, y - 4 * k], [x + 12 * k, y - 5 * k], [x + 9 * k, y + 1 * k], [x + 5 * k, y], [x, y + 4 * k], [x - 5 * k, y], [x - 9 * k, y + 1 * k], [x - 12 * k, y - 5 * k], [x - 3 * k, y - 4 * k]], '#1c1040'); }; bat(128, 8, 0.7); bat(14, 22, 0.8); bat(176, 48, 0.5);
  for (const [x, y, k] of [[20, 116, 1], [182, 116, 1.1]] as const) { p.glow((u, v) => Math.max(0, 0.4 - Math.hypot(u - x, v - y) / 70), '#ffb45c'); p.ink('#4c1430', (q) => { q.stroke([[x, y - 8 * k], [x + 2, y - 14 * k]], 3, '#6c9c54'); for (const d of [-7, 7, 0]) q.oval(x + d * k, y, 7 * k, 9 * k, d ? '#e87830' : '#fc9c48'); }); for (const s of [-1, 1]) p.poly([[x + s * 5 * k - 2.4, y], [x + s * 5 * k, y - 4.6 * k], [x + s * 5 * k + 2.4, y]], '#fff0a0'); p.poly([[x - 6 * k, y + 2.4], [x + 6 * k, y + 2.4], [x, y + 6.4 * k]], '#fff0a0'); }
  return { ground: p, rim };
}
