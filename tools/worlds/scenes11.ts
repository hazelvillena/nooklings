/** Batch eleven: the eleventh place from each of the twelve kinds of world. */
import { nook, star, type Pt, type World } from './scenes';
import { H, mix, Paint, rng, W } from './paint';

const TAU = Math.PI * 2;
const ring = (cx: number, cy: number, rx: number, ry: number, n: number, off = 0): Pt[] => Array.from({ length: n }, (_, i): Pt => { const a = (i / n) * TAU + off; return [cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]; });
const mod = (a: number, b: number): number => ((a % b) + b) % b;
const clearOf = (x: number, y: number, k = 30): boolean => Math.hypot(x - 100, y - 62) > k;
const curve = (a: Pt, b: Pt, c: Pt, n = 14): Pt[] => Array.from({ length: n + 1 }, (_, i): Pt => { const t = i / n; const u = 1 - t; return [u * u * a[0] + 2 * u * t * b[0] + t * t * c[0], u * u * a[1] + 2 * u * t * b[1] + t * t * c[1]]; });


/* 121. Left on a ledge in 1911. Fully occupied since 1912. */
export function deepTrench(): World {
  const p = new Paint(); const r = rng('deeptrench');
  p.bands(0, H, ['#14346c', '#10285c', '#0c1c48', '#0a1438', '#080e2c'], 2);
  for (const s of [-1, 1]) for (const [k, c, d] of [[1, '#14305c', '#10264c'], [1.32, '#1c3c6c', '#142c54']] as const) { const X = (v: number): number => 100 + s * v * k; p.poly([[X(46), -2], [X(56), 20], [X(50), 38], [X(62), 58], [X(54), 80], [X(66), 104], [X(60), 130], [X(120), 130], [X(120), -2]], (x, y) => (mod(y + Math.sin(x / 6) * 3, 13) < 5 ? d : c)); }
  for (let i = 0; i < 60; i += 1) p.dot(r() * W, r() * H, i % 3 ? '#4c7cac' : '#a4e4f4');
  // Lamps with teeth, passing politely.
  const angler = (x: number, y: number, k: number, s: number): void => { const lx = x + s * 15 * k; const ly = y - 13 * k; p.glow((u, v) => Math.max(0, 0.62 - Math.hypot(u - lx, v - ly) / (22 * k)), '#8cf4dc'); p.ink('#080c24', (q) => { q.poly([[x - s * 8 * k, y], [x - s * 16 * k, y - 6 * k], [x - s * 14 * k, y + 5 * k]], '#4c4c84'); q.oval(x, y, 11 * k, 8.6 * k, (dx, dy) => (dx + dy < -0.5 ? '#7c78b4' : dx + dy > 0.7 ? '#34346c' : '#545494')); q.stroke(curve([x + s * 2 * k, y - 7 * k], [x + s * 6 * k, y - 20 * k], [lx, ly]), 1.2 * k, '#7c78b4'); q.oval(lx, ly, 2.4 * k, 2.4 * k, '#e4fff4'); q.poly([[x + s * 2 * k, y + 1 * k], [x + s * 11 * k, y - 1 * k], [x + s * 8 * k, y + 5 * k]], '#1c1838'); q.oval(x + s * 4 * k, y - 3 * k, 1.8 * k, 1.8 * k, '#ffffff'); q.oval(x + s * 4.4 * k, y - 3 * k, 0.9 * k, 0.9 * k, '#1d1a24'); }); for (const d of [4, 6.6, 9]) p.poly([[x + s * d * k, y + 0.4 * k], [x + s * (d + 1.6) * k, y + 0.2 * k], [x + s * (d + 0.8) * k, y + 2.6 * k]], '#ffffff'); };
  angler(24, 34, 1.1, 1); angler(180, 62, 0.8, -1);
  p.poly([[-2, 112], [40, 104], [100, 110], [160, 103], [202, 110], [202, 130], [-2, 130]], (x, y) => (Math.sin(x / 7 + y / 2) > 0.6 ? '#2c4474' : '#1c3060'));
  // The helmet: bonnet, breastplate, side lights, an air hose going nowhere.
  p.ink('#1c1430', (q) => q.stroke([...curve([146, 40], [184, 26], [178, 74]), ...curve([178, 74], [172, 112], [198, 118])], 5, '#a4584c'));
  p.oval(100, 119, 66, 6, '#0c1840');
  const brass = (x: number, y: number, cx: number, w: number): string => { const t = (x - cx) / w + (y - 62) / 160; return t < -0.62 ? '#fff0b4' : t < -0.2 ? '#f4c464' : t < 0.42 ? '#dc9c44' : t < 0.76 ? '#b87038' : '#844838'; };
  p.ink('#1c1430', (q) => { q.poly([[62, 92], [138, 92], [156, 104], [162, 118], [38, 118], [44, 104]], (x, y) => (y < 95 ? '#fff0b4' : brass(x, y, 100, 60))); for (const x of [50, 68, 86, 114, 132, 150]) q.oval(x, 111, 2.4, 2.4, '#fff0b4'); q.oval(100, 57, 52, 48, (dx, dy) => brass(100 + dx * 52, 57 + dy * 48, 100, 52)); q.rect(56, 90, 144, 98, '#f4c464'); q.oval(100, 8, 11, 5, '#dc9c44'); });
  for (const s of [-1, 1]) p.ink('#1c1430', (q) => { const x = 100 + s * 46; q.oval(x, 56, 7, 11, '#f4c464'); q.oval(x, 56, 4.6, 8, '#3c6c8c'); q.stroke([[x, 48], [x, 64]], 1, '#f4c464'); q.stroke([[x - 4, 56], [x + 4, 56]], 1, '#f4c464'); });
  p.ink('#1c1430', (q) => { q.oval(100, 62, 34, 28, '#f4c464'); q.oval(100, 62, 28, 22.4, '#fff0c4'); }); for (const [u, v] of ring(100, 62, 31, 25.2, 12, 0.26)) p.ink('#1c1430', (q) => q.oval(u, v, 1.7, 1.7, '#fff8d4'));
  const rim = nook(p, ['#fff8d4', '#ecb454', '#9c5c3c'], '#080c20', '#1c1430', 4.2, true);
  p.poly([[64, 24], [74, 14], [90, 12], [82, 18], [70, 28]], '#74c4a4'); p.poly([[118, 92], [130, 90], [140, 97], [130, 98]], '#74c4a4');
  for (const [x, y, c] of [[20, 122, '#fc7ca4'], [32, 126, '#fc7ca4'], [172, 124, '#b48cfc'], [184, 121, '#b48cfc'], [56, 126, '#5ce4d4']] as const) { p.glow((u, v) => Math.max(0, 0.4 - Math.hypot(u - x, v - y + 5) / 26), c); p.ink('#0c1030', (q) => { for (let i = -2; i <= 2; i += 1) q.stroke(curve([x, y + 4], [x + i * 2, y - 6], [x + i * 4, y - 11 + Math.abs(i) * 2]), 1.8, c, 1); }); }
  return { ground: p, rim };
}

/* 122. Above the weather, folded once along each wing. */
export function cloudDeck(): World {
  const p = new Paint(); const r = rng('clouddeck');
  p.bands(0, 92, ['#4c4c9c', '#7c5cac', '#b46cac', '#ec8c9c', '#ffb48c', '#ffdc9c'], 0.8); p.oval(148, 78, 24, 24, '#fff4c4'); p.glow((x, y) => Math.max(0, 0.4 - Math.hypot(x - 148, y - 78) / 120), '#fff0b4');
  for (let i = 0; i < 26; i += 1) star(p, r() * W, r() * 30, '#fff0f4', i % 6 === 0);
  for (let row = 0; row < 6; row += 1) { const y = 80 + row * 9; const k = 6 + row * 2.6; const [c, l] = ([['#f4a4a4', '#ffd0b4'], ['#e494ac', '#ffc4bc'], ['#d08cb8', '#ffbcc4'], ['#b884c0', '#fcb4d0'], ['#a07cc4', '#ecacd8'], ['#8874c4', '#d8a8e0']] as const)[row] as readonly [string, string]; for (let i = 0; i < 24; i += 1) { const x = i * k * 1.7 - 8 + row * 5; if (x > 214) break; const e = Math.sin(i * 1.9 + row) * 3; p.oval(x, y + e + 6, k * 1.3, k, c); } for (let i = 0; i < 24; i += 1) { const x = i * k * 1.7 - 8 + row * 5; if (x > 214) break; const e = Math.sin(i * 1.9 + row) * 3; p.oval(x + k * 0.2, y + e + 4, k * 0.9, k * 0.56, l); } p.rect(0, y + 10, W, y + 20, c); }
  // One sheet of paper, enormous.
  const f = (pts: readonly Pt[], c: string): void => p.ink('#4c2c5c', (q) => q.poly(pts, (x, y) => (Math.sin((x + y) * 1.3) > 0.985 ? mix(c, '#ffffff', 0.3) : c)));
  p.oval(100, 116, 46, 5, '#8c6cb4');
  f([[70, 66], [28, 96], [6, 122], [44, 106], [84, 88]], '#ec9ca4'); f([[70, 66], [28, 96], [6, 122], [58, 78]], '#ffd4cc');
  f([[66, 40], [40, 6], [6, -2], [20, 24], [54, 66]], '#f4b4b4'); f([[66, 40], [40, 6], [6, -2], [44, 34]], '#fff0e8');
  f([[134, 40], [160, 4], [196, -2], [180, 26], [146, 66]], '#e08c9c'); f([[134, 40], [160, 4], [196, -2], [156, 34]], '#ffdcd4');
  f([[130, 70], [162, 88], [176, 62], [184, 34], [190, 52], [182, 82], [166, 108], [120, 94]], '#f4a8ac'); f([[130, 70], [162, 88], [176, 62], [184, 34], [178, 66], [165, 97]], '#ffe4dc'); f([[184, 34], [198, 45], [190, 49]], '#fc6c74');
  f([[100, 12], [146, 58], [100, 116], [54, 58]], '#ffece4'); f([[100, 12], [146, 58], [100, 116]], '#f8c4bc'); f([[54, 58], [100, 116], [100, 92]], '#fff8f0'); f([[146, 58], [100, 116], [100, 92]], '#e89ca0');
  for (const [x, y] of [[84, 30], [116, 32], [74, 44], [128, 46], [88, 96], [112, 96], [30, 10], [168, 12]] as Pt[]) for (let i = 0; i < 5; i += 1) { const a = (i / 5) * TAU; p.oval(x + Math.cos(a) * 1.8, y + Math.sin(a) * 1.8, 1.3, 1.3, '#fc7c84'); }
  p.ink('#4c2c5c', (q) => q.oval(100, 62, 28, 22.4, '#fffaf4'));
  const rim = nook(p, ['#ffffff', '#fcb8b4', '#c46c8c'], '#1c1034', '#4c2c5c', 4.2, true);
  for (const [x, y, k] of [[22, 58, 1], [34, 66, 0.7], [164, 116, 0.8]] as const) p.ink('#4c2c5c', (q) => { q.poly([[x, y], [x - 7 * k, y - 6 * k], [x - 2 * k, y + 2 * k]], '#ffffff'); q.poly([[x, y], [x + 7 * k, y - 6 * k], [x + 2 * k, y + 2 * k]], '#ffc4bc'); });
  return { ground: p, rim };
}

/* 123. Under the old birch, behind the foxgloves, ring twice. */
export function foxDen(): World {
  const p = new Paint(); const r = rng('foxden');
  p.bands(0, 92, ['#34547c', '#4c7c94', '#7ca89c', '#c4d0a0', '#f4e4a4'], 1); p.oval(46, 44, 13, 13, '#fff8d4');
  for (let i = 0; i < 18; i += 1) { const x = i * 12 + r() * 5; const w = 1.6 + r() * 2.4; p.rect(x, 0, x + w, 84, i % 2 ? '#5c8c8c' : '#74a494'); }
  p.poly([[-2, 80], [40, 66], [100, 58], [160, 66], [202, 80], [202, 130], [-2, 130]], (x, y) => { const n = Math.sin(x / 6 + y / 5) + Math.sin(y / 4 - x / 12); return n > 1 ? '#8cbc5c' : n < -1.1 ? '#447c4c' : '#649c54'; });
  // Birch trunk splitting into a doorway of roots.
  const bark = (x: number, y: number): string => { const l = Math.sin(y * 0.9 + Math.sin(x / 5) * 1.6) * Math.sin(x * 0.37 + y * 0.11); return x < 76 - (y - 40) * 0.18 ? '#ffffff' : l > 0.72 ? '#4c4454' : x > 120 + (y - 40) * 0.2 ? '#b4a4a8' : '#ece4dc'; };
  p.ink('#2c2434', (q) => { q.poly([[70, -4], [130, -4], [132, 18], [142, 36], [154, 62], [166, 90], [190, 112], [168, 114], [150, 106], [146, 122], [130, 118], [122, 104], [78, 104], [70, 118], [54, 122], [50, 106], [32, 114], [10, 112], [34, 90], [46, 62], [58, 36], [68, 18]], bark); });
  for (const s of [-1, 1]) p.ink('#2c2434', (q) => { q.stroke(curve([100 + s * 34, 40], [100 + s * 44, 80], [100 + s * 66, 104]), 3, '#8c8088', 1.4); });
  p.ink('#2c2434', (q) => q.poly([[62, 74], [70, 52], [84, 38], [100, 34], [116, 38], [130, 52], [138, 74], [134, 100], [100, 108], [66, 100]], (x, y) => (Math.sin(x * 1.1 + y * 1.9) > 0.9 ? '#a47454' : x + y < 134 ? '#7c5444' : '#94644c')));
  p.ink('#2c2434', (q) => q.oval(100, 62, 28, 22.4, '#f4d4a4'));
  const rim = nook(p, ['#fff0c8', '#d89c64', '#8c5448'], '#1c101c', '#2c2434', 4.4, true);
  const glove = (x: number, y: number, h: number, k: number, c: readonly [string, string, string]): void => { p.ink('#1c3c34', (q) => { q.stroke([[x, y], [x + 1, y - h]], 1.8 * k, '#7cb45c'); q.oval(x - 6 * k, y - 2, 7 * k, 2.6 * k, '#5c9c4c'); q.oval(x + 6 * k, y - 3, 7 * k, 2.6 * k, '#8cc464'); }); const n = Math.floor(h / (5.4 * k)); for (let i = n; i > 0; i -= 1) { const t = i / n; const v = y - 10 * k - (h - 10 * k) * t; const e = (1.2 - t * 0.75) * k; for (const s of i % 2 ? [-1, 1] : [1, -1]) p.ink('#4c1c4c', (q) => { q.poly([[x, v], [x + s * 5 * e, v - 1.6 * e], [x + s * 9 * e, v + 4 * e], [x + s * 6 * e, v + 7 * e], [x + s * 1 * e, v + 4 * e]], s < 0 ? c[0] : c[1]); q.oval(x + s * 7.6 * e, v + 5.4 * e, 2.4 * e, 1.6 * e, c[2]); }); } };
  const pink = ['#ff9cc4', '#ec6ca4', '#fff0f4'] as const; const lil = ['#d4acfc', '#a47ce0', '#fff4ff'] as const;
  glove(22, 128, 74, 1.1, pink); glove(178, 128, 82, 1.1, lil); glove(40, 130, 48, 0.9, lil); glove(160, 130, 50, 0.9, pink); glove(6, 130, 50, 0.9, lil); glove(195, 130, 54, 0.9, pink);
  p.ink('#2c2434', (q) => { q.rect(84, 112, 116, 120, '#e4845c'); for (let i = 0; i < 7; i += 1) q.rect(82 + i * 5, 120, 84 + i * 5, 123, '#f4bc74'); }); for (const x of [92, 100, 108]) p.oval(x, 116, 1.6, 1.6, '#ffe4a4');
  for (let i = 0; i < 16; i += 1) { const x = r() * W; const y = 20 + r() * 80; if (clearOf(x, y, 36)) { p.glow((u, v) => (Math.hypot(u - x, v - y) < 2.6 ? 0.4 : 0), '#fff48c'); p.dot(x, y, '#fffcd4'); } }
  return { ground: p, rim };
}

/* 124. Forty-one steps, no handrail, excellent landings. */
export function mushroomStairs(): World {
  const p = new Paint(); const r = rng('mushroomstairs');
  p.bands(0, H, ['#cce49c', '#a4d494', '#7cbc8c', '#5ca084', '#447c74'], 1.4); for (const [x, w, c] of [[14, 7, '#74ac84'], [32, 4, '#8cc08c'], [172, 5, '#8cc08c'], [190, 8, '#74ac84']] as const) p.rect(x - w, 0, x + w, H, c);
  for (let i = 0; i < 30; i += 1) p.oval(r() * W, r() * 22, 8, 3 + r() * 3, i % 2 ? '#b4dc84' : '#94cc80');
  // One vast trunk filling the middle.
  p.ink('#34203c', (q) => q.poly([[46, -4], [154, -4], [150, 40], [152, 84], [164, 130], [36, 130], [48, 84], [50, 40]], (x, y) => { const g = Math.sin(x * 0.42 + Math.sin(y / 13 + x / 30) * 1.5); return x < 60 ? '#e4b48c' : x > 138 ? '#744858' : g > 0.72 ? '#7c5054' : g < -0.8 ? '#c48c70' : '#a87064'; }));
  for (let i = 0; i < 40; i += 1) { const x = 52 + r() * 40; const y = r() * 128; if (clearOf(x, y, 34)) p.oval(x, y, 3 + r() * 3, 1.4 + r(), i % 2 ? '#94c46c' : '#b4dc7c'); }
  // Shelves climb left to right, wrap behind, and come round again.
  const cap = (x: number, y: number, k: number, i: number): void => { const c = ([['#ffd49c', '#f49c5c', '#fff4dc'], ['#ffb4a4', '#ec6c64', '#fff0e4'], ['#fff0b4', '#f4c45c', '#fffae4']] as const)[mod(i, 3)] as readonly [string, string, string]; p.oval(x + 1, y + 6 * k, 12 * k, 2.6 * k, '#5c3c4c'); p.ink('#34203c', (q) => { q.oval(x, y + 2.4 * k, 13 * k, 4.6 * k, c[2]); q.oval(x, y, 14 * k, 5 * k, (dx, dy) => { const d = Math.hypot(dx, dy); return d > 0.82 ? c[2] : d > 0.55 ? c[0] : c[1]; }); }); for (let j = -4; j <= 4; j += 1) p.stroke([[x + j * 2.6 * k, y + 4.8 * k], [x + j * 2.4 * k, y + 6.4 * k]], 0.5, '#d4a894'); };
  const steps: [number, number, number][] = [[50, 118, 1.15], [72, 111, 1.1], [94, 105, 1.05], [116, 99, 1.02], [137, 91, 1], [152, 80, 0.9], [48, 58, 0.85], [48, 78, 0.6], [56, 34, 0.86], [74, 27, 0.85], [92, 21, 0.82], [110, 15, 0.8], [128, 9, 0.78], [146, 3, 0.75]];
  p.ink('#34203c', (q) => { q.oval(100, 62, 32, 26.4, '#7c5054'); q.oval(100, 62, 28, 22.4, '#ffe8c0'); });
  const rim = nook(p, ['#fff0d0', '#dca47c', '#8c5458'], '#1c101c', '#34203c', 4.4, true);
  steps.forEach(([x, y, k], i) => cap(x, y, k, i));
  for (const [x, y] of [[94, 100], [137, 86], [56, 29.6], [110, 10.6]] as Pt[]) { p.glow((u, v) => Math.max(0, 0.5 - Math.hypot(u - x, v - y + 5) / 18), '#ffe88c'); p.ink('#34203c', (q) => { q.rect(x - 0.6, y - 4, x + 0.6, y + 1, '#ac7c5c'); q.oval(x, y - 6, 2.6, 2.8, '#fff8b4'); }); }
  p.ink('#2c5c4c', (q) => { for (const [x, s] of [[6, 1], [194, -1], [26, 1], [176, -1]] as const) for (let i = 0; i < 5; i += 1) q.stroke(curve([x, 132], [x + s * i * 3, 108 - i], [x + s * (i * 7 - 6), 112 + i * 2]), 2.2, i % 2 ? '#b4e07c' : '#7cc06c', 0.8); });
  return { ground: p, rim };
}

/* 125. Water comes down. Beavers put it back up. */
export function beaverDam(): World {
  const p = new Paint(); const r = rng('beaverdam');
  p.bands(0, 34, ['#a4d8ec', '#c8e8ec', '#ecf4dc'], 0.4); for (let i = 0; i < 26; i += 1) { const x = i * 8.4 - 4; const h = 12 + r() * 14; p.poly([[x - 5, 30], [x, 30 - h], [x + 5, 30]], i % 2 ? '#5c9484' : '#74ac90'); }
  p.bands(26, H, ['#8cd4dc', '#64bccc', '#4ca4bc', '#3c8cac'], 0.8); for (let i = 0; i < 46; i += 1) { const x = r() * W; const y = 28 + r() * 98; p.stroke([[x, y], [x + 8, y]], 0.8, i % 2 ? '#d4f8f4' : '#3c8cac'); }
  const end = (x: number, y: number, k: number, i: number): void => p.ink('#38242c', (q) => { q.oval(x, y, k, k, i % 2 ? '#8c5c4c' : '#a4705c'); q.oval(x, y, k * 0.82, k * 0.82, (dx, dy) => (Math.sin(Math.hypot(dx, dy) * k * 1.7) > 0.5 ? '#d4a06c' : '#f4d09c')); });
  // Three terraces: long poles laid across, water slipping over.
  const wall = (y: number, h: number, x0: number, x1: number): void => { p.ink('#38242c', (q) => { for (let v = y; v < y + h; v += 4.4) for (let x = x0 - r() * 14; x < x1; ) { const l = 22 + r() * 34; const d = (r() - 0.5) * 3; q.stroke([[x, v], [Math.min(x1 + 4, x + l), v + d]], 4.4, ['#b47c5c', '#94644c', '#cc9c74', '#7c5448'][Math.floor(r() * 4)] as string); x += l + 1; } }); };
  const spill = (x: number, y: number, w: number, h: number): void => { p.ink('#2c6c8c', (q) => q.poly([[x - w, y], [x + w, y], [x + w + 1, y + h], [x - w - 1, y + h]], (u, v) => (mod(u + Math.sin(v / 4), 3.4) < 1.3 ? '#ffffff' : '#a4e8f0'))); for (let i = 0; i < 8; i += 1) p.oval(x - w - 2 + r() * (w * 2 + 4), y + h + 1, 2.2, 1.6, '#ffffff'); };
  wall(30, 12, 0, W); spill(24, 28, 7, 16); spill(172, 28, 6, 16);
  wall(56, 18, 0, 62); wall(56, 18, 138, W); spill(12, 54, 5, 22); spill(184, 54, 7, 22);
  wall(90, 26, 0, W); spill(34, 88, 9, 30); spill(166, 88, 8, 30);
  // The stack of log ends, one grand slice among them.
  for (const [i, [x, y, k]] of ([[60, 96, 10], [140, 97, 10], [78, 107, 9], [122, 107, 9], [100, 112, 9], [50, 78, 9], [151, 78, 9], [48, 60, 8], [152, 60, 8], [56, 43, 8], [144, 43, 8], [68, 29, 7], [132, 29, 7], [84, 20, 7], [116, 20, 7], [100, 15, 7]] as const).entries()) end(x, y, k, i);
  p.ink('#38242c', (q) => { q.oval(100, 62, 46, 43, (dx, dy) => (dx + dy < -0.6 ? '#c48c6c' : dx + dy > 0.7 ? '#6c444c' : '#94644c')); q.oval(100, 62, 41, 38, (dx, dy) => { const d = Math.hypot(dx, dy); const a = Math.atan2(dy, dx); return Math.abs(Math.sin(a * 4.5 + 0.6)) < 0.03 && d > 0.76 ? '#94644c' : Math.sin(d * 44 + Math.sin(a * 3) * 0.8) > 0.5 ? '#dcac74' : '#fcdca8'; }); });
  p.ink('#38242c', (q) => q.oval(100, 62, 27.4, 21.8, '#fff0d0'));
  const rim = nook(p, ['#fff4dc', '#e4b47c', '#94644c'], '#1c1018', '#38242c', 4.4, true);
  for (const [x, y, a] of [[70, 122, 0.3], [128, 124, -0.2], [96, 126, 0.1]] as const) p.ink('#38242c', (q) => { q.stroke([[x, y], [x + Math.cos(a) * 22, y - Math.sin(a) * 12]], 2.6, '#cc9c74'); q.oval(x + Math.cos(a) * 16, y - Math.sin(a) * 9 - 3, 3.4, 1.9, '#8ccc64'); });
  return { ground: p, rim };
}

/* 126. Mind the doors. Next stop, the good powder. */
export function skiSlope(): World {
  const p = new Paint(); const r = rng('skislope');
  p.bands(0, 94, ['#3c84d4', '#5ca4e4', '#8cc8f0', '#c8e8f8'], 0.6);
  const peak = (x: number, y: number, w: number, h: number): void => p.poly([[x - w, y], [x - w * 0.42, y - h * 0.58], [x - w * 0.3, y - h * 0.5], [x, y - h], [x + w * 0.28, y - h * 0.62], [x + w * 0.42, y - h * 0.68], [x + w, y]], (u, v) => { const lit = u < x + (v - y + h) * 0.16 + Math.sin(v / 3) * 2; return lit ? '#ffffff' : v > y - h * 0.4 && Math.sin(u / 3 + v / 4) > 0.4 ? '#7c94c4' : '#a4bce4'; }); peak(40, 78, 60, 62); peak(160, 78, 64, 56); peak(104, 78, 44, 40);
  p.poly([[-2, 70], [60, 78], [120, 88], [202, 74], [202, 130], [-2, 130]], (x, y) => (y > 104 + Math.sin(x / 22) * 6 ? '#ffffff' : '#ecf4ff')); 
  for (const [a, b, c] of [[[168, 78], [96, 96], [140, 130]], [[30, 78], [70, 100], [20, 130]]] as const) for (const d of [0, 3]) p.stroke(curve([a[0] + d, a[1]], [b[0] + d, b[1]], [c[0] + d * 1.6, c[1]], 30), 0.9, '#a4bce4');
  const tree = (x: number, y: number, k: number): void => { p.oval(x + 4 * k, y, 8 * k, 1.8 * k, '#c4d4f4'); p.ink('#1c3454', (q) => { q.rect(x - 1.2 * k, y - 4 * k, x + 1.2 * k, y, '#7c5454'); for (let i = 0; i < 3; i += 1) { q.poly([[x - (9 - i * 2) * k, y - (3 + i * 7) * k], [x, y - (15 + i * 7) * k], [x + (9 - i * 2) * k, y - (3 + i * 7) * k]], '#3c7c7c'); q.poly([[x - (4.6 - i) * k, y - (9 + i * 7) * k], [x, y - (15 + i * 7) * k], [x + (4.6 - i) * k, y - (9 + i * 7) * k]], '#ffffff'); } }); };
  for (const [x, y, k] of [[10, 96, 0.8], [26, 104, 1], [190, 98, 0.9], [176, 112, 1.2], [8, 124, 1.3], [44, 116, 0.8]] as const) tree(x, y, k);
  const skier = (x: number, y: number, c: string, s: number): void => p.ink('#2c2444', (q) => { q.stroke([[x - 6, y + 1 - s], [x + 6, y + 1 + s]], 1.2, '#ffd45c'); q.oval(x, y - 4, 2.4, 3.6, c); q.oval(x + s, y - 9, 2.2, 2.2, '#ffe0c4'); q.poly([[x + s - 2.4, y - 10], [x + s, y - 14], [x + s + 2.4, y - 10]], c); }); skier(150, 118, '#ff7c5c', 1); skier(36, 90, '#ac7ce4', -1);
  // Cable, pylons, small cabins, and ours.
  p.ink('#2c3454', (q) => { q.poly([[186, 78], [190, 14], [194, 14], [197, 78]], '#94a4c4'); q.rect(178, 12, 204, 16, '#6c7ca4'); }); p.stroke([[-2, 20], [100, 3], [202, 13]], 1.4, '#2c3454');
  for (const [x, y, c] of [[20, 17, '#5cc4b4'], [166, 10, '#ffc44c']] as const) p.ink('#2c2444', (q) => { q.stroke([[x, y - 1], [x, y + 6]], 1, '#94a4c4'); q.poly([[x - 8, y + 9], [x - 6, y + 6], [x + 6, y + 6], [x + 8, y + 9], [x + 7, y + 19], [x - 7, y + 19]], c); q.rect(x - 5, y + 9, x + 5, y + 14, '#d4f0fc'); });
  p.ink('#38183c', (q) => { q.stroke([[100, 2], [100, 18]], 3.4, '#94a4c4'); q.stroke([[88, 4], [112, 2]], 3, '#6c7ca4'); q.rect(80, 14, 120, 20, '#94a4c4'); });
  p.ink('#38183c', (q) => { const b: Pt[] = [[68, 18], [132, 18], [146, 28], [152, 50], [150, 84], [140, 104], [60, 104], [50, 84], [48, 50], [54, 28]]; q.poly(b, (x, y) => (y < 24 ? '#ffb4a4' : y > 88 && y < 92 ? '#ffffff' : y > 92 ? '#b42c50' : x < 58 ? '#ff9c8c' : x > 140 ? '#b42c50' : '#ec4c5c')); q.rect(62, 104, 138, 108, '#6c7ca4'); });
  p.ink('#38183c', (q) => { q.poly([[54, 40], [64, 36], [64, 74], [54, 72]], '#c4ecfc'); q.poly([[146, 40], [136, 36], [136, 74], [146, 72]], '#8cc8ec'); }); p.stroke([[57, 46], [61, 58]], 1.4, '#ffffff'); p.ink('#38183c', (q) => { for (const [x, c] of [[52, '#5cc4b4'], [57, '#ffc44c']] as const) q.stroke([[x - 4, 106], [x - 6, 66]], 2, c); });
  p.ink('#38183c', (q) => { q.oval(100, 62, 32, 26.4, '#ffffff'); q.oval(100, 62, 28, 22.4, '#ffe4dc'); });
  const rim = nook(p, ['#ffffff', '#fc9c94', '#b43c5c'], '#180c24', '#38183c', 4.4, true);
  p.ink('#5c7cb4', (q) => q.poly([[66, 19], [80, 12], [120, 12], [134, 19], [126, 24], [116, 21], [104, 25], [92, 21], [80, 25], [72, 21]], '#ffffff'));
  for (let i = 0; i < 40; i += 1) { const x = r() * W; const y = r() * H; if (clearOf(x, y)) p.oval(x, y, 0.8, 0.8, '#ffffff'); }
  return { ground: p, rim };
}

/* 127. Where the mountain has gone green with age, and is glad. */
export function copperCliffs(): World {
  const p = new Paint(); const r = rng('coppercliffs');
  p.bands(0, 40, ['#5ca4b4', '#84c0bc', '#bcdcc4', '#f4ecc4'], 0.5);
  const strata = (x: number, y: number): string => { const v = y + Math.sin(x / 17) * 4 + Math.sin(x / 6) * 1.4; const c = ['#d47c4c', '#b45c44', '#e89c5c', '#c46c48', '#944844', '#dc8850'][mod(Math.floor(v / 6), 6)] as string; const drip = mod(x * 1.0 + Math.sin(y / 9) * 2, 27); return drip < 5 && mod(Math.floor(x / 27) * 37, 60) < y && y < mod(Math.floor(x / 27) * 37, 60) + 56 ? (drip < 1.6 ? '#a4f0d0' : '#54b8a0') : c; };
  p.ink('#38202c', (q) => { q.poly([[-4, 34], [18, 24], [40, 30], [50, 16], [74, 8], [126, 8], [150, 18], [164, 32], [182, 22], [206, 30], [206, 132], [-4, 132]], strata); });
  // Ledges, and those who treat them as pavements.
  const ledge = (x0: number, x1: number, y: number): void => { p.ink('#38202c', (q) => q.poly([[x0, y], [x1, y], [x1 - 4, y + 6], [x0 + 4, y + 6]], (_, v) => (v < y + 2 ? '#ffcc94' : '#a45444'))); }; ledge(-6, 40, 62); ledge(162, 206, 54); ledge(-6, 30, 100); ledge(166, 206, 98); ledge(150, 176, 78);
  const ibex = (x: number, y: number, k: number, s: number): void => p.ink('#38202c', (q) => { for (const d of [-5, -3, 4, 6]) q.stroke([[x + d * k, y - 6 * k], [x + d * k, y]], 1.4 * k, '#7c4c44'); q.oval(x, y - 9 * k, 8 * k, 4.4 * k, '#c49474'); q.oval(x, y - 7.4 * k, 6 * k, 2.4 * k, '#f4dcbc'); q.stroke([[x + s * 6 * k, y - 11 * k], [x + s * 9 * k, y - 16 * k]], 3.4 * k, '#c49474'); q.oval(x + s * 11 * k, y - 17 * k, 3.4 * k, 2.4 * k, '#c49474'); q.stroke(curve([x + s * 9 * k, y - 18 * k], [x + s * 8 * k, y - 30 * k], [x - s * 1 * k, y - 26 * k]), 1.8 * k, '#6c4c4c', 0.8 * k); q.oval(x + s * 11 * k, y - 17.6 * k, 0.6, 0.7, '#1d1a24'); });
  ibex(18, 62, 1, 1); ibex(184, 54, 1, -1); ibex(188, 98, 0.8, -1); ibex(12, 100, 0.7, 1);
  // Malachite: rings inside rings.
  p.ink('#14403c', (q) => { const pts = Array.from({ length: 40 }, (_, i): Pt => { const a = (i / 40) * TAU; const k = 1 + Math.sin(a * 5 + 1) * 0.05 + Math.sin(a * 3) * 0.05; return [100 + Math.cos(a) * 56 * k, 64 + Math.sin(a) * 48 * k]; }); q.poly(pts, (x, y) => { const a = Math.atan2((y - 64) * 1.16, x - 100); const k = 1 + Math.sin(a * 5 + 1) * 0.05 + Math.sin(a * 3) * 0.05; const d = Math.hypot(x - 100, (y - 64) * 1.16) / k; let e = d; for (const [u, v, m] of [[62, 92, 17], [140, 36, 16], [138, 92, 13], [64, 34, 12]] as const) { const f = Math.hypot(x - u, y - v); if (f < m) e = f; } const t = mod(e, 7); return t < 1.2 ? '#d4fce0' : t < 3 ? '#74d8ac' : t < 5.2 ? '#349c7c' : '#1c6c60'; }); });
  p.ink('#14403c', (q) => { q.oval(100, 62, 31, 25.4, '#e88c54'); q.oval(100, 62, 28, 22.4, '#ffe4c4'); });
  const rim = nook(p, ['#fff0d4', '#ec9c64', '#a4504c'], '#101c24', '#14403c', 4.4, true);
  p.ink('#14403c', (q) => { for (const x of [10, 34, 62, 140, 166, 190]) for (let i = -2; i <= 2; i += 1) q.stroke([[x, 130], [x + i * 4, 121 + Math.abs(i) * 2]], 2, i % 2 ? '#a4e4b4' : '#5cb898', 0.8); }); void r;
  return { ground: p, rim };
}

/* 128. Two sugars, one spider, plenty of thyme. */
export function teacupGarden(): World {
  const p = new Paint(); const r = rng('teacupgarden');
  p.bands(0, 82, ['#ffe4ec', '#ffecec', '#fff4e4'], 0.3); for (let y = 0; y < 84; y += 14) for (let x = 0; x < W; x += 16) { const u = x + (Math.floor(y / 14) % 2) * 8; for (const [a, b] of ring(u, y + 5, 2, 2, 5)) p.oval(a, b, 1.3, 1.3, '#fcc8d8'); p.oval(u, y + 5, 1, 1, '#fff0a4'); }
  p.poly([[-2, 82], [202, 82], [202, 130], [-2, 130]], (x, y) => { const z = (y - 60) / 24; const a = mod((x - 100) / z + 400, 20) < 10; const b = mod(Math.log(z) * 46, 13) < 6.5; return a && b ? '#5c9cd4' : a || b ? '#a4ccec' : '#f4faff'; }); p.rect(0, 81, W, 82.4, '#5c7cac');
  // Saucer, cup, handle.
  p.oval(102, 119, 82, 9, '#4c84bc');
  p.ink('#2c2c5c', (q) => { q.oval(100, 113, 78, 11, '#ffffff'); q.oval(100, 111.6, 70, 8, '#fce4ec'); q.oval(100, 111.6, 60, 6, '#ffffff'); }); for (const [u, v] of ring(100, 112, 74, 9.6, 40)) p.oval(u, v, 1.2, 0.8, '#fcb43c');
  p.ink('#2c2c5c', (q) => { q.stroke([...curve([146, 42], [184, 34], [180, 62]), ...curve([180, 62], [174, 88], [136, 90])], 8, '#fce4ec'); }); p.stroke([...curve([146, 42], [184, 34], [180, 62]), ...curve([180, 62], [174, 88], [136, 90])], 2, '#fcb43c');
  p.ink('#2c2c5c', (q) => q.poly([[44, 26], [156, 26], [154, 48], [146, 74], [130, 98], [118, 108], [82, 108], [70, 98], [54, 74], [46, 48]], (x, y) => (y < 32 ? '#fcb43c' : y < 34 ? '#ffffff' : y > 102 ? '#fcb43c' : x < 62 + (y - 34) * 0.3 ? '#ffffff' : x > 142 - (y - 34) * 0.34 ? '#dcb4d4' : '#fff0f4')));
  // Painted roses round the bowl, real ones on top.
  const rose = (x: number, y: number, k: number, c: readonly [string, string, string]): void => p.ink('#5c1c44', (q) => { for (const [u, v] of ring(x, y, 3.4 * k, 3.2 * k, 6)) q.oval(u, v, 2.6 * k, 2.5 * k, c[1]); q.oval(x, y, 3.6 * k, 3.4 * k, c[0]); q.stroke(curve([x - 2 * k, y], [x, y - 3 * k], [x + 2 * k, y]), 0.8, c[2]); q.stroke(curve([x - 1.4 * k, y + 1 * k], [x, y + 3 * k], [x + 2 * k, y + 1 * k]), 0.8, c[2]); });
  const pk = ['#ffc4d4', '#fc84a4', '#c44474'] as const; const ye = ['#fff4b4', '#fccc5c', '#d48c3c'] as const; const bl = ['#d4d8ff', '#8c9cf4', '#5460c4'] as const;
  p.ink('#2c5c4c', (q) => { for (const s of [-1, 1]) { q.stroke(curve([100 + s * 12, 98], [100 + s * 38, 92], [100 + s * 42, 50]), 1.6, '#6cb46c'); for (const [x, y] of [[26, 92], [37, 80], [44, 60]] as Pt[]) q.oval(100 + s * x, y, 3.6, 2, '#8cd47c'); } });
  for (const s of [-1, 1]) { rose(100 + s * 32, 88, 1, s > 0 ? ye : pk); rose(100 + s * 42, 70, 0.8, bl); rose(100 + s * 43, 48, 0.9, s > 0 ? pk : ye); } rose(100, 97, 0.9, bl);
  p.ink('#4c2c34', (q) => q.poly([[50, 26], [150, 26], [146, 21], [54, 21]], '#7c4c44')); p.ink('#2c5c4c', (q) => { for (let i = 0; i < 28; i += 1) { const x = 52 + i * 3.6; q.stroke(curve([x, 25], [x + (r() - 0.5) * 6, 14], [x + (r() - 0.5) * 14, 4 + r() * 12]), 2, i % 2 ? '#8cd47c' : '#5cac64', 0.8); } }); for (const [i, x] of [58, 72, 86, 99, 113, 127, 142].entries()) rose(x, 13 + (i % 2) * 6 - 3, 1.35, [pk, ye, bl][i % 3] as readonly [string, string, string]);
  p.ink('#2c2c5c', (q) => { q.oval(100, 62, 30.4, 24.8, '#fcb43c'); q.oval(100, 62, 28, 22.4, '#ffffff'); });
  const rim = nook(p, ['#ffffff', '#fcc4d8', '#b478ac'], '#1c1030', '#2c2c5c', 4.4, true);
  p.ink('#2c2c5c', (q) => { q.stroke([[14, 122], [36, 114]], 2.2, '#dce4f4'); q.oval(10, 123.6, 6, 3.4, '#dce4f4'); q.rect(180, 112, 190, 121, '#ffffff'); q.rect(174, 118, 184, 127, '#ecf0fc'); });
  return { ground: p, rim };
}

/* 129. It sees all. Mostly it sees who is at the window. */
export function crystalBall(): World {
  const p = new Paint(); const r = rng('crystalball');
  p.bands(0, 108, ['#2c1c4c', '#3c2460', '#502c70'], 1); for (let y = 6; y < 96; y += 16) for (let x = 8; x < W; x += 20) star(p, x + (Math.floor(y / 16) % 2) * 10, y, '#7c4c9c', true);
  // Velvet either side, gold rope.
  for (const s of [-1, 1]) p.ink('#1c0c2c', (q) => { const X = (d: number): number => 100 + s * d; q.poly([[X(104), -4], [X(40), -4], [X(52), 18], [X(74), 46], [X(80), 62], [X(74), 92], [X(70), 116], [X(104), 116]], (x, y) => { const f = Math.sin((Math.abs(x - 100) - (y < 62 ? y * 0.5 : 62 - y * 0.5)) * 0.55); return f > 0.5 ? '#e45c84' : f < -0.5 ? '#7c1c54' : '#b43468'; }); q.stroke(curve([X(78), 60], [X(90), 68], [X(104), 62]), 3, '#fccc5c'); q.oval(X(80), 64, 3.4, 5, '#fccc5c'); });
  p.ink('#1c0c2c', (q) => q.poly([[-4, -4], [204, -4], [204, 8], ...Array.from({ length: 33 }, (_, i): Pt => [204 - i * 6.5, 9 + Math.abs(Math.sin((i / 32) * TAU * 2.5)) * 7]), [-4, 8]], (x) => (Math.sin(x * 0.5) > 0.3 ? '#e45c84' : '#b43468')));
  p.ink('#1c0c2c', (q) => q.poly([[-4, 104], [204, 104], [204, 132], [-4, 132]], (x, y) => (y < 107 ? '#fccc5c' : Math.sin(x * 0.24 + Math.sin(y / 9)) > 0.5 ? '#4c4cac' : '#34348c'))); for (let x = 6; x < W; x += 16) star(p, x, 122, '#fccc5c', true);
  // Stand: three little paws, all polished.
  p.oval(100, 119, 48, 5, '#1c1c5c'); p.ink('#3c1c2c', (q) => { q.poly([[62, 96], [138, 96], [128, 110], [134, 119], [122, 119], [114, 112], [86, 112], [78, 119], [66, 119], [72, 110]], (x, y) => (y < 99 ? '#fff0b4' : x < 76 ? '#fcd474' : x > 124 ? '#a4603c' : '#e4a44c')); q.oval(100, 105, 5, 4, '#5ce4d4'); });
  // Glass with weather in it.
  p.ink('#241c5c', (q) => q.oval(100, 57, 50, 47, (dx, dy) => { const d = Math.hypot(dx, dy); const a = Math.atan2(dy, dx); const s = Math.sin(a * 2 + d * 7) + Math.sin(a * 3 - d * 5 + 1) * 0.6; return d > 0.95 ? '#d4ccff' : dx + dy < -1.0 ? '#f4f0ff' : s > 0.9 ? '#fcb4ec' : s > 0.1 ? '#bc9cfc' : s > -0.8 ? '#8c84f0' : '#5c74dc'; }));
  p.stroke(curve([60, 48], [64, 28], [80, 19]), 4.4, '#ffffff', 2); p.oval(58, 57, 2, 2.8, '#ffffff');
  p.ink('#241c5c', (q) => q.oval(100, 62, 28, 22.4, '#f4ecff'));
  const rim = nook(p, ['#ffffff', '#ccb4fc', '#7c64c4'], '#100c28', '#241c5c', 4.4, true);
  for (let i = 0; i < 26; i += 1) { const a = r() * TAU; const d = 0.68 + r() * 0.24; const x = 100 + Math.cos(a) * 50 * d; const y = 57 + Math.sin(a) * 47 * d; if (Math.hypot((x - 100) / 30, (y - 62) / 25) > 1.05) star(p, x, y, '#ffffff', i % 4 === 0); }
  // Candles, and a hand of cards: sun, moon, snack.
  for (const [x, h] of [[24, 24], [38, 15], [176, 20]] as Pt[]) { p.glow((u, v) => Math.max(0, 0.5 - Math.hypot(u - x, v - 108 + h) / 26), '#ffd474'); p.ink('#2c1434', (q) => { q.rect(x - 4, 113 - h, x + 4, 113, '#fff4dc'); q.oval(x, 113, 7, 2.4, '#fccc5c'); q.poly([[x - 2, 112 - h], [x, 104 - h], [x + 2, 112 - h]], '#ffb43c'); }); p.dot(x, 109 - h, '#fffbd4'); }
  p.ink('#2c1434', (q) => { for (const [x, y, c] of [[150, 120, '#fc9c7c'], [162, 122, '#8cb4fc'], [174, 124, '#b4e48c']] as const) { q.poly([[x - 6, y - 5], [x + 5, y - 7], [x + 7, y + 6], [x - 4, y + 8]], '#fffaf0'); q.oval(x + 0.6, y + 0.4, 3, 3, c); } });
  return { ground: p, rim };
}

/* 130. The wind has been at this for ages and is nearly pleased. */
export function sandstoneArch(): World {
  const p = new Paint(); const r = rng('sandstonearch');
  p.bands(0, 104, ['#2c9ccc', '#54b8d8', '#8cd4dc', '#c8ecd8', '#fcf0c4'], 0.4); for (const [x, y, k] of [[40, 66, 0.9], [160, 74, 0.8]] as const) for (const [dx, dy, s] of [[-14, 1, 5], [-4, -3, 8], [8, -1, 7], [17, 2, 4]] as const) p.oval(x + dx * k, y + dy * k, s * k, s * 0.5 * k, '#ffffff');
  p.poly([[-2, 100], [10, 100], [12, 88], [28, 88], [30, 98], [52, 100], [58, 92], [64, 92], [66, 101], [130, 101], [140, 95], [160, 94], [166, 101], [178, 101], [180, 82], [194, 82], [196, 101], [202, 101], [202, 114], [-2, 114]], (_, y) => (mod(y, 6) < 2 ? '#d48c7c' : '#e4a48c'));
  p.bands(103, H, ['#fcc884', '#f4b06c', '#e4985c'], 1.4);
  // Double arch, one thick pier in the middle, stripes flowing through all.
  const flow = (x: number, y: number): string => { const v = y + Math.sin(x / 24) * 8 + Math.sin(x / 9 + y / 20) * 2.4; const t = mod(v, 15); return t < 2 ? '#fff0cc' : t < 5 ? '#fcb47c' : t < 8.4 ? '#f08c5c' : t < 11 ? '#dc6c50' : t < 13 ? '#f8a068' : '#c45048'; };
  const hole = (x: number, y: number): boolean => { for (const s of [-1, 1]) { const u = (x - (100 + s * 65)) / (18 + Math.max(0, y - 90) * 0.12); const v = (y - 78) / 40; if (u * u + (v < 0 ? v * v * 1.0 : 0) < 1 && y > 30) return true; } return false; };
  const shape = (x: number, y: number): boolean => { const t = 10 + Math.sin(x / 13) * 3 + ((x - 100) / 100) ** 2 * 14 + Math.sin(x / 4.6) * 1.2; return y > t && y < 116 + Math.sin(x / 11) * 2 && x > 6 + Math.sin(y / 9) * 3 && x < 194 + Math.sin(y / 8) * 3 && !hole(x, y); };
  for (let y = 0; y < H; y += 0.5) for (let x = 0; x < W; x += 0.5) { if (shape(x, y)) p.dot(x, y, !shape(x - 0.5, y) || !shape(x + 0.5, y) || !shape(x, y - 0.5) || !shape(x, y + 0.5) ? '#5c1c30' : !shape(x + 5, y) ? mix(flow(x, y), '#7c2c44', 0.42) : !shape(x - 3, y) || !shape(x, y - 2.4) ? mix(flow(x, y), '#fff4d4', 0.5) : flow(x, y)); }
  p.ink('#5c1c30', (q) => { q.oval(100, 62, 32, 26.4, (dx, dy) => (dx + dy < -0.3 ? '#ffd8a4' : '#ec9468')); q.oval(100, 62, 28, 22.4, '#fff0cc'); });
  const rim = nook(p, ['#fff8dc', '#f8a874', '#b4504c'], '#200c18', '#5c1c30', 4.4, true);
  p.ink('#1c4c3c', (q) => { for (const [x, y, k] of [[26, 122, 1], [150, 124, 0.8], [184, 121, 1.1]] as const) { q.stroke([[x, y], [x, y - 16 * k]], 5 * k, '#6cb46c'); q.stroke([[x, y - 7 * k], [x + 6 * k, y - 7 * k], [x + 6 * k, y - 13 * k]], 3 * k, '#6cb46c'); q.stroke([[x, y - 5 * k], [x - 6 * k, y - 5 * k], [x - 6 * k, y - 10 * k]], 3 * k, '#8ccc7c'); q.oval(x, y - 18 * k, 2 * k, 1.6 * k, '#fc84a4'); } });
  for (let i = 0; i < 12; i += 1) p.stroke([[60 + i * 7, 124 - (i % 2) * 2], [62.4 + i * 7, 125 - (i % 2) * 2], [60 + i * 7, 126 - (i % 2) * 2]], 0.8, '#b4684c'); for (const [x, y] of [[164, 50], [172, 46]] as Pt[]) p.stroke([[x - 4, y - 2], [x, y], [x + 4, y - 2]], 0.9, '#38345c'); void r;
  return { ground: p, rim };
}

/* 131. All the summer you can fit under one roof, lit till late. */
export function greenhouse(): World {
  const p = new Paint(); const r = rng('greenhouse');
  p.bands(0, 104, ['#1c3464', '#2c4c7c', '#4c6c8c', '#7c8c94'], 0.8); for (let i = 0; i < 40; i += 1) star(p, r() * W, r() * 56, '#e4ecff', i % 7 === 0); p.oval(176, 20, 9, 9, '#fff8dc'); p.oval(180, 18, 8, 8, '#1c3464');
  for (let i = 0; i < 18; i += 1) p.oval(i * 12, 98, 10, 8 + mod(i * 7, 8), '#1c4c54'); p.bands(102, H, ['#3c7458', '#2c5c50', '#244c4c'], 1);
  p.glow((x, y) => Math.max(0, 0.55 - Math.hypot((x - 100) / 110, (y - 70) / 70) * 0.55), '#ffe48c');
  // Glasshouse: a barrel nave with wings, all lit from inside.
  const inB = (x: number, y: number): boolean => { const a = Math.abs(x - 100); return y < 110 && ((a < 54 && y > 62 - Math.sqrt(Math.max(0, 1 - (a / 54) ** 2)) * 56) || (a < 94 && y > 84 - Math.sqrt(Math.max(0, 1 - ((a - 40) / 54) ** 2)) * 28)); };
  for (let y = 0; y < 111; y += 0.5) for (let x = 0; x < W; x += 0.5) if (inB(x, y)) { const g = Math.hypot((x - 100) / 90, (y - 66) / 50); p.dot(x, y, g < 0.5 ? '#fff4b4' : g < 0.85 ? '#fce49c' : '#e4dc94'); }
  // Palms and ferns pressed to the panes.
  const frond = (x: number, y: number, h: number, n: number, k: number): void => { p.stroke([[x, 110], [x, y]], 2.4, '#8c7c54'); for (let i = 0; i < n; i += 1) { const a = Math.PI + (i / (n - 1)) * Math.PI; const e: Pt = [x + Math.cos(a) * h, y + Math.sin(a) * h * 0.5 + h * 0.3 * Math.abs(Math.cos(a))]; for (const q of curve([x, y], [x + Math.cos(a) * h * 0.6, y + Math.sin(a) * h * 0.8 - 3], e, 18)) if (inB(q[0], q[1])) p.oval(q[0], q[1], 1.6 * k, 1.2 * k, i % 2 ? '#5ca45c' : '#3c8454'); } };
  frond(24, 82, 15, 7, 1); frond(40, 74, 16, 7, 1); frond(160, 76, 17, 7, 1); frond(178, 84, 14, 7, 1); frond(66, 40, 16, 7, 1.1); frond(134, 42, 16, 7, 1.1); for (let i = 0; i < 60; i += 1) { const x = 10 + r() * 180; const y = 98 + r() * 12; if (inB(x, y)) p.oval(x, y, 3.4, 2.6, ['#5ca45c', '#3c8454', '#8ccc6c', '#fc8c9c', '#ffb45c'][i % 5] as string); }
  // Ribs and rails.
  const w = '#f4fcf8'; const rib = (pts: readonly Pt[], k = 1.4): void => { p.stroke(pts, k + 1, '#1c3c4c'); p.stroke(pts, k, w); };
  for (const a of [18, 36]) for (const s of [-1, 1]) rib(curve([100, 6], [100 + s * a * 1.1, 16], [100 + s * a, 62]), 1); for (const s of [-1, 1]) { for (const a of [62, 72, 83]) rib([[100 + s * a, 84 - Math.sqrt(1 - ((a - 40) / 54) ** 2) * 28], [100 + s * a, 110]], 1); rib([[100 + s * 54, 84], [100 + s * 94, 84]], 1); rib(Array.from({ length: 16 }, (_, i): Pt => { const a = 54 + i * 2.66; return [100 + s * a, 84 - Math.sqrt(Math.max(0, 1 - ((a - 40) / 54) ** 2)) * 28]; }), 2); rib([[100 + s * 94, 84], [100 + s * 94, 110]], 2); rib([[100 + s * 54, 60], [100 + s * 54, 110]], 2.4); }
  rib(Array.from({ length: 41 }, (_, i): Pt => { const a = -54 + i * 2.7; return [100 + a, 62 - Math.sqrt(Math.max(0, 1 - (a / 54) ** 2)) * 56]; }), 2.4); rib([[46, 96], [154, 96]], 1.4); rib([[46, 32], [154, 32]].map(([x, y], i): Pt => [i ? 144 : 56, y as number + (x as number) * 0]), 1);
  p.ink('#1c3c4c', (q) => { q.rect(88, 96, 112, 110, '#74c4a4'); q.rect(91, 99, 98.6, 110, '#fff4b4'); q.rect(101.4, 99, 109, 110, '#fff4b4'); q.rect(4, 109, 196, 113, '#d47c64'); q.stroke([[100, 6], [100, -2]], 2, w); q.oval(100, 5, 3.4, 3, '#fccc5c'); });
  p.ink('#1c3c4c', (q) => { q.oval(100, 62, 34, 28, w); q.oval(100, 62, 31, 25.4, (dx, dy) => (Math.abs(Math.sin(Math.atan2(dy, dx) * 6)) < 0.14 ? w : ['#fcb4a4', '#a4dcc4', '#fce08c'][mod(Math.floor((Math.atan2(dy, dx) / TAU) * 12 + 12), 3)] as string)); q.oval(100, 62, 27, 21.4, w); });
  const rim = nook(p, ['#ffffff', '#a4dcc4', '#549c94'], '#101c2c', '#1c3c4c', 4.2, true);
  p.poly([[90, 113], [110, 113], [124, 130], [76, 130]], (_, y) => (mod(y, 4) < 1 ? '#94846c' : '#d4c49c')); for (const [x, y] of [[20, 122], [44, 125], [156, 124], [182, 121], [64, 121], [138, 121]] as Pt[]) p.ink('#1c2c3c', (q) => { q.poly([[x - 5, y - 5], [x + 5, y - 5], [x + 3.6, y + 4], [x - 3.6, y + 4]], '#e48464'); q.rect(x - 6, y - 7, x + 6, y - 5, '#fca484'); q.oval(x - 3, y - 10, 3.4, 3.6, '#7cc46c'); q.oval(x + 3, y - 10, 3.4, 3.6, '#5ca45c'); q.oval(x, y - 13, 3, 3, x % 4 ? '#fc8cac' : '#ffd45c'); });
  return { ground: p, rim };
}

/* 132. Chocolate grows on trees. It always did. */
export function cacaoGrove(): World {
  const p = new Paint(); const r = rng('cacaogrove');
  p.bands(0, H, ['#8cc474', '#64a868', '#448c60', '#2c6c54', '#24544c'], 1.6);
  for (let i = 0; i < 26; i += 1) { const x = r() * W; const y = r() * 90; const k = 5 + r() * 8; p.glow((u, v) => (Math.hypot(u - x, v - y) < k ? 0.18 : 0), '#f4ffb4'); }
  for (const [x, w] of [[18, 6], [184, 7]] as Pt[]) p.ink('#241c2c', (q) => q.poly([[x - w, -2], [x + w, -2], [x + w * 0.8, 60], [x + w * 1.4, 130], [x - w * 1.4, 130], [x - w * 0.8, 60]], (u, v) => (u < x - w * 0.3 ? '#a47c6c' : Math.sin(v / 3 + u) > 0.7 ? '#5c4044' : '#7c5854')));
  const tones = [['#ffc46c', '#f0843c', '#b44c38'], ['#ff9c84', '#d84c4c', '#8c2844'], ['#f4f08c', '#c4c84c', '#7c9444'], ['#e4a4b4', '#a44c74', '#642c54']] as const;
  const pod = (x: number, y: number, k: number, i: number): void => { const c = tones[mod(i, 4)] as readonly [string, string, string]; p.ink('#2c141c', (q) => { q.stroke([[x, y - 13 * k], [x, y - 17 * k]], 2 * k, '#7c5854'); q.poly([[x, y - 14 * k], [x + 5 * k, y - 9 * k], [x + 6.6 * k, y], [x + 4.6 * k, y + 8 * k], [x, y + 14 * k], [x - 4.6 * k, y + 8 * k], [x - 6.6 * k, y], [x - 5 * k, y - 9 * k]], (u, v) => { const e = Math.sin(((u - x) / (6.6 * k)) * 7.4 / Math.max(0.35, Math.cos(((v - y) / (15 * k)) * 1.4))); return u < x - 3 * k ? c[0] : u > x + 3.6 * k ? c[2] : e > 0.5 ? c[0] : e < -0.6 ? c[2] : c[1]; }); }); };
  pod(32, 40, 1.1, 0); pod(8, 72, 1, 1); pod(29, 88, 0.9, 2); pod(170, 32, 1, 1); pod(168, 76, 1.1, 0); pod(194, 58, 1, 3); pod(196, 104, 0.8, 2);
  // Long glossy leaves; new ones come in pink.
  const leaf = (x: number, y: number, a: number, l: number, c: string, d: string): void => p.ink('#143834', (q) => { const cs = Math.cos(a); const sn = Math.sin(a); const at = (t: number, o: number): Pt => [x + cs * l * t - sn * l * o, y + sn * l * t + cs * l * o]; q.poly([at(0, 0), at(0.2, -0.12), at(0.55, -0.16), at(0.85, -0.08), at(1.05, 0), at(0.85, 0.08), at(0.55, 0.16), at(0.2, 0.12)], (u, v) => { const o = -(u - x) * sn + (v - y) * cs; const t = (u - x) * cs + (v - y) * sn; return Math.abs(o) < 0.7 || Math.abs(mod(t - Math.abs(o) * 0.8, 8) - 1) < 0.4 ? mix(c, '#ffffff', 0.45) : o < 0 ? c : d; }); });
  for (const [x, y, a, l, k] of [[26, -6, 0.9, 46, 0], [60, -10, 1.3, 40, 1], [174, -6, 2.2, 48, 0], [142, -10, 1.8, 40, 1], [-6, 30, 0.4, 40, 1], [206, 24, 2.8, 40, 0], [4, 130, -0.5, 44, 0], [196, 132, -2.6, 46, 1], [40, 134, -0.9, 32, 1], [164, 134, -2.2, 32, 0]] as const) leaf(x, y, a, l, k ? '#fca48c' : '#8cd46c', k ? '#d8686c' : '#4c9c5c');
  // The pod that got away.
  p.oval(102, 122, 40, 5, '#1c4440');
  p.ink('#2c141c', (q) => { q.stroke([[100, 6], [97, -6]], 9, '#7c5854'); q.poly([[100, 0], [118, 6], [134, 22], [144, 44], [146, 66], [138, 88], [122, 106], [106, 118], [100, 124], [94, 118], [78, 106], [62, 88], [54, 66], [56, 44], [66, 22], [82, 6]], (x, y) => { const w = 47 * Math.sqrt(Math.max(0.05, 1 - ((y - 58) / 66) ** 2)); const t = (x - 100) / w; const f = Math.sin(Math.asin(Math.max(-1, Math.min(1, t))) * 7 + 1.57); const n = Math.sin(x * 1.7 + y * 0.9) * Math.sin(y * 1.3 - x * 0.6) > 0.86; return t < -0.72 ? '#ffd88c' : t > 0.76 ? '#94383c' : n ? '#ffd88c' : f > 0.5 ? '#fcac54' : f < -0.6 ? '#c45838' : '#ec8440'; }); });
  p.ink('#2c141c', (q) => { q.oval(100, 62, 33, 27.4, (dx, dy) => (dx + dy < -0.3 ? '#fffaf0' : '#f4dccc')); q.oval(100, 62, 28, 22.4, '#8c5448'); });
  const rim = nook(p, ['#fff4e8', '#d49c84', '#7c4844'], '#180c14', '#2c141c', 4.4, true);
  for (const [x, y] of [[62, 124], [72, 126], [134, 125], [146, 122], [124, 127]] as Pt[]) p.ink('#2c141c', (q) => q.ball(x, y, 4, 2.8, '#c48c74', '#8c5448', '#5c3438'));
  p.ink('#5c2c3c', (q) => { for (const [x, y] of [[21, 54], [15, 104], [181, 92], [187, 34]] as Pt[]) { for (const [u, v] of ring(x, y, 2.6, 2.6, 5, 0.3)) q.oval(u, v, 1.5, 1.5, '#fff0f4'); q.oval(x, y, 1.1, 1.1, '#fc7c8c'); } });
  return { ground: p, rim };
}
