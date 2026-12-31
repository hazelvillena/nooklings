/** Batch four: the fourth place from each of the twelve kinds of world. */
import { nook, star, type Pt, type World } from './scenes';
import { H, mix, Paint, rng, W, wavy } from './paint';

const TAU = Math.PI * 2;

/* 37. Open water at night, everything lit by jellyfish. */
export function moonJelly(): World {
  const p = new Paint(); const r = rng('moonjelly');
  p.bands(0, H, ['#2c4c9c', '#263c88', '#223074', '#1c2460', '#16194c', '#101238'], 2);
  p.glow((x, y) => Math.max(0, 0.7 - Math.hypot((x - 100) / 96, (y - 54) / 70) * 0.7), '#7c8cf0');
  for (let i = 0; i < 90; i += 1) star(p, r() * W, r() * H, i % 3 ? '#8cb4f4' : '#e4f0ff', i % 9 === 0);
  const jelly = (x: number, y: number, k: number, t: readonly [string, string, string], ink?: string): void => {
    for (let i = -4; i <= 4; i += 1) p.stroke(wavy(x + i * 3.4 * k, y, y + (30 + (i % 2 ? 9 : 0)) * k, 1.8 * k, 5 * k, i), 0.6, t[1], 0.4);
    const draw = (q: Paint): void => { for (const i of [-1.5, -0.5, 0.5, 1.5]) q.stroke(wavy(x + i * 5 * k, y - 1, y + 20 * k, 2 * k, 4 * k, i * 2), 3.4 * k, t[0], 1.2 * k); q.oval(x, y, 18 * k, 15 * k, (dx, dy) => (dy > 0.12 + Math.sin(dx * 15) * 0.07 ? null : dx + dy < -0.8 ? '#ffffff' : dy > -0.1 ? t[2] : t[1])); for (const [dx, dy] of [[-5, -6], [5, -6], [0, -9], [0, -3]] as Pt[]) q.oval(x + dx * k, y + dy * k, 2.8 * k, 1.9 * k, t[0]); };
    if (ink) p.ink(ink, draw); else draw(p);
  };
  for (const [x, y, k] of [[56, 24, 0.4], [148, 20, 0.45], [184, 66, 0.4], [10, 72, 0.4], [44, 104, 0.35], [158, 106, 0.4]] as const) jelly(x, y, k, ['#6c80d8', '#5468c4', '#4454ac']);
  jelly(24, 38, 0.95, ['#ffe0f8', '#f09cdc', '#b864c4'], '#1c1448'); jelly(178, 34, 0.8, ['#d4fff8', '#7cd8e4', '#4494c4'], '#1c1448'); jelly(180, 96, 0.55, ['#ffe0f8', '#f09cdc', '#b864c4'], '#1c1448'); jelly(18, 104, 0.5, ['#d4fff8', '#7cd8e4', '#4494c4'], '#1c1448');
  // The great bell: ribbons and threads below, four rings of light inside.
  for (let i = -8; i <= 8; i += 1) p.stroke(wavy(100 + i * 5.4, 86, 124 + (i % 3) * 5, 2.2, 6, i), 0.8, i % 2 ? '#c4b4ff' : '#8c9cf0', 0.5);
  p.ink('#1c1448', (q) => { for (const [x, o] of [[74, 0], [90, 2], [110, 4], [126, 1]] as const) { for (let y = 84; y < 121; y += 1.4) { const w = 6.4 * (1 - (y - 84) / 50); const cx = x + Math.sin(y / 6 + o) * 3.4; q.oval(cx, y, w + Math.sin(y * 1.5) * 1.1, 1.4, Math.sin(y * 1.5) > 0 ? '#ffffff' : '#e4d4ff'); } } });
  p.ink('#1c1448', (q) => q.oval(100, 80, 60, 70, (dx, dy) => { const hem = 0.13 + Math.sin(dx * 24) * 0.035; if (dy > hem) return null; const d = dx + dy; const rib = Math.abs(Math.sin(Math.atan2(dy - 0.3, dx) * 11)) < 0.16; const c = dy > hem - 0.07 ? '#fff0ff' : dy > hem - 0.12 ? '#9c7ce0' : d < -1 ? '#ffffff' : d > 0.6 ? '#8c74dc' : dy < -0.72 ? '#e4dcff' : '#bcacf8'; return rib && dy < hem - 0.14 ? mix(c, '#ffffff', 0.4) : c; }));
  for (const [x, y] of [[66, 58], [134, 58], [82, 29], [118, 29]] as Pt[]) { p.oval(x, y, 9, 6.4, '#ff9ce0'); p.oval(x, y, 6.4, 4.2, '#d4c4ff'); p.oval(x, y, 3, 1.8, '#ffe4fa'); }
  p.ink('#1c1448', (q) => q.oval(100, 62, 26, 20.6, '#f4e4ff'));
  const rim = nook(p, ['#ffffff', '#ecd8ff', '#a890e4'], '#14103c', '#1c1448', 4.2);
  for (let i = 0; i < 16; i += 1) { const x = 42 + r() * 116; const y = 6 + r() * 100; star(p, x, y, '#ffffff', true); }
  return { ground: p, rim };
}

/* 38. Inside the weather, above a town putting its shutters up. */
export function storm(): World {
  const p = new Paint(); const r = rng('storm');
  p.bands(0, 112, ['#24283c', '#30384e', '#404c64', '#54647c', '#6c8090', '#8c9c9c'], 1.6);
  const puff = (list: readonly (readonly [number, number, number])[], lit: string, base: string, shade: string, edge?: string): void => { const draw = (q: Paint): void => { for (const [x, y, k] of list) q.oval(x, y, k, k * 0.84, shade); for (const [x, y, k] of list) q.oval(x - k * 0.06, y - k * 0.12, k * 0.92, k * 0.74, base); for (const [x, y, k] of list) q.oval(x - k * 0.2, y - k * 0.32, k * 0.56, k * 0.36, lit); }; if (edge) p.ink(edge, draw); else draw(p); };
  puff([[0, 8, 22], [28, 2, 20], [54, 6, 18], [150, 4, 20], [178, 8, 22], [204, 4, 22], [100, 0, 24]], '#5c6880', '#48546c', '#343c54');
  // Lightning in the distance and close by.
  const bolt = (pts: Pt[], w: number): void => { p.ink('#fff0a0', (q) => q.stroke(pts, w, '#fffce4', w * 0.4)); };
  p.glow((x, y) => Math.max(0, 0.5 - Math.hypot(x - 172, y - 66) / 60), '#c4d4ff'); p.glow((x, y) => Math.max(0, 0.4 - Math.hypot(x - 26, y - 60) / 60), '#c4d4ff');
  bolt([[178, 20], [170, 42], [178, 46], [166, 72], [172, 75], [164, 104]], 2.6); bolt([[170, 60], [180, 72], [178, 84]], 1.4); bolt([[24, 18], [32, 38], [24, 43], [30, 66], [25, 69], [30, 92]], 1.8);
  // Rooftops, weather side up.
  for (let i = 0; i < 17; i += 1) { const x = i * 12.6 - 4; const h = 9 + r() * 12; const y = 118 - h; p.ink('#141828', (q) => { q.rect(x, y, x + 12, H, i % 3 ? '#34405c' : '#3c4868'); q.poly([[x - 2, y], [x + 6, y - 7 - r() * 4], [x + 14, y]], i % 2 ? '#5c4464' : '#4c5478'); }); if (i % 4 !== 1) { p.rect(x + 3, y + 3, x + 5.5, y + 6, '#ffd46c'); p.rect(x + 7, y + 3, x + 9.5, y + 6, i % 3 ? '#ffd46c' : '#28304c'); } }
  p.ink('#141828', (q) => { q.rect(146, 88, 154, H, '#4c5478'); q.poly([[143, 89], [150, 74], [157, 89]], '#5c4464'); q.oval(150, 95, 2.6, 2.6, '#ffe8a4'); });
  // Rain, slanted.
  for (let i = 0; i < 170; i += 1) { const x = r() * 220; const y = 70 + r() * 58; p.stroke([[x, y], [x - 2.4, y + 7]], 0.5, i % 3 ? '#9cb4d0' : '#d4e8f8'); }
  // The nook: the thundercloud's own warm middle.
  const big: [number, number, number][] = [[46, 72, 17], [154, 72, 17], [60, 54, 19], [140, 52, 20], [78, 36, 20], [104, 30, 22], [126, 36, 18], [66, 84, 15], [134, 84, 15], [86, 88, 15], [114, 88, 15], [70, 68, 16], [130, 68, 16], [100, 62, 34]];
  puff(big, '#a4b0cc', '#74809c', '#4c5674', '#1c2034');
  p.glow((x, y) => Math.max(0, 0.75 - Math.hypot((x - 100) / 42, (y - 62) / 34) * 0.7), '#ffe48c');
  const rim = nook(p, ['#d4dcf0', '#94a0bc', '#5c6684'], '#14162c', '#1c2034', 5);
  for (const [x, y, s] of [[62, 92, 1], [138, 90, -1], [88, 98, 1]] as const) p.ink('#7c4c14', (q) => q.poly([[x, y], [x + 7 * s, y], [x + 3 * s, y + 9], [x + 8 * s, y + 9], [x - 3 * s, y + 24], [x, y + 13], [x - 4 * s, y + 13]], '#ffd834'));
  for (const [x, y] of [[74, 106], [112, 108], [124, 102]] as Pt[]) p.ink('#1c2c54', (q) => { q.poly([[x, y - 6], [x + 3, y], [x - 3, y]], '#7cc4f4'); q.oval(x, y + 0.6, 3, 2.8, '#7cc4f4'); q.oval(x - 1, y + 0.4, 1, 1, '#ffffff'); });
  return { ground: p, rim };
}

/* 39. Bedtime underground: bunks cut into the earth, quilts, one good lamp. */
export function sett(): World {
  const p = new Paint(); const r = rng('sett');
  p.bands(0, 106, ['#3c3450', '#483c58', '#54445c', '#5c4a5c'], 2);
  const wall = ['#3c3450', '#483c58', '#54445c', '#5c4a5c'];
  p.fleck(wall, '#6c5868', 240, r, [[0, 0], [1, 0]]); p.fleck(wall, '#302a44', 220, r, [[0, 0], [1, 0], [0, 1]]);
  for (let i = 0; i < 12; i += 1) { const x = r() * W; const y = r() * 100; p.ink('#241c34', (q) => q.ball(x, y, 3 + r() * 2, 2 + r() * 1.4, '#a49cac', '#7c7488', '#544c64')); }
  p.poly([[0, 104], [200, 104], [200, H], [0, H]], (_, y) => (Math.floor((y - 104) / 6) % 2 ? '#8c5c4c' : '#7c5044')); for (let y = 104; y < H; y += 6) p.rect(0, y, W, y + 0.5, '#4c2c34');
  for (const [x, l, o] of [[12, 20, 0], [48, 12, 2], [154, 14, 1], [190, 22, 3]] as const) p.stroke(wavy(x, 0, l, 2, 5, o), 2.4, '#a47c64', 0.7);
  const patch = ['#e87c7c', '#f4c464', '#7cc4b4', '#8c94dc', '#f4ecd4', '#c484c4'];
  const quilt = (q: Paint, x0: number, y0: number, x1: number, y1: number, s: number): void => { for (let y = y0; y < y1; y += 0.5) for (let x = x0; x < x1; x += 0.5) { const u = Math.floor((x - x0) / s); const v = Math.floor((y - y0) / s); const e = (x - x0) % s < 0.5 || (y - y0) % s < 0.5; const mid = Math.abs(((x - x0) % s) - s / 2) + Math.abs(((y - y0) % s) - s / 2) < s * 0.28; q.dot(x, y, e ? '#fff4e4' : mid && (u + v) % 2 ? '#fff4e4' : (patch[(u * 2 + v * 3) % 6] as string)); } };
  // Side bunks: an arch, a pillow, a sleeper's back going up and down.
  const bunk = (x: number, y: number, s: 1 | -1, fur: string | null): void => { p.ink('#1c142c', (q) => { q.oval(x, y - 5, 23, 14, (_, dy) => (dy < 0.4 ? '#8c6454' : null)); q.rect(x - 23, y - 5, x + 23, y + 9, '#8c6454'); q.oval(x, y - 4, 19, 10.6, (_, dy) => (dy < 0.4 ? '#241c38' : null)); q.rect(x - 19, y - 4, x + 19, y + 4, '#241c38'); q.ball(x - s * 13, y + 0.4, 6, 3, '#ffffff', '#f4ecf4', '#b4a4c4'); if (fur) { q.oval(x - s * 9, y - 1.4, 5, 4, fur); q.stroke([[x - s * 13, y - 1.6], [x - s * 7, y - 4.6]], 1.4, '#ffffff'); } }); p.ink('#1c142c', (q) => { quilt(q, x - 8 - (s > 0 ? 0 : 11), y - 1, x + 8 + (s > 0 ? 11 : 0), y + 5, 5); q.rect(x - 23, y + 4, x + 23, y + 9, '#b88060'); q.rect(x - 23, y + 4, x + 23, y + 5.2, '#e0ac84'); }); };
  bunk(28, 36, 1, '#5c5870'); bunk(28, 74, 1, '#7c5c4c'); bunk(172, 36, -1, null); bunk(172, 74, -1, '#5c5870');
  for (const x of [49, 151]) p.ink('#1c142c', (q) => { q.rect(x - 1.4, 26, x + 0.2, 105, '#b88060'); q.rect(x + 4, 26, x + 5.6, 105, '#b88060'); for (let y = 32; y < 104; y += 9) q.rect(x - 1.4, y, x + 5.6, y + 1.6, '#e0ac84'); });
  // The big bed in its alcove, curtains tied back.
  p.ink('#1c142c', (q) => { q.oval(100, 60, 46, 52, (_, dy) => (dy < 0 ? '#a47458' : null)); q.rect(54, 60, 146, 108, '#a47458'); q.oval(100, 60, 40, 45, (_, dy) => (dy < 0 ? '#342c54' : null)); q.rect(60, 60, 140, 104, '#342c54'); });
  for (let i = 0; i < 16; i += 1) { const x = 66 + r() * 68; const y = 20 + r() * 40; star(p, x, y, '#ffe89c', i % 2 === 0); }
  p.ink('#1c142c', (q) => { q.ball(100, 25, 6, 6, '#fff8c4', '#ffe07c', '#e4b04c'); q.oval(103, 23.6, 4.8, 4.8, '#342c54'); });
  p.ink('#1c142c', (q) => q.oval(100, 66, 34, 28, '#f4ecf4')); p.ink('#1c142c', (q) => { q.ball(76, 73, 13, 10, '#ffffff', '#ece0f0', '#b4a4c4'); q.ball(124, 73, 13, 10, '#ffffff', '#ece0f0', '#b4a4c4'); });
  p.ink('#1c142c', (q) => quilt(q, 58, 80, 142, 110, 9.4)); p.ink('#1c142c', (q) => { q.rect(56, 107, 144, 112, '#b88060'); q.rect(56, 107, 144, 108.4, '#e0ac84'); });
  for (const s of [-1, 1]) p.ink('#1c142c', (q) => { q.poly([[100 + s * 6, 13], [100 + s * 40, 30], [100 + s * 46, 74], [100 + s * 41, 76], [100 + s * 44, 104], [100 + s * 30, 104], [100 + s * 37, 75], [100 + s * 33, 40]], (x, y) => (Math.sin(x * 1.1 + y * 0.12) > 0.3 ? '#dc6c74' : '#b44c60')); q.stroke([[100 + s * 34, 73], [100 + s * 46, 76]], 2.4, '#ffe07c'); });
  p.ink('#1c142c', (q) => q.oval(100, 62, 25.4, 20, '#f4c464'));
  const rim = nook(p, ['#fff4c4', '#f0b45c', '#a8704c'], '#1c1430', '#1c142c', 4.4);
  p.ink('#1c142c', (q) => { q.oval(100, 120, 34, 5, '#5c74b4'); q.oval(100, 120, 26, 3.4, '#a4c4ec'); q.oval(40, 114, 5, 2.6, '#e87c7c'); q.oval(48, 116, 5, 2.6, '#e87c7c'); q.oval(37.6, 113, 1.6, 1.4, '#ffffff'); q.oval(45.6, 115, 1.6, 1.4, '#ffffff'); });
  p.ink('#1c142c', (q) => { q.rect(154, 108, 170, 122, '#b88060'); q.oval(162, 108, 9, 2, '#e0ac84'); q.rect(160.6, 100, 163.4, 107, '#fff4e4'); q.oval(162, 98, 1.6, 2.6, '#ffc044'); }); p.glow((x, y) => Math.max(0, 0.62 - Math.hypot(x - 162, y - 98) / 46), '#ffb45c');
  return { ground: p, rim };
}

/* 40. Dusk in a clearing, the toadstools holding hands. */
export function fairyRing(): World {
  const p = new Paint(); const r = rng('fairyring');
  p.bands(0, 74, ['#3c2c70', '#5c3c8c', '#8450a0', '#b468ac', '#e08cb0'], 0.8);
  for (let i = 0; i < 40; i += 1) star(p, r() * W, r() * 44, '#fff0dc', i % 5 === 0);
  for (const [n, c, h, y] of [[15, '#6c4c94', 34, 70], [12, '#4c3878', 46, 74]] as const) for (let i = 0; i < n; i += 1) { const x = (i + r() * 0.7) * (W / n); p.rect(x - 1.4, y - h, x + 1.4, y + 3, c); for (let k = 0; k < 4; k += 1) p.oval(x + (r() - 0.5) * 12, y - h + (r() - 0.6) * 15, 9, 7.4, c); }
  p.bands(70, H, ['#5c8c80', '#4c8078', '#3c7070', '#2c5c64', '#204c58'], 1.4);
  for (let i = 0; i < 200; i += 1) { const x = r() * W; const y = 74 + r() * 54; p.stroke([[x, y], [x + (r() - 0.5) * 2, y - 2 - (y - 70) / 22]], 0.6, i % 2 ? '#7cb498' : '#2c5c64'); }
  // The ring is trodden smooth and glows a little.
  p.oval(100, 104, 82, 20, '#6ca48c'); p.oval(100, 104, 74, 16, '#8cc49c'); p.oval(100, 104, 56, 11, '#acdca8');
  const cap = (x: number, y: number, k: number, t: readonly [string, string, string]): void => { p.oval(x, y + 0.5, 6 * k, 1.6 * k, '#2c5c64'); p.ink('#24143c', (q) => { q.poly([[x - 2 * k, y], [x - 1.5 * k, y - 8 * k], [x + 1.5 * k, y - 8 * k], [x + 2.4 * k, y]], (wx) => (wx > x + 0.6 * k ? '#d8c0d4' : '#fff4ec')); q.oval(x, y - 7.6 * k, 7.4 * k, 6.6 * k, (dx, dy) => (dy > 0.14 ? null : dx + dy < -0.8 ? t[0] : dx > 0.4 ? t[2] : t[1])); q.oval(x, y - 6.8 * k, 7 * k, 1.1 * k, '#ffe4dc'); for (const [dx, dy, w] of [[-3.4, -9.6, 1.2], [0.6, -11.8, 1.4], [4, -9, 1]] as const) q.oval(x + dx * k, y + dy * k, w * k, w * 0.8 * k, '#ffffff'); }); };
  const red = ['#ff9c90', '#ec4c5c', '#a82c54'] as const; const gold = ['#fff0a8', '#f4bc4c', '#b87c3c'] as const; const blue = ['#c4ecff', '#6cb0ec', '#4470b4'] as const;
  for (let i = 0; i < 9; i += 1) { const a = Math.PI + (i / 8) * Math.PI; if (Math.abs(Math.cos(a)) < 0.6) continue; cap(100 + Math.cos(a) * 80, 104 + Math.sin(a) * 19, 0.9, [red, gold, blue][i % 3] as typeof red); }
  // The nook: the eldest toadstool, cap wide as a roof.
  p.oval(100, 106, 40, 6, '#4c8078');
  p.ink('#24143c', (q) => { q.poly([[70, 108], [74, 92], [72, 60], [128, 60], [126, 92], [131, 108]], (x) => (x > 118 ? '#c8a8c0' : x < 84 ? '#ffffff' : '#fcecdc')); q.stroke([[68, 86], [84, 91], [100, 92], [116, 91], [132, 86]], 4.6, '#fff4ec'); });
  p.ink('#24143c', (q) => { q.oval(100, 56, 64, 52, (dx, dy) => { const hem = -0.02 + dx * dx * 0.24; if (dy > hem) return null; const d = dx + dy; return d < -0.98 ? '#ffa498' : d > 0.42 ? '#b42c58' : '#ec4c5c'; }); });
  for (const [x, y, k] of [[58, 40, 6], [76, 20, 6.4], [103, 12, 6], [130, 22, 7], [146, 42, 5.4], [44, 56, 3.6], [90, 30, 3.4], [117, 33, 3.6], [157, 57, 3.4]] as const) p.ink('#a82c54', (q) => q.ball(x, y, k, k * 0.78, '#ffffff', '#fff4ec', '#e4c0cc'));
  p.ink('#24143c', (q) => q.oval(100, 62, 27.6, 22, '#ffe4a4'));
  const rim = nook(p, ['#fff8dc', '#f4c884', '#b4785c'], '#1c1030', '#24143c', 4, true);
  p.glow((x, y) => Math.max(0, 0.36 - Math.hypot((x - 100) / 70, (y - 74) / 44) * 0.4), '#ffe49c');
  for (const [x, y, k, t] of [[18, 116, 1.2, gold], [46, 124, 1.3, red], [80, 127, 1, blue], [122, 127, 1.1, red], [154, 124, 1.3, blue], [184, 115, 1.2, red]] as const) cap(x, y, k, t);
  for (let i = 0; i < 22; i += 1) { const x = r() * W; const y = 40 + r() * 76; if (Math.abs(x - 100) < 30 && y < 84) continue; p.oval(x, y, 1.7, 1.7, '#c4a85c'); p.oval(x, y, 0.8, 0.8, '#fffbc4'); }
  return { ground: p, rim };
}

/* 41. Half above the water and half below it, green on top. */
export function duckweed(): World {
  const p = new Paint(); const r = rng('duckweed');
  p.bands(0, 80, ['#8cd4ec', '#a8e0ec', '#c8ecdc', '#ecf4c4'], 0.4);
  for (const [x, y, k, c] of [[14, 62, 22, '#7cbc78'], [40, 68, 16, '#94cc84'], [160, 66, 18, '#94cc84'], [188, 60, 24, '#7cbc78'], [100, 72, 20, '#a8d890']] as const) p.oval(x, y, k, k * 0.9, c);
  p.bands(80, H, ['#7ccca0', '#50b09c', '#349494', '#247c88', '#1c6478'], 0.6);
  p.glow((x, y) => { const k = (x - y * 0.5 + 200) % 46; return y > 82 && k < 9 ? 0.26 * (1 - (y - 80) / 60) : 0; }, '#f4ffc4');
  // Under water: roots, stems, a few fish and a tadpole school.
  p.poly([[0, 124], [50, 120], [120, 124], [200, 119], [200, H], [0, H]], '#6c7c4c');
  for (let i = 0; i < 40; i += 1) { const x = r() * W; const l = 4 + r() * 9; p.stroke(wavy(x, 81, 81 + l, 0.7, 3, i), 0.5, '#d4f0a4'); }
  for (const [x, o] of [[16, 0], [28, 2], [176, 1], [188, 3]] as const) p.ink('#14484c', (q) => { q.stroke(wavy(x, 84, 126, 2, 7, o), 1.4, '#5ca44c'); for (let y = 88; y < 124; y += 5) q.poly([[x, y], [x - 7, y - 3], [x, y - 1.6], [x + 7, y - 3]], '#8ccc5c'); });
  const fish = (x: number, y: number, s: number, c: string, k = 1): void => p.ink('#143c4c', (q) => { q.oval(x, y, 6 * k, 3 * k, c); q.poly([[x - s * 5 * k, y], [x - s * 10 * k, y - 3 * k], [x - s * 10 * k, y + 3 * k]], c); q.oval(x + s * 1 * k, y + 1 * k, 3 * k, 1.3 * k, '#fff4d4'); q.dot(x + s * 3.6 * k, y - 0.8 * k, '#1d1a24'); });
  fish(52, 112, 1, '#f49c4c'); fish(146, 116, -1, '#f4cc5c'); fish(160, 104, -1, '#f49c4c', 0.7);
  for (const [x, y] of [[88, 116], [96, 119], [104, 115], [112, 118]] as Pt[]) { p.oval(x, y, 1.8, 1.5, '#1c3c48'); p.stroke([[x + 1.4, y], [x + 5, y + 0.8]], 0.6, '#1c3c48'); }
  // Bulrushes at the edges, then a raft and its little house.
  for (const [x, h, l] of [[6, 58, 1], [16, 72, 3], [184, 70, -2], [195, 54, -3]] as const) p.ink('#1c4030', (q) => { q.stroke([[x, 90], [x + l, 86 - h]], 1.2, '#5ca44c'); q.stroke([[x + l, 86 - h], [x + l * 0.8, 100 - h]], 4, '#9c5c3c'); q.stroke([[x + 3, 90], [x + l * 3 + 4, 84 - h * 0.6]], 2, '#8ccc5c', 0.5); });
  p.ink('#3c2430', (q) => { for (let i = 0; i < 9; i += 1) q.ball(56 + i * 11, 88, 6, 4.4, '#e4b47c', '#b47c50', '#74483c'); q.rect(48, 80, 152, 85, '#dca468'); q.rect(48, 80, 152, 81.6, '#fcd49c'); });
  p.ink('#3c2430', (q) => { q.poly([[60, 81], [60, 40], [140, 40], [140, 81]], (x, y) => { const b = ((y % 7) + 7) % 7; return b < 0.6 ? '#3c7ca4' : x > 126 ? '#4c94bc' : b < 1.6 ? '#b4e4f4' : '#74bcdc'; }); q.rect(60, 40, 63, 81, '#fff8e8'); q.rect(137, 40, 140, 81, '#fff8e8'); });
  p.ink('#3c2430', (q) => q.poly([[50, 44], [70, 12], [130, 12], [150, 44]], (x, y) => { const row = Math.floor(y / 6.4); const u = ((x + (row % 2) * 5) % 10 + 10) % 10; const v = y - row * 6.4; return u < 0.6 || v > 5.4 ? '#a83c4c' : x + y > 160 ? '#d4545c' : '#f47c6c'; }));
  p.ink('#3c2430', (q) => { q.rect(66, 9, 134, 13, '#fff8e8'); q.rect(99, -2, 101, 10, '#8c6450'); q.poly([[101, -1], [113, 2], [101, 6]], '#ffd84c'); });
  p.ink('#3c2430', (q) => q.oval(100, 62, 27, 21, '#fff8e8'));
  const rim = nook(p, ['#ffffff', '#fce4bc', '#c49470'], '#1c1424', '#3c2430', 4, true);
  // Duckweed: a skin of tiny leaves exactly at the waterline.
  for (let i = 0; i < 420; i += 1) { const x = r() * W; const y = 80.6 + r() * 3 + (Math.abs(x - 100) < 52 ? 8.6 : 0); if (Math.abs(x - 100) < 54 && Math.abs(x - 100) > 48) continue; p.oval(x, y, 1.7, 0.9, ['#a4dc54', '#c4f074', '#74bc44'][i % 3] as string); }
  const duck = (x: number, y: number, s: number): void => p.ink('#5c3c1c', (q) => { q.oval(x, y - 3, 6, 3.6, '#ffe06c'); q.oval(x + s * 4, y - 8, 3.4, 3.2, '#ffec94'); q.poly([[x + s * 7, y - 8.6], [x + s * 10, y - 7.4], [x + s * 7, y - 6.6]], '#ff9c3c'); q.oval(x - s * 1.4, y - 3.4, 2.8, 1.8, '#f0b840'); q.dot(x + s * 5, y - 8.8, '#1d1a24'); });
  duck(32, 82, 1); duck(168, 82, -1);
  return { ground: p, rim };
}

/* 42. Looking straight down at river ice, with the bank on either side. */
export function frozenRiver(): World {
  const p = new Paint(); const r = rng('frozenriver');
  const left = (y: number): number => 26 + Math.sin(y / 19) * 8 + Math.sin(y / 7) * 1.6; const right = (y: number): number => 176 + Math.sin(y / 21 + 1.4) * 8 + Math.sin(y / 6) * 1.4;
  for (let y = 0; y < H; y += 0.5) for (let x = 0; x < W; x += 0.5) { const l = left(y); const e = right(y); const n = Math.sin(x / 13 + Math.sin(y / 9) * 1.8) + Math.sin(y / 11 - x / 23); const c = x < l || x > e ? (n > 1.1 ? '#ffffff' : n < -1 ? '#d8e8f8' : '#f0f8ff') : x < l + 2.4 || x > e - 2.4 ? '#7cb0d4' : x < l + 4 ? '#eafcff' : n > 1 ? '#b4e8f4' : n < -1.1 ? '#5cacd4' : '#84cce8'; p.dot(x, y, c); }
  // Fish moving under the ice, seen soft.
  for (const [x, y, a, k] of [[56, 30, 0.6, 1], [150, 92, 3.8, 1.1], [140, 18, 2.4, 0.8], [52, 104, -0.5, 0.9]] as const) { const c = Math.cos(a); const s = Math.sin(a); p.stroke([[x, y], [x - c * 8 * k, y - s * 8 * k], [x - c * 16 * k, y - s * 16 * k]], 6 * k, '#5494bc', 1); p.poly([[x - c * 14 * k, y - s * 14 * k], [x - c * 21 * k - s * 4, y - s * 21 * k + c * 4], [x - c * 21 * k + s * 4, y - s * 21 * k - c * 4]], '#5494bc'); }
  // Cracks run out from the opening; skaters have been here too.
  for (let i = 0; i < 11; i += 1) { const a = (i / 11) * TAU + 0.2; const pts: Pt[] = []; let b = a; let x = 100 + Math.cos(a) * 34; let y = 62 + Math.sin(a) * 28; for (let k = 0; k < 7; k += 1) { pts.push([x, y]); b = a + (r() - 0.5) * 1.1; x += Math.cos(b) * 7; y += Math.sin(b) * 6; if (x < left(y) + 5 || x > right(y) - 5) break; } p.stroke(pts, 1.1, '#f4ffff', 0.5); if (pts.length > 3) { const [u, v] = pts[2] as Pt; p.stroke([[u, v], [u + Math.cos(a + 0.9) * 8, v + Math.sin(a + 0.9) * 7]], 0.6, '#f4ffff'); } }
  for (const [cx, cy, k] of [[60, 72, 13], [142, 50, 12]] as const) for (let i = 0; i < 200; i += 1) { const a = i / 32; p.dot(cx + Math.sin(a) * k, cy + Math.sin(a * 2) * k * 0.5, '#e4fcff'); p.dot(cx + Math.sin(a) * k + 1, cy + Math.sin(a * 2) * k * 0.5 + 0.5, '#5cacd4'); }
  // Firs from above, a log, and paw prints on the snow.
  const fir = (x: number, y: number, k: number): void => { p.oval(x + 3 * k, y + 4 * k, 12 * k, 10 * k, '#b4cce4'); p.ink('#143444', (q) => { for (const [s, c, d] of [[12, '#2c6c64', '#3c8474'], [8.6, '#3c8474', '#549c84'], [5.2, '#549c84', '#ffffff'], [2.2, '#ffffff', '#ffffff']] as const) { const pts: Pt[] = []; for (let i = 0; i < 18; i += 1) { const a = (i / 18) * TAU; const w = i % 2 ? 0.72 : 1; pts.push([x + Math.cos(a) * s * k * w, y + Math.sin(a) * s * 0.92 * k * w]); } q.poly(pts, (wx, wy) => (wx + wy < x + y ? d : c)); } }); };
  for (const [x, y, k] of [[8, 18, 1], [14, 54, 0.8], [4, 84, 1.1], [18, 116, 0.85], [192, 12, 1.1], [196, 46, 0.9], [190, 112, 1.1]] as const) fir(x, y, k);
  for (let i = 0; i < 9; i += 1) { const x = 190 - i * 1.4 + (i % 2) * 4; const y = 66 + i * 4.4; p.oval(x, y, 1.3, 1, '#a8c0dc'); p.dot(x - 1.2, y - 1.6, '#a8c0dc'); p.dot(x + 1, y - 1.8, '#a8c0dc'); }
  p.ink('#3c2c34', (q) => { q.stroke([[18, 92], [48, 82]], 7, '#94705c'); q.stroke([[18, 90], [48, 80]], 2.6, '#ffffff'); q.oval(48, 82, 3, 3.6, '#e4c094'); q.oval(48, 82, 1.4, 1.8, '#a8785c'); });
  // The nook: blocks of cut ice stacked round the hole.
  p.oval(102, 68, 45, 37, '#5c9cc4');
  for (let ring = 0; ring < 2; ring += 1) for (let i = 0; i < 13 - ring * 2; i += 1) { const n = 13 - ring * 2; const a0 = (i / n) * TAU + ring * 0.2; const a1 = ((i + 0.93) / n) * TAU + ring * 0.2; const o = ring ? 33 : 43; const n0 = ring ? 23 : 32; const at = (a: number, d: number): Pt => [100 + Math.cos(a) * d, 62 + Math.sin(a) * d * 0.82]; const m = (a0 + a1) / 2; const lit = Math.cos(m + 2.3); const c = lit > 0.4 ? '#ffffff' : lit < -0.4 ? '#94cce8' : '#d0f0fa'; p.ink('#24547c', (q) => { q.poly([at(a0, n0), at(a0, o), at(m, o + 0.6), at(a1, o), at(a1, n0), at(m, n0)], c); q.poly([at(a0, n0 + 1), at(a0, o - 2), at(m, o - 1.6), at(m, n0 + 1)], mix(c, '#ffffff', 0.5)); }); }
  const rim = nook(p, ['#ffffff', '#c8ecf8', '#74b4d8'], '#0c2c54', '#24547c', 4.2, true);
  p.ink('#4c2434', (q) => { q.stroke([[142, 92], [160, 74]], 1.6, '#b87c54'); q.oval(140, 95, 4.4, 3, '#ec5c5c'); }); p.stroke([[160, 74], [152, 70], [140, 72]], 0.5, '#4c2434');
  for (let i = 0; i < 24; i += 1) star(p, 36 + r() * 130, r() * H, '#ffffff', i % 2 === 0);
  return { ground: p, rim };
}

/* 43. Six-sided columns like a pipe organ, the sea keeping time. */
export function basalt(): World {
  const p = new Paint(); const r = rng('basalt');
  p.bands(0, 70, ['#5c7c94', '#7c9ca8', '#a4bcb8', '#d0d8c0', '#f4ecc4'], 0.8);
  for (const [x, y, w] of [[30, 14, 34], [120, 9, 44], [176, 22, 30], [70, 26, 26]] as const) { p.oval(x, y, w, 3.4, '#c8d4d0'); p.oval(x + 8, y + 3, w * 0.7, 2, '#8ca8b0'); }
  p.bands(66, H, ['#7cb4ac', '#4c9498', '#347c88', '#246474', '#1c4c60'], 1);
  for (let i = 0; i < 50; i += 1) { const x = r() * W; const y = 70 + r() * 54; p.stroke([[x, y], [x + 4, y - 1], [x + 9, y]], 0.6, i % 2 ? '#d4f4e4' : '#1c4c60'); }
  p.ink('#2c3c44', (q) => { q.poly([[160, 68], [164, 50], [172, 44], [182, 48], [188, 60], [198, 68]], '#6c8884'); q.rect(173, 32, 178, 45, '#fff4e4'); q.rect(173, 36, 178, 39, '#dc5454'); q.rect(173.6, 28, 177.4, 32, '#ffe47c'); q.poly([[172, 29], [175.5, 24], [179, 29]], '#dc5454'); });
  // Columns, back rows first. Tops tilt toward us as hexagons.
  const col = (x: number, top: number, foot: number, k: number, wet = 0): void => p.ink('#141c28', (q) => { const w = k; q.poly([[x - w, top], [x - w * 0.5, top + k * 0.42], [x - w * 0.5, foot], [x - w, foot - 1]], '#7c8494'); q.poly([[x - w * 0.5, top + k * 0.42], [x + w * 0.5, top + k * 0.42], [x + w * 0.5, foot], [x - w * 0.5, foot]], '#545c70'); q.poly([[x + w * 0.5, top + k * 0.42], [x + w, top], [x + w, foot - 1], [x + w * 0.5, foot]], '#383e54'); q.poly([[x - w, top], [x - w * 0.5, top - k * 0.42], [x + w * 0.5, top - k * 0.42], [x + w, top], [x + w * 0.5, top + k * 0.42], [x - w * 0.5, top + k * 0.42]], wet ? '#8cbc6c' : '#b0b8c0'); for (let y = top + 9 + ((x * 3) % 7); y < foot - 2; y += 13) q.stroke([[x - w * 0.5, y], [x + w * 0.5, y + 0.6]], 0.5, '#383e54'); });
  for (let row = 0; row < 3; row += 1) for (let i = 0; i < 24; i += 1) { const x = i * 9 + (row % 2) * 4.5; const d = Math.abs(x - 100); const top = (d < 34 ? 10 : 16 + (d - 30) * 0.72) + row * 7 + Math.floor(r() * 3) * 4; if (x > 154 && row < 2) continue; if (top < 100) col(x, top, 106 + row * 3, 5.2, r() < 0.24 ? 1 : 0); }
  // The nook: a drum of broad columns with one hollowed face.
  const big: [number, number, number][] = [[62, 48, 10], [81, 32, 10], [100, 22, 10], [119, 30, 10], [138, 46, 10], [54, 74, 9], [146, 72, 9]];
  for (const [x, t, k] of big) col(x, t, 112, k);
  for (const [x, t] of [[71.5, 86], [90.5, 90], [109.5, 90], [128.5, 86]] as Pt[]) col(x, t, 116, 9.6, x < 80 ? 1 : 0);
  p.ink('#141c28', (q) => { const pts: Pt[] = []; for (let i = 0; i < 6; i += 1) { const a = (i / 6) * TAU; pts.push([100 + Math.cos(a) * 34, 62 + Math.sin(a) * 28]); } q.poly(pts, (x, y) => (x + y < 146 ? '#c4ccd4' : x + y > 178 ? '#5c6478' : '#949cac')); });
  const rim = nook(p, ['#e4ecec', '#a4acbc', '#5c6478'], '#0c1420', '#141c28', 4, true);
  // Swell breaking over the feet of it.
  for (let x = 0; x < W; x += 0.5) { const y = 112 + Math.sin(x / 9) * 2 + Math.sin(x / 4) * 1; p.rect(x, y, x + 0.5, H, '#2c7484'); p.rect(x, y, x + 0.5, y + 2.4, '#ffffff'); p.rect(x, y + 2.4, x + 0.5, y + 4, '#a4e0d8'); }
  for (let i = 0; i < 90; i += 1) { const x = r() * W; const y = 113 - r() ** 2 * 22; p.oval(x, y, 0.9, 0.9, '#ffffff'); } for (let i = 0; i < 16; i += 1) { const x = r() * W; const y = 118 + r() * 9; p.stroke([[x, y], [x + 6, y - 1], [x + 12, y]], 0.7, '#a4e0d8'); }
  for (const [x, y, k] of [[150, 28, 1], [164, 16, 0.8], [30, 32, 0.9]] as const) p.ink('#2c3c44', (q) => { q.stroke([[x - 7 * k, y - 3 * k], [x - 2 * k, y - 3.4 * k], [x, y], [x + 2 * k, y - 3.4 * k], [x + 7 * k, y - 3 * k]], 1.6, '#ffffff', 0.8); });
  return { ground: p, rim };
}

/* 44. Down the throat of a tulip with the sun coming through the walls. */
export function tulip(): World {
  const p = new Paint(); const r = rng('tulip');
  p.bands(0, H, ['#7cd0f4', '#a4e0f8', '#c8eef4'], 1);
  const petal = (a: number, L: number, w: number, shade: number): void => p.ink('#7c1c3c', (q) => {
    const c = Math.cos(a); const s = Math.sin(a); const at = (d: number, o: number): Pt => [100 + (c * d - s * o) * 1.28, 62 + (s * d + c * o)]; const up: Pt[] = []; const dn: Pt[] = [];
    for (let i = 0; i <= 24; i += 1) { const v = i / 24; const k = w * (v < 0.72 ? 0.42 + 0.58 * Math.sin((v / 0.72) * (Math.PI / 2)) : Math.sqrt(Math.max(0, 1 - ((v - 0.72) / 0.28) ** 2)) * 0.98 + 0.02); up.push(at(6 + (L - 6) * v, k)); dn.unshift(at(6 + (L - 6) * v, -k)); }
    q.poly([...up, ...dn], (x, y) => { const dx = (x - 100) / 1.28; const dy = y - 62; const d = dx * c + dy * s; const o = -dx * s + dy * c; const u = d / L + Math.sin(o * 0.7) * 0.02; const vein = Math.abs(Math.sin(o * 0.62 * (1.5 - u * 0.5))) < 0.1; let k = u > 0.93 ? '#ffe4c4' : u > 0.8 ? '#ff9c8c' : u > 0.62 ? '#ff6c7c' : u > 0.47 ? '#f04c74' : u > 0.42 ? '#ffb454' : '#ffe06c'; if (o > w * 0.42) k = mix(k, '#8c1c54', 0.22 + shade); else if (o < -w * 0.5) k = mix(k, '#ffffff', 0.2); else if (shade) k = mix(k, '#8c1c54', shade); return vein && u > 0.44 ? mix(k, '#b42c64', 0.3) : k; });
  });
  for (let i = 0; i < 3; i += 1) petal((i / 3) * TAU + Math.PI / 6 + Math.PI / 3, 84, 40, 0.16);
  for (let i = 0; i < 3; i += 1) petal((i / 3) * TAU + Math.PI / 6, 80, 40, 0);
  // Dark star at the base, six stamens round a green heart.
  p.ink('#24102c', (q) => { const pts: Pt[] = []; for (let i = 0; i < 24; i += 1) { const a = (i / 24) * TAU; const k = i % 2 ? 36 : 44; pts.push([100 + Math.cos(a) * k * 1.1, 62 + Math.sin(a) * k * 0.84]); } q.poly(pts, '#3c1c4c'); });
  p.ink('#24102c', (q) => { for (let i = 0; i < 6; i += 1) { const a = (i / 6) * TAU + 0.26; const x = 100 + Math.cos(a) * 47; const y = 62 + Math.sin(a) * 38; q.stroke([[100 + Math.cos(a) * 26, 62 + Math.sin(a) * 21], [x, y]], 2.6, '#fff0a4', 1.8); const c = Math.cos(a) * 9; const s = Math.sin(a) * 8; q.stroke([[x - c * 0.5, y - s * 0.5], [x + c, y + s]], 6.4, '#5c2c6c', 5); q.stroke([[x - c * 0.4 - 1, y - s * 0.4 - 1], [x + c * 0.8 - 1, y + s * 0.8 - 1]], 1.6, '#ac74b4'); } });
  p.ink('#24102c', (q) => { q.oval(100, 62, 29, 23, '#94cc54'); for (let i = 0; i < 3; i += 1) { const a = (i / 3) * TAU - Math.PI / 2; q.ball(100 + Math.cos(a) * 26, 62 + Math.sin(a) * 20, 11, 7, '#f4ffb4', '#b8e06c', '#74a83c'); } });
  const rim = nook(p, ['#f8ffc4', '#b4dc64', '#749c3c'], '#1c1420', '#24102c', 4.2);
  for (let i = 0; i < 60; i += 1) { const a = r() * TAU; const k = 40 + r() * 22; p.oval(100 + Math.cos(a) * k * 1.1, 62 + Math.sin(a) * k * 0.84, 0.8, 0.8, '#ffe89c'); }
  for (const [x, y, k] of [[44, 34, 2.6], [158, 40, 3], [60, 104, 2.4], [148, 100, 2.6], [98, 14, 2.4], [30, 70, 2]] as const) { p.oval(x + 0.6, y + 0.9, k + 0.4, k + 0.4, '#a82454'); p.ball(x, y, k, k, '#ffffff', '#ffc4d0', '#f48ca4'); p.oval(x - k * 0.3, y - k * 0.4, k * 0.34, k * 0.3, '#ffffff'); }
  return { ground: p, rim };
}

/* 45. A cellar of old sunlight: drops of amber, each keeping something. */
export function amber(): World {
  const p = new Paint(); const r = rng('amber');
  p.bands(0, H, ['#4c2418', '#6c341c', '#944c20', '#b8641f', '#94481f', '#6c3420'], 3);
  p.glow((x, y) => Math.max(0, 0.72 - Math.hypot((x - 100) / 86, (y - 60) / 56) * 0.7), '#ffc44c');
  // Bark walls, ridged, on each side.
  for (const s of [-1, 1]) p.ink('#1c0c10', (q) => { const pts: Pt[] = [[100 + s * 104, -2]]; for (let y = -2; y <= 130; y += 8) pts.push([100 + s * (78 + Math.sin(y / 11 + s) * 6 + Math.abs(y - 64) * -0.14), y]); pts.push([100 + s * 104, 130]); q.poly(pts, (x, y) => { const g = Math.sin(x * 0.9 + Math.sin(y / 8) * 1.8); return g > 0.6 ? '#2c1418' : g < -0.6 ? '#7c4c34' : '#543024'; }); });
  p.poly([[0, 112], [60, 108], [140, 109], [200, 112], [200, H], [0, H]], '#3c1c18'); p.poly([[24, 116], [60, 111], [140, 112], [178, 117], [150, 126], [50, 126]], '#d8842c'); p.poly([[40, 117], [70, 113], [130, 114], [160, 118], [140, 123], [60, 123]], '#ffbc4c'); p.poly([[60, 116], [90, 114.6], [104, 116], [80, 118]], '#fff0b4');
  // Drops hang on threads of resin; something small sleeps in each.
  const drop = (x: number, y: number, k: number, inside: (q: Paint) => void): void => { p.stroke([[x, -2], [x, y - 13 * k]], 1.4, '#ffb43c', 2.6); p.ink('#3c1410', (q) => { q.poly([[x, y - 17 * k], [x + 3 * k, y - 10 * k], [x + 9 * k, y - 2 * k], [x - 9 * k, y - 2 * k], [x - 3 * k, y - 10 * k]], '#f49c2c'); q.oval(x, y, 11 * k, 10 * k, (dx, dy) => (dx + dy > 0.75 ? '#c4641c' : dx + dy < -0.6 ? '#ffdc7c' : dy > 0.5 ? '#ffbc4c' : '#f49c2c')); }); inside(p); p.oval(x - 5 * k, y - 4 * k, 1.8 * k, 3 * k, '#fff8d4'); };
  drop(36, 40, 1.15, (q) => { q.stroke([[30, 47], [42, 34]], 0.8, '#6c5c1c'); for (let i = 0; i < 5; i += 1) { const x = 32 + i * 2.2; const y = 45 - i * 2.4; q.stroke([[x, y], [x + 5, y + 1.6]], 1.2, '#7c7c24', 0.5); q.stroke([[x, y], [x - 1.6, y - 5]], 1.2, '#7c7c24', 0.5); } });
  drop(164, 34, 1.05, (q) => { q.oval(161, 34, 3, 4, '#fff0c4'); q.oval(168, 33, 3, 4, '#ffe4a4'); q.stroke([[164.4, 30], [165, 38]], 1.4, '#6c2c1c'); });
  drop(54, 78, 0.7, (q) => { q.oval(54, 78, 2.6, 2.2, '#8c3c1c'); q.oval(57, 77, 1.4, 1.4, '#6c2c1c'); for (const d of [-2, 0, 2]) q.stroke([[54 + d, 79], [54 + d * 1.4, 83]], 0.5, '#6c2c1c'); });
  drop(150, 80, 0.8, (q) => { q.stroke([[145, 85], [155, 75]], 2.6, '#fff4d4', 0.8); q.stroke([[145, 85], [155, 75]], 0.4, '#b4743c'); });
  drop(72, 22, 0.55, (q) => { q.oval(72, 23, 2, 2, '#ffe4f0'); }); drop(130, 18, 0.5, (q) => { q.oval(130, 19, 2, 1.4, '#7c7c24'); }); drop(24, 92, 0.6, (q) => { q.oval(24, 93, 2.6, 2.4, '#8c4c1c'); q.oval(24, 93, 1, 1, '#ffdc7c'); }); drop(178, 90, 0.65, (q) => { q.oval(178, 91, 2, 3, '#a4401c'); });
  // The nook: the largest drop, slow and clear.
  p.oval(100, 111, 50, 5, '#8c401c');
  p.stroke([[100, -2], [100, 22]], 5, '#ffb43c', 11);
  p.ink('#3c1410', (q) => { q.poly([[92, -4], [108, -4], [110, 12], [122, 28], [142, 46], [58, 46], [78, 28], [90, 12]], (x) => (x < 95 ? '#ffd46c' : x > 108 ? '#dc7c1c' : '#f49c2c')); q.oval(100, 66, 49, 44, (dx, dy) => { const d = dx + dy; const e = Math.hypot(dx, dy); return e > 0.93 ? (d < 0 ? '#ffc44c' : '#b4541c') : d > 0.72 ? '#d8741c' : d < -0.82 ? '#ffe48c' : dy > 0.6 ? '#ffcc5c' : '#f8a834'; }); });
  p.poly([[92, 12], [96, 12], [95, 26], [82, 36], [86, 26]], '#ffe48c');
  for (let i = 0; i < 26; i += 1) { const a = r() * TAU; const k = 30 + r() * 14; const x = 100 + Math.cos(a) * k; const y = 66 + Math.sin(a) * k * 0.9; const w = 0.7 + r() * 1.5; p.oval(x, y, w, w, '#fff0a4'); p.oval(x + 0.3, y + 0.3, w * 0.5, w * 0.5, '#f0982c'); }
  p.stroke([[62, 82], [64, 88], [70, 97]], 2.4, '#fff8d4', 1); p.stroke([[60, 52], [57, 60], [57, 68]], 3.4, '#fffbe4', 1.4);
  const rim = nook(p, ['#fff4b4', '#ffc044', '#c8641c'], '#2c0c10', '#3c1410', 4.2, true);
  for (const [x, y, k] of [[34, 119, 1], [168, 120, 1.1], [58, 124, 0.6], [146, 124, 0.7]] as const) p.ink('#3c1410', (q) => { q.poly([[x - 6 * k, y], [x - 3 * k, y - 6 * k], [x + 3 * k, y - 6 * k], [x + 6 * k, y], [x, y + 5 * k]], (wx, wy) => (wx + wy < x + y - 4 * k ? '#fff0a4' : wx > x + k ? '#d8741c' : '#ffb43c')); });
  for (let i = 0; i < 26; i += 1) star(p, 24 + r() * 152, r() * 110, '#fff4c4', i % 3 === 0);
  return { ground: p, rim };
}

/* 46. The upside-down tree at the end of the hottest day. */
export function baobab(): World {
  const p = new Paint(); const r = rng('baobab');
  p.bands(0, 92, ['#c43c4c', '#dc5444', '#f07840', '#fca04c', '#ffc868', '#ffe898'], 0.6);
  p.oval(160, 66, 24, 24, '#ffdc7c'); p.oval(160, 66, 20, 20, '#fff4bc');
  for (const [x, y, w] of [[150, 58, 34], [170, 72, 28], [30, 22, 30], [44, 27, 20]] as const) p.oval(x, y, w, 1.6, '#e4644c');
  // Small trees and walkers on the skyline.
  p.poly([[0, 88], [60, 84], [130, 87], [200, 83], [200, 100], [0, 100]], '#a8443c');
  const tree = (x: number, y: number, k: number, c: string): void => { p.poly([[x - 3 * k, y], [x - 2.4 * k, y - 15 * k], [x + 2.4 * k, y - 15 * k], [x + 3 * k, y]], c); for (const a of [-2.7, -2.1, -1.57, -1, -0.45]) { const u = x + Math.cos(a) * 11 * k; const v = y - 15 * k + Math.sin(a) * 9 * k; p.stroke([[x + Math.cos(a) * 2 * k, y - 14 * k], [u, v]], 1.6 * k, c, 0.6); p.oval(u, v, 3.4 * k, 1.8 * k, c); } };
  tree(20, 87, 1.1, '#8c3440'); tree(186, 85, 0.8, '#8c3440'); tree(38, 86, 0.6, '#a8443c');
  const giraffe = (x: number, y: number, k: number, s: number): void => { for (const d of [-3, -1.4, 2.4, 4]) p.stroke([[x + d * k, y - 9 * k], [x + d * k, y]], 1 * k, '#7c2c3c'); p.oval(x + 0.4 * k, y - 10 * k, 5 * k, 2.6 * k, '#7c2c3c'); p.stroke([[x + s * 4 * k, y - 11 * k], [x + s * 8 * k, y - 23 * k]], 2 * k, '#7c2c3c', 1.4 * k); p.stroke([[x + s * 8 * k, y - 23 * k], [x + s * 11.4 * k, y - 22 * k]], 2 * k, '#7c2c3c', 1.2 * k); }; giraffe(174, 87, 0.95, -1); giraffe(190, 88, 0.7, -1);
  p.bands(92, H, ['#e89c4c', '#d4803c', '#b8643c', '#8c4438'], 1.6);
  for (let i = 0; i < 260; i += 1) { const x = r() * W; const y = 94 + r() * 34; p.stroke([[x, y], [x + (r() - 0.5) * 3, y - 3 - (y - 90) / 9]], 0.6, ['#ffd474', '#f0a450', '#a85438'][i % 3] as string); }
  // The baobab itself: a trunk like a jug, branches like roots.
  const bark = (x: number, y: number): string => { const g = Math.sin((x - 100) * 0.55 * (1 + (y - 60) * -0.002) + Math.sin(y / 13) * 1.3); const c = x > 132 ? '#e09068' : x > 112 ? '#b87058' : x < 74 ? '#6c404c' : '#945850'; return g > 0.8 ? mix(c, '#3c1c30', 0.42) : g < -0.85 ? mix(c, '#ffd4a0', 0.24) : c; };
  p.oval(96, 110, 66, 6, '#8c4438');
  p.ink('#2c1024', (q) => { for (const [pts, w] of [[[[78, 32], [58, 20], [34, 16], [16, 8]], 11], [[[50, 19], [38, 6], [36, -4]], 6], [[[90, 26], [80, 8], [74, -4]], 10], [[[110, 26], [120, 8], [122, -4]], 10], [[[122, 32], [144, 20], [168, 18], [188, 8]], 11], [[[152, 19], [160, 6], [160, -4]], 6], [[[100, 26], [100, -4]], 7], [[[30, 15], [20, 20], [10, 20]], 4], [[[172, 17], [182, 22], [192, 21]], 4]] as [Pt[], number][]) q.stroke(pts, w, '#94585c', w * 0.36); q.poly([[70, 28], [130, 28], [142, 46], [147, 70], [150, 92], [166, 108], [148, 107], [136, 111], [118, 107], [100, 112], [80, 107], [64, 111], [50, 107], [34, 109], [50, 92], [53, 70], [58, 46]], bark); });
  const tuft = (x: number, y: number, k: number): void => p.ink('#1c2c2c', (q) => { for (let i = 0; i < 7; i += 1) { const a = Math.PI + (i / 6) * Math.PI; q.ball(x + Math.cos(a) * 7 * k, y + Math.sin(a) * 3.6 * k, 4 * k, 3 * k, '#ccdc6c', '#7ca04c', '#4c7048'); } });
  for (const [x, y, k] of [[14, 8, 1], [36, 4, 1.1], [8, 20, 0.8], [60, 12, 0.9], [76, 2, 1], [100, 1, 1], [122, 2, 1], [144, 13, 0.9], [162, 4, 1.1], [188, 7, 1], [193, 20, 0.8]] as const) tuft(x, y, k);
  for (const [x, y] of [[44, 26], [64, 30], [146, 30], [170, 28]] as Pt[]) { p.stroke([[x, y - 10], [x, y]], 0.6, '#2c1024'); p.ink('#2c1024', (q) => q.ball(x, y + 4, 2.8, 4.4, '#fff0b4', '#d8b46c', '#94744c')); }
  p.ink('#2c1024', (q) => q.oval(100, 62, 27, 21.4, '#c88460'));
  const rim = nook(p, ['#ffd4a0', '#d08c64', '#7c4850'], '#1c0c1c', '#2c1024', 4.2, true);
  for (const [x, y, k, s] of [[24, 122, 1, 1], [180, 122, 1.1, -1], [168, 118, 0.8, -1]] as const) p.ink('#2c1024', (q) => { q.oval(x, y - 6 * k, 3 * k, 6.4 * k, '#e4ac6c'); q.oval(x + s * 0.8 * k, y - 5 * k, 1.8 * k, 4.4 * k, '#ffe0ac'); q.oval(x, y - 14 * k, 3.2 * k, 2.8 * k, '#e4ac6c'); q.oval(x + s * 1 * k, y - 14.4 * k, 1.2 * k, 1 * k, '#5c3040'); q.dot(x + s * 3 * k, y - 13.4 * k, '#2c1024'); });
  for (const [x, y] of [[140, 38], [150, 33], [158, 39]] as Pt[]) p.stroke([[x - 3, y - 1.4], [x, y], [x + 3, y - 1.4]], 0.7, '#7c2c3c');
  return { ground: p, rim };
}

/* 47. An orchard aisle in full flower, a birdhouse on the nearest bough. */
export function orchard(): World {
  const p = new Paint(); const r = rng('orchard');
  p.bands(0, 76, ['#94d4f4', '#b0e0f4', '#d0ecf0', '#f4f4e0'], 0.4);
  p.poly([[0, 74], [200, 74], [200, H], [0, H]], (x, y) => { const d = (y - 62) / 66; const u = (x - 100) / d; const k = Math.abs(u); return k < 18 ? '#f0dcb0' : k < 22 ? '#d8bc8c' : Math.sin(y * 1.4 + Math.sin(x / 7)) > 0.5 ? '#8ccc64' : Math.floor(y / 5) % 2 ? '#74bc58' : '#68b054'; });
  // Trees march off to a point, clouds of blossom overhead.
  const bloomy = (x: number, y: number, k: number, ink?: string): void => { const pts: [number, number, number][] = []; for (let i = 0; i < 11; i += 1) { const a = (i / 11) * TAU; pts.push([x + Math.cos(a) * 15 * k * (0.6 + r() * 0.4), y - 27 * k + Math.sin(a) * 9 * k, (7 + r() * 3) * k]); } pts.push([x, y - 28 * k, 13 * k]); const draw = (q: Paint): void => { q.poly([[x - 2.4 * k, y], [x - 1.8 * k, y - 22 * k], [x + 1.8 * k, y - 22 * k], [x + 2.4 * k, y]], '#8c645c'); for (const [a, b, w] of pts) q.oval(a, b, w, w * 0.86, '#e894b4'); for (const [a, b, w] of pts) q.oval(a - w * 0.08, b - w * 0.14, w * 0.88, w * 0.72, '#ffc0d4'); for (const [a, b, w] of pts) q.oval(a - w * 0.24, b - w * 0.34, w * 0.5, w * 0.36, '#ffecf2'); }; p.oval(x + 3 * k, y, 13 * k, 2 * k, '#549c50'); if (ink) p.ink(ink, draw); else draw(p); };
  for (const [d, k] of [[13, 0.24], [18, 0.34], [26, 0.5], [40, 0.78], [66, 1.2]] as const) { const y = 70 + k * 20; bloomy(100 - d - 4, y, k, k > 0.4 ? '#7c3c5c' : undefined); bloomy(100 + d + 4, y, k, k > 0.4 ? '#7c3c5c' : undefined); }
  for (let i = 0; i < 90; i += 1) { const x = r() * W; const y = 88 + r() * 40; p.oval(x, y, 1.1, 0.7, i % 3 ? '#ffd4e0' : '#ffffff'); }
  // The bough across the top, and the little house hanging from it.
  p.ink('#3c1c2c', (q) => { q.stroke([[-4, 20], [40, 12], [96, 12], [150, 7], [204, 14]], 8, '#94645c', 5); q.stroke([[-4, 18], [40, 10], [96, 10], [150, 5.4]], 1.6, '#cc9c84'); q.stroke([[44, 13], [58, 24], [64, 34]], 3, '#94645c', 1.4); q.stroke([[150, 8], [164, 22], [166, 32]], 3, '#94645c', 1.2); });
  for (const s of [-1, 1]) p.stroke([[100 + s * 6, 12], [100 + s * 22, 30]], 1, '#5c3c44');
  p.ink('#3c1c2c', (q) => { q.poly([[62, 44], [138, 44], [134, 98], [66, 98]], (x) => { const b = (((x - 62) % 11) + 11) % 11; return b < 0.7 ? '#a89c84' : x > 122 ? '#dcd0b4' : b < 2 ? '#ffffff' : '#fcf4dc'; }); q.rect(60, 97, 140, 102, '#74b8a4'); q.rect(60, 97, 140, 98.4, '#b4e4cc'); });
  p.ink('#3c1c2c', (q) => q.poly([[100, 20], [152, 48], [147, 55], [100, 31], [53, 55], [48, 48]], (x, y) => (Math.abs(Math.sin((x + y * 0.4) * 0.5)) < 0.14 ? '#3c8478' : x > 100 ? '#4c9c8c' : '#7cc8b0'))); p.ink('#3c1c2c', (q) => q.poly([[100, 31], [138, 50.4], [138, 52], [62, 52], [62, 50.4]], '#fcf4dc'));
  p.ink('#3c1c2c', (q) => { q.poly([[100, 40], [96, 36], [98, 34.6], [100, 36.6], [102, 34.6], [104, 36]], '#ec5c74'); q.stroke([[100, 90], [100, 97]], 2.6, '#cc9c84'); });
  p.ink('#3c1c2c', (q) => q.oval(100, 62, 26, 20.4, '#ffc0d4'));
  const rim = nook(p, ['#fff4f4', '#ffb4cc', '#cc7494'], '#24101c', '#3c1c2c', 4, true);
  const flower = (x: number, y: number, k: number): void => p.ink('#8c3c64', (q) => { for (let i = 0; i < 5; i += 1) { const a = -Math.PI / 2 + (i / 5) * TAU; q.oval(x + Math.cos(a) * 3 * k, y + Math.sin(a) * 2.8 * k, 2.4 * k, 2.2 * k, i % 2 ? '#fff4f8' : '#ffd0e0'); } q.oval(x, y, 1.3 * k, 1.2 * k, '#f0a83c'); });
  for (const [x, y, k] of [[8, 16, 1.3], [20, 22, 1], [32, 8, 1.2], [46, 16, 1], [58, 24, 1.3], [65, 34, 1], [74, 8, 1.1], [130, 8, 1.2], [150, 12, 1], [160, 20, 1.3], [167, 32, 1.1], [178, 10, 1.3], [192, 16, 1.1], [186, 4, 1], [70, 96, 1], [128, 95, 0.9]] as const) flower(x, y, k);
  for (const [x, y] of [[26, 13], [84, 12], [142, 7], [172, 15], [12, 9]] as Pt[]) p.ink('#24502c', (q) => q.poly([[x - 5, y], [x, y - 2.6], [x + 5, y - 1], [x, y + 2]], '#a4dc6c'));
  for (let i = 0; i < 20; i += 1) { const x = r() * W; const y = 26 + r() * 84; if (Math.abs(x - 100) < 40) continue; p.oval(x, y, 1.5, 0.9, '#fff4f8'); }
  p.ink('#3c1c2c', (q) => { q.poly([[22, 112], [54, 112], [50, 126], [26, 126]], (x, y) => ((Math.floor(x / 3) + Math.floor(y / 3)) % 2 ? '#d8a45c' : '#b47c44')); for (const [x, y] of [[29, 110], [37, 108], [46, 110]] as Pt[]) q.ball(x, y, 4.4, 4, '#ffb494', '#e84c4c', '#a42c44'); });
  return { ground: p, rim };
}

/* 48. The river has come indoors, and the old stone face does not mind. */
export function temple(): World {
  const p = new Paint(); const r = rng('temple');
  p.bands(0, 98, ['#d4f0a4', '#a0d890', '#64b484', '#3c8c78', '#28686c'], 2);
  p.glow((x, y) => { const k = (x + y * 0.5) % 54; return k < 12 ? 0.42 * (1 - y / 110) : 0; }, '#fffbd0');
  for (let i = 0; i < 26; i += 1) { const x = r() * W; const y = r() * 46; const a = r() * TAU; const L = 9 + r() * 9; p.poly([[x - Math.cos(a) * L, y - Math.sin(a) * L], [x - Math.sin(a) * 4, y + Math.cos(a) * 4], [x + Math.cos(a) * L, y + Math.sin(a) * L], [x + Math.sin(a) * 4, y - Math.cos(a) * 4]], i % 2 ? '#549c7c' : '#7cc48c'); }
  const G = '#1c2c30';
  const block = (q: Paint, x0: number, y0: number, x1: number, y1: number, k: number): void => { for (let y = y0; y < y1; y += 0.5) for (let x = x0; x < x1; x += 0.5) { const row = Math.floor((y - y0) / k); const u = (((x - x0 + (row % 2) * k * 0.8) % (k * 1.6)) + k * 1.6) % (k * 1.6); const v = (y - y0) % k; const s = Math.sin(row * 7.1 + Math.floor((x - x0 + (row % 2) * k * 0.8) / (k * 1.6)) * 3.3); const c = s > 0.4 ? '#a8ac94' : s < -0.5 ? '#7c8878' : '#949c88'; q.dot(x, y, u < 0.6 || v < 0.6 ? '#4c5c54' : v < 1.6 ? mix(c, '#fffff0', 0.35) : c); } };
  // Pillars either side, one broken, and stairs going under.
  p.ink(G, (q) => { block(q, 8, 30, 30, 104, 9); q.rect(4, 22, 34, 31, '#b8bca0'); q.rect(4, 22, 34, 24, '#dce0c4'); block(q, 170, 48, 192, 104, 9); q.poly([[170, 48], [174, 41], [180, 46], [186, 38], [192, 48]], '#949c88'); });
  for (let i = 0; i < 4; i += 1) p.ink(G, (q) => { q.rect(36 - i * 4, 88 + i * 5, 164 + i * 4, 94 + i * 5, '#8c9880'); q.rect(36 - i * 4, 88 + i * 5, 164 + i * 4, 89.6 + i * 5, '#c4ccac'); });
  // The face: headdress, heavy lids, and an open mouth for a door.
  p.ink(G, (q) => { q.poly([[50, 28], [58, 6], [70, 14], [80, 1], [90, 11], [100, -3], [110, 11], [120, 1], [130, 14], [142, 6], [150, 28], [156, 60], [150, 96], [50, 96], [44, 60]], (x, y) => { const n = Math.sin(x * 1.3 + y * 0.6) * Math.sin(y * 1.1 - x * 0.7); const c = x < 66 ? '#c4c8ac' : x > 132 ? '#74806c' : '#a4ac94'; return n > 0.78 ? mix(c, '#4c5c54', 0.3) : c; }); });
  p.ink(G, (q) => { q.rect(48, 24, 152, 30, '#d4a84c'); q.rect(48, 24, 152, 25.6, '#ffe08c'); for (let i = 0; i < 9; i += 1) q.oval(56 + i * 11, 27.4, 2.6, 2, i % 2 ? '#3cb4a4' : '#e4644c'); for (const s of [-1, 1]) { q.oval(100 + s * 53, 60, 7, 10, '#949c88'); q.oval(100 + s * 53, 62, 3.6, 5, '#d4a84c'); } });
  for (const s of [-1, 1]) p.ink(G, (q) => { q.oval(100 + s * 25, 40, 13, 6.4, '#e0e4c8'); q.oval(100 + s * 25, 41, 5, 4.4, '#2c7c74'); q.oval(100 + s * 25, 41, 2, 2.4, '#0c2424'); q.oval(100 + s * 25, 38, 13.4, 5.4, (_, dy) => (dy < 0.12 ? '#8c9880' : null)); });
  p.ink(G, (q) => { q.poly([[94, 32], [106, 32], [108, 42], [100, 45], [92, 42]], (x) => (x < 100 ? '#c4c8ac' : '#7c8878')); q.oval(100, 62, 30, 24, '#b8bca0'); }); for (let i = 0; i < 20; i += 1) { const a = (i / 20) * TAU; p.ink(G, (q) => q.rect(98.4 + Math.cos(a) * 28, 60.6 + Math.sin(a) * 22, 101.6 + Math.cos(a) * 28, 63.4 + Math.sin(a) * 22, i % 2 ? '#fffbe4' : '#d4a84c')); }
  const rim = nook(p, ['#f0f4d8', '#b0b89c', '#6c7868'], '#0c1c1c', G, 4, true);
  for (const s of [-1, 1]) { const pts: Pt[] = []; for (let i = 0; i < 40; i += 1) { const a = i * 0.33; const k = 7 * (1 - i / 44); pts.push([100 + s * 39 + Math.cos(a) * k * s, 78 + Math.sin(a) * k * 0.9]); } p.stroke(pts, 1, '#4c5c54'); }
  // Moss, creepers, then clear green water over the lower steps.
  p.ink('#143424', (q) => { for (const [x, y, k] of [[52, 26, 5], [60, 9, 5], [68, 14, 4], [80, 4, 5], [100, 0, 5], [146, 23, 6], [141, 10, 4], [18, 22, 6], [27, 21, 5], [182, 44, 5], [45, 88, 5], [156, 88, 5], [54, 91, 5]] as const) q.ball(x, y, k, k * 0.66, '#ccf07c', '#74b44c', '#3c7c44'); });
  for (const [x, y, l, o] of [[56, 22, 36, 0], [146, 20, 48, 2], [138, 8, 30, 4], [14, 26, 50, 1], [184, 46, 36, 3], [74, 10, 16, 2]] as const) { const path = wavy(x, y, y + l, 2, 7, o); p.ink('#143424', (q) => { q.stroke(path, 1.2, '#4c8c44', 0.7); path.forEach(([a, b], i) => { if (i % 2) q.poly([[a, b], [a + (i % 4 > 1 ? 6 : -6), b - 1], [a + (i % 4 > 1 ? 4 : -4), b + 3]], i % 3 ? '#8cd45c' : '#5cac4c'); }); }); }
  for (let y = 98; y < H; y += 0.5) for (let x = 0; x < W; x += 0.5) { const n = Math.sin(x / 8 + y * 0.9) + Math.sin(y * 1.3 - x / 15); const c = y < 104 ? '#5cc4a4' : y < 114 ? '#3ca494' : '#287c80'; const was = p.at(x, y); p.dot(x, y, n > 1.45 ? '#c4fce0' : was && y < 110 ? mix(c, was, 0.28) : c); }
  for (const [x, y, k] of [[30, 116, 1], [56, 122, 1.2], [148, 121, 1.3], [174, 113, 1]] as const) p.ink('#143424', (q) => { q.oval(x, y, 10 * k, 3.4 * k, '#74c45c'); q.oval(x - 1, y - 0.5, 8 * k, 2.3 * k, '#a4e47c'); q.ball(x + 1, y - 2.6 * k, 3.4 * k, 2.4 * k, '#ffffff', '#fcb4dc', '#cc6cac'); });
  for (const [x, y] of [[92, 118], [112, 123]] as Pt[]) p.ink('#7c3c1c', (q) => { q.oval(x, y, 5, 1.8, '#ff9c3c'); q.poly([[x - 4, y], [x - 9, y - 2], [x - 9, y + 2]], '#ffd48c'); });
  p.ink('#143424', (q) => { for (const [x, y, a] of [[-2, 128, -0.9], [-2, 116, -0.4], [202, 128, -2.2], [202, 118, -2.7]] as const) { const c = Math.cos(a); const s = Math.sin(a); q.poly([[x, y], [x + c * 14 - s * 8, y + s * 14 + c * 8], [x + c * 34, y + s * 34], [x + c * 14 + s * 8, y + s * 14 - c * 8]], '#4ca454'); q.stroke([[x, y], [x + c * 32, y + s * 32]], 1, '#a4e47c'); } });
  return { ground: p, rim };
}
