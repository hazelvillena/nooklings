/** Batch seven: the seventh place from each of the twelve kinds of world. */
import { nook, star, type Pt, type World } from './scenes';
import { H, mix, Paint, rng, W, wavy } from './paint';

const TAU = Math.PI * 2;
const ring = (cx: number, cy: number, rx: number, ry: number, n: number, off = 0): Pt[] => Array.from({ length: n }, (_, i): Pt => { const a = (i / n) * TAU + off; return [cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]; });
const mod = (a: number, b: number): number => ((a % b) + b) % b;
const clearOf = (x: number, y: number, k = 30): boolean => Math.hypot(x - 100, y - 62) > k;

/* 73. A galleon that sank politely and kept its best porthole. */
export function sunkenShip(): World {
  const p = new Paint(); const r = rng('sunkenship');
  p.bands(0, H, ['#7ce0d4', '#4cc4c8', '#30a0b8', '#247ca0', '#1c5c84', '#184468'], 2);
  p.glow((x, y) => { const k = mod(x + y * 0.6, 58); return k < 13 ? 0.36 * (1 - y / 118) : 0; }, '#f4ffe0');
  for (let i = 0; i < 26; i += 1) { const x = 128 + r() * 66; const y = 14 + r() * 24; p.stroke([[x, y], [x + 4, y]], 1.6, '#2484a4', 0.6); }
  p.poly([[-2, 108], [40, 100], [100, 106], [160, 99], [202, 106], [202, 130], [-2, 130]], (x, y) => (Math.sin(x / 8 + y * 0.8) > 0.8 ? '#fff0c0' : y > 119 ? '#d4b48c' : '#ecd4a4'));
  // Masts and torn sails behind, then the hull heeled over in the sand.
  p.ink('#14304c', (q) => { q.stroke([[78, 40], [66, -4]], 4, '#a47858', 3); q.stroke([[132, 36], [128, -4]], 4, '#a47858', 3); q.stroke([[50, 14], [90, 6]], 2.4, '#a47858'); });
  p.ink('#14304c', (q) => q.poly([[52, 15], [88, 8], [94, 30], [86, 27], [81, 36], [73, 29], [66, 38], [60, 30], [54, 34]], (x) => (Math.sin(x * 0.5) > 0.4 ? '#d4e8d4' : '#f4f8e4')));
  p.ink('#14304c', (q) => { q.oval(74, 21, 4, 3.6, '#6c8c94'); q.oval(72.6, 20.6, 1, 1.1, '#f4f8e4'); q.oval(75.8, 20, 1, 1.1, '#f4f8e4'); });
  const deck = (x: number): number => 34 + (x - 100) * 0.1 - ((x - 96) / 90) ** 2 * -22;
  p.ink('#24182c', (q) => { const top: Pt[] = []; const low: Pt[] = []; for (let i = 0; i <= 20; i += 1) { const x = 18 + i * 8.2; top.push([x, deck(x)]); } for (let i = 20; i >= 0; i -= 1) { const x = 32 + i * 6.8; low.push([x, 112 - Math.sin((i / 20) * Math.PI) * -6]); } q.poly([...top, ...low], (x, y) => { const v = y - deck(x) * 0.72; const b = mod(v, 9); return b < 0.9 ? '#4c2c38' : b < 2.2 ? '#c48c64' : mod(x + Math.floor(v / 9) * 23, 46) < 0.8 ? '#4c2c38' : y > 96 ? '#7c4c4c' : x > 150 ? '#8c5850' : '#a87058'; }); });
  p.ink('#24182c', (q) => { q.stroke(Array.from({ length: 21 }, (_, i): Pt => [18 + i * 8.2, deck(18 + i * 8.2)]), 5, '#d8a468'); for (let i = 0; i < 9; i += 1) { const x = 24 + i * 19; if (Math.abs(x - 100) > 12) q.rect(x, deck(x) - 8, x + 2, deck(x), '#d8a468'); } });
  for (const [x, y] of [[44, 68], [156, 72]] as Pt[]) p.ink('#24182c', (q) => { q.oval(x, y, 9, 8, '#e4b454'); q.oval(x, y, 6.4, 5.6, '#183c54'); q.oval(x - 2, y - 2, 2, 1.4, '#5ca4b4'); for (const [u, v] of ring(x, y, 7.7, 6.8, 6)) q.dot(u, v, '#8c5c34'); });
  p.ink('#24182c', (q) => { q.poly([[60, 96], [70, 92], [76, 100], [70, 109], [61, 106]], '#14304c'); q.stroke([[58, 94], [66, 99]], 1.6, '#c48c64'); });
  p.ink('#24182c', (q) => { q.oval(100, 62, 32, 26, '#e4b454'); q.oval(100, 62, 29.4, 23.6, (dx, dy) => (dx + dy < -0.5 ? '#fff0a4' : dx + dy > 0.6 ? '#b8803c' : '#f4cc6c')); }); for (const [u, v] of ring(100, 62, 28.4, 22.8, 12, 0.26)) p.ink('#7c4c2c', (q) => q.oval(u, v, 1.5, 1.4, '#fff4c4'));
  const rim = nook(p, ['#fff8d0', '#f4cc6c', '#b07c3c'], '#0c1c34', '#24182c', 4.2, true);
  for (const [x, h, o, c] of [[10, 52, 0, '#54b47c'], [18, 36, 2, '#8cd484'], [188, 58, 1, '#54b47c'], [178, 34, 3, '#8cd484'], [126, 22, 2, '#54b47c'], [134, 16, 0, '#8cd484']] as const) p.ink('#14404c', (q) => q.stroke(wavy(x, 116 - h, 116, 2.6, 7, o), 2, c, 3.4));
  // Treasure, coral, and small fish using the holes.
  p.ink('#24182c', (q) => { q.rect(146, 108, 172, 121, '#a86c4c'); q.oval(159, 108, 13.4, 9, (_, dy) => (dy > 0 ? null : '#c4845c')); q.rect(146, 106, 172, 109, '#ffd84c'); q.rect(157, 106, 161, 113, '#fff0a4'); for (const [x, y] of [[142, 121], [137, 123], [176, 122], [181, 124], [148, 125]] as Pt[]) q.oval(x, y, 2.4, 1.8, '#ffd84c'); q.oval(168, 124, 1.8, 1.8, '#ff7c94'); });
  p.ink('#5c1c4c', (q) => { for (const [pts, w] of [[[[34, 122], [34, 112], [30, 102], [31, 92]], 4], [[[34, 114], [42, 106], [43, 96]], 3.4], [[[31, 106], [23, 101], [21, 92]], 3], [[[42, 104], [50, 99]], 2.6], [[[34, 118], [25, 113]], 2.8]] as const) { q.stroke(pts, w, '#f47c9c', w * 0.7); q.stroke(pts.map(([x, y]): Pt => [x - 0.8, y - 0.4]), 1, '#ffb4c4'); } });
  const fish = (x: number, y: number, s: number, c: string): void => p.ink('#14304c', (q) => { q.oval(x, y, 4.4, 2.8, c); q.poly([[x - s * 3.6, y], [x - s * 7.4, y - 2.6], [x - s * 7.4, y + 2.6]], c); q.rect(x - 0.6, y - 2.4, x + 0.6, y + 2.4, '#ffffff'); q.dot(x + s * 2.8, y - 0.6, '#1d1a24'); }); fish(72, 116, 1, '#ffb43c'); fish(170, 26, -1, '#ff7c6c'); fish(182, 34, -1, '#ffb43c'); fish(24, 24, 1, '#ff7c6c');
  for (const [x, y, k] of [[112, 26, 1.6], [116, 18, 2.2], [110, 9, 1.4], [50, 58, 1.2], [53, 50, 1.7]] as const) { p.oval(x, y, k, k, '#c4fcf4'); p.oval(x + 0.3, y + 0.3, k - 0.6, k - 0.6, '#5cc4cc'); }
  return { ground: p, rim };
}

/* 74. Where all seven colors land, somebody has put out a pot. */
export function rainbowEnd(): World {
  const p = new Paint(); const r = rng('rainbowend');
  p.bands(0, 104, ['#7c9cd4', '#94b4e4', '#b4d0f0', '#d4e8f4', '#f4f4e4'], 0.8);
  for (let i = 0; i < 60; i += 1) { const x = r() * W; const y = r() * 70; p.stroke([[x, y], [x - 1, y + 4]], 0.5, '#d4e8fc'); }
  const cloud = (x: number, y: number, k: number, a = '#ffffff', b = '#d4e0f4'): void => { for (const [dx, dy, s] of [[-14, 2, 9], [-4, -4, 12], [9, -1, 10], [18, 4, 7], [0, 4, 11]] as const) p.oval(x + dx * k, y + (dy + 2) * k, s * k, s * 0.7 * k, b); for (const [dx, dy, s] of [[-14, 1, 8.4], [-4, -5, 11.4], [9, -2, 9.4], [18, 3, 6.4]] as const) p.oval(x + dx * k, y + dy * k, s * k, s * 0.64 * k, a); };
  cloud(28, 18, 1.1, '#e4ecf8', '#a8bce0'); cloud(66, 8, 0.8, '#e4ecf8', '#a8bce0'); cloud(180, 30, 0.8);
  // The arc comes over from the right and pours itself in.
  const cols = ['#ff6c7c', '#ff9c54', '#ffdc54', '#7cd46c', '#54bce4', '#6c84e4', '#b07ce0']; const cx = 170; const cy = 80;
  for (let y = 0; y < 82; y += 0.5) for (let x = 0; x < W; x += 0.5) { const d = Math.hypot((x - cx) / 1.02, y - cy); const i = Math.floor((92 - d) / 6); if (i < 0 || i > 6 || x > 190 + 40) continue; const f = mod((92 - d) / 6, 1); p.dot(x, y, f < 0.14 ? mix(cols[i] as string, '#ffffff', 0.45) : mix(cols[i] as string, '#ffffff', Math.max(0, Math.min(0.4, (x - 110) / 200)))); }
  p.poly([[-2, 98], [40, 88], [100, 92], [160, 86], [202, 94], [202, 130], [-2, 130]], (x, y) => { const n = Math.sin(x / 13 + y / 5); return y > 116 ? '#54a46c' : n > 0.7 ? '#a8e47c' : '#7ccc74'; });
  for (let i = 0; i < 130; i += 1) { const x = r() * W; const y = 96 + r() * 32; p.stroke([[x, y], [x + (r() - 0.5) * 2, y - 3]], 0.7, i % 2 ? '#c4f48c' : '#4c9c64'); }
  p.oval(100, 113, 58, 7, '#3c8460');
  // Pot: three feet, two ears, gold right up to the brim.
  p.ink('#1c1838', (q) => { for (const x of [68, 100, 132]) q.poly([[x - 5, 100], [x + 5, 100], [x + 3, 117], [x - 3, 117]], '#34305c'); q.ball(100, 74, 52, 39, '#8c8cc4', '#54548c', '#34305c'); });
  for (const s of [-1, 1]) p.ink('#1c1838', (q) => { for (const [u, v] of ring(100 + s * 52, 58, 6, 7, 26)) q.oval(u, v, 1.8, 1.8, '#8c8cc4'); });
  for (let i = 0; i < 34; i += 1) { const x = 58 + (i % 17) * 5.2 + r() * 2; const y = 36 - Math.sin(((x - 56) / 88) * Math.PI) * (i < 17 ? 12 : 5) + (i < 17 ? 0 : 3); p.ink('#8c4c1c', (q) => { q.oval(x, y, 4.6, 3.6, '#ffd444'); q.oval(x - 0.6, y - 0.7, 2.8, 1.9, '#fff4a0'); }); }
  p.ink('#1c1838', (q) => { q.oval(100, 41, 50, 7, (_, dy) => (dy < -0.4 ? null : dy < 0.1 ? '#a4a4dc' : '#6c6ca4')); });
  for (let k = 0; k < 7; k += 1) p.stroke(Array.from({ length: 13 }, (_, i): Pt => { const a = 0.5 + (i / 12) * 2.1; return [100 + Math.cos(a) * (49 - k * 0.1), 76 + Math.sin(a) * (34 - k * 1.5)]; }), 1.5, mix(cols[k] as string, '#54548c', 0.25));
  p.ink('#1c1838', (q) => q.oval(100, 63, 28, 22, '#ffd444'));
  const rim = nook(p, ['#fff8bc', '#ffd050', '#c48434'], '#141030', '#1c1838', 4.2);
  for (const [x, y] of [[40, 112], [50, 119], [154, 115], [146, 121], [168, 120], [30, 121]] as Pt[]) p.ink('#8c4c1c', (q) => { q.oval(x, y, 4, 2.6, '#ffd444'); q.oval(x - 0.6, y - 0.5, 2.2, 1.2, '#fff4a0'); });
  for (const [x, y, k] of [[14, 110, 1], [186, 108, 1.1], [176, 126, 0.8], [66, 126, 0.8]] as const) p.ink('#1c5c44', (q) => { for (const [u, v] of ring(x, y - 5 * k, 3.4 * k, 3 * k, 4, 0.78)) q.oval(u, v, 3 * k, 2.7 * k, '#54bc6c'); q.stroke([[x, y - 3], [x + 1, y + 4]], 1.1, '#3c9c5c'); });
  cloud(12, 74, 0.7); cloud(190, 72, 0.7);
  for (let i = 0; i < 24; i += 1) { const x = 48 + r() * 104; const y = 8 + r() * 40; if (clearOf(x, y)) star(p, x, y, '#ffffff', true); }
  return { ground: p, rim };
}

/* 75. Seventeen years of waiting, everyone tucked in the clay. */
export function cicadas(): World {
  const p = new Paint(); const r = rng('cicadas');
  p.bands(0, 22, ['#24346c', '#34508c', '#5478a4'], 0); for (let i = 0; i < 30; i += 1) star(p, r() * W, r() * 16, '#fff4d4', i % 6 === 0); p.oval(168, 8, 6, 6, '#fff4cc'); p.oval(170.6, 6.8, 5, 5, '#34508c');
  p.bands(20, H, ['#8c6c7c', '#7c5c74', '#6c4c6c', '#5c4064', '#48345c'], 3);
  p.fleck(['#8c6c7c', '#7c5c74', '#6c4c6c'], '#a4848c', 220, r, [[0, 0], [1, 0]]); p.fleck(['#7c5c74', '#6c4c6c', '#5c4064', '#48345c'], '#3c2c50', 220, r, [[0, 0], [1, 0], [0, 1]]);
  for (let i = 0; i < 100; i += 1) { const x = r() * W; p.poly([[x - 1.6, 21], [x + (r() - 0.5) * 3, 13 + r() * 4], [x + 1.6, 21]], i % 2 ? '#3c7c74' : '#54a084'); }
  // Roots hang like curtains; each cell sits beside one to sip from.
  for (const [x, l, o, w] of [[16, 92, 0, 4], [52, 70, 2, 3.4], [148, 74, 1, 3.4], [184, 96, 3, 4], [82, 22, 1, 3], [118, 20, 2, 3]] as const) p.ink('#2c1c3c', (q) => { const s = wavy(x, 20, 20 + l, 3.4, 11, o); q.stroke(s, w, '#e4ccb4', 1); s.forEach(([u, v], i) => { if (i % 3 === 1) q.stroke([[u, v], [u + (i % 2 ? 9 : -9), v + 6]], 1.3, '#e4ccb4', 0.6); }); });
  const nymph = (x: number, y: number, s: number, awake: boolean): void => p.ink('#2c1c3c', (q) => { q.oval(x, y, 7, 4.6, '#d49c64'); for (const d of [-1, 1.4, 3.8]) q.stroke([[x - s * d, y - 4], [x - s * (d + 0.6), y + 4]], 0.7, '#9c6448'); q.oval(x + s * 5.4, y - 0.4, 3.8, 3.8, '#ecbc80'); if (awake) { q.oval(x + s * 6.4, y - 0.8, 0.9, 1, '#1d1a24'); } else q.stroke([[x + s * 5.4, y - 0.4], [x + s * 7.4, y - 0.4]], 0.7, '#5c3440'); q.stroke([[x + s * 5, y + 3], [x + s * 8, y + 4.4]], 1.5, '#d49c64'); });
  const cell = (x: number, y: number, k: number, s: number, awake = false): void => { p.ink('#2c1c3c', (q) => { q.oval(x, y, 15 * k, 11 * k, '#b48c8c'); q.oval(x, y + 0.4, 13 * k, 9 * k, '#3c284c'); q.oval(x, y + 5 * k, 10.6 * k, 3.4 * k, '#e4e0d0'); }); nymph(x, y + 1.6, s, awake); if (!awake) for (let i = 0; i < 2; i += 1) { const u = x + s * (6 + i * 3); const v = y - 5 - i * 3; p.stroke([[u, v], [u + 2, v], [u, v + 2], [u + 2, v + 2]], 0.5, '#fff4d4'); } };
  cell(32, 42, 1, -1); cell(30, 72, 1, 1); cell(38, 104, 1.1, -1); cell(168, 44, 1, 1, true); cell(172, 74, 1, -1); cell(162, 106, 1.1, 1);
  // The nook: the clay turret of the one who is nearly ready.
  p.ink('#2c1c3c', (q) => { for (const [u, v, k] of [...ring(100, 64, 42, 34, 22).map(([a, b], i) => [a, b, 6 + (i % 3)] as const)]) q.ball(u, v, k, k * 0.86, '#f4d0b4', '#cc9c8c', '#94687c'); q.oval(100, 64, 42, 34, (dx, dy) => (mod(Math.atan2(dy, dx) * 9 + Math.hypot(dx, dy) * 9, 2) < 0.4 ? '#b48484' : dx + dy < -0.7 ? '#f0c8b0' : dx + dy > 0.7 ? '#a47480' : '#d4a494')); });
  p.ink('#2c1c3c', (q) => { q.poly([[86, 32], [90, 16], [110, 16], [114, 32]], (x) => (x < 96 ? '#f0c8b0' : x > 107 ? '#a47480' : '#d4a494')); q.oval(100, 16, 10.4, 3.6, '#f4d0b4'); q.oval(100, 16, 7, 2, '#2c1c3c'); });
  p.ink('#2c1c3c', (q) => q.oval(100, 62, 27, 21.4, '#fce4c4'));
  const rim = nook(p, ['#fff4dc', '#dcac94', '#94687c'], '#180c28', '#2c1c3c', 4.2);
  // Tally marks for the years, seventeen of them.
  for (let i = 0; i < 17; i += 1) { const g = Math.floor(i / 5); const k = i % 5; const x = 72 + g * 15 + k * 2.6; if (k < 4) p.stroke([[x, 110], [x, 117]], 1, '#fce4c4'); else p.stroke([[x - 11.6, 116], [x - 1.4, 111]], 1, '#fce4c4'); }
  for (const [x, y] of [[66, 28], [140, 30], [70, 122], [136, 121]] as Pt[]) { p.glow((u, v) => Math.max(0, 0.5 - Math.hypot(u - x, v - y) / 18), '#ffdc94'); p.oval(x, y, 1.2, 1.2, '#fff8d4'); }
  return { ground: p, rim };
}

/* 76. One tree, or at least the bottom corner of it. */
export function redwood(): World {
  const p = new Paint(); const r = rng('redwood');
  p.bands(0, H, ['#f4f4c4', '#d4e8b4', '#a4d0a4', '#74b494', '#4c9084'], 1.6);
  for (const [x, w, c] of [[14, 13, '#b48c84'], [36, 9, '#c4a494'], [170, 10, '#c4a494'], [190, 15, '#b48c84'], [156, 5, '#d0b8a4'], [48, 5, '#d0b8a4']] as const) p.poly([[x - w * 0.42, -2], [x + w * 0.42, -2], [x + w * 0.6, 104], [x - w * 0.6, 104]], (u) => (Math.sin(u * 2) > 0.5 ? mix(c, '#5c3c4c', 0.2) : c));
  p.glow((x, y) => { const k = mod(x - y * 0.5, 50); return k < 12 ? 0.45 * (1 - y / 130) : 0; }, '#fffbd4');
  p.poly([[-2, 100], [60, 95], [140, 95], [202, 100], [202, 130], [-2, 130]], (x, y) => (Math.sin(x / 9 + y / 4) > 0.6 ? '#5c9c64' : y > 116 ? '#3c6c58' : '#4c8460'));
  // Bark in long ropes, flaring to roots.
  const half = (y: number): number => 47 + Math.max(0, y - 66) ** 1.7 / 32 + (y < 20 ? 0 : 0);
  p.ink('#381828', (q) => { for (let y = -2; y < 118; y += 0.5) { const h = half(y) + Math.sin(y / 11) * 0.8; for (let x = 100 - h; x < 100 + h; x += 0.5) { const u = (x - 100) / h; const rope = Math.sin(u * 27 + Math.sin(y / 23 + u * 3) * 1.7); const e = Math.sin(u * 27 + Math.sin(y / 23 + u * 3) * 1.7 + 1.2); const lit = u < -0.55 ? 0.24 : 0; let c = rope > 0.86 ? '#5c2434' : rope > 0.3 ? '#b4583c' : rope > -0.5 ? '#cc7048' : e > 0 ? '#e89464' : '#dc8054'; if (u > 0.5) c = mix(c, '#5c2434', 0.34); if (lit) c = mix(c, '#ffd8a0', lit); if (y > 112 + Math.sin(u * 14) * 3) continue; q.dot(x, y, c); } } });
  // Fire hollow: an old scar, long healed, warm inside.
  p.ink('#381828', (q) => q.poly([[100, 6], [110, 24], [128, 46], [133, 70], [126, 92], [130, 112], [70, 112], [74, 92], [67, 70], [72, 46], [91, 24]], (x, y) => (Math.sin(x * 0.8 + Math.sin(y / 9) * 2) > 0.6 ? '#6c3040' : '#4c2034')));
  p.ink('#381828', (q) => { q.oval(100, 62, 29, 23.4, '#f0a470'); q.oval(100, 62, 26.4, 21, '#ffd8a0'); });
  const rim = nook(p, ['#fff0c4', '#e49460', '#a04c3c'], '#1c0c1c', '#381828', 4.4, true);
  p.ink('#381828', (q) => { for (const [x, y] of [[82, 92], [118, 92]] as Pt[]) { q.stroke([[x, 82], [x, y]], 0.7, '#ffd8a0'); q.rect(x - 3, y, x + 3, y + 7, '#ffe48c'); q.rect(x - 3.6, y - 1.4, x + 3.6, y + 0.4, '#a04c3c'); } }); p.glow((x, y) => Math.max(0, 0.5 - Math.min(Math.hypot(x - 82, y - 95), Math.hypot(x - 118, y - 95)) / 24), '#ffd06c');
  const fern = (x: number, y: number, k: number, t: readonly [string, string]): void => p.ink('#143c3c', (q) => { for (let i = 0; i < 7; i += 1) { const a = Math.PI + 0.24 + (i / 6) * (Math.PI - 0.48); const pts: Pt[] = Array.from({ length: 8 }, (_, j): Pt => { const v = j / 7; return [x + Math.cos(a) * 20 * k * v, y + Math.sin(a) * 18 * k * v + v * v * 9 * k]; }); pts.forEach(([u, v], j) => { if (!j) return; const l = (5.4 - j * 0.6) * k; const nx = -Math.sin(a) * l; const ny = Math.cos(a) * l; q.stroke([[u - nx, v - ny], [u, v], [u + nx, v + ny]], 1.5 * k, i % 2 ? t[0] : t[1], 1); }); } });
  fern(20, 118, 1.2, ['#84cc6c', '#54a460']); fern(180, 118, 1.2, ['#84cc6c', '#54a460']); fern(48, 127, 1, ['#a8e078', '#6cb864']); fern(154, 127, 1, ['#a8e078', '#6cb864']); fern(100, 132, 0.8, ['#84cc6c', '#54a460']);
  p.ink('#4c2434', (q) => { q.oval(37, 95, 6, 3.4, '#e4a870'); q.stroke([[41, 93], [44, 87]], 2.4, '#e4a870'); q.oval(45.4, 86, 2.8, 2, '#e4a870'); for (const x of [33, 40]) q.stroke([[x, 97], [x, 104]], 1, '#c48454'); q.stroke([[44, 84], [43, 80]], 0.8, '#c48454'); q.oval(32, 93.6, 1.3, 1.3, '#ffffff'); });
  for (let i = 0; i < 20; i += 1) { const x = r() * W; const y = r() * 96; if (clearOf(x, y, 34)) star(p, x, y, '#fffbd4', true); }
  return { ground: p, rim };
}

/* 77. An island exactly one family wide. */
export function bulrushIsland(): World {
  const p = new Paint(); const r = rng('bulrushisland');
  p.bands(0, 74, ['#ffb48c', '#ffc894', '#ffdca4', '#fff0c4'], 0.6);
  p.oval(100, 60, 40, 40, '#ffe8a8'); p.oval(100, 60, 33, 33, '#fff8d4');
  for (const [x, y, w] of [[34, 20, 26], [166, 28, 28], [60, 34, 16], [150, 12, 20]] as const) p.oval(x, y, w, 1.8, '#fff0d4');
  for (let i = 0; i < 24; i += 1) p.oval(i * 9, 72, 8, 3 + r() * 6, '#dc9c84');
  p.bands(72, H, ['#ffd8a4', '#f4b88c', '#d49488', '#a87c94', '#7c6c9c'], 1);
  for (let i = 0; i < 70; i += 1) { const y = 76 + r() ** 0.8 * 50; const x = 100 + (r() - 0.5) * (30 + (y - 70) * 2.6); p.stroke([[x, y], [x + 7 + r() * 8, y]], 0.8, '#fff4c8'); }
  const rush = (x: number, y: number, h: number, l: number, k = 1): void => p.ink('#44243c', (q) => { q.stroke([[x, y], [x + l * 0.3, y - h * 0.5], [x + l, y - h]], 1.4 * k, '#7c9c54'); q.stroke([[x + l * 0.8, y - h * 0.84], [x + l, y - h]], 5 * k, '#944c3c'); q.stroke([[x + l * 0.8 - 1, y - h * 0.84], [x + l - 1, y - h + 1]], 1.4 * k, '#d08458'); q.stroke([[x + l, y - h - 2], [x + l * 1.06, y - h - 7]], 0.9, '#7c9c54'); });
  const blade = (x: number, y: number, h: number, l: number, c: string): void => p.ink('#44243c', (q) => q.poly([[x - 1.6, y], [x + l * 0.4 - 1.6, y - h * 0.6], [x + l, y - h], [x + l * 0.4 + 1.6, y - h * 0.56], [x + 1.6, y]], c));
  for (const [x, h, l] of [[50, 62, -10], [60, 80, -8], [72, 92, -5], [86, 88, -2], [114, 90, 3], [128, 94, 6], [140, 78, 8], [152, 60, 11]] as const) { blade(x + 4, 100, h * 0.86, l * 2, '#8cac5c'); blade(x - 4, 100, h * 0.7, l * 1.4, '#b4c86c'); rush(x, 100, h, l); }
  // Island: mud and roots, its reflection, a dome of plaited reed.
  p.oval(100, 114, 70, 7, '#7c5c84'); p.ink('#44243c', (q) => { q.oval(100, 105, 68, 12, '#6c7c4c'); q.oval(100, 102, 66, 10, '#a8bc64'); q.oval(88, 100, 44, 5, '#c8d880'); });
  p.ink('#44243c', (q) => q.oval(100, 74, 47, 46, (dx, dy) => { if (dy > 0.62) return null; const x = dx * 47; const y = dy * 46; const c = Math.sqrt(Math.max(0.05, 1 - Math.min(0.94, dy * dy * 0.8))); const a = Math.asin(Math.max(-1, Math.min(1, dx / c))) * 30; const u = mod(a + y, 9); const v = mod(a - y, 9); const b = dx + dy < -0.8 ? '#fff0a4' : dx + dy > 0.7 ? '#b8843c' : '#e4bc60'; const over = (Math.floor((a + y) / 9) + Math.floor((a - y) / 9)) % 2 === 0; return u < 0.9 || v < 0.9 ? '#94643c' : (over ? u : v) < 3.4 ? mix(b, '#ffffff', 0.35) : b; }));
  for (const y of [40, 96]) p.ink('#44243c', (q) => q.stroke(Array.from({ length: 15 }, (_, i): Pt => { const w = y < 50 ? 33 : 45; return [100 - w + (i / 14) * w * 2, y + Math.sin((i / 14) * Math.PI) * 3]; }), 3, '#7c9c54'));
  p.ink('#44243c', (q) => { for (let i = 0; i < 7; i += 1) q.stroke([[100, 30], [100 + (i - 3) * 5, 14 + Math.abs(i - 3) * 3]], 2, i % 2 ? '#f4d47c' : '#dcb054', 0.8); });
  p.ink('#44243c', (q) => q.oval(100, 62, 27, 21.4, '#fff4c4'));
  const rim = nook(p, ['#fffce0', '#ecc468', '#a8743c'], '#201028', '#44243c', 4.4);
  for (const [x, y, k] of [[30, 114, 1.2], [170, 112, 1.1], [56, 122, 1], [146, 123, 1.1]] as const) p.ink('#3c3c5c', (q) => { q.oval(x, y, 11 * k, 3.4 * k, (dx, dy) => (dx > 0.1 && Math.abs(dy) < dx * 0.4 ? null : dy < 0 ? '#a4cc7c' : '#7cac74')); if (k > 1.05) { for (const [dx, h] of [[-3, 5], [0, 7], [3, 5]] as const) q.poly([[x - 4 + dx - 2, y - 1], [x - 4 + dx, y - h], [x - 4 + dx + 2, y - 1]], dx ? '#ffd4e0' : '#ffffff'); } });
  for (const [x, y, s] of [[24, 88, 1], [36, 90, 1], [46, 91, 1]] as const) { p.ink('#2c1c34', (q) => { q.oval(x, y - 2, x < 30 ? 6 : 3.6, x < 30 ? 3.4 : 2.4, '#4c3c5c'); q.oval(x + s * (x < 30 ? 5 : 3), y - (x < 30 ? 6 : 4.4), x < 30 ? 2.6 : 2, x < 30 ? 2.4 : 1.8, '#4c3c5c'); q.oval(x + s * (x < 30 ? 8 : 5.2), y - (x < 30 ? 5.6 : 4), 1.3, 0.9, '#ff5c4c'); }); }
  return { ground: p, rim };
}

/* 78. Blue hour; every roof in the village glowing from inside. */
export function igloos(): World {
  const p = new Paint(); const r = rng('igloos');
  p.bands(0, 78, ['#1c2468', '#2c3888', '#4854a8', '#7474c0', '#b494cc', '#f0b8c8'], 0.6);
  for (let i = 0; i < 90; i += 1) star(p, r() * W, r() * 50, '#ffffff', i % 9 === 0);
  p.poly([[-2, 78], [24, 58], [46, 70], [76, 50], [104, 70], [140, 54], [168, 70], [202, 56], [202, 80], [-2, 80]], (x, y) => (y < 60 + Math.sin(x) * 3 ? '#d4c4e8' : '#8c84c4'));
  p.bands(76, H, ['#c4c4ec', '#a4b0e4', '#8c9cd8', '#7484c8'], 3);
  const dome = (x: number, y: number, k: number, big = false): void => {
    p.oval(x + 4 * k, y + 1, 26 * k, 4 * k, '#6474bc'); p.ink('#1c2458', (q) => q.oval(x, y, 24 * k, 24 * k, (dx, dy) => { if (dy > 0.02) return null; const lat = Math.asin(Math.min(1, -dy)) / (Math.PI / 2); const row = Math.floor(lat * (big ? 6 : 4)); const c = Math.sqrt(Math.max(0.001, 1 - dy * dy)); const lon = Math.asin(Math.max(-1, Math.min(1, dx / c))); const u = mod(lon * (big ? 4.4 : 3) * (1 - lat * 0.5) + (row % 2) * 0.5, 1); const v = mod(lat * (big ? 6 : 4), 1); const edge = u < (big ? 0.06 : 0.12) || v < (big ? 0.1 : 0.14); return edge ? '#8c9ce0' : dx + dy < -0.9 ? '#ffffff' : dx > 0.55 ? '#b0bcf0' : '#e0e8ff'; }));
    if (!big) { p.ink('#1c2458', (q) => { q.oval(x, y, 9 * k, 12 * k, (_, dy) => (dy > 0 ? null : '#ffffff')); q.oval(x, y, 6.4 * k, 9 * k, (_, dy) => (dy > 0 ? null : dy < -0.5 ? '#ffb454' : '#ffe48c')); }); p.glow((u, v) => Math.max(0, 0.5 - Math.hypot(u - x, (v - y) * 1.3) / (20 * k)), '#ffc870'); }
  };
  dome(30, 84, 0.6); dome(166, 82, 0.55); dome(60, 80, 0.4); dome(140, 79, 0.34); dome(188, 98, 0.9); dome(12, 102, 0.95);
  dome(100, 110, 3, true);
  p.ink('#1c2458', (q) => { q.oval(100, 62, 32, 26, '#ffffff'); for (const [i, [u, v]] of ring(100, 62, 29, 23.4, 14).entries()) q.oval(u, v, 4.4, 4, i % 2 ? '#d4e0ff' : '#ffffff'); q.oval(100, 62, 26, 20.6, '#ffe0a0'); });
  const rim = nook(p, ['#ffffff', '#dce8ff', '#8c9ce0'], '#141440', '#1c2458', 4.4);
  p.glow((x, y) => { const d = Math.hypot((x - 100) / 27, (y - 62) / 21.6); return d > 0.98 && d < 1.7 ? 0.34 * (1.7 - d) : 0; }, '#ffc870');
  // Bunting between the roofs, a sled, a fishing hole and a drum of smoke.
  const flags: Pt[] = Array.from({ length: 25 }, (_, i): Pt => [-2 + i * 8.5, 26 + Math.sin((mod(i, 12) / 12) * Math.PI) * 9]); p.stroke(flags, 0.7, '#fff0d4'); flags.forEach(([x, y], i) => { if (Math.abs(x - 100) < 58 && y > 22 && Math.abs(x - 100) < 40) { /* over the big roof */ } p.ink('#1c2458', (q) => q.poly([[x - 2.6, y], [x + 2.6, y], [x, y + 6]], ['#ff7c7c', '#ffd45c', '#7ce0d0'][i % 3] as string)); });
  p.ink('#38203c', (q) => { q.stroke([[24, 122], [54, 122], [60, 117]], 1.8, '#dc8c5c'); q.rect(27, 113, 53, 116, '#e8a870'); for (const x of [30, 40, 50]) q.rect(x, 115, x + 1.4, 122, '#dc8c5c'); q.ball(36, 109, 7, 4.4, '#ffb4b4', '#e4606c', '#a43c5c'); q.rect(44, 106, 52, 113, '#7ccac4'); q.stroke([[48, 106], [48, 113]], 1, '#ffffff'); });
  p.ink('#1c2458', (q) => { q.oval(150, 120, 11, 4, '#ffffff'); q.oval(150, 120, 8.4, 2.6, '#24408c'); q.stroke([[162, 104], [151, 119]], 1.1, '#e8a870'); });
  for (let i = 0; i < 9; i += 1) { const x = 74 + i * 7; p.oval(x, 121 + (i % 2) * 3, 1.2, 0.9, '#7484c8'); }
  return { ground: p, rim };
}

/* 79. The river of fire moved out; one pool stayed behind. */
export function lavaTube(): World {
  const p = new Paint(); const r = rng('lavatube');
  const cs = ['#24142c', '#341c38', '#482440', '#602c44', '#803844', '#a84c40', '#dc7438', '#ffb450'];
  p.rect(0, 0, W, H, cs[0] as string);
  // The tunnel recedes to an orange glow.
  for (let i = 1; i < cs.length; i += 1) { const k = 1 - i * 0.115; const pts: Pt[] = Array.from({ length: 60 }, (_, j): Pt => { const a = (j / 60) * TAU; const w = 1 + Math.sin(a * 7 + i * 2) * 0.02 + Math.sin(a * 3 + i) * 0.03; return [100 + Math.cos(a) * 122 * k * w, 50 + Math.sin(a) * 74 * k * w]; }); p.ink('#180c20', (q) => q.poly(pts, (x, y) => (Math.sin(Math.atan2(y - 50, x - 100) * 22 + i) > 0.8 ? mix(cs[i] as string, '#180c20', 0.24) : (cs[i] as string)))); p.stroke([...pts, pts[0] as Pt], 0.7, mix(cs[i] as string, '#ffc474', 0.4)); }
  for (const [x, l] of [[18, 28], [34, 18], [52, 24], [66, 13], [134, 14], [150, 26], [168, 17], [184, 32]] as const) p.ink('#180c20', (q) => { q.poly([[x - 4, -2], [x + 4, -2], [x + 1, l], [x - 1, l]], (u) => (u < x - 0.6 ? '#6c3850' : '#44243c')); q.oval(x, l + 1, 1.7, 2.2, '#ff8c3c'); q.dot(x, l + 0.6, '#fff0a0'); });
  // The pool.
  for (let y = 84; y < H; y += 0.5) for (let x = 0; x < W; x += 0.5) { const s = 84 + Math.abs(x - 100) * 0.05 + Math.sin(x / 12) * 1.4; if (y < s) continue; const n = Math.sin(x / 11 + Math.sin(y / 5) * 1.6) + Math.sin(y / 3.4 + x / 19); p.dot(x, y, y < s + 1.4 ? '#fff4b0' : n > 1.1 ? '#fff0a0' : n > 0.3 ? '#ffc048' : n > -0.9 ? '#ff8c34' : '#ec5830'); }
  for (const [x, y, k] of [[24, 98, 13], [58, 118, 12], [176, 100, 14], [146, 119, 13], [8, 118, 11], [192, 122, 11], [98, 125, 9]] as const) { p.oval(x, y + 1.4, k + 1.6, k * 0.4 + 1.4, '#fff0a0'); p.ink('#180c20', (q) => q.poly(ring(x, y, k, k * 0.4, 7, x), (u, v) => (v < y - 1 ? '#74445c' : '#482840'))); }
  // The nook: a cooled bubble with its cracks still lit.
  p.oval(100, 104, 54, 9, '#fff0a0'); p.oval(100, 103, 50, 8, '#ff8c34');
  p.ink('#180c20', (q) => q.poly([[50, 100], [48, 78], [52, 54], [62, 34], [80, 22], [102, 18], [124, 24], [140, 38], [149, 58], [152, 80], [148, 102], [124, 108], [100, 109], [72, 107]], (x, y) => { const d = (x - 100) / 50 + (y - 62) / 46; return d < -0.75 ? '#a4708c' : d > 0.75 ? '#38203c' : Math.sin(x / 4 + y / 6) > 0.8 ? '#54304c' : '#6c4060'; }));
  for (const pts of [[[60, 96], [66, 86], [62, 76], [70, 64], [66, 52]], [[136, 100], [130, 90], [138, 80], [134, 66], [142, 56]], [[86, 106], [92, 96], [104, 94], [112, 104]], [[74, 40], [84, 34], [94, 36], [106, 27], [118, 33], [130, 44]], [[66, 86], [78, 92], [92, 96]], [[130, 90], [118, 94], [104, 94]]] as readonly (readonly Pt[])[]) { p.stroke(pts, 3, '#ec5830', 1.6); p.stroke(pts, 1.5, '#ffd860', 0.7); }
  p.ink('#180c20', (q) => q.oval(100, 62, 27, 21.4, '#ffb450'));
  const rim = nook(p, ['#ffe49c', '#f08c44', '#8c3c48'], '#180818', '#180c20', 4.4);
  for (let i = 0; i < 44; i += 1) { const x = r() * W; const y = 24 + r() * 90; if (clearOf(x, y, 28)) { p.dot(x, y, '#ffe07c'); p.dot(x, y + 0.5, '#ff7c34'); } }
  return { ground: p, rim };
}

/* 80. A leaf from close enough that its veins are avenues. */
export function leafVein(): World {
  const p = new Paint(); const r = rng('leafvein');
  // The midrib runs corner to corner; side roads leave it in pairs.
  const ax = 0.84; const ay = -0.543; const along = (x: number, y: number): number => (x - 100) * ax + (y - 100) * ay; const off = (x: number, y: number): number => (x - 100) * -ay + (y - 100) * ax;
  for (let y = 0; y < H; y += 0.5) for (let x = 0; x < W; x += 0.5) { const s = along(x, y); const o = off(x, y); const m = Math.abs(o); const v = s - m * 0.62 + Math.sin(m / 17) * 2; const d = Math.abs(mod(v + 17, 34) - 17); const cell = Math.sin(v * 0.75 + Math.sin(o / 3) * 0.9) * Math.sin(o * 0.62 + Math.sin(v / 4)); const lit = o < 0; let c = lit ? '#8cd05c' : '#64b454'; if (cell > 0.62) c = lit ? '#a8e070' : '#7cc45c'; else if (cell < -0.72) c = lit ? '#74bc50' : '#509c4c'; const w = 2.6 - m * 0.012; if (d < w + 1.4) c = '#4c9450'; if (d < w) c = '#dcf49c'; if (d < w * 0.3) c = '#f8ffd0'; if (m < 7) c = '#4c9450'; if (m < 5.6) c = '#e4f4a4'; if (m < 5 && o < -1.4) c = '#fbffdc'; if (m < 0.5 && mod(s, 8) < 4.4) c = '#8cb45c'; p.dot(x, y, c); }
  const bite = (x: number, y: number, k: number): void => p.ink('#e4f8a4', (q) => { for (const [u, v] of ring(x, y, k * 0.6, k * 0.52, 6, x)) q.oval(u, v, k * 0.56, k * 0.5, '#20504c'); q.oval(x, y, k * 0.7, k * 0.6, '#20504c'); });
  for (const [x, y, k] of [[30, 26, 12], [44, 16, 7], [172, 96, 13], [160, 110, 7], [196, 12, 13], [6, 120, 10]] as const) bite(x, y, k);
  // Tiny signposts, dew, and a neat clutch of eggs.
  for (const [x, y, k] of [[18, 62, 6], [148, 22, 5], [182, 58, 7], [36, 104, 5], [128, 118, 5.4], [70, 14, 4], [120, 8, 3.4]] as const) { p.oval(x + 1.6, y + 2, k, k * 0.9, '#3c8c4c'); p.ink('#2c7c6c', (q) => q.oval(x, y, k, k * 0.92, (dx, dy) => (dx + dy < -0.9 ? '#ffffff' : dx + dy > 0.5 ? '#f4ffd4' : '#acecc8'))); p.oval(x - k * 0.36, y - k * 0.4, k * 0.2, k * 0.2, '#ffffff'); }
  for (let i = 0; i < 9; i += 1) p.ink('#7c5c24', (q) => q.ball(56 + (i % 3) * 5 + (Math.floor(i / 3) % 2) * 2, 114 + Math.floor(i / 3) * 4.4, 2.6, 2.8, '#ffffff', '#fff0a4', '#e4b454'));
  for (const [x, y, s] of [[164, 38, 0.6], [22, 84, 2.4]] as const) p.ink('#3c1424', (q) => { q.oval(x, y, 6.4, 5.6, '#f0504c'); q.stroke([[x - Math.cos(s) * 6, y - Math.sin(s) * 5.4], [x + Math.cos(s) * 6, y + Math.sin(s) * 5.4]], 0.7, '#3c1424'); q.oval(x + Math.cos(s) * 6, y + Math.sin(s) * 5, 2.8, 2.6, '#3c1424'); for (const [dx, dy] of [[-2, 2.4], [2, -2.4], [2.6, 2.4], [-2.6, -2]] as Pt[]) q.oval(x + dx, y + dy, 1.2, 1.1, '#3c1424'); });
  // The nook: the biggest bite of all, its edge curled and stitched.
  p.oval(103, 69, 45, 37, '#3c8448');
  p.ink('#1c4c38', (q) => { for (const [i, [u, v]] of ring(100, 63, 34, 27, 13).entries()) q.ball(u, v, 9.4, 8, i % 2 ? '#e8fc9c' : '#d4f484', i % 2 ? '#a8dc64' : '#94d058', '#5ca44c'); q.oval(100, 63, 33, 26, '#7cbc50'); });
  for (const [u, v] of ring(100, 63, 30.4, 24.4, 20)) p.stroke([[u, v], [100 + (u - 100) * 1.12, 63 + (v - 63) * 1.12]], 1.2, '#fff4dc');
  p.ink('#1c4c38', (q) => q.oval(100, 62, 26.4, 20.8, '#f4ffc0'));
  const rim = nook(p, ['#fbffd8', '#b4e46c', '#64a84c'], '#10242c', '#1c4c38', 4.4);
  return { ground: p, rim };
}

/* 81. Crystals like fallen lighthouses, crossing in the warm dark. */
export function selenite(): World {
  const p = new Paint(); const r = rng('selenite');
  p.bands(0, H, ['#2c2440', '#3c3050', '#543c5c', '#744c60', '#94605c'], 2); p.fleck(['#2c2440', '#3c3050', '#543c5c', '#744c60'], '#b4746c', 160, r, [[0, 0], [1, 0]]);
  p.glow((x, y) => Math.max(0, 0.6 - Math.hypot((x - 100) / 90, (y - 78) / 66) * 0.6), '#ffc48c');
  const beam = (x0: number, y0: number, x1: number, y1: number, w: number, t: readonly [string, string, string], ink = '#3c3454'): void => { const L = Math.hypot(x1 - x0, y1 - y0); const c = (x1 - x0) / L; const s = (y1 - y0) / L; const at = (d: number, o: number): Pt => [x0 + c * d - s * o, y0 + s * d + c * o]; p.ink(ink, (q) => { q.poly([at(0, -w), at(L - w * 1.4, -w), at(L, -w * 0.1), at(L - w * 0.9, w), at(0, w)], (x, y) => { const o = -(x - x0) * s + (y - y0) * c; const d = (x - x0) * c + (y - y0) * s; const f = Math.sin(d * 0.21 + o * 0.5) > 0.93; return f ? '#ffffff' : o < -w * 0.3 ? t[0] : o > w * 0.4 ? t[2] : t[1]; }); q.stroke([at(0, -w * 0.3), at(L - w * 1.2, -w * 0.3)], 0.6, '#ffffff'); }); };
  const far = ['#b4a0b4', '#948098', '#74647c'] as const; const mid = ['#e4d8e4', '#c4b4cc', '#9c8cac'] as const; const near = ['#ffffff', '#ecf0fc', '#b4c0e4'] as const;
  beam(-10, 20, 84, 96, 5, far, '#4c3c58'); beam(210, 34, 110, 108, 5, far, '#4c3c58'); beam(40, -8, 66, 100, 4, far, '#4c3c58'); beam(168, 132, 134, 4, 4.4, far, '#4c3c58'); beam(100, 130, 104, -6, 5, far, '#4c3c58');
  beam(-10, 92, 96, 10, 7, mid); beam(212, 98, 96, 14, 7, mid); beam(-8, 58, 70, 74, 5, mid); beam(208, 66, 132, 78, 5, mid);
  // Fist of blades round the nook.
  const n = 17; for (let i = 0; i < n; i += 1) { const a = (i / n) * TAU + 0.12; const l = 46 + (i % 3) * 7; beam(100 + Math.cos(a) * 14, 64 + Math.sin(a) * 11, 100 + Math.cos(a) * l, 64 + Math.sin(a) * l * 0.88, 6.4, near); }
  for (let i = 0; i < 12; i += 1) { const a = (i / 12) * TAU + 0.3; beam(100 + Math.cos(a) * 14, 63 + Math.sin(a) * 11, 100 + Math.cos(a) * 37, 63 + Math.sin(a) * 30, 6, ['#fff8ec', '#fce4d4', '#d8b4c0']); }
  p.ink('#3c3454', (q) => q.oval(100, 62, 26.4, 20.8, '#fff0dc'));
  const rim = nook(p, ['#ffffff', '#e4e8fc', '#a4a8d8'], '#1c1430', '#3c3454', 4.4);
  beam(-10, 134, 58, 98, 8, near); beam(212, 136, 146, 100, 8, near); beam(20, 138, 44, 106, 5, near); beam(178, 138, 160, 106, 5, near);
  p.poly([[-2, 122], [50, 118], [100, 122], [150, 118], [202, 122], [202, 130], [-2, 130]], '#5c4058'); for (let i = 0; i < 26; i += 1) { const x = r() * W; beam(x, 128, x + (r() - 0.5) * 8, 114 + r() * 6, 1.8, near); }
  // A thread or two with dew on, as a hint about who lives here.
  for (const [a, b] of [[[34, 40], [64, 34]], [[166, 42], [136, 34]], [[40, 100], [66, 94]]] as readonly (readonly [Pt, Pt])[]) { const pts: Pt[] = Array.from({ length: 11 }, (_, i): Pt => [a[0] + (b[0] - a[0]) * (i / 10), a[1] + (b[1] - a[1]) * (i / 10) + Math.sin((i / 10) * Math.PI) * 7]); p.stroke(pts, 0.6, '#ffffff'); pts.forEach(([x, y], i) => { if (i % 2) p.oval(x, y + 0.6, 1.1, 1.1, '#c4f4ff'); }); }
  for (let i = 0; i < 26; i += 1) { const x = r() * W; const y = r() * 116; if (clearOf(x, y)) star(p, x, y, '#ffffff', true); }
  return { ground: p, rim };
}

/* 82. A courtyard at siesta: pots, tiles, and one very round resident. */
export function cactusGarden(): World {
  const p = new Paint(); const r = rng('cactusgarden');
  p.rect(0, 0, W, 90, '#ff9c7c'); p.fleck(['#ff9c7c'], '#f48870', 160, r, [[0, 0], [1, 0], [2, 0]]); p.fleck(['#ff9c7c'], '#ffb494', 160, r, [[0, 0], [1, 0], [2, 0]]);
  p.poly([[0, 0], [70, 0], [0, 60]], '#ffb494'); p.rect(0, 0, W, 7, '#c85c54'); for (let x = 4; x < W; x += 10) p.ink('#7c2c3c', (q) => q.oval(x, 7, 5.4, 5, (_, dy) => (dy < 0 ? null : '#e4785c')));
  // An arched window either side, sky in it.
  for (const x of [28, 172]) { p.ink('#7c2c3c', (q) => { q.oval(x, 40, 17, 18, (_, dy) => (dy > 0 ? null : '#fff0d4')); q.rect(x - 17, 40, x + 17, 66, '#fff0d4'); q.oval(x, 40, 13, 14, (_, dy) => (dy > 0 ? null : '#74c8e8')); q.rect(x - 13, 40, x + 13, 62, '#a8e0ec'); }); p.stroke([[x, 27], [x, 62]], 1.2, '#3c8c8c'); p.stroke([[x - 13, 46], [x + 13, 46]], 1.2, '#3c8c8c'); }
  // Tiled ledge and floor.
  for (let y = 84; y < 96; y += 0.5) for (let x = 0; x < W; x += 0.5) { const u = mod(x, 12) - 6; const v = y - 90; const d = Math.abs(u) + Math.abs(v); p.dot(x, y, Math.abs(u) > 5.5 || Math.abs(v) > 5.5 ? '#3c6c8c' : d < 2 ? '#ffc44c' : d < 4.6 ? '#3c9cb4' : d > 8 ? '#ff7c6c' : '#fff8e8'); }
  for (let y = 96; y < H; y += 0.5) for (let x = 0; x < W; x += 0.5) { const z = (y - 70) / 30; const u = (x - 100) / z; const w = Math.log(z) * 60; const k = (Math.floor(u / 16) + Math.floor(w / 9)) % 2; p.dot(x, y, mod(u, 16) < 0.8 || mod(w, 9) < 0.7 ? '#b4645c' : k ? '#f0b088' : '#e49c78'); }
  const pot = (x: number, y: number, w: number, h: number, c: readonly [string, string, string]): void => { p.oval(x + 3, y, w * 1.05, 2.4, '#a85854'); p.ink('#4c1c34', (q) => { q.poly([[x - w, y - h], [x + w, y - h], [x + w * 0.76, y], [x - w * 0.76, y]], (u) => (u < x - w * 0.4 ? c[0] : u > x + w * 0.46 ? c[2] : c[1])); q.rect(x - w - 1.4, y - h - 2.4, x + w + 1.4, y - h + 1.6, c[0]); }); };
  const terra = ['#ffb884', '#e88458', '#b45448'] as const; const teal = ['#8ce4d8', '#4cb4b8', '#2c7c94'] as const; const cream = ['#ffffff', '#fce8c8', '#d4b098'] as const;
  const bloom = (x: number, y: number, k: number, c: string): void => p.ink('#7c1c4c', (q) => { for (const [u, v] of ring(x, y, 2.4 * k, 2.2 * k, 6)) q.oval(u, v, 1.7 * k, 1.6 * k, c); q.oval(x, y, 1.4 * k, 1.3 * k, '#fff08c'); });
  // Paddles, columns and a fuzzy one.
  p.ink('#1c4c44', (q) => { for (const [x, y, k] of [[24, 74, 8], [17, 60, 6.4], [32, 58, 6.6], [13, 47, 4.6], [36, 46, 4.4]] as const) { q.ball(x, y, k * 0.82, k, '#b8ec94', '#6cbc7c', '#3c8470'); for (let i = 0; i < 7; i += 1) q.dot(x + Math.cos(i * 2.4) * k * 0.45, y + Math.sin(i * 2.4) * k * 0.6, '#ffffff'); } }); bloom(13, 41, 0.9, '#ff6c9c'); bloom(37, 40, 0.9, '#ffb43c'); pot(24, 100, 12, 17, teal);
  p.ink('#1c4c44', (q) => { for (const [x, h, w] of [[168, 40, 8], [178, 28, 8], [186, 46, 8]] as const) { q.stroke([[x, 86], [x, 86 - h]], w, '#4ca47c'); q.stroke([[x - 1.8, 86], [x - 1.8, 86 - h]], 1.2, '#a4e494'); q.stroke([[x + 1.8, 86], [x + 1.8, 86 - h]], 1, '#2c7464'); } }); bloom(168, 42, 0.9, '#ffffff'); bloom(186, 36, 0.9, '#ff6c9c'); pot(177, 100, 14, 15, cream);
  p.ink('#5c5c7c', (q) => { q.ball(46, 108, 8, 9, '#ffffff', '#f0ecf4', '#c4bcd4'); }); bloom(46, 99, 0.8, '#ff6c9c'); pot(46, 124, 8.4, 11, cream); p.ink('#1c4c44', (q) => { for (let i = 0; i < 7; i += 1) { const a = Math.PI + (i / 6) * Math.PI; q.poly([[154 - 2, 112], [154 + Math.cos(a) * 13, 112 + Math.sin(a) * 15], [154 + 2, 112]], i % 2 ? '#74c4a4' : '#a8e4bc'); } }); pot(154, 124, 8.4, 11, teal);
  // The nook: barrel cactus, ribs all the way round, crown of flowers.
  pot(100, 124, 34, 24, terra); p.ink('#4c1c34', (q) => { for (let i = 0; i < 6; i += 1) q.poly([[72 + i * 10, 118], [77 + i * 10, 108], [82 + i * 10, 118]], i % 2 ? '#ffe08c' : '#fff4dc'); });
  p.ink('#143c3c', (q) => q.oval(100, 61, 46, 43, (dx, dy) => { const c = Math.sqrt(Math.max(0.01, 1 - dy * dy * 0.92)); const f = mod(Math.asin(Math.max(-1, Math.min(1, dx / c))) * 5.4 + 20, 1); const b = dx + dy < -0.8 ? '#b8ec8c' : dx + dy > 0.7 ? '#2c8470' : '#5cb87c'; return f < 0.1 ? '#1c5c54' : f < 0.34 ? mix(b, '#e4fcb4', 0.45) : f > 0.76 ? mix(b, '#1c5c54', 0.32) : b; }));
  for (let j = -4; j <= 5; j += 1) for (let i = -8; i <= 8; i += 1) { const v = j * 8; const c = Math.sqrt(Math.max(0, 1 - (v / 43) ** 2 * 0.92)); const a = (i + 0.24) / 5.4; if (Math.abs(a) > 1.15 || c < 0.5) continue; const x = 100 + Math.sin(a) * c * 46; const y = 61 + v; if (!clearOf(x, y, 28.6)) continue; for (const [dx, dy] of [[0, 0], [-1, -1], [1, -1], [0, 1.4], [-1.4, 0.4], [1.4, 0.4]] as Pt[]) p.dot(x + dx, y + dy, '#fff8d4'); }
  for (const [x, y, k, c] of [[78, 24, 1.8, '#ff6c9c'], [92, 18, 2, '#ffb43c'], [108, 18, 2, '#ff6c9c'], [122, 24, 1.8, '#ffb43c'], [100, 23, 1.6, '#ffffff']] as const) bloom(x, y, k, c);
  p.ink('#143c3c', (q) => q.oval(100, 62, 27, 21.4, '#fff0a4'));
  const rim = nook(p, ['#fbffc8', '#a8dc74', '#4c9864'], '#142430', '#143c3c', 4.4);
  return { ground: p, rim };
}

/* 83. Last light on the stubble, bales rolled up like cinnamon buns. */
export function hayBale(): World {
  const p = new Paint(); const r = rng('haybale');
  p.bands(0, 82, ['#8c84d4', '#c494cc', '#f4a8a8', '#ffc48c', '#ffe4a0'], 0.8);
  for (const [x, y, w] of [[36, 14, 34], [152, 20, 40], [80, 28, 26], [178, 40, 22]] as const) { p.oval(x, y, w, 2.6, '#ffd4c0'); p.oval(x + 8, y + 2.6, w * 0.6, 1.6, '#f08ca4'); }
  p.oval(164, 66, 15, 15, '#fff8cc'); p.poly([[-2, 76], [30, 66], [80, 74], [130, 68], [202, 76], [202, 86], [-2, 86]], '#a46c8c'); for (let i = 0; i < 22; i += 1) { const x = r() * W; p.oval(x, 74, 4 + r() * 4, 3 + r() * 4, '#8c5880'); }
  // Barn, far off, with a light on.
  p.ink('#4c1c34', (q) => { q.poly([[18, 78], [18, 60], [24, 52], [34, 48], [44, 52], [50, 60], [50, 78]], '#d44c4c'); q.poly([[14, 62], [22, 51], [34, 45], [46, 51], [54, 62], [49, 61], [43, 55], [34, 51], [25, 55], [19, 61]], '#fff0e0'); q.rect(29, 65, 39, 78, '#fff0e0'); q.rect(30.4, 66.4, 37.6, 78, '#a43444'); q.rect(31.6, 55, 36.4, 60, '#ffe07c'); q.rect(56, 50, 64, 78, '#dcd0dc'); q.oval(60, 50, 4, 4, '#b4a4c0'); });
  for (let y = 78; y < H; y += 0.5) for (let x = 0; x < W; x += 0.5) { const z = (y - 64) / 26; const u = (x - 60) / z; const f = mod(u, 9); const t = (Math.round(x * 2) * 7 + Math.round(y * 2) * 3) % 11; p.dot(x, y, f < 1.6 ? '#b8783c' : t === 0 ? '#fff0a4' : t < 3 ? '#d49c48' : y > 112 ? '#dca44c' : '#f0c060'); }
  const roll = (x: number, y: number, k: number): void => { p.poly([[x - k, y + k * 0.86], [x + k, y + k * 0.86], [x - k * 1.6, y + k * 1.3], [x - k * 3, y + k * 1.3]], '#b8783c'); p.ink('#5c2c2c', (q) => { q.poly([[x, y - k], [x + k * 1.1, y - k * 0.92], [x + k * 1.9, y], [x + k * 1.1, y + k * 0.92], [x, y + k]], (_, v) => (mod(v, 2.4) < 0.7 ? '#b47838' : '#d89c48')); q.oval(x, y, k, k, (dx, dy) => (mod(Math.hypot(dx, dy) * 3.4 + Math.atan2(dy, dx) / TAU, 1) < 0.3 ? '#c48840' : '#fcdc7c')); }); };
  roll(118, 84, 5); roll(76, 86, 6); roll(180, 90, 8); roll(20, 100, 11);
  // The big one, end on: a spiral you could follow with a finger.
  p.poly([[60, 106], [140, 106], [96, 126], [-2, 126], [-2, 118]], '#b8783c');
  p.ink('#4c2430', (q) => { q.poly([[100, 14], [128, 16], [150, 28], [164, 48], [168, 68], [162, 90], [148, 106], [126, 114], [100, 116]], (x, y) => (mod(y * 1.1 + Math.sin(x / 6), 3.4) < 1 ? '#a46830' : mod(x + y, 9) < 1 ? '#f0c060' : '#c88c40')); q.oval(100, 64, 52, 51, (dx, dy) => { const d = Math.hypot(dx, dy); const f = mod(d * 7 - Math.atan2(dy, dx) / TAU, 1); const n = Math.sin(Math.atan2(dy, dx) * 40 * d + d * 60) > 0.75; const b = dx + dy < -0.7 ? '#fff0a0' : dx + dy > 0.8 ? '#d09c4c' : '#f8d070'; return f < 0.16 ? '#94582c' : f < 0.34 ? mix(b, '#94582c', 0.3) : n ? mix(b, '#ffffff', 0.4) : b; }); });
  for (let i = 0; i < 70; i += 1) { const a = r() * TAU; const x = 100 + Math.cos(a) * 52; const y = 64 + Math.sin(a) * 51; const b = a + (r() - 0.5) * 1.6; p.stroke([[x, y], [x + Math.cos(b) * 5, y + Math.sin(b) * 4]], 0.8, i % 2 ? '#fff0a0' : '#c48840'); }
  p.ink('#4c2430', (q) => q.oval(100, 62, 27, 21.4, '#fff0a8'));
  const rim = nook(p, ['#fffad0', '#ecbc54', '#a8703c'], '#201028', '#4c2430', 4);
  p.ink('#4c2430', (q) => { q.stroke([[178, 122], [160, 60]], 1.8, '#b47850'); for (const d of [-4, 0, 4]) q.stroke([[161 + d * 0.4, 62], [159 + d, 58], [156 + d, 46]], 1.1, '#c4c4d8'); });
  for (const [x, y] of [[86, 12], [112, 10]] as Pt[]) p.ink('#2c1c34', (q) => { q.oval(x, y, 3.6, 3, '#4c3c5c'); q.oval(x + 2.6, y - 2.6, 2, 1.9, '#4c3c5c'); q.poly([[x + 4.4, y - 3], [x + 7, y - 2.2], [x + 4.4, y - 1.6]], '#ffb43c'); q.poly([[x - 3, y], [x - 7, y + 1], [x - 3, y + 2]], '#4c3c5c'); });
  for (let i = 0; i < 24; i += 1) { const x = r() * W; const y = 20 + r() * 100; if (clearOf(x, y, 54)) star(p, x, y, '#fff8cc', i % 2 === 0); }
  return { ground: p, rim };
}

/* 84. Out on top, where the pods split and the cotton gets away. */
export function kapok(): World {
  const p = new Paint(); const r = rng('kapok');
  p.bands(0, 92, ['#2c94c4', '#48b4d4', '#7cd4dc', '#b4ecdc', '#f4fce0'], 0.8);
  for (const [y, c, k] of [[88, '#b4e4d0', 10], [96, '#84ccac', 13], [106, '#54ac84', 17], [120, '#348c70', 21]] as const) { for (let i = 0; i < 15; i += 1) { const x = (i + r() * 0.8) * 14.4; p.oval(x, y + r() * 4, k, k * 0.6, c); p.oval(x - k * 0.2, y - k * 0.2, k * 0.6, k * 0.24, mix(c, '#f4ffb4', 0.35)); } p.rect(0, y + 5, W, H, c); if (y < 110) p.glow((x, v) => (Math.abs(v - y - 5) < 5 ? 0.4 : 0), '#f4ffec'); }
  // Bare limbs crossing the sky, hung with pods.
  const limb = (pts: readonly Pt[], w: number): void => { p.ink('#2c2438', (q) => { q.stroke(pts, w, '#a48c84', w * 0.4); q.stroke(pts.map(([x, y]): Pt => [x, y - w * 0.22]), w * 0.34, '#d8c4ac', 0.6); }); for (let i = 1; i < pts.length; i += 1) { const [x, y] = pts[i] as Pt; for (const s of [-1, 1]) p.ink('#2c2438', (q) => q.poly([[x + s * 1, y - s * w * 0.3], [x + s * 2.4, y - w * 0.5 - 3], [x + s * 3.6, y - w * 0.3]], '#d8c4ac')); } };
  limb([[-6, 104], [20, 70], [40, 36], [66, 16], [100, 8], [136, 10]], 9); limb([[40, 36], [26, 20], [6, 12]], 5); limb([[206, 60], [178, 40], [150, 20], [120, 6]], 6); limb([[178, 40], [182, 20], [196, 4]], 4); limb([[20, 70], [6, 58]], 4);
  const leaves = (x: number, y: number, k: number): void => p.ink('#144c44', (q) => { for (let i = 0; i < 7; i += 1) { const a = 0.1 + (i / 6) * 2.94; const c = Math.cos(a); const s = Math.sin(a); q.poly([[x, y], [x + c * 7 * k - s * 2.4 * k, y + s * 7 * k + c * 2.4 * k], [x + c * 14 * k, y + s * 14 * k], [x + c * 7 * k + s * 2.4 * k, y + s * 7 * k - c * 2.4 * k]], i % 2 ? '#8cd46c' : '#4ca86c'); } });
  leaves(8, 12, 1.1); leaves(30, 24, 0.8); leaves(66, 14, 0.9); leaves(148, 18, 0.9); leaves(194, 6, 1.1); leaves(182, 40, 0.8); leaves(4, 60, 0.9);
  const pod = (x: number, y: number, k: number, open: boolean): void => { p.ink('#2c2438', (q) => { q.stroke([[x, y - 18 * k], [x, y - 10 * k]], 1.2, '#a48c84'); q.oval(x, y, 6 * k, 11 * k, (dx, dy) => (dx + dy < -0.6 ? '#dcb084' : dx > 0.4 ? '#84584c' : '#b4805c')); }); if (open) p.ink('#a4a4bc', (q) => { for (const [dx, dy, s] of [[0, -4, 3.4], [-1, 0, 3.8], [1.4, 3, 3.4], [0, 6, 2.6]] as const) q.ball(x + dx * k, y + dy * k, s * k, s * k, '#ffffff', '#fffaf0', '#dcd4dc'); }); };
  pod(28, 62, 0.8, true); pod(46, 58, 0.7, false); pod(168, 64, 0.9, true); pod(186, 70, 0.7, false); pod(8, 88, 0.7, true);
  // The nook: one enormous pod, burst along the seam.
  p.ink('#2c2438', (q) => { q.stroke([[100, 6], [100, 18]], 4, '#a48c84'); q.poly([[100, 14], [124, 22], [142, 42], [148, 66], [140, 92], [122, 110], [100, 120], [78, 110], [60, 92], [52, 66], [58, 42], [76, 22]], (x, y) => { const s = Math.sin((x - 100) * 0.42 * (1 + Math.abs(y - 66) * 0.008)); return x < 74 ? (s > 0.7 ? '#fcd8a8' : '#dcac80') : x > 128 ? '#7c5048' : s > 0.8 ? '#8c5c4c' : '#b47c5c'; }); });
  p.ink('#8c8cac', (q) => { for (const [i, [u, v]] of [...ring(100, 65, 36, 34, 17), ...ring(100, 64, 30, 26, 13, 0.2)].entries()) q.ball(u, v, 8.4 + (i % 3), 7.6 + (i % 2), '#ffffff', i % 2 ? '#fffcf4' : '#f8f4fc', '#d4d0e4'); q.oval(100, 64, 32, 28, '#fffcf4'); });
  p.ink('#8c8cac', (q) => q.oval(100, 62, 26, 20.6, '#fff0d4'));
  const rim = nook(p, ['#ffffff', '#fcf4f4', '#c0b8d4'], '#1c1830', '#5c5474', 4.8);
  for (let i = 0; i < 30; i += 1) { const x = r() * W; const y = 10 + r() * 112; if (!clearOf(x, y, 52)) continue; p.oval(x, y, 1.5, 1.3, '#ffffff'); if (i % 3 === 0) { p.stroke([[x, y], [x + 2, y + 3]], 0.5, '#ffffff'); p.dot(x + 2, y + 3, '#5c4444'); } }
  for (const [x, y, s, c, d] of [[164, 98, 1, '#ff5c54', '#ffd44c'], [34, 104, -1, '#3c84e4', '#ffd44c']] as const) p.ink('#2c1c38', (q) => { q.poly([[x, y], [x - s * 8, y - 12], [x - s * 16, y - 12], [x - s * 7, y + 1]], c); q.poly([[x - s * 9, y - 9], [x - s * 16, y - 12], [x - s * 9, y - 4]], d); q.poly([[x + s * 1, y - 1], [x + s * 4, y - 11], [x + s * 11, y - 13], [x + s * 6, y]], c); q.oval(x, y, 6, 2.8, c); q.oval(x + s * 6, y - 1, 2.8, 2.6, c); q.oval(x + s * 8.4, y, 1.4, 1.6, '#fff4dc'); q.poly([[x - s * 5, y - 1], [x - s * 17, y + 5], [x - s * 5, y + 2]], c); });
  return { ground: p, rim };
}
