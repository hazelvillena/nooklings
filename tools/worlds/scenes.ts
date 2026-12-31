/**
 * Twelve worlds for the year-of-worlds study. Unlike the thirteen places in
 * the game, which share one meadow layout, each of these has its own camera,
 * horizon, light and hiding place. The nook stays where the game expects it.
 */
import { HOLE, HOLE_BOTTOM } from '../../src/client/world';
import type { Grid } from '../../src/client/pixels';
import { H, mix, Paint, rng, W, wavy } from './paint';

export type World = { ground: Paint; rim: Grid };
export type Tones = readonly [light: string, base: string, shade: string];
const CREAM = '#fffaf0';
export type Pt = readonly [number, number];

/** The dark opening, and the lip that covers the nookling's feet. */
/** The colors of the last nook drawn, which bake.ts keeps as the place's palette. */
export const lastNook = { light: '', base: '', shade: '', dark: '', ink: '' };

export function nook(p: Paint, [light, base, shade]: Tones, dark: string, ink: string, lip = 4.2, smooth = false): Grid {
  Object.assign(lastNook, { light, base, shade, dark, ink });
  p.oval(HOLE.x, HOLE.y, HOLE.rx + 1, HOLE.ry + 1, ink);
  p.oval(HOLE.x, HOLE.y, HOLE.rx, HOLE.ry, shade);
  p.oval(HOLE.x, HOLE.y + 1, HOLE.rx - 1.5, HOLE.ry - 1.5, dark);
  p.oval(HOLE.x, HOLE.y - 2, HOLE.rx - 6, HOLE.ry - 6, mix(dark, '#000000', 0.3));
  const rim = new Paint();
  if (smooth) rim.ink(ink, (r) => {
    // One carved lip instead of a row of bumps: wood, rock, wax and rind.
    for (let a = -0.12; a <= Math.PI + 0.12; a += 0.01) {
      const c = Math.cos(a); const s = Math.sin(a); const w = lip * (0.62 + 0.5 * Math.max(0, s));
      for (let k = -w; k <= w; k += 0.35) r.dot(HOLE.x + c * (HOLE.rx + k * 0.8), HOLE.y + 1.6 + s * (HOLE.ry + k), k < -w * 0.35 ? light : k > w * 0.5 ? shade : base);
    }
  });
  else rim.ink(ink, (r) => {
    for (let i = 0; i <= 11; i += 1) {
      const a = (i / 11) * Math.PI;
      const x = HOLE.x + Math.cos(a) * (HOLE.rx - 1);
      const y = HOLE.y + Math.sin(a) * (HOLE.ry - 1) + 2;
      r.ball(x, y, lip, lip - 0.4, light, base, shade);
    }
  });
  return rim.g;
}

export function star(p: Paint, x: number, y: number, c: string, big = false): void {
  p.dot(x, y, c);
  if (big) for (const [dx, dy] of [[0.5, 0], [-0.5, 0], [0, 0.5], [0, -0.5]] as const) p.dot(x + dx, y + dy, mix(c, '#6a70b8', 0.35));
}

/* 1. Under the sea, side on: shafts of light, kelp to the surface. */
export function kelp(): World {
  const p = new Paint();
  const r = rng('kelp');
  p.bands(0, 98, ['#9be3dc', '#6fcfd2', '#4bb3c6', '#3594b6', '#2977a0', '#215f8a'], 1.2);
  p.glow((x, y) => {
    const k = (x + y * 0.55) % 52;
    return y < 92 && (k < 11 || (k > 17 && k < 21)) ? 0.34 * (1 - y / 95) : 0;
  }, '#eafff4');
  // Far kelp, only shapes.
  for (let i = 0; i < 13; i += 1) {
    const x = 4 + i * 16 + r() * 7;
    p.stroke(wavy(x, 10 + r() * 34, 100, 2.4, 9, i), 1.6, '#2a7f9b');
    for (let y = 26; y < 98; y += 6) p.oval(x + Math.sin(y / 9 + i) * 2.4 + (y % 12 ? 2.6 : -2.6), y, 2.8, 1.1, '#2a7f9b');
  }
  // Sandy floor with ripples.
  p.poly([[0, 98], [30, 93], [70, 97], [110, 92], [150, 96], [200, 91], [200, H], [0, H]], '#e9d6a2');
  for (let i = 0; i < 9; i += 1) for (let x = 0; x < W; x += 0.5) {
    const y = 100 + i * 3.4 + Math.sin(x / 9 + i * 1.7) * 1.1;
    if ((x * 2 + i * 13) % 34 < 21) p.dot(x, y, '#cfb679');
  }
  p.fleck(['#e9d6a2'], '#fff3cf', 160, r);
  // Turban shell: whorls climbing to the upper right.
  p.ink('#3b2333', (s) => {
    const whorl = (x: number, y: number, rx: number, ry: number): void => {
      s.oval(x, y, rx + 0.6, ry + 0.6, '#3b2333');
      s.oval(x, y, rx, ry, (dx, dy) => {
        const band = Math.sin((dx * 0.7 + dy * 1.4) * 5.5);
        const d = dx + dy;
        const color = band > 0.55 ? '#e8705a' : band > 0.25 ? '#f2957a' : '#fbd9b4';
        return d > 0.85 ? mix(color, '#7a2f4a', 0.38) : d < -0.75 ? mix(color, CREAM, 0.45) : color;
      });
    };
    whorl(148, 21, 5, 5); whorl(141, 27, 10, 9); whorl(130, 37, 17, 15); whorl(103, 65, 41, 31);
    for (const [x, y] of [[66, 48], [76, 38], [90, 32], [105, 31]] as Pt[]) s.ball(x, y, 4, 4, '#fff1dc', '#fbd9b4', '#c98a78');
  });
  const rim = nook(p, ['#fff3ea', '#ffc9c2', '#d98a94'], '#4a1f3a', '#3b2333', 4, true);
  // Near kelp, blades in pairs.
  for (const [x, top, ph] of [[14, -4, 0], [30, 8, 2], [47, 36, 1], [160, 6, 3], [176, -4, 1.2], [192, 12, 4]] as const) p.ink('#17382f', (k) => {
    const path = wavy(x, top, 104, 3, 11, ph);
    k.stroke(path, 1.8, '#5f7f2a');
    for (let y = top + 4; y < 100; y += 7) {
      const cx = x + Math.sin(y / 11 + ph) * 3;
      const s = Math.round(y / 7) % 2 ? 1 : -1;
      k.poly([[cx, y], [cx + s * 5, y - 4], [cx + s * 11, y - 3.4], [cx + s * 6, y + 1.4]], '#9db33a');
      k.stroke([[cx, y], [cx + s * 9, y - 3]], 0.5, '#6f8a2c');
      k.ball(cx + s * 1.4, y + 0.4, 1.4, 1.4, '#e8e07a', '#c9c04a', '#8f8a30');
    }
  });
  // Corals, a starfish, urchins.
  const branch = (x: number, y: number, c: string, d: string, k: number): void => p.ink('#3b2333', (b) => {
    for (const [dx, dy] of [[-8, -10], [-4, -15], [1, -18], [6, -13], [9, -8]] as Pt[]) {
      b.stroke([[x, y], [x + dx * 0.5 * k, y + dy * 0.45 * k], [x + dx * k, y + dy * k]], 3 * k, c, 2.2 * k);
      b.oval(x + dx * k, y + dy * k, 1.5 * k, 1.5 * k, d);
    }
  });
  branch(38, 116, '#f0679a', '#ffc2d8', 1); branch(160, 114, '#f59a3c', '#ffe0a3', 0.95); branch(184, 122, '#a878e0', '#e3ccff', 0.8);
  p.ink('#3b2333', (s) => {
    for (let i = 0; i < 5; i += 1) { const a = -Math.PI / 2 + (i * Math.PI * 2) / 5; s.stroke([[66, 114], [66 + Math.cos(a) * 7, 114 + Math.sin(a) * 6]], 4, '#f2703d', 1.6); }
    s.oval(65.6, 113.4, 1.6, 1.4, '#ffc08a');
  });
  for (const [x, y] of [[134, 116], [12, 120]] as Pt[]) p.ink('#2a1a3a', (s) => {
    for (let i = 0; i < 13; i += 1) { const a = Math.PI + (i * Math.PI) / 12; s.stroke([[x, y], [x + Math.cos(a) * 7, y + Math.sin(a) * 7]], 0.7, '#7a5aa8'); }
    s.ball(x, y, 4.4, 3.6, '#a98ad8', '#6a4a98', '#46306a');
  });
  // Little fish and bubbles.
  for (const [x, y, s, c] of [[60, 18, 1, '#ffd23f'], [70, 23, 1, '#ffd23f'], [57, 27, 1, '#ffd23f'], [172, 60, -1, '#ff8a6a'], [21, 66, 1, '#ff8a6a']] as const) p.ink('#1d3a52', (f) => {
    f.oval(x, y, 3.4, 2, c);
    f.poly([[x - s * 2.6, y], [x - s * 5.6, y - 2.2], [x - s * 5.6, y + 2.2]], mix(c, '#b34a2a', 0.3));
    f.dot(x + s * 1.8, y - 0.5, '#1d1a24');
  });
  for (let i = 0; i < 16; i += 1) { const x = 74 + r() * 60; const y = 4 + r() * 24; const q = 0.7 + r() * 1.3; p.oval(x, y, q, q, '#d8f8f4'); if (q > 1) p.oval(x + 0.3, y + 0.3, q - 0.5, q - 0.5, '#6fcfd2'); }
  return { ground: p, rim };
}

/* 2. High in the clouds at dawn, with floating islands. */
export function clouds(): World {
  const p = new Paint();
  const r = rng('clouds');
  p.bands(0, H, ['#8fb4f0', '#a9c2f5', '#c8cdf6', '#e8d2f0', '#fbd3de', '#ffdcc8', '#ffe9c4'], 0.6);
  p.oval(40, 38, 17, 17, '#fff0b8'); p.oval(40, 38, 14, 14, '#fff8dc');
  // A rainbow behind everything.
  for (const [i, c] of ['#ff9aa8', '#ffc48a', '#fff0a0', '#b4ecb8', '#a8d4ff', '#cdb8ff'].entries()) {
    for (let a = Math.PI; a < Math.PI * 2; a += 0.004) p.oval(118 + Math.cos(a) * (82 - i * 2.4), 104 + Math.sin(a) * (82 - i * 2.4), 1.4, 1.4, c);
  }
  const puff = (list: readonly (readonly [number, number, number])[], lit: string, base: string, shade: string, edge?: string): void => {
    const draw = (q: Paint): void => {
      for (const [x, y, k] of list) q.oval(x, y, k, k * 0.86, shade);
      for (const [x, y, k] of list) q.oval(x - k * 0.05, y - k * 0.12, k * 0.94, k * 0.78, base);
      for (const [x, y, k] of list) q.oval(x - k * 0.18, y - k * 0.3, k * 0.62, k * 0.42, lit);
    };
    if (edge) p.ink(edge, draw); else draw(p);
  };
  puff([[8, 82, 12], [24, 86, 10], [38, 90, 8], [170, 74, 10], [186, 70, 14], [200, 76, 12]], '#fff4f4', '#f7dcea', '#dcbfe0');
  const island = (x: number, y: number, k: number): void => p.ink('#3a3050', (q) => {
    q.poly([[x - 17 * k, y], [x + 17 * k, y], [x + 9 * k, y + 8 * k], [x + 3 * k, y + 17 * k], [x - 4 * k, y + 13 * k], [x - 11 * k, y + 8 * k]], (wx) => (wx > x + 3 * k ? '#86608a' : wx < x - 8 * k ? '#c79ab0' : '#a87a9c'));
    q.oval(x, y, 18 * k, 4 * k, '#5fb06a'); q.oval(x - 1, y - 0.8, 16.4 * k, 2.8 * k, '#93d67c');
    q.rect(x + 3 * k, y - 11 * k, x + 5 * k, y - 1, '#8a5a4a');
    q.ball(x + 4 * k, y - 14 * k, 7 * k, 6.4 * k, '#ffd9ea', '#f59abf', '#c86a9c');
    q.ball(x - 8 * k, y - 3 * k, 3.4 * k, 2.8 * k, '#ffd9ea', '#f59abf', '#c86a9c');
  });
  island(168, 34, 1); island(27, 70, 0.7);
  // The nook: one great cumulus.
  const big: [number, number, number][] = [[58, 74, 15], [144, 74, 16], [70, 58, 17], [132, 56, 18], [84, 42, 17], [116, 40, 18], [100, 34, 16], [46, 84, 10], [156, 84, 10], [78, 82, 16], [122, 82, 16], [100, 84, 16], [100, 60, 26]];
  puff(big, '#ffffff', '#f4f1ff', '#c9c4ec', '#5a558c');
  const rim = nook(p, ['#ffffff', '#f4f1ff', '#c9c4ec'], '#4a4688', '#5a558c', 5);
  // A sea of cloud along the bottom.
  const sea: [number, number, number][] = [];
  for (let i = 0; i < 15; i += 1) sea.push([i * 15 - 4, 118 + (i % 3) * 3, 13 + r() * 4]);
  puff(sea, '#ffffff', '#fdeef4', '#dcc4e4', '#8a78ac');
  // Stars left over from the night, birds, a kite of petals.
  for (let i = 0; i < 16; i += 1) star(p, r() * W, r() * 20, '#ffffff', i % 3 === 0);
  for (const [x, y] of [[76, 14], [84, 10], [92, 15]] as Pt[]) { p.stroke([[x - 3, y - 1.4], [x, y], [x + 3, y - 1.4]], 0.6, '#5a558c'); }
  for (const [x, y] of [[30, 22], [148, 16], [184, 54], [60, 30], [12, 48]] as Pt[]) { p.oval(x, y, 1.3, 0.8, '#ff9abf'); p.dot(x, y, '#ffe0ec'); }
  return { ground: p, rim };
}

/* 3. The soil, cut open: rooms, roots and a pantry. */
export function burrow(): World {
  const p = new Paint();
  const r = rng('burrow');
  p.bands(0, 12, ['#bfe6f2', '#dff3ee']);
  p.poly([[0, 13], [40, 11], [90, 13.5], [150, 10.5], [200, 13], [200, 42], [0, 42]], '#7a4c30');
  p.bands(38, H, ['#6b4029', '#5c3524', '#4d2b20', '#3f231d'], 3);
  p.fleck(['#7a4c30', '#6b4029', '#5c3524', '#4d2b20', '#3f231d'], '#8f5f3c', 420, r, [[0, 0], [1, 0]]);
  p.fleck(['#7a4c30', '#6b4029', '#5c3524', '#4d2b20', '#3f231d'], '#3a1f1a', 420, r, [[0, 0], [1, 0], [0, 1]]);
  // Turf on top.
  for (let x = 0; x < W; x += 0.5) {
    const top = 12 + Math.sin(x / 22) * 1.4;
    p.rect(x, top - 1, x + 0.5, top + 3 + ((x * 2) % 3), '#4f9a3a'); p.rect(x, top - 1, x + 0.5, top + 0.6, '#8fd04a');
    if ((x * 2) % 5 === 0) p.stroke([[x, top], [x + ((x * 2) % 2 ? 1 : -1), top - 3 - r() * 2.5]], 0.5, '#5fae3c');
  }
  // Rooms joined by tunnels.
  const room = '#c08a5a'; const back = '#a06c44';
  p.ink('#24120f', (q) => {
    q.stroke([[34, 44], [60, 54], [84, 62]], 13, back); q.stroke([[116, 62], [142, 50], [168, 40]], 13, back);
    q.stroke([[40, 100], [66, 88], [86, 74]], 12, back); q.stroke([[114, 74], [140, 90], [166, 100]], 12, back);
    q.stroke([[168, 40], [180, 24], [178, 10]], 10, back);
    for (const [x, y, rx, ry] of [[30, 42, 24, 14], [170, 42, 23, 13], [34, 102, 27, 15], [168, 102, 26, 15]] as const) {
      q.oval(x, y, rx, ry, back); q.oval(x, y + 1.6, rx - 2, ry - 2.4, room); q.oval(x, y + ry - 3.6, rx * 0.72, 2.4, '#dcae78');
    }
  });
  p.fleck([room, back], '#8a5836', 160, r);
  // The pantry, the bed, the mushroom room, the lookout with a bulb.
  const acorn = (x: number, y: number): void => p.ink('#24120f', (q) => { q.ball(x, y + 1, 2.6, 3, '#f0c078', '#c98a42', '#8f5a28'); q.oval(x, y - 1.4, 3.2, 1.7, '#6b4226'); q.rect(x - 0.4, y - 4, x + 0.4, y - 2.6, '#6b4226'); });
  for (const [x, y] of [[16, 109], [23, 110], [30, 109], [37, 110], [19.5, 103], [26.5, 104], [33.5, 103], [23, 98], [30, 98]] as Pt[]) acorn(x, y);
  p.ink('#24120f', (q) => { q.poly([[43, 112], [47, 97], [50, 97], [53, 112]], '#f08a3c'); q.stroke([[48.5, 98], [45, 92]], 1.2, '#6fb84a'); q.stroke([[48.5, 98], [49, 91]], 1.2, '#8fd04a'); q.stroke([[48.5, 98], [53, 93]], 1.2, '#6fb84a'); });
  p.ink('#24120f', (q) => { q.ball(170, 49, 15, 4.4, '#f7e6a8', '#d9b95c', '#a88636'); q.ball(170, 45.6, 11, 2.8, '#ffd0dc', '#f090a8', '#b85a78'); });
  for (const [x, y, k] of [[152, 110, 1], [163, 112, 1.35], [175, 111, 0.9], [184, 109, 0.7]] as const) p.ink('#24120f', (q) => { q.rect(x - 1.4 * k, y - 6 * k, x + 1.4 * k, y + 1, '#fff0d8'); q.ball(x, y - 7 * k, 5.4 * k, 3.4 * k, '#a8f0e0', '#4fc0b4', '#2a7f86'); q.oval(x - 1.6 * k, y - 8 * k, 0.9, 0.7, CREAM); });
  p.ink('#24120f', (q) => { q.ball(27, 47, 5, 5, '#ffe6f4', '#e6a8d0', '#a8649a'); q.stroke([[27, 43], [27, 26], [26, 12]], 1.6, '#7fc04a'); for (const s of [-1, 1]) q.stroke([[27, 52], [27 + s * 3, 55]], 0.6, '#fff0d8'); });
  p.ink('#1a1f16', (q) => { for (let i = 0; i < 6; i += 1) { const a = (i * Math.PI) / 3; q.oval(26 + Math.cos(a) * 3, 6 + Math.sin(a) * 2.6, 2, 1.8, '#c98ae8'); } q.oval(26, 6, 1.6, 1.5, '#ffe27a'); });
  // Roots dangle; fossils and gems wait in the deep.
  for (const [x, y, l] of [[62, 14, 20], [76, 14, 14], [128, 13, 18], [140, 12, 24], [92, 14, 11], [108, 13, 12]] as const) {
    p.stroke(wavy(x, y, y + l, 1.8, 4, x), 1.6, '#d9b080', 0.5); p.stroke([[x, y + l * 0.5], [x + 4, y + l * 0.75]], 0.8, '#d9b080', 0.4); p.stroke([[x, y + l * 0.35], [x - 4, y + l * 0.55]], 0.8, '#d9b080', 0.4);
  }
  p.ink('#24120f', (q) => { q.oval(80, 114, 7.4, 6.8, '#b9a58a'); for (let i = 0; i < 60; i += 1) { const a = i * 0.24; const k = 6.4 * (1 - i / 64); q.dot(80 + Math.cos(a) * k, 114 + Math.sin(a) * k * 0.92, '#6f5c4a'); } });
  for (const [x, y, c, l] of [[116, 116, '#5fc8e8', '#d0f6ff'], [124, 120, '#b478e8', '#ecd0ff'], [6, 74, '#5fc8e8', '#d0f6ff'], [194, 72, '#f27aa0', '#ffd8e4']] as const) p.ink('#24120f', (q) => { q.poly([[x, y - 5], [x + 3.4, y - 1], [x, y + 5], [x - 3.4, y - 1]], (wx) => (wx < x ? l : c)); });
  p.ink('#24120f', (q) => q.stroke([[132, 26], [135, 24], [138, 27], [142, 25], [145, 27]], 2.4, '#f29a9a'));
  for (let i = 0; i < 15; i += 1) { const x = r() * W; const y = 20 + r() * 104; if (['#6b4029', '#5c3524', '#4d2b20', '#7a4c30', '#3f231d'].includes(p.at(x, y) ?? '') && Math.abs(x - 100) > 32 && !(x < 36 && y < 50)) p.ink('#24120f', (q) => q.ball(x, y, 2 + r() * 1.6, 1.6 + r(), '#c9beb0', '#988c80', '#665c56')); }
  // Packed earth around the nook.
  p.ink('#24120f', (q) => { for (let i = 0; i < 26; i += 1) { const a = (i / 26) * Math.PI * 2; q.ball(100 + Math.cos(a) * 27, 62 + Math.sin(a) * 21, 6.4, 5.6, '#e0aa70', '#b67c4a', '#80502f'); } q.oval(100, 62, 26, 20, '#b67c4a'); });
  const rim = nook(p, ['#f0c48a', '#c98f58', '#8f5c36'], '#2a1410', '#24120f');
  return { ground: p, rim };
}

/* 4. Up a giant tree at night, level with the moon. */
export function owlTree(): World {
  const p = new Paint();
  const r = rng('owl');
  p.bands(0, H, ['#14163c', '#1c2152', '#283069', '#37437f', '#4f5c96', '#7077a8'], 0.6);
  for (let i = 0; i < 90; i += 1) star(p, r() * W, r() * 92, i % 4 ? '#c9d0ff' : '#fff6cf', i % 7 === 0);
  p.oval(152, 34, 29, 29, '#5f6aa6'); p.oval(152, 34, 25, 25, '#fff0b8'); p.oval(150, 32, 22, 22, '#fff8dc');
  for (const [x, y, k] of [[160, 26, 5], [146, 42, 4], [163, 42, 3], [150, 22, 2.4]] as const) p.oval(x, y, k, k * 0.9, '#f5e2a0');
  // Treetops far below.
  for (const [y, c, hgt, s] of [[104, '#39497f', 20, 0], [114, '#2a3767', 22, 7], [124, '#1b254c', 20, 3]] as const) for (let x = -6 + s; x < W + 8; x += 13) { const h = hgt + r() * 9; for (let k = 0; k < 3; k += 1) p.poly([[x, y - h + k * 6], [x + 5 + k * 2, y - h + 12 + k * 7], [x - 5 - k * 2, y - h + 12 + k * 7]], c); p.rect(x - 8, y - 2, x + 8, H, c); }
  const bark = (x: number, y: number): string => {
    const g = Math.sin(x * 1.1 + Math.sin(y / 9) * 1.6);
    const base = x < 74 ? '#b08a78' : x > 124 ? '#4a3348' : '#7d5a5c';
    return g > 0.82 ? mix(base, '#2a1a34', 0.42) : g < -0.88 ? mix(base, '#e8c8a8', 0.28) : base;
  };
  p.ink('#170f26', (q) => {
    q.poly([[0, 80], [30, 83], [66, 78], [66, 90], [30, 93], [0, 89]], bark); q.poly([[132, 92], [166, 88], [200, 91], [200, 100], [166, 98], [132, 104]], bark);
    q.poly([[34, 93], [27, 106], [30, 107], [40, 92]], bark); q.poly([[172, 89], [184, 74], [187, 76], [179, 90]], bark);
    q.poly([[62, -2], [138, -2], [135, 30], [141, 62], [136, 100], [144, H], [56, H], [64, 100], [59, 62], [65, 30]], bark);
  });
  p.ink('#170f26', (q) => { q.oval(100, 62, 28, 22, '#5e4250'); q.oval(99.4, 61, 27, 21, '#c49c8c'); q.oval(100, 62, 24.4, 18.6, '#8a6468'); });
  const rim = nook(p, ['#e6c4a8', '#a88278', '#664858'], '#120a20', '#170f26', 4, true);
  // Leaves in moonlight, shelf fungus, a hanging lantern-moss, fireflies.
  const leaves = (cx: number, cy: number, n: number, sx: number, sy: number): void => { for (let i = 0; i < n; i += 1) { const x = cx + (r() - 0.5) * sx; const y = cy + (r() - 0.5) * sy; p.ink('#101a34', (q) => { q.poly([[x - 4.4, y], [x, y - 2.6], [x + 4.4, y], [x, y + 2.6]], (_, wy) => (wy < y ? '#8fc4a4' : '#4a8a80')); q.stroke([[x - 3, y], [x + 3, y]], 0.5, '#2f6468'); }); } };
  leaves(18, 74, 15, 40, 13); leaves(186, 70, 13, 30, 14); leaves(98, 3, 26, 110, 10); leaves(30, 108, 7, 16, 8);
  for (const [x, y, k] of [[63, 104, 8], [66, 113, 6], [137, 24, 6], [62, 40, 5]] as const) p.ink('#170f26', (q) => { q.ball(x, y, k, 2.8, '#ffe0a8', '#e89a5a', '#a85a4a'); q.rect(x - k + 1, y + 1.4, x + k - 1, y + 2.2, '#fff0d8'); });
  for (let i = 0; i < 17; i += 1) { const x = r() * W; const y = 40 + r() * 80; p.oval(x, y, 1.6, 1.6, '#a8b05a'); p.oval(x, y, 0.8, 0.8, '#fbffb0'); }
  return { ground: p, rim };
}

export type PondLook = { water: [string, string, string]; pad: Tones; petal: Tones; heart: Tones; small: Tones; ink: string; dark: string; extra: 'koi' | 'leaves' | 'stars' | 'rain' };
export const POND_DAY: PondLook = { water: ['#58c0b8', '#3fa6a6', '#2d8a94'], pad: ['#b4e070', '#6fb84a', '#3f8a44'], petal: ['#fff2f6', '#ffb3cf', '#e0709e'], heart: ['#fff3a8', '#ffcf4a', '#d9982a'], small: ['#ffffff', '#fff0f6', '#f0b8d0'], ink: '#153840', dark: '#5a2340', extra: 'koi' };

/* 5. Straight down onto a pond, with one enormous lotus. */
export function pond(look: PondLook = POND_DAY, seed = 'pond'): World {
  const p = new Paint();
  const r = rng(seed);
  const [wl, wb, wd] = look.water;
  for (let y = 0; y < H; y += 0.5) for (let x = 0; x < W; x += 0.5) {
    const n = Math.sin(x / 17 + Math.sin(y / 11) * 1.7) + Math.sin(y / 9 + x / 31);
    p.dot(x, y, n > 1.15 ? wl : n < -0.95 ? wd : wb);
  }
  const rings = (x: number, y: number, k: number, c: string): void => { for (let a = 0; a < Math.PI * 2; a += 0.02) for (const m of [1, 0.62]) if (Math.sin(a * 3 + x) > -0.5) p.dot(x + Math.cos(a) * k * m, y + Math.sin(a) * k * 0.62 * m, c); };
  rings(100, 64, 62, wl); rings(100, 64, 74, wl);
  if (look.extra === 'koi') for (const [x, y, a, c] of [[40, 40, 0.5, '#ff7a3c'], [158, 100, 3.6, '#fff4e6'], [150, 22, 2.6, '#ff7a3c']] as const) {
    const cx = Math.cos(a); const sy = Math.sin(a);
    p.stroke([[x + 1.5, y + 3], [x + 1.5 - cx * 15, y + 3 - sy * 15]], 6, wd, 1.4);
    p.stroke([[x, y], [x - cx * 7, y - sy * 7], [x - cx * 14, y - sy * 14 + 1.5]], 6, c, 1.4);
    p.poly([[x - cx * 13, y - sy * 13], [x - cx * 20 - sy * 4, y - sy * 20 + cx * 4], [x - cx * 17, y - sy * 17], [x - cx * 20 + sy * 4, y - sy * 20 - cx * 4]], mix(c, '#ffffff', 0.4));
    p.oval(x - cx * 4, y - sy * 4, 2, 1.8, c === '#fff4e6' ? '#ff7a3c' : '#fff4e6');
  }
  const padAt = (x: number, y: number, k: number, turn: number): void => {
    p.oval(x + 1.4, y + 2.6, k, k * 0.74, wd);
    p.ink(look.ink, (q) => {
      q.oval(x, y, k, k * 0.74, (dx, dy) => {
        const a = Math.atan2(dy, dx); const d = Math.hypot(dx, dy); let gap = Math.abs(a - turn); if (gap > Math.PI) gap = Math.PI * 2 - gap;
        if (gap < 0.2 && d > 0.12) return null;
        const vein = Math.abs(Math.sin((a - turn) * 4.5)) < 0.07 && d > 0.15;
        return vein ? look.pad[2] : d > 0.9 ? look.pad[2] : dx + dy < -0.62 ? look.pad[0] : look.pad[1];
      });
    });
  };
  for (const [x, y, k, t] of [[18, 20, 17, 0.6], [52, 10, 11, 2], [182, 26, 20, 2.6], [146, 8, 10, 1.4], [14, 68, 12, -0.4], [22, 106, 21, -0.9], [58, 118, 11, -1.6], [186, 78, 13, 3], [176, 112, 19, -2.4], [142, 119, 10, -1], [96, 122, 9, -2]] as const) padAt(x, y, k, t);
  const bloom = (x: number, y: number, k: number, t: Tones): void => p.ink(look.ink, (q) => {
    for (const [ring, n, len] of [[0, 9, 1], [1, 7, 0.66]] as const) for (let i = 0; i < n; i += 1) { const a = (i / n) * Math.PI * 2 + ring * 0.4; const L = k * len; const cx = Math.cos(a); const sy = Math.sin(a) * 0.76; q.poly([[x, y], [x + cx * L * 0.6 - sy * L * 0.34, y + sy * L * 0.6 + cx * L * 0.3], [x + cx * L, y + sy * L], [x + cx * L * 0.6 + sy * L * 0.34, y + sy * L * 0.6 - cx * L * 0.3]], i % 2 ? t[ring ? 0 : 1] : ring ? t[0] : t[2]); }
    q.oval(x, y, k * 0.24, k * 0.2, look.heart[1]);
  });
  bloom(26, 101, 8, look.small); bloom(184, 22, 8, look.petal); bloom(60, 116, 5, look.small); bloom(174, 110, 7, look.small);
  // The great lotus: three rings of petals, each its own outline.
  p.oval(102, 70, 58, 43, wd);
  const petal = (a: number, from: number, to: number, w: number, t: Tones): void => p.ink(look.ink, (q) => {
    const c = Math.cos(a); const s = Math.sin(a); const at = (d: number, o: number): Pt => [100 + (c * d - s * o), 62 + (s * d + c * o) * 0.78];
    const pts: Pt[] = [];
    for (let i = 0; i <= 12; i += 1) { const v = i / 12; pts.push(at(from + (to - from) * v, w * Math.sin(Math.PI * Math.min(1, v * 0.72 + 0.28)) * (v > 0.98 ? 0 : 1))); }
    for (let i = 12; i >= 0; i -= 1) { const v = i / 12; pts.push(at(from + (to - from) * v, -w * Math.sin(Math.PI * Math.min(1, v * 0.72 + 0.28)))); }
    q.poly(pts, (x, y) => { const d = Math.hypot(x - 100, (y - 62) / 0.78); const v = (d - from) / (to - from); return v > 0.8 ? t[2] : v > 0.52 ? t[1] : v > 0.44 && (Math.floor(x * 2) + Math.floor(y * 2)) % 2 ? t[1] : t[0]; });
    for (const o of [-0.35, 0, 0.35]) q.stroke([at(from + 6, w * o), at(to - 8, w * o * 0.7)], 0.5, mix(t[1], t[2], 0.35));
  });
  for (let i = 0; i < 12; i += 1) petal((i / 12) * Math.PI * 2 + 0.13, 14, 57, 11, [look.petal[1], look.petal[2], mix(look.petal[2], look.ink, 0.25)]);
  for (let i = 0; i < 11; i += 1) petal((i / 11) * Math.PI * 2, 12, 46, 10, look.petal);
  for (let i = 0; i < 9; i += 1) petal((i / 9) * Math.PI * 2 + 0.3, 10, 34, 9, [look.petal[0], mix(look.petal[0], look.petal[1], 0.5), look.petal[1]]);
  const rim = nook(p, look.heart, look.dark, look.ink, 3.6);
  for (let i = 0; i < 40; i += 1) { const a = Math.PI + (i / 40) * Math.PI; const x = 100 + Math.cos(a) * 21; const y = 62 + Math.sin(a) * 16; p.stroke([[x, y], [100 + Math.cos(a) * 23, 62 + Math.sin(a) * 18]], 0.6, look.heart[1]); p.oval(100 + Math.cos(a) * 23, 62 + Math.sin(a) * 18, 0.9, 0.9, look.heart[0]); }
  // What drifts on the water.
  if (look.extra === 'koi') for (const [x, y] of [[74, 14], [130, 112], [40, 60]] as Pt[]) { p.ink(look.ink, (q) => { q.stroke([[x, y], [x + 7, y + 2]], 1.3, '#3f7fd0'); for (const s of [-1, 1]) q.oval(x + 1.6 + s, y + 0.6 + s * 2.4, 1.2, 2.6, '#d8f4ff'); }); }
  if (look.extra === 'leaves') for (let i = 0; i < 38; i += 1) { const x = r() * W; const y = r() * H; if (Math.hypot(x - 100, (y - 62) * 1.3) < 50) continue; p.ink(look.ink, (q) => q.poly([[x - 3, y], [x, y - 1.8], [x + 3.4, y - 0.4], [x, y + 1.8]], ['#ff9a3c', '#e8503a', '#ffd04a'][i % 3] as string)); }
  if (look.extra === 'stars') for (let i = 0; i < 80; i += 1) { const x = r() * W; const y = r() * H; if ([wl, wb, wd].includes(p.at(x, y) ?? '')) star(p, x, y, '#f4f6ff', i % 3 === 0); }
  if (look.extra === 'rain') for (let i = 0; i < 26; i += 1) { const x = r() * W; const y = r() * H; if ([wl, wb, wd].includes(p.at(x, y) ?? '')) rings(x, y, 3 + r() * 5, mix(wl, '#ffffff', 0.6)); p.stroke([[r() * W, y - 10], [r() * W * 0 + x, y - 3]].map(([a, b], j) => [j ? x : x - 1.6, b] as Pt), 0.5, '#eaf6ff'); }
  return { ground: p, rim };
}

/* 6. The far north: aurora over a snow den. */
export function aurora(): World {
  const p = new Paint();
  const r = rng('aurora');
  p.bands(0, 84, ['#0f1a3f', '#152552', '#1d3466', '#28497c', '#3a6590']);
  for (let i = 0; i < 80; i += 1) star(p, r() * W, r() * 64, '#eaf2ff', i % 8 === 0);
  for (const [base, amp, len, c, c2, ph] of [[34, 7, 24, '#6ff0b0', '#3ac0b8', 0], [22, 5, 17, '#a8ffcf', '#c080f0', 2], [48, 5, 30, '#5fe0c8', '#6a80e8', 4]] as const) for (let x = 0; x < W; x += 0.5) {
    const foot = base + Math.sin(x / len + ph) * amp + Math.sin(x / 7) * 1.4; const tall = 20 + Math.sin(x / 5 + ph) * 5 + Math.sin(x / 2.3) * 3;
    for (let y = 0; y < tall; y += 0.5) { const t = y / tall; const here = p.at(x, foot - y); if (!here) continue; const k = (1 - t) * 0.8; const q = Math.round((k + ((x * 2 + y * 2) % 2 ? 0.05 : 0)) * 7) / 7; if (q > 0) p.dot(x, foot - y, mix(here, t < 0.4 ? c : c2, q)); }
  }
  // Peaks with lit faces.
  for (const [x, y, w, a, b] of [[22, 44, 40, '#8fb0d8', '#56709f'], [64, 54, 30, '#a0c0e2', '#6480ad'], [150, 50, 36, '#a0c0e2', '#6480ad'], [184, 40, 38, '#8fb0d8', '#56709f']] as const) {
    p.poly([[x, y], [x + w, 90], [x - w, 90]], (wx, wy) => (wx < x + Math.sin(wy / 3) * 2 + (wy - y) * 0.12 ? a : b));
    p.poly([[x, y], [x + 9, y + 11], [x + 4, y + 9], [x, y + 14], [x - 4, y + 9], [x - 9, y + 11]], '#f2f8ff');
  }
  p.poly([[0, 84], [40, 80], [90, 86], [140, 79], [200, 84], [200, H], [0, H]], '#cfe2f4');
  p.poly([[0, 98], [50, 92], [100, 99], [150, 93], [200, 99], [200, H], [0, H]], '#e4f0fb');
  p.poly([[0, 116], [60, 110], [120, 117], [200, 109], [200, H], [0, H]], '#f6fbff');
  p.glow((x, y) => (y > 82 && Math.sin(x / 13 + y / 5) > 0.62 ? 0.35 : 0), '#b4f0dc');
  // A frozen pool with a lit edge, small firs under snow.
  p.ink('#5a86b0', (q) => { q.oval(158, 113, 26, 7, '#8fd0e8'); q.oval(155, 112, 17, 3.6, '#c4f0f4'); q.stroke([[146, 110], [156, 115], [170, 112]], 0.5, '#f6fbff'); });
  for (const [x, y, k] of [[16, 102, 1.1], [32, 96, 0.8], [186, 98, 1], [172, 92, 0.7], [44, 118, 0.9]] as const) p.ink('#152440', (q) => { q.rect(x - k, y - 3, x + k, y + 2, '#5c4660'); for (let i = 0; i < 3; i += 1) { const t = y - 25 * k + i * 7 * k; const w = (6 + i * 2.4) * k; q.poly([[x, t], [x + w, t + 10 * k], [x - w, t + 10 * k]], (wx, wy) => (wy < t + 4 * k + Math.sin(wx * 2) ? '#f6fbff' : wx < x ? '#4a8a8c' : '#2f6070')); } });
  p.ink('#2c4470', (q) => { q.ball(100, 66, 45, 31, '#ffffff', '#e8f2fc', '#a8c4e4'); q.oval(56, 91, 13, 6, '#e8f2fc'); q.oval(144, 91, 13, 6, '#a8c4e4'); q.oval(100, 92, 44, 7, '#d4e4f5'); });
  for (const [y, k] of [[42, 26], [54, 37], [68, 42], [82, 42]] as const) for (let x = 100 - k; x < 100 + k; x += 0.5) if (Math.hypot((x - 100) / 25, (y - 62) / 20) > 1) p.dot(x, y + ((x - 100) ** 2) / 340, '#a8c4e4');
  for (const [x, y] of [[92, 38], [112, 38], [78, 48], [124, 49], [66, 62], [72, 76], [130, 63], [134, 77], [86, 48]] as Pt[]) p.stroke([[x, y], [x, y + 9]], 0.6, '#a8c4e4');
  p.ink('#2c4470', (q) => { for (let i = 0; i < 20; i += 1) { const a = Math.PI + (i / 19) * Math.PI; q.ball(100 + Math.cos(a) * 24, 62 + Math.sin(a) * 18.5, 4.6, 4, '#ffffff', '#d8e8f8', '#94b4da'); } });
  const rim = nook(p, ['#ffffff', '#eef6ff', '#a8c4e4'], '#152a55', '#2c4470', 4.6);
  for (const [x, l] of [[88, 6], [93, 4], [98, 7], [104, 4.4], [110, 6]] as const) p.poly([[x - 1.6, 47.5], [x + 1.6, 47.5], [x, 47.5 + l]], (wx) => (wx < x ? '#ffffff' : '#a8dcf4'));
  for (let i = 0; i < 70; i += 1) { const x = r() * W; const y = r() * H; p.dot(x, y, '#ffffff'); if (i % 4 === 0) p.oval(x, y, 0.9, 0.9, '#ffffff'); }
  for (let i = 0; i < 6; i += 1) p.oval(70 - i * 5 + (i % 2) * 2, 104 + i * 4, 1.5, 1, '#a8c4e4');
  return { ground: p, rim };
}

/* 7. A volcano's foot: basalt, lava and hot blue pools. */
export function volcano(): World {
  const p = new Paint();
  const r = rng('volcano');
  p.bands(0, 76, ['#3a1c3c', '#5c2444', '#8a3048', '#c04a42', '#ec7a40', '#ffb45a'], 1);
  for (const [x, y, k] of [[88, 9, 11], [102, 5, 14], [120, 10, 12], [136, 5, 10], [74, 4, 9], [150, 11, 8]] as const) { p.oval(x, y, k, k * 0.6, '#4a2844'); p.oval(x - 2, y - 1.4, k * 0.7, k * 0.36, '#6a3a52'); }
  p.poly([[50, 76], [88, 20], [95, 18], [104, 20], [112, 18], [150, 76]], (x, y) => (x < 92 - (y - 20) * 0.35 ? '#7a4458' : x > 110 + (y - 20) * 0.3 ? '#33182e' : '#522a42'));
  p.poly([[89, 20], [95, 18], [104, 20], [111, 18], [106, 26], [100, 24], [94, 27]], '#ffd24a');
  p.stroke([[95, 22], [90, 34], [80, 46], [70, 60], [62, 74]], 3, '#ff7a2c', 5); p.stroke([[95, 22], [90, 34], [80, 46], [70, 60], [62, 74]], 1, '#ffe06a', 2);
  p.stroke([[106, 22], [114, 40], [126, 56], [138, 74]], 2.4, '#ff7a2c', 5); p.stroke([[106, 22], [114, 40], [126, 56], [138, 74]], 0.8, '#ffe06a', 2);
  for (const [x, h] of [[8, 34], [16, 26], [24, 18], [176, 20], [185, 30], [194, 38]] as const) p.ink('#170c1a', (q) => { q.rect(x - 4, 78 - h, x + 4, 82, '#5c4a60'); q.rect(x - 4, 78 - h, x - 2, 82, '#8a7488'); q.rect(x + 2, 78 - h, x + 4, 82, '#3a2a40'); q.oval(x, 78 - h, 4, 1.6, '#a890a0'); for (let y = 84 - h; y < 80; y += 7) q.rect(x - 4, y, x + 4, y + 0.5, '#3a2a40'); });
  // Ground of cracked plates, lava between them.
  p.rect(0, 74, W, H, '#ff8a30');
  for (let y = 74; y < H; y += 0.5) for (let x = 0; x < W; x += 0.5) if (Math.sin(x / 5) + Math.sin(y / 3 + x / 9) > 1.1) p.dot(x, y, '#ffd24a');
  for (let row = 0; row < 7; row += 1) for (let col = -1; col < 14; col += 1) {
    const cx = col * 16 + (row % 2) * 8 + r() * 3; const cy = 78 + row * 8.4; const k = 8.4 + r() * 0.8; const n = 6; const pts: Pt[] = [];
    for (let i = 0; i < n; i += 1) { const a = (i / n) * Math.PI * 2 + 0.5; pts.push([cx + Math.cos(a) * k * (0.9 + r() * 0.16), cy + Math.sin(a) * k * 0.56 * (0.9 + r() * 0.16)]); }
    p.poly(pts, '#201222'); p.poly(pts.map(([x, y]) => [cx + (x - cx) * 0.93, cy + (y - cy) * 0.86 - 0.5] as Pt), (x, y) => ((x - cx) + (y - cy) * 2 < -7 ? '#7a6078' : (x - cx) + (y - cy) * 2 > 7 ? '#3a2438' : '#543c54'));
  }
  // Hot pools and steam.
  for (const [x, y, k] of [[34, 104, 20], [168, 110, 21], [150, 88, 9]] as const) { p.ink('#170c1a', (q) => { q.oval(x, y, k + 2.4, (k + 2.4) * 0.42, '#f0c890'); q.oval(x, y, k + 0.6, k * 0.42, '#f29a4a'); q.oval(x, y + 0.4, k - 1, (k - 1) * 0.4, '#5fe0c8'); q.oval(x, y + 0.8, k * 0.7, k * 0.26, '#2fb0c8'); q.oval(x - k * 0.3, y - 1, k * 0.3, 0.9, '#eafff4'); }); for (let i = 0; i < 4; i += 1) p.stroke(wavy(x - k * 0.5 + i * k * 0.34, y - 20 - r() * 7, y - 4, 1.6, 3, i), 1.2, '#e8c8c4', 0.5); }
  // The vent.
  p.ink('#170c1a', (q) => {
    q.poly([[52, 94], [62, 70], [70, 48], [80, 36], [92, 40], [101, 32], [112, 39], [122, 37], [132, 52], [138, 72], [149, 94]], (x, y) => { const f = Math.sin(x / 4 + Math.floor(y / 7) * 2) ; return x + y * 0.4 < 98 ? (f > 0.4 ? '#a08aa4' : '#7f6884') : x - y * 0.25 > 112 ? (f > 0.2 ? '#33203a' : '#442c48') : f > 0.6 ? '#6f5674' : '#5a425e'; });
  });
  for (const line of [[[74, 90], [78, 78], [70, 66], [76, 54], [74, 47]], [[126, 90], [124, 80], [132, 68], [126, 56]], [[101, 34], [98, 40], [103, 44]]] as Pt[][]) { p.stroke(line, 2, '#ff7a2c', 1); p.stroke(line, 0.7, '#ffe06a', 0.5); }
  p.ink('#170c1a', (q) => { q.poly([[73, 66], [77, 50], [88, 42], [101, 39], [114, 43], [124, 51], [127, 66], [120, 80], [80, 80]], (x, y) => (x + y < 146 ? '#b8a0b8' : x - y > 60 ? '#3a2440' : '#7a5f80')); });
  const rim = nook(p, ['#ffd98a', '#f28a3c', '#a83c34'], '#2a0c1e', '#170c1a', 4, true);
  p.glow((x, y) => { const d = Math.hypot((x - 100) / 20, (y - 72) / 14); return d < 1 && p.at(x, y) !== null && y > 62 ? (1 - d) * 0.5 : 0; }, '#ff7a2c');
  for (let i = 0; i < 44; i += 1) { const x = r() * W; const y = r() * 104; p.dot(x, y, i % 3 ? '#ffb45a' : '#fff0a0'); if (i % 4 === 0) p.dot(x + 0.5, y, '#ff7a2c'); }
  // Fire lilies that like the heat.
  for (const [x, y] of [[62, 114], [70, 120], [128, 118], [12, 122], [190, 92]] as Pt[]) p.ink('#170c1a', (q) => { q.stroke([[x, y + 6], [x, y]], 1, '#7fa85a'); q.poly([[x, y + 1], [x - 4, y - 4], [x - 1.4, y - 2.6], [x, y - 6], [x + 1.4, y - 2.6], [x + 4, y - 4]], '#ff5a4a'); q.dot(x, y - 1.6, '#ffe06a'); });
  return { ground: p, rim };
}

/* 8. Inside the hive: a wall of wax, half of it lit with honey. */
export function hive(): World {
  const p = new Paint();
  const r = rng('hive');
  p.rect(0, 0, W, H, '#7a3f14');
  const hex = (cx: number, cy: number, k: number): Pt[] => Array.from({ length: 6 }, (_, i) => { const a = (i * Math.PI) / 3 + Math.PI / 6; return [cx + Math.cos(a) * k, cy + Math.sin(a) * k] as Pt; });
  const k = 10.4; const dx = k * 1.79; const dy = k * 1.56;
  for (let row = -1; row < 10; row += 1) for (let col = -1; col < 13; col += 1) {
    const cx = col * dx + (Math.abs(row) % 2) * (dx / 2) + 5; const cy = row * dy + 1; const roll = r(); const far = Math.hypot(cx - 100, (cy - 62) * 1.2) / 120;
    p.poly(hex(cx, cy, k + 0.4), '#f7c860'); p.poly(hex(cx + 0.5, cy + 0.6, k - 0.5), '#c47a24');
    const dim = (c: string): string => mix(c, '#7a2f10', Math.max(0, Math.round((far - 0.25) * 5) / 5) * 0.6);
    if (roll < 0.36) { p.poly(hex(cx, cy, k - 1.8), dim('#f5a524')); p.poly(hex(cx, cy + 1.8, k - 3.6), dim('#ffc247')); p.oval(cx - 3, cy - 3.4, 2.2, 1.2, dim('#fff3c0')); p.dot(cx + 3, cy + 3, '#fff3c0'); }
    else if (roll < 0.6) { p.poly(hex(cx, cy, k - 1.6), dim('#f2d79a')); p.poly(hex(cx - 0.6, cy - 0.8, k - 3.4), dim('#fbe9bd')); for (let i = 0; i < 6; i += 1) p.dot(cx - 5 + r() * 10, cy - 4 + r() * 8, dim('#d9b06a')); }
    else if (roll < 0.7) { p.poly(hex(cx, cy, k - 1.8), dim('#8a4a16')); for (let i = 0; i < 9; i += 1) p.oval(cx - 4 + r() * 8, cy - 1 + r() * 6, 1.5, 1.4, dim(['#ff9a5a', '#ffe27a', '#e87aa8'][i % 3] as string)); }
    else { p.poly(hex(cx, cy, k - 1.8), dim('#6a3210')); p.poly(hex(cx + 1, cy + 1.4, k - 3.8), dim('#8f4c18')); }
  }
  // Honey runs down in long drips.
  for (const [x, y, l, w] of [[18, -2, 46, 7], [34, -2, 24, 5], [52, -2, 15, 6], [150, -2, 20, 6], [168, -2, 52, 8], [186, -2, 30, 5], [118, -2, 11, 5], [82, -2, 9, 4]] as const) p.ink('#7a3408', (q) => { q.poly([[x - w * 1.6, y], [x + w * 1.6, y], [x + w * 0.5, y + 8], [x - w * 0.5, y + 8]], '#ffb52e'); q.stroke([[x, y], [x, y + l]], w * 0.9, '#ffb52e'); q.ball(x, y + l, w * 0.72, w * 0.86, '#fff0a8', '#ffb52e', '#e08414'); q.rect(x - w * 0.28, y + 4, x - w * 0.1, y + l - 1, '#fff0a8'); });
  // A big royal cell holds the nook.
  p.ink('#5a2a0c', (q) => { q.poly(hex(100, 62, 42), '#e8a83c'); q.poly(hex(99, 61, 40), '#ffd978'); q.poly(hex(100.6, 62.8, 36), '#d18a2a'); q.poly(hex(100, 62, 34.4), '#f7bf50'); });
  for (let i = 0; i < 6; i += 1) { const a = (i * Math.PI) / 3 + Math.PI / 6; const x = 100 + Math.cos(a) * 38; const y = 62 + Math.sin(a) * 38; p.ink('#5a2a0c', (q) => q.ball(x, y, 4.4, 4.2, '#fff6cc', '#ffd978', '#c98a2c')); }
  const rim = nook(p, ['#fff6cc', '#ffcf5c', '#c9822a'], '#4a1c08', '#5a2a0c', 4.4, true);
  // Clover blossoms carried in, and a pool of honey.
  p.ink('#7a3408', (q) => { q.poly([[0, 118], [24, 115], [50, 118], [80, 116], [120, 119], [160, 115], [200, 118], [200, H], [0, H]], '#ffab22'); }); for (let x = 0; x < W; x += 0.5) if (Math.sin(x / 8) > -0.3) p.dot(x, 119.5 + Math.sin(x / 12) * 1.4, '#fff0a8');
  for (const [x, y, c] of [[60, 111, '#f59ad0'], [70, 115, '#ffffff'], [134, 113, '#c49af5'], [143, 116, '#f59ad0'], [26, 114, '#ffffff'], [178, 114, '#ffffff']] as const) p.ink('#5a2a0c', (q) => { for (let i = 0; i < 7; i += 1) { const a = (i / 7) * Math.PI * 2; q.oval(x + Math.cos(a) * 3.6, y + Math.sin(a) * 2.9, 2.2, 1.9, i % 2 ? c : mix(c, '#d06a9a', 0.22)); } q.oval(x, y, 1.9, 1.7, '#ffd23f'); });
  for (const [x, y, s] of [[44, 58, 1], [158, 74, -1], [150, 34, -1]] as const) p.ink('#3a1c0c', (q) => { q.oval(x - s, y - 3.2, 2.4, 2.8, '#eafaff'); q.oval(x + s * 1.4, y - 2.8, 1.8, 2.2, '#eafaff'); q.oval(x, y, 4, 2.8, '#ffd23f'); q.rect(x - 1, y - 2.6, x, y + 2.6, '#3a2418'); q.rect(x + 1.4, y - 2.4, x + 2.2, y + 2.4, '#3a2418'); q.dot(x + s * 3, y - 0.6, '#1d1a24'); });
  return { ground: p, rim };
}

/* 9. A deep cave: glow-worms above, a still lake below. */
export function cave(): World {
  const p = new Paint();
  const r = rng('cave');
  p.bands(0, 92, ['#1a1036', '#241748', '#30205c', '#3c2b70'], 3);
  for (const [x, w, y] of [[20, 26, 88], [62, 30, 84], [142, 32, 86], [184, 28, 90]] as const) p.poly([[x - w, 92], [x - w * 0.6, y - 26], [x - 4, y - 44], [x + 6, y - 36], [x + w * 0.7, y - 20], [x + w, 92]], '#2a1c54');
  p.glow((x, y) => Math.max(0, 0.42 - Math.hypot((x - 100) / 150, (y - 58) / 90)), '#6a5ae0');
  // Glow-worm threads.
  for (let i = 0; i < 34; i += 1) { const x = 4 + r() * 192; const l = 8 + r() * 28; for (let y = 6; y < 6 + l; y += 1) p.dot(x, y, '#4a78b0'); for (let y = 10; y < 6 + l; y += 4) { p.dot(x, y, '#a8f8ff'); } p.oval(x + 0.2, 6 + l, 1, 1, '#c8fffb'); }
  p.ink('#0e0822', (q) => { for (const [x, w, l] of [[6, 10, 40], [22, 8, 24], [38, 7, 34], [54, 6, 16], [72, 6, 21], [128, 6, 18], [146, 7, 30], [163, 8, 20], [180, 9, 38], [196, 9, 26], [92, 5, 10], [110, 6, 12]] as const) q.poly([[x - w, -2], [x + w, -2], [x + w * 0.35, l * 0.5], [x, l], [x - w * 0.4, l * 0.5]], (wx, wy) => (wx < x - w * 0.2 * (1 - wy / l) ? '#7a62a8' : wx > x + w * 0.3 * (1 - wy / l) ? '#33225c' : '#523c84')); });
  // The lake mirrors the lights.
  p.bands(90, H, ['#2f6aa0', '#245088', '#1c3a70', '#162a58']);
  for (let i = 0; i < 70; i += 1) { const x = r() * W; const y = 93 + r() * 34; p.rect(x, y, x + 3 + r() * 8, y + 0.5, i % 3 ? '#4f9ac8' : '#a8f0f4'); }
  for (const [x0, x1, y] of [[0, 46, 98], [158, 200, 100]] as const) p.ink('#0e0822', (q) => { q.poly([[x0, y - 7], [x0 + 10, y - 9], [x1 - 8, y - 6], [x1, y + 2], [x1 - 6, y + 12], [x0, y + 16]], '#46346e'); q.poly([[x0, y - 7], [x0 + 10, y - 9], [x1 - 8, y - 6], [x1 - 6, y - 1], [x0, y]], '#6f5a9c'); });
  const shroom = (x: number, y: number, k: number, c: Tones): void => { p.glow((wx, wy) => Math.max(0, 0.55 - Math.hypot(wx - x, wy - (y - 9 * k)) / (17 * k)), c[1]); p.ink('#0e0822', (q) => { q.poly([[x - 1.6 * k, y - 8 * k], [x + 1.6 * k, y - 8 * k], [x + 2.2 * k, y], [x - 2.2 * k, y]], '#d8f4f0'); q.oval(x, y - 9 * k, 8 * k, 6 * k, (_, dy) => (dy > 0.3 ? null : dy < -0.55 ? c[0] : c[1])); q.rect(x - 7.4 * k, y - 8 * k, x + 7.4 * k, y - 7 * k, c[2]); }); for (const [dx, dy, s] of [[-3, -11, 1], [2, -12, 1.2], [5, -9.6, 0.8]] as const) p.oval(x + dx * k, y + dy * k, s * k, s * k * 0.8, CREAM); };
  shroom(14, 96, 1.5, ['#d0fff4', '#5ff0d8', '#2a9aa0']); shroom(32, 99, 0.95, ['#ffd8f8', '#f080e0', '#9a409a']); shroom(186, 98, 1.6, ['#ffd8f8', '#f080e0', '#9a409a']); shroom(168, 102, 1, ['#d0fff4', '#5ff0d8', '#2a9aa0']); shroom(6, 110, 0.8, ['#d0fff4', '#5ff0d8', '#2a9aa0']); shroom(194, 114, 0.8, ['#d0fff4', '#5ff0d8', '#2a9aa0']);
  // A geode, split open on a stone island.
  p.ink('#0e0822', (q) => { q.oval(100, 98, 58, 12, '#46346e'); q.oval(98, 95, 54, 9, '#6f5a9c'); });
  p.ink('#0e0822', (q) => { const pts: Pt[] = []; for (let i = 0; i < 18; i += 1) { const a = (i / 18) * Math.PI * 2; const m = 1 + (i % 2 ? 0.05 : -0.03) + (i % 5 === 0 ? 0.06 : 0); pts.push([100 + Math.cos(a) * 45 * m, 62 + Math.sin(a) * 36 * m]); } q.poly(pts, (x, y) => (x + y < 134 ? '#a89cb8' : x + y > 186 ? '#4a3e62' : '#786a8e')); q.oval(100, 62, 37, 29, '#f4e6ff'); q.oval(100, 62, 35.4, 27.4, '#c79af5'); });
  p.fleck(['#a89cb8', '#786a8e', '#4a3e62'], '#5c4e74', 160, r, [[0, 0], [1, 0]]);
  for (let ring = 0; ring < 2; ring += 1) for (let i = 0; i < 26; i += 1) { const a = (i / 26) * Math.PI * 2 + ring * 0.12; const o = ring ? 29 : 35; const n = ring ? 18 : 25; const c = Math.cos(a); const s = Math.sin(a) * 0.78; const w = 3; const tip: Pt = [100 + c * n, 62 + s * n]; p.poly([[100 + c * o - s * w, 62 + s * o + c * w], tip, [100 + c * o, 62 + s * o]], ring ? '#ffe8ff' : '#e6c4ff'); p.poly([[100 + c * o, 62 + s * o], tip, [100 + c * o + s * w, 62 + s * o - c * w]], ring ? '#a45ae0' : '#7a3ab8'); }
  const rim = nook(p, ['#ffeaff', '#cf9af8', '#7a3ab8'], '#1e0a3c', '#0e0822', 3.4, true);
  for (const [x, y] of [[72, 42], [128, 44], [134, 70], [66, 68], [100, 34]] as Pt[]) { star(p, x, y, '#ffffff', true); p.stroke([[x - 2, y], [x + 2, y]], 0.5, '#ffffff'); p.stroke([[x, y - 2], [x, y + 2]], 0.5, '#ffffff'); }
  return { ground: p, rim };
}

/* 10. Red canyon at sundown. */
export function canyon(): World {
  const p = new Paint();
  p.bands(0, 74, ['#3f4f9a', '#7a62a8', '#c878a0', '#f59a80', '#ffbf78', '#ffe09a'], 0.5);
  p.oval(132, 56, 19, 19, '#ffd98a'); p.oval(132, 56, 16, 16, '#fff4c8');
  for (const [x, y, l] of [[20, 14, 34], [64, 8, 24], [120, 18, 30], [160, 10, 26], [176, 28, 20]] as const) { p.oval(x, y, l / 2, 1.4, '#f5b0b0'); p.oval(x + 5, y + 1.6, l / 3, 1, '#ffd0b8'); }
  const strata = (tones: readonly string[], off: number) => (x: number, y: number): string => tones[Math.floor(((y + off + Math.sin(x / 11) * 0.9) / 4) % tones.length + tones.length) % tones.length] as string;
  const far = strata(['#c97a92', '#d98a94', '#bf6c8a'], 0); p.poly([[0, 58], [18, 56], [22, 44], [46, 43], [50, 57], [86, 60], [92, 50], [106, 49], [110, 60], [200, 62], [200, 94], [0, 94]], far);
  const mid = strata(['#d8644a', '#ec8456', '#c4503f', '#f5a468', '#b84438'], 2);
  p.ink('#4a1a24', (q) => { q.poly([[-2, 22], [28, 20], [33, 34], [30, 50], [40, 58], [42, 92], [-2, 92]], mid); q.poly([[202, 14], [170, 16], [166, 30], [170, 48], [159, 58], [156, 92], [202, 92]], mid); q.poly([[52, 60], [55, 40], [60, 39], [62, 60], [66, 92], [48, 92]], mid); });
  p.poly([[0, 88], [50, 84], [100, 90], [150, 84], [200, 88], [200, H], [0, H]], '#f0b070');
  p.poly([[0, 104], [40, 98], [90, 106], [150, 100], [200, 106], [200, H], [0, H]], '#f8c684');
  for (let i = 0; i < 8; i += 1) for (let x = 0; x < W; x += 0.5) if ((x + i * 17) % 46 < 34) p.dot(x, 108 + i * 2.8 + Math.sin(x / 13 + i) * 1.4, '#dd9558');
  // A wind-cut arch, striped like the walls.
  p.ink('#4a1a24', (q) => { q.poly([[46, 94], [52, 70], [60, 48], [70, 38], [82, 30], [100, 27], [120, 29], [133, 36], [142, 50], [148, 70], [154, 94]], (x, y) => { const c = strata(['#ffb878', '#f28a58', '#e8704c', '#ffd098', '#d9583f'], 0)(x, y + ((x - 100) ** 2) / 170); return x > 134 - (94 - y) * 0.1 ? mix(c, '#5a1a34', 0.32) : x < 64 ? mix(c, '#fff0c8', 0.3) : c; }); });
  p.ink('#4a1a24', (q) => { q.oval(100, 62, 26, 20.4, '#c05a44'); q.oval(99.4, 61.2, 25, 19.4, '#ffd8a4'); q.oval(100.4, 62.4, 23.4, 17.6, '#e8804f'); });
  const rim = nook(p, ['#ffe6bc', '#f8b87a', '#cc7048'], '#3f1226', '#4a1a24', 4, true);
  const cactus = (x: number, y: number, k: number): void => p.ink('#1f2a2a', (q) => { const t: Tones = ['#a8d07a', '#5fa066', '#357058']; const limb = (pts: Pt[], w: number): void => { q.stroke(pts, w, t[1]); q.stroke(pts.map(([a, b]) => [a - w * 0.28, b] as Pt), w * 0.25, t[0]); q.stroke(pts.map(([a, b]) => [a + w * 0.3, b] as Pt), w * 0.25, t[2]); }; limb([[x - 8 * k, y - 18 * k], [x - 8 * k, y - 12 * k], [x, y - 10 * k]], 4 * k); limb([[x + 8 * k, y - 23 * k], [x + 8 * k, y - 16 * k], [x, y - 14 * k]], 4 * k); limb([[x, y], [x, y - 30 * k]], 6 * k); for (const [dx, dy] of [[0, -33], [-8, -20], [8, -25]] as Pt[]) q.oval(x + dx * k, y + dy * k, 2 * k, 1.5 * k, '#ff6a9a'); });
  cactus(22, 110, 1.1); cactus(180, 106, 0.95); cactus(164, 116, 0.55);
  for (const [x, y, k] of [[40, 116, 5], [140, 118, 6], [148, 120, 3.6], [6, 120, 4], [58, 100, 3]] as const) p.ink('#4a1a24', (q) => q.ball(x, y, k, k * 0.66, '#ffd098', '#e8804f', '#a8443c'));
  for (const [x, y] of [[66, 118], [126, 108], [192, 122]] as Pt[]) p.ink('#1f2a2a', (q) => { for (let i = 0; i < 7; i += 1) { const a = Math.PI + (i * Math.PI) / 6; q.stroke([[x, y], [x + Math.cos(a) * 6, y + Math.sin(a) * 6]], 1.8, i % 2 ? '#7fc0a0' : '#4f9484', 0.6); } });
  p.stroke([[76, 20], [80, 22], [84, 20]], 0.7, '#4a2a4a'); p.stroke([[90, 14], [93, 15.6], [96, 14]], 0.6, '#4a2a4a');
  return { ground: p, rim };
}

/* 11. Harvest: rows running to the hills, and one huge pumpkin. */
export function harvest(): World {
  const p = new Paint();
  const r = rng('harvest');
  p.bands(0, 46, ['#8fd0e4', '#b4e0e0', '#dcecd4', '#fbeec0'], 0.4);
  for (const [x, y, k] of [[28, 13, 9], [40, 11, 7], [164, 9, 10], [178, 12, 7]] as const) { p.oval(x, y, k, k * 0.5, '#ffffff'); p.oval(x, y + 1.6, k * 1.3, k * 0.24, '#f4faf4'); }
  p.poly([[0, 40], [40, 31], [90, 40], [140, 30], [200, 39], [200, 60], [0, 60]], '#a8bc6a'); p.poly([[0, 47], [60, 40], [120, 47], [200, 41], [200, 60], [0, 60]], '#c9a84a');
  for (let i = 0; i < 24; i += 1) { const x = i * 9 + r() * 5; p.ball(x, 45 + Math.sin(i) * 2, 4.4, 4, ['#ffb84a', '#f08040', '#d8b04a'][i % 3] as string, ['#e88a2c', '#cc5630', '#a8903a'][i % 3] as string, '#8a3a24'); }
  // Furrows drawn toward one far point.
  for (let y = 50; y < H; y += 0.5) for (let x = 0; x < W; x += 0.5) { const t = (y - 44) / 30; const u = (x - 100) / t; const m = ((u % 12) + 12) % 12; p.dot(x, y, m < 4.4 ? '#8a4f2c' : m < 5.4 ? '#6b3a22' : m < 9.6 ? '#b8763c' : '#d29550'); }
  p.fleck(['#b8763c', '#d29550'], '#8fae3a', 260, r, [[0, 0], [0, -1], [1, -2]], [0, 56, W, H]); p.fleck(['#8a4f2c'], '#a8683a', 160, r, [[0, 0], [1, 0]], [0, 56, W, H]);
  // Wheat and corn frame the sides.
  const corn = (x: number, y: number, k: number): void => p.ink('#2c2412', (q) => { q.stroke([[x, y], [x, y - 44 * k]], 2 * k, '#a8a040'); for (let i = 0; i < 5; i += 1) { const s = i % 2 ? 1 : -1; const b = y - (6 + i * 7.4) * k; q.poly([[x, b], [x + s * 6 * k, b - 7 * k], [x + s * 12 * k, b - 3 * k], [x + s * 6 * k, b - 4 * k], [x, b + 2.4 * k]], i % 2 ? '#c4b84a' : '#8fa03c'); } q.ball(x + 2.6 * k, y - 25 * k, 2.4 * k, 5 * k, '#fff0a0', '#ffcf3f', '#d08a24'); for (const s of [-1, 0, 1]) q.stroke([[x, y - 43 * k], [x + s * 3 * k, y - 51 * k]], 0.8, '#e0c070'); });
  corn(10, 92, 1); corn(24, 84, 0.85); corn(190, 92, 1); corn(177, 84, 0.85); corn(2, 112, 1.1); corn(198, 114, 1.1);
  // The pumpkin.
  p.ink('#3a1810', (q) => { for (const [dx, w, c] of [[-40, 14, 2], [40, 14, 2], [-28, 18, 1], [28, 18, 1], [-13, 18, 0], [13, 18, 0], [0, 16, 0]] as const) { q.oval(100 + dx, 65, w + 0.6, 32.6 - Math.abs(dx) * 0.12, '#a83c1c'); q.oval(100 + dx, 65, w, 32 - Math.abs(dx) * 0.12, (x, y) => (dx > 20 && x > 0 ? '#c4501e' : x + y > 0.95 ? '#cf5c20' : x + y < -0.8 ? '#ffc060' : c === 0 ? '#f8922c' : '#ee8226')); } q.poly([[94, 35], [96, 22], [90, 14], [97, 12], [104, 20], [107, 35]], (x) => (x < 98 ? '#a8c060' : '#6f8a3c')); });
  p.ink('#1f2a14', (q) => { for (const pts of [[[104, 30], [122, 24], [134, 31], [146, 25]], [[94, 31], [76, 26], [66, 33]]] as Pt[][]) q.stroke(pts, 1.6, '#6f9a3c'); for (const [x, y, k] of [[128, 24, 9], [146, 28, 7], [72, 27, 9], [58, 34, 6]] as const) { q.poly([[x - k, y], [x - k * 0.5, y - k * 0.7], [x, y - k * 0.4], [x + k * 0.5, y - k * 0.7], [x + k, y], [x + k * 0.4, y + k * 0.6], [x, y + k * 0.8], [x - k * 0.4, y + k * 0.6]], (wx, wy) => (wx + wy < x + y ? '#9fd05a' : '#5f9a3c')); q.stroke([[x - k * 0.6, y], [x + k * 0.6, y]], 0.5, '#3f7030'); } });
  p.ink('#3a1810', (q) => { q.oval(100, 62, 24.6, 19, '#ffcf78'); q.oval(99.6, 61.4, 23.4, 17.8, '#fff0b8'); });
  const rim = nook(p, ['#fff0b8', '#ffc968', '#d98a38'], '#4a1a10', '#3a1810', 3.4, true);
  for (const [x, y, k] of [[40, 108, 1.25], [57, 116, 0.8], [158, 110, 1.2], [142, 119, 0.7], [26, 121, 0.7], [178, 122, 0.8]] as const) p.ink('#3a1810', (q) => { const g = k === 0.8; for (const dx of [-5, 5, 0]) { q.oval(x + dx * k, y, 6.4 * k, 6 * k, g ? '#a8a05a' : '#b84a1c'); q.oval(x + dx * k, y, 5.8 * k, 5.6 * k, (a, b) => (a + b < -0.7 ? (g ? '#fbf4d0' : '#ffc060') : a + b > 0.9 ? (g ? '#c4bc84' : '#cf5c20') : g ? '#ece4b4' : '#f8922c')); } q.stroke([[x, y - 5 * k], [x + 1.4 * k, y - 9 * k]], 2 * k, '#7f9a3c'); });
  for (let i = 0; i < 18; i += 1) { const x = r() * W; const y = 6 + r() * 114; if (Math.abs(x - 100) < 52 && y > 28 && y < 98) continue; p.ink('#5a2414', (q) => q.poly([[x - 2.6, y], [x, y - 1.6], [x + 3, y - 0.4], [x, y + 1.6]], ['#e8503a', '#ffb02c', '#f07a2c'][i % 3] as string)); }
  return { ground: p, rim };
}

/* 12. Behind a jungle waterfall. */
export function falls(): World {
  const p = new Paint();
  const r = rng('falls');
  p.bands(0, 30, ['#c8f0d0', '#a0dcb8', '#74c49c']);
  for (let i = 0; i < 18; i += 1) p.ball(i * 12 + r() * 6, 14 + r() * 8, 11, 9, '#7fd08a', '#4aa474', '#2c7a62');
  const rock = (x: number, y: number): string => { const n = Math.sin(x / 6 + Math.floor(y / 8) * 1.9) + Math.sin(y / 4.2 + x / 17); return n > 1.05 ? '#7f9a92' : n < -0.95 ? '#2f4f52' : '#4f6f6e'; };
  p.poly([[0, 24], [60, 19], [100, 23], [150, 18], [200, 24], [200, 104], [0, 104]], rock);
  // Two great curtains of water.
  const fall = (x0: number, x1: number, y0: number, y1: number): void => { for (let x = x0; x < x1; x += 0.5) { const h = Math.sin(x * 2.1) + Math.sin(x * 0.83 + 2); const edge = Math.min(x - x0, x1 - x); for (let y = y0 + Math.sin(x / 5); y < y1; y += 0.5) { const v = h + Math.sin(y / 7 + x * 1.7) * 0.9; p.dot(x, y, edge < 1 ? '#e8fcff' : v > 1.2 ? '#ffffff' : v > 0.2 ? '#c8f2f8' : v > -1 ? '#8fdcec' : '#5fbcd8'); } } };
  fall(24, 57, 21, 102); fall(143, 178, 20, 102); fall(66, 72, 24, 46); fall(130, 134, 23, 48);
  p.bands(98, H, ['#7fe0dc', '#4fc4cc', '#34a4b8', '#268aa4']);
  for (let i = 0; i < 60; i += 1) { const x = r() * W; const y = 102 + r() * 25; p.rect(x, y, x + 3 + r() * 9, y + 0.5, '#c4f8f0'); }
  for (const [cx, w] of [[40, 24], [160, 25]] as const) for (let i = 0; i < 26; i += 1) { const x = cx + (r() - 0.5) * w * 2; const y = 99 + r() * 7; p.oval(x, y, 3 + r() * 3.4, 2 + r() * 1.8, i % 3 ? '#ffffff' : '#dcf8fc'); }
  p.glow((x, y) => (y > 78 && y < 100 && (Math.abs(x - 40) < 26 || Math.abs(x - 160) < 26) ? (y - 78) / 50 : 0), '#ffffff');
  // The mossy ledge that hides the cave.
  p.ink('#12302c', (q) => { q.poly([[56, 100], [60, 74], [66, 50], [76, 36], [100, 31], [124, 35], [135, 50], [141, 74], [146, 100], [122, 107], [80, 107]], (x, y) => (x > 128 ? mix(rock(x, y), '#12302c', 0.3) : x < 70 ? mix(rock(x, y), '#e8fff0', 0.18) : rock(x, y))); });
  p.ink('#12302c', (q) => { for (let i = 0; i < 24; i += 1) { const a = Math.PI + (i / 23) * Math.PI; const x = 100 + Math.cos(a) * 37; const y = 58 + Math.sin(a) * 25; q.ball(x, y, 7 + (i % 3), 5.4, '#c4ec6a', '#7fc04a', '#3f8a44'); } });
  for (const [x, y, l] of [[70, 50, 18], [77, 40, 11], [86, 36, 9], [114, 36, 9], [124, 42, 13], [131, 52, 20]] as const) { p.stroke(wavy(x, y, y + l, 1, 3, x), 0.9, '#3f8a44'); for (let k = 3; k < l; k += 3) { p.oval(x + (k % 2 ? 1.6 : -1.6), y + k, 1.4, 0.9, '#a8e060'); } }
  const rim = nook(p, ['#d4f47a', '#8fcc50', '#468f48'], '#0c2428', '#12302c');
  // Orchids and big wet leaves close to the camera.
  const orchid = (x: number, y: number, c: string, k = 1): void => p.ink('#3a1238', (q) => { for (const [dx, dy, rx, ry] of [[0, -3.4, 1.8, 2.6], [-3, 0.6, 2.8, 1.8], [3, 0.6, 2.8, 1.8], [-1.8, 3, 1.6, 2.2], [1.8, 3, 1.6, 2.2]] as const) q.oval(x + dx * k, y + dy * k, rx * k, ry * k, c); q.oval(x, y + 0.6, 1.5 * k, 1.5 * k, '#ffe060'); q.dot(x, y + 1, '#d0408a'); });
  orchid(66, 88, '#ff9ad4', 1.1); orchid(75, 95, '#ffc8ec', 0.85); orchid(134, 90, '#c89aff', 1.1); orchid(126, 97, '#e6ccff', 0.8);
  const leaf = (x: number, y: number, a: number, k: number, t: Tones): void => p.ink('#0e2a22', (q) => { const c = Math.cos(a); const s = Math.sin(a); const at = (u: number, v: number): Pt => [x + (u * c - v * s) * k, y + (u * s + v * c) * k]; const up: Pt[] = []; const dn: Pt[] = []; for (let i = 0; i <= 16; i += 1) { const u = (i / 16) * 34; const w = 11 * Math.sin(Math.PI * Math.min(1, (i / 16) * 0.86 + 0.1)) * (i % 4 === 3 ? 0.5 : 1); up.push(at(u, -w)); dn.unshift(at(u, w)); } q.poly([...up, ...dn], (wx, wy) => ((wx - x) * -s + (wy - y) * c < 0 ? t[1] : t[2])); q.stroke([at(0, 0), at(33, 0)], 1.2 * k, t[0], 0.6); for (let i = 1; i < 4; i += 1) for (const v of [-1, 1]) q.stroke([at(i * 8 - 3, 0), at(i * 8 + 1, v * 8)], 0.5, t[0]); });
  const g1: Tones = ['#c4f08a', '#4fae5a', '#2c8052']; const g2: Tones = ['#a4e4a0', '#2f8f6a', '#1c6656'];
  leaf(-6, 118, -0.75, 1.15, g2); leaf(-6, 126, -0.2, 1.1, g1); leaf(206, 116, Math.PI + 0.8, 1.15, g2); leaf(206, 126, Math.PI + 0.25, 1.1, g1); leaf(-4, 2, 0.5, 1, g1); leaf(204, 0, Math.PI - 0.5, 1.05, g1); leaf(20, -8, 0.9, 0.7, g2); leaf(178, -8, Math.PI - 0.95, 0.7, g2);
  for (const [x, y, c] of [[90, 14, '#4f9af5'], [118, 10, '#ff8a4a'], [82, 114, '#4f9af5']] as const) p.ink('#1a2038', (q) => { for (const s of [-1, 1]) { q.oval(x + s * 2.6, y - 1.4, 2.6, 2.4, c); q.oval(x + s * 1.9, y + 1.8, 1.7, 1.8, mix(c, '#ffffff', 0.35)); } q.rect(x - 0.4, y - 2.6, x + 0.5, y + 3, '#1a2038'); });
  return { ground: p, rim };
}
