/** Batch five: the fifth place from each of the twelve kinds of world. */
import { nook, star, type Pt, type World } from './scenes';
import { H, mix, Paint, rng, W, wavy } from './paint';

const TAU = Math.PI * 2;
const arc = (x0: number, y0: number, x1: number, y1: number, lift: number): Pt[] => Array.from({ length: 13 }, (_, i): Pt => { const t = i / 12; return [x0 + (x1 - x0) * t, y0 + (y1 - y0) * t * t - Math.sin(t * Math.PI) * lift]; });

/* 49. Low tide at sunset, the trees standing up on their toes. */
export function mangrove(): World {
  const p = new Paint(); const r = rng('mangrove');
  p.bands(0, 76, ['#f47c7c', '#fc9c7c', '#ffbc84', '#ffd89c', '#fff0bc'], 0.8);
  p.oval(152, 60, 15, 15, '#fff8d4'); p.oval(152, 60, 11, 11, '#ffffff');
  for (const [x, y, w] of [[30, 18, 30], [70, 24, 22], [170, 30, 26], [130, 14, 22]] as const) { p.oval(x, y, w, 2.4, '#ffd4b0'); p.oval(x + 6, y + 2.4, w * 0.6, 1.4, '#e8808c'); }
  p.bands(72, H, ['#ffc890', '#e49c84', '#b87c80', '#8c6478', '#6c4c68'], 1);
  for (let i = 0; i < 34; i += 1) { const x = r() * W; const y = 76 + r() * 34; p.stroke([[x, y], [x + 5 + r() * 9, y]], 0.7, i % 2 ? '#fff0c4' : '#a46c7c'); }
  const tree = (x: number, y: number, k: number, c: string): void => { p.stroke([[x, y - 16 * k], [x + 2 * k, y - 40 * k]], 4 * k, c, 2 * k); for (const s of [-1, 1]) for (const d of [7, 13, 19]) p.stroke(arc(x, y - 18 * k, x + s * d * k, y, 3 * k), 1.6 * k, c); for (let i = 0; i < 9; i += 1) p.oval(x + (r() - 0.5) * 38 * k, y - 44 * k + (r() - 0.5) * 14 * k, 11 * k, 6 * k, c); };
  tree(22, 82, 0.8, '#b4607c'); tree(182, 82, 0.9, '#b4607c'); tree(58, 80, 0.55, '#cc7480'); tree(142, 79, 0.5, '#cc7480');
  // Mudbank with little pools and breathing roots.
  p.ink('#38203c', (q) => q.poly([[-2, 108], [30, 101], [70, 97], [130, 97], [172, 101], [202, 107], [202, 130], [-2, 130]], (x, y) => { const n = Math.sin(x / 9 + y / 3) + Math.sin(x / 21 - y / 5); return y < 101 ? '#c08c80' : n > 1.2 ? '#a87478' : n < -1.2 ? '#6c4860' : '#8c5c6c'; }));
  for (const [x, y, w] of [[34, 117, 15], [166, 119, 17], [96, 124, 13]] as const) { p.oval(x, y, w, 3, '#5c3c58'); p.oval(x, y + 0.5, w - 1.4, 2.2, '#ffc494'); p.oval(x - 3, y, w * 0.4, 0.8, '#fff4cc'); }
  for (let i = 0; i < 26; i += 1) { const x = i * 7.8 + r() * 5; const y = 105 + r() * 18; if (Math.abs(x - 100) < 36) continue; p.ink('#38203c', (q) => q.stroke([[x, y], [x + (r() - 0.5), y - 5 - r() * 5]], 1.5, '#a87468', 0.8)); }
  // The old mangrove: roots like a birdcage, the nook in the knot of them.
  const bark = (x: number, y: number): string => (Math.sin(x * 0.9 + Math.sin(y / 6) * 1.4) > 0.72 ? '#643c50' : x > 112 ? '#84505c' : x < 88 ? '#d4947c' : '#a86c68');
  for (const s of [-1, 1]) for (const [d, l, w, y] of [[70, 20, 4, 108], [55, 18, 5, 112], [40, 14, 5.6, 116]] as const) p.ink('#38203c', (q) => { const pts = arc(100 + s * 12, 50 + (70 - d) * 0.5, 100 + s * d, y, l); q.stroke(pts, w, s < 0 ? '#a86c68' : '#84505c', w * 0.6); q.stroke(pts.map(([x, v]): Pt => [x - 0.6, v - w * 0.24]), 1.2, s < 0 ? '#e4ac8c' : '#b87c70', 0.6); });
  p.ink('#38203c', (q) => q.poly([[84, -2], [116, -2], [116, 24], [126, 42], [130, 66], [122, 86], [110, 94], [90, 94], [78, 86], [70, 66], [74, 42], [85, 24]], bark));
  for (const [x0, x1] of [[84, 74], [116, 127], [100, 102]] as Pt[]) p.ink('#38203c', (q) => q.stroke([[x0, 88], [(x0 + x1) / 2, 102], [x1, 118]], 6, '#a86c68', 3.4));
  p.ink('#38203c', (q) => q.oval(100, 62, 27, 22, '#d4947c'));
  const rim = nook(p, ['#ffd4ac', '#d08c74', '#844c5c'], '#201028', '#38203c', 4.4, true);
  const leaf = (x: number, y: number, k: number): void => p.ink('#1c3444', (q) => { for (let i = 0; i < 9; i += 1) { const a = (i / 9) * TAU; const c = Math.cos(a); const s = Math.sin(a) * 0.7; q.poly([[x, y], [x + c * 6 * k - s * 3.4 * k, y + s * 6 * k + c * 3 * k], [x + c * 13 * k, y + s * 13 * k], [x + c * 6 * k + s * 3.4 * k, y + s * 6 * k - c * 3 * k]], i % 3 === 0 ? '#a4d47c' : i % 3 === 1 ? '#64ac70' : '#3c8068'); } });
  for (const [x, y, k] of [[62, 6, 1], [80, 14, 0.9], [120, 13, 0.95], [140, 5, 1.1], [100, 3, 1.1], [44, 1, 1], [160, 0, 0.9], [70, -1, 1], [130, 0, 1]] as const) leaf(x, y, k);
  for (const [x, y] of [[66, 18], [134, 18], [116, 24]] as Pt[]) p.ink('#1c3444', (q) => q.stroke([[x, y], [x, y + 9]], 2, '#c4dc7c', 0.8));
  // Fiddler crabs waving.
  for (const [x, y, s] of [[26, 108, 1], [176, 109, -1], [150, 114, 1]] as const) p.ink('#5c1c34', (q) => { q.oval(x, y, 4.4, 2.8, '#ff6c5c'); q.stroke([[x + s * 3, y - 1], [x + s * 6, y - 5]], 1.4, '#ff6c5c'); q.oval(x + s * 6, y - 7, 3, 2.4, '#fff0dc'); for (const d of [-3, -1, 2]) q.stroke([[x + d, y + 2], [x + d - 1, y + 4]], 0.8, '#ff6c5c'); q.dot(x - 1, y - 3.4, '#1d1a24'); q.dot(x + 1, y - 3.4, '#1d1a24'); });
  return { ground: p, rim };
}

/* 50. As high as a kite, literally, with the wood rolling away below. */
export function treetops(): World {
  const p = new Paint(); const r = rng('treetops');
  p.bands(0, 56, ['#54b4ec', '#74c8f4', '#9cdcf8', '#c8f0f8'], 0.8);
  for (const [x, y, k] of [[26, 30, 1], [172, 42, 1.1], [136, 12, 0.7]] as const) for (const [dx, dy, s] of [[-9, 0, 7], [0, -4, 9], [10, 0, 7], [0, 2, 9]] as const) p.oval(x + dx * k, y + dy * k, s * k, s * 0.7 * k, dy > 0 ? '#e0f4fc' : '#ffffff');
  p.poly([[0, 52], [40, 42], [84, 51], [130, 40], [170, 49], [200, 42], [200, 66], [0, 66]], '#94ccd0');
  const crown = (x: number, y: number, k: number, t: readonly [string, string, string], ink: string): void => p.ink(ink, (q) => { for (const [dx, dy, s] of [[0, 2, 10], [-7, 1, 7], [7, 2, 7], [-4, -4, 7], [4, -4, 7]] as const) q.oval(x + dx * k, y + dy * k, s * k, s * 0.86 * k, t[2]); for (const [dx, dy, s] of [[-1, 0, 9], [-7, -1, 6], [6, 0, 6], [-4, -5, 6], [3, -5, 6]] as const) q.oval(x + dx * k, y + dy * k, s * k, s * 0.76 * k, t[1]); for (const [dx, dy, s] of [[-8, -3, 3], [-4, -8, 3.4], [3, -8, 2.6], [0, -2, 2.4]] as const) q.oval(x + dx * k, y + dy * k, s * k, s * 0.6 * k, t[0]); });
  const T = [['#bce87c', '#7cc458', '#4c9850'], ['#e0f094', '#acd45c', '#74a848'], ['#94dc9c', '#4cac74', '#2c7c64'], ['#ffe08c', '#f4b44c', '#c4803c']] as const;
  for (const [y, k, n] of [[58, 0.7, 16], [68, 0.95, 13], [81, 1.25, 11], [98, 1.6, 9], [118, 2, 7]] as const) for (let i = 0; i <= n; i += 1) { const t = T[Math.floor(r() * 3.4)] ?? T[0]; crown((i + (r() - 0.5) * 0.4) * (W / n), y + (r() - 0.5) * 5, k, t, y < 70 ? '#4c9484' : '#1c4c48'); }
  // The tallest tree, and the drey at the very top of it.
  p.ink('#1c4c48', (q) => { for (const [x, y, k] of [[100, 92, 46], [62, 90, 22], [138, 90, 22], [70, 70, 19], [130, 70, 19]] as const) q.oval(x, y, k, k * 0.7, '#2c7c5c'); for (const [x, y, k] of [[56, 84, 16], [70, 64, 14], [130, 65, 14], [142, 84, 16], [84, 100, 18], [116, 102, 18]] as const) q.oval(x, y, k, k * 0.72, '#5cb060'); for (const [x, y, k] of [[52, 78, 8], [66, 58, 7], [126, 59, 7], [138, 78, 8], [80, 94, 8], [112, 96, 8]] as const) q.oval(x, y, k, k * 0.6, '#a8dc74'); });
  p.ink('#3c2024', (q) => { q.ball(100, 62, 40, 32, '#dca86c', '#b0784c', '#7c4c3c'); for (let i = 0; i < 90; i += 1) { const a = r() * TAU; const d = 26 + r() * 12; const x = 100 + Math.cos(a) * d; const y = 62 + Math.sin(a) * d * 0.8; const b = a + 1.3 + r() * 0.5; q.stroke([[x, y], [x + Math.cos(b) * 9, y + Math.sin(b) * 7]], 1.1, ['#f4cc8c', '#8c5840', '#d09860', '#643c34'][i % 4] as string, 0.7); } });
  for (const [x, y, a] of [[66, 46, 0.5], [134, 44, 2.6], [128, 88, 3.6], [72, 86, -0.4], [98, 30, 1.5]] as const) p.ink('#1c4c48', (q) => { const c = Math.cos(a); const s = Math.sin(a); q.poly([[x - c * 8, y - s * 8], [x - s * 4, y + c * 4], [x + c * 8, y + s * 8], [x + s * 4, y - c * 4]], '#a8dc74'); q.stroke([[x - c * 7, y - s * 7], [x + c * 6, y + s * 6]], 0.6, '#4c9850'); });
  p.ink('#3c2024', (q) => q.oval(100, 62, 26, 20.6, '#f4dcb0'));
  const rim = nook(p, ['#fff0c4', '#dca86c', '#8c5840'], '#24141c', '#3c2024', 3.6);
  const kite = (x: number, y: number, k: number, a: string, b: string, tail: Pt): void => { const pts: Pt[] = Array.from({ length: 12 }, (_, i): Pt => [x + (tail[0] - x) * (i / 11) + Math.sin(i * 1.3) * 3.4, y + 11 * k + (tail[1] - y - 11 * k) * (i / 11)]); p.stroke(pts, 0.7, '#fff8ec'); pts.forEach(([u, v], i) => { if (i % 3 === 1) p.ink('#38284c', (q) => { q.poly([[u, v], [u - 3 * k, v - 2 * k], [u - 3 * k, v + 2 * k]], b); q.poly([[u, v], [u + 3 * k, v - 2 * k], [u + 3 * k, v + 2 * k]], b); }); }); p.ink('#38284c', (q) => { q.poly([[x, y - 13 * k], [x + 9 * k, y - 2 * k], [x, y + 13 * k], [x - 9 * k, y - 2 * k]], (wx, wy) => ((wx < x) === (wy < y - 2 * k) ? a : b)); q.stroke([[x, y - 12 * k], [x, y + 12 * k]], 0.6, '#38284c'); q.stroke([[x - 8 * k, y - 2 * k], [x + 8 * k, y - 2 * k]], 0.6, '#38284c'); }); };
  kite(40, 26, 1.25, '#ff6c7c', '#ffe06c', [24, 78]); kite(166, 22, 1, '#7c74e4', '#ff9ccc', [182, 70]); kite(112, 13, 0.7, '#ffb04c', '#4cc4b4', [140, 40]);
  return { ground: p, rim };
}

/* 51. Under an oak, a truffle the size of a cottage cut like marble cake. */
export function truffle(): World {
  const p = new Paint(); const r = rng('truffle');
  p.bands(16, H, ['#94644c', '#7c5044', '#64403c', '#4c3034', '#38242c'], 2.4); p.bands(0, 16, ['#fce4a4', '#f8d088'], 0);
  p.fleck(['#94644c', '#7c5044', '#64403c', '#4c3034'], '#b08460', 230, r, [[0, 0], [1, 0]]); p.fleck(['#7c5044', '#64403c', '#4c3034', '#38242c'], '#2c1c24', 240, r, [[0, 0], [1, 0], [0, 1]]);
  for (let i = 0; i < 90; i += 1) { const x = r() * W; p.poly([[x - 2, 17], [x + (r() - 0.5) * 3, 8 + r() * 5], [x + 2, 17]], i % 3 ? '#ac8c44' : '#dcb458'); } p.rect(0, 16, W, 20, '#5c4434');
  p.ink('#24141c', (q) => { q.poly([[-2, -2], [44, -2], [42, 14], [56, 24], [-2, 26]], (x, y) => (Math.sin(x * 0.8 + y * 0.06) > 0.5 ? '#70503c' : '#94704c')); });
  // Roots and the pale threads that grow from them.
  for (const [pts, w] of [[[[10, 22], [22, 48], [16, 78], [30, 108]], 9], [[[34, 20], [48, 36], [52, 52]], 7], [[[48, 18], [86, 25], [126, 22], [160, 34], [188, 30]], 7], [[[160, 34], [172, 56], [168, 82], [186, 104]], 4.4], [[[18, 60], [40, 76], [38, 94]], 3.4]] as const) p.ink('#24141c', (q) => { q.stroke(pts, w, '#94704c', w * 0.3); q.stroke(pts.map(([x, y]): Pt => [x - w * 0.14, y - w * 0.2]), w * 0.3, '#c09c6c', 0.6); });
  for (let i = 0; i < 46; i += 1) { const a = r() * TAU; let x = 100 + Math.cos(a) * 46; let y = 68 + Math.sin(a) * 38; const pts: Pt[] = []; let b = a; for (let k = 0; k < 9; k += 1) { pts.push([x, y]); b += (r() - 0.5) * 0.9; x += Math.cos(b) * 6; y += Math.sin(b) * 5; if (y < 24) break; } p.stroke(pts, 0.8, i % 2 ? '#fff0d4' : '#c8a890', 0.4); }
  const lump = (x: number, y: number, k: number, cut: boolean): void => p.ink('#1c1018', (q) => { const n = Math.floor(16 * Math.sqrt(k / 10)); for (let i = 0; i < n; i += 1) { const a = (i / n) * TAU; q.ball(x + Math.cos(a) * k, y + Math.sin(a) * k * 0.82, k * 0.2 + 1.2, k * 0.18 + 1.2, '#7c5c5c', '#4c343c', '#2c1c28'); } q.oval(x, y, k, k * 0.82, (dx, dy) => { if (!cut) return (Math.round((x + dx * k) * 0.9) + Math.round((y + dy * k) * 0.9)) % 3 === 0 ? '#6c4c50' : '#4c343c'; const f = k > 30 ? 1 : 0.42; const m = Math.sin(dx * 11 * f + Math.sin(dy * 9 * f) * 2.1 + Math.sin(dx * 5 * f + dy * 13 * f) * 1.4); return Math.abs(m) < 0.17 ? '#fff0d4' : Math.abs(m) < 0.3 ? '#d4a88c' : dx + dy > 0.7 ? '#74484c' : '#94605c'; }); });
  lump(100, 66, 47, true); lump(36, 112, 11, false); lump(164, 112, 13, true); lump(186, 72, 6, false); lump(66, 120, 6, true);
  p.ink('#1c1018', (q) => q.oval(100, 62, 26, 20.6, '#ecc8a4'));
  const rim = nook(p, ['#fff4dc', '#d8ac8c', '#8c5c58'], '#180c18', '#1c1018', 4.2);
  for (const [x, y] of [[146, 120], [128, 123], [14, 120], [88, 124], [110, 121]] as Pt[]) p.ink('#24141c', (q) => { q.ball(x, y, 3.6, 4, '#f8cc7c', '#cc8c4c', '#8c5438'); q.oval(x, y - 3, 4, 2, '#7c5440'); q.rect(x - 0.5, y - 7, x + 0.5, y - 4, '#7c5440'); });
  p.ink('#24141c', (q) => { q.stroke(Array.from({ length: 14 }, (_, i): Pt => [174 + i * 1.6, 46 + Math.sin(i * 0.8) * 2.6]), 3, '#ffa4a4'); }); p.dot(195, 45, '#1d1a24');
  p.glow((x, y) => Math.max(0, 0.42 - Math.hypot((x - 100) / 80, (y - 64) / 62) * 0.42), '#ffd49c');
  return { ground: p, rim };
}

/* 52. Face to face with the bark, every hole holding an acorn. */
export function woodpecker(): World {
  const p = new Paint(); const r = rng('woodpecker');
  p.poly([[0, 0], [200, 0], [200, H], [0, H]], (x, y) => { const w = x + Math.sin(y / 17) * 4 + Math.sin(y / 6 + x / 30) * 1.4; const u = ((w % 17) + 17) % 17; const crack = ((y + Math.floor(w / 17) * 37) % 41 + 41) % 41; return u < 1.4 || crack < 1 ? '#442434' : u < 4 ? '#e49c74' : u > 14 ? '#844848' : u > 11 ? '#a86454' : '#c47c60'; });
  p.fleck(['#c47c60', '#a86454'], '#8c4c4c', 330, r, [[0, 0], [0, 1], [0, 2]]); p.fleck(['#c47c60', '#e49c74'], '#f8bc8c', 240, r, [[0, 0], [0, 1]]);
  p.glow((x, y) => (((x + y * 0.8) % 90 + 90) % 90 < 34 ? 0.2 : 0), '#ffe08c');
  // Rows of storage holes, most of them full.
  for (let j = 0; j < 9; j += 1) for (let i = 0; i < 13; i += 1) { const x = i * 16.4 + (j % 2) * 8 + (r() - 0.5) * 4; const y = 7 + j * 14.4 + (r() - 0.5) * 3; if (Math.hypot((x - 100) / 44, (y - 63) / 36) < 1) continue; const k = r(); p.ink('#341828', (q) => { q.oval(x, y, 5, 5, '#f0b484'); q.oval(x, y + 0.4, 4, 4, '#241020'); if (k < 0.78) { q.ball(x, y + 0.4, 3.2, 3.4, '#ffe494', k < 0.3 ? '#dc9c48' : k < 0.55 ? '#b8743c' : '#a4b054', '#7c4830'); q.dot(x, y + 0.4, '#5c3024'); q.dot(x + 0.5, y + 0.4, '#5c3024'); } }); }
  // Shelf fungus, moss and one creeping vine.
  for (const [x, y, k, s] of [[14, 34, 15, 1], [8, 48, 12, 1], [188, 84, 17, -1], [196, 100, 13, -1]] as const) p.ink('#442434', (q) => { q.oval(x, y, k, k * 0.62, (dx, dy) => (dy > 0.24 ? null : dy > 0.02 ? '#fff4dc' : Math.sin(Math.hypot(dx, dy * 1.3) * 14) > 0.3 ? '#ffb45c' : dy < -0.6 ? '#fff0a4' : '#f08454')); void s; });
  for (let i = 0; i < 80; i += 1) { const x = r() * W; const y = 127 - r() ** 2 * 24; p.ball(x, y, 4, 3, '#c4e87c', '#84b454', '#4c7c48'); }
  const vine: Pt[] = Array.from({ length: 26 }, (_, i): Pt => [162 + Math.sin(i / 3) * 9, i * 3.2 - 2]); p.ink('#24402c', (q) => q.stroke(vine, 1.8, '#74a44c')); vine.forEach(([x, y], i) => { if (i % 2) return; const s = i % 4 ? 1 : -1; p.ink('#24402c', (q) => { q.poly([[x, y], [x + s * 4, y - 4], [x + s * 9, y], [x + s * 5, y + 4]], '#a4d864'); q.stroke([[x + s, y], [x + s * 7, y]], 0.5, '#5c944c'); }); });
  // The nook: the front door, with a ring of fresh chips.
  p.ink('#341828', (q) => { q.oval(100, 63, 42, 34, '#d88c64'); q.oval(100, 63, 38, 30, (dx, dy) => (Math.sin(Math.atan2(dy, dx) * 26) > 0.35 ? '#fcd8a0' : '#f0bc80')); q.oval(100, 63, 30, 24, '#fff0c8'); });
  const rim = nook(p, ['#fffadc', '#fcd49c', '#c4845c'], '#1c0c1c', '#341828', 4.4, true);
  for (let i = 0; i < 26; i += 1) { const x = 100 + (r() - 0.5) * 76; const y = 98 + r() * 26; const a = r() * 3; p.ink('#5c3034', (q) => q.stroke([[x, y], [x + Math.cos(a) * 4, y + Math.sin(a) * 2.6]], 1.7, i % 2 ? '#fff0c8' : '#f4c488')); }
  return { ground: p, rim };
}

/* 53. A bog at ladybird height: sticky red suns, every hair with its bead. */
export function sundews(): World {
  const p = new Paint(); const r = rng('sundews');
  p.bands(0, 82, ['#bce4dc', '#d4f0d4', '#ecf4bc', '#fce89c'], 0.8);
  for (const [n, y, c, h] of [[9, 60, '#b0d4b4', 20], [12, 74, '#8cbc94', 16]] as const) for (let i = 0; i <= n; i += 1) p.oval((i + r() * 0.6) * (W / n), y, W / n * 0.9, h * (0.6 + r() * 0.6), c);
  p.bands(74, H, ['#a4b45c', '#7c9c54', '#5c844c', '#446c50', '#305454'], 2.4);
  for (const [x, y, w, h] of [[46, 98, 34, 5], [164, 102, 32, 5], [104, 118, 50, 6]] as const) { p.oval(x, y, w, h, '#3c5c54'); p.oval(x, y + 0.6, w - 1.6, h - 1, '#5c4c5c'); p.oval(x - 5, y - 0.4, w * 0.6, h * 0.3, '#c4b49c'); }
  for (let i = 0; i < 70; i += 1) { const x = r() * W; const y = 84 + r() * 44; p.ball(x, y, 4 + r() * 3, 2.4 + r() * 2, '#e4c46c', ['#c87c5c', '#a4b454', '#d49c54'][i % 3] as string, '#745444'); }
  // Cotton grass.
  for (const [x, y, h] of [[12, 92, 50], [26, 90, 38], [186, 90, 54], [174, 88, 36], [194, 96, 38]] as const) { p.stroke([[x, y], [x + 2, y - h]], 0.9, '#5c844c'); p.ink('#5c6c6c', (q) => { for (const [dx, dy, k] of [[0, 0, 4], [-3, 3, 3], [3, 3, 3.2], [0, 5, 3.6]] as const) q.ball(x + 2 + dx, y - h + dy, k, k, '#ffffff', '#fcf8ec', '#d0ccc0'); }); }
  const sundew = (x: number, y: number, k: number, foot: Pt): void => {
    p.ink('#481830', (q) => { q.stroke([foot, [(foot[0] + x) / 2 + 3, (foot[1] + y) / 2 + 4], [x, y]], 3 * Math.min(1.8, k + 0.3), '#c4c45c', 2.4); });
    p.ink('#481830', (q) => { for (let i = 0; i < 24; i += 1) { const a = (i / 24) * TAU; const l = (i % 2 ? 23 : 19) * k; q.stroke([[x + Math.cos(a) * 11 * k, y + Math.sin(a) * 9 * k], [x + Math.cos(a) * l, y + Math.sin(a) * l * 0.84]], 1.3 * Math.min(1.4, k), '#f0445c', 0.9); } });
    for (let i = 0; i < 24; i += 1) { const a = (i / 24) * TAU; const l = (i % 2 ? 23.6 : 19.6) * k; const u = x + Math.cos(a) * l; const v = y + Math.sin(a) * l * 0.84; const b = Math.min(2.9, 2.2 * k + 0.5); p.ink('#8c1c4c', (q) => q.ball(u, v, b, b, '#ffffff', '#ff94a4', '#e4486c')); p.dot(u - b * 0.4, v - b * 0.4, '#ffffff'); }
    p.ink('#481830', (q) => q.ball(x, y, 13 * k, 10.6 * k, '#e4e87c', '#b4cc5c', '#7c9c4c'));
  };
  sundew(38, 52, 0.62, [54, 100]); sundew(164, 48, 0.68, [146, 100]); sundew(22, 98, 0.42, [30, 122]); sundew(178, 104, 0.46, [172, 126]);
  sundew(100, 62, 2.1, [102, 126]);
  for (let i = 0; i < 26; i += 1) { const a = (i / 26) * TAU + 0.1; const d = 0.84; const x = 100 + Math.cos(a) * 27.6 * d * 1.03; const y = 62 + Math.sin(a) * 22.6 * d * 1.03; p.stroke([[x, y], [x + Math.cos(a) * 2, y + Math.sin(a) * 2]], 0.7, '#e4486c'); }
  const rim = nook(p, ['#f8fca4', '#c0d45c', '#789848'], '#1c1828', '#481830', 4, true);
  for (const [x, y, s] of [[64, 16, 1], [140, 20, -1]] as const) p.ink('#38304c', (q) => { q.stroke([[x - s * 7, y + 1], [x + s * 4, y - 1]], 1.6, '#5c94c4'); q.oval(x - 1, y - 4, 2, 4.4, '#e8fcff'); q.oval(x + 3 * s, y - 4, 2, 4.4, '#e8fcff'); });
  return { ground: p, rim };
}

/* 54. The top of the world, where a pika is drying flowers for winter. */
export function alpine(): World {
  const p = new Paint(); const r = rng('alpine');
  p.bands(0, 96, ['#3c74cc', '#5490dc', '#74acec', '#a0ccf4', '#d4ecfc'], 0.4);
  const peak = (x: number, y: number, w: number, h: number, a: string, b: string, snow: string, shade: string): void => { const jag = Array.from({ length: 9 }, () => r() * 6); p.poly([[x - w, y + h], [x - w * 0.42, y + h * 0.42], [x - w * 0.2, y + h * 0.26], [x, y], [x + w * 0.24, y + h * 0.22], [x + w * 0.46, y + h * 0.5], [x + w, y + h]], (wx, wy) => { const lit = wx < x + Math.sin(wy / 5) * 3 + (wy - y) * 0.12; const line = y + h * 0.4 + (jag[Math.floor(((wx - x + w) / (w * 2)) * 8.9)] ?? 0) + Math.abs(((wx % 9) + 9) % 9 - 4.5) * 1.6; return wy < line ? (lit ? snow : shade) : lit ? a : b; }); };
  peak(30, 30, 62, 66, '#8cb0dc', '#749ccc', '#f4faff', '#c0d8f4'); peak(172, 26, 70, 70, '#8cb0dc', '#749ccc', '#f4faff', '#c0d8f4'); peak(106, 8, 70, 88, '#7090c4', '#5878b0', '#ffffff', '#b0ccf0');
  for (let i = 0; i < 26; i += 1) { const x = (i / 25) * W; p.oval(x, 90 + Math.sin(i * 2) * 3, 12, 6, i % 2 ? '#ffffff' : '#e4f0fc'); } p.rect(0, 92, W, 108, '#f4faff');
  // The summit: broken slabs, moss and cushions of flowers.
  p.ink('#28304c', (q) => q.poly([[-2, 104], [22, 97], [46, 100], [60, 88], [140, 88], [156, 99], [180, 95], [202, 102], [202, 130], [-2, 130]], (x, y) => { const n = Math.sin(x / 7 + y / 4) + Math.sin(x / 15 - y / 6); return n > 1 ? '#a4acbc' : n < -1 ? '#6c748c' : '#8890a4'; }));
  const slab = (pts: readonly Pt[], c: string): void => p.ink('#28304c', (q) => { const top = Math.min(...pts.map((v) => v[1])); q.poly(pts, (x, y) => (y < top + 3 ? mix(c, '#ffffff', 0.5) : Math.sin(x * 0.7 + y * 0.4) > 0.9 ? mix(c, '#38405c', 0.3) : c)); });
  p.poly([[60, 60], [140, 60], [140, 104], [60, 104]], '#4c546c');
  slab([[44, 104], [48, 74], [62, 70], [72, 104]], '#7c849c'); slab([[128, 104], [134, 66], [152, 72], [158, 104]], '#6c748c'); slab([[52, 76], [58, 50], [76, 44], [80, 78]], '#949cb0'); slab([[122, 74], [126, 42], [142, 50], [148, 74]], '#7c849c'); slab([[62, 104], [66, 84], [134, 84], [140, 104]], '#949cb0'); slab([[54, 50], [62, 34], [112, 28], [146, 38], [148, 48], [100, 46]], '#a8b0c0');
  p.ink('#28304c', (q) => q.poly([[56, 40], [66, 32], [112, 25], [142, 35], [134, 38], [122, 34], [114, 39], [100, 33], [88, 39], [76, 36], [68, 42]], '#ffffff'));
  // The hay pile: a season of flowers stacked round the door.
  p.ink('#4c3c2c', (q) => { q.oval(100, 66, 35, 28, '#c4a454'); for (let i = 0; i < 150; i += 1) { const a = r() * TAU; const d = 0.74 + r() * 0.26; const x = 100 + Math.cos(a) * 34 * d; const y = 66 + Math.sin(a) * 27 * d; const b = a + 1.2 + r() * 0.7; q.stroke([[x, y], [x + Math.cos(b) * 8, y + Math.sin(b) * 5]], 0.9, ['#f4dc84', '#a8b45c', '#dcb85c', '#8c7c44', '#7ca054'][i % 5] as string, 0.6); } });
  const bloom = (x: number, y: number, k: number, c: string, ink = '#38284c'): void => p.ink(ink, (q) => { for (let i = 0; i < 5; i += 1) { const a = (i / 5) * TAU - 1.57; q.oval(x + Math.cos(a) * 2 * k, y + Math.sin(a) * 1.8 * k, 1.6 * k, 1.5 * k, c); } q.oval(x, y, 1.1 * k, 1 * k, '#ffe06c'); });
  for (let i = 0; i < 13; i += 1) { const a = (i / 13) * TAU + 0.2; bloom(100 + Math.cos(a) * 32, 65 + Math.sin(a) * 26, 1.2, ['#ff8cb4', '#8c94f4', '#ffffff', '#ffb45c'][i % 4] as string); }
  const rim = nook(p, ['#fff0a4', '#dcbc5c', '#94804c'], '#1c1c30', '#4c3c2c', 3.8);
  for (const [x, y, c] of [[20, 112, '#ff8cb4'], [172, 110, '#a48cf4'], [70, 120, '#ffffff'], [134, 118, '#ff8cb4']] as const) { p.ink('#28444c', (q) => { q.oval(x, y + 2, 15, 6, '#5c9c64'); q.oval(x - 3, y, 9, 3, '#8cc474'); }); for (let i = 0; i < 9; i += 1) bloom(x + (r() - 0.5) * 24, y + (r() - 0.5) * 7, 0.8, c); }
  p.ink('#28304c', (q) => { for (let i = 0; i < 4; i += 1) q.ball(184, 98 - i * 5.4, 7 - i * 1.4, 3.2, '#d4d8e4', '#a0a8b8', '#6c748c'); }); p.ink('#28304c', (q) => { q.rect(29, 60, 30.4, 100, '#a47454'); q.poly([[30.4, 60], [45, 64], [30.4, 69]], '#ff6c5c'); });
  for (const [x, y] of [[150, 16], [164, 23]] as Pt[]) p.stroke([[x - 6, y - 2], [x - 2, y - 3], [x, y], [x + 2, y - 3], [x + 6, y - 2]], 1.2, '#28304c', 0.8);
  return { ground: p, rim };
}

/* 55. Volcanic glass at sundown, and a lake that repeats everything. */
export function obsidian(): World {
  const p = new Paint(); const r = rng('obsidian');
  p.bands(0, 78, ['#44205c', '#7c2c70', '#b83c74', '#ec5c64', '#ff945c', '#ffcc74'], 0.5);
  for (let i = 0; i < 30; i += 1) star(p, r() * W, r() * 26, '#ffdce4', i % 6 === 0);
  p.oval(44, 66, 17, 17, '#ffe88c'); p.oval(44, 66, 13, 13, '#fffbd4');
  p.poly([[96, 78], [128, 50], [146, 34], [160, 34], [178, 54], [204, 74], [204, 78]], (x) => (x < 150 ? '#702c60' : '#54244c')); p.poly([[146, 34], [160, 34], [157, 38], [149, 38]], '#ffb45c'); for (const [x, y, k] of [[154, 28, 6], [159, 20, 8], [168, 11, 11], [181, 4, 13]] as const) p.oval(x, y, k, k * 0.7, '#94407c');
  p.poly([[-2, 78], [20, 66], [38, 74], [70, 68], [100, 78]], '#702c60');
  // Mirror: copy the sky down, darker, broken by ripples.
  for (let y = 78; y < H; y += 0.5) for (let x = 0; x < W; x += 0.5) { const sx = x + Math.round(Math.sin(y * 2.2) * (y - 76) * 0.05); const c = p.at(Math.max(0, Math.min(199, sx)), Math.max(0, 77 - (y - 78) * 1.4)); p.dot(x, y, mix(c ?? '#44205c', '#1c1038', 0.42)); }
  for (let i = 0; i < 36; i += 1) { const y = 80 + r() * 46; const x = r() * W; p.stroke([[x, y], [x + 6 + r() * 14, y]], 0.6, i % 3 ? '#1c1038' : '#ffb47c'); }
  // Shards: each has one lit face, one black, and a glassy edge.
  const shard = (x: number, y: number, w: number, h: number, lean: number): void => {
    for (let v = 0; v < h * 0.34; v += 0.5) { const k = w * (1 - (v / (h * 0.4))); p.rect(x - k, y + v, x + k, y + v + 0.5, '#180c28'); }
    p.ink('#0c0818', (q) => { const tip: Pt = [x + lean, y - h]; q.poly([[x - w, y], [x - w * 0.8 + lean * 0.5, y - h * 0.56], tip, [x - w * 0.1 + lean * 0.4, y - h * 0.4], [x - w * 0.2, y]], '#5c4478'); q.poly([[x - w * 0.2, y], [x - w * 0.1 + lean * 0.4, y - h * 0.4], tip, [x + w * 0.8 + lean * 0.5, y - h * 0.5], [x + w, y]], '#2c1c44'); q.poly([[x + w * 0.4, y], [x + w * 0.5 + lean * 0.45, y - h * 0.44], [x + w * 0.8 + lean * 0.5, y - h * 0.5], [x + w, y]], '#ac3c6c'); q.stroke([[x - w * 0.62, y - h * 0.12], [x - w * 0.5 + lean * 0.4, y - h * 0.5], [x + lean * 0.8 - w * 0.12, y - h * 0.78]], 1.3, '#f4c4ec', 0.6); });
  };
  for (const [x, y, w, h, l] of [[14, 90, 7, 28, -4], [26, 94, 6, 18, 3], [186, 90, 8, 34, 5], [172, 95, 6, 20, -2], [62, 86, 8, 40, -8], [138, 86, 8, 42, 9], [76, 84, 9, 62, -8], [124, 84, 9, 60, 8], [100, 82, 13, 78, 2]] as const) shard(x, y, w, h, l);
  p.ink('#0c0818', (q) => { const pts: Pt[] = [[62, 72], [68, 46], [88, 32], [114, 31], [134, 48], [139, 74], [126, 95], [100, 100], [74, 95]]; q.poly(pts, '#34204c'); pts.forEach((a, i) => { const b = pts[(i + 1) % pts.length] as Pt; q.poly([a, b, [100, 62]], ['#74548c', '#a47cb4', '#5c4078', '#3c2858', '#ac3c6c', '#54244c', '#24163c', '#3c2858', '#5c4078'][i] as string); q.stroke([a, [100, 62]], 0.6, '#0c0818'); }); q.stroke([[70, 48], [88, 35], [104, 34]], 1.6, '#fce4fc', 0.8); });
  p.ink('#0c0818', (q) => q.oval(100, 62, 25.6, 20.4, '#d48cc4'));
  const rim = nook(p, ['#fff0fc', '#9c74b4', '#443060'], '#0c0818', '#0c0818', 4, true);
  p.poly([[70, 102], [130, 102], [116, 110], [84, 110]], '#180c28'); for (let i = 0; i < 10; i += 1) { const y = 100 + i * 1.4; p.stroke([[78 + i * 2, y], [122 - i * 2, y]], 0.5, i % 2 ? '#74548c' : '#180c28'); }
  for (let i = 0; i < 16; i += 1) { const x = r() * W; const y = 40 + r() * 80; p.dot(x, y, '#ffd87c'); p.dot(x, y + 0.5, '#ff7c4c'); }
  return { ground: p, rim };
}

/* 56. A square inch of moss, tall as a rainforest. */
export function moss(): World {
  const p = new Paint(); const r = rng('moss');
  p.bands(0, H, ['#e8f8a4', '#c8ec8c', '#a0d87c', '#74bc6c', '#4c9860', '#2c7454'], 2);
  for (let i = 0; i < 16; i += 1) { const x = r() * W; const y = r() * 66; const k = 4 + r() * 9; p.glow((u, v) => (Math.hypot(u - x, v - y) < k ? 0.34 : 0), '#fffce0'); }
  const frond = (x: number, y: number, h: number, k: number, t: readonly [string, string], ink?: string, lean = 0): void => { const draw = (q: Paint): void => { q.stroke([[x, y], [x + lean * 0.4, y - h * 0.5], [x + lean, y - h]], 1.4 * k, t[1]); const n = Math.round(h / (3.4 * k)); for (let i = 0; i <= n; i += 1) { const v = i / n; const cx = x + lean * v; const cy = y - h * v; const l = (8.4 - v * 3.6) * k; for (const s of [-1, 1]) q.poly([[cx, cy + 1.4 * k], [cx + s * l * 0.6, cy - 1.6 * k], [cx + s * l, cy - 5 * k], [cx, cy - 1.6 * k]], s < 0 ? t[0] : t[1]); } q.poly([[x + lean - 2 * k, y - h], [x + lean, y - h - 6 * k], [x + lean + 2 * k, y - h]], t[0]); }; if (ink) p.ink(ink, draw); else draw(p); };
  for (let i = 0; i < 17; i += 1) frond(i * 12.6 + r() * 5, 92, 34 + r() * 38, 0.8, ['#8ccc74', '#74bc6c'], undefined, (r() - 0.5) * 9);
  const spore = (x: number, y: number, h: number, l: number, k: number): void => p.ink('#5c2430', (q) => { q.stroke([[x, y], [x + l * 0.3, y - h * 0.6], [x + l, y - h], [x + l * 1.5, y - h + 2]], 1.5, '#f0744c', 1); q.oval(x + l * 1.6, y - h + 5 * k, 3.6 * k, 5 * k, (dx, dy) => (dy > 0.5 ? '#a4d45c' : dx + dy < -0.5 ? '#fff0a4' : '#f4a83c')); q.poly([[x + l * 1.6 - 3 * k, y - h + 8.4 * k], [x + l * 1.6 + 3 * k, y - h + 8.4 * k], [x + l * 1.6, y - h + 13 * k]], '#e05c48'); });
  spore(30, 96, 78, 8, 1.1); spore(52, 90, 56, -6, 0.9); spore(170, 98, 82, -9, 1.2); spore(150, 88, 54, 5, 0.8); spore(188, 96, 54, 4, 0.9); spore(12, 94, 50, -4, 0.9);
  for (const [x, h, l] of [[4, 46, -4], [20, 38, 3], [40, 44, -5], [58, 36, -6], [142, 38, 6], [160, 46, 4], [178, 40, -3], [196, 48, 5]] as const) frond(x, 116, h, 1.1, ['#b4e46c', '#5ca858'], '#1c4c40', l);
  // The nook: a cushion, thick and round, starred all over.
  p.ink('#143c38', (q) => { for (let i = 0; i < 22; i += 1) { const a = (i / 22) * TAU; q.ball(100 + Math.cos(a) * 41, 68 + Math.sin(a) * 35, 8, 7, '#c8ec74', '#74bc58', '#2c7c54'); } q.ball(100, 68, 44, 38, '#b4e46c', '#6cb454', '#348450'); });
  const tuft = (x: number, y: number, k: number): void => { const c = x + y < 142 ? '#e8fc9c' : x + y > 196 ? '#74bc58' : '#b0e068'; for (let i = 0; i < 6; i += 1) { const a = (i / 6) * TAU + x; p.stroke([[x, y], [x + Math.cos(a) * 2.6 * k, y + Math.sin(a) * 2.2 * k]], 1, c, 0.5); } p.dot(x, y, '#f8ffd4'); };
  for (let i = 0; i < 130; i += 1) { const a = i * 2.4; const d = Math.sqrt(0.34 + (i / 130) * 0.7); tuft(100 + Math.cos(a) * 45 * d, 68 + Math.sin(a) * 38 * d, 1.2); }
  p.ink('#143c38', (q) => q.oval(100, 62, 25.4, 20.2, '#e8fc9c'));
  const rim = nook(p, ['#f4ffb4', '#a4d85c', '#4c9c54'], '#10242c', '#143c38', 4.4);
  for (const [x, h, l] of [[10, 26, -4], [32, 30, 5], [54, 20, -4], [78, 16, 2], [122, 16, -2], [146, 22, 4], [168, 30, -5], [190, 28, 4]] as const) frond(x, 134, h + 6, 1.25, ['#8cd05c', '#3c9458'], '#103c38', l);
  // Dew: beads that hold the light upside down.
  for (const [x, y, k] of [[34, 62, 5], [152, 96, 6], [66, 100, 4.4], [182, 76, 4], [18, 104, 5.4], [128, 30, 3.6], [112, 113, 4.6]] as const) { p.ink('#1c6470', (q) => q.oval(x, y, k, k, (dx, dy) => (dy > 0.45 ? '#f4ffe4' : dx + dy < -0.9 ? '#ffffff' : dy < -0.2 ? '#7cccc4' : '#b4ecdc'))); p.oval(x - k * 0.35, y - k * 0.4, k * 0.24, k * 0.24, '#ffffff'); }
  return { ground: p, rim };
}

/* 57. A river that never saw daylight, falling in the dark. */
export function undergroundFalls(): World {
  const p = new Paint(); const r = rng('undergroundfalls');
  p.bands(0, H, ['#141c40', '#1c2850', '#243860', '#2c4c74'], 2);
  p.glow((x, y) => Math.max(0, 0.6 - Math.hypot((x - 100) / 70, (y - 40) / 74) * 0.6), '#5cc4dc');
  p.fleck(['#141c40', '#1c2850', '#243860'], '#34507c', 240, r, [[0, 0], [1, 0], [2, 0]]);
  // Three curtains of water, the widest behind the nook.
  const fall = (x0: number, x1: number, y0: number, y1: number, flare: number): void => p.poly([[x0, y0], [x1, y0], [x1 + flare, y1], [x0 - flare, y1]], (x, y) => { const u = (x - x0) / (x1 - x0); const n = Math.sin(u * 21 + Math.sin(y / 14) * 0.8) + Math.sin(u * 47 + y / 19) * 0.7; return n > 1 ? '#ffffff' : n > 0.35 ? '#b8f4f8' : n < -0.95 ? '#3c94c4' : '#74d4ec'; });
  fall(20, 34, 18, 100, 2); fall(168, 178, 26, 100, 2); fall(66, 134, -2, 100, 8);
  const rock = (pts: readonly Pt[], c: string, lip = 3): void => p.ink('#0c1028', (q) => { q.poly(pts, (x, y) => { const n = Math.sin(x / 5 + y / 9) + Math.sin(y / 5 - x / 11); return n > 1.1 ? mix(c, '#a4b4f0', 0.24) : n < -1.1 ? mix(c, '#0c1028', 0.34) : c; }); const s = pts.slice(0, 5); q.stroke(s.map(([x, y]): Pt => [x, y + lip * 0.4]), 1, mix(c, '#b4dcf4', 0.45)); });
  rock([[-2, 14], [16, 16], [22, 20], [18, 40], [22, 70], [12, 104], [-2, 104]], '#3c4478'); rock([[202, 18], [184, 22], [177, 28], [184, 50], [176, 80], [188, 104], [202, 104]], '#3c4478');
  rock([[32, 18], [46, 10], [66, -2], [68, 30], [60, 60], [62, 104], [36, 104], [40, 60]], '#444c84'); rock([[134, -2], [152, 12], [170, 24], [166, 60], [170, 104], [140, 104], [142, 50]], '#444c84');
  for (const [x, l, w] of [[10, 26, 5], [46, 20, 4], [56, 34, 5], [146, 30, 5], [160, 18, 4], [190, 30, 6]] as const) p.ink('#0c1028', (q) => { q.poly([[x - w, -2], [x + w, -2], [x + 0.6, l], [x - 0.6, l]], (u) => (u < x - 1 ? '#7c84bc' : '#545c98')); });
  // Pool, foam, rings.
  p.bands(98, H, ['#54c4dc', '#349cc4', '#2474a8', '#1c5488'], 1);
  for (let i = 0; i < 8; i += 1) { const k = 34 + i * 12; for (let a = 0; a < 420; a += 1) { const t = (a / 420) * TAU; const y = 104 + Math.sin(t) * k * 0.2; if (y > 99 && a % 40 < 28) p.dot(100 + Math.cos(t) * k, y, i % 2 ? '#a4f0f4' : '#5cc8e0'); } }
  // The nook: a round boulder the falls have been polishing for ages.
  p.ink('#0c1028', (q) => { q.ball(100, 72, 47, 40, '#bcc8f4', '#7c88c4', '#4c5494'); q.poly([[60, 52], [72, 38], [88, 32], [112, 32], [128, 38], [140, 52], [128, 47], [116, 42], [100, 44], [86, 41], [72, 48]], '#e8fcff'); q.stroke([[64, 60], [58, 78], [62, 96]], 5, '#b8f4f8', 3); q.stroke([[137, 60], [142, 80], [138, 98]], 5, '#b8f4f8', 3); });
  for (const [x, y] of [[70, 92], [84, 101], [118, 100], [130, 88], [76, 78], [126, 74]] as Pt[]) { p.oval(x, y, 3, 1.4, '#545ca0'); p.oval(x - 0.5, y - 0.5, 2, 0.7, '#9ca8dc'); }
  p.ink('#0c1028', (q) => q.oval(100, 62, 26, 20.6, '#d4e0fc'));
  const rim = nook(p, ['#ffffff', '#a4b4e8', '#5c68ac'], '#0c0c24', '#0c1028', 4.2, true);
  for (let i = 0; i < 44; i += 1) { const a = Math.PI * (i / 43); const x = 100 + Math.cos(a) * (50 + r() * 12); const y = 108 + r() * 5; p.oval(x, y, 3 + r() * 2.6, 2.4 + r(), i % 3 ? '#ffffff' : '#c8f4fc'); }
  for (const [x, y] of [[27, 101], [173, 101]] as Pt[]) for (let i = 0; i < 9; i += 1) p.oval(x + (r() - 0.5) * 18, y + r() * 3, 3, 2, '#ffffff');
  // Glowing caps and three pale fish.
  for (const [x, y, k] of [[8, 104, 1.2], [18, 108, 0.9], [184, 106, 1.3], [195, 110, 1], [48, 110, 0.8], [154, 111, 0.8]] as const) { p.glow((u, v) => Math.max(0, 0.5 - Math.hypot(u - x, v - y + 5) / 26), '#7cffd4'); p.ink('#0c1028', (q) => { q.rect(x - 1.2 * k, y - 4 * k, x + 1.2 * k, y + 2 * k, '#e4fff0'); q.oval(x, y - 4 * k, 5.4 * k, 4.6 * k, (dx, dy) => (dy > 0.2 ? null : dx + dy < -0.7 ? '#ffffff' : '#74f4c8')); }); }
  for (const [x, y, s] of [[66, 121, 1], [132, 122, -1], [100, 124, 1]] as const) { p.oval(x, y, 6, 2.2, '#ffd4e0'); p.poly([[x - s * 5, y], [x - s * 10, y - 2.4], [x - s * 10, y + 2.4]], '#ffd4e0'); p.stroke([[x - 2, y - 0.8], [x + 2, y - 0.8]], 0.6, '#ffffff'); }
  return { ground: p, rim };
}

/* 58. White hexagons to the horizon and a film of water holding the sky. */
export function saltFlat(): World {
  const p = new Paint(); const r = rng('saltflat');
  p.bands(0, 52, ['#7cc0f0', '#a4d0f4', '#d0d8f4', '#fcd4e0', '#ffc0c8'], 0.3);
  for (const [x, y, k] of [[36, 30, 1.1], [150, 22, 1.4], [92, 40, 0.7], [186, 40, 0.8]] as const) for (const [dx, dy, s] of [[-12, 2, 7], [-3, -3, 10], [9, 0, 8], [18, 3, 5]] as const) { p.oval(x + dx * k, y + dy * k, s * k, s * 0.62 * k, '#fff4f4'); p.oval(x + dx * k, y + (dy + 2.4) * k, s * 0.9 * k, s * 0.34 * k, '#f8c8dc'); }
  p.poly([[0, 52], [22, 46], [44, 50], [70, 45], [96, 51], [130, 47], [156, 50], [180, 44], [200, 50], [200, 53], [0, 53]], '#a49ccc');
  // Perspective honeycomb: each cell edge is a low ridge of salt.
  const hor = 50; for (let y = 52; y < H; y += 0.5) for (let x = 0; x < W; x += 0.5) {
    const z = 420 / (y - hor + 3); const wx = (x - 100) * z / 34; const wz = z * 1.5; const s = 13; const q = wx / s; const t = wz / (s * 0.866); const cand: [number, number][] = []; const row = Math.floor(t); for (const k of [row, row + 1]) { const o = k % 2 ? 0.5 : 0; const c = Math.floor(q - o); cand.push([(c + o - q) * s, (k - t) * s * 0.866], [(c + 1 + o - q) * s, (k - t) * s * 0.866]); }
    const ds = cand.map(([a, b]) => Math.hypot(a, b)).sort((a, b) => a - b); const e = (ds[1] ?? 0) - (ds[0] ?? 0); const far = z / 90; const sky = p.at(x, Math.max(0, 50 - (y - 52) * 0.66)) ?? '#d0d8f4';
    p.dot(x, y, y < 58 ? (y < 55 ? '#fff4f4' : mix(sky, '#ffffff', 0.5)) : e < 1.1 + far ? '#ffffff' : e < 2.4 + far ? '#f4e0f0' : mix(sky, '#a8bcf0', 0.16));
  }
  // A cone of raked salt, sparkling, with its reflection.
  p.oval(100, 109, 60, 9, '#c4b0dc'); p.poly([[48, 107], [152, 107], [116, 127], [84, 127]], '#e4d0ec');
  p.ink('#54386c', (q) => q.poly([[40, 108], [52, 88], [64, 62], [78, 32], [90, 12], [100, 5], [110, 12], [122, 32], [136, 62], [148, 88], [160, 108], [100, 113]], (x, y) => { const e = x - 100 + Math.sin(y / 5) * 3; const n = Math.sin(x * 0.9 + y * 0.5) + Math.sin(y * 0.8 - x * 0.3); return e > 6 + (y - 8) * 0.26 ? (n > 1.75 ? '#dcb8e4' : '#c8a4dc') : n > 1.75 ? '#fce0ec' : e < -4 - (y - 8) * 0.3 ? '#ffffff' : '#fff0f4'; }));
  const heap = (x: number, y: number, k: number): void => { p.oval(x, y + 1, 13 * k, 2.4 * k, '#c4b0dc'); p.ink('#54386c', (q) => q.poly([[x - 12 * k, y], [x - 4 * k, y - 12 * k], [x, y - 15 * k], [x + 4 * k, y - 12 * k], [x + 12 * k, y]], (u) => (u > x + 1.6 * k ? '#d4b4e4' : '#ffffff'))); };
  heap(22, 74, 0.7); heap(178, 72, 0.6); heap(156, 64, 0.35); heap(48, 64, 0.35); heap(184, 104, 1.3); heap(12, 108, 1.1);
  p.ink('#54386c', (q) => q.oval(100, 62, 27, 21.4, '#ffc4d4'));
  const rim = nook(p, ['#ffffff', '#fcd4e4', '#c490cc'], '#241438', '#54386c', 4.4);
  // A line of flamingos, and one shovel left standing.
  const flam = (x: number, y: number, k: number, s: number): void => { p.stroke([[x, y - 9 * k], [x, y]], 0.8, '#e45c84'); p.stroke([[x + 2 * k, y - 9 * k], [x + 2 * k, y]], 0.8, '#e45c84'); p.ink('#7c2c54', (q) => { q.oval(x, y - 11 * k, 5 * k, 3 * k, '#ff8cac'); q.stroke([[x + s * 4 * k, y - 12 * k], [x + s * 7 * k, y - 16 * k], [x + s * 4 * k, y - 20 * k], [x + s * 7 * k, y - 23 * k]], 1.8 * k, '#ff8cac'); q.stroke([[x + s * 7 * k, y - 23 * k], [x + s * 9.4 * k, y - 21 * k]], 1.6 * k, '#38284c'); }); };
  flam(30, 92, 1, 1); flam(43, 88, 0.8, -1); flam(168, 90, 1, -1);
  p.ink('#54386c', (q) => { q.stroke([[142, 78], [156, 112]], 1.6, '#d8945c'); q.poly([[153, 108], [160, 106], [164, 115], [157, 118]], '#7c94bc'); q.stroke([[139, 79], [145, 76]], 1.8, '#d8945c'); });
  for (let i = 0; i < 22; i += 1) { const x = 54 + r() * 92; const y = 14 + r() * 90; if (Math.hypot(x - 100, y - 62) > 30) star(p, x, y, '#ffffff', true); }
  return { ground: p, rim };
}

/* 59. Stairs of water, seen from the hawk's side of things. */
export function paddies(): World {
  const p = new Paint(); const r = rng('paddies');
  // Contours of one hill: each level is a wet field with a green bank.
  const height = (x: number, y: number): number => 9.4 - Math.hypot((x - 100) / 25, (y - 62) / 18.5) - Math.sin(x / 19 + y / 31) * 0.55 - Math.sin(y / 15 - x / 27) * 0.5;
  const sky = ['#b4e4f4', '#d4f0f8', '#fce4c4', '#a4d4f0'];
  for (let y = 0; y < H; y += 0.5) for (let x = 0; x < W; x += 0.5) { const h = height(x, y) + 20; const l = Math.floor(h); const f = h - l; const down = y > 62 - Math.abs(x - 100) * 0.2; let c: string; if (f < 0.07) c = '#2c5c48'; else if (f < (down ? 0.36 : 0.2)) c = down ? (f < 0.2 ? '#5ca04c' : '#84c45c') : '#a4d86c'; else if (f < (down ? 0.44 : 0.28)) c = '#e4f49c'; else { const planted = l % 3 === 0; const w = Math.sin(x / 21 + l * 2) + Math.sin(y / 9 + l); c = planted ? '#8ccc9c' : w > 0.9 ? (sky[1] as string) : w < -1 ? (sky[2] as string) : l % 2 ? (sky[0] as string) : (sky[3] as string); } p.dot(x, y, c); }
  for (let y = 2; y < H; y += 3.2) for (let x = (Math.round(y / 3.2) % 2) * 2; x < W; x += 4.2) { const h = height(x, y) + 20; const l = Math.floor(h); const f = h - l; if (f < 0.5 || f > 0.93) continue; if (l % 3 === 0 || (l % 3 === 1 && r() < 0.6)) { p.dot(x, y, '#2c7c54'); p.dot(x, y - 0.5, '#4cac5c'); p.dot(x - 0.5, y - 1, '#74cc64'); p.dot(x + 0.5, y - 1, '#74cc64'); p.dot(x, y - 1, '#4cac5c'); } }
  const palm = (x: number, y: number): void => { p.oval(x + 3, y + 4, 8, 6, '#4c8c6c'); p.ink('#1c4c3c', (q) => { for (let i = 0; i < 9; i += 1) { const a = (i / 9) * TAU + x; q.poly([[x, y], [x + Math.cos(a - 0.2) * 7, y + Math.sin(a - 0.2) * 6], [x + Math.cos(a) * 11, y + Math.sin(a) * 9], [x + Math.cos(a + 0.2) * 7, y + Math.sin(a + 0.2) * 6]], i % 2 ? '#74c45c' : '#3c9454'); } q.oval(x, y, 1.6, 1.6, '#f4d47c'); }); };
  for (const [x, y] of [[16, 20], [34, 12], [186, 106], [172, 118], [12, 108], [182, 18]] as Pt[]) palm(x, y);
  const hut = (x: number, y: number): void => { p.oval(x + 3, y + 5, 11, 7, '#4c8c6c'); p.ink('#4c2c2c', (q) => { q.poly([[x - 9, y + 5], [x - 6, y - 6], [x + 6, y - 6], [x + 9, y + 5]], (u, v) => (v > y - 0.6 ? (Math.sin(u * 2.4) > 0.3 ? '#d49c54' : '#f0c474') : '#fce4a0')); q.stroke([[x - 6, y - 0.6], [x + 6, y - 0.6]], 1.2, '#a86c40'); }); };
  hut(164, 42); hut(40, 92);
  // People-sized hats, planting; a buffalo and egret for company.
  for (const [x, y] of [[52, 34], [62, 27], [146, 100], [156, 95]] as Pt[]) { p.oval(x + 1, y + 2, 4, 2, '#7ca4a4'); p.ink('#4c2c2c', (q) => { q.oval(x, y, 4, 3.2, '#fce4a0'); q.oval(x, y - 0.4, 1.6, 1.2, '#d49c54'); }); }
  p.ink('#241c30', (q) => { q.oval(134, 25, 8, 4.6, '#6c607c'); q.oval(143, 25, 3.4, 3, '#544a64'); q.stroke([[142, 22], [146, 19]], 1.4, '#f4e4d0'); q.stroke([[142, 28], [146, 31]], 1.4, '#f4e4d0'); }); p.ink('#4c5c6c', (q) => { q.oval(133, 24, 2.4, 1.6, '#ffffff'); q.dot(136, 24, '#ffb43c'); });
  // The nook: a straw hat left upside down on the top field, lined and cozy.
  p.oval(104, 69, 49, 38, '#4c8c6c');
  p.ink('#4c2c2c', (q) => q.oval(100, 63, 47, 37, (dx, dy) => { const a = Math.atan2(dy, dx); const d = Math.hypot(dx, dy); if (d > 0.93) return Math.sin(a * 44) > 0 ? '#c4843c' : '#fff0b4'; const band = Math.floor(d * 13); const weave = (Math.floor(((a + Math.PI) / TAU) * 48) + band) % 2; return dx + dy < -0.7 ? (weave ? '#fff4bc' : '#fce08c') : dx + dy > 0.7 ? (weave ? '#d49c54' : '#b87c40') : weave ? '#fcdc8c' : '#e4b45c'; }));
  p.ink('#7c243c', (q) => q.oval(100, 62, 28, 22, '#f4646c')); p.ink('#7c243c', (q) => { for (const [x, y, s] of [[133, 84, 0.4], [136, 80, 1]] as const) q.stroke([[126, 78], [x, y], [x + 8 * s, y + 9]], 2.6, '#f4646c', 1.8); });
  const rim = nook(p, ['#fff8d0', '#f0c46c', '#b07840'], '#1c1424', '#4c2c2c', 4.2);
  for (const [x, y] of [[96, 118], [70, 112], [112, 8]] as Pt[]) p.ink('#2c5c48', (q) => { q.oval(x, y, 2.6, 2, '#ff9c4c'); q.poly([[x - 2, y], [x - 5, y - 1.6], [x - 5, y + 1.6]], '#ff9c4c'); });
  return { ground: p, rim };
}

/* 60. Lying on the forest floor, looking up into a folded leaf at noon. */
export function bananaLeaf(): World {
  const p = new Paint(); const r = rng('bananaleaf');
  p.bands(0, H, ['#d8f4a4', '#a8e09c', '#6cbc8c', '#3c947c', '#24706c', '#1c5460'], 1.6);
  for (let i = 0; i < 22; i += 1) { const x = r() * W; const y = r() * 74; const k = 3 + r() * 8; p.glow((u, v) => (Math.hypot(u - x, v - y) < k ? 0.4 : 0), '#fffcd4'); }
  const blade = (x: number, y: number, a: number, L: number, w: number, t: readonly [string, string, string], ink: string): void => p.ink(ink, (q) => { const c = Math.cos(a); const s = Math.sin(a); const at = (d: number, o: number): Pt => [x + c * d - s * o, y + s * d + c * o]; const up: Pt[] = []; const dn: Pt[] = []; for (let i = 0; i <= 20; i += 1) { const v = i / 20; const k = w * Math.sin(Math.PI * Math.min(1, v * 0.94 + 0.06)) ** 0.6; up.push(at(L * v, k)); dn.unshift(at(L * v, -k)); } q.poly([...up, ...dn], (u, v) => { const d = (u - x) * c + (v - y) * s; const o = -(u - x) * s + (v - y) * c; return Math.abs(o) < 1.2 ? t[0] : Math.sin((d - Math.abs(o) * 0.5) * 0.9) > 0.86 ? t[2] : o < 0 ? t[0] : t[1]; }); });
  blade(-10, 26, 0.5, 80, 12, ['#7cc48c', '#5cac84', '#4c9c7c'], '#3c8474'); blade(210, 20, 2.66, 86, 13, ['#7cc48c', '#5cac84', '#4c9c7c'], '#3c8474'); blade(-6, 100, -0.3, 70, 13, ['#4ca478', '#348468', '#246c5c'], '#1c4c4c'); blade(206, 104, 3.5, 70, 13, ['#4ca478', '#348468', '#246c5c'], '#1c4c4c');
  // Stem and the tent itself: two flaps hung from one bright rib.
  p.ink('#143c3c', (q) => { q.stroke([[100, 132], [103, 104], [100, 84]], 7, '#94c454', 5); q.stroke([[98, 130], [101, 104], [98, 86]], 1.6, '#dcf08c'); });
  const edge = (s: number): Pt[] => [[100, 2], [100 + s * 16, 7], [100 + s * 38, 26], [100 + s * 58, 54], [100 + s * 72, 88], [100 + s * 75, 106], [100 + s * 66, 101], [100 + s * 58, 108], [100 + s * 49, 100], [100 + s * 40, 106], [100 + s * 30, 97], [100 + s * 18, 101], [100, 92]];
  for (const s of [-1, 1]) p.ink('#143c3c', (q) => q.poly(edge(s), (x, y) => { const o = Math.abs(x - 100); const v = y - o * 0.86; const rib = ((v % 6.6) + 6.6) % 6.6; const lit = s < 0; const c = rib < 1 ? (lit ? '#f4ffac' : '#c4ec74') : rib < 2.4 ? (lit ? '#c8f474' : '#8cd058') : lit ? '#a8e458' : '#6cbc50'; return o > 50 ? mix(c, '#2c8c54', 0.28) : y < 24 ? mix(c, '#fffcc4', 0.4) : c; }));
  p.ink('#143c3c', (q) => { q.stroke([[100, 0], [100, 40]], 5, '#f4f8a4', 6); q.stroke([[100, 84], [100, 96]], 6, '#dcf08c'); });
  p.glow((x, y) => (y > 6 && y < 100 && Math.abs(x - 100) < 60 ? Math.max(0, 0.5 - Math.hypot((x - 86) / 60, (y - 34) / 44) * 0.5) : 0), '#fffcb4');
  // Leaf shadows of birds and a small hole a caterpillar left.
  for (const [x, y, k] of [[58, 78, 3.4], [66, 85, 2.2], [139, 70, 2.8]] as const) p.ink('#2c7c4c', (q) => q.oval(x, y, k, k * 0.8, '#d8f4a4'));
  p.ink('#143c3c', (q) => q.oval(100, 62, 27.4, 21.6, '#f4ffb4'));
  const rim = nook(p, ['#fbffc4', '#b4e45c', '#64a848'], '#10242c', '#143c3c', 4.6, true);
  // Bananas on one side, a flower on the other.
  p.ink('#5c3c1c', (q) => { q.stroke([[186, -2], [178, 16]], 4, '#a4c454'); for (let i = 0; i < 5; i += 1) { const x = 164 + i * 6; const y = 18 + Math.abs(i - 2) * 1; const b = Array.from({ length: 9 }, (_, j): Pt => [x + 2 - Math.sin((j / 8) * Math.PI * 0.9) * 4 + (i - 2) * (j / 8), y + j * 2.3]); q.stroke(b, 6, i % 2 ? '#f4bc34' : '#ffd444', 3); q.stroke(b.map(([u, v]): Pt => [u - 1, v]), 2, '#fff0a0', 0.8); q.oval(x + 0.6 + (i - 2), y + 19, 1, 1, '#5c3c1c'); } });
  p.ink('#5c1c3c', (q) => { q.stroke([[14, -2], [22, 14]], 3.4, '#a4c454'); q.oval(22, 28, 9.4, 15, (dx, dy) => (dx + dy < -0.6 ? '#f484a4' : dx > 0.45 ? '#a42c5c' : '#d44c78')); q.poly([[13.6, 26], [22, 43], [30.4, 26], [26, 50], [22, 54], [18, 50]], '#a42c5c'); }); p.ink('#5c1c3c', (q) => { q.oval(8, 20, 8, 4, '#f484a4'); q.oval(37, 19, 7, 3.6, '#d44c78'); for (let i = 0; i < 3; i += 1) { q.stroke([[8 + i * 3, 24], [6 + i * 3, 30]], 1.6, '#fff0a4'); } });
  for (const [x, y, k] of [[24, 122, 1], [60, 126, 0.8], [142, 125, 0.9], [178, 121, 1.1]] as const) p.ink('#143c3c', (q) => { for (let i = 0; i < 7; i += 1) { const a = Math.PI + (i / 6) * Math.PI; q.stroke([[x, y + 6], [x + Math.cos(a) * 9 * k, y + Math.sin(a) * 9 * k], [x + Math.cos(a) * 18 * k, y + Math.sin(a) * 11 * k]], 3.4 * k, i % 2 ? '#4ca468' : '#7ccc6c', 1); } });
  for (let i = 0; i < 18; i += 1) { const x = r() * W; const y = r() * 110; if (Math.hypot(x - 100, y - 62) > 30) star(p, x, y, '#fffcd4', true); }
  return { ground: p, rim };
}
