/** Batch eight: the eighth place from each of the twelve kinds of world. */
import { nook, star, type Pt, type World } from './scenes';
import { H, mix, Paint, rng, W } from './paint';

const TAU = Math.PI * 2;
const ring = (cx: number, cy: number, rx: number, ry: number, n: number, off = 0): Pt[] => Array.from({ length: n }, (_, i): Pt => { const a = (i / n) * TAU + off; return [cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]; });
const mod = (a: number, b: number): number => ((a % b) + b) % b;
const clearOf = (x: number, y: number, k = 30): boolean => Math.hypot(x - 100, y - 62) > k;
const curve = (a: Pt, b: Pt, c: Pt, n = 14): Pt[] => Array.from({ length: n + 1 }, (_, i): Pt => { const t = i / n; const u = 1 - t; return [u * u * a[0] + 2 * u * t * b[0] + t * t * c[0], u * u * a[1] + 2 * u * t * b[1] + t * t * c[1]]; });

/* 85. A great whale lay down here, and everyone moved in. */
export function whaleFall(): World {
  const p = new Paint(); const r = rng('whalefall');
  p.bands(0, H, ['#1c4878', '#183c6c', '#14305c', '#10264c', '#0e1e40'], 2); p.glow((x, y) => Math.max(0, 0.6 - Math.hypot((x - 100) / 90, (y - 70) / 60) * 0.6), '#3c94ac');
  for (let i = 0; i < 90; i += 1) { const x = r() * W; const y = r() * 104; p.dot(x, y, i % 4 ? '#5c9cb8' : '#c4f0ec'); }
  const bone = ['#fffaec', '#ecdcc8', '#b4a4ac'] as const;
  // Ribs march away in pairs, dimmer with distance.
  for (const [k, c, d] of [[0.62, '#3c6c8c', '#2c5474'], [0.78, '#6c94a4', '#4c7488'], [0.96, '#a4b8b8', '#7c94a0']] as const) for (const s of [-1, 1]) p.ink('#0c1838', (q) => { const pts = curve([100 + s * 8 * k, 6 + (1 - k) * 44], [100 + s * 108 * k, 0 + (1 - k) * 60], [100 + s * 84 * k, 112]); q.stroke(pts, 8 * k, d, 4 * k); q.stroke(pts.map(([x, y]): Pt => [x - 0.8, y - 0.8]), 4.6 * k, c, 2 * k); });
  p.poly([[-2, 108], [50, 102], [100, 106], [150, 102], [202, 108], [202, 130], [-2, 130]], (x, y) => (Math.sin(x / 9 + y / 2.4) > 0.7 ? '#4c6484' : '#34507c'));
  // The vertebra: a drum with three broad fins, and moss-soft edges.
  p.ink('#101838', (q) => { q.poly([[88, 34], [84, 4], [92, -4], [108, -4], [116, 4], [112, 34]], (x) => (x < 95 ? bone[0] : x > 108 ? bone[2] : bone[1])); for (const s of [-1, 1]) q.poly([[100 + s * 34, 48], [100 + s * 62, 40], [100 + s * 74, 48], [100 + s * 72, 62], [100 + s * 58, 72], [100 + s * 34, 78]], (_, y) => (y < 50 ? bone[0] : y > 66 ? bone[2] : bone[1])); });
  p.ink('#101838', (q) => { q.ball(100, 64, 46, 42, ...bone); q.oval(100, 63, 39, 34, '#d4c0b4'); q.oval(100, 63, 37, 32, (dx, dy) => (Math.sin(Math.hypot(dx, dy) * 26) > 0.72 ? '#d4c0b4' : '#f8ecd8')); });
  p.ink('#101838', (q) => q.oval(100, 62, 27, 21.4, '#fff4dc'));
  const rim = nook(p, ['#ffffff', '#e4d0c0', '#a4909c'], '#0c1030', '#101838', 4.4, true);
  // Garden on the bones: feather worms, anemones, tiny lamps.
  const plume = (x: number, y: number, k: number, c: string, d: string): void => p.ink('#2c1840', (q) => { q.stroke([[x, y], [x + 1, y - 8 * k]], 1.6, '#e4c4b4'); for (let i = 0; i < 7; i += 1) { const a = Math.PI + 0.3 + (i / 6) * (Math.PI - 0.6); q.stroke([[x + 1, y - 8 * k], [x + 1 + Math.cos(a) * 7 * k, y - 8 * k + Math.sin(a) * 9 * k]], 1.8, i % 2 ? c : d, 0.8); } });
  for (const [x, y, k, c, d] of [[62, 104, 1.1, '#ff7c8c', '#ffb4a4'], [54, 110, 0.9, '#ff7c8c', '#ffb4a4'], [140, 105, 1.2, '#ff9c5c', '#ffd48c'], [149, 111, 0.9, '#ff9c5c', '#ffd48c'], [22, 116, 1.3, '#c48cf4', '#ecc4ff'], [180, 117, 1.3, '#ff7c8c', '#ffb4a4'], [100, 117, 1, '#c48cf4', '#ecc4ff'], [170, 46, 0.7, '#ff9c5c', '#ffd48c'], [32, 44, 0.7, '#c48cf4', '#ecc4ff']] as const) plume(x, y, k, c, d);
  for (const [x, y] of [[40, 20], [164, 22], [16, 60], [186, 70], [80, 118], [126, 120]] as Pt[]) { p.glow((u, v) => Math.max(0, 0.6 - Math.hypot(u - x, v - y) / 14), '#7cfce4'); p.oval(x, y, 1.6, 2, '#e4fffa'); p.stroke([[x, y + 2], [x - 1, y + 6]], 0.5, '#7cd4d4'); }
  return { ground: p, rim };
}

/* 86. Two thousand feet up in a laundry basket, more or less. */
export function balloon(): World {
  const p = new Paint(); const r = rng('balloon');
  p.bands(0, 104, ['#5cb0ec', '#80c8f4', '#a8dcf8', '#d0ecf4', '#f4f0dc'], 0.6);
  // Quilted fields a long way down.
  for (let y = 94; y < H; y += 0.5) for (let x = 0; x < W; x += 0.5) { const z = (y - 82) / 22; const u = (x - 100) / z + 300 + Math.sin(y / 6) * 2; const v = Math.log(z) * 40 + 100; const i = Math.floor(u / 22) + Math.floor(v / 12) * 3; const e = mod(u, 22) < 1.2 / z + 0.5 || mod(v, 12) < 1; const c = ['#a4d06c', '#e4d47c', '#74b86c', '#d4a868', '#c4e084', '#8cc4a4'][mod(i, 6)] as string; p.dot(x, y, e ? '#5c9464' : mod(u + v, 4) < 1 ? mix(c, '#ffffff', 0.18) : c); }
  const cloud = (x: number, y: number, k: number): void => { for (const [dx, dy, s] of [[-13, 2, 8], [-3, -4, 11], [9, -1, 9], [17, 3, 6]] as const) p.oval(x + dx * k, y + (dy + 2.4) * k, s * k, s * 0.7 * k, '#c4e0f8'); for (const [dx, dy, s] of [[-13, 1, 7.6], [-3, -5, 10.6], [9, -2, 8.6], [17, 2, 5.6]] as const) p.oval(x + dx * k, y + dy * k, s * k, s * 0.62 * k, '#ffffff'); };
  cloud(28, 62, 1); cloud(178, 78, 1.1); cloud(12, 92, 0.8);
  const small = (x: number, y: number, k: number, a: string, b: string): void => p.ink('#38284c', (q) => { q.stroke([[x - 4 * k, y + 8 * k], [x - 2 * k, y + 18 * k]], 0.5, '#fff0dc'); q.stroke([[x + 4 * k, y + 8 * k], [x + 2 * k, y + 18 * k]], 0.5, '#fff0dc'); q.oval(x, y, 11 * k, 12 * k, (dx) => (mod(Math.asin(Math.max(-1, Math.min(1, dx))) * 2.4 + 9, 1) < 0.5 ? a : b)); q.poly([[x - 7 * k, y + 8 * k], [x + 7 * k, y + 8 * k], [x + 2.6 * k, y + 14 * k], [x - 2.6 * k, y + 14 * k]], a); q.rect(x - 2.6 * k, y + 17 * k, x + 2.6 * k, y + 21 * k, '#c48850'); });
  small(24, 24, 1, '#ff7c7c', '#fff0d4'); small(176, 30, 1.2, '#5cc4b4', '#ffe07c'); small(154, 66, 0.5, '#b48cf4', '#ffffff'); small(46, 80, 0.45, '#ffb04c', '#ffffff');
  // Our own balloon overhead, burner and ropes.
  p.ink('#38284c', (q) => q.oval(100, -34, 78, 52, (dx) => { const f = Math.floor(Math.asin(Math.max(-1, Math.min(1, dx))) * 4.4 + 20); return ['#ff6c74', '#ffd45c', '#ff9c5c', '#fff0d4'][mod(f, 4)] as string; })); p.ink('#38284c', (q) => q.poly([[74, 14], [126, 14], [118, 22], [82, 22]], '#c44c64'));
  for (const [x0, x1] of [[80, 62], [120, 138], [90, 82], [110, 118]] as Pt[]) p.ink('#38284c', (q) => q.stroke([[x0, 20], [x1, 42]], 1.3, '#fff0dc'));
  p.ink('#38284c', (q) => { q.rect(92, 26, 108, 30, '#a4a4c0'); q.poly([[95, 26], [100, 14], [105, 26]], '#ffb43c'); q.poly([[97.6, 26], [100, 19], [102.4, 26]], '#fffbd0'); });
  // Basket: over, under, over, under.
  p.ink('#4c2430', (q) => q.poly([[54, 40], [146, 40], [143, 80], [136, 108], [64, 108], [57, 80]], (x, y) => { const u = Math.floor((x + (y - 40) * 0.02 * (x < 100 ? 1 : -1)) / 5); const v = Math.floor(y / 4); const over = (u + v) % 2 === 0; const f = over ? mod(y, 4) : mod(x, 5); const b = x < 70 ? '#ecbc7c' : x > 130 ? '#a46848' : '#d49c60'; return f < 0.7 ? '#8c5440' : over ? mix(b, '#fff0c4', f < 1.8 ? 0.45 : 0.1) : mix(b, '#8c5440', 0.28); }));
  for (const [y, w] of [[40, 48], [108, 38]] as Pt[]) p.ink('#4c2430', (q) => { for (let x = -w; x <= w; x += 4) q.oval(100 + x, y + (mod(x / 4, 2) ? 0.6 : -0.6), 3.4, 2.8, mod(x / 4, 2) ? '#fcd49c' : '#c48858'); });
  for (const [x, c] of [[60, '#ff9c9c'], [140, '#8cd4c4'], [74, '#ffe08c'], [126, '#c4a4f4']] as const) p.ink('#38284c', (q) => { q.stroke([[x, 88], [x, 97]], 0.8, '#fff0dc'); q.ball(x, 103, 5.4, 6.4, '#ffffff', c, mix(c, '#5c3c64', 0.4)); q.rect(x - 2, 96, x + 2, 98, '#fff0dc'); });
  p.ink('#4c2430', (q) => { for (const [u, v] of ring(100, 62, 28, 22.4, 26)) q.oval(u, v, 3, 2.8, '#fcd49c'); q.oval(100, 62, 27, 21.4, '#fff0cc'); });
  const rim = nook(p, ['#fff4d4', '#e4b074', '#94583c'], '#1c1028', '#4c2430', 4);
  for (const [x, y] of [[40, 48], [160, 98], [186, 54]] as Pt[]) p.stroke([[x - 5, y - 2], [x - 1.6, y - 3], [x, y], [x + 1.6, y - 3], [x + 5, y - 2]], 1, '#38487c', 0.6);
  void r; return { ground: p, rim };
}

/* 87. A town where every front door is also a lookout. */
export function prairieTown(): World {
  const p = new Paint(); const r = rng('prairietown');
  p.bands(0, 66, ['#4ca4e4', '#74bcec', '#a4d8f0', '#dcf0e4'], 0.4);
  for (const [x, y, k] of [[34, 18, 1.5], [150, 14, 1.8], [92, 34, 0.8], [188, 38, 0.8]] as const) { for (const [dx, dy, s] of [[-14, 0, 6], [-5, -4, 9], [6, -2, 8], [15, 0, 5]] as const) p.oval(x + dx * k, y + dy * k, s * k, s * 0.62 * k, '#ffffff'); p.rect(x - 19 * k, y, x + 19 * k, y + 2.4 * k, '#dcecfc'); }
  p.poly([[-2, 60], [60, 54], [130, 58], [202, 53], [202, 74], [-2, 74]], '#94b87c'); p.bands(60, H, ['#c4cc6c', '#d4c864', '#e0c464', '#d4ac58', '#bc9050'], 2);
  for (let i = 0; i < 360; i += 1) { const y = 62 + r() ** 0.8 * 66; const x = r() * W; const h = 2 + (y - 60) / 11; p.stroke([[x, y], [x + (r() - 0.4) * 2.4, y - h]], 0.6, ['#fff09c', '#a49c4c', '#e8d474'][i % 3] as string); }
  const dog = (x: number, y: number, k: number, s: number): void => p.ink('#4c2830', (q) => { q.oval(x, y - 6 * k, 3.4 * k, 6.4 * k, '#dca468'); q.oval(x, y - 4.6 * k, 2 * k, 4.4 * k, '#fce4b8'); q.oval(x + s * 0.4 * k, y - 13 * k, 3.4 * k, 3 * k, '#dca468'); q.oval(x + s * 2.4 * k, y - 12.4 * k, 1.8 * k, 1.4 * k, '#fce4b8'); q.oval(x + s * 1.2 * k, y - 13.8 * k, 0.7 * k, 0.8 * k, '#1d1a24'); q.oval(x - s * 2.4 * k, y - 15 * k, 1 * k, 1 * k, '#b47c4c'); q.stroke([[x, y - 8 * k], [x + s * 3 * k, y - 7 * k]], 1.3 * k, '#c48c54'); });
  const mound = (x: number, y: number, k: number, who: number): void => { p.oval(x + 3 * k, y + 1, 18 * k, 3.4 * k, '#a48448'); p.ink('#4c2830', (q) => { q.poly([[x - 17 * k, y], [x - 10 * k, y - 7 * k], [x + 10 * k, y - 7 * k], [x + 17 * k, y]], (u, v) => (u < x - 6 * k ? '#f4cc94' : u > x + 9 * k ? '#a87450' : Math.sin(u * 1.3 + v * 2) > 0.8 ? '#b88458' : '#d8a470')); q.oval(x, y - 7 * k, 10 * k, 2.6 * k, '#f4cc94'); q.oval(x, y - 7 * k, 7.4 * k, 1.7 * k, '#38202c'); }); if (who) dog(x, y - 6.4 * k, k, who); };
  mound(66, 68, 0.4, 1); mound(140, 66, 0.4, -1); mound(108, 64, 0.3, 0); mound(24, 74, 0.6, 1); mound(178, 74, 0.64, -1); mound(20, 104, 1.1, 1); mound(182, 106, 1.1, -1);
  // Town hall.
  p.oval(106, 118, 66, 8, '#a48448');
  p.ink('#4c2830', (q) => q.poly([[34, 118], [44, 100], [52, 74], [60, 46], [72, 32], [88, 27], [112, 27], [128, 32], [140, 46], [148, 74], [156, 100], [166, 118], [130, 123], [70, 123]], (x, y) => { const n = Math.sin(x / 5 + y / 7) + Math.sin(y / 4 - x / 11); return x < 70 - (y - 40) * 0.2 ? '#f8d4a0' : x > 132 + (y - 40) * 0.16 ? '#a87450' : n > 1.2 ? '#ecbc84' : n < -1.2 ? '#bc885c' : '#d8a470'; }));
  p.ink('#4c2830', (q) => { for (let i = 0; i < 9; i += 1) q.ball(66 + i * 8.5, 30 - Math.sin((i / 8) * Math.PI) * 6, 6, 4.4, '#fce0b4', '#e0b07c', '#a87450'); });
  for (let i = 0; i < 24; i += 1) { const x = 50 + r() * 100; const y = 88 + r() * 30; p.ball(x, y, 1.6 + r() * 1.4, 1.3 + r(), '#fce0b4', '#bc885c', '#8c5c48'); }
  p.ink('#4c2830', (q) => q.oval(100, 62, 28, 22, '#fce4b8'));
  const rim = nook(p, ['#fff0d0', '#dca874', '#9c6848'], '#1c1020', '#4c2830', 4.6);
  for (const [x, y, c] of [[44, 122, '#ffd43c'], [56, 126, '#ff8c5c'], [146, 125, '#ffd43c'], [160, 122, '#c47ce4'], [8, 122, '#c47ce4'], [194, 124, '#ff8c5c']] as const) { p.stroke([[x, y + 4], [x, y - 3]], 0.9, '#5c8c4c'); p.ink('#5c2c3c', (q) => { for (const [u, v] of ring(x, y - 5, 2.8, 2.6, 6)) q.oval(u, v, 1.9, 1.7, c); q.oval(x, y - 5, 1.5, 1.4, '#7c4434'); }); }
  return { ground: p, rim };
}

/* 88. Shallow, quick and cold: a stream you cross in seven hops. */
export function steppingStones(): World {
  const p = new Paint(); const r = rng('steppingstones');
  const l = (x: number): number => 16 + Math.sin(x / 26) * 7 + Math.sin(x / 9) * 1.6; const b = (x: number): number => 112 + Math.sin(x / 23 + 2) * 6 + Math.sin(x / 8) * 1.6;
  for (let y = 0; y < H; y += 0.5) for (let x = 0; x < W; x += 0.5) { const t = l(x); const o = b(x); if (y < t || y > o) { const n = Math.sin(x / 7 + y / 4) + Math.sin(x / 13 - y / 6); p.dot(x, y, n > 1.1 ? '#a4d86c' : n < -1 ? '#4c9458' : '#74b85c'); continue; } if (y < t + 3) { p.dot(x, y, y < t + 1 ? '#3c6c48' : '#7c5c48'); continue; } if (y > o - 2) { p.dot(x, y, '#e4fcf4'); continue; } const n = Math.sin(y / 3.4 + Math.sin(x / 17) * 2.2) + Math.sin(x / 31 + y / 7); p.dot(x, y, n > 1.45 ? '#d4fcf4' : n > 0.9 ? '#8ce4dc' : n < -1 ? '#349ca4' : '#54bcbc'); }
  for (let i = 0; i < 70; i += 1) { const x = r() * W; const y = 26 + r() * 78; p.oval(x, y, 1.4 + r() * 1.8, 1 + r(), ['#6c9c94', '#c4c49c', '#4c8c94', '#a4a494'][i % 4] as string); }
  const stone = (x: number, y: number, k: number, moss = true): void => { p.oval(x + 1, y + 3, k * 1.14, k * 0.84, '#288490'); for (let i = 0; i < 80; i += 1) { const a = (i / 80) * TAU; if (Math.sin(a * 3 + x) > -0.2) p.oval(x + Math.cos(a) * k * 1.14, y + 1 + Math.sin(a) * k * 0.84, 0.8, 0.6, '#ffffff'); } p.ink('#1c3444', (q) => { q.ball(x, y, k, k * 0.78, '#dce4e0', '#a4b0b4', '#6c7c8c'); if (moss) q.oval(x - k * 0.1, y - k * 0.14, k * 0.74, k * 0.5, (dx, dy) => (Math.hypot(dx, dy) > 0.8 + Math.sin(Math.atan2(dy, dx) * 7) * 0.16 ? null : dx + dy < -0.2 ? '#b4e06c' : '#74b454')); }); };
  stone(12, 74, 11); stone(38, 58, 9, false); stone(168, 66, 10); stone(192, 50, 9); stone(150, 100, 6, false); stone(54, 96, 6); stone(26, 34, 5, false); stone(160, 34, 6);
  // The largest stone, moss shawl, little steps.
  p.oval(103, 72, 58, 43, '#288490'); for (let i = 0; i < 240; i += 1) { const a = (i / 240) * TAU; if (Math.sin(a * 5) > -0.3) p.oval(101 + Math.cos(a) * 57, 69 + Math.sin(a) * 43, 1.3, 1, '#ffffff'); }
  p.ink('#1c3444', (q) => { q.oval(100, 68, 53, 42, '#6c7c8c'); q.oval(99, 64, 51, 39, (dx, dy) => { const n = Math.sin(dx * 9 + dy * 5) + Math.sin(dy * 11 - dx * 4); return dx + dy < -0.9 ? '#e4ece8' : n > 1.2 ? '#c4ccc8' : dx + dy > 0.9 ? '#8494a0' : '#a8b4b8'; }); });
  p.ink('#24543c', (q) => { for (const [i, [u, v]] of ring(99, 60, 38, 29, 20).entries()) { if (i > 3 && i < 7) continue; q.ball(u, v, 8 + (i % 3) * 1.6, 6.4 + (i % 2) * 1.4, '#d4f08c', '#8cc85c', '#5c9c50'); } });
  p.ink('#1c3444', (q) => q.oval(100, 62, 27, 21.4, '#dce8dc'));
  const rim = nook(p, ['#ffffff', '#b8c4c0', '#74848c'], '#101c28', '#1c3444', 4.2, true);
  const fern = (x: number, y: number, a: number): void => p.ink('#1c4c38', (q) => { for (const d of [-0.62, 0.62, 0]) { const c = Math.cos(a + d); const n = Math.sin(a + d); const l = d ? 19 : 25; for (let i = 3; i < l; i += 3.2) { const w = 6.4 * (1 - i / l) + 1; for (const e of [-1, 1]) q.poly([[x + c * i, y + n * i], [x + c * (i + w * 0.5) - n * e * w * 0.7, y + n * (i + w * 0.5) + c * e * w * 0.7], [x + c * (i + w * 0.9) - n * e * w * 0.9, y + n * (i + w * 0.9) + c * e * w * 0.9], [x + c * (i + 2.8), y + n * (i + 2.8)]], e > 0 ? '#74b454' : '#b4e47c'); } q.stroke([[x, y], [x + c * l, y + n * l]], 1, '#d4f49c', 0.6); } });
  for (const [x, y, a] of [[60, 2, 0.8], [130, 0, 1.9], [186, 4, 2.2], [6, 126, -0.7], [80, 128, -1], [170, 128, -2], [122, 128, -1.3], [4, 4, 0.5]] as const) fern(x, y, a);
  for (const [x, y, c, a] of [[72, 108, '#ffb43c', 0.4], [134, 26, '#ff7c4c', 2], [176, 88, '#ffd45c', 1], [22, 92, '#ff7c4c', -0.6]] as const) p.ink('#7c3424', (q) => { const u = Math.cos(a); const v = Math.sin(a); q.poly([[x - u * 5, y - v * 5], [x - v * 3, y + u * 3], [x + u * 5, y + v * 5], [x + v * 3, y - u * 3]], c); });
  for (const [x, y] of [[36, 78], [44, 82], [160, 82]] as Pt[]) { p.oval(x, y, 4, 1.4, '#2c7c8c'); p.poly([[x - 3, y], [x - 7, y - 1.6], [x - 7, y + 1.6]], '#2c7c8c'); }
  return { ground: p, rim };
}

/* 89. Behind the willow, where the light goes green and gold. */
export function willow(): World {
  const p = new Paint(); const r = rng('willow');
  p.bands(0, 88, ['#fff8c4', '#f0f4b4', '#d4eca4', '#b0dca0'], 1); p.oval(100, 26, 24, 24, '#fffde4');
  for (let i = 0; i < 16; i += 1) p.oval(i * 13.6, 72 + r() * 6, 11, 9 + r() * 8, '#b4d49c');
  p.bands(80, H, ['#a4dcb4', '#6cc0ac', '#44a0a0', '#348494', '#2c6c84'], 1); for (let i = 0; i < 40; i += 1) { const x = r() * W; const y = 86 + r() * 40; p.stroke([[x, y], [x + 8 + r() * 8, y]], 0.7, i % 2 ? '#f4fcc4' : '#2c7c8c'); }
  const strand = (x: number, l: number, o: number, t: readonly [string, string], lean = 0, ink?: string): void => { const pts: Pt[] = Array.from({ length: 19 }, (_, i): Pt => { const v = i / 18; return [x + lean * v * v + Math.sin(v * 5 + o) * 2.4 * v, -4 + (l + 4) * v]; }); const go = (q: Paint): void => { q.stroke(pts, 1, t[1], 0.5); pts.forEach(([u, v], i) => { if (i < 1) return; const s = i % 2 ? 1 : -1; q.poly([[u, v - 1], [u + s * 3.4, v + 2], [u + s * 3, v + 7], [u + s * 0.6, v + 3]], i % 3 ? t[0] : t[1]); }); }; if (ink) p.ink(ink, go); else go(p); };
  for (let i = 0; i < 36; i += 1) strand(i * 5.8 + r() * 3, 40 + r() * 34, i, ['#c4e08c', '#a4cc84']);
  // The bank: sandy, root-laced, a proper kingfisher door.
  p.ink('#34283c', (q) => q.poly([[30, 114], [38, 96], [44, 70], [50, 46], [62, 32], [82, 26], [118, 25], [138, 32], [150, 48], [156, 72], [162, 96], [172, 114], [130, 119], [70, 119]], (x, y) => { const v = Math.floor((y + Math.sin(x / 10) * 3) / 8); const c = ['#dcac74', '#c89464', '#e8c08c'][mod(v, 3)] as string; return x > 142 ? mix(c, '#7c4c5c', 0.4) : x < 56 ? mix(c, '#fff4cc', 0.35) : Math.sin(x * 1.7 + y * 2.3) > 0.94 ? '#a47454' : c; }));
  p.ink('#2c4c38', (q) => { for (let i = 0; i < 17; i += 1) { const x = 48 + i * 6.6; const y = 34 - Math.sin((i / 16) * Math.PI) * 9; q.ball(x, y, 7, 5.4, '#e4f49c', '#a4cc64', '#64a05c'); } });
  for (const [pts, w] of [[[[58, 34], [52, 56], [56, 80], [46, 100]], 3.6], [[[140, 34], [148, 58], [142, 84], [152, 104]], 3.6], [[[70, 32], [66, 48]], 2.4], [[[130, 32], [136, 46]], 2.4], [[[52, 60], [64, 88], [62, 108]], 2.4], [[[146, 62], [136, 90], [138, 110]], 2.4]] as const) p.ink('#34283c', (q) => { const m = pts.length === 2 ? [(pts[0][0] + pts[1][0]) / 2 + 3, (pts[0][1] + pts[1][1]) / 2] as Pt : pts[1] as Pt; q.stroke(curve(pts[0] as Pt, m, pts[pts.length - 1] as Pt), w, '#94704c', w * 0.4); });
  p.ink('#34283c', (q) => q.oval(100, 62, 27, 21.4, '#fce4b0'));
  const rim = nook(p, ['#fff4d0', '#dcac74', '#946454'], '#1c1428', '#34283c', 4.4, true);
  for (let x = 24; x < 178; x += 0.5) { const y = 115 + Math.sin(x / 5) * 1; p.rect(x, y, x + 0.5, y + 1.4, '#f4fcdc'); }
  // The curtain itself, parted by the breeze.
  for (const [x, l, lean] of [[4, 104, -4], [12, 116, -6], [20, 98, -8], [28, 86, -11], [37, 70, -12], [46, 50, -13], [58, 32, -10], [196, 106, 4], [188, 118, 6], [180, 96, 8], [172, 82, 11], [163, 68, 12], [154, 48, 13], [142, 30, 10], [74, 20, -5], [126, 20, 5], [90, 15, -2], [110, 14, 2]] as const) strand(x, l, x, ['#c8f070', '#74b850'], lean, '#24543c');
  p.ink('#1c3c5c', (q) => { q.oval(150, 123, 5, 2.4, '#ffb45c'); q.poly([[146, 123], [140, 120.4], [140, 125.6]], '#ffb45c'); }); for (const [x, y] of [[34, 120], [120, 124], [78, 122]] as Pt[]) { p.stroke([[x - 7, y], [x + 7, y]], 0.7, '#f4fcdc'); p.stroke([[x - 4, y + 2], [x + 4, y + 2]], 0.6, '#a4dcb4'); }
  return { ground: p, rim };
}

/* 90. The front of a glacier, blue all the way to the middle. */
export function glacier(): World {
  const p = new Paint(); const r = rng('glacier');
  p.bands(0, 40, ['#d4e4f4', '#e4ecf4', '#f4f0f0'], 0.3); p.poly([[-2, 28], [26, 10], [44, 20], [78, 2], [108, 16], [140, 4], [170, 18], [202, 8], [202, 40], [-2, 40]], (x, y) => (Math.sin(x / 5 + y / 3) > 0.3 ? '#b4c4dc' : '#c8d8ec'));
  // The wall: tall splinters, each a slightly different blue.
  const tones = ['#5cb8ec', '#84d0f4', '#3c98dc', '#a8e4fc', '#4ca8e4', '#2c80cc']; let x = -4; let i = 0; const cols: [number, number, number, string][] = []; while (x < 204) { const w = 7 + r() * 10; cols.push([x, w, 18 + r() * 14 + Math.abs(x - 100) * 0.08, tones[i % 6] as string]); x += w; i += 1; }
  for (const [u, w, t, c] of cols) p.ink('#14407c', (q) => { q.poly([[u, t + 4], [u + w * 0.4, t - 3], [u + w, t + 3], [u + w, 108], [u, 108]], (a, b) => (b < t + 5 ? '#ffffff' : a < u + w * 0.24 ? mix(c, '#ffffff', 0.5) : a > u + w * 0.76 ? mix(c, '#14407c', 0.35) : mod(b + a * 0.3, 17) < 0.9 ? mix(c, '#ffffff', 0.35) : mix(c, '#2468b8', Math.max(0, (b - 40) / 170)))); });
  // Deep crevasses.
  for (const pts of [[[42, 32], [38, 50], [46, 70], [40, 104]], [[160, 32], [166, 48], [158, 74], [164, 106]]] as readonly (readonly Pt[])[]) p.ink('#14407c', (q) => q.stroke(pts, 2, '#1c58a8', 6));
  // The nook: a bright old bubble of ice.
  p.ink('#14407c', (q) => { const n = 13; const o = ring(100, 63, 47, 42, n, 0.2).map(([a, b], k): Pt => [a + (k % 2 ? 3 : -2), b + (k % 3) * 1.6]); const m = ring(100, 62, 30, 24, n, 0.2); for (let k = 0; k < n; k += 1) { const a = (k / n) * TAU + 0.4; const lit = Math.cos(a + 2.3); const c = lit > 0.5 ? '#ffffff' : lit > 0 ? '#c4f0ff' : lit > -0.6 ? '#7cc8f0' : '#4c9ce0'; q.poly([m[k] as Pt, o[k] as Pt, o[(k + 1) % n] as Pt, m[(k + 1) % n] as Pt], c); q.stroke([m[k] as Pt, o[k] as Pt], 0.7, '#e4faff'); } });
  p.ink('#14407c', (q) => q.oval(100, 62, 28, 22, '#e4fcff'));
  const rim = nook(p, ['#ffffff', '#a8e0f8', '#4c98d8'], '#081c48', '#14407c', 4.4, true);
  // Milky sea, floes, a seal looking up.
  p.bands(102, H, ['#7cd8d8', '#54bccc', '#3c9cbc', '#2c80a8'], 1); for (let k = 0; k < 30; k += 1) { const u = r() * W; const v = 106 + r() * 20; p.stroke([[u, v], [u + 9, v]], 0.7, k % 2 ? '#d4fcf4' : '#2c80a8'); }
  const floe = (u: number, v: number, w: number, h: number): void => p.ink('#14407c', (q) => { q.poly([[u - w, v], [u - w * 0.7, v - h], [u + w * 0.2, v - h * 1.3], [u + w * 0.9, v - h * 0.7], [u + w, v], [u + w * 0.7, v + 4], [u - w * 0.7, v + 4]], (_, b) => (b > v ? '#5cb8e4' : b > v - h * 0.4 ? '#c4ecfc' : '#ffffff')); });
  floe(24, 112, 17, 5); floe(176, 114, 19, 6); floe(62, 121, 9, 3); floe(138, 122, 11, 3); floe(102, 113, 10, 2.4);
  p.ink('#24304c', (q) => { q.ball(84, 121, 6, 5, '#b4bccc', '#7c88a0', '#54607c'); q.oval(82.4, 120, 0.9, 1, '#1d1a24'); q.oval(86.4, 120, 0.9, 1, '#1d1a24'); q.oval(84.4, 122.4, 1.6, 1, '#d4dce4'); }); p.stroke([[75, 124.6], [94, 124.6]], 0.8, '#d4fcf4');
  p.ink('#24304c', (q) => { for (const [u, k] of [[171, 1], [179, 0.8]] as const) { q.oval(u, 104 - 3 * k, 2.6 * k, 4.6 * k, '#38405c'); q.oval(u + 0.6, 104 - 2.4 * k, 1.7 * k, 3.6 * k, '#ffffff'); q.oval(u, 104 - 8 * k, 2 * k, 2 * k, '#38405c'); q.oval(u + 0.5, 104 - 8 * k, 1.4 * k, 1.4 * k, '#ffffff'); q.poly([[u + 1.4, 104 - 9.4 * k], [u + 5, 104 - 7.4 * k], [u + 1.4, 104 - 6.4 * k]], '#ff8c3c'); q.rect(u - 1.6, 104, u + 1.6, 105, '#ff8c3c'); } });
  return { ground: p, rim };
}

/* 91. From the air: a hot spring wearing every color it knows. */
export function rainbowSpring(): World {
  const p = new Paint(); const r = rng('rainbowspring');
  const cs = ['#2454b4', '#2c84dc', '#34b4dc', '#5cd4bc', '#a4dc74', '#f4dc4c', '#f4a83c', '#e0703c', '#b84c40']; const lim = [0.32, 0.44, 0.55, 0.64, 0.72, 0.81, 0.9, 1, 1.09];
  for (let y = 0; y < H; y += 0.5) for (let x = 0; x < W; x += 0.5) { const a = Math.atan2(y - 62, x - 100); const d0 = Math.hypot((x - 100) / 86, (y - 62) / 56); const w = 1 + Math.sin(a * 5 + 0.7) * 0.035 + Math.sin(a * 11) * 0.02; const fing = d0 > 0.86 ? Math.max(0, Math.sin(a * 23 + Math.sin(a * 7) * 3)) * 0.22 * Math.min(1, (d0 - 0.86) * 3) : 0; const d = d0 / w - fing; let c = ''; for (let i = 0; i < 9; i += 1) if (d < (lim[i] as number)) { const near = (lim[i] as number) - d < 0.02 && (Math.round(x * 2) + Math.round(y * 2)) % 2 === 0; c = cs[Math.min(8, i + (near ? 1 : 0))] as string; break; } if (!c) { const n = Math.sin(x / 11 + y / 9) + Math.sin(y / 6 - x / 17); c = d < 1.24 ? '#d49c74' : n > 1 ? '#f4e4cc' : n < -1.1 ? '#d8c0a8' : '#e8d4bc'; } p.dot(x, y, c); }
  for (let i = 0; i < 34; i += 1) { const a = r() * TAU; const k = 0.42 + r() * 0.3; const x = 100 + Math.cos(a) * 86 * k; const y = 62 + Math.sin(a) * 56 * k; p.stroke([[x, y], [x + 5, y - 0.6], [x + 9, y]], 0.6, '#e4fcf4'); }
  // Boardwalk with visitors the size of crumbs; a few firs from above.
  p.ink('#4c2c34', (q) => q.stroke([[-4, 118], [30, 121], [70, 125], [120, 124], [168, 119], [206, 108]], 6, '#d8a878')); for (let x = 0; x < W; x += 3) { const y = x < 70 ? 118.6 + x * 0.09 : x < 120 ? 125 - (x - 70) * 0.02 : x < 168 ? 124 - (x - 120) * 0.104 : 119 - (x - 168) * 0.29; p.stroke([[x, y - 2.6], [x, y + 2.6]], 0.5, '#94644c'); }
  for (const [x, y, c] of [[40, 121, '#ff6c74'], [46, 122, '#5c84e4'], [92, 124, '#ffd84c'], [150, 120, '#54bc84']] as const) { p.oval(x + 1.6, y + 1, 2.4, 1.4, '#a87c5c'); p.ink('#38203c', (q) => { q.oval(x, y, 2, 1.7, c); q.oval(x, y, 1, 0.9, '#5c3c34'); }); }
  const fir = (x: number, y: number, k: number): void => { p.oval(x + 2, y + 3, 8 * k, 7 * k, '#bca48c'); p.ink('#143c3c', (q) => { for (const [s, c] of [[9, '#2c6c5c'], [6.4, '#44907c'], [3.6, '#74bc94']] as const) q.poly(Array.from({ length: 16 }, (_, i): Pt => { const a = (i / 16) * TAU; const w = i % 2 ? 0.7 : 1; return [x + Math.cos(a) * s * k * w, y + Math.sin(a) * s * k * w]; }), c); }); };
  for (const [x, y, k] of [[8, 10, 1.1], [22, 6, 0.8], [6, 26, 0.8], [190, 8, 1.2], [176, 4, 0.8], [196, 26, 0.8], [6, 98, 0.8], [194, 92, 0.9]] as const) fir(x, y, k);
  // Terraced lip round the vent.
  p.ink('#1c2c5c', (q) => { for (const [i, [u, v]] of ring(100, 63, 31, 25, 19).entries()) q.ball(u, v, 7, 6, '#ffffff', i % 2 ? '#fcecd4' : '#f4dcc4', '#d0a48c'); q.oval(100, 63, 30, 24, '#fcecd4'); });
  p.ink('#1c2c5c', (q) => q.oval(100, 62, 26.4, 20.8, '#c4f4ec'));
  const rim = nook(p, ['#ffffff', '#fce4c4', '#d49c7c'], '#0c1838', '#1c2c5c', 4.4);
  for (const [x, y, k] of [[74, 32, 6], [82, 24, 8], [94, 17, 9], [108, 10, 11], [124, 4, 12], [60, 40, 4]] as const) p.glow((u, v) => (Math.hypot(u - x, (v - y) * 1.2) < k ? 0.5 : 0), '#ffffff');
  return { ground: p, rim };
}

/* 92. Out of the rain, looking up at the ceiling of a toadstool. */
export function toadstool(): World {
  const p = new Paint(); const r = rng('toadstool');
  p.bands(0, H, ['#8cb4bc', '#7ca8a8', '#6c9c8c', '#548470', '#3c6c5c'], 1);
  for (let i = 0; i < 16; i += 1) { const x = r() * W; p.oval(x, 104 + r() * 8, 12, 14 + r() * 16, '#5c8c7c'); }
  for (let i = 0; i < 90; i += 1) { const x = r() * W; const y = 30 + r() * 90; p.stroke([[x, y], [x - 1, y + 7]], 0.6, '#c4e4ec'); }
  p.poly([[-2, 112], [60, 106], [140, 106], [202, 112], [202, 130], [-2, 130]], (x, y) => (Math.sin(x / 5 + y) > 0.6 ? '#5c8c4c' : '#44704c')); p.oval(100, 112, 66, 9, '#84a864');
  // Gills: a great wheel seen from below, cap lip curling over the top.
  p.ink('#3c1430', (q) => { q.oval(100, 30, 112, 50, (dx, dy) => (dy > 0.96 ? '#b82c4c' : dx + dy < -0.6 ? '#ff7c74' : '#e0445c')); });
  p.ink('#3c1430', (q) => q.oval(100, 33, 104, 43, (dx, dy) => { const x = dx * 104; const y = dy * 43 + 5; const a = Math.atan2(y * 2.3, x); const d = Math.hypot(x / 104, y / 43); const f = mod(a * 14, 1); const short = mod(Math.floor(a * 14), 2) === 0 && d < 0.62; return f < 0.2 && !short ? '#c49c94' : f < 0.55 ? '#fff4e0' : f < 0.8 ? '#f0d8c4' : '#dcbcac'; }));
  for (let i = 0; i < 26; i += 1) { const a = 0.14 + (i / 25) * (Math.PI - 0.28); const x = 100 + Math.cos(a) * 109; const y = 32 + Math.sin(a) * 47; if (x < 0 || x > 200) continue; p.ink('#3c1430', (q) => q.oval(x, y, 2.4, 1.9, '#ffffff')); if (i % 3 === 0) p.ink('#2c5c7c', (q) => { q.poly([[x - 1.8, y + 6], [x, y + 2], [x + 1.8, y + 6]], '#b4e8fc'); q.oval(x, y + 6.6, 2, 2, '#b4e8fc'); }); }
  // Stem, wide as a cottage, and its frilled skirt.
  p.ink('#3c1430', (q) => { q.oval(100, 21, 34, 9, '#e4c8b8'); q.oval(100, 21, 30, 7, '#fcf0e0'); });
  p.ink('#3c1430', (q) => q.poly([[70, 21], [76, 17], [88, 14.4], [100, 14], [112, 14.4], [124, 17], [130, 21], [133, 60], [136, 90], [146, 112], [130, 118], [70, 118], [54, 112], [64, 90], [67, 60]], (x, y) => { const n = Math.sin(x * 0.7 + Math.sin(y / 11) * 1.4); return x < 78 ? '#ffffff' : x > 126 ? '#c8a8a4' : n > 0.85 ? '#dcc4b8' : '#fcf0e0'; }));
  p.ink('#3c1430', (q) => { const pts: Pt[] = []; for (let i = 0; i <= 24; i += 1) { const v = i / 24; pts.push([58 + v * 84, 92 + Math.sin(v * Math.PI) * 6 + (i % 2 ? 3.4 : 0)]); } q.poly([[70, 80], [130, 80], ...[...pts].reverse()], (x, y) => (Math.sin((x - 100) * (1.4 - (y - 80) * 0.03)) > 0.4 ? '#f0d8c8' : '#fffaf0')); });
  p.ink('#3c1430', (q) => q.oval(100, 60, 29, 23.6, '#fcd8b4')); p.ink('#3c1430', (q) => q.oval(100, 62, 26.4, 20.8, '#fff0d4'));
  const rim = nook(p, ['#fffaf0', '#f0c8a4', '#ac7470'], '#1c0c20', '#3c1430', 4.2, true);
  p.glow((x, y) => Math.max(0, 0.34 - Math.hypot((x - 100) / 60, (y - 76) / 44) * 0.34), '#ffdc94');
  for (const [x, y, k] of [[24, 114, 1], [36, 120, 0.7], [172, 116, 1.1], [184, 122, 0.8]] as const) p.ink('#3c1430', (q) => { q.rect(x - 1.8 * k, y - 8 * k, x + 1.8 * k, y, '#fff4e0'); q.oval(x, y - 8 * k, 7 * k, 6 * k, (dx, dy) => (dy > 0.1 ? null : dx + dy < -0.8 ? '#ffc4a4' : '#f08c5c')); });
  for (let i = 0; i < 12; i += 1) { const x = (i < 6 ? 2 : 146) + r() * 52; const y = 122 + r() * 5; p.stroke([[x - 4, y], [x + 4, y]], 0.6, '#d4f0f4'); p.stroke([[x, y - 1], [x - 1, y - 4]], 0.6, '#d4f0f4'); p.stroke([[x, y - 1], [x + 1.6, y - 3]], 0.6, '#d4f0f4'); }
  p.ink('#24543c', (q) => { for (let i = 0; i < 26; i += 1) { const x = 58 + i * 3.4; q.stroke([[x, 124], [x + (r() - 0.5) * 6, 115 + r() * 5]], 1.5, i % 2 ? '#b4d86c' : '#74ac54', 0.7); } });
  return { ground: p, rim };
}

/* 93. The oldest picture book there is, read by torchlight. */
export function paintedCave(): World {
  const p = new Paint(); const r = rng('paintedcave');
  for (let y = 0; y < H; y += 0.5) for (let x = 0; x < W; x += 0.5) { const n = Math.sin(x / 23 + Math.sin(y / 17) * 1.4) + Math.sin(y / 15 + x / 41); const d = Math.hypot((x - 100) / 118, (y - 62) / 84); const c = n > 0.9 ? '#f4cc94' : n > -0.2 ? '#e8b87c' : n > -1.1 ? '#d8a46c' : '#c48c60'; p.dot(x, y, d > 0.72 ? mix(c, '#4c2438', Math.min(0.72, (d - 0.72) * 1.9)) : c); }
  p.fleck(['#f4cc94', '#e8b87c', '#d8a46c'], '#b47c54', 260, r, [[0, 0], [1, 0]]); p.fleck(['#f4cc94', '#e8b87c'], '#fce4b4', 200, r, [[0, 0], [1, 0]]);
  for (const pts of [[[0, 40], [22, 44], [34, 36]], [[170, 100], [184, 92], [200, 96]], [[60, 0], [64, 9], [74, 12]], [[140, 128], [146, 118], [158, 116]]] as readonly (readonly Pt[])[]) p.stroke(pts, 1, '#8c5444', 0.5);
  const red = '#a43c30'; const black = '#44242c'; const ochre = '#dc8430';
  // Aurochs: a swell of back, small legs, horns like brackets.
  const cow = (x: number, y: number, k: number, s: number, c: string): void => { const q = p; const X = (d: number): number => x + s * d * k; q.poly([[X(-16), y - 4 * k], [X(-10), y - 9 * k], [X(2), y - 9 * k], [X(8), y - 13 * k], [X(14), y - 11 * k], [X(20), y - 6 * k], [X(19), y - 2 * k], [X(12), y - 1 * k], [X(8), y + 4 * k], [X(-4), y + 5 * k], [X(-13), y + 3 * k]], c); for (const [d, e] of [[-13, -15], [-9, -8], [5, 3], [9, 12]] as Pt[]) q.stroke([[X(d), y], [X(e), y + 12 * k]], 2 * k, c, 1 * k); q.stroke([[X(15), y - 11 * k], [X(17), y - 17 * k], [X(22), y - 18 * k]], 1.5 * k, black, 0.7); q.stroke([[X(13), y - 12 * k], [X(12), y - 18 * k], [X(16), y - 21 * k]], 1.5 * k, black, 0.7); q.stroke([[X(-16), y - 4 * k], [X(-20), y + 5 * k]], 1.1 * k, c); q.stroke([[X(-14), y - 7 * k], [X(-9), y - 9.6 * k], [X(3), y - 9.6 * k], [X(8), y - 13.6 * k]], 1, black); q.oval(X(16), y - 7 * k, 0.8 * k, 0.8 * k, '#fce4b4'); };
  cow(34, 26, 1, 1, red); cow(166, 28, 1, -1, ochre); cow(34, 104, 0.9, 1, ochre); cow(164, 106, 0.9, -1, red); cow(104, 13, 0.5, 1, black);
  const deer = (x: number, y: number, s: number): void => { p.oval(x, y, 6, 2.8, black); for (const d of [-4, -2, 3, 5]) p.stroke([[x + d, y + 1], [x + d + s * 1.4, y + 8]], 0.9, black); p.stroke([[x + s * 5, y - 1], [x + s * 9, y - 6]], 1.8, black); for (const d of [0, 2]) p.stroke([[x + s * 9, y - 6], [x + s * (8 + d * 2), y - 12], [x + s * (11 + d * 2), y - 13]], 0.7, black); }; deer(22, 66, 1); deer(178, 68, -1); deer(74, 114, 1); deer(128, 116, 1);
  // Hands: blown pigment with a bare hand left behind.
  const hand = (x: number, y: number, s: number, c: string): void => { for (let i = 0; i < 130; i += 1) { const a = r() * TAU; const d = r() * 9; p.oval(x + Math.cos(a) * d, y + Math.sin(a) * d, 0.9, 0.9, c); } p.oval(x, y + 2, 3.2, 3.2, '#f4cc94'); for (let i = 0; i < 4; i += 1) p.stroke([[x + (i - 1.5) * 1.8, y + 1], [x + (i - 1.5) * 2.4, y - 5 - (i === 1 || i === 2 ? 1.4 : 0)]], 1.5, '#f4cc94'); p.stroke([[x + s * 2, y + 3], [x + s * 6, y]], 1.6, '#f4cc94'); }; hand(12, 88, 1, red); hand(188, 86, -1, red); hand(62, 14, 1, ochre); hand(138, 12, -1, red);
  // The nook as the painted sun.
  for (let i = 0; i < 20; i += 1) { const a = (i / 20) * TAU; const l = i % 2 ? 48 : 43; p.stroke([[100 + Math.cos(a) * 35, 62 + Math.sin(a) * 29], [100 + Math.cos(a) * l, 62 + Math.sin(a) * l * 0.84]], 3.2, i % 2 ? red : ochre, 1.4); }
  for (const [u, v] of ring(100, 62, 53, 44.6, 34)) p.oval(u, v, 1.3, 1.3, black);
  p.ink('#38182c', (q) => { q.oval(100, 62, 33, 27, '#c48c60'); q.oval(100, 62, 30.4, 24.6, (dx, dy) => (dx + dy < -0.4 ? '#fce4b4' : dx + dy > 0.7 ? '#b47c54' : '#ecbc80')); });
  const rim = nook(p, ['#fff0cc', '#e0a870', '#8c5448'], '#180c18', '#38182c', 4.4, true);
  for (const x of [54, 146]) { p.ink('#38182c', (q) => { q.poly([[x - 3, 124], [x + 3, 124], [x + 1.4, 108], [x - 1.4, 108]], '#8c5444'); q.poly([[x - 4, 108], [x - 3, 100], [x, 92], [x + 3, 100], [x + 4, 108], [x, 110]], '#ff9c3c'); q.poly([[x - 2, 108], [x, 98], [x + 2, 108]], '#fff4a4'); }); p.glow((u, v) => Math.max(0, 0.5 - Math.hypot(u - x, v - 102) / 38), '#ffc864'); }
  return { ground: p, rim };
}

/* 94. The one patch of shade for miles, and a queue of legs to share it. */
export function acacia(): World {
  const p = new Paint(); const r = rng('acacia');
  p.bands(0, 90, ['#4cb4d4', '#7cccdc', '#b4e0d4', '#ecf0c4', '#fce8a4'], 0.5); p.poly([[60, 88], [84, 58], [94, 54], [110, 54], [120, 58], [146, 88]], '#b4ccd0'); p.poly([[84, 58], [94, 54], [110, 54], [120, 58], [112, 60], [104, 57], [96, 61]], '#ffffff');
  p.bands(84, H, ['#f4d478', '#ecc060', '#dca850', '#c49048'], 1.4); for (let i = 0; i < 260; i += 1) { const x = r() * W; const y = 86 + r() * 42; p.stroke([[x, y], [x + (r() - 0.5) * 2, y - 2 - (y - 80) / 12]], 0.7, i % 3 ? '#fff0a0' : '#b88444'); }
  for (const [x, k] of [[30, 0.5], [172, 0.4]] as const) { p.stroke([[x, 88], [x + 1, 88 - 20 * k]], 2, '#a49474'); p.oval(x, 88 - 24 * k, 22 * k, 5 * k, '#94b474'); }
  p.oval(100, 117, 96, 9, '#ac7c48');
  // Giraffes either side, too tall to fit.
  const hide = (x: number, y: number): string => { const row = Math.floor(y / 8); const u = mod(x + (row % 2) * 4 + Math.sin(y / 5) * 1.2, 8.4); const v = mod(y, 8); return u < 1.3 || v < 1.3 ? '#fff0c4' : (row + Math.floor(x / 8.4)) % 3 ? '#d08c48' : '#b8743c'; };
  for (const s of [-1, 1]) { const X = (d: number): number => 100 + s * d; p.ink('#4c2430', (q) => { for (const [d, f] of [[86, 114], [99, 118]] as Pt[]) { q.poly([[X(d - 4), 60], [X(d + 4), 60], [X(d + 2), f - 3], [X(d - 2), f - 3]], (x, y) => (y > 90 ? '#fce4b4' : hide(x, y))); q.rect(Math.min(X(d - 2.6), X(d + 2.6)), f - 4, Math.max(X(d - 2.6), X(d + 2.6)), f, '#6c4444'); } q.poly([[X(78), 50], [X(106), 38], [X(106), 74], [X(90), 72], [X(79), 66]], hide); }); p.ink('#4c2430', (q) => { q.poly([[X(80), 58], [X(66), 22], [X(72), 18], [X(92), 48]], hide); q.poly([[X(74), 14], [X(64), 14], [X(52), 22], [X(53), 27], [X(66), 26], [X(74), 22]], (x) => (Math.abs(x - 100) < 58 ? '#fce4b4' : '#e4a45c')); for (const d of [66, 70]) { q.stroke([[X(d), 15], [X(d + 1), 9]], 1.3, '#e4a45c'); q.oval(X(d + 1), 8.6, 1.3, 1.2, '#5c3434'); } q.poly([[X(74), 16], [X(81), 13], [X(76), 20]], '#e4a45c'); q.oval(X(64), 18, 1.1, 1.2, '#1d1a24'); }); }
  // Trunk, fork, and the canopy like a tabletop.
  p.ink('#3c2030', (q) => { q.poly([[62, 118], [70, 96], [70, 60], [62, 36], [48, 14], [58, 12], [80, 32], [92, 30], [94, 8], [106, 8], [108, 30], [120, 32], [142, 12], [152, 14], [138, 36], [130, 60], [130, 96], [138, 118]], (x, y) => { const n = Math.sin(x * 0.7 + Math.sin(y / 8) * 1.7); return n > 0.76 ? '#7c5048' : x < 80 ? '#ecc090' : x > 122 ? '#94644c' : '#c08c64'; }); });
  p.ink('#1c4c38', (q) => { for (let i = 0; i < 19; i += 1) { const x = 10 + i * 10; q.oval(x, 8 + Math.sin(i * 1.9) * 2, 13, 6.4, '#4c9450'); } for (let i = 0; i < 18; i += 1) { const x = 14 + i * 10; q.oval(x, 3 + Math.sin(i * 2.3) * 1.4, 10, 4, i % 2 ? '#a4d45c' : '#7cbc54'); } });
  p.ink('#3c2030', (q) => q.oval(100, 62, 28, 22, '#fcdcac'));
  const rim = nook(p, ['#fff0cc', '#dca470', '#8c5848'], '#1c101c', '#3c2030', 4.4, true);
  p.ink('#3c2030', (q) => { for (const [x, l] of [[77, 5], [122, 4]] as Pt[]) { q.stroke([[x, 11], [x, 11 + l]], 0.8, '#a47c4c'); q.ball(x, 15 + l, 4.6, 5, '#fce8a4', '#dcb45c', '#a4783c'); q.oval(x, 17.4 + l, 1.7, 1.8, '#3c2030'); } });
  return { ground: p, rim };
}

/* 95. Supper, before it is supper: above the soil and below it. */
export function vegetables(): World {
  const p = new Paint(); const r = rng('vegetables');
  p.bands(0, 84, ['#94d8f0', '#b8e8f0', '#dcf4e4', '#fcf8d0'], 0.5); p.ink('#8c6454', (q) => { for (let i = 0; i < 17; i += 1) q.poly([[i * 12.4, 78], [i * 12.4, 40], [i * 12.4 + 4.6, 34], [i * 12.4 + 9.2, 40], [i * 12.4 + 9.2, 78]], (x) => (mod(x, 12.4) < 2 ? '#ffffff' : '#fcf0e0')); q.rect(0, 46, W, 50, '#f0dccc'); });
  for (let i = 0; i < 14; i += 1) p.oval(i * 15, 76, 11, 8, i % 2 ? '#a4d874' : '#84c46c');
  p.bands(80, H, ['#a86c50', '#945848', '#7c4840', '#643838'], 1.6); p.fleck(['#a86c50', '#945848', '#7c4840'], '#c89068', 150, r, [[0, 0], [1, 0]]); p.fleck(['#945848', '#7c4840', '#643838'], '#4c2830', 150, r, [[0, 0], [1, 0], [0, 1]]);
  const tops = (x: number, y: number, h: number, c: string, d: string, broad = false): void => p.ink('#1c4c34', (q) => { for (let i = 0; i < 5; i += 1) { const a = -Math.PI / 2 + (i - 2) * 0.32; const u = x + Math.cos(a) * h; const v = y + Math.sin(a) * h; if (broad) { q.oval((x + u) / 2 + (u - x) * 0.2, (y + v) / 2 + (v - y) * 0.2, 4, h * 0.34, i % 2 ? c : d); q.stroke([[x, y], [u, v]], 1, '#f48cac'); } else { q.stroke([[x, y], [u, v]], 1.2, c); for (let k = 3; k < h; k += 3) { const e = x + Math.cos(a) * k; const f = y + Math.sin(a) * k; q.stroke([[e - 3, f - 2], [e, f], [e + 3, f - 2]], 1.5, i % 2 ? c : d); } } } });
  const root = (x: number, k: number, kind: number): void => { if (kind === 0) { p.ink('#7c2c1c', (q) => { q.poly([[x - 6 * k, 85], [x - 4 * k, 81], [x + 4 * k, 81], [x + 6 * k, 85], [x + 3 * k, 103], [x, 81 + 38 * k]], (u) => (u < x - 1.6 * k ? '#ffc474' : u > x + 2.4 * k ? '#d46424' : '#ff9434')); for (const [d, y] of [[-3, 90], [1, 96], [-1, 103]] as Pt[]) q.stroke([[x + d * k, y], [x + (d + 3) * k, y + 0.6]], 0.6, '#c45c24'); }); tops(x, 81, 24, '#74bc4c', '#a4dc64'); } else { const t = kind === 1 ? ['#ffb4c4', '#f0507c', '#ac2c60'] as const : ['#d48cb4', '#94345c', '#5c1c44'] as const; p.ink('#4c142c', (q) => { q.poly([[x - 2.4, 96], [x + 2.4, 96], [x + 1, 116]], kind === 1 ? '#ffffff' : t[1]); q.ball(x, 91, 9 * k, 9 * k, t[0], t[1], t[2]); if (kind === 1) q.oval(x, 97, 6 * k, 3 * k, '#fff0f4'); }); tops(x, 83, 20, kind === 1 ? '#8ccc5c' : '#4c9450', kind === 1 ? '#b4e474' : '#74b85c', true); } };
  root(14, 0.9, 0); root(32, 0.9, 1); root(48, 0.8, 0); root(154, 0.8, 0); root(169, 0.9, 2); root(187, 0.95, 0);
  for (let x = 0; x < W; x += 5) p.ink('#643838', (q) => q.ball(x, 83 + r() * 1.6, 4, 2.2, '#d49c70', '#a86c50', '#7c4840'));
  // The cabbage: leaf behind leaf behind leaf.
  const leaf = (a: number, l: number, w: number, c: string, d: string, e: string): void => p.ink('#144434', (q) => { const cs = Math.cos(a); const sn = Math.sin(a); const cx = 100 + cs * l * 0.5; const cy = 68 + sn * l * 0.42; q.poly(Array.from({ length: 30 }, (_, i): Pt => { const t = (i / 30) * TAU; const k = 1 + Math.sin(t * 9 + a * 5) * 0.05; const u = Math.cos(t) * l * 0.52 * k; const v = Math.sin(t) * w * k; return [cx + u * cs - v * sn, cy + (u * sn + v * cs) * 0.9]; }), (x, y) => { const u = (x - 100) * cs + (y - 68) * sn; const v = -(x - 100) * sn + (y - 68) * cs; return Math.abs(v) < 1 ? e : Math.abs(mod(u - Math.abs(v) * 0.8, 9) - 1) < 0.6 ? e : v < 0 ? c : d; }); });
  for (const a of [0.3, 2.84, -0.36, 3.5, 1.1, 2.04, -1.1, 4.24, -1.57]) leaf(a, 64, 23, '#6cb870', '#4c9c64', '#c4ecac');
  for (const a of [0.7, 2.44, -0.05, 3.2, -0.8, 3.94, 1.57]) leaf(a, 50, 21, '#a4dc84', '#7cc470', '#ecfcc4');
  p.ink('#144434', (q) => q.oval(100, 63, 35, 30, (dx, dy) => (Math.sin(Math.atan2(dy + 0.5, dx) * 13) > 0.8 ? '#ffffff' : dx + dy < -0.4 ? '#f0fccc' : '#d0f0a4')));
  p.ink('#144434', (q) => q.oval(100, 62, 26.6, 21, '#fbffe4'));
  const rim = nook(p, ['#fbffdc', '#c4ec94', '#7cb868'], '#141c28', '#144434', 4.4);
  p.ink('#5c1c34', (q) => { q.stroke(Array.from({ length: 12 }, (_, i): Pt => [84 + i * 2, 121 + Math.sin(i * 0.9) * 1.8]), 2.6, '#ffa4a4'); }); for (const [x, y] of [[62, 24], [140, 18]] as Pt[]) p.ink('#38284c', (q) => { q.poly([[x, y], [x - 6, y - 5], [x - 7, y + 1]], '#ffffff'); q.poly([[x, y], [x + 6, y - 5], [x + 7, y + 1]], '#fff0a4'); q.stroke([[x, y - 2], [x, y + 3]], 1, '#38284c'); });
  return { ground: p, rim };
}

/* 96. A cup of rain held by leaves, eighty feet off the ground. */
export function bromeliad(): World {
  const p = new Paint(); const r = rng('bromeliad');
  p.bands(0, H, ['#1c5c5c', '#1c5058', '#1c4454', '#1c3448'], 2);
  for (let i = 0; i < 40; i += 1) { const x = r() * W; const y = r() * H; const k = 4 + r() * 9; p.glow((u, v) => (Math.hypot(u - x, v - y) < k ? 0.12 : 0), '#74e4b4'); }
  p.ink('#141c2c', (q) => q.stroke([[-6, 104], [60, 92], [140, 100], [206, 84]], 24, '#7c5c54')); for (let i = 0; i < 150; i += 1) { const x = r() * W; const y = 84 + r() * 26 - Math.sin(x / 40) * 3; p.oval(x, y, 1.6, 1, i % 3 ? '#5c9454' : '#a4c46c'); }
  // Strap leaves, outer to inner: green, then blushing, then hot pink.
  const strap = (a: number, l: number, w: number, t: readonly [string, string, string], bar: string): void => p.ink('#2c1034', (q) => { const c = Math.cos(a); const s = Math.sin(a) * 0.84; const at = (d: number, o: number): Pt => [100 + c * d * 1.18 - Math.sin(a) * o, 63 + s * d + Math.cos(a) * o * 0.84]; const up: Pt[] = []; const dn: Pt[] = []; for (let i = 0; i <= 12; i += 1) { const v = i / 12; const k = w * (v < 0.7 ? 1 - v * 0.16 : 0.888 * Math.sqrt(Math.max(0, 1 - ((v - 0.7) / 0.3) ** 2))); up.push(at(14 + (l - 14) * v, k)); dn.unshift(at(14 + (l - 14) * v, -k)); } q.poly([...up, ...dn], (x, y) => { const X = (x - 100) / 1.18; const Y = (y - 63) / 0.84; const d = X * c + Y * Math.sin(a); const o = -X * Math.sin(a) + Y * c; const b = o < -w * 0.24 ? t[0] : o > w * 0.42 ? t[2] : t[1]; return Math.abs(o) < 0.6 ? mix(t[0], '#ffffff', 0.4) : mod(d + Math.abs(o) * 0.3, 11) < 2.6 ? mix(b, bar, 0.45) : b; }); });
  const n1 = 13; for (let i = 0; i < n1; i += 1) strap((i / n1) * TAU + 0.1, 92, 10, ['#a4e474', '#5cb864', '#348c64'], '#1c5c5c'); for (let i = 0; i < 11; i += 1) strap((i / 11) * TAU + 0.34, 70, 9.4, ['#f4e484', '#e8a85c', '#b86c5c'], '#8c3c5c'); for (let i = 0; i < 10; i += 1) strap((i / 10) * TAU, 52, 9, ['#ffb4c4', '#fc6494', '#b83478'], '#7c1c64');
  // The tank: clear water, a leaf boat, tadpoles.
  p.ink('#2c1034', (q) => { q.oval(100, 63, 36, 29, '#ffc4d4'); q.oval(100, 63, 33.4, 26.6, (dx, dy) => (Math.sin(Math.hypot(dx, dy) * 21) > 0.8 ? '#d4fcfc' : dx + dy < -0.6 ? '#8cecf4' : '#54c4e0')); });
  for (const [a, s] of [[0.5, 1], [2.3, -1], [3.7, 1], [5.4, -1]] as const) { const x = 100 + Math.cos(a) * 30; const y = 63 + Math.sin(a) * 24; p.oval(x, y, 1.7, 1.4, '#1c3464'); p.stroke([[x, y], [x + Math.sin(a) * 5 * s, y - Math.cos(a) * 4 * s]], 0.7, '#1c3464'); }
  p.ink('#2c1034', (q) => q.oval(100, 62, 25, 19.8, '#ffd4dc'));
  const rim = nook(p, ['#ffe4ec', '#fc84a4', '#b43c74'], '#180c28', '#2c1034', 4.4);
  for (const [x, y, k] of [[42, 44, 3], [150, 34, 3.4], [160, 86, 3], [52, 92, 3.4], [122, 112, 2.6], [84, 14, 2.6], [24, 70, 2.4]] as const) { p.ink('#1c5c6c', (q) => q.oval(x, y, k, k, (dx, dy) => (dx + dy < -0.7 ? '#ffffff' : dy > 0.4 ? '#e4fff4' : '#a4ecec'))); }
  for (const [x, y] of [[90, 38], [112, 40], [101, 34]] as Pt[]) p.ink('#3c1c6c', (q) => { for (const [u, v] of ring(x, y, 2.4, 2.2, 3, -1.57)) q.oval(u, v, 2.1, 2, '#8c74f4'); q.oval(x, y, 1.2, 1.1, '#fff08c'); });
  for (let i = 0; i < 16; i += 1) { const x = r() * W; const y = r() * H; if (clearOf(x, y, 40)) star(p, x, y, '#d4ffe4', true); }
  return { ground: p, rim };
}
