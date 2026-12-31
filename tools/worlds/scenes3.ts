/** Batch three: the third place from each of the twelve kinds of world. */
import { nook, star, type Pt, type World } from './scenes';
import { H, mix, Paint, rng, W, wavy } from './paint';

const TAU = Math.PI * 2;

/* 25. Straight down into a rock pool at low tide. */
export function tidePool(): World {
  const p = new Paint(); const r = rng('tidepool');
  const shore = (x: number, y: number): number => { const a = Math.atan2(y - 64, x - 100); return Math.hypot((x - 100) / 92, (y - 64) / 58) + Math.sin(a * 5 + 1) * 0.05 + Math.sin(a * 9) * 0.03; };
  for (let y = 0; y < H; y += 0.5) for (let x = 0; x < W; x += 0.5) {
    const d = shore(x, y); const n = Math.sin(x / 9 + Math.sin(y / 7) * 2) + Math.sin(y / 8 - x / 15);
    const wave = Math.sin(x / 6 + Math.sin(y / 5) * 1.6) + Math.sin(y / 4.4 + Math.sin(x / 7) * 1.4);
    p.dot(x, y, d > 1.04 ? (n > 1 ? '#a8a0b4' : n < -1 ? '#6a6480' : '#887f98') : d > 0.99 ? '#4a4660' : d > 0.95 ? '#e8fff4' : wave > 1.5 && d > 0.45 ? '#d4fff0' : d > 0.8 ? '#8ce8d4' : d > 0.62 ? '#54ccc8' : '#34a8b8');
  }
  p.fleck(['#887f98', '#a8a0b4', '#6a6480'], '#c8c0d0', 200, r, [[0, 0], [1, 0]]);
  // Barnacles and bladderwrack on the dry rock.
  for (let i = 0; i < 34; i += 1) { const x = r() * W; const y = r() * H; if (shore(x, y) < 1.12) continue; p.ink('#3a3450', (q) => { q.ball(x, y, 2.6, 2.3, '#ffffff', '#e4dce4', '#a498b0'); q.oval(x, y, 0.9, 0.8, '#3a3450'); }); }
  for (const [x, y, t] of [[20, 14, 0.7], [182, 16, 2.4], [16, 112, -0.7], [184, 114, -2.4]] as const) p.ink('#2a2c1c', (q) => { for (let k = -2; k <= 2; k += 1) { const a = t + k * 0.34; const L = 24 - Math.abs(k) * 3; q.stroke([[x, y], [x + Math.cos(a) * L * 0.5, y + Math.sin(a) * L * 0.5 + k], [x + Math.cos(a) * L, y + Math.sin(a) * L]], 2.6, k % 2 ? '#8c8c34' : '#a8a444', 1.6); q.ball(x + Math.cos(a) * L, y + Math.sin(a) * L, 2, 1.8, '#e4dc7c', '#b8b04c', '#7c7c30'); } });
  // Anemones: wreaths of tentacles seen from above.
  const anemone = (x: number, y: number, k: number, c: string, l: string, heart: string): void => { p.oval(x + 1, y + 2.4 * k, 11 * k, 9 * k, '#2a8c9c'); p.ink('#3a1f4a', (q) => { for (let ring = 0; ring < 2; ring += 1) for (let i = 0; i < 15; i += 1) { const a = (i / 15) * TAU + ring * 0.2; const L = (ring ? 7 : 11) * k; q.stroke([[x, y], [x + Math.cos(a) * L, y + Math.sin(a) * L * 0.86]], 2.2 * k, ring ? l : c, 1.5 * k); q.oval(x + Math.cos(a) * L, y + Math.sin(a) * L * 0.86, 1.1 * k, 1.1 * k, ring ? '#ffffff' : l); } q.oval(x, y, 3.6 * k, 3 * k, heart); q.oval(x, y, 1.8 * k, 0.8 * k, '#3a1f4a'); }); };
  anemone(34, 54, 1, '#e0508c', '#ff9cc4', '#ffd4e4'); anemone(166, 82, 1.1, '#4cac54', '#a8ec80', '#ff9ad0'); anemone(148, 30, 0.8, '#f07c34', '#ffc07c', '#ffe8b8');
  const starfish = (x: number, y: number, k: number, t: number, c: string, l: string): void => { p.oval(x + 1, y + 2, 7 * k, 6 * k, '#2a8c9c'); p.ink('#3a1f3a', (q) => { for (let i = 0; i < 5; i += 1) { const a = t + (i * TAU) / 5; q.stroke([[x, y], [x + Math.cos(a) * 9 * k, y + Math.sin(a) * 8 * k]], 5 * k, c, 2 * k); } for (let i = 0; i < 5; i += 1) { const a = t + (i * TAU) / 5; for (const d of [2.4, 5, 7.4]) q.oval(x + Math.cos(a) * d * k, y + Math.sin(a) * d * 0.9 * k, 0.7, 0.6, l); } }); };
  starfish(44, 92, 1, 0.3, '#ff7a3c', '#ffd8a0'); starfish(166, 50, 0.8, 0.9, '#a85cd8', '#e8c8ff'); starfish(60, 22, 0.7, 0.1, '#f04c5c', '#ffc0b4');
  // The nook: one enormous limpet, ribs running down from the opening.
  p.oval(103, 69, 47, 38, '#2a8c9c');
  p.ink('#3a2438', (q) => { const pts: Pt[] = []; for (let i = 0; i < 120; i += 1) { const a = (i / 120) * TAU; const k = 1 + 0.05 * Math.cos(a * 20); pts.push([100 + Math.cos(a) * 45 * k, 63 + Math.sin(a) * 37 * k]); } q.poly(pts, (x, y) => { const a = Math.atan2((y - 63) / 37, (x - 100) / 45); const d = Math.hypot((x - 100) / 45, (y - 63) / 37); const rib = Math.cos(a * 20); const c = d > 0.86 ? '#fff0d8' : d > 0.8 ? '#c06c5c' : d > 0.68 ? '#f4c49c' : d > 0.63 ? '#c06c5c' : '#ffe0bc'; const lit = Math.cos(a + 2.3); return rib < -0.55 ? mix(c, '#5a2c44', 0.42) : lit > 0.55 ? mix(c, '#ffffff', 0.4) : lit < -0.6 ? mix(c, '#5a2c44', 0.24) : c; }); });
  const rim = nook(p, ['#fff8ec', '#f4c8a8', '#c0806c'], '#2c1428', '#3a2438', 4, true);
  // Small shells and a pair of shrimp.
  for (const [x, y, c] of [[78, 108, '#ffd0a4'], [128, 110, '#ffb0c4'], [92, 16, '#c4b0f0'], [22, 76, '#ffe09c']] as const) p.ink('#3a2438', (q) => { q.ball(x, y, 4, 3.4, '#ffffff', c, mix(c, '#5a2c44', 0.4)); for (const d of [-2, 0, 2]) q.stroke([[x, y + 3], [x + d, y - 2.6]], 0.4, mix(c, '#5a2c44', 0.5)); });
  for (const [x, y, s] of [[112, 18, 1], [62, 112, -1]] as const) p.ink('#8a2c4a', (q) => { q.stroke([[x, y], [x + s * 4, y - 2], [x + s * 8, y - 1], [x + s * 11, y + 2]], 2.6, '#ffa8a0', 1.2); q.stroke([[x, y], [x - s * 6, y - 3]], 0.4, '#ffa8a0'); q.dot(x + s * 0.4, y - 0.8, '#1d1a24'); });
  return { ground: p, rim };
}

/* 26. The heart of a dandelion clock, seeds sailing off over the hills. */
export function dandelion(): World {
  const p = new Paint(); const r = rng('dandelion');
  p.bands(0, 112, ['#4a94e0', '#6cb0ec', '#94caf4', '#bce2f8', '#e4f4f4', '#fff4d4'], 0.6);
  for (const [x, y, k] of [[22, 88, 1], [176, 90, 1.2], [150, 94, 0.8], [48, 93, 0.7]] as const) { p.oval(x, y, 20 * k, 5 * k, '#ffffff'); p.oval(x - 6 * k, y - 4 * k, 9 * k, 6 * k, '#ffffff'); p.oval(x + 5 * k, y - 3 * k, 8 * k, 5 * k, '#ffffff'); }
  // Hills a long way down.
  const hill = (y: number, a: number, l: number, o: number, c: string, d: string): void => { for (let x = 0; x < W; x += 0.5) { const t = y + Math.sin(x / l + o) * a; p.rect(x, t, x + 0.5, H, c); p.rect(x, t, x + 0.5, t + 1.2, d); } };
  hill(103, 4, 26, 0, '#9cd894', '#d0f4b0'); hill(110, 4, 19, 2, '#74c474', '#acec84'); hill(119, 3, 23, 4, '#4ca45c', '#84d468');
  for (let i = 0; i < 40; i += 1) { const x = r() * W; const y = 114 + r() * 13; p.oval(x, y, 0.9, 0.8, i % 3 ? '#ffe04c' : '#ffffff'); }
  p.ink('#24543c', (q) => { q.stroke([[100, 80], [98, 106], [104, 130]], 5.4, '#7cc05c'); q.stroke([[99, 80], [97, 106], [103, 130]], 1.4, '#b8e884'); });
  // Seeds: a fine stalk and a parasol of silk, in two depths.
  const seed = (x: number, y: number, a: number, L: number, c: string, silk: string, k = 1): void => { const cx = Math.cos(a); const sy = Math.sin(a); const tx = x + cx * L; const ty = y + sy * L; p.stroke([[x, y], [tx, ty]], 0.5, c); for (let i = -4; i <= 4; i += 1) { const b = a + i * 0.33; p.stroke([[tx, ty], [tx + Math.cos(b) * 10 * k, ty + Math.sin(b) * 10 * k]], 0.5, silk); p.dot(tx + Math.cos(b) * 10.6 * k, ty + Math.sin(b) * 10.6 * k, '#ffffff'); } };
  p.glow((x, y) => { const d = Math.hypot((x - 100) / 66, (y - 60) / 60); return Math.max(0, 0.5 - d * 0.45); }, '#ffffff');
  for (let i = 0; i < 30; i += 1) { const a = (i / 30) * TAU; if (a > 5.5 || a < 0.35) continue; seed(100 + Math.cos(a) * 26, 62 + Math.sin(a) * 21, a, 25, '#8ca4bc', '#d4e6f4', 1.05); }
  for (let i = 0; i < 24; i += 1) { const a = (i / 24) * TAU + 0.1; if (a > 5.6 || a < 0.3) continue; seed(100 + Math.cos(a) * 25, 62 + Math.sin(a) * 20, a, 13, '#a88c5c', '#ffffff', 0.9); }
  // The seed bed: plump brown seeds packed in rings.
  p.ink('#3c2a24', (q) => { q.oval(100, 62, 30, 24, '#c49c64'); for (let k = 0; k < 2; k += 1) for (let i = 0; i < 26; i += 1) { const a = (i / 26) * TAU + k * 0.12; q.ball(100 + Math.cos(a) * (30 - k * 5), 62 + Math.sin(a) * (24.4 - k * 5), 3, 2.6, '#f0cc8c', '#bc8c54', '#84583c'); } });
  const rim = nook(p, ['#fff0c4', '#d4a868', '#946840'], '#24181c', '#3c2a24', 3.8);
  // Seeds that have already left.
  for (const [x, y, a, k] of [[164, 44, -1.1, 1], [184, 24, -0.9, 0.85], [152, 20, -1.3, 0.7], [186, 64, -1, 0.75], [14, 26, -1.8, 0.7], [170, 78, -1.2, 0.6]] as const) { p.ink('#5a6c94', (q) => q.oval(x, y, 1.2 * k, 2 * k, '#a8784c')); seed(x, y - 1, a, 9 * k, '#6c84a8', '#ffffff', k); }
  return { ground: p, rim };
}

/* 27. Indoors: a rabbit family's front room, dug out and lived in. */
export function warren(): World {
  const p = new Paint(); const r = rng('warren');
  p.bands(0, H, ['#8a5844', '#7c4c3c', '#6c4036'], 2);
  p.fleck(['#8a5844', '#7c4c3c', '#6c4036'], '#a87054', 160, r, [[0, 0], [1, 0]]);
  // The room: papered wall, wainscot, plank floor.
  p.ink('#2c1618', (q) => { const pts: Pt[] = [[7, 130]]; for (let i = 0; i <= 40; i += 1) { const a = Math.PI + (i / 40) * Math.PI; pts.push([100 + Math.sign(Math.cos(a)) * Math.abs(Math.cos(a)) ** 0.55 * 93, 60 + Math.sin(a) * 54]); } pts.push([193, 130]); q.poly(pts, (x, y) => { if (y > 106) return Math.floor((y - 106) / 5.5) % 2 ? '#d89c60' : '#c88850'; if (y > 88) return y < 90 ? '#fff0cc' : Math.floor(x) % 11 === 0 ? '#74a488' : '#9ccca4'; const sx = ((x % 14) + 14) % 14; const sy = (((y + (Math.floor(x / 14) % 2) * 7) % 14) + 14) % 14; const d = Math.hypot(sx - 7, sy - 7); return d < 1.2 ? '#fff4dc' : d < 2.4 ? '#f49c84' : '#ffdca8'; }); });
  for (let y = 111.5; y < H; y += 5.5) { p.rect(8, y, 192, y + 0.5, '#8c5434'); for (let i = 0; i < 5; i += 1) { const x = 20 + r() * 160; p.rect(x, y, x + 0.5, y + 5.5, '#8c5434'); } }
  p.oval(100, 119, 46, 7, '#7c3444'); p.oval(100, 118.6, 44, 6, '#e8646c'); p.oval(100, 118.6, 36, 4.6, '#ffc4a4'); p.oval(100, 118.6, 28, 3.2, '#e8646c');
  // Roots through the ceiling, bunting strung between them.
  for (const [x, l] of [[34, 16], [58, 11], [142, 12], [168, 17]] as const) p.stroke(wavy(x, 2, 6 + l, 2, 5, x), 1.8, '#d8b080', 0.6);
  for (const s of [0, 1]) for (let i = 0; i < 6; i += 1) { const t = i / 6; const x = s ? 118 + t * 50 : 32 + t * 50; const y = 19 + Math.sin(t * Math.PI + 0.25) * 6; p.stroke([[x, y], [x + 8, 19 + Math.sin((t + 1 / 6) * Math.PI + 0.25) * 6]], 0.5, '#6c4036'); p.ink('#4a2430', (q) => q.poly([[x + 1, y], [x + 7, y], [x + 4, y + 7]], ['#ff8c7c', '#7cc4b4', '#ffd45c'][i % 3] as string)); }
  // The stove, with a pot on.
  p.ink('#201418', (q) => { q.rect(24, 24, 31, 72, '#5c5870'); q.rect(14, 74, 46, 110, '#4c4860'); q.rect(12, 71, 48, 76, '#6c6884'); q.oval(30, 93, 11, 10, '#2c2438'); q.oval(30, 94, 9, 8, '#ff8c34'); q.poly([[23, 99], [26, 89], [29, 94], [31, 86], [34, 94], [36, 90], [37, 99]], '#ffe46c'); q.rect(16, 110, 21, 114, '#4c4860'); q.rect(39, 110, 44, 114, '#4c4860'); });
  p.ink('#201418', (q) => { q.oval(30, 67, 10, 5.6, '#e8646c'); q.rect(20, 61, 40, 66, '#e8646c'); q.oval(30, 61, 10, 2, '#ffb48c'); q.oval(30, 61, 8, 1.2, '#f49c44'); }); for (const x of [26, 33]) p.stroke(wavy(x, 40, 57, 1.6, 3, x), 1, '#fff4e0');
  // A dresser of jars and carrots on the right, a clock, a lamp.
  p.ink('#201418', (q) => { q.rect(152, 40, 188, 110, '#b87848'); for (const y of [44, 60, 76]) q.rect(155, y, 185, y + 13, '#744434'); q.rect(155, 92, 185, 107, '#d0905c'); q.oval(170, 99, 1.6, 1.6, '#ffe07c'); });
  const jar = (x: number, y: number, c: string): void => p.ink('#201418', (q) => { q.rect(x, y - 8, x + 6, y, c); q.rect(x + 0.6, y - 7, x + 1.6, y - 1, mix(c, '#ffffff', 0.6)); q.rect(x - 0.4, y - 10, x + 6.4, y - 8, '#fff0d0'); });
  jar(157, 57, '#e8507c'); jar(166, 57, '#f4b43c'); jar(175, 57, '#8c6cc8'); jar(157, 73, '#6cb85c'); jar(175, 73, '#f08444');
  p.ink('#201418', (q) => { q.ball(169, 70, 3.8, 3.2, '#fff0dc', '#f0b49c', '#b87468'); }); for (const x of [159, 166, 173, 180]) p.ink('#201418', (q) => { q.poly([[x - 2.2, 81], [x + 2.2, 81], [x, 89.6]], '#ff8c34'); q.stroke([[x, 81], [x - 1.6, 77.6]], 0.9, '#7ccc54'); q.stroke([[x, 81], [x + 1.6, 77.6]], 0.9, '#5cac4c'); });
  // The round door with the nook in it.
  p.ink('#2c1618', (q) => { q.oval(100, 66, 43, 41, '#8c5438'); q.oval(100, 66, 39, 37, (dx, dy) => { const x = 100 + dx * 39; return Math.floor(x) % 10 === 0 ? '#2f6c60' : dx + dy < -0.6 ? '#7cd0ac' : dx + dy > 0.75 ? '#3c8874' : '#58b094'; }); });
  for (let i = 0; i < 18; i += 1) { const a = (i / 18) * TAU; p.oval(100 + Math.cos(a) * 41, 66 + Math.sin(a) * 39, 0.9, 0.9, '#ffd47c'); }
  p.ink('#2c1618', (q) => { q.oval(130, 72, 2.4, 2.4, '#ffe07c'); q.rect(63, 47, 73, 50, '#ffe07c'); q.rect(63, 82, 73, 85, '#ffe07c'); });
  p.ink('#2c1618', (q) => { q.oval(100, 91, 6, 5, '#ff8c7c'); q.oval(100, 91.6, 3, 2.4, '#58b094'); });
  const rim = nook(p, ['#ffe0a8', '#d09458', '#8c5438'], '#24101c', '#2c1618', 4, true);
  p.ink('#201418', (q) => { q.ball(66, 116, 7, 5, '#ffffff', '#f4e4dc', '#c0a4ac'); for (const x of [63, 69]) q.stroke([[x, 113], [x, 105]], 2.6, '#f4e4dc'); });
  p.ink('#201418', (q) => { q.poly([[128, 122], [130, 113], [146, 113], [148, 122]], '#d8a45c'); for (const x of [132, 137, 142]) { q.stroke([[x, 114], [x, 108]], 3, '#ff8c34'); q.stroke([[x, 107], [x + 1, 103]], 1, '#7ccc54'); } });
  p.glow((x, y) => Math.max(0, 0.4 - Math.hypot((x - 30) / 44, (y - 94) / 36) * 0.4), '#ffb84c');
  return { ground: p, rim };
}

/* 28. Down among giant ferns, one frond still curled tight. */
export function fernGully(): World {
  const p = new Paint(); const r = rng('ferngully');
  p.bands(0, H, ['#dcf4e4', '#b0e0d0', '#80c4b8', '#549ca0', '#347484', '#22566c'], 1.6);
  p.glow((x, y) => { const k = (x + y * 0.7) % 64; return k < 14 ? 0.4 * (1 - y / 110) : 0; }, '#fffbdc');
  // Fronds: a curved rib with leaflets that shorten to the tip.
  const frond = (x: number, y: number, ex: number, ey: number, bow: number, L: number, c: string, d: string, ink?: string): void => { const draw = (q: Paint): void => { const n = 26; const at = (t: number): Pt => { const mx = (x + ex) / 2; const my = Math.min(y, ey) - bow; return [(1 - t) ** 2 * x + 2 * t * (1 - t) * mx + t * t * ex, (1 - t) ** 2 * y + 2 * t * (1 - t) * my + t * t * ey]; }; for (let i = 2; i <= n; i += 1) { const t = i / n; const [a, b] = at(t); const [a0, b0] = at(t - 0.03); const g = Math.atan2(b - b0, a - a0); const len = L * Math.sin(Math.PI * (0.18 + t * 0.8)); for (const s of [-1, 1]) { const h = g + s * 1.15; const tx = a + Math.cos(h) * len; const ty = b + Math.sin(h) * len; q.poly([[a - Math.cos(g) * 1.7, b - Math.sin(g) * 1.7], [(a + tx) / 2 - Math.cos(g) * 1.3, (b + ty) / 2 - Math.sin(g) * 1.3], [tx, ty], [(a + tx) / 2 + Math.cos(g) * 1.3, (b + ty) / 2 + Math.sin(g) * 1.3], [a + Math.cos(g) * 1.7, b + Math.sin(g) * 1.7]], s < 0 ? c : d); } } q.stroke(Array.from({ length: 20 }, (_, i) => at(i / 19)), 1.4, mix(d, '#ffffff', 0.25), 0.5); }; if (ink) p.ink(ink, draw); else draw(p); };
  frond(-6, 90, 88, 30, 34, 13, '#74b8ac', '#64a8a0'); frond(206, 88, 116, 22, 30, 13, '#74b8ac', '#64a8a0'); frond(30, 130, 70, 2, 10, 12, '#5ca49c', '#4c9490');
  frond(212, 118, 142, 6, 16, 14, '#549c8c', '#448c80');
  // A thin waterfall far back, then the wet floor.
  p.poly([[96, 0], [104, 0], [106, 30], [95, 30]], '#f0fffa');
  p.poly([[0, 108], [60, 102], [140, 103], [200, 108], [200, H], [0, H]], '#2c5c48'); p.bands(114, H, ['#2c5c48', '#224c3e', '#1a3c34'], 1.4);
  // The nook: a fiddlehead, its spiral wrapped round the opening.
  p.ink('#12302c', (q) => { q.stroke([[139, 78], [142, 96], [134, 112], [122, 130]], 14, '#6cb44c', 17); q.stroke([[136, 80], [138.6, 96], [130, 112], [118, 130]], 3, '#b8ec74'); });
  // Painted from the outer turn inward, a stretch at a time, so each turn overlaps the last.
  const curl = (t: number): readonly [number, number, number] => { const a = 0.35 - t * TAU * 1.52; const k = 1.66 - t * 0.44; return [100 + Math.cos(a) * 25 * k, 62 + Math.sin(a) * 20.5 * k, 8.4 - t * 3.6]; };
  for (const [grow, dx, c] of [[1, 0, '#12302c'], [0, 0, '#549c4c'], [-1.2, -0.7, '#80c850'], [-3.4, -1.7, '#b4ec70']] as const) for (let i = 0; i <= 400; i += 1) { const [x, y, w] = curl(i / 400); if (w + grow > 0.4) p.oval(x + dx, y + dx, w + grow, w + grow, c); }
  for (let i = 250; i <= 400; i += 1) { const [x, y, w] = curl(i / 400); const g = Math.atan2(y - 62, x - 100); const c = Math.cos(g) * w; const v = Math.sin(g) * w; p.oval(x + c, y + v, 0.7, 0.7, '#2c6c40'); p.oval(x + c * 1.18, y + v * 1.18, 0.7, 0.7, '#64ac4c'); }
  for (let i = 0; i < 34; i += 1) { const a = 0.2 - (i / 34) * TAU; const x = 100 + Math.cos(a) * 45; const y = 62 + Math.sin(a) * 36.6; p.ink('#12302c', (q) => q.ball(x, y, 2.6, 2.4, '#ecffa8', '#a8dc60', '#64ac50')); }
  for (let i = 0; i < 60; i += 1) { const a = r() * TAU; const k = 1.2 + r() * 0.45; p.stroke([[100 + Math.cos(a) * 25 * k, 62 + Math.sin(a) * 20.5 * k], [101 + Math.cos(a) * 25 * k, 60 + Math.sin(a) * 20.5 * k]], 0.5, '#e4a864'); }
  const rim = nook(p, ['#ecffa8', '#94d458', '#549c4c'], '#0c201c', '#12302c', 4.2);
  frond(-8, 132, 58, 74, 34, 14, '#8cdc64', '#5cb450', '#12302c'); frond(208, 134, 158, 66, 30, 13, '#8cdc64', '#5cb450', '#12302c'); frond(40, 140, 8, 60, 12, 12, '#74cc5c', '#4ca44c', '#12302c');
  for (const [x, y, h] of [[60, 122, 18], [72, 126, 12], [160, 124, 16]] as const) p.ink('#12302c', (q) => { q.stroke([[x, y], [x + 1, y - h]], 2, '#94d458'); for (let i = 0; i < 26; i += 1) { const a = i * 0.36; const k = 4.6 * (1 - i / 30); q.oval(x - 3 + Math.cos(a) * k, y - h + Math.sin(a) * k, 1.1, 1.1, '#b8ec74'); } });
  for (let i = 0; i < 18; i += 1) star(p, r() * W, r() * 100, '#fffbd0', i % 2 === 0);
  return { ground: p, rim };
}

/* 29. Eye level in the reeds at first light, a woven ball slung between stems. */
export function reeds(): World {
  const p = new Paint(); const r = rng('reeds');
  p.bands(0, 88, ['#ffb48c', '#ffc894', '#ffdc9c', '#fff0b4', '#fffad4'], 0.4);
  p.oval(142, 58, 20, 20, '#fffbe4');
  p.bands(88, H, ['#ffe4a0', '#ecc48c', '#b8a480', '#7c8c78', '#4c7470'], 0.8);
  // Rank after rank of stems, each nearer, darker and sharper.
  const rank = (n: number, c: string, w: number, top: number, foot: number, lean: number): void => { for (let i = 0; i < n; i += 1) { const x = (i + r()) * (W / n); const l = (r() - 0.5) * lean; const t = top + r() * 22; p.stroke([[x, foot], [x + l, t]], w, c); p.stroke([[x + l * 0.6, t + 26], [x + l * 0.6 + 6 * (r() > 0.5 ? 1 : -1), t + 12]], w * 0.8, c, 0.5); } };
  rank(56, '#f4cc8c', 1.2, 6, 90, 6); rank(44, '#dcb070', 1.6, 0, 94, 8);
  p.glow((_, y) => (y > 70 && y < 98 ? 0.36 : 0), '#fff4d0');
  rank(30, '#b09450', 2, -8, 100, 8);
  for (let i = 0; i < 40; i += 1) { const x = r() * W; const y = 98 + r() * 28; p.stroke([[x, y], [x + 5 + r() * 12, y]], 0.6, i % 3 ? '#fff0b8' : '#5c7c74'); }
  const stem = (x: number, lean: number, top: number, head: boolean): void => p.ink('#2c3424', (q) => { q.stroke([[x, H + 2], [x + lean * 0.5, 64], [x + lean, top]], 3.2, '#7c9c44', 2.2); q.stroke([[x - 0.8, H], [x + lean * 0.5 - 0.8, 64], [x + lean - 0.6, top]], 0.7, '#c4d870'); for (let y = 24; y < H; y += 21) { const t = (H - y) / H; q.stroke([[x + lean * t - 1.6, y], [x + lean * t + 1.6, y]], 0.6, '#54742c'); } if (head) { q.stroke([[x + lean, top + 4], [x + lean * 1.04, top + 22]], 5.4, '#8c4c34'); q.stroke([[x + lean - 1.2, top + 6], [x + lean * 1.04 - 1.2, top + 20]], 1, '#c88458'); } });
  stem(62, 5, -4, false); stem(139, -4, -4, false); stem(148, 2, 4, true); stem(52, -1, 8, true);
  // The nest, woven round and tied to the stems.
  p.ink('#38281c', (q) => { q.oval(100, 63, 45, 39, '#8c7038'); });
  for (let j = 0; j < 19; j += 1) for (let s = 0; s < 2; s += 1) p.ink('#5c4424', (q) => { const pts: Pt[] = []; const off = -40 + j * 4.5; for (let i = 0; i <= 14; i += 1) { const t = -1 + (i / 14) * 2; const half = 43 * Math.sqrt(Math.max(0, 1 - (off / 42) ** 2)); const u = t * half; const bend = off * 0.88 + (s ? 1 : -1) * t * 7; const y = 63 + bend * Math.sqrt(Math.max(0.2, 1 - (t * 0.6) ** 2)); if (Math.hypot(u / 44.6, (y - 63) / 38.6) <= 1) pts.push([100 + u, y]); } if (pts.length > 1) q.stroke(pts, 1.8, ['#e8cc78', '#c8a454', '#a88c48', '#d8bc68'][(j + s * 2) % 4] as string); });
  for (const [x, y] of [[61, 40], [62, 82], [139, 42], [139, 84]] as Pt[]) p.ink('#38281c', (q) => { for (const d of [-2, 0, 2]) q.stroke([[x - 5, y + d - 1], [x + 5, y + d + 1]], 1.3, '#f4e4a0'); });
  p.ink('#38281c', (q) => { for (let i = 0; i < 22; i += 1) { const a = (i / 22) * TAU; q.ball(100 + Math.cos(a) * 24, 62 + Math.sin(a) * 19, 4.4, 3.8, '#fff0a8', '#d8b45c', '#947434'); } });
  const rim = nook(p, ['#fff4b8', '#dcbc68', '#987838'], '#20180f', '#38281c', 4);
  stem(18, 7, -4, true); stem(34, -5, -4, false); stem(170, 5, -4, false); stem(186, -6, 2, true); stem(8, 2, 14, false); stem(196, 1, 10, false);
  for (const [x, y, s] of [[22, 52, 1], [174, 34, -1], [84, 14, 1]] as const) p.ink('#24304c', (q) => { q.stroke([[x, y], [x + s * 13, y + 1]], 1.6, '#3cb4d8'); for (const d of [2, 5]) { q.stroke([[x + s * d, y], [x + s * (d + 3), y - 8]], 1.8, '#dcf8ff'); q.stroke([[x + s * d, y], [x + s * (d + 3), y + 7]], 1.8, '#dcf8ff'); } q.oval(x - s, y, 1.8, 1.6, '#2c84b8'); });
  return { ground: p, rim };
}

/* 30. A bright cold shore, a cairn of pebbles and half the colony. */
export function penguins(): World {
  const p = new Paint(); const r = rng('penguins');
  p.bands(0, 46, ['#74c4f0', '#94d4f4', '#b8e6f8', '#dcf6fa'], 0.4);
  p.bands(46, 86, ['#38a8cc', '#2c94c0', '#48b4cc', '#88dcd8'], 0.8);
  const berg = (pts: Pt[], split: number): void => p.ink('#4c84ac', (q) => { q.poly(pts, (x) => (x < split ? '#ffffff' : '#b4def0')); });
  berg([[8, 50], [14, 26], [26, 18], [40, 28], [52, 30], [58, 50]], 30); berg([[138, 48], [146, 34], [160, 28], [176, 12], [190, 22], [204, 50]], 176); berg([[80, 47], [84, 40], [92, 42], [96, 47]], 90);
  for (const [x, w] of [[33, 28], [170, 34]] as const) for (let y = 51; y < 59; y += 2) p.stroke([[x - w * 0.7 + r() * 9, y], [x + w * 0.7 - r() * 9, y]], 0.6, '#c4f0f4');
  // Snow meets shingle.
  p.poly([[0, 80], [50, 74], [110, 79], [160, 73], [200, 78], [200, H], [0, H]], '#f4fcff'); for (let x = 0; x < W; x += 0.5) { const y = 77 + Math.sin(x / 11) * 1.4 - Math.sin(x / 30) * 2; p.rect(x, y - 2, x + 0.5, y, '#ffffff'); p.rect(x, y, x + 0.5, y + 0.6, '#a4d4e4'); }
  p.bands(98, H, ['#f4fcff', '#dceef8', '#c0dcee'], 2);
  for (let i = 0; i < 130; i += 1) { const x = r() * W; const y = 100 + r() * 28; const c = ['#a4acc0', '#c4b4b8', '#8494b0', '#d8d0cc', '#b49ca4'][i % 5] as string; p.ink('#4c5874', (q) => q.ball(x, y, 2 + r() * 1.7, 1.4 + r(), mix(c, '#ffffff', 0.5), c, mix(c, '#3c4468', 0.4))); }
  // Little neighbours.
  const pen = (x: number, y: number, k: number, s: number): void => p.ink('#1c2038', (q) => { q.oval(x, y - 8 * k, 5 * k, 8 * k, '#38406c'); q.oval(x + s * 0.7 * k, y - 6.4 * k, 3.4 * k, 6 * k, '#ffffff'); q.oval(x, y - 14 * k, 3.6 * k, 3.4 * k, '#38406c'); q.oval(x + s * 1.2 * k, y - 13.6 * k, 1.8 * k, 1.7 * k, '#ffffff'); q.poly([[x + s * 2.4 * k, y - 14 * k], [x + s * 6 * k, y - 13 * k], [x + s * 2.4 * k, y - 12.2 * k]], '#ff9c3c'); q.dot(x + s * 1.4 * k, y - 14 * k, '#1c2038'); q.stroke([[x - s * 4 * k, y - 11 * k], [x - s * 6 * k, y - 4 * k]], 2 * k, '#38406c'); q.oval(x - 1.8 * k, y, 2 * k, 0.9 * k, '#ff9c3c'); q.oval(x + 2 * k, y, 2 * k, 0.9 * k, '#ff9c3c'); });
  for (const [x, y, k, s] of [[16, 84, 0.55, 1], [26, 86, 0.6, 1], [37, 84, 0.55, -1], [176, 84, 0.55, -1], [186, 87, 0.65, -1], [164, 82, 0.5, 1], [20, 112, 1.15, 1], [181, 114, 1.2, -1], [166, 106, 0.8, 1]] as const) pen(x, y, k, s);
  // The cairn: painted-smooth stones, biggest at the foot.
  p.oval(100, 105, 57, 7, '#a8c8dc');
  const tones = ['#8c9cc0', '#c4a8b0', '#6c84ac', '#e0c8b8', '#a4b4c8', '#b08ca0', '#d4dce4'];
  for (let j = 7; j >= 0; j -= 1) { const y = 101 - j * 10; const half = 49 * Math.sqrt(Math.max(0, 1 - (j / 8.4) ** 2)); const n = Math.max(1, Math.round(half / 7.6)); for (let i = 0; i <= n; i += 1) { const x = 100 - half + (i / n) * half * 2 + (r() - 0.5) * 2; const c = tones[(i * 3 + j * 2) % 7] as string; p.ink('#2c3454', (q) => q.ball(x, y + r() * 2, 9 - j * 0.35, 6.6, mix(c, '#ffffff', 0.55), c, mix(c, '#2c3454', 0.36))); } }
  for (const [x, y, w] of [[100, 30, 9], [84, 32, 8], [118, 28, 10], [66, 45, 7], [136, 47, 7]] as const) p.ink('#6c9cbc', (q) => q.ball(x, y, w, 4, '#ffffff', '#f4fcff', '#c0dcee'));
  p.ink('#2c3454', (q) => { q.oval(100, 62, 26, 20.4, '#7484a8'); });
  const rim = nook(p, ['#f4f8fc', '#a8b8d0', '#6c7ca0'], '#141830', '#2c3454', 4.4);
  p.ink('#5c3444', (q) => { q.stroke([[122, 24], [122, 6]], 1, '#c88458'); q.poly([[122.6, 6], [136, 10], [122.6, 14]], '#ff5c6c'); });
  p.ink('#3c6484', (q) => { q.oval(58, 118, 5, 2.4, '#7cc4e8'); q.poly([[62, 118], [67, 115], [67, 121]], '#7cc4e8'); q.dot(55, 117.4, '#1c2038'); });
  return { ground: p, rim };
}

/* 31. A steaming basin ringed in color, and the white cone that feeds it. */
export function geysers(): World {
  const p = new Paint(); const r = rng('geysers');
  p.bands(0, 58, ['#3c8cc8', '#5ca8d8', '#84c4e0', '#b4dce0', '#e4ece0'], 0.5);
  p.poly([[0, 58], [0, 42], [22, 30], [46, 42], [70, 34], [96, 46], [130, 32], [158, 42], [182, 26], [200, 36], [200, 58]], '#7c94b4'); p.poly([[14, 35], [22, 30], [31, 35], [22, 37]], '#ffffff'); p.poly([[173, 32], [182, 26], [190, 31], [181, 34]], '#ffffff');
  for (let i = 0; i < 44; i += 1) { const x = i * 4.7; const h = 6 + r() * 7; p.poly([[x, 60 - h], [x + 2.6, 61], [x - 2.6, 61]], i % 2 ? '#3c6c5c' : '#4c7c64'); }
  p.bands(57, H, ['#d8c890', '#e4d8a8', '#f0e4bc', '#ecdcb0'], 1);
  // The great pool: hot blue heart, cooler colors outward, and runoff.
  const ring = (k: number, c: string): void => { const pts: Pt[] = []; for (let i = 0; i < 90; i += 1) { const a = (i / 90) * TAU; const w = 1 + Math.sin(a * 7) * 0.03 + Math.sin(a * 11 + 1) * 0.025; pts.push([100 + Math.cos(a) * 112 * k * w, 106 + Math.sin(a) * 31 * k * w]); } p.poly(pts, c); };
  for (const [x, l] of [[18, -26], [176, 22], [150, 10], [48, -12]] as const) p.stroke([[x, 112], [x + l * 0.5, 120], [x + l, 130]], 6, '#d87c3c', 9);
  ring(1, '#b85c34'); ring(0.93, '#e88c3c'); ring(0.84, '#fcc44c'); ring(0.75, '#f4ec7c'); ring(0.67, '#8cd88c'); ring(0.59, '#44c4bc'); ring(0.49, '#2c98d0'); ring(0.36, '#1c6cb8');
  for (let i = 0; i < 34; i += 1) { const a = r() * TAU; const k = 0.4 + r() * 0.3; const x = 100 + Math.cos(a) * 112 * k; const y = 106 + Math.sin(a) * 31 * k; p.stroke([[x - 3, y], [x + 4, y]], 0.5, '#e4fff4'); }
  // Far geysers blow on their own time.
  const plume = (x: number, foot: number, top: number, w: number): void => { p.poly([[x - 1.4, foot], [x - w * 0.6, top + 8], [x + w * 0.6, top + 8], [x + 1.4, foot]], '#f4fcff'); for (let i = 0; i < 12; i += 1) { const a = r() * TAU; const k = r(); p.ball(x + Math.cos(a) * w * k + 3, top + 4 + Math.sin(a) * w * 0.7 * k, w * 0.5, w * 0.42, '#ffffff', '#f0f8fc', '#c0d8e4'); } p.stroke([[x, foot], [x, top + 8]], 1, '#a4dcec'); };
  plume(26, 72, 14, 10); plume(178, 68, 22, 8); plume(158, 62, 36, 5);
  // The nook: a cone of white sinter, terraced and dripping.
  p.ink('#4c3c44', (q) => q.poly([[50, 108], [54, 94], [60, 80], [62, 62], [68, 44], [78, 32], [90, 27], [112, 27], [124, 33], [134, 46], [139, 64], [142, 82], [148, 96], [151, 108]], (x, y) => { const s = y + Math.sin(x / 6) * 2.4 + Math.sin(x / 2.6) * 0.8; const l = ((s % 11) + 11) % 11; const side = (x - 100) / 48; const c = side < -0.35 ? '#ffffff' : side > 0.42 ? '#d0bcb4' : '#f4ece0'; return l < 1.4 ? mix(c, '#c86c3c', 0.55) : l < 3 ? mix(c, '#ffc46c', 0.4) : c; }));
  p.ink('#4c3c44', (q) => { q.oval(101, 28, 12, 3.6, '#fff4e0'); q.oval(101, 28, 9, 2.2, '#2c98b8'); });
  for (let i = 0; i < 26; i += 1) { const t = i / 26; p.ball(101 + Math.sin(i * 1.7) * (3 + t * 13), 24 - t * 24, 4 + t * 5, 3 + t * 4, '#ffffff', '#f0f8fc', '#c8dce8'); }
  p.ink('#4c3c44', (q) => q.oval(100, 62, 26, 20.4, '#fff4e0'));
  const rim = nook(p, ['#ffffff', '#fce4c0', '#d09c74'], '#2c1c28', '#4c3c44', 4, true);
  for (const [x, y] of [[22, 88], [182, 86], [168, 92]] as Pt[]) p.ink('#3c2420', (q) => { q.oval(x, y, 6, 3.8, '#8c5840'); q.oval(x + 5, y - 0.6, 3.4, 3.4, '#603828'); for (const d of [-4, -1, 2]) q.rect(x + d, y + 2, x + d + 1.4, y + 6, '#603828'); });
  for (const [x, y] of [[8, 74], [194, 76], [36, 78]] as Pt[]) for (let i = -2; i <= 2; i += 1) p.stroke([[x, y], [x + i * 1.6, y - 5]], 0.7, i % 2 ? '#a88c3c' : '#c4a44c');
  return { ground: p, rim };
}

/* 32. The whole view filled by one sunflower. */
export function sunflower(): World {
  const p = new Paint(); const r = rng('sunflower');
  p.bands(0, H, ['#3c9ce8', '#5cb4f0', '#84ccf6', '#b0e2fa'], 0.5);
  for (const [x, y, k] of [[14, 14, 1], [186, 108, 1.1], [190, 20, 0.7]] as const) { p.oval(x, y, 18 * k, 5 * k, '#ffffff'); p.oval(x - 4, y - 4 * k, 9 * k, 6 * k, '#ffffff'); }
  const petal = (a: number, L: number, w: number, t: readonly [string, string, string]): void => p.ink('#6c3410', (q) => { const c = Math.cos(a); const s = Math.sin(a); const at = (d: number, o: number): Pt => [100 + (c * d - s * o) * 1.24, 62 + (s * d + c * o)]; const up: Pt[] = []; const dn: Pt[] = []; for (let i = 0; i <= 12; i += 1) { const v = i / 12; const k = w * Math.sin(Math.PI * (0.22 + v * 0.78)) ** 0.8; up.push(at(32 + (L - 32) * v, k)); dn.unshift(at(32 + (L - 32) * v, -k)); } q.poly([...up, ...dn], (x, y) => { const dx = (x - 100) / 1.24; const dy = y - 62; const d = dx * c + dy * s; const o = -dx * s + dy * c; return Math.abs(o) < 0.5 || Math.abs(Math.abs(o) - w * 0.5) < 0.3 ? t[2] : d < 45 ? t[2] : o < 0 ? t[0] : t[1]; }); });
  for (let i = 0; i < 20; i += 1) petal((i / 20) * TAU + 0.16, 78 + (i % 3) * 3, 9.6, ['#f4a828', '#dc8418', '#b05c10']);
  for (let i = 0; i < 20; i += 1) petal((i / 20) * TAU, 71 + (i % 2) * 4, 9.4, ['#ffe45c', '#ffc82c', '#e8941c']);
  // Seeds in the true sunflower spiral, green at the heart, gold at the edge.
  p.ink('#3c1c10', (q) => q.oval(100, 62, 53, 43, '#5c3018'));
  for (let i = 60; i < 560; i += 1) { const a = i * 2.39996; const d = Math.sqrt(i / 560); const x = 100 + Math.cos(a) * d * 51.5; const y = 62 + Math.sin(a) * d * 41.6; const c = d > 0.88 ? '#ffb83c' : d > 0.72 ? '#d87c28' : d > 0.6 ? '#94501c' : '#7c8c34'; p.oval(x, y, 1.35, 1.2, '#3c1c10'); p.oval(x - 0.2, y - 0.2, 0.95, 0.85, c); p.dot(x - 0.4, y - 0.5, mix(c, '#fff8c4', 0.6)); }
  p.ink('#3c1c10', (q) => { q.oval(100, 62, 27, 21, '#a8b84c'); for (let i = 0; i < 30; i += 1) { const a = (i / 30) * TAU; q.ball(100 + Math.cos(a) * 25.4, 62 + Math.sin(a) * 19.6, 2.8, 2.5, '#f4f49c', '#c0cc5c', '#7c8c34'); } });
  const rim = nook(p, ['#fff4a4', '#f0b43c', '#a8681c'], '#201008', '#3c1c10', 4);
  // Pollen, a ladybird, a visiting butterfly.
  for (let i = 0; i < 46; i += 1) { const x = r() * W; const y = r() * H; p.oval(x, y, 0.9, 0.9, '#fff4a4'); }
  p.ink('#24101c', (q) => { q.oval(148, 96, 4.6, 3.8, '#f0443c'); q.oval(152, 95, 2, 2, '#24101c'); q.rect(147.8, 92.6, 148.3, 99.6, '#24101c'); for (const [dx, dy] of [[-2, -1.4], [-2, 1.6], [1.6, 1.8], [1.6, -1.8]] as Pt[]) q.oval(148 + dx, 96 + dy, 0.8, 0.8, '#24101c'); });
  p.ink('#2c2048', (q) => { q.oval(34, 32, 6, 5, '#ffffff'); q.oval(45, 30, 6, 5, '#e4f0ff'); q.oval(36, 39, 4, 3.4, '#c4dcf8'); q.oval(43, 38, 4, 3.4, '#ffffff'); q.stroke([[39.6, 28], [40, 42]], 1.4, '#3c2c54'); });
  return { ground: p, rim };
}

/* 33. A pink salt cavern, all square corners, over water like glass. */
export function saltCave(): World {
  const p = new Paint(); const r = rng('salt');
  p.bands(0, 88, ['#a45c7c', '#c47c8c', '#e09c9c', '#f4bcac', '#ffdcc4'], 2);
  p.glow((x, y) => Math.max(0, 0.7 - Math.hypot((x - 100) / 90, (y - 78) / 46) * 0.6), '#fff4dc');
  p.bands(84, H, ['#ffe4d8', '#f8c4c4', '#e0a0b4', '#b87ca0', '#8c5c8c'], 0.3);
  // A crystal is a cube in three tones.
  const cube = (x: number, y: number, k: number, t: readonly [string, string, string], ink = '#6c2c54'): void => p.ink(ink, (q) => { const h = k * 0.5; q.poly([[x - k, y - k], [x, y - k - h], [x + k, y - k], [x, y - k + h]], t[0]); q.poly([[x - k, y - k], [x, y - k + h], [x, y + h], [x - k, y]], t[1]); q.poly([[x + k, y - k], [x, y - k + h], [x, y + h], [x + k, y]], t[2]); q.stroke([[x - k, y - k], [x, y - k + h], [x + k, y - k]], 0.5, '#ffffff'); });
  const rose = ['#fff0ec', '#ffc4c0', '#dc8ca0'] as const; const white = ['#ffffff', '#fceaec', '#d8b4c8'] as const; const deep = ['#f0a8ac', '#cc7890', '#9c5078'] as const;
  // Ceiling steps down like a staircase turned over.
  for (let i = 0; i < 30; i += 1) { const x = (i % 15) * 14.4; const y = 5 + (i >= 15 ? 11 : 0) * Math.abs((x - 100) / 100) + r() * 8 * Math.abs((x - 100) / 70); cube(x, y, 8 + r() * 3, i % 3 ? deep : rose); }
  for (const [x, l] of [[34, 26], [58, 14], [150, 18], [172, 30], [186, 18]] as const) p.ink('#6c2c54', (q) => { q.poly([[x - 3, 8], [x + 3, 8], [x + 2, 8 + l], [x, 11 + l], [x - 2, 8 + l]], (wx) => (wx < x ? '#fff0ec' : '#dc9cac')); });
  for (const [x, y, k, t] of [[8, 78, 13, deep], [30, 86, 9, rose], [194, 78, 14, deep], [172, 86, 9, rose], [16, 94, 8, white], [184, 95, 8, white]] as const) { p.poly([[x - k, y + 2], [x + k, y + 2], [x + k * 0.8, y + k * 1.3], [x - k * 0.8, y + k * 1.3]], '#d894ac'); cube(x, y, k, t); }
  // The nook: one great cluster of cubes grown together.
  p.poly([[48, 100], [152, 100], [142, 124], [58, 124]], '#d08cac'); for (let y = 102; y < 126; y += 2.4) p.stroke([[52 + r() * 16, y], [140 - r() * 16, y]], 0.6, y % 2 > 1 ? '#fcd4d4' : '#b47498');
  for (const [x, y, k, t] of [[70, 42, 15, rose], [128, 38, 17, white], [98, 26, 15, rose], [58, 66, 13, white], [144, 64, 14, rose], [64, 90, 15, rose], [138, 88, 17, white], [100, 94, 20, rose], [82, 98, 11, white], [120, 100, 10, rose]] as const) cube(x, y, k, t);
  p.ink('#6c2c54', (q) => { q.poly([[64, 40], [100, 26], [136, 40], [136, 84], [100, 98], [64, 84]], (x, y) => (y < 48 - Math.abs(x - 100) * 0.22 ? '#ffffff' : x < 100 ? '#ffe4e0' : '#f4bcc4')); q.stroke([[64, 40], [100, 52], [136, 40]], 0.6, '#ffffff'); });
  const rim = nook(p, ['#ffffff', '#ffd8d4', '#d090a8'], '#3c1434', '#6c2c54', 4, true);
  for (const [x, y, k] of [[78, 86, 4], [123, 85, 4.6], [70, 50, 3], [130, 50, 3.4]] as const) cube(x, y, k, white);
  // Loose crystals in the shallows, lamps, sparkle.
  for (const [x, y, k] of [[34, 116, 5], [44, 119, 3], [160, 118, 5], [170, 121, 3.4], [100, 123, 3]] as const) cube(x, y, k, white);
  for (const [x, y] of [[20, 62], [181, 60]] as Pt[]) { p.glow((a, b) => Math.max(0, 0.6 - Math.hypot(a - x, b - y) / 34), '#ffd47c'); p.ink('#5c2440', (q) => { q.rect(x - 3, y - 5, x + 3, y + 3, '#ffe08c'); q.rect(x - 4, y + 3, x + 4, y + 5, '#a45c5c'); q.rect(x - 4, y - 7, x + 4, y - 5, '#a45c5c'); }); }
  for (let i = 0; i < 40; i += 1) star(p, r() * W, r() * 116, '#ffffff', i % 2 === 0);
  return { ground: p, rim };
}

/* 34. Palms round a pool and a striped tent in the shade. */
export function oasis(): World {
  const p = new Paint(); const r = rng('oasis');
  p.bands(0, 72, ['#34a4c4', '#5cc0cc', '#94d8cc', '#d0ecc0', '#fff0b4'], 0.5);
  p.oval(34, 30, 12, 12, '#fffbd8');
  p.poly([[0, 72], [0, 60], [40, 50], [84, 62], [130, 48], [172, 58], [200, 50], [200, 76]], '#ecb474'); p.poly([[130, 48], [172, 58], [200, 64], [200, 76], [142, 76], [150, 62]], '#d4945c');
  p.bands(70, H, ['#fcd894', '#f8cc84', '#f0bc74'], 1.4);
  p.fleck(['#fcd894', '#f8cc84', '#f0bc74'], '#d89c58', 180, r, [[0, 0], [1, 0]]);
  // Palms behind and beside.
  const palm = (x: number, y: number, h: number, lean: number, k: number): void => { const tx = x + lean; const ty = y - h; p.ink('#3c2418', (q) => { const pts: Pt[] = []; for (let i = 0; i <= 14; i += 1) { const t = i / 14; pts.push([x + lean * t * t, y - h * t]); } q.stroke(pts, 5 * k, '#a8744c', 3 * k); pts.forEach(([a, b], i) => { if (i % 2) q.stroke([[a - 2 * k, b], [a + 2 * k, b + 1]], 0.7, '#6c4430'); }); }); p.ink('#143c2c', (q) => { for (const [a, L] of [[-2.9, 27], [-2.35, 25], [-1.75, 21], [-1.2, 22], [-0.7, 26], [-0.15, 27], [0.35, 21], [2.8, 21]] as const) { const pts: Pt[] = []; for (let i = 0; i <= 10; i += 1) { const t = i / 10; pts.push([tx + Math.cos(a) * L * k * t, ty + Math.sin(a) * L * k * t + t * t * 15 * k]); } pts.forEach(([u, v], i) => { if (!i) return; const w = (6.4 - Math.abs(i - 4) * 0.7) * k; q.stroke([[u, v], [u - 1, v + w]], 1.7, '#3c9c50', 0.6); q.stroke([[u, v], [u + 2, v - w * 0.4]], 1.5, '#8cd45c', 0.6); }); q.stroke(pts, 1.3 * k, '#5cb450', 0.7); } }); p.ink('#3c2418', (q) => { for (const [dx, dy] of [[-3, 3], [0, 4.4], [3, 3]] as Pt[]) q.ball(tx + dx * k, ty + dy * k, 2.4 * k, 2.4 * k, '#ffc46c', '#d87c34', '#944424'); }); };
  palm(30, 92, 58, -8, 0.95); palm(168, 90, 64, 9, 1.05); palm(186, 96, 40, 5, 0.8);
  // The tent: striped canopy, scalloped edge, tassels.
  p.oval(100, 106, 58, 6, '#d89c58');
  p.ink('#4a1c2c', (q) => { q.poly([[54, 50], [146, 50], [152, 106], [48, 106]], (x, y) => { const u = (x - 100) / (46 + (y - 50) * 0.107); const s = Math.floor((u + 1) * 5.5); return s % 2 ? (u > 0.4 ? '#e4c8a8' : '#fff4dc') : u > 0.4 ? '#a8344c' : '#dc4c5c'; }); });
  p.ink('#4a1c2c', (q) => q.poly([[100, 6], [112, 20], [132, 34], [156, 46], [156, 52], [44, 52], [44, 46], [68, 34], [88, 20]], (x, y) => { const half = Math.max(1, (y - 4) * 1.3); const u = (x - 100) / half; const s = Math.floor((u + 1) * 4.5); return s % 2 ? (u > 0.3 ? '#1c8088' : '#2ca49c') : u > 0.3 ? '#f0c464' : '#ffe08c'; }));
  p.ink('#4a1c2c', (q) => { for (let i = 0; i < 12; i += 1) { const x = 48.6 + i * 9.4; q.oval(x, 51, 4.8, 5.4, (_, dy) => (dy > -0.3 ? (i % 2 ? '#2ca49c' : '#ffe08c') : null)); q.oval(x, 57.4, 1, 1.4, '#dc4c5c'); } q.oval(100, 5, 2.6, 2.6, '#ffe08c'); });
  p.ink('#4a1c2c', (q) => { q.oval(100, 64, 30, 26, '#ffe08c'); q.oval(100, 64, 27.4, 23.4, '#2ca49c'); }); for (let i = 0; i < 24; i += 1) { const a = (i / 24) * TAU; p.oval(100 + Math.cos(a) * 28.6, 64 + Math.sin(a) * 24.6, 0.9, 0.9, '#dc4c5c'); }
  const rim = nook(p, ['#fff4c4', '#f0b454', '#a8643c'], '#240c1c', '#4a1c2c', 4.2);
  // The pool, its rushes and lilies, cushions, a water jar.
  p.poly([[20, 124], [40, 113], [80, 110], [130, 111], [168, 115], [186, 123], [180, 130], [20, 130]], '#fff0b8'); p.poly([[24, 125], [44, 115], [82, 112], [128, 113], [164, 117], [181, 124], [176, 130], [24, 130]], (x, y) => (Math.sin(x / 9 + y) + Math.sin(y * 1.2) > 1.3 ? '#8cf0dc' : y < 117 ? '#3cc4bc' : '#2ca0b0'));
  for (const [x, y] of [[62, 121], [142, 122], [112, 117]] as Pt[]) p.ink('#14484c', (q) => { q.oval(x, y, 6, 2.2, '#6ccc6c'); q.ball(x + 1, y - 2, 2.4, 1.8, '#ffffff', '#ffb0cc', '#dc6c9c'); });
  for (const [x, y] of [[22, 122], [180, 121], [34, 116]] as Pt[]) p.ink('#1c4028', (q) => { for (let i = -3; i <= 3; i += 1) q.stroke([[x, y], [x + i * 2.4, y - 15 + Math.abs(i) * 2]], 1.6, i % 2 ? '#8ccc54' : '#54a848', 0.5); });
  p.ink('#4a1c2c', (q) => { q.ball(66, 106, 7, 3.6, '#ffb4a4', '#e8646c', '#a8344c'); q.ball(136, 106, 7, 3.6, '#ffecac', '#f0b454', '#b87434'); q.ball(155, 101, 5, 6, '#94e4d8', '#2ca49c', '#1c6c78'); q.rect(152.6, 92, 157.4, 96, '#2ca49c'); q.oval(155, 92, 3.4, 1.2, '#94e4d8'); });
  return { ground: p, rim };
}

/* 35. Green terraces in the mist, tea already made. */
export function tea(): World {
  const p = new Paint(); const r = rng('tea');
  p.bands(0, 64, ['#a4d4dc', '#c0e4e0', '#dcf0dc', '#fcf8dc'], 0.5);
  for (const [y, c, a, o] of [[34, '#a8d0d0', 13, 0], [46, '#8cc0bc', 10, 2.2], [56, '#74b0a4', 7, 4]] as const) for (let x = 0; x < W; x += 0.5) p.rect(x, y - Math.abs(Math.sin(x / 32 + o)) ** 0.7 * a - Math.sin(x / 9 + o), x + 0.5, 70, c);
  for (const [x, y, w] of [[34, 50, 40], [150, 44, 46], [100, 57, 60]] as const) { p.oval(x, y, w, 2.4, '#fcfcec'); p.oval(x + 9, y + 3, w * 0.7, 1.8, '#f0f8ec'); }
  // Terraces: contour rows of clipped bushes, sweeping round two hills.
  const slope = (cx: number, cy: number, rx: number, ry: number, o: number): void => { for (let k = 0; k < 13; k += 1) { const s = 1 - k * 0.072; const bush: Pt[] = []; for (let i = 0; i <= 70; i += 1) { const a = Math.PI + (i / 70) * Math.PI; bush.push([cx + Math.cos(a) * rx * s, cy + Math.sin(a) * ry * s + k * 6.6]); } p.poly([...bush, [cx + rx * s, H + 4], [cx - rx * s, H + 4]], k % 2 ? '#5ca44c' : '#6cb454'); p.stroke(bush, 3.4, '#2c6c44'); p.stroke(bush.map(([x, y]) => [x, y - 0.9] as Pt), 2.4, k % 2 ? '#7cc458' : '#8cd464'); bush.forEach(([x, y], i) => { if (i % 2 === 0) p.oval(x, y - 1.6 + Math.sin(i + o) * 0.3, 1.2, 0.8, '#c4f084'); }); } };
  slope(26, 98, 82, 44, 0); slope(182, 104, 84, 54, 2); slope(98, 128, 100, 38, 4);
  // Pickers' path, a small roofed hut, two parasols.
  p.ink('#3c2c2c', (q) => { q.rect(168, 38, 186, 51, '#fff0d4'); q.poly([[162, 40], [170, 31], [184, 31], [192, 40]], '#5c6c84'); q.rect(174, 43, 180, 51, '#b85c44'); });
  for (const [x, y] of [[26, 66], [40, 70]] as Pt[]) p.ink('#3c2c2c', (q) => { q.poly([[x - 3, y + 7], [x - 2, y], [x + 2, y], [x + 3, y + 7]], '#4c7cb4'); q.poly([[x - 6, y + 1], [x, y - 4], [x + 6, y + 1]], '#f4d48c'); q.oval(x + 4, y + 4, 2.4, 2, '#b87c44'); });
  // The nook: a round clay teapot, lid, spout, bamboo handle.
  p.oval(100, 105, 54, 6.4, '#2c6440');
  p.ink('#24302c', (q) => { q.stroke([[74, 34], [76, 14], [100, 6], [124, 14], [126, 34]], 4.4, '#e0b468'); q.stroke([[73, 32], [75, 13], [100, 4.8], [122, 12]], 1.1, '#fff0b4'); for (const [x, y] of [[75, 22], [88, 9], [112, 9], [125, 22]] as Pt[]) q.oval(x, y, 2.9, 1.4, '#b07c3c'); });
  p.ink('#24302c', (q) => { q.poly([[136, 74], [152, 66], [160, 48], [168, 44], [172, 48], [164, 74], [148, 92], [134, 96]], (x, y) => (x + y < 218 ? '#a4dccc' : '#5ca498')); q.oval(169, 46.6, 3.6, 1.8, '#3c7470'); });
  p.ink('#24302c', (q) => { q.oval(100, 68, 47, 38, (dx, dy) => { const d = dx + dy; const crack = Math.sin(dx * 17 + Math.sin(dy * 13) * 2) * Math.sin(dy * 15 + Math.sin(dx * 11) * 2); const c = d < -0.72 ? '#dcf8ec' : d > 0.72 ? '#5ca498' : dy > 0.62 ? '#74bcac' : '#94d4c4'; return crack > 0.86 ? mix(c, '#3c7470', 0.24) : c; }); q.rect(74, 102, 126, 107, '#5ca498'); q.oval(100, 32, 24, 5.4, '#74bcac'); q.oval(100, 29.6, 22, 5.6, '#b4ecdc'); q.ball(100, 22, 5, 4, '#fff0b4', '#e0b468', '#a07038'); });
  for (const [x, y, s] of [[66, 80, 1], [128, 88, -1]] as const) { p.stroke([[x, y + 8], [x + s * 5, y], [x + s * 12, y - 3]], 1, '#3c7470'); for (const [dx, dy] of [[2, 3], [6, -3], [11, -5]] as Pt[]) p.oval(x + s * dx, y + dy, 2.6, 1.4, '#3c7470'); p.oval(x + s * 13, y - 4, 1.8, 1.8, '#ffffff'); }
  const rim = nook(p, ['#f4fff4', '#a8e0d0', '#5ca498'], '#182420', '#24302c', 4, true);
  // Steam from the spout, two cups in front, loose leaves.
  for (const o of [0, 4]) p.stroke(wavy(174 + o, 18 + o * 2, 42, 2.4, 5, o), 1.6, '#ffffff', 0.6);
  for (const x of [52, 74]) p.ink('#24302c', (q) => { q.poly([[x - 8, 113], [x + 8, 113], [x + 5, 123], [x - 5, 123]], (wx) => (wx > x + 3 ? '#d8c4b4' : '#fffaf0')); q.oval(x, 113, 8, 2.4, '#fffaf0'); q.oval(x, 113.2, 6.4, 1.6, '#a8b83c'); q.rect(x - 6, 117, x + 6, 118, '#4c7cb4'); });
  for (let i = 0; i < 9; i += 1) { const x = 112 + r() * 74; const y = 112 + r() * 13; p.ink('#1c4c34', (q) => q.poly([[x - 5, y], [x, y - 2.4], [x + 5, y - 1], [x, y + 2]], i % 2 ? '#c4f084' : '#8cd464')); }
  return { ground: p, rim };
}

/* 36. Bamboo higher than the page, and a mossy stone lantern. */
export function bamboo(): World {
  const p = new Paint(); const r = rng('bamboo');
  p.bands(0, H, ['#f0fcc4', '#dcf4b0', '#bce49c', '#94cc8c', '#6cb080'], 2);
  p.glow((x, y) => Math.max(0, 0.8 - Math.hypot((x - 100) / 70, (y - 34) / 60) * 0.7), '#ffffe4');
  const cane = (x: number, w: number, c: string, l: string, d: string, gap: number, ink?: string): void => { const draw = (q: Paint): void => { q.rect(x - w / 2, -2, x + w / 2, 112, c); q.rect(x - w / 2 + w * 0.16, -2, x - w / 2 + w * 0.36, 112, l); q.rect(x + w / 2 - w * 0.24, -2, x + w / 2, 112, d); for (let y = (x * 7) % gap; y < 112; y += gap) { q.rect(x - w / 2 - 0.5, y, x + w / 2 + 0.5, y + 1.2, l); q.rect(x - w / 2 - 0.5, y + 1.2, x + w / 2 + 0.5, y + 2, d); } }; if (ink) p.ink(ink, draw); else draw(p); };
  for (let i = 0; i < 23; i += 1) cane(4 + i * 8.8 + r() * 4, 3, '#a8d894', '#b8e4a0', '#98cc88', 19);
  for (let i = 0; i < 13; i += 1) cane(6 + i * 15.6 + r() * 6, 5, '#80c078', '#98d488', '#68ac6c', 24);
  p.bands(104, H, ['#7cb45c', '#649c50', '#4c8448'], 1.6);
  // Stepping stones and fallen leaves.
  for (const [x, y, k] of [[100, 111, 1], [86, 118, 1.3], [104, 126, 1.6]] as const) p.ink('#24402c', (q) => q.ball(x, y, 11 * k, 2.8 * k, '#dce4d4', '#acb8a8', '#748478'));
  const G = '#1c4430';
  for (const [x, w] of [[14, 11], [38, 9], [165, 10], [188, 12]] as const) cane(x, w, '#64b04c', '#b8ec74', '#3c8444', 30, G);
  const leaf = (x: number, y: number, a: number, L: number, c: string): void => p.ink(G, (q) => { const cx = Math.cos(a); const s = Math.sin(a); q.poly([[x, y], [x + cx * L * 0.35 - s * L * 0.13, y + s * L * 0.35 + cx * L * 0.13], [x + cx * L, y + s * L], [x + cx * L * 0.35 + s * L * 0.13, y + s * L * 0.35 - cx * L * 0.13]], c); });
  for (const [x, y, s] of [[19, 32, 1], [42, 20, 1], [161, 24, -1], [183, 40, -1], [42, 78, 1], [160, 84, -1], [10, 78, 1], [192, 88, -1]] as const) for (const [a, L] of [[-0.5, 17], [0.1, 20], [0.7, 16]] as const) leaf(x, y, s > 0 ? a : Math.PI - a, L, a > 0.4 ? '#54a84c' : a > 0 ? '#7ccc54' : '#acec6c');
  // The lantern: cap, fire box with the nook, stem, foot.
  p.oval(100, 108, 46, 6, '#3c7440');
  const stone = (x: number, y: number): string => { const n = Math.sin(x * 1.9 + y * 0.7) * Math.sin(y * 1.7 - x * 0.6); const c = x < 82 ? '#d0d8cc' : x > 122 ? '#84948c' : '#acb8ac'; return n > 0.7 ? mix(c, '#54645c', 0.3) : n < -0.8 ? mix(c, '#ffffff', 0.4) : c; };
  p.ink('#24342c', (q) => { q.poly([[70, 108], [74, 99], [126, 99], [130, 108]], stone); q.poly([[78, 100], [80, 90], [120, 90], [122, 100]], stone); q.poly([[58, 86], [142, 86], [136, 93], [64, 93]], stone); q.poly([[64, 87], [62, 40], [138, 40], [136, 87]], stone); });
  p.ink('#24342c', (q) => { q.poly([[44, 44], [52, 36], [74, 28], [90, 17], [110, 17], [126, 28], [148, 36], [156, 44], [146, 45], [54, 45]], stone); q.oval(100, 14, 8, 4, '#acb8ac'); q.poly([[94, 12], [100, 3], [106, 12]], '#d0d8cc'); });
  p.ink('#1c4430', (q) => { for (const [x, y, k] of [[54, 37, 5], [62, 33, 6], [71, 30, 6], [79, 25, 6], [88, 19, 6], [96, 16, 5], [134, 33, 6], [142, 36, 5], [126, 29, 5], [72, 98, 5], [80, 98, 5], [126, 107, 6], [74, 107, 6], [134, 91, 4]] as const) q.ball(x, y, k, k * 0.62, '#d4f884', '#84c44c', '#4c8c44'); });
  p.ink('#24342c', (q) => q.oval(100, 62, 27, 21, '#dce4d4'));
  p.glow((x, y) => { const d = Math.hypot((x - 100) / 40, (y - 62) / 32); return d < 1 ? 0.34 * (1 - d) + 0.1 : 0; }, '#ffe07c');
  const rim = nook(p, ['#fffbe0', '#c8d0bc', '#84948c'], '#1c201c', '#24342c', 4, true);
  for (let i = 0; i < 22; i += 1) { const x = r() * W; const y = i < 12 ? 112 + r() * 14 : r() * 90; if (y < 100 && Math.abs(x - 100) < 58) continue; leaf(x, y, r() * TAU, 7, i % 2 ? '#e4f08c' : '#acdc5c'); }
  return { ground: p, rim };
}
