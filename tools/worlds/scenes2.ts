/** Batch two: the second place from each of the twelve kinds of world. */
import { nook, star, type Pt, type World } from './scenes';
import { H, mix, Paint, rng, W, wavy } from './paint';

/* 13. A sunny reef: coral heaped to both edges, a brain coral in the middle. */
export function coral(): World {
  const p = new Paint(); const r = rng('coral');
  p.bands(0, 104, ['#d4fbf0', '#a2f0e6', '#6fe0de', '#4accd6', '#34b2cc'], 1);
  for (let i = 0; i < 9; i += 1) { const x = r() * W; p.stroke([[x, 2 + i], [x + 9, 1 + i], [x + 18, 3 + i]], 0.8, '#f4fffa'); }
  // Reef shapes far behind.
  for (const [x, y, k, c] of [[22, 92, 34, '#5cc4d2'], [66, 100, 24, '#6fd0d8'], [150, 98, 28, '#6fd0d8'], [186, 88, 36, '#5cc4d2']] as const) p.oval(x, y, k, k * 0.9, c);
  p.poly([[0, 106], [50, 101], [100, 104], [150, 100], [200, 106], [200, H], [0, H]], '#fff0c4');
  p.fleck(['#fff0c4'], '#ecd090', 200, r, [[0, 0], [1, 0]]);
  // A sea fan: ribs that fork from one foot.
  const fan = (x: number, y: number, k: number, c: string, d: string): void => p.ink('#4a1f4a', (q) => {
    q.oval(x, y - 25 * k, 21 * k, 23 * k, (dx, dy) => { const a = Math.atan2(dy - 1, dx); const e = Math.hypot(dx, dy - 1); return Math.abs(Math.sin(a * 11)) < 0.3 || Math.abs(Math.sin(e * 13)) < 0.24 ? c : d; });
    q.stroke([[x, y], [x, y - 12 * k]], 3.4 * k, c, 2);
  });
  fan(26, 104, 1.45, '#c23c8c', '#f58cc4'); fan(178, 102, 1.35, '#e0752a', '#ffc27a');
  // Tube sponges.
  for (const [x, y, h, c, l] of [[48, 112, 38, '#a45ce0', '#d4a4ff'], [57, 114, 26, '#a45ce0', '#d4a4ff'], [151, 112, 30, '#f2c230', '#fff09a'], [160, 114, 42, '#f2c230', '#fff09a']] as const) p.ink('#4a1f4a', (q) => {
    q.poly([[x - 4, y], [x - 5.4, y - h], [x + 5.4, y - h], [x + 4, y]], (wx) => (wx < x - 2 ? l : wx > x + 2.4 ? mix(c, '#4a1f4a', 0.3) : c)); q.oval(x, y - h, 5.4, 2.4, l); q.oval(x, y - h + 0.3, 3.4, 1.3, mix(c, '#2a1030', 0.6));
  });
  // The brain coral, all winding grooves.
  p.oval(100, 103, 50, 6, '#e2bf80');
  p.ink('#4a1f3a', (q) => q.poly(Array.from({ length: 61 }, (_, i): Pt => { const a = Math.PI + (i / 60) * Math.PI; const k = 1 + 0.018 * Math.sin(i * 1.05); return [100 + Math.sign(Math.cos(a)) * Math.abs(Math.cos(a)) ** 0.8 * 50 * k, 104 + Math.sin(a) * 78 * k]; }), (x, y) => {
    const g = Math.sin(x / 2.5 + Math.sin(y / 4.2) * 2.6 + Math.sin(x / 8 + y / 6) * 1.8);
    const lit = (x - 100) / 50 + (y - 66) / 40;
    const c = lit > 0.95 ? '#d8557a' : lit < -0.65 ? '#ffb0b4' : '#f98394';
    return g > 0.62 ? mix(c, '#8a2456', 0.42) : c;
  }));
  p.oval(100, 62, 25, 20, '#ffc4c0');
  const rim = nook(p, ['#fff0e4', '#ffc4b8', '#e0808c'], '#4a1238', '#4a1f3a', 4, true);
  // Finger corals and small shells in front.
  const fingers = (x: number, y: number, c: string, l: string, n: number): void => p.ink('#3a1f4a', (q) => { for (let i = 0; i < n; i += 1) { const a = -Math.PI / 2 + (i - (n - 1) / 2) * 0.4; const L = 13 + r() * 7; q.stroke([[x, y], [x + Math.cos(a) * L * 0.6, y + Math.sin(a) * L * 0.6], [x + Math.cos(a) * L, y + Math.sin(a) * L]], 4, c, 3.4); q.oval(x + Math.cos(a) * L, y + Math.sin(a) * L, 1.6, 1.6, l); } });
  fingers(12, 122, '#3f8ae0', '#c4e4ff', 5); fingers(76, 124, '#3fb88a', '#c8ffe0', 4); fingers(130, 125, '#a45ce0', '#ecd0ff', 5); fingers(190, 124, '#f0609a', '#ffd4e4', 5);
  for (const [x, y, s] of [[48, 26, 1], [150, 20, -1], [164, 28, -1], [38, 14, 1], [118, 14, 1]] as const) p.ink('#1d2a4a', (f) => {
    f.oval(x, y, 4.2, 2.8, '#ff8a2c'); f.poly([[x - s * 3, y], [x - s * 7, y - 2.6], [x - s * 7, y + 2.6]], '#ff8a2c'); f.rect(x - 0.6, y - 2.6, x + 0.8, y + 2.6, '#ffffff'); f.dot(x + s * 2.4, y - 0.6, '#1d1a24');
  });
  return { ground: p, rim };
}

/* 14. A cliff wall at the edge of the sea, hung with mud nests. */
export function swallows(): World {
  const p = new Paint(); const r = rng('swallows');
  p.bands(0, 84, ['#5fb4ea', '#84caf2', '#acdff6', '#d6f0f4', '#fff4dc'], 0.5);
  p.bands(84, H, ['#58bcd0', '#3a9fc0', '#2b84ae', '#226a98'], 0.6);
  p.fleck(['#58bcd0', '#3a9fc0', '#2b84ae'], '#d8f6f4', 70, r, [[0, 0], [1, 0], [2, 0], [3, 0], [4, 0]]);
  for (const [x, y, k] of [[172, 24, 9], [184, 27, 11], [196, 25, 9], [166, 62, 6], [176, 64, 7]] as const) p.oval(x, y, k * 1.3, k * 0.6, '#ffffff');
  p.ink('#3a5a7a', (q) => { q.poly([[176, 86], [180, 72], [187, 68], [193, 74], [198, 87]], '#a8b8bc'); q.poly([[180, 72], [187, 68], [193, 74], [186, 74]], '#7fc47a'); });
  // The chalk wall, in ledges.
  const wall: Pt[] = [[-2, -2], [166, -2], [160, 12], [151, 18], [155, 40], [148, 58], [153, 80], [145, 96], [150, 112], [140, 130], [-2, 130]];
  p.ink('#5a4238', (q) => q.poly(wall, (x, y) => {
    const s = y + Math.sin(x / 16) * 3 + Math.sin(x / 5) * 0.8; const layer = ((s % 21) + 21) % 21;
    const c = x > 147 + Math.sin(y / 6) * 3 ? '#dcb894' : '#f4dcba';
    return layer < 1.1 ? mix(c, '#7a5444', 0.55) : layer < 4 ? mix(c, '#ffffff', 0.4) : layer > 17 ? mix(c, '#a87a60', 0.35) : c;
  }));
  p.fleck(['#f4dcba', '#e4c4a0'], '#c8a07c', 130, r, [[0, 0], [1, 0], [1, 1], [2, 1]]);
  // The overhang throws a shadow; grass spills over it.
  p.glow((x, y) => (x < 156 && y > 12 && y < 25 + Math.sin(x / 9) * 2 ? 0.34 : 0), '#6a4a6a');
  p.ink('#234a2a', (q) => { q.poly([[-2, -2], [176, -2], [172, 9], [150, 14], [90, 11], [40, 15], [-2, 12]], '#62b04c'); for (let x = 0; x < 172; x += 4) q.stroke([[x, 10], [x + 1.6 * Math.sin(x), 15 + r() * 6]], 2.2, x % 8 ? '#62b04c' : '#8ed060', 0.6); });
  const nest = (x: number, y: number, k: number): void => {
    p.oval(x + 2, y + 3 * k, 14 * k, 12 * k, '#c09a80');
    p.ink('#3f2a22', (q) => { for (let j = 0; j < 6; j += 1) for (let i = -4 + (j > 2 ? j - 2 : 0); i <= 4 - (j > 2 ? j - 2 : 0); i += 1) q.ball(x + (i + (j % 2) * 0.5) * 3 * k, y + (j - 2) * 3.4 * k, 2.4 * k, 2.2 * k, '#c89a70', '#9c6f4c', '#6e4a36'); q.oval(x, y - 4 * k, 6.4 * k, 4 * k, '#2a1814'); });
  };
  nest(26, 42, 0.95); nest(30, 88, 1.05); nest(128, 106, 0.8);
  // The great nest: pellets of mud stacked in rows.
  p.oval(103, 70, 43, 36, '#c09a80');
  p.ink('#3a241e', (q) => { for (let j = 0; j < 12; j += 1) { const y = 34 + j * 5.2; const half = 40 * Math.sqrt(Math.max(0, 1 - ((y - 62) / 36) ** 2)); for (let x = 100 - half + (j % 2) * 3; x <= 100 + half; x += 6.2) q.ball(x, y, 4, 3.4, '#d8aa7c', '#ab7c56', '#7a523c'); } });
  for (let i = 0; i < 22; i += 1) { const a = r() * 6.28; const x = 100 + Math.cos(a) * 34; const y = 64 + Math.sin(a) * 28; p.stroke([[x, y], [x + 6 * (r() - 0.5), y + 5 * r()]], 0.7, '#f4d890'); }
  const rim = nook(p, ['#e8c090', '#b88860', '#7e563e'], '#1f1210', '#3a241e', 4.2);
  for (const [x, y] of [[8, 66], [58, 112], [66, 24], [10, 112]] as Pt[]) p.ink('#2a4a2a', (q) => { q.ball(x, y, 4.6, 3, '#a4d878', '#62a84c', '#3a7a40'); for (const d of [-3, 0, 3]) q.oval(x + d, y - 2.4, 1.3, 1.3, '#ff9ac4'); });
  for (const [x, y, k] of [[176, 44, 1], [164, 104, 0.8], [190, 100, 1.1], [188, 50, 0.7]] as const) p.ink('#1a2440', (q) => { q.poly([[x, y], [x - 9 * k, y - 5 * k], [x - 3 * k, y - 4 * k], [x + 2 * k, y - 1], [x + 9 * k, y - 7 * k], [x + 5 * k, y + 1], [x + 1, y + 2 * k], [x - 5 * k, y + 5 * k], [x - 2 * k, y + 1]], '#2f4a90'); q.oval(x + 1, y + 0.6, 1.8 * k, 1.1 * k, '#fff0dc'); });
  return { ground: p, rim };
}

/* 15. A city in orange clay: lamp-lit rooms, ladders and a leaf parade. */
export function ants(): World {
  const p = new Paint(); const r = rng('ants');
  p.bands(0, H, ['#e88a4c', '#dc7840', '#cc6838', '#b85832', '#a04a2e'], 2.4);
  const clay = ['#e88a4c', '#dc7840', '#cc6838', '#b85832', '#a04a2e'];
  p.fleck(clay, '#f8a868', 380, r, [[0, 0], [1, 0]]); p.fleck(clay, '#8a3c28', 280, r, [[0, 0], [1, 0]]);
  // Roads first, rooms over them.
  const roads: Pt[][] = [[[18, 26], [60, 22], [100, 20], [140, 24], [182, 24]], [[14, 64], [60, 64], [140, 64], [186, 64]], [[18, 106], [60, 110], [100, 108], [140, 110], [182, 106]], [[18, 26], [14, 64], [18, 106]], [[182, 24], [186, 64], [182, 106]], [[100, 20], [100, 108]]];
  p.ink('#4a1c1a', (q) => roads.forEach((road) => q.stroke(road, 8, '#7a3426'))); roads.forEach((road) => p.stroke(road.map(([x, y]) => [x, y + 1.4] as Pt), 4.4, '#95452e'));
  const room = (x: number, y: number, w: number, h: number): void => { p.ink('#4a1c1a', (q) => { q.oval(x, y - h * 0.2, w, h, (_, dy) => (dy < 0.1 ? '#ffcf86' : null)); q.rect(x - w, y - h * 0.2, x + w, y + h * 0.7, '#ffcf86'); q.oval(x, y - h * 0.3, w - 3, h - 3.4, (_, dy) => (dy < 0.86 ? '#ffe6a8' : null)); q.rect(x - w, y + h * 0.5, x + w, y + h * 0.7, '#c8743c'); }); };
  for (const [x, y, w, h] of [[24, 26, 18, 13], [66, 20, 13, 10], [136, 20, 13, 10], [177, 26, 18, 13], [22, 68, 16, 12], [178, 68, 16, 12], [26, 108, 20, 14], [72, 112, 15, 10], [130, 112, 15, 10], [174, 108, 20, 14]] as const) room(x, y, w, h);
  // Fungus gardens, seeds, eggs, lamps.
  const fungus = (x: number, y: number): void => p.ink('#4a1c1a', (q) => { for (const [dx, dy, k] of [[-8, 0, 4], [-2, -2, 5], [5, -1, 4.6], [10, 1, 3]] as const) q.ball(x + dx, y + dy, k, k * 0.8, '#ffffff', '#e4f0d4', '#a4c4a0'); for (const dx of [-5, 1, 7]) { q.rect(x + dx - 0.5, y - 8, x + dx + 0.6, y - 4, '#fff4e4'); q.oval(x + dx, y - 8, 2, 1.4, '#7fd0c0'); } });
  fungus(25, 114); fungus(173, 114);
  const eggs = (x: number, y: number): void => p.ink('#4a1c1a', (q) => { for (const [dx, dy] of [[-7, 0], [-2, 0], [3, 0], [8, 0], [-4, -4], [1, -4], [6, -4]]as const) q.ball(x + dx, y + dy, 2.7, 2.2, '#ffffff', '#fff0dc', '#dcb89c'); });
  eggs(22, 72); eggs(130, 115);
  const leafAt = (x: number, y: number, k = 1, a = 0): void => p.ink('#1f3a1c', (q) => { const c = Math.cos(a); const s = Math.sin(a); const pt = (u: number, v: number): Pt => [x + (u * c - v * s) * k, y + (u * s + v * c) * k]; q.poly([pt(-6, 0), pt(-2, -3.6), pt(3, -3), pt(7, 0), pt(3, 3), pt(-2, 3.6)], (_, wy) => (wy < y ? '#a4e05a' : '#62b43c')); q.stroke([pt(-5, 0), pt(6, 0)], 0.5, '#3f8a34'); });
  for (const [x, y] of [[170, 74], [178, 73], [186, 74], [174, 69], [182, 69]] as Pt[]) leafAt(x, y, 0.85, 0.2);
  for (let i = 0; i < 9; i += 1) p.ink('#4a1c1a', (q) => q.ball(16 + (i % 5) * 4.4 + (i > 4 ? 2 : 0), i > 4 ? 28.6 : 32, 2, 2, '#ffe27a', '#e0a030', '#a06a20'));
  for (const [x, y] of [[62, 24], [68, 25], [74, 24]] as Pt[]) p.ink('#4a1c1a', (q) => { q.rect(x - 2, y - 4, x + 2, y + 1, '#d86a8a'); q.rect(x - 2, y - 3, x + 2, y - 2, '#ffd0dc'); });
  p.ink('#4a1c1a', (q) => { q.ball(136, 22, 8, 3, '#d0ecff', '#8abce8', '#5a84b8'); q.oval(131, 20.4, 3, 1.8, '#ffffff'); });
  p.ink('#4a1c1a', (q) => { for (const [x, h] of [[166, 9], [171, 12], [176, 8], [181, 11], [186, 9]] as const) q.rect(x, 33 - h, x + 4, 33, ['#7fc4b0', '#f0c24a', '#e0708a'][(x + h) % 3] as string); });
  p.ink('#4a1c1a', (q) => { q.rect(64, 110, 80, 112, '#8a4a2a'); q.rect(66, 112, 68, 117, '#8a4a2a'); q.rect(76, 112, 78, 117, '#8a4a2a'); q.ball(72, 107, 3.4, 2.8, '#ffb0b0', '#e05a5a', '#a03a4a'); });
  // The queen's dome in the middle.
  for (const [k, c] of [[1.32, '#c8602f'], [1.2, '#f0a058'], [1.05, '#ffca80']] as const) p.ink('#4a1c1a', (q) => { q.oval(100, 60, 34 * k, 26 * k, c); });
  for (let i = 0; i < 20; i += 1) { const a = (i / 20) * 6.283; p.ink('#4a1c1a', (q) => q.ball(100 + Math.cos(a) * 38, 60 + Math.sin(a) * 28.6, 2.1, 1.9, '#fff4b0', '#ffd23f', '#d08a24')); }
  const rim = nook(p, ['#ffe6b0', '#f0a860', '#b86a38'], '#3a1414', '#4a1c1a', 4.4, true);
  // The parade, each ant with a sail of leaf.
  const ant = (x: number, y: number, s: number): void => { p.ink('#4a1c1a', (q) => { for (const d of [-2, 0, 2]) q.stroke([[x + d, y], [x + d * 1.6, y + 3]], 0.5, '#4a1c1a'); q.oval(x - s * 3, y, 2.2, 1.7, '#e8503a'); q.oval(x, y, 1.4, 1.2, '#e8503a'); q.oval(x + s * 2.6, y - 0.4, 1.7, 1.5, '#ff7a5a'); q.dot(x + s * 3.4, y - 0.8, '#1d1a24'); }); };
  for (const [x, y, s] of [[44, 23, 1], [92, 19, 1], [116, 20, 1], [156, 23, 1], [48, 108, -1], [98, 107, -1], [150, 108, -1], [46, 63, 1], [152, 63, -1]] as const) { ant(x, y, s); leafAt(x, y - 6, 0.7, -0.5 * s); }
  return { ground: p, rim };
}

/* 16. The cut end of a giant fallen tree, seen straight on. */
export function fallen(): World {
  const p = new Paint(); const r = rng('fallen');
  p.bands(0, 98, ['#f4fbc4', '#d4f0a0', '#a4d888', '#78bc7c', '#569c70'], 0.8);
  for (const [x, w, c] of [[12, 9, '#8cc48a'], [38, 6, '#a4d496'], [62, 7, '#9ccc90'], [144, 6, '#a4d496'], [166, 8, '#8cc48a'], [190, 10, '#7cb884']] as const) p.poly([[x - w / 2, 0], [x + w / 2, 0], [x + w * 0.8, 100], [x - w * 0.8, 100]], c);
  p.glow((x, y) => { const k = (x - y * 0.6 + 200) % 58; return k < 13 ? 0.42 * (1 - y / 120) : 0; }, '#fffbd8');
  p.poly([[0, 92], [60, 97], [140, 95], [200, 90], [200, H], [0, H]], '#6a9a40'); p.bands(110, H, ['#6a9a40', '#588638', '#477234'], 1.6);
  // The trunk runs away to the upper right.
  p.ink('#2a1a1c', (q) => { q.poly([[84, 14], [152, 4], [202, 8], [202, 74], [140, 104]], (x, y) => { const g = Math.sin((y + x * 0.12) * 0.9 + Math.sin(x / 10)); const c = y < 26 ? '#a8785a' : y > 66 ? '#5a3a34' : '#825642'; return g > 0.72 ? mix(c, '#2a1a1c', 0.4) : c; }); q.stroke([[104, 13], [140, 7], [172, 5], [202, 9]], 8, '#7cbc48'); q.stroke([[110, 10], [140, 4.6], [172, 3], [202, 7]], 3.4, '#b8e070'); });
  p.ink('#2a1a1c', (q) => { q.oval(100, 62, 51, 48, (dx, dy) => { const a = Math.atan2(dy, dx); const e = Math.hypot(dx, dy) + Math.sin(a * 13) * 0.012; return e > 0.94 ? '#5a3a34' : e > 0.89 ? '#8a5c44' : null; }); q.oval(100, 62, 45.6, 42.6, (dx, dy) => { const a = Math.atan2(dy, dx); const e = Math.hypot(dx, dy) * (1 + 0.025 * Math.sin(a * 3 + 1) + 0.012 * Math.sin(a * 9)); const ring = (e * 11) % 1; const c = dx + dy < -0.8 ? '#fbe0a8' : dx + dy > 0.8 ? '#d8a068' : '#efc88a'; return ring < 0.2 ? '#c08a54' : c; }); });
  for (const a of [0.5, 2.3, 3.9, 5.3]) p.stroke([[100 + Math.cos(a) * 26, 62 + Math.sin(a) * 23], [100 + Math.cos(a + 0.05) * 42, 62 + Math.sin(a + 0.05) * 39]], 0.5, '#9a6840', 1.6);
  const rim = nook(p, ['#ffe8b8', '#dca468', '#a06c44'], '#22120f', '#2a1a1c', 4, true);
  p.ink('#24402a', (q) => { for (let i = 0; i < 21; i += 1) { const a = Math.PI * 1.08 + (i / 20) * Math.PI * 0.78; q.ball(100 + Math.cos(a) * 49, 62 + Math.sin(a) * 46, 5.4, 4 + r() * 2, '#c4e878', '#86bc48', '#558a3c'); } });
  // Shelf mushrooms up the left bark, ferns and leaf litter below.
  for (const [x, y, k] of [[51, 74, 8], [54, 85, 7], [50, 63, 6]] as const) p.ink('#2a1a1c', (q) => { q.ball(x, y, k, 3, '#ffd09a', '#f08a4a', '#b85a3a'); q.rect(x - k + 1.6, y + 1.8, x + k - 1.6, y + 2.6, '#fff0dc'); });
  const fern = (x: number, y: number, k: number, lean: number): void => p.ink('#1a3a28', (q) => { for (let f = -2; f <= 2; f += 1) { const pts: Pt[] = []; for (let i = 0; i <= 9; i += 1) { const t = i / 9; pts.push([x + (f * 9 + lean) * t * k + f * 3 * t * t * k, y - (26 - Math.abs(f) * 5) * k * Math.sin(t * 1.9)]); } q.stroke(pts, 0.9, '#3f8a3c', 0.5); pts.forEach(([a, b], i) => { if (!i) return; const L = (10 - i) * 0.72 * k; q.stroke([[a, b], [a - L, b + L * 0.5]], 1.4, i % 2 ? '#62b44c' : '#86d05c', 0.6); q.stroke([[a, b], [a + L, b + L * 0.5]], 1.4, i % 2 ? '#4fa044' : '#74c454', 0.6); }); } });
  fern(18, 118, 1.35, -2); fern(184, 122, 1.3, 2); fern(150, 114, 0.8, 3);
  for (let i = 0; i < 26; i += 1) { const x = r() * W; const y = 113 + r() * 14; p.ink('#2a3a20', (q) => q.poly([[x - 3, y], [x, y - 1.7], [x + 3, y], [x, y + 1.7]], ['#e8a040', '#d8703c', '#f0cc58', '#a4c850'][i % 4] as string)); }
  for (const [x, y, k] of [[64, 118, 1], [73, 120, 0.7], [128, 119, 0.9]] as const) p.ink('#2a1a1c', (q) => { q.rect(x - 1.6 * k, y - 6 * k, x + 1.6 * k, y + 2, '#fff4e4'); q.ball(x, y - 7 * k, 6 * k, 4 * k, '#ff9a8a', '#e04a4a', '#a02c44'); for (const [dx, dy] of [[-3, -7], [0.6, -9], [3, -6.6]] as Pt[]) q.oval(x + dx * k, y + dy * k, 0.9 * k, 0.8 * k, '#ffffff'); });
  return { ground: p, rim };
}

/* 17. A lake at sundown, the lodge doubled in still water. */
export function lodge(): World {
  const p = new Paint(); const r = rng('lodge');
  p.bands(0, 78, ['#6a5aa8', '#9a6ab4', '#d880b0', '#f79c98', '#ffbe88', '#ffe09a'], 0.8);
  p.oval(46, 62, 14, 14, '#fff0b0'); p.oval(46, 62, 11, 11, '#fffbdc');
  for (const [x, y, w] of [[24, 22, 26], [150, 14, 32], [176, 36, 22], [92, 9, 18]] as const) { p.oval(x, y, w, 2, '#ffc4b8'); p.oval(x + 6, y + 2.6, w * 0.7, 1.5, '#e88ab0'); }
  // The far shore, and the same colors in the water.
  const shore = (x: number): number => 9 + Math.sin(x / 14) * 4 + Math.sin(x / 5) * 1.4;
  p.bands(78, H, ['#ffd49a', '#f8a894', '#d884ac', '#9c6cb0', '#6a58a0', '#4c4688'], 0.5);
  for (let x = 0; x < W; x += 0.5) { p.rect(x, 78 - shore(x), x + 0.5, 78, '#6a4a88'); p.rect(x, 78, x + 0.5, 78 + shore(x) * 0.8, '#a4689c'); }
  for (let i = 0; i < 24; i += 1) { const x = i * 9 + r() * 4; const h = 9 + r() * 12; const y = 74; p.poly([[x, y - h], [x + 3.4, y], [x - 3.4, y]], '#513a74'); p.poly([[x, 80 + h * 0.8], [x + 3, 80], [x - 3, 80]], '#8a5890'); }
  for (let y = 82; y < H; y += 2.5) p.stroke([[46 - 11 + r() * 5, y], [46 + 6 + r() * 5, y]], 0.9, '#fff0c0');
  for (let i = 0; i < 46; i += 1) { const x = r() * W; const y = 84 + r() * 42; p.stroke([[x, y], [x + 5 + r() * 12, y]], 0.5, i % 2 ? '#ffd8b8' : '#7a60a8'); }
  // Its reflection, broken by ripples, then the dome of sticks.
  for (let y = 98; y < 126; y += 0.5) { const half = 58 * Math.sqrt(Math.max(0, 1 - ((y - 98) / 28) ** 2)) + Math.sin(y * 2.1) * 2.4; p.rect(100 - half, y, 100 + half, y + 0.5, Math.sin(y * 1.7) > 0.86 ? '#a86c9c' : y < 101 ? '#33213f' : '#594070'); }
  p.ink('#24142a', (q) => q.oval(100, 98, 58, 77, (_, dy) => (dy < 0 ? '#5c3a38' : null)));
  const logs = ['#c89468', '#a87050', '#8a5844', '#dcb080', '#74483c', '#b8805c'];
  for (let i = 0; i < 230; i += 1) { const a = Math.PI + ((i * 0.618) % 1) * Math.PI; const k = 0.98 - (i / 230) * 0.6; const x = 100 + Math.cos(a) * 55 * k; const y = 97 + Math.sin(a) * 74 * k; const t = (r() - 0.5) * 1.1 + ((x - 100) / 58) * 0.95; const L = 6 + r() * 7; const c = logs[i % 6] as string; const cx = Math.cos(t) * L; const sy = Math.sin(t) * L; const low = (v: number): number => Math.min(98, v); p.ink('#24142a', (q) => { q.stroke([[x - cx, low(y - sy)], [x + cx, low(y + sy)]], 3, c); q.stroke([[x - cx, low(y - sy) - 0.8], [x + cx, low(y + sy) - 0.8]], 0.6, mix(c, '#fff0c0', 0.4)); q.oval(x + cx, low(y + sy), 1.3, 1.4, '#f4d8a4'); }); }
  p.ink('#24142a', (q) => { q.oval(100, 62, 27, 21, '#7a4c3c'); for (let i = 0; i < 16; i += 1) { const a = (i / 16) * 6.283; q.ball(100 + Math.cos(a) * 25, 62 + Math.sin(a) * 19.4, 5.2, 4.4, '#b88460', '#8a5a44', '#5c3a34'); } });
  const rim = nook(p, ['#e8bc88', '#b07c54', '#74483c'], '#1c0f1c', '#24142a', 4.2);
  p.ink('#24142a', (q) => { q.stroke([[118, 28], [122, 14], [121, 8]], 1.6, '#a87050', 1); q.ball(116, 12, 4, 2.6, '#c8e078', '#8ab04c', '#5c843c'); q.ball(126, 9, 4.4, 2.8, '#c8e078', '#8ab04c', '#5c843c'); });
  // Reeds with cattails close by, a gnawed stump, a drifting twig.
  for (const [x, h, l] of [[8, 58, 2], [14, 72, 3], [21, 50, 5], [180, 62, -3], [188, 76, -2], [195, 54, -4]] as const) p.ink('#24142a', (q) => { q.stroke([[x, H], [x + l, H - h]], 1, '#5a7a4a'); q.stroke([[x + l * 0.86, H - h * 0.84], [x + l, H - h]], 3.6, '#a05c3c'); q.stroke([[x + 2, H], [x + l * 2.4 + 2, H - h * 0.62]], 1.8, '#7a9c54', 0.5); });
  p.ink('#24142a', (q) => { q.stroke([[56, 112], [80, 115]], 2.6, '#c89468'); q.stroke([[68, 113], [73, 108]], 1.2, '#c89468'); q.ball(74, 107, 3, 1.8, '#c8e078', '#8ab04c', '#5c843c'); });
  return { ground: p, rim };
}

/* 18. Inside a glacier: arch behind arch of blue, daylight at the end. */
export function iceCave(): World {
  const p = new Paint(); const r = rng('icecave');
  const blues = ['#0f3a74', '#17508e', '#2068a8', '#3084c0', '#48a2d4', '#6cc0e4', '#98daf0', '#c8f0f8', '#f2ffff'];
  p.rect(0, 0, W, H, blues[0] as string);
  blues.forEach((c, i) => { const k = 1.36 - i * 0.142; const pts: Pt[] = []; for (let j = 0; j <= 64; j += 1) { const a = Math.PI + (j / 64) * Math.PI; const w = 1 + Math.sin(j * 0.9 + i * 2) * 0.045 + Math.sin(j * 0.37 + i) * 0.05; pts.push([100 + (i - 4) * 1.6 + Math.cos(a) * 94 * k * w, 92 + Math.sin(a) * 82 * k * w]); } if (i) p.poly([...pts, [200, H], [0, H]].slice(0, 65) as Pt[], c); if (i) p.stroke(pts, 0.7, mix(c, '#ffffff', 0.5)); });
  // Scalloped ice: long bright scoops along the walls.
  for (let i = 0; i < 80; i += 1) { const a = Math.PI + r() * Math.PI; const k = 0.62 + r() * 0.6; const x = 100 + Math.cos(a) * 94 * k; const y = 92 + Math.sin(a) * 82 * k; const c = p.at(x, y); if (c && blues.includes(c)) p.stroke([[x - 5, y + 1.6], [x, y], [x + 5, y + 1.6]], 0.6, mix(c, '#ffffff', 0.34)); }
  // A floor of ice and drifted snow.
  p.poly([[0, 94], [40, 88], [100, 90], [160, 87], [200, 95], [200, H], [0, H]], '#8cd0ec');
  p.poly([[0, 104], [60, 96], [140, 97], [200, 103], [200, H], [0, H]], '#b4e6f4');
  for (let i = 0; i < 9; i += 1) { const x = r() * W; const y = 102 + r() * 22; p.stroke([[x, y], [x + 9, y + 3], [x + 15, y + 1], [x + 24, y + 5]], 0.6, i % 2 ? '#ffffff' : '#62b4dc'); }
  // The nook: a rough block of clear ice in facets.
  p.oval(100, 105, 54, 7, '#62b0d8');
  p.ink('#123a68', (q) => {
    const c: Pt = [100, 62]; const pts: Pt[] = [[48, 104], [44, 70], [58, 38], [78, 24], [106, 18], [134, 28], [152, 52], [156, 82], [150, 104]];
    const tones = ['#5cb0dc', '#a4e0f4', '#d4f6fc', '#f4ffff', '#c4eefa', '#8cd0ee', '#5aa8d8', '#4494c8', '#4494c8'];
    pts.forEach((a, i) => q.poly([c, a, pts[(i + 1) % pts.length] as Pt], tones[i] as string));
    pts.forEach((a) => q.stroke([c, a], 0.6, '#eaffff'));
  });
  p.poly([[60, 44], [66, 36], [62, 70], [54, 80]], '#ffffff'); p.poly([[70, 33], [73, 30], [70, 48], [66, 54]], '#ffffff');
  const rim = nook(p, ['#ffffff', '#d4f4fc', '#84c4e4'], '#0c2c5c', '#123a68', 4, true);
  // Icicles across the mouth, crystals and snow heaps at the sides.
  for (let x = 4; x < W; x += 9 + r() * 6) { const h = 8 + r() * 20 * (0.4 + Math.abs(x - 100) / 100); p.ink('#123a68', (q) => q.poly([[x - 3.6, -2], [x + 3.6, -2], [x + 0.4, h]], (wx) => (wx < x - 0.6 ? '#f4ffff' : wx > x + 1.4 ? '#7cc4e8' : '#b8e8f8'))); }
  for (const [x, y, h, a] of [[20, 116, 34, -4], [30, 118, 24, 4], [10, 118, 22, -5], [178, 116, 38, 5], [168, 119, 22, -4], [190, 119, 26, 5]] as const) p.ink('#123a68', (q) => { q.poly([[x - 5, y], [x - 4 + a, y - h + 6], [x + a, y - h], [x + a, y]], '#e0faff'); q.poly([[x + a, y], [x + a, y - h], [x + 4 + a, y - h + 7], [x + 5, y]], '#70c0e8'); });
  p.ink('#3f7cae', (q) => { for (const [x, y, k] of [[6, 124, 14], [28, 126, 16], [176, 125, 16], [196, 124, 13]] as const) q.ball(x, y, k, k * 0.55, '#ffffff', '#f0faff', '#b4d8ee'); });
  for (let i = 0; i < 26; i += 1) star(p, r() * W, r() * 96, '#ffffff', i % 3 === 0);
  return { ground: p, rim };
}

/* 19. Night on black sand, white surf, a hatching egg in the moonlight. */
export function blackBeach(): World {
  const p = new Paint(); const r = rng('blackbeach');
  p.bands(0, 50, ['#2b2a66', '#4a3a86', '#8a4a94', '#d8648a', '#ff9670'], 0.6);
  for (let i = 0; i < 34; i += 1) star(p, r() * W, r() * 26, '#fff4dc', i % 5 === 0);
  p.ink('#231a3c', (q) => q.poly([[118, 51], [142, 28], [152, 21], [162, 22], [176, 36], [202, 50]], (x) => (x < 154 ? '#5c4078' : '#432e60')));
  p.stroke([[157, 21], [160, 30], [169, 38], [173, 49]], 1.8, '#ff9a3c', 1); p.stroke([[157, 21], [160, 30], [169, 38]], 0.6, '#ffe890');
  for (const [x, y, k] of [[158, 13, 6], [166, 8, 7], [177, 5, 8]] as const) p.ball(x, y, k, k * 0.7, '#ff9a94', '#a85a90', '#6a4484');
  p.bands(50, 78, ['#e07a94', '#8a5aa0', '#4a4a98', '#2f3f86'], 0.4);
  p.fleck(['#8a5aa0', '#4a4a98', '#2f3f86'], '#ffc0a8', 60, r, [[0, 0], [1, 0], [2, 0], [3, 0], [4, 0], [5, 0]]);
  // Black sand with mineral glitter, and lace where the wave stops.
  const edge = (x: number, o: number): number => 78 + o + Math.sin(x / 15 + o) * 3 + Math.sin(x / 6) * 1.1;
  for (let x = 0; x < W; x += 0.5) { p.rect(x, edge(x, 0), x + 0.5, H, '#2c2838'); p.rect(x, edge(x, -7), x + 0.5, edge(x, -3), '#7cc4d4'); p.rect(x, edge(x, -4), x + 0.5, edge(x, 2), '#f4ffff'); p.rect(x, edge(x, 2), x + 0.5, edge(x, 6), '#46465e');  }
  for (let i = 0; i < 6; i += 1) for (let x = 0; x < W; x += 0.5) if ((x * 2 + i * 37) % 60 < 38) p.dot(x, 97 + i * 5.6 + Math.sin(x / 10 + i * 2) * 1.2, '#1c1826');
  p.fleck(['#46465e'], '#d4ecf4', 260, r, [[0, 0], [1, 0], [0, 1], [1, 1]]);
  p.fleck(['#2c2838'], '#7a7490', 240, r); p.fleck(['#2c2838'], '#ffd48a', 50, r);
  // The egg, cracked open, in its scrape of sand.
  p.ink('#120e1a', (q) => { q.oval(100, 100, 58, 15, '#4a4458'); q.oval(100, 98, 52, 11, '#1c1826'); });
  p.ink('#1d1628', (q) => q.oval(100, 60, 41, 47, (dx, dy) => { const d = dx + dy; const n = Math.sin(dx * 9 + 1) * Math.sin(dy * 8 + 2); const c = d > 0.8 ? '#b49ab0' : d > 0.35 ? '#e4d0c8' : d < -0.75 ? '#ffffff' : '#fff2de'; return n > 0.78 ? mix(c, '#7cc0b0', 0.6) : c; }));
  for (const c of [[[62, 48], [70, 44], [73, 50], [80, 47]], [[118, 41], [124, 34], [122, 28], [128, 25]], [[121, 72], [128, 76], [129, 83], [136, 84]], [[78, 77], [72, 84], [75, 90]]] as Pt[][]) p.stroke(c, 1, '#4a3448', 0.6);
  // Jagged shell teeth around the opening.
  p.ink('#1d1628', (q) => { const pts: Pt[] = []; for (let i = 0; i < 26; i += 1) { const a = (i / 26) * 6.283; const k = i % 2 ? 1.36 : 1.14; pts.push([100 + Math.cos(a) * 20 * k, 62 + Math.sin(a) * 15.6 * k]); } q.poly(pts, '#fffaf0'); });
  const rim = nook(p, ['#ffffff', '#fbe8d0', '#c8a8a8'], '#241430', '#1d1628', 4, true);
  p.ink('#120e1a', (q) => { for (let x = 50; x <= 152; x += 7) q.ball(x, 105 + Math.sin(x) * 1.4, 7, 4.6, '#6a6480', '#403a50', '#241f30'); });
  for (const [x, y, k] of [[26, 112, 1], [172, 108, 1.1], [186, 119, 0.8]] as const) p.ink('#120e1a', (q) => { q.ball(x, y, 7 * k, 5.6 * k, '#ffffff', '#fff2de', '#c4a8b4'); });
  p.ink('#120e1a', (q) => { q.ball(38, 119, 5, 4, '#ffd0b8', '#f08a7a', '#a84a6a'); for (let i = -2; i <= 2; i += 1) q.stroke([[38, 122], [38 + i * 2.2, 116]], 0.4, '#a84a6a'); });
  for (let i = 0; i < 6; i += 1) { p.poly([[56 - i * 7, 110 - i * 3], [59 - i * 7, 109 - i * 3], [58 - i * 7, 112 - i * 3]], '#15111e'); p.poly([[54 - i * 7, 115 - i * 3], [57 - i * 7, 115 - i * 3], [55 - i * 7, 118 - i * 3]], '#15111e'); }
  return { ground: p, rim };
}

/* 20. Nose to nose with a spiderweb after rain. */
export function web(): World {
  const p = new Paint(); const r = rng('web');
  p.bands(0, H, ['#dcf6a8', '#b4e48c', '#86cc84', '#5cb088', '#3c8c84', '#2c6c78'], 5);
  const soft = ['#f4ffc8', '#ffe8a0', '#a8f0c0', '#ffc4d8', '#7cd4b4'];
  for (let i = 0; i < 26; i += 1) { const x = r() * W; const y = r() * H; const k = 5 + r() * 11; const c = soft[i % 5] as string; p.glow((a, b) => { const d = Math.hypot(a - x, b - y); return d < k ? (d > k - 1.2 ? 0.5 : 0.26) : 0; }, c); }
  // Two stems hold the web; blades of grass lean in.
  const spokes = 14; const at = (i: number, k: number): Pt => { const a = (i / spokes) * 6.283 + 0.1; const w = 1 + 0.12 * Math.sin(i * 2.4); return [100 + Math.cos(a) * 88 * k * w, 62 + Math.sin(a) * 66 * k * w]; };
  p.ink('#1c4a40', (q) => { q.stroke([[10, H], [16, 90], [12, 40], [22, -2]], 5, '#6ab850', 3.4); q.stroke([[188, H], [184, 80], [190, 36], [182, -2]], 5, '#6ab850', 3.4); });
  for (const [x, y, a, k] of [[14, 60, 1, 1], [16, 100, 1, 1.2], [188, 48, -1, 1.1], [185, 104, -1, 1], [18, 20, 1, 0.8]] as const) p.ink('#1c4a40', (q) => { q.poly([[x, y], [x + a * 10 * k, y - 9 * k], [x + a * 26 * k, y - 10 * k], [x + a * 14 * k, y + 1]], (_, wy) => (wy < y - 5 * k ? '#b0e86c' : '#74c454')); q.stroke([[x, y], [x + a * 22 * k, y - 8.6 * k]], 0.5, '#48963c'); });
  for (let i = 0; i < spokes; i += 1) { p.stroke([[100, 62], at(i, 1.25)], 0.9, '#2c6c70'); p.stroke([[100, 61.5], at(i, 1.25)], 0.5, '#ffffff'); }
  for (let k = 0.36; k < 1.02; k += 0.088) for (let i = 0; i < spokes; i += 1) { const a = at(i, k); const b = at(i + 1, k); const m: Pt = [100 + ((a[0] + b[0]) / 2 - 100) * 0.94, 62 + ((a[1] + b[1]) / 2 - 62) * 0.94]; p.stroke([a, m, b], 0.5, '#ffffff'); }
  const drop = (x: number, y: number, k: number): void => { p.oval(x, y, k + 0.5, k + 0.5, '#2c7084'); p.ball(x, y, k, k, '#f4ffff', '#a4e4ec', '#5cb4cc'); if (k > 1.3) { p.oval(x - k * 0.34, y - k * 0.36, k * 0.3, k * 0.3, '#ffffff'); p.oval(x + k * 0.3, y + k * 0.4, k * 0.34, k * 0.22, '#dcffd8'); } };
  for (let k = 0.45; k < 1; k += 0.088) for (let i = 0; i < spokes; i += 1) if (r() < 0.6) { const [x, y] = at(i, k); drop(x, y, 0.9 + r() * 1.9); }
  for (let i = 0; i < spokes; i += 3) { const [x, y] = at(i, 0.9); drop(x, y + 1, 4.6); }
  // The nook: a leaf curled round and stitched with silk.
  p.ink('#1c4a34', (q) => { q.poly([[58, 82], [52, 56], [66, 34], [92, 24], [122, 28], [142, 44], [148, 66], [138, 86], [116, 100], [88, 100], [68, 94]], (x, y) => { const a = Math.atan2(y - 62, x - 100); const v = Math.abs(Math.sin(a * 6)); const d = (x - 100) / 48 + (y - 62) / 38; const c = d < -0.7 ? '#d4f484' : d > 0.8 ? '#4c9c48' : '#8cd058'; return v < 0.1 ? mix(c, '#2f7a40', 0.5) : c; }); q.poly([[142, 44], [160, 26], [166, 14], [150, 22], [130, 33]], '#a8e068'); });
  p.ink('#1c4a34', (q) => q.oval(100, 62, 26, 20.6, '#c4f07c'));
  const rim = nook(p, ['#ffffff', '#eafbf0', '#a8d8cc'], '#103030', '#1c4a34', 3.8);
  for (const [x, y] of [[70, 44], [128, 41], [66, 82], [132, 84], [116, 94]] as Pt[]) drop(x, y, 2.4 + r());
  for (const y of [42, 50, 58, 66, 74]) p.stroke([[60, y], [66, y - 3]], 0.7, '#ffffff');
  return { ground: p, rim };
}

/* 21. A river under a ceiling of blue sparks. */
export function glowworm(): World {
  const p = new Paint(); const r = rng('glowworm');
  p.bands(0, 90, ['#08222e', '#0b2e3c', '#0f3c4a', '#14505c', '#1c6a72'], 3);
  p.glow((x, y) => Math.max(0, 0.75 - Math.hypot((x - 100) / 74, (y - 74) / 44) * 0.75), '#5fe0c8');
  // Rock walls close in from both sides.
  const wall = (s: 1 | -1, o: number, c: string, l: string): void => { const pts: Pt[] = [[s > 0 ? 0 : W, 0]]; for (let y = 0; y <= H; y += 6) { const w = 20 + o + Math.abs(y - 66) * 0.42 + Math.sin(y / 7 + o) * 4; pts.push([s > 0 ? w : W - w, y]); } pts.push([s > 0 ? 0 : W, H]); p.poly(pts, c); p.stroke(pts.slice(1, -1), 1, l); };
  wall(1, 14, '#0d3440', '#1f6068'); wall(-1, 14, '#0d3440', '#1f6068'); wall(1, 0, '#08222c', '#174a54'); wall(-1, 0, '#08222c', '#174a54');
  // Water, mirroring the sparks.
  p.bands(92, H, ['#2a8c8c', '#176470', '#0e4654', '#0a3240'], 0.8);
  for (let i = 0; i < 60; i += 1) { const x = r() * W; const y = 94 + r() * 33; p.stroke([[x, y], [x + 3 + r() * 9, y]], 0.5, i % 3 ? '#5fe0d0' : '#c8fff0'); }
  // Glow-worms: beaded threads of every length.
  for (let i = 0; i < 74; i += 1) { const x = (i / 74) * W + r() * 2; const h = 6 + r() * 30 * (0.45 + Math.abs(x - 100) / 110); p.stroke([[x, 0], [x, h]], 0.5, '#2c8c94'); for (let y = 3; y < h; y += 3.4) p.oval(x, y, 0.7, 0.7, '#8cf4ec'); p.oval(x, h, 1.7, 1.7, '#38c4cc'); p.oval(x, h, 0.9, 0.9, '#f0fffa'); }
  for (let i = 0; i < 130; i += 1) star(p, r() * W, r() * r() * 26, i % 3 ? '#7cf0f0' : '#e8fffa', i % 6 === 0);
  // A mossy island stone with the way in, lit from within.
  p.oval(100, 102, 62, 9, '#0c3a48');
  p.ink('#041820', (q) => q.poly([[46, 102], [48, 78], [58, 56], [66, 36], [84, 25], [106, 27], [126, 22], [140, 40], [150, 62], [154, 84], [156, 102]], (x, y) => { const n = Math.sin(x / 7 + Math.sin(y / 5) * 1.4) + Math.sin(y / 6 - x / 11); const d = (x - 100) / 54 + (y - 64) / 40; const c = d < -0.6 ? '#5a9a94' : d > 0.7 ? '#1c4850' : '#387078'; return n > 1.2 ? mix(c, '#041820', 0.3) : n < -1.3 ? mix(c, '#a4f0dc', 0.25) : c; }));
  p.ink('#0a2c24', (q) => { for (const [x, y, k] of [[53, 66, 5], [55, 58, 6], [59, 50, 7], [63, 42, 8], [69, 34, 9], [77, 28, 9], [86, 25, 9], [96, 26, 9], [106, 27, 9], [116, 25, 9], [125, 23, 9], [133, 30, 9], [139, 38, 8], [144, 47, 7], [148, 56, 6]] as const) q.ball(x, y, k, k * 0.7, '#b0f090', '#52b070', '#2a785c'); });
  p.glow((x, y) => Math.max(0, 0.6 - Math.hypot((x - 100) / 34, (y - 62) / 27) * 0.55), '#ffe08a');
  const rim = nook(p, ['#fff0b0', '#c4b070', '#5a7a68'], '#1c1c14', '#041820', 4, true);
  // Paper lanterns floating by, and pale mushrooms.
  for (const [x, y, k] of [[34, 104, 1.1], [168, 108, 1.2], [74, 119, 0.8], [134, 120, 0.7]] as const) { p.glow((a, b) => Math.max(0, 0.55 - Math.hypot(a - x, (b - y) * 1.2) / (30 * k)), '#ffb85a'); p.ink('#3a1c1c', (q) => { q.rect(x - 5 * k, y - 9 * k, x + 5 * k, y, '#ffcc68'); q.rect(x - 2 * k, y - 7 * k, x + 2 * k, y - 1, '#fffbd0'); q.rect(x - 6 * k, y, x + 6 * k, y + 2, '#c86a3c'); }); p.stroke([[x - 4, y + 4], [x + 4, y + 4]], 0.8, '#ffcc68'); }
  for (const [x, y] of [[52, 98], [59, 100], [146, 99], [152, 97]] as Pt[]) p.ink('#041820', (q) => { q.rect(x - 0.8, y - 5, x + 0.8, y, '#d8fff4'); q.ball(x, y - 6, 3.6, 2.4, '#e8d0ff', '#a88ae8', '#6a58b0'); });
  return { ground: p, rim };
}

/* 22. Dunes in long curves, and a painted jar half sunk in sand. */
export function dunes(): World {
  const p = new Paint(); const r = rng('dunes');
  p.bands(0, 62, ['#58b4d8', '#84cce0', '#b4e0dc', '#ececc8', '#ffe8b0'], 0.4);
  p.oval(160, 22, 11, 11, '#fff8d0'); p.oval(160, 22, 8.6, 8.6, '#ffffff');
  // Each dune: a lit face and a shaded face meeting on one crest.
  const dune = (pts: readonly Pt[], low: number, lit: string, dark: string, turn: number): void => { const path: Pt[] = []; for (let i = 0; i + 1 < pts.length; i += 1) { const [ax, ay] = pts[i] as Pt; const [bx, by] = pts[i + 1] as Pt; for (let j = 0; j < 12; j += 1) { const t = j / 12; const e = t * t * (3 - 2 * t); path.push([ax + (bx - ax) * t, ay + (by - ay) * e]); } } path.push(pts[pts.length - 1] as Pt); p.poly([...path, [202, low], [-2, low]], (x, y) => { const peak = pts.reduce((a, b) => (b[1] < a[1] ? b : a)); const line = peak[0] + (y - peak[1]) * turn + Math.sin((y - peak[1]) / 9) * 6; return x > line ? dark : lit; }); p.stroke(path, 0.7, mix(lit, '#ffffff', 0.55)); };
  dune([[-2, 54], [40, 38], [92, 58], [202, 52]], 92, '#ffdca0', '#e8a87c', 0.9);
  dune([[-2, 66], [70, 62], [148, 40], [202, 56]], 104, '#ffcf88', '#dc9468', 0.7);
  dune([[-2, 76], [36, 60], [110, 86], [202, 72]], 118, '#ffc478', '#cc8058', 1.3);
  dune([[-2, 96], [60, 92], [130, 96], [202, 84]], H, '#ffd08c', '#f0ae70', 2.4);
  for (let i = 0; i < 9; i += 1) for (let x = 0; x < W; x += 0.5) { const y = 99 + i * 3.4 + Math.sin(x / 13 + i * 0.9) * 2; if (Math.sin(x / 19 + i * 2) > -0.3) p.dot(x, y, '#e0985c'); }
  // The jar on its side, mouth toward us.
  p.oval(112, 101, 56, 8, '#c87c50');
  p.ink('#40201c', (q) => {
    q.poly([[100, 18], [140, 24], [164, 44], [172, 66], [162, 88], [140, 102], [100, 106]], (x, y) => { const c = y < 36 ? '#f0a070' : y > 82 ? '#944834' : '#d07048'; const b = x + Math.sin(y / 14) * 3; const zig = Math.abs(((y + 200) % 10) - 5); return (b > 143 && b < 146) || (b > 156 && b < 158) ? '#fff0cc' : b > 146 + zig && b < 150 + zig ? '#2f9c9c' : c; });
    q.oval(100, 62, 43, 44, (dx, dy) => (dx + dy < -0.7 ? '#f8b484' : dx + dy > 0.7 ? '#a85238' : '#dc7e52'));
    q.oval(100, 62, 37, 37, '#fff0cc'); q.oval(100, 62, 33, 32, '#2f9c9c'); q.oval(100, 62, 27, 23, '#ec9c68');
  });
  for (let i = 0; i < 24; i += 1) { const a = (i / 24) * 6.283; const x = 100 + Math.cos(a) * 30; const y = 62 + Math.sin(a) * 27.6; p.oval(x, y, 1.5, 1.5, i % 2 ? '#ffe27a' : '#fff0cc'); }
  for (let i = 0; i < 40; i += 1) { const a = (i / 40) * 6.283; p.oval(100 + Math.cos(a) * 35, 62 + Math.sin(a) * 34.6, 0.7, 0.7, '#c05a3c'); }
  const rim = nook(p, ['#ffd0a0', '#e08a5c', '#a05038'], '#2c1214', '#40201c', 4.2, true);
  // Sand drifted over the foot of the jar.
  p.poly([[44, 108], [66, 97], [92, 99], [120, 95], [150, 92], [176, 88], [188, 100], [170, 112], [90, 114]], (_, y) => (y < 100 ? '#ffe0a4' : '#ffd08c')); p.stroke([[60, 100], [66, 97], [92, 99], [120, 95], [150, 92], [176, 88]], 0.8, '#fff0c8');
  // A caravan on the far crest, tracks, a scarab, dry grass.
  for (const x of [14, 26, 38]) { p.stroke([[x - 2.6, 45], [x - 2.6, 40]], 0.8, '#7a4448'); p.stroke([[x + 2.6, 45], [x + 2.6, 40]], 0.8, '#7a4448'); p.oval(x, 39, 4, 1.8, '#7a4448'); p.oval(x, 37, 2, 2, '#7a4448'); p.stroke([[x + 4, 39], [x + 5.6, 35], [x + 7.4, 35]], 1, '#7a4448'); }
  p.rect(6, 45, 44, 45.5, '#ffecc4');
  for (let i = 0; i < 9; i += 1) { p.oval(12 + i * 5.4, 122 - i * 1.8 + (i % 2) * 2, 1.1, 0.8, '#c87c50'); }
  for (const [x, y] of [[20, 106], [184, 118], [60, 120]] as Pt[]) p.ink('#5a3a24', (q) => { for (let i = -3; i <= 3; i += 1) q.stroke([[x, y], [x + i * 2.6, y - 10 + Math.abs(i) * 1.6]], 1, i % 2 ? '#b0b458' : '#d8cc70', 0.5); });
  p.ink('#40201c', (q) => { q.ball(142, 119, 4, 3, '#7cf0d8', '#2f9c9c', '#1c6474'); q.stroke([[142, 116.4], [142, 121.6]], 0.5, '#1c4a5a'); });
  p.fleck(['#ffd08c'], '#fff0c8', 90, r);
  return { ground: p, rim };
}

/* 23. Lavender to the horizon and a straw skep among the rows. */
export function lavender(): World {
  const p = new Paint(); const r = rng('lavender');
  p.bands(0, 50, ['#ffd4c4', '#ffe0c8', '#fff0d0', '#fffae0'], 0.4);
  for (const [x, y, w] of [[34, 12, 24], [60, 15, 18], [160, 9, 28], [138, 13, 14]] as const) p.oval(x, y, w, 3, '#ffffff');
  p.poly([[0, 50], [0, 36], [34, 27], [70, 38], [112, 29], [156, 36], [200, 25], [200, 50]], '#c4b8e0'); p.poly([[0, 50], [0, 44], [50, 37], [100, 45], [150, 39], [200, 43], [200, 50]], '#a4bc98');
  p.ink('#6a4a5a', (q) => { q.rect(24, 36, 40, 47, '#fff0d8'); q.poly([[21, 37], [32, 29], [43, 37]], '#e0785a'); q.rect(30, 41, 34, 47, '#6a8cb8'); }); for (const x of [14, 46, 52, 172, 180]) p.ink('#2f5a4a', (q) => q.oval(x, 41, 2.4, 8, '#5a9470'));
  // Rows fan out from one point on the horizon.
  const vx = 100; const vy = 40;
  p.poly([[0, 47], [200, 47], [200, H], [0, H]], (x, y) => { const d = (y - vy) / 88; const u = (x - vx) / d; const lane = ((u / 34) % 1 + 1) % 1; if (lane > 0.74) return d < 0.3 ? '#c8a878' : '#dcb880'; const s = Math.sin(y * (3 - d * 1.6) + Math.floor(u / 34) * 2) + Math.sin(x * 1.4 + y); return lane < 0.16 ? '#c4a4f4' : lane > 0.56 ? '#5c4aa8' : s > 0.9 ? '#d8bcff' : s < -0.9 ? '#6c56b8' : '#9478dc'; });
  // Near flower heads stand up from the rows.
  const sprig = (x: number, y: number, k: number): void => p.ink('#33245c', (q) => { q.stroke([[x, y], [x + k, y - 13 * k]], 0.8, '#5a9458'); for (let i = 0; i < 6; i += 1) { const w = (2.5 - i * 0.28) * k; q.oval(x + k * (0.7 + i * 0.12), y - (10 + i * 2.4) * k, w, 1.4 * k, i % 2 ? '#d0b0ff' : '#9c7ce8'); } });
  for (let i = 0; i < 26; i += 1) { const s = i % 2 ? 1 : -1; const x = 100 + s * (50 + r() * 52); sprig(x, 92 + (i / 26) * 26, 0.8 + (i / 26) * 0.35); }
  // The skep: coiled straw, stitched, on a plank.
  p.oval(100, 105, 52, 7, '#4a3a88');
  p.ink('#4a2a1c', (q) => { q.rect(48, 100, 152, 106, '#b8805c'); q.rect(48, 100, 152, 101.6, '#e8b888'); q.rect(60, 106, 68, 113, '#94604a'); q.rect(132, 106, 140, 113, '#94604a'); });
  p.ink('#4a2a1c', (q) => { for (let j = 0; j < 13; j += 1) { const y = 96 - j * 7; const half = 47 * Math.sqrt(Math.max(0.03, 1 - ((96 - y) / 86) ** 2)); for (let x = 100 - half; x <= 100 + half; x += 0.5) for (let dy = -4; dy < 4; dy += 0.5) { const e = (x - 100) / half; if (e * e * 0.5 + (dy / 4) ** 2 > 1) continue; const c = dy < -2 ? '#fff0b0' : dy > 1.6 ? '#b87c38' : e > 0.62 ? '#d09444' : '#f0c060'; q.dot(x, y + dy, (Math.floor(x + dy * 0.6 + j * 3) % 7 + 7) % 7 === 0 ? mix(c, '#7a4a24', 0.4) : c); } } });
  const rim = nook(p, ['#fff0b0', '#e8b454', '#a87034'], '#2c161c', '#4a2a1c', 4.2);
  p.ink('#4a2a1c', (q) => { q.stroke([[78, 20], [90, 24], [110, 24], [122, 20]], 2, '#ff9ab8'); q.poly([[100, 24], [90, 17], [90, 29]], '#ff9ab8'); q.poly([[100, 24], [110, 17], [110, 29]], '#ff9ab8'); q.oval(100, 24, 2.2, 2.2, '#ffd0dc'); });
  for (const [x, y] of [[42, 60], [160, 58], [150, 26], [58, 28]] as Pt[]) p.ink('#3a2a34', (q) => { q.oval(x - 0.6, y - 2.4, 1.8, 1.6, '#e8f8ff'); q.oval(x, y, 2.6, 1.8, '#ffd23f'); q.rect(x - 0.4, y - 1.6, x + 0.5, y + 1.6, '#4a2a1c'); });
  for (const [x, y] of [[24, 76], [178, 80]] as Pt[]) p.ink('#4a3a5a', (q) => { q.oval(x - 2, y - 1, 2.6, 2.2, '#ffffff'); q.oval(x + 2, y - 1, 2.6, 2.2, '#fff0d8'); q.rect(x - 0.4, y - 2, x + 0.4, y + 2, '#4a3a5a'); });
  for (const s of [-1, 1]) for (let i = 0; i < 6; i += 1) sprig(100 + s * (40 + i * 11), 126 + (i % 2) * 2, 1.25);
  return { ground: p, rim };
}

/* 24. High in the canopy, one orchid big enough to live in. */
export function orchid(): World {
  const p = new Paint(); const r = rng('orchid');
  p.bands(0, H, ['#1f6a5c', '#185648', '#12443c', '#0e3532'], 6);
  p.glow((x, y) => Math.max(0, 0.7 - Math.hypot((x - 34) / 66, (y - 4) / 50) * 0.7), '#d8f490');
  for (let i = 0; i < 40; i += 1) { const x = r() * W; const y = r() * H; const a = r() * 6.28; const L = 12 + r() * 14; const c = Math.cos(a); const s = Math.sin(a); p.poly([[x - c * L, y - s * L], [x - s * L * 0.34, y + c * L * 0.34], [x + c * L, y + s * L], [x + s * L * 0.34, y - c * L * 0.34]], ['#1c6250', '#237458', '#174e46'][i % 3] as string); }
  // A mossy branch crosses behind, with hanging roots and ferns.
  p.ink('#0c1f1c', (q) => { q.stroke([[-4, 98], [50, 104], [120, 100], [204, 112]], 17, '#7a5a4c'); q.stroke([[-4, 94], [50, 100], [120, 96], [204, 108]], 6, '#a07c60'); });
  p.ink('#0c2a1c', (q) => { for (let i = 0; i < 25; i += 1) { const x = i * 8.4; q.ball(x, 92 + Math.sin(x / 34) * 4 + x * 0.05, 6, 3.4 + r() * 1.6, '#c4ec70', '#76b848', '#3f8040'); } });
  for (let i = 0; i < 15; i += 1) { const x = 5 + i * 13.6; p.stroke(wavy(x, 106, 118 + r() * 14, 1.4, 4, i), 1, i % 2 ? '#a8d468' : '#5c9c50', 0.5); }
  // Strap leaves fan from the base of the flower.
  for (const [a, L] of [[-0.35, 88], [0.2, 80], [Math.PI + 0.35, 88], [Math.PI - 0.2, 80]] as const) p.ink('#0c2a1c', (q) => { const c = Math.cos(a); const s = Math.sin(a); const n = 18; const up: Pt[] = []; const dn: Pt[] = []; for (let i = 0; i <= n; i += 1) { const t = i / n; const w = 8 * Math.sin(Math.PI * (0.14 + t * 0.86)); const x = 100 + c * L * t; const y = 92 + s * L * t + t * t * 16; up.push([x, y - w]); dn.unshift([x, y + w]); } q.poly([...up, ...dn], (x, y) => { const t = Math.abs(x - 100) / Math.abs(c * L); return y < 92 + s * L * t + t * t * 16 ? '#8cdc6c' : '#48a454'; }); });
  // The orchid: three narrow sepals, two broad wings, a frilled lip.
  const petal = (a: number, L: number, w: number, t: readonly [string, string, string], spots: string): void => p.ink('#4a0f44', (q) => {
    const c = Math.cos(a); const s = Math.sin(a); const at = (d: number, o: number): Pt => [100 + c * d - s * o, 62 + (s * d + c * o) * 0.92]; const up: Pt[] = []; const dn: Pt[] = [];
    for (let i = 0; i <= 20; i += 1) { const v = i / 20; const k = w * Math.sin(Math.PI * Math.min(1, 0.12 + v * 0.88)) ** 0.62; up.push(at(8 + (L - 8) * v, k)); dn.unshift(at(8 + (L - 8) * v, -k)); }
    q.poly([...up, ...dn], (x, y) => { const dx = x - 100; const dy = (y - 62) / 0.92; const d = dx * c + dy * s; const o = -dx * s + dy * c; const vein = Math.abs(Math.sin(o * 1.15 + Math.sin(d / 14))) < 0.13; const u = d / L; const base = u > 0.84 ? t[0] : u > 0.44 ? t[1] : t[2]; return vein ? mix(base, spots, 0.42) : base; });
    for (let i = 0; i < 13; i += 1) { const [x, y] = at(24 + r() * L * 0.42, (r() - 0.5) * w * 1.1); q.oval(x, y, 1 + r(), 0.8 + r() * 0.8, spots); }
  });
  const pink = ['#ffe0f4', '#ff9cd8', '#ec62b8'] as const; const pale = ['#fff4fa', '#ffd0ec', '#f79cd0'] as const;
  petal(-Math.PI / 2, 66, 14, pink, '#a4206c'); petal(Math.PI * 0.22, 72, 13, pink, '#a4206c'); petal(Math.PI * 0.78, 72, 13, pink, '#a4206c');
  petal(-0.34, 78, 28, pale, '#d03c94'); petal(Math.PI + 0.34, 78, 28, pale, '#d03c94');
  p.ink('#4a0f44', (q) => { for (let i = 0; i <= 12; i += 1) { const a = (i / 12) * Math.PI; q.ball(100 + Math.cos(a) * 27, 78 + Math.sin(a) * 24, 7, 6, '#ffb0d8', '#d83c94', '#941c70'); } q.oval(100, 80, 27, 23, '#e8509c'); for (let i = -4; i <= 4; i += 1) q.stroke([[100 + i * 3, 78], [100 + i * 5.4, 99 - Math.abs(i)]], 0.9, '#ffd84a', 0.5); });
  p.ink('#4a0f44', (q) => q.oval(100, 62, 25.6, 20, '#ffe27a'));
  const rim = nook(p, ['#fffbd0', '#ffd84a', '#e08a30'], '#3a0c34', '#4a0f44', 4, true);
  // Little orchids, water beads, and one blue butterfly.
  for (const [x, y, k] of [[16, 82, 1], [180, 92, 1.1], [30, 90, 0.75]] as const) p.ink('#3a1f4a', (q) => { for (let i = 0; i < 5; i += 1) { const a = -Math.PI / 2 + (i * 6.283) / 5; q.oval(x + Math.cos(a) * 4.4 * k, y + Math.sin(a) * 4 * k, 3 * k, 2.8 * k, i % 2 ? '#ffffff' : '#e4d0ff'); } q.oval(x, y + 0.6, 2 * k, 1.8 * k, '#ffb03c'); });
  for (const [x, y] of [[56, 38], [146, 44], [96, 12], [140, 98], [62, 100], [158, 34]] as Pt[]) { p.oval(x, y, 1.9, 2.1, '#a83c8c'); p.oval(x - 0.2, y - 0.2, 1.4, 1.6, '#f4faff'); }
  p.ink('#0c1838', (q) => { q.oval(168, 14, 6, 5, '#4a9cf0'); q.oval(179, 13, 6, 5, '#7cc4ff'); q.oval(170, 21, 4, 3.4, '#3478d0'); q.oval(177, 21, 4, 3.4, '#4a9cf0'); q.stroke([[173.6, 11], [174, 24]], 1.4, '#1c2444'); });
  return { ground: p, rim };
}
