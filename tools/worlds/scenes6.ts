/** Batch six: the sixth place from each of the twelve kinds of world. */
import { nook, star, type Pt, type World } from './scenes';
import { H, mix, Paint, rng, W, wavy } from './paint';

const TAU = Math.PI * 2;
const ring = (cx: number, cy: number, rx: number, ry: number, n: number, off = 0): Pt[] => Array.from({ length: n }, (_, i): Pt => { const a = (i / n) * TAU + off; return [cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]; });
const clearOf = (x: number, y: number, k = 30): boolean => Math.hypot(x - 100, y - 62) > k;

/* 61. Inside the cave, looking out: the day is a bright shape at the end. */
export function seaCave(): World {
  const p = new Paint(); const r = rng('seacave');
  p.bands(0, 66, ['#7cd0f4', '#a4e4f8', '#d0f4f8', '#fffbe0'], 0.3);
  for (const [x, y, k] of [[62, 34, 0.9], [142, 26, 1]] as const) for (const [dx, dy, s] of [[-9, 1, 6], [0, -3, 9], [10, 1, 6]] as const) p.oval(x + dx * k, y + dy * k, s * k, s * 0.66 * k, '#ffffff');
  p.bands(66, H, ['#5cd4d4', '#34b4c4', '#2090b0', '#1c6c94', '#1c4c78'], 0.8);
  // The stack in the light, green on top, with the burrow in its face.
  p.ink('#1c2c48', (q) => { q.poly([[52, 112], [58, 84], [56, 62], [64, 40], [74, 30], [92, 24], [116, 25], [130, 32], [138, 46], [142, 66], [140, 86], [150, 112]], (x, y) => { const s = Math.floor((y + Math.sin(x / 9) * 2) / 7) % 3; const c = ['#d8a888', '#c48c78', '#e4bc98'][(s + 3) % 3] as string; return x > 124 ? mix(c, '#5c4468', 0.45) : x < 70 ? mix(c, '#fff0d0', 0.4) : c; }); q.poly([[62, 44], [66, 34], [78, 26], [98, 20], [120, 22], [134, 33], [139, 46], [131, 42], [124, 47], [116, 38], [106, 42], [96, 34], [86, 41], [78, 36], [70, 46]], (x, y) => (x + y < 116 ? '#b4e46c' : '#6cb458')); });
  for (const [x, y] of [[74, 30], [90, 24], [108, 23], [124, 29], [82, 34], [114, 33]] as Pt[]) p.ink('#9c3c74', (q) => { for (const [u, v] of ring(x, y, 1.7, 1.5, 5)) q.oval(u, v, 1.3, 1.2, '#ff9cc4'); q.oval(x, y, 0.8, 0.8, '#ffe47c'); });
  p.ink('#1c2c48', (q) => q.oval(100, 62, 27, 21.4, '#fce0b4'));
  const rim = nook(p, ['#fff4d4', '#e0b48c', '#9c7070'], '#1c1830', '#1c2c48', 4.2);
  for (let i = 0; i < 40; i += 1) { const a = (i / 39) * Math.PI; p.oval(100 + Math.cos(a) * 56, 109 + Math.sin(a) * 5 + r() * 2, 3.4, 1.9, i % 3 ? '#ffffff' : '#b4f0ec'); }
  for (let i = 0; i < 34; i += 1) { const x = 30 + r() * 140; const y = 70 + r() * 54; if (Math.abs(x - 100) < 50 && y < 116) continue; p.stroke([[x, y], [x + 5, y - 0.8], [x + 11, y]], 0.8, i % 2 ? '#d4fcf4' : '#1c6c94'); }
  // Cave walls: three rough frames, darkest nearest.
  for (const [k, c, l] of [[1, '#3c5c84', '#5c84a4'], [0.86, '#2c3c68', '#446490'], [0.7, '#1c2448', '#344878']] as const) {
    const n = 44; const edge: Pt[] = Array.from({ length: n + 1 }, (_, i): Pt => { const a = Math.PI + (i / n) * Math.PI; const j = 1 + Math.sin(i * 1.7 + k * 9) * 0.045 + Math.sin(i * 0.7 + k * 5) * 0.05; const o = 1.56 - k * 0.72; return [100 + Math.cos(a) * 88 * o * j, 112 + Math.sin(a) * 110 * o * j]; });
    p.ink('#0c1430', (q) => { q.poly([[-4, 134], [-4, -4], [204, -4], [204, 134], ...[...edge].reverse()], (x, y) => { const s = Math.sin(x / 6 + y / 10 + k * 7) + Math.sin(y / 7 - x / 13); return s > 1.2 ? mix(c, '#6c94c4', 0.2) : s < -1.2 ? mix(c, '#0c1430', 0.3) : c; }); q.stroke(edge, 1.4, l); });
  }
  for (const [x, y] of [[8, 34], [22, 16], [186, 28], [194, 58], [6, 72]] as Pt[]) p.ink('#0c1430', (q) => { q.oval(x, y, 5, 3, '#6c5c74'); q.oval(x, y - 3, 2.6, 3.4, '#f4f4fc'); q.oval(x, y - 6.4, 2, 1.8, '#3c3448'); q.dot(x + 2.4, y - 6.4, '#ffb04c'); });
  for (const [i, x, y] of [[0, 7, 118], [1, 20, 122], [2, 13, 106], [3, 192, 117], [4, 180, 123]] as const) { p.ink('#0c1430', (q) => { for (const [u, v] of [...ring(x, y, 5, 4, 5, i)]) q.poly([[x - 1.4, y + 1], [u, v], [x + 1.4, y - 1]], i % 2 ? '#ff8c74' : '#ffb45c'); q.oval(x, y, 1.9, 1.7, '#ffd894'); }); }
  return { ground: p, rim };
}

/* 62. Nothing underfoot at all: a small moon with its door open. */
export function starField(): World {
  const p = new Paint(); const r = rng('starfield');
  p.bands(0, H, ['#141040', '#1c1450', '#281a60', '#341e6c', '#28185c', '#1a1248'], 3);
  p.glow((x, y) => { const d = Math.abs(y - (118 - x * 0.62) + Math.sin(x / 13) * 6) / 30; return d < 1 ? 0.55 * (1 - d) : 0; }, '#d46cc4');
  p.glow((x, y) => { const d = Math.abs(y - (122 - x * 0.64) + Math.sin(x / 9) * 4) / 12; return d < 1 ? 0.5 * (1 - d) : 0; }, '#ffd0b4');
  for (let i = 0; i < 420; i += 1) { const x = r() * W; const near = r() < 0.5; const y = near ? 118 - x * 0.62 + (r() + r() - 1) * 34 : r() * H; star(p, x, y, ['#ffffff', '#ffe4b4', '#a4c4ff', '#f4a4e4'][i % 4] as string, i % 13 === 0); }
  // Constellations: the bear, the fish, the leaf.
  const lines = (pts: readonly Pt[], close = false): void => { p.stroke(close ? [...pts, pts[0] as Pt] : pts, 0.5, '#8c8ce4'); for (const [x, y] of pts) { p.poly([[x - 3, y], [x - 0.7, y - 0.7], [x, y - 3], [x + 0.7, y - 0.7], [x + 3, y], [x + 0.7, y + 0.7], [x, y + 3], [x - 0.7, y + 0.7]], '#fff4c4'); } };
  lines([[12, 18], [24, 12], [36, 17], [46, 26], [44, 38], [28, 38], [24, 26]]); lines([[152, 104], [164, 96], [178, 98], [188, 106], [178, 114], [164, 114]], true); lines([[188, 106], [197, 99]]); lines([[158, 14], [172, 8], [186, 14], [180, 28], [166, 30]], true);
  for (const [x, y, l] of [[56, 14, 26], [188, 56, 18]] as const) { for (let i = 0; i < 24; i += 1) p.oval(x + (i / 24) * l, y - (i / 24) * l * 0.5, 0.3 + (1 - i / 24) * 1.1, 0.3 + (1 - i / 24) * 0.9, mix('#ffffff', '#5c44a4', i / 24)); }
  // A ringed planet far away, and a comet's worth of pebbles.
  p.ink('#140c38', (q) => { q.ball(28, 88, 12, 12, '#ffdca4', '#f49c84', '#ac5488'); for (const y of [83, 88, 93]) q.oval(28, y, Math.sqrt(144 - (y - 88) ** 2) - 0.6, 1, '#ffc494'); }); for (let i = 0; i < 260; i += 1) { const a = (i / 260) * TAU; const x = 28 + Math.cos(a) * 21; const y = 88 + Math.sin(a) * 5 - Math.cos(a) * 5; if (Math.sin(a) < 0 && Math.hypot(x - 28, y - 88) < 12.5) continue; p.oval(x, y, 1.1, 0.8, i % 9 < 5 ? '#fff0c4' : '#e4a4d4'); }
  p.ink('#140c38', (q) => q.ball(172, 66, 5, 5, '#c4fff4', '#74c8dc', '#4474b4'));
  // The moon.
  p.glow((x, y) => Math.max(0, 0.62 - Math.max(0, Math.hypot(x - 100, y - 64) - 50) / 26), '#7c74dc');
  p.ink('#140c38', (q) => q.oval(100, 64, 52, 52, (dx, dy) => { const d = dx + dy * 0.8; const seam = (Math.round(dx * 104) + Math.round(dy * 104)) % 2 === 0; return d > 0.84 || (d > 0.74 && seam) ? '#a89cdc' : d < -0.7 || (d < -0.6 && seam) ? '#fffdf0' : d > 0.3 ? '#dcd0f0' : '#f8ecdc'; }));
  for (const [x, y, k] of [[70, 34, 7], [84, 22, 4], [124, 30, 8], [142, 58, 6], [60, 62, 4.6], [66, 86, 7.6], [92, 104, 6], [122, 96, 8.4], [138, 82, 4], [106, 18, 2.8], [54, 74, 2.6], [108, 108, 2.6]] as const) { p.oval(x, y, k, k * 0.86, '#a89cdc'); p.oval(x + k * 0.14, y + k * 0.18, k * 0.86, k * 0.7, '#d0c0ec'); p.oval(x + k * 0.3, y + k * 0.42, k * 0.5, k * 0.34, '#fff8ec'); }
  p.ink('#140c38', (q) => q.oval(100, 62, 27, 21.4, '#fff4d0'));
  const rim = nook(p, ['#ffffff', '#e4d8f4', '#9c90d4'], '#0c0828', '#140c38', 4.4);
  p.ink('#140c38', (q) => { q.rect(133, 2, 134.2, 24, '#fff4d0'); q.poly([[134, 2], [146, 5], [134, 10]], '#ff7ca4'); });
  return { ground: p, rim };
}

/* 63. A cliff read like a book, with the best page in the middle. */
export function fossil(): World {
  const p = new Paint(); const r = rng('fossil');
  const layers = ['#e8c48c', '#d4a070', '#c4885c', '#e0b080', '#a86c54', '#c89468', '#8c5850', '#b47c60', '#744850', '#9c6858'];
  for (let y = 0; y < H; y += 0.5) for (let x = 0; x < W; x += 0.5) { const f = (y + Math.sin(x / 27) * 4 + Math.sin(x / 9 + 2) * 1.1 + x * 0.05) / 13.6; const i = Math.floor(f); const e = f - i; const c = layers[((i % 10) + 10) % 10] as string; p.dot(x, y, e < 0.05 ? mix(c, '#3c2434', 0.5) : e < 0.13 ? mix(c, '#fff4d4', 0.35) : e > 0.84 && (x * 2 + y * 2) % 2 === 0 ? mix(c, '#3c2434', 0.22) : c); }
  p.fleck(layers, '#5c3c44', 200, r, [[0, 0], [1, 0]]); p.fleck(layers, '#fce4b4', 200, r, [[0, 0], [1, 0], [2, 0]]);
  const bone = '#fff0d0'; const inky = '#4c2c38';
  const slab = (x: number, y: number, rx: number, ry: number, draw: (q: Paint) => void): void => { p.ink(inky, (q) => { q.poly(ring(x, y, rx, ry, 11, 0.3).map(([u, v], i): Pt => [u + (i % 3) - 1, v + (i % 2)]), '#8c6058'); q.poly(ring(x, y + 0.8, rx - 1.6, ry - 1.6, 11, 0.3), '#a87864'); }); draw(p); };
  // A fish, a fern, a trilobite, a footprint.
  slab(34, 28, 26, 14, (q) => { q.stroke([[16, 28], [44, 28]], 1.4, bone); for (let i = 0; i < 8; i += 1) { const x = 20 + i * 2.8; const l = 2 + Math.sin((i / 7) * Math.PI) * 5; q.stroke([[x, 28], [x - 1.6, 28 - l]], 0.8, bone); q.stroke([[x, 28], [x - 1.6, 28 + l]], 0.8, bone); } q.poly([[43, 21], [54, 27], [43, 35]], bone); q.oval(47, 26, 1.4, 1.4, inky); q.poly([[17, 28], [11, 21], [13, 28], [11, 35]], bone); });
  slab(168, 32, 24, 17, (q) => { q.stroke([[152, 42], [166, 33], [184, 22]], 1.3, bone); for (let i = 0; i < 10; i += 1) { const x = 154 + i * 3; const y = 40.6 - i * 1.84; const l = 8 - i * 0.6; q.stroke([[x, y], [x + l * 0.3, y - l]], 1.4, bone, 0.6); q.stroke([[x, y], [x + l, y + l * 0.5]], 1.4, bone, 0.6); } });
  slab(34, 98, 19, 17, (q) => { q.ink(inky, (z) => { z.oval(34, 98, 11, 13, (dx, dy) => (Math.abs(dx) < 0.08 || Math.abs(Math.abs(dx) - 0.38) < 0.06 ? '#c49c84' : dy < -0.42 ? '#fff8e4' : Math.floor(dy * 9 + 20) % 2 ? bone : '#dcb894')); }); q.oval(29, 90, 1.6, 1.2, inky); q.oval(39, 90, 1.6, 1.2, inky); });
  slab(170, 98, 21, 17, (q) => { q.oval(170, 102, 5.4, 4.6, '#5c3c44'); for (const [x, y] of [[161, 94], [170, 89], [179, 94]] as Pt[]) { q.stroke([[170 + (x - 170) * 0.5, 100 + (y - 100) * 0.4], [x, y]], 4, '#5c3c44', 2.6); q.oval(x, y - 2, 1.4, 1.6, bone); } });
  // The ammonite: a rope of ribs winding in to the nook.
  p.oval(103, 69, 55, 50, '#744850');
  p.ink(inky, (q) => { q.oval(100, 64, 53, 48, '#8c5c50'); for (let i = 0; i <= 330; i += 1) { const t = i / 330; const a = 0.5 + t * TAU * 1.72; const d = 46 - t * 19; const w = 9.6 - t * 5; const x = 100 + Math.cos(a) * d * 1.02; const y = 63.4 + Math.sin(a) * d * 0.9; const rib = Math.floor(a * 7.4) % 2; const lit = Math.cos(a + 2.3); q.oval(x, y, w, w * 0.95, rib ? (lit > 0.2 ? '#fff4d0' : lit < -0.5 ? '#c08c70' : '#f0cc9c') : lit > 0.2 ? '#f0c890' : lit < -0.5 ? '#9c685c' : '#d4a078'); } });
  p.ink(inky, (q) => q.oval(100, 62, 26, 20.8, '#fff0cc'));
  const rim = nook(p, ['#fffae4', '#ecc894', '#a87464'], '#201424', inky, 4.2);
  // Brushes and string: someone is being careful here.
  p.ink(inky, (q) => { q.stroke([[132, 122], [152, 112]], 2.6, '#e46c5c'); q.stroke([[126, 125], [133, 121.6]], 3.4, '#d4dce4'); q.poly([[128, 122], [130, 127], [118, 130], [116, 124]], '#fff4d4'); }); for (const x of [6, 194]) p.ink(inky, (q) => q.rect(x - 1, 54, x + 1, 74, '#fff0d0')); p.stroke([[6, 57], [30, 61], [44, 60]], 0.7, '#ffffff'); p.stroke([[194, 57], [172, 61], [156, 60]], 0.7, '#ffffff');
  return { ground: p, rim };
}

/* 64. Pines going pale one behind another, and a cone the size of a hut. */
export function mistyPines(): World {
  const p = new Paint(); const r = rng('mistypines');
  p.bands(0, H, ['#d8ecec', '#c8e4e4', '#b4d8dc', '#9cc8d0'], 1.4); p.oval(56, 26, 12, 12, '#fffbe4');
  const pine = (x: number, y: number, h: number, c: string, snowy?: string): void => { for (let i = 0; i < 9; i += 1) { const v = i / 9; const w = 3 + v * h * 0.26; const t = y - h + v * h * 0.92; p.poly([[x, t - 4], [x + w * 0.6, t + h * 0.09], [x + w, t + h * 0.15], [x, t + h * 0.12], [x - w, t + h * 0.15], [x - w * 0.6, t + h * 0.09]], c); if (snowy) p.stroke([[x - w * 0.7, t + h * 0.11], [x - w * 0.2, t + h * 0.04]], 0.8, snowy); } p.rect(x - h * 0.02 - 0.5, y - h * 0.1, x + h * 0.02 + 0.5, y + 2, c); };
  for (const [n, y, h, c] of [[17, 74, 34, '#a4d0d4'], [13, 88, 48, '#7cb4bc'], [9, 104, 66, '#5494a4']] as const) { for (let i = 0; i <= n; i += 1) pine((i + (r() - 0.5) * 0.7) * (W / n), y + r() * 4, h * (0.8 + r() * 0.4), c); p.glow((x, v) => (v > y - 22 ? Math.min(0.7, (v - y + 22) / 34 + Math.sin(x / 17 + y) * 0.1) : 0), '#e4f4f0'); }
  for (const [x, y, h] of [[10, 122, 104], [34, 126, 74], [170, 126, 82], [192, 122, 112]] as const) pine(x, y, h, '#2c6478', '#5494a4');
  p.poly([[-2, 118], [40, 113], [100, 116], [160, 112], [202, 118], [202, 130], [-2, 130]], '#2c5c68'); for (let i = 0; i < 70; i += 1) { const x = r() * W; const y = 117 + r() * 12; p.stroke([[x, y], [x + 3, y - 1]], 0.7, i % 2 ? '#c48c5c' : '#4c8c8c'); }
  // The bough, needles, and the cone hung from it.
  p.ink('#142c3c', (q) => q.stroke([[202, 2], [150, 7], [100, 10], [52, 5], [-2, 10]], 6, '#7c5c54', 4)); p.stroke([[200, 0], [150, 5], [100, 8], [52, 3], [0, 8]], 1.2, '#b48c74');
  for (let i = 0; i < 46; i += 1) { const x = i * 4.5; const y = 7 + Math.sin(x / 20) * 2; const c = i % 3; p.ink('#142c3c', (q) => { for (let k = 0; k < 5; k += 1) { const a = 0.5 + k * 0.52 + (r() - 0.5) * 0.2; q.stroke([[x, y], [x + Math.cos(a) * 12, y + Math.sin(a) * 12]], 1.2, ['#3c8c7c', '#5cac84', '#2c7474'][c] as string, 0.6); } }); }
  const cone = (v: number): number => 49 * (v < 0.3 ? Math.sin((0.35 + (v / 0.3) * 0.65) * Math.PI / 2) : Math.cos(((v - 0.3) / 0.7) * 1.36) ** 0.8);
  p.ink('#2c1824', (q) => q.poly([...Array.from({ length: 21 }, (_, i): Pt => [100 + cone(i / 20) * 0.94, 20 + i * 4.6]), ...Array.from({ length: 21 }, (_, i): Pt => [100 - cone(1 - i / 20) * 0.94, 112 - i * 4.6])], '#4c2c30'));
  for (let j = 8; j >= 0; j -= 1) { const v = j / 8; const y = 20 + v * 86; const w = cone(v); const n = Math.max(1, Math.round(w / 13)); for (let i = -n; i <= n; i += 1) { const u = (i + (j % 2 ? 0.5 : 0)) / (n + 0.2); if (Math.abs(u) > 1) continue; const x = 100 + Math.sin(u * 1.4) * w * 0.92; const k = (9.6 - v * 3.4) * (0.7 + 0.34 * Math.cos(u * 1.4)); const lean = u * 5; p.ink('#2c1824', (q) => { q.poly([[x - k * 0.7, y - 6], [x + k * 0.7, y - 6], [x + k + lean * 0.3, y + 3], [x + k * 0.5 + lean, y + 9], [x + lean, y + 13 - v * 3], [x - k * 0.5 + lean, y + 9], [x - k + lean * 0.3, y + 3]], (a, b) => (b > y + 5 ? (a < x + lean ? '#fce0ac' : '#e4b07c') : a < x - k * 0.2 ? '#d49468' : u > 0.4 ? '#8c5444' : '#b07450')); q.oval(x + lean, y + 7.6, 1.4, 1.1, '#7c4838'); }); } }
  p.ink('#2c1824', (q) => q.stroke([[100, 8], [100, 22]], 5, '#7c5c54'));
  p.ink('#2c1824', (q) => q.oval(100, 62, 26.6, 21, '#f8d49c'));
  const rim = nook(p, ['#fff0c8', '#d89c6c', '#8c5444'], '#1c1020', '#2c1824', 4.4);
  p.glow((x, y) => (y > 96 ? Math.min(0.5, (y - 96) / 50 + Math.sin(x / 14 + y / 7) * 0.12) : 0), '#e4f4f0');
  for (const [x, y] of [[150, 52], [44, 78], [146, 98]] as Pt[]) p.ink('#2c1824', (q) => { q.poly([[x, y], [x + 7, y - 4], [x + 9, y + 1]], '#f8d49c'); q.oval(x, y, 1.8, 1.6, '#b07450'); });
  return { ground: p, rim };
}

/* 65. Fog on flat water; one boat with its lamp lit. */
export function foggyMarsh(): World {
  const p = new Paint(); const r = rng('foggymarsh');
  p.bands(0, 76, ['#b0bccc', '#c0c8d0', '#d4d4d0', '#ecdccc'], 1.2); p.oval(150, 44, 11, 11, '#fff4dc');
  for (let i = 0; i < 13; i += 1) { const x = r() * W; const h = 14 + r() * 26; p.stroke([[x, 78], [x + 2, 78 - h]], 1.4, '#a4b4c0'); for (let k = 0; k < 3; k += 1) p.stroke([[x + 1, 78 - h * (0.5 + k * 0.16)], [x + (k % 2 ? 9 : -8), 74 - h * (0.6 + k * 0.18)]], 0.9, '#a4b4c0'); }
  p.bands(74, H, ['#dcd4cc', '#b8c4c8', '#94acb8', '#7494a8', '#5c7c94'], 1.6);
  for (let i = 0; i < 40; i += 1) { const x = r() * W; const y = 80 + r() * 46; p.stroke([[x, y], [x + 8 + r() * 16, y]], 0.6, i % 2 ? '#f4ece0' : '#64869c'); }
  const reed = (x: number, y: number, h: number, c: string, d: string, ink?: string): void => { const draw = (q: Paint): void => { for (let i = 0; i < 7; i += 1) { const l = (i - 3) * 2.4; q.stroke([[x + (i - 3) * 1.4, y], [x + l, y - h * 0.6], [x + l * 2.2, y - h * (0.8 + (i % 3) * 0.1)]], 1.5, i % 2 ? c : d, 0.5); } q.stroke([[x, y - h * 1.02], [x + 0.6, y - h * 0.84]], 3, d); }; if (ink) p.ink(ink, draw); else draw(p); };
  for (let i = 0; i < 12; i += 1) reed(i * 18 + r() * 8, 88, 22 + r() * 12, '#a4b8bc', '#94a8b0');
  p.glow((x, y) => { const k = Math.abs(y - 78 - Math.sin(x / 23) * 3); return k < 13 ? 0.7 * (1 - k / 13) : 0; }, '#f4f0ec');
  // Marsh lights and their long reflections.
  for (const [x, y, k] of [[26, 58, 1], [44, 72, 0.7], [174, 66, 0.9], [160, 82, 0.7]] as const) { p.glow((u, v) => Math.max(0, 0.7 - Math.hypot(u - x, v - y) / (17 * k)), '#a4fce0'); p.oval(x, y, 2.6 * k, 3 * k, '#ffffff'); }
  // The boat, bow on, under a hooped cover: canvas, ribs, lantern.
  p.oval(100, 113, 58, 7, '#54748c'); for (let i = 0; i < 9; i += 1) p.stroke([[60 + i * 3, 114 + i * 1.5], [140 - i * 3, 114 + i * 1.5]], 0.7, i % 2 ? '#e8a45c' : '#3c5c78');
  p.ink('#24243c', (q) => { q.oval(100, 70, 48, 56, (dx, dy) => { if (dy > 0.3) return null; const a = Math.abs(dx); const f = Math.floor((dx + 1) * 5.4); return dx + dy < -1 ? '#ffe4b4' : a > 0.93 ? '#a4605c' : f % 2 ? '#e8b484' : '#d49470'; }); q.oval(100, 70, 40, 47, (_, dy) => (dy > 0.3 ? null : '#6c4450')); });
  p.ink('#24243c', (q) => { for (const x of [66, 134]) q.stroke([[x, 48], [x + (x < 100 ? 6 : -6), 58]], 1, '#ffe4b4'); q.oval(100, 60, 33, 28, '#f0c48c'); });
  p.ink('#24243c', (q) => { q.poly([[44, 84], [156, 84], [148, 104], [128, 116], [100, 120], [72, 116], [52, 104]], (x, y) => { const v = y - Math.abs(x - 100) * -0.12; const b = ((v % 8) + 8) % 8; return b < 0.8 ? '#24445c' : b < 2 ? '#7cb4bc' : x > 126 ? '#3c6c80' : '#4c8c98'; }); q.stroke([[42, 84], [70, 88], [100, 89], [130, 88], [158, 84]], 4.6, '#fff0d4'); q.stroke([[100, 88], [100, 120]], 4, '#fff0d4', 3); });
  p.ink('#24243c', (q) => q.oval(100, 62, 26.4, 20.8, '#ffe4a4'));
  const rim = nook(p, ['#fff4d4', '#e4ac74', '#9c645c'], '#1c1828', '#24243c', 4.2, true);
  p.ink('#24243c', (q) => { q.stroke([[52, 86], [40, 40], [46, 30]], 2, '#7c5450'); q.stroke([[46, 30], [46, 36]], 0.8, '#7c5450'); q.rect(42, 36, 50, 47, '#ffe48c'); q.poly([[41, 37], [46, 32], [51, 37]], '#a4605c'); q.rect(41, 46, 51, 48.4, '#a4605c'); }); p.oval(46, 42, 1.6, 2.6, '#ffffff'); p.glow((x, y) => Math.max(0, 0.6 - Math.hypot(x - 46, y - 42) / 40), '#ffd884');
  for (const [x, y, h] of [[10, 130, 56], [26, 132, 40], [176, 131, 44], [192, 130, 60]] as const) reed(x, y, h, '#7c9c7c', '#a47c5c', '#24344c');
  p.glow((x, y) => { const k = Math.abs(y - 114 - Math.sin(x / 19 + 2) * 4); return k < 9 && Math.abs(x - 100) > 30 ? 0.44 * (1 - k / 9) : 0; }, '#f4f0ec');
  return { ground: p, rim };
}

/* 66. A birch wood after snow, where somebody built somebody. */
export function snowyBirches(): World {
  const p = new Paint(); const r = rng('snowybirches');
  p.bands(0, 94, ['#f8b4b4', '#fccab8', '#fce0c8', '#f4ecec'], 1);
  for (let i = 0; i < 30; i += 1) { const x = r() * W; p.stroke([[x, 90], [x + (r() - 0.5) * 6, 0]], 1 + r() * 2, i % 2 ? '#f0c4c8' : '#e4b8c4'); }
  p.bands(84, H, ['#ffffff', '#f0f4fc', '#dce8f8', '#c4d8f0'], 2);
  const birch = (x: number, y: number, w: number, lean: number, t: readonly [string, string, string]): void => p.ink(t[2], (q) => { const cx = (v: number): number => x + lean * (1 - v / y); for (let v = -2; v < y; v += 0.5) { const k = w * (0.82 + (v / y) * 0.2) / 2; q.rect(cx(v) - k, v, cx(v) + k, v + 0.5, t[0]); q.rect(cx(v) + k * 0.4, v, cx(v) + k, v + 0.5, t[1]); } for (let v = 5 + r() * 8; v < y - 5; v += 5 + r() * 9) { const k = w / 2; const s = r() < 0.5 ? -1 : 1; q.poly([[cx(v) + s * k, v - 1.4], [cx(v) + s * k * (-0.2 + r() * 0.5), v], [cx(v) + s * k, v + 1.6]], t[2]); if (r() < 0.4) q.oval(cx(v), v + 2, k * 0.36, 1.5, t[2]); } });
  for (const [x, w, l] of [[30, 5, 3], [62, 5, -3], [140, 5, 4], [168, 6, -2], [104, 4, 2]] as const) birch(x, 92 + r() * 4, w, l, ['#fcf0f0', '#e0ccd8', '#a48ca4']);
  for (const [x, w, y, l] of [[12, 13, 110, 3], [46, 9, 102, -4], [154, 10, 104, 5], [188, 14, 112, -4]] as const) { p.oval(x + 8, y, w * 1.3, 2.6, '#c4d8f0'); birch(x, y, w, l, ['#ffffff', '#d4d4e8', '#3c344c']); p.ink('#a4b8dc', (q) => { q.oval(x, y + 1, w * 0.9, 3, '#ffffff'); }); }
  for (const [pts] of [[[[12, 34], [28, 24], [38, 25]]], [[[188, 46], [170, 34], [160, 36]]], [[[46, 20], [58, 10], [68, 12]]], [[[154, 22], [142, 12], [130, 13]]]] as const) { p.ink('#3c344c', (q) => q.stroke(pts as readonly Pt[], 1.6, '#6c5c74', 0.8)); p.stroke((pts as readonly Pt[]).map(([x, y]): Pt => [x, y - 1.2]), 1.2, '#ffffff'); }
  // The snowman, whose middle is the best room in the wood.
  p.oval(108, 112, 60, 9, '#a8c4e8');
  p.ink('#34406c', (q) => { q.ball(100, 72, 48, 42, '#ffffff', '#f8faff', '#b4ccec'); q.ball(100, 19, 21, 19, '#ffffff', '#f8faff', '#b4ccec'); });
  p.ink('#34406c', (q) => { q.oval(92, 16, 2.2, 2.6, '#2c2c44'); q.oval(108, 16, 2.2, 2.6, '#2c2c44'); q.poly([[98, 19], [98, 24], [115, 24.6]], '#ff9c4c'); for (const [x, y] of [[90, 25.4], [94, 28.4], [100, 29.6]] as Pt[]) q.oval(x, y, 1.1, 1.1, '#2c2c44'); }); p.oval(86, 22, 3, 2, '#ffc4cc');
  p.ink('#6c1c3c', (q) => { q.stroke([[78, 33], [90, 38], [104, 39], [122, 32]], 6.4, '#e84c64'); q.poly([[116, 34], [124, 32], [137, 54], [128, 58]], '#e84c64'); for (const x of [84, 94, 104, 114]) q.stroke([[x, 33 + (x > 86 && x < 112 ? 2 : 0)], [x + 2, 40]], 1.6, '#ffd4c4'); q.stroke([[124, 47], [134, 44]], 1.8, '#ffd4c4'); });
  for (const s of [-1, 1]) p.ink('#3c2434', (q) => { q.stroke([[100 + s * 45, 58], [100 + s * 62, 42], [100 + s * 70, 38]], 2, '#8c5c4c', 1.2); q.stroke([[100 + s * 62, 42], [100 + s * 64, 33]], 1.4, '#8c5c4c'); q.stroke([[100 + s * 64, 41], [100 + s * 72, 44]], 1.2, '#8c5c4c'); });
  p.ink('#34406c', (q) => q.oval(100, 64, 27, 21.4, '#dcecff'));
  const rim = nook(p, ['#ffffff', '#e4f0ff', '#94b4e0'], '#182040', '#34406c', 4.6);
  for (const [x, y] of [[100, 94], [100, 104]] as Pt[]) p.ink('#6c1c3c', (q) => { q.oval(x, y, 2.6, 2.4, '#e84c64'); q.dot(x - 1, y - 1, '#ffc4c4'); });
  // A redpoll or two, tracks, and snow still coming down.
  p.ink('#4c1c34', (q) => { q.oval(166, 32, 4, 3.4, '#fcd4c4'); q.oval(163.4, 29.6, 2.4, 2.2, '#f05c5c'); q.poly([[169, 32], [175, 34], [169, 35]], '#7c5c64'); q.dot(162.6, 29.4, '#1d1a24'); });
  for (let i = 0; i < 11; i += 1) { const x = 20 + i * 6; const y = 121 - Math.sin(i / 3) * 3; if (i % 3 !== 2) p.oval(x, y, 1.1, 1.8, '#94b4e0'); else { p.oval(x, y, 1.6, 1, '#94b4e0'); } }
  for (let i = 0; i < 90; i += 1) { const x = r() * W; const y = r() * H; if (clearOf(x, y, 28)) p.oval(x, y, i % 5 ? 0.6 : 1.1, i % 5 ? 0.6 : 1.1, '#ffffff'); }
  return { ground: p, rim };
}

/* 67. Everything grey, except what has decided to begin again. */
export function ashGarden(): World {
  const p = new Paint(); const r = rng('ashgarden');
  p.bands(0, 92, ['#a4a4b4', '#b4b0bc', '#c8bcc0', '#e4ccc4', '#f8dcc4'], 1);
  p.poly([[-2, 84], [34, 58], [58, 42], [66, 40], [84, 41], [92, 46], [124, 66], [160, 84]], (x, y) => (Math.sin(x / 4 - y / 9) > 0.7 ? '#847c90' : x > 78 ? '#74708a' : '#948ca0')); for (const [x, y, k] of [[74, 34, 6], [80, 24, 9], [70, 14, 11], [84, 4, 14]] as const) p.oval(x, y, k, k * 0.7, '#d4c8cc');
  p.poly([[104, 86], [140, 66], [176, 60], [202, 66], [202, 90], [104, 90]], '#a498a8');
  for (let y = 78; y < H; y += 0.5) for (let x = 0; x < W; x += 0.5) { const f = y + Math.sin(x / 17 + y / 23) * 3 + Math.sin(x / 41) * 4; const b = ((f % 6.4) + 6.4) % 6.4; if (f < 80) continue; p.dot(x, y, b < 1 ? '#bcb4c0' : b < 2 ? '#a09aac' : b > 5.4 ? '#645f78' : mix('#8c869c', '#544e6c', (y - 78) / 66)); }
  // Burnt stems, and green coming up between.
  for (const [x, h, l] of [[14, 70, 4], [38, 44, -3], [160, 48, 3], [186, 76, -5]] as const) p.ink('#2c2438', (q) => { q.stroke([[x, 108], [x + l * 0.4, 108 - h * 0.5], [x + l, 108 - h]], 4.4, '#4c4058', 1.6); q.stroke([[x + l * 0.4, 108 - h * 0.5], [x + l * 0.4 + (l > 0 ? 11 : -11), 104 - h * 0.76]], 2.2, '#4c4058', 1); q.stroke([[x + l * 0.6, 108 - h * 0.7], [x + (l > 0 ? -7 : 8), 104 - h * 0.92]], 1.6, '#4c4058', 0.8); });
  const sprout = (x: number, y: number, k: number, c?: string): void => { p.oval(x, y + 0.6, 7 * k, 1.8 * k, '#544e6c'); p.ink('#1c3c38', (q) => { q.stroke([[x, y], [x, y - 8 * k]], 1.2, '#7cc45c'); for (const s of [-1, 1]) { q.poly([[x, y - 3 * k], [x + s * 4 * k, y - 8 * k], [x + s * 8 * k, y - 7 * k], [x + s * 5 * k, y - 3 * k]], s < 0 ? '#b4ec74' : '#74c45c'); } }); if (c) p.ink('#5c1c44', (q) => { for (const [u, v] of ring(x, y - 11 * k, 3 * k, 2.8 * k, 6)) q.oval(u, v, 2 * k, 1.9 * k, c); q.oval(x, y - 11 * k, 1.8 * k, 1.7 * k, '#ffe884'); }); };
  for (const [x, y, k, c] of [[30, 96, 0.7, ''], [58, 92, 0.6, '#ff94b4'], [146, 94, 0.7, '#ffb45c'], [172, 100, 0.8, ''], [8, 116, 1, '#c48cf4'], [44, 118, 1.1, ''], [190, 116, 1.1, '#ff94b4'], [160, 121, 1.1, '#c48cf4']] as const) sprout(x, y, k, c || undefined);
  // The nook: a king protea, opened in the ash.
  const leaf = (a: number, l: number, c: string): void => p.ink('#1c3c38', (q) => { const u = Math.cos(a); const v = Math.sin(a); q.poly([[100, 92], [100 + u * l * 0.5 - v * 7, 92 + v * l * 0.4 + u * 7], [100 + u * l, 92 + v * l * 0.7], [100 + u * l * 0.5 + v * 7, 92 + v * l * 0.4 - u * 7]], c); q.stroke([[100, 92], [100 + u * l * 0.9, 92 + v * l * 0.63]], 0.8, '#e4f8a4'); });
  p.oval(100, 112, 58, 8, '#4c4664'); for (const [a, c] of [[0.1, '#5cac64'], [3.04, '#84cc6c'], [0.62, '#4c9c64'], [2.52, '#74bc64'], [1.2, '#5cac64'], [1.94, '#84cc6c']] as const) leaf(a, 60, c);
  for (const [n, l, w, t, o] of [[17, 53, 7, ['#ffb4a4', '#f07484', '#b43c6c'], 0], [15, 46, 6.6, ['#ffd0b4', '#ff948c', '#d45478'], 0.2], [13, 38, 6, ['#fff0d0', '#ffbc9c', '#f07c84'], 0.1]] as const) for (let i = 0; i < n; i += 1) { const a = (i / n) * TAU + o; const c = Math.cos(a); const s = Math.sin(a); p.ink('#5c1c3c', (q) => q.poly([[100 + c * 20 - s * w * 0.6, 62 + s * 17 + c * w * 0.6], [100 + c * l * 0.72 - s * w, 62 + s * l * 0.66 + c * w], [100 + c * l, 62 + s * l * 0.9], [100 + c * l * 0.72 + s * w, 62 + s * l * 0.66 - c * w], [100 + c * 20 + s * w * 0.6, 62 + s * 17 - c * w * 0.6]], (x, y) => { const d = -(x - 100) * s + (y - 62) * c; return Math.abs(d) < 0.8 ? t[0] : d * (c - s) > 0 ? t[2] : t[1]; })); }
  p.ink('#5c1c3c', (q) => { q.oval(100, 62, 27.4, 21.6, (dx, dy) => (Math.sin(Math.atan2(dy, dx) * 40) > 0 ? '#ffffff' : '#ffe0bc')); });
  const rim = nook(p, ['#ffffff', '#ffd4a4', '#dc7c74'], '#24142c', '#5c1c3c', 4.2);
  for (let i = 0; i < 44; i += 1) { const x = r() * W; const y = r() * 100; if (clearOf(x, y, 28)) p.dot(x, y, i % 4 ? '#f4ece8' : '#ffb46c'); }
  return { ground: p, rim };
}

/* 68. Under the leaves of a strawberry bed in June. */
export function strawberry(): World {
  const p = new Paint(); const r = rng('strawberry');
  p.bands(0, H, ['#fff4b4', '#e4f49c', '#b4e08c', '#84c47c', '#4c9c6c', '#2c745c'], 1.4);
  for (let i = 0; i < 14; i += 1) { const x = r() * W; const y = r() * 60; const k = 4 + r() * 8; p.glow((u, v) => (Math.hypot(u - x, v - y) < k ? 0.4 : 0), '#fffff0'); }
  const seedy = (x: number, y: number, k: number, t: readonly [string, string, string], seeds: boolean): void => {
    p.ink('#5c1430', (q) => { const pts: Pt[] = Array.from({ length: 40 }, (_, i): Pt => { const a = (i / 40) * TAU; const s = Math.sin(a); const w = s > 0 ? 1 - s * s * 0.42 : 1; return [x + Math.cos(a) * 46 * k * w, y + (s > 0 ? s * 54 : s * 34) * k]; }); q.poly(pts, (u, v) => { const d = (u - x) / (46 * k) + (v - y) / (50 * k); const seam = (Math.round(u * 2) + Math.round(v * 2)) % 2 === 0; return d < -0.72 || (d < -0.6 && seam) ? t[0] : d > 0.62 || (d > 0.5 && seam) ? t[2] : t[1]; }); });
    if (seeds) for (let j = -3; j < 6; j += 1) for (let i = -4; i <= 4; i += 1) { const v = y + j * 9.4 * k; const w = v > y ? 1 - ((v - y) / (54 * k)) ** 2 * 0.62 : 1 - ((y - v) / (34 * k)) ** 2 * 0.4; const u = x + Math.sin((i + (j % 2 ? 0.5 : 0)) * 0.36) * 45 * k * w; if (Math.abs(u - x) > 37 * k * w || w < 0.36 || v > y + 43 * k) continue; p.oval(u, v + 0.7 * k, 1.9 * k, 2.6 * k, t[2]); p.oval(u, v, 1.4 * k, 2.1 * k, '#ffe47c'); p.dot(u - 0.4 * k, v - 0.8 * k, '#ffffff'); }
    p.ink('#1c4434', (q) => { q.stroke([[x, y - 32 * k], [x + 4 * k, y - 60 * k]], 5 * k, '#8ccc5c'); for (let i = 0; i < 9; i += 1) { const a = 0.14 + (i / 8) * (Math.PI - 0.28); const l = (30 + (i % 2) * 7) * k; const c = Math.cos(a); const s = Math.sin(a) * 0.62; q.poly([[x - s * 8 * k, y - 34 * k + c * 5 * k], [x + c * l * 0.55 - s * 7 * k, y - 34 * k + s * l * 0.55 + c * 4 * k], [x + c * l, y - 34 * k + s * l], [x + c * l * 0.55 + s * 7 * k, y - 34 * k + s * l * 0.55 - c * 4 * k], [x + s * 8 * k, y - 34 * k - c * 5 * k]], i % 2 ? '#a4dc64' : '#6cb858'); } });
  };
  const leaf = (x: number, y: number, k: number, a: number, t: readonly [string, string]): void => p.ink('#1c4434', (q) => { for (const o of [-1.1, 1.1, 0]) { const c = Math.cos(a + o); const s = Math.sin(a + o); const pts: Pt[] = []; for (let i = 0; i <= 22; i += 1) { const v = i / 22; const side = v < 0.5 ? 1 : -1; const d = v < 0.5 ? v * 2 : 2 - v * 2; const w = Math.sin(Math.PI * d ** 0.8) * 9 * k * (i % 2 ? 1 : 0.84); pts.push([x + c * d * 24 * k - s * w * side, y + s * d * 24 * k + c * w * side]); } q.poly(pts, (u, v) => { const d = -(u - x) * s + (v - y) * c; const e = (u - x) * c + (v - y) * s; return Math.abs(d) < 0.6 || Math.abs(((e - Math.abs(d)) % (5 * k)) + (e < Math.abs(d) ? 5 * k : 0)) < 0.7 ? mix(t[0], '#ffffff', 0.34) : d * c > 0 ? t[1] : t[0]; }); } });
  leaf(8, 34, 1.4, 0.3, ['#84c46c', '#5ca464']); leaf(194, 30, 1.5, 2.7, ['#84c46c', '#5ca464']); leaf(26, 6, 1.2, 0.9, ['#a4dc74', '#74bc64']); leaf(172, 2, 1.2, 1.9, ['#a4dc74', '#74bc64']);
  p.ink('#1c4434', (q) => { q.stroke([[34, 24], [30, 48]], 2, '#8ccc5c'); q.stroke([[168, 20], [172, 52]], 2, '#8ccc5c'); q.stroke([[20, 128], [10, 88]], 2, '#8ccc5c'); });
  seedy(30, 74, 0.42, ['#ffb4a4', '#f45c60', '#b42c50'], true); seedy(172, 78, 0.46, ['#f8fcc4', '#d8e48c', '#a4bc64'], true);
  for (let i = 0; i < 50; i += 1) { const x = i * 4.2; p.ink('#a47434', (q) => q.stroke([[x, 122 + r() * 6], [x + 14 * (r() - 0.3), 116 + r() * 10]], 1.8, i % 2 ? '#fce49c' : '#e0b45c')); }
  p.oval(100, 119, 40, 6, '#8c6434'); seedy(100, 60, 1.05, ['#ffa494', '#f04458', '#b01c4c'], true);
  p.ink('#5c1430', (q) => q.oval(100, 62, 27, 21.4, '#ffd8c8'));
  const rim = nook(p, ['#fff4ec', '#ffa89c', '#d44860'], '#2c0c24', '#5c1430', 4.4, true);
  const flower = (x: number, y: number, k: number): void => p.ink('#5c7c6c', (q) => { for (const [u, v] of ring(x, y, 4.4 * k, 4 * k, 5, -1.57)) q.oval(u, v, 3.4 * k, 3.2 * k, '#ffffff'); q.oval(x, y, 2.8 * k, 2.6 * k, '#ffd84c'); q.dot(x, y, '#d49424'); });
  flower(10, 86, 1.3); flower(148, 34, 1); flower(54, 22, 1); flower(186, 112, 1.4); flower(56, 114, 1.1);
  leaf(-4, 124, 1.3, -0.5, ['#5cac64', '#3c8458']); leaf(206, 128, 1.3, 3.6, ['#5cac64', '#3c8458']);
  return { ground: p, rim };
}

/* 69. A cave shaped by sound: arch inside arch inside arch. */
export function echoChamber(): World {
  const p = new Paint(); const r = rng('echochamber');
  const cs = ['#2c1c4c', '#40285c', '#583470', '#744484', '#945898', '#b870a8', '#dc90b4', '#f8b8bc', '#ffe0c8'];
  // Each ring steps back toward the light, edge lit from within.
  for (let i = 0; i < cs.length; i += 1) { const k = 1 - i / 9.6; const c = cs[i] as string; const pts: Pt[] = Array.from({ length: 72 }, (_, j): Pt => { const a = (j / 72) * TAU; const w = 1 + Math.sin(a * 5 + i * 1.3) * 0.035 + Math.sin(a * 3 - i * 0.8) * 0.04; return [100 + Math.cos(a) * 128 * k * w, 63 + Math.sin(a) * 88 * k * w]; }); if (i) p.ink('#1c1034', (q) => { q.poly(pts, mix(c, '#ffffff', 0.4)); q.poly(pts.map(([x, y]): Pt => [100 + (x - 100) * 0.975, 63 + (y - 63) * 0.975 + 0.4]), (x, y) => { const n = Math.sin(Math.atan2(y - 63, x - 100) * 34 + i * 2); return n > 0.82 ? mix(c, '#1c1034', 0.22) : c; }); }); else p.rect(0, 0, W, H, c); }
  p.fleck(['#2c1c4c', '#40285c', '#583470'], '#744484', 120, r, [[0, 0], [1, 0]]);
  // Dripstone from the nearest ring, and floor pillars answering it.
  for (const [x, l, w] of [[8, 44, 7], [24, 26, 5], [40, 16, 4], [160, 18, 4], [176, 30, 6], [193, 48, 7]] as const) { p.ink('#1c1034', (q) => q.poly([[x - w, -2], [x + w, -2], [x + 0.8, l], [x - 0.8, l]], (u) => (u < x - w * 0.1 ? '#6c4888' : '#40285c'))); p.ink('#1c1034', (q) => q.poly([[x - w * 1.2, 130], [x - 1, 130 - l * 0.8], [x + 1, 130 - l * 0.8], [x + w * 1.2, 130]], (u) => (u < x ? '#7c5494' : '#4c3068'))); }
  // Swiftlet nests like little cups, and birds drawn in the air.
  for (const [x, y] of [[38, 46], [32, 78], [164, 44], [170, 80], [50, 102], [150, 104]] as Pt[]) p.ink('#1c1034', (q) => { q.oval(x, y, 7, 5, (_, dy) => (dy < -0.1 ? null : dy < 0.3 ? '#fff8e8' : '#e0c4c8')); q.oval(x, y - 0.6, 6, 1.6, '#745070'); for (const d of [-2.6, 1.6]) { q.oval(x + d, y - 2.4, 1.9, 1.9, '#5c4c7c'); q.dot(x + d, y - 2, '#ffd47c'); } });
  const bird = (x: number, y: number, k: number, s: number): void => p.ink('#1c1034', (q) => { q.poly([[x, y], [x - s * 6 * k, y - 7 * k], [x - s * 15 * k, y - 8 * k], [x - s * 5 * k, y + 1 * k]], '#6c5c94'); q.poly([[x, y], [x + s * 7 * k, y - 5 * k], [x + s * 14 * k, y - 3 * k], [x + s * 5 * k, y + 2 * k]], '#544878'); q.oval(x, y + 0.6 * k, 4 * k, 2.2 * k, '#6c5c94'); }); bird(66, 20, 0.7, 1); bird(134, 18, 0.7, -1); bird(20, 62, 0.8, 1); bird(184, 64, 0.8, -1);
  p.ink('#1c1034', (q) => { q.oval(100, 62, 30, 24, '#ffe0c8'); q.oval(100, 62, 27, 21.6, '#fff8e4'); });
  const rim = nook(p, ['#fffdf0', '#f8b8bc', '#a85c94'], '#180c2c', '#1c1034', 4.4, true);
  // The sound itself: broken rings leaving the door.
  for (const [k, c] of [[40, '#ffffff'], [51, '#fff0f4'], [63, '#ffe0f0']] as const) for (let i = 0; i < 700; i += 1) { const a = (i / 700) * TAU; if (Math.floor(a * 5) % 3 === 0) continue; p.oval(100 + Math.cos(a) * k * 1.12, 62.5 + Math.sin(a) * k * 0.84, 0.6, 0.6, c); }
  return { ground: p, rim };
}

/* 70. The desert at midnight, cactus arms up, the ground still warm. */
export function nightDesert(): World {
  const p = new Paint(); const r = rng('nightdesert');
  p.bands(0, 96, ['#0c1c4c', '#14285c', '#1c3a70', '#2c5484', '#4c7c98', '#84a8a4'], 0.6);
  for (let i = 0; i < 190; i += 1) star(p, r() * W, r() * 84, i % 3 ? '#a4d0f4' : '#fff4d4', i % 8 === 0);
  p.glow((x, y) => Math.max(0, 0.5 - Math.hypot(x - 156, y - 28) / 52), '#a4c4e4'); p.oval(156, 28, 15, 15, '#fff4cc'); p.oval(156, 28, 15, 15, (dx, dy) => (dx + dy > 0.8 ? '#e4d4b0' : null)); for (const [x, y, k] of [[151, 24, 3], [160, 32, 3.6], [161, 22, 1.8]] as const) p.oval(x, y, k, k * 0.9, '#ecdcb4');
  p.poly([[-2, 94], [10, 74], [36, 74], [42, 82], [60, 82], [70, 94]], '#345478'); p.poly([[130, 94], [142, 78], [166, 78], [172, 70], [186, 70], [202, 86], [202, 96]], '#345478');
  p.bands(88, H, ['#54688c', '#445880', '#344870', '#283860'], 3); for (let i = 0; i < 26; i += 1) { const x = r() * W; const y = 94 + r() * 32; p.stroke([[x, y], [x + 8, y - 1], [x + 18, y]], 0.7, i % 2 ? '#7488a4' : '#24305c'); }
  const saguaro = (x: number, y: number, k: number, w: number, arms: readonly (readonly [number, number, number, number])[], big = false): void => {
    const limb = (q: Paint, pts: readonly Pt[], t: number): void => { q.stroke(pts, t, '#2c7c74'); for (const o of [-0.34, 0, 0.32]) q.stroke(pts.map(([u, v]): Pt => [u + o * t, v + (o ? 0 : -t * 0.1)]), t * 0.1 + 0.4, o < 0 ? '#74c4a0' : o ? '#1c4c5c' : '#4ca48c'); };
    p.oval(x + 5 * k, y, w * 1.4, 2.6 * k, '#1c2850');
    p.ink('#0c1838', (q) => { for (const [s, at, out, up] of arms) limb(q, [[x + s * w * 0.3, y - at], [x + s * out * 0.8, y - at], [x + s * out, y - at - 4 * k], [x + s * out, y - at - up]], w * 0.56); });
    if (!big) p.ink('#0c1838', (q) => limb(q, [[x, y], [x, y - 40 * k]], w));
    for (const [s, at, out, up] of arms) for (const d of [-2, 0, 2]) p.ink('#5c2c54', (q) => { q.oval(x + s * out + d * k * 1.2, y - at - up - w * 0.3 - (d ? 0 : 1.6), 1.9 * k, 1.7 * k, d ? '#ffffff' : '#ffe48c'); });
  };
  saguaro(20, 104, 1, 10, [[-1, 14, 12, 14], [1, 20, 12, 16]]); saguaro(178, 100, 0.8, 8, [[1, 12, 10, 12], [-1, 18, 10, 10]]); saguaro(46, 95, 0.4, 4, [[1, 7, 5, 6]]); saguaro(140, 94, 0.36, 4, [[-1, 6, 5, 6]]);
  // The grandparent saguaro: one wide trunk with an owl's door.
  saguaro(100, 122, 1.8, 26, [[-1, 44, 58, 32], [1, 34, 57, 46]], true);
  p.ink('#0c1838', (q) => { q.poly([[66, 124], [64, 80], [64, 42], [68, 22], [80, 8], [100, 3], [120, 8], [132, 22], [136, 42], [136, 80], [134, 124]], (x) => { const u = Math.asin(Math.max(-1, Math.min(1, (x - 100) / 36))); const f = ((u * 4.6 + 40) % 1 + 1) % 1; const b = x < 78 ? '#74c4a0' : x > 118 ? '#24646c' : '#3c9484'; return f < 0.12 ? '#14384c' : f < 0.3 ? mix(b, '#c4f4c4', 0.4) : f > 0.8 ? mix(b, '#14384c', 0.35) : b; }); });
  for (let j = 0; j < 14; j += 1) for (let i = -4; i <= 4; i += 1) { const x = 100 + Math.sin((i + 0.2) / 4.6) * 36; const y = 14 + j * 8 + (i % 2 ? 4 : 0); if (!clearOf(x, y, 33) || (y < 24 && Math.abs(i) > 2)) continue; p.dot(x, y, '#fff4d4'); p.dot(x - 0.5, y - 1, '#fff4d4'); p.dot(x + 0.5, y - 1, '#fff4d4'); p.dot(x - 1, y + 0.5, '#fff4d4'); }
  for (const [x, y] of [[82, 6], [100, 1], [118, 6]] as Pt[]) p.ink('#5c2c54', (q) => { for (const [u, v] of ring(x, y, 4, 3, 7)) q.oval(u, v, 2.4, 2, '#ffffff'); q.oval(x, y, 2.4, 1.9, '#ffd45c'); });
  p.ink('#0c1838', (q) => q.oval(100, 62, 27, 21.6, '#e4b480'));
  const rim = nook(p, ['#fff0c4', '#d09c74', '#845c64'], '#180c24', '#0c1838', 4.4, true);
  p.glow((x, y) => (Math.hypot((x - 100) / 30, (y - 62) / 24) < 1 && Math.hypot((x - 100) / 21, (y - 62) / 16) > 1 ? 0.16 : 0), '#ffc46c');
  for (const [x, y, k] of [[34, 120, 1], [164, 118, 1.1]] as const) p.ink('#0c1838', (q) => { for (const [dx, dy] of [[0, 0], [-8, 2], [7, 3]] as const) { q.ball(x + dx * k, y + dy * k, 6 * k, 5 * k, '#a4e0ac', '#4ca48c', '#24646c'); q.oval(x + dx * k, y + (dy - 5) * k, 2 * k, 1.6 * k, '#ff8cb4'); } });
  return { ground: p, rim };
}

/* 71. Striped fields, a stiff breeze, and a mill with the kettle on. */
export function windmill(): World {
  const p = new Paint(); const r = rng('windmill');
  p.bands(0, 90, ['#64bcf0', '#8cd0f4', '#b4e4f8', '#e0f4f4'], 0.6);
  for (const [x, y, k] of [[24, 22, 1.2], [176, 18, 1.1], [150, 46, 0.7], [44, 52, 0.7]] as const) for (const [dx, dy, s] of [[-10, 1, 7], [-1, -4, 10], [10, 0, 8], [2, 3, 9]] as const) p.oval(x + dx * k, y + dy * k, s * k, s * 0.66 * k, dy > 2 ? '#e4f0fc' : '#ffffff');
  p.poly([[-2, 84], [40, 74], [100, 80], [150, 72], [202, 80], [202, 92], [-2, 92]], '#94d09c');
  // Rows curve over the hill in every color the bulbs come in.
  const rows = ['#ff6c7c', '#ff9cb4', '#ffd84c', '#ffffff', '#ffa04c', '#c484ec']; for (let y = 78; y < H; y += 0.5) for (let x = 0; x < W; x += 0.5) { const top = 84 - Math.cos((x - 100) / 60) * 5; if (y < top) continue; const d = (y - 58) / 34; const u = (x - 100) / d + Math.sin(y / 20) * 1.4; const i = Math.floor(u / 9.4 + 100); const f = ((u / 9.4) % 1 + 1) % 1; const tex = (Math.round(x * 2) + Math.round(y * 2) * 3) % 5; p.dot(x, y, f < 0.28 ? (f < 0.06 ? '#3c7c54' : '#6cbc64') : tex === 0 ? '#5cac5c' : tex === 1 ? mix(rows[i % 6] as string, '#8c2c64', 0.22) : (rows[i % 6] as string)); }
  // The mill: thatch-green skirt, cream cap, gallery, four sails.
  p.oval(108, 118, 50, 6, '#3c7c54');
  p.ink('#38283c', (q) => { q.poly([[56, 118], [66, 74], [72, 34], [128, 34], [134, 74], [144, 118]], (x, y) => { const row = Math.floor(y / 5); const u = ((x + (row % 2) * 4) % 8 + 8) % 8; const lit = x < 82 - (y - 34) * 0.12; return y % 5 < 0.6 || u < 0.5 ? '#a45c54' : x > 122 + (y - 34) * 0.12 ? '#b86458' : lit ? '#f4ac84' : '#dc8468'; }); q.poly([[66, 36], [72, 18], [84, 8], [100, 4], [116, 8], [128, 18], [134, 36]], (x, y) => (Math.sin(x * 0.9 + y * 0.3) > 0.7 ? '#3c7480' : x < 90 ? '#7cc4bc' : '#549c9c')); q.rect(64, 34, 136, 38, '#fff4dc'); });
  const sail = (a: number): void => { const c = Math.cos(a); const s = Math.sin(a); const at = (d: number, o: number): Pt => [100 + c * d - s * o, 22 + s * d + c * o]; p.ink('#38283c', (q) => { q.poly([at(17, 1.6), at(66, 1.6), at(66, 13), at(17, 13)], (x, y) => { const d = (x - 100) * c + (y - 22) * s; const o = -(x - 100) * s + (y - 22) * c; return ((d % 6) + 6) % 6 < 0.8 || Math.abs(o - 7) < 0.5 ? '#c4846c' : '#fffaec'; }); q.stroke([at(0, 0), at(68, 0)], 2.4, '#a46854'); }); };
  for (const a of [-0.42, Math.PI + 0.42 - 0.84, -0.42 - Math.PI / 2]) sail(a);
  p.ink('#38283c', (q) => { q.oval(100, 22, 5.4, 5.4, '#ffd45c'); q.oval(100, 22, 2, 2, '#c4846c'); });
  p.ink('#38283c', (q) => q.oval(100, 62, 28, 22, '#fff4dc'));
  const rim = nook(p, ['#ffffff', '#fcdca4', '#c08464'], '#201428', '#38283c', 4.2, true);
  p.ink('#38283c', (q) => { q.rect(50, 90, 150, 94, '#fff4dc'); for (let x = 52; x <= 148; x += 8) q.rect(x, 84, x + 1.4, 91, '#fff4dc'); q.rect(50, 83, 150, 85, '#fff4dc'); for (const x of [62, 138]) q.stroke([[x, 94], [x + (x < 100 ? 8 : -8), 104]], 2, '#c4846c'); });
  p.ink('#38283c', (q) => { q.oval(100, 106, 9, 9, '#549c9c'); q.rect(91, 106, 109, 119, '#549c9c'); q.rect(99.6, 98, 100.4, 119, '#38283c'); q.oval(97, 110, 0.9, 0.9, '#ffd45c'); }); for (const x of [78, 122]) for (let i = 0; i < 5; i += 1) p.ink('#38283c', (q) => q.oval(x + (i - 2) * 2.4, 88 - (i % 2) * 2, 1.9, 1.8, i % 2 ? '#ff6c7c' : '#ffd84c'));
  const sheep = (x: number, y: number, k: number, s: number): void => { p.ink('#38283c', (q) => { for (const d of [-3, 3]) q.rect(x + d * k - 0.6, y - 1, x + d * k + 0.6, y + 4 * k, '#4c4054'); for (const [dx, dy] of [[-4, 0], [4, 0], [0, -2.4], [-2, 1.6], [3, 1.6]] as const) q.oval(x + dx * k, y + (dy - 3) * k, 3.8 * k, 3.4 * k, '#fffaf0'); q.oval(x + s * 7 * k, y - 4.6 * k, 2.6 * k, 2.8 * k, '#4c4054'); }); }; sheep(26, 98, 1, 1); sheep(172, 100, 1.1, -1); sheep(40, 92, 0.6, -1);
  void r; return { ground: p, rim };
}

/* 72. Halfway over the gorge, a knot of vines has become a hammock. */
export function vineBridge(): World {
  const p = new Paint(); const r = rng('vinebridge');
  p.bands(0, H, ['#fff0b4', '#e4f4bc', '#b4e8c4', '#84d4c8', '#54b4c0', '#3490b0', '#246c98'], 1);
  p.glow((x, y) => { const k = (x * 0.8 + y * 0.5) % 46; return k < 10 ? 0.3 * (1 - y / 120) : 0; }, '#ffffe4');
  // The far walls of the gorge, stepping down into blue.
  for (const [w, c, d] of [[74, '#94d8c0', '#84ccbc'], [54, '#5cb4a8', '#4ca4a0'], [34, '#34887c', '#247870']] as const) for (const s of [-1, 1]) { const x0 = s < 0 ? 0 : W; const pts: Pt[] = [[x0, -2]]; for (let y = -2; y <= 130; y += 8) pts.push([x0 - s * (w * (1 - y / 260) + Math.sin(y / 9 + w) * 4 + (r() - 0.5) * 5), y]); pts.push([x0, 130]); p.poly(pts, (x, y) => (Math.sin(x / 3 + y / 14 + w) > 0.6 ? d : c)); for (let i = 0; i < 9; i += 1) { const y = r() * 120; p.oval(x0 - s * w * 0.8 * r(), y, 9, 4, mix(c, '#d4f48c', 0.3)); } }
  p.poly([[50, 34], [57, 34], [60, 130], [48, 130]], (x) => (Math.sin(x * 3) > 0 ? '#ffffff' : '#c4f4f4')); for (let i = 0; i < 24; i += 1) p.oval(r() * W, 122 + r() * 8, 14, 4, i % 2 ? '#e4fcf8' : '#b4ece8');
  // The bridge: two ropes, planks between, sagging to the middle.
  const sag = (x: number, top: number, d: number): number => top + d * (1 - ((x - 100) / 104) ** 2);
  const rope = (top: number, d: number, w: number, c: string): Pt[] => { const pts: Pt[] = Array.from({ length: 41 }, (_, i): Pt => [-4 + i * 5.2, sag(-4 + i * 5.2, top, d)]); p.ink('#1c2c2c', (q) => q.stroke(pts, w, c)); return pts; };
  for (let x = 2; x < W; x += 9) p.ink('#1c2c2c', (q) => q.stroke([[x, sag(x, -6, 16)], [x + 1, sag(x, 14, 20)]], 1.1, '#7ca454'));
  for (let x = -2; x < W; x += 6.6) { const y = sag(x, 14, 20); p.ink('#1c2c2c', (q) => { const t = (x - 100) / 104 * -0.36; q.poly([[x - 2.8, y - 2 - t * 3], [x + 2.8, y - 2 + t * 3], [x + 3.4, y + 4 + t * 3], [x - 3.4, y + 4 - t * 3]], Math.floor(x) % 3 ? '#c48c5c' : '#e4b47c'); }); }
  const low = rope(17, 21, 2.2, '#8cb45c'); const high = rope(-6, 16, 2.2, '#a4cc6c'); void high;
  low.forEach(([x, y], i) => { if (i % 3) return; const l = 8 + r() * 16; if (Math.abs(x - 100) < 40) return; p.ink('#1c2c2c', (q) => { q.stroke(wavy(x, y, y + l, 1.4, 5, i), 1.2, '#7ca454', 0.7); for (let v = 4; v < l; v += 4) q.oval(x + (v % 8 ? 2 : -2), y + v, 2, 1.2, '#b4e06c'); q.oval(x, y + l + 1, 2, 2, i % 2 ? '#ff7c9c' : '#ffc45c'); }); });
  // The hammock knot: vines wound round and round a hollow.
  for (const [x0, x1] of [[72, 78], [128, 122], [86, 88], [114, 112]] as Pt[]) p.ink('#1c2c2c', (q) => q.stroke([[x0, sag(x0, 15, 21)], [x1, 48]], 3, '#8cb45c'));
  p.ink('#1c2c2c', (q) => { q.oval(100, 68, 43, 35, '#4c7c44'); for (let i = 0; i < 26; i += 1) { const tilt = (i % 2 ? 1 : -1) * (0.12 + r() * 0.2); const k = 0.78 + r() * 0.2; const c = ['#a4d06c', '#74ac54', '#c4e484', '#5c944c'][i % 4] as string; const a0 = r() * TAU; const pts: Pt[] = Array.from({ length: 16 }, (_, j): Pt => { const a = a0 + (j / 15) * 2.6; const x = Math.cos(a) * 42 * k; const y = Math.sin(a) * 34 * k; return [100 + x * Math.cos(tilt) - y * Math.sin(tilt), 68 + x * Math.sin(tilt) + y * Math.cos(tilt)]; }); q.stroke(pts, 4, '#34603c'); q.stroke(pts, 2.8, c); } });
  p.ink('#1c2c2c', (q) => q.oval(100, 62, 27, 21.4, '#e4f49c'));
  const rim = nook(p, ['#f4ffbc', '#a8d468', '#5c944c'], '#14202c', '#1c2c2c', 4.4);
  for (const [x, y, c] of [[64, 52, '#ff7c9c'], [136, 82, '#ffb45c'], [76, 94, '#ffffff'], [128, 42, '#ff7c9c'], [112, 98, '#ffb45c']] as const) p.ink('#5c1c3c', (q) => { for (const [u, v] of ring(x, y, 3.2, 3, 5)) q.oval(u, v, 2.4, 2.2, c); q.oval(x, y, 1.6, 1.5, '#fff48c'); });
  for (const [x, l, o] of [[88, 18, 0], [104, 24, 2], [120, 14, 1]] as const) p.ink('#1c2c2c', (q) => { q.stroke(wavy(x, 100, 100 + l, 1.6, 4, o), 1.6, '#8cb45c', 0.8); q.oval(x, 101 + l, 2.4, 1.8, '#b4e06c'); });
  // Broad leaves close to us, and a morpho crossing.
  for (const [x, y, a] of [[-4, 124, -0.6], [-4, 100, -0.2], [204, 126, -2.5], [204, 98, -2.9], [204, 8, 2.8], [-4, 6, 0.4]] as const) p.ink('#0c2c34', (q) => { const c = Math.cos(a); const s = Math.sin(a); q.poly([[x, y], [x + c * 14 - s * 9, y + s * 14 + c * 9], [x + c * 34 - s * 5, y + s * 34 + c * 5], [x + c * 42, y + s * 42], [x + c * 34 + s * 5, y + s * 34 - c * 5], [x + c * 14 + s * 9, y + s * 14 - c * 9]], (u, v) => (-(u - x) * s + (v - y) * c < 0 ? '#5cb864' : '#2c8c5c')); q.stroke([[x, y], [x + c * 39, y + s * 39]], 1, '#b4ec84'); });
  p.ink('#14204c', (q) => { q.poly([[160, 74], [150, 64], [146, 71], [152, 78]], '#4c9cfc'); q.poly([[160, 74], [172, 66], [174, 74], [166, 79]], '#74b8ff'); q.poly([[160, 75], [154, 84], [160, 82]], '#3474dc'); q.poly([[160, 75], [168, 84], [162, 82]], '#4c9cfc'); q.stroke([[160, 71], [160, 81]], 1.4, '#2c2040'); });
  return { ground: p, rim };
}
