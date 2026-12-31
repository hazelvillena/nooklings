/** Twelve animal nooklings, one for each world: the game's body and face, plus a few parts each. */
import { creatureGrid, ellipse, get, set, type AnimalParts, type Expression, type Frame, type Grid } from '../../src/client/pixels';
import type { Creature } from '../../src/shared/nooklings';

export type Animal = { name: string; kind: string; nature: string; creature: Creature; parts: AnimalParts };
const pal = (light: string, base: string, shade: string, accent: string): Creature['palette'] => ({ light, base, shade, accent });
const INK = '#1d1a24';
const base = (name: string, over: Partial<Creature>): Creature => ({ body: 'round', crown: 'none', pattern: 'plain', eyes: 'button', mouth: 'smile', features: [], tail: 'none', palette: pal('#fff', '#ccc', '#999', '#f00'), plumpness: 0.5, scale: 1, name, temperament: '', rarity: 'common', size: 12, ...over });
const both = (draw: (side: 1 | -1) => void): void => { draw(-1); draw(1); };
/** Paint only where the body already is. */
const on = (g: Grid, cx: number, cy: number, rx: number, ry: number, c: string): void => {
  for (let y = Math.floor(cy - ry); y <= cy + ry; y += 1) for (let x = Math.floor(cx - rx); x <= cx + rx; x += 1) if (((x + 0.5 - cx) / rx) ** 2 + ((y + 0.5 - cy) / ry) ** 2 <= 1 && get(g, x, y)) set(g, x, y, c);
};
const px = (g: Grid, list: readonly (readonly [number, number])[], c: string): void => list.forEach(([x, y]) => set(g, Math.round(x), Math.round(y), c));
const line = (g: Grid, f: Frame, ys: readonly number[], c: string): void => { for (const y of ys) for (let x = 0; x < 32; x += 1) if (get(g, x, Math.round(f.cy + y))) set(g, x, Math.round(f.cy + y), c); };

export const ANIMALS: Record<string, Animal> = {
  kelp: { name: 'Ollopod', kind: 'sea otter', nature: 'holds hands while it sleeps', creature: base('Ollopod', { body: 'pear', features: ['whiskers', 'nose'], mouth: 'cat', palette: pal('#b98a68', '#8a5a40', '#5c3828', '#fff0d8') }), parts: {
    behind: (g, f) => both((s) => ellipse(g, f.cx + s * 6, f.top + 2, 2, 2, '#5c3828')),
    front: (g, f, e) => { on(g, f.cx, e + 1.4, 7.4, 4.6, '#f0d4b0'); on(g, f.cx, e + 3.4, 3.4, 2, '#fff4e0'); },
    over: (g, f) => { ellipse(g, f.cx, f.cy + 6.5, 3.6, 2.6, '#ff9a8a'); px(g, [[f.cx - 2, f.cy + 5], [f.cx, f.cy + 5], [f.cx + 2, f.cy + 5], [f.cx, f.cy + 7]], '#ffe0d0'); both((s) => ellipse(g, f.cx + s * 4.6 + 0.2, f.cy + 6, 1.7, 1.6, '#5c3828')); } } },
  clouds: { name: 'Flurrit', kind: 'long-tailed tit', nature: 'weighs less than a wish', creature: base('Flurrit', { body: 'round', mouth: 'beak', features: ['blush'], palette: pal('#ffffff', '#f4f0f4', '#c4bcd4', '#ffb0c4') }), parts: {
    behind: (g, f) => { for (let i = 0; i < 9; i += 1) px(g, [[f.cx + 6 + i, f.cy + 1 - i], [f.cx + 7 + i, f.cy + 1 - i], [f.cx + 6 + i, f.cy - i]], i % 4 === 3 ? '#ffffff' : '#3a3448'); },
    front: (g, f, e) => { both((s) => { on(g, f.cx + s * 7, f.top + 4, 3.4, 2.4, '#3a3448'); on(g, f.cx + s * 9, f.cy + 3, 2.6, 4, '#e8a4b4'); on(g, f.cx + s * 9.6, f.cy + 5, 1.8, 3, '#4a4258'); }); void e; } } },
  burrow: { name: 'Delvin', kind: 'star-nosed mole', nature: 'knows you by your footsteps', creature: base('Delvin', { body: 'loaf', eyes: 'dot', mouth: 'smile', features: ['blush'], palette: pal('#b49cb0', '#86707f', '#5a4658', '#ff9ab0') }), parts: {
    front: (g, f, e) => { on(g, f.cx + 0.5, e + 4.4, 5, 3.6, '#d8c4cc'); },
    over: (g, f, e) => { px(g, [[f.cx - 1, e + 4], [f.cx, e + 5], [f.cx + 1, e + 4]], '#d8c4cc'); px(g, [[f.cx, e], [f.cx - 2, e + 1], [f.cx + 2, e + 1], [f.cx - 2, e + 3], [f.cx + 2, e + 3], [f.cx, e + 4], [f.cx - 1, e + 1], [f.cx, e + 1], [f.cx + 1, e + 1], [f.cx - 1, e + 3], [f.cx, e + 3], [f.cx + 1, e + 3], [f.cx - 1, e + 2], [f.cx + 1, e + 2]], '#ff7a98'); px(g, [[f.cx, e + 2]], '#ffd4de'); px(g, [[f.cx - 1, e + 6], [f.cx, e + 7], [f.cx + 1, e + 6]], INK); both((s) => { ellipse(g, f.cx + s * 8.4 + 0.3, f.cy + 4.4, 2.8, 2.6, '#ffa4b4'); px(g, [[f.cx + s * 7, f.cy + 7], [f.cx + s * 9, f.cy + 7], [f.cx + s * 11, f.cy + 6]], '#fff4e0'); }); } } },
  owlTree: { name: 'Hushwing', kind: 'little owl', nature: 'asks who, never why', creature: base('Hushwing', { body: 'egg', eyes: 'big', mouth: 'beak', palette: pal('#e8c49a', '#b07f5a', '#74503f', '#ffd23f'), scale: 1.05 }), parts: {
    behind: (g, f) => both((s) => { for (let i = 0; i < 5; i += 1) for (let w = 0; w < 4 - i * 0.7; w += 1) px(g, [[f.cx + s * (4 + i * 0.7 - w) + (s > 0 ? 0 : 0), f.top + 1 - i]], i > 2 ? '#74503f' : '#b07f5a'); }),
    front: (g, f, e) => { both((s) => { on(g, f.cx + s * 3.6 + 0.5, e, 3.8, 3.8, '#fbe8c8'); on(g, f.cx + s * 8, f.cy + 3, 2.4, 6, '#74503f'); }); on(g, f.cx + 0.5, f.cy + 6, 4.6, 4.6, '#f0d4a8'); px(g, [[f.cx - 2, f.cy + 4], [f.cx + 2, f.cy + 4], [f.cx, f.cy + 5], [f.cx - 2, f.cy + 7], [f.cx + 2, f.cy + 7], [f.cx, f.cy + 8]], '#b07f5a'); } } },
  pond: { name: 'Ribbert', kind: 'tree frog', nature: 'sings to the rain', creature: base('Ribbert', { body: 'squat', mouth: 'flat', features: ['blush'], palette: pal('#c8f078', '#7fcc4a', '#458f3c', '#ffd23f'), scale: 1.05 }), parts: {
    eyeLift: 4,
    behind: (g, f, e) => { both((s) => { ellipse(g, f.cx + s * 3.6 + 0.5, e, 3.4, 3.4, '#7fcc4a'); ellipse(g, f.cx + s * 9 + 0.5, f.cy + 4, 3, 2.6, '#458f3c'); }); },
    front: (g, f, e) => { on(g, f.cx + 0.5, f.cy + 4, 6.6, 3.6, '#f4fbc8'); both((s) => ellipse(g, f.cx + s * 3.6 + 0.5, e, 2.9, 2.9, '#a8e468')); },
    over: (g, f, e) => { for (let x = -4; x <= 4; x += 1) px(g, [[f.cx + x, e + 4 + (Math.abs(x) === 4 ? -1 : 0)]], INK); both((s) => px(g, [[f.cx + s * 9, f.cy + 6], [f.cx + s * 11, f.cy + 6], [f.cx + s * 7, f.cy + 6]], '#ff9a4a')); } } },
  aurora: { name: 'Snowbell', kind: 'harp seal pup', nature: 'slides first, thinks later', creature: base('Snowbell', { body: 'wide', mouth: 'cat', features: ['nose', 'whiskers'], palette: pal('#ffffff', '#eef3fa', '#b4c4dc', '#8fb0d8'), scale: 1.05 }), parts: {
    behind: (g, f) => { both((s) => ellipse(g, f.cx + s * 11 + 0.5, f.cy + 4, 3, 1.9, '#b4c4dc')); },
    front: (g, f, e) => { both((s) => px(g, [[f.cx + s * 3 + (s > 0 ? 1 : 0), e - 3], [f.cx + s * 4 + (s > 0 ? 1 : 0), e - 3]], '#9ab0cc')); both((s) => on(g, f.cx + s * 2 + 0.5, e + 3.4, 2.4, 1.8, '#ffffff')); on(g, f.cx - 6, f.cy + 3, 1.4, 1.1, '#cad8ea'); on(g, f.cx + 7, f.cy + 1, 1.2, 1, '#cad8ea'); } } },
  volcano: { name: 'Cindle', kind: 'fire salamander', nature: 'sleeps on the warm side', creature: base('Cindle', { body: 'bean', eyes: 'sparkle', mouth: 'smile', palette: pal('#8a6a8c', '#4f3a5c', '#33243f', '#ffc02c') }), parts: {
    behind: (g, f) => { px(g, [[f.cx + 7, f.cy + 7], [f.cx + 8, f.cy + 7], [f.cx + 9, f.cy + 7], [f.cx + 10, f.cy + 6], [f.cx + 11, f.cy + 5], [f.cx + 11, f.cy + 4], [f.cx + 8, f.cy + 8], [f.cx + 9, f.cy + 8], [f.cx + 10, f.cy + 7], [f.cx + 11, f.cy + 6], [f.cx + 12, f.cy + 5], [f.cx + 12, f.cy + 4]], '#4f3a5c'); ellipse(g, f.cx + 12, f.cy + 1.4, 2, 3, '#ff7a2c'); ellipse(g, f.cx + 12, f.cy + 2.4, 1, 1.6, '#ffe06a'); both((s) => { for (const [i, dy] of [-3, 0, 3].entries()) ellipse(g, f.cx + s * (8.4 + (i === 1 ? 1 : 0)), f.cy - 4 + dy * 0.8, 1.8, 1.1, '#ff7a4a'); }); },
    front: (g, f, e) => { for (const [dx, dy, k] of [[-4, -8, 2], [4, -7, 1.7], [-6, 4, 1.8], [6, 3, 1.6], [0, -9, 1.2]] as const) on(g, f.cx + dx, f.cy + dy, k, k * 0.9, '#ffc02c'); on(g, f.cx + 0.5, f.cy + 6, 3.6, 3, '#ff9a3c'); void e; } } },
  hive: { name: 'Humbry', kind: 'honeybee', nature: 'dances directions', creature: base('Humbry', { body: 'round', crown: 'antennae', features: ['blush'], palette: pal('#fff0a0', '#ffc938', '#cf8c1e', '#7a4a1c') }), parts: {
    behind: (g, f) => both((s) => { ellipse(g, f.cx + s * 9 + 0.5, f.cy - 5, 4.4, 4, '#dcf6ff'); ellipse(g, f.cx + s * 9.6 + 0.5, f.cy - 0.4, 3, 2.4, '#b4e4f8'); ellipse(g, f.cx + s * 9 + 0.5, f.cy - 6, 2, 1.4, '#ffffff'); }),
    front: (g, f) => { line(g, f, [3, 4, 7], '#5a3620'); for (let x = f.cx - 6; x <= f.cx + 6; x += 2) px(g, [[x, f.top + 2.4 + Math.abs(x - f.cx) * 0.2]], '#fff8d0'); } } },
  cave: { name: 'Flittle', kind: 'fruit bat', nature: 'reads the dark by ear', creature: base('Flittle', { body: 'round', mouth: 'fang', features: ['nose'], palette: pal('#c8a0e0', '#9468b8', '#5f3f88', '#ffb4d8'), scale: 0.95 }), parts: {
    behind: (g, f) => both((s) => { ellipse(g, f.cx + s * 5 + 0.5, f.top - 0.5, 2.8, 4.6, '#9468b8'); ellipse(g, f.cx + s * 5 + 0.5, f.top, 1.4, 3, '#ffb4d8'); for (let i = 0; i < 8; i += 1) { const x = f.cx + s * (7 + i); const topY = f.cy - 5 + (i > 5 ? (i - 5) * 2 : 0); const low = f.cy + 5 - i * 0.6 - (i % 3 === 1 ? 2 : 0); for (let y = topY; y <= low; y += 1) set(g, Math.round(x), Math.round(y), i % 3 === 0 ? '#5f3f88' : '#7a52a0'); } }),
    front: (g, f) => on(g, f.cx + 0.5, f.cy + 5, 4.6, 3.6, '#e4c8f0') } },
  canyon: { name: 'Skittabo', kind: 'jerboa', nature: 'never walks if it can hop', creature: base('Skittabo', { body: 'round', mouth: 'buck', features: ['nose', 'whiskers'], palette: pal('#ffe6bc', '#e8b878', '#a8744a', '#ffb0a0'), scale: 0.82 }), parts: {
    behind: (g, f) => { both((s) => { ellipse(g, f.cx + s * 5 + 0.5, f.top - 5, 2.8, 7, '#e8b878'); ellipse(g, f.cx + s * 5 + 0.5, f.top - 4.6, 1.4, 5, '#ff9c94'); }); px(g, [[24, 24], [25, 24], [26, 23], [27, 22], [27, 21], [27, 20], [27, 19]], '#a8744a'); ellipse(g, 27.5, 16.4, 2, 2.8, '#3f2c30'); ellipse(g, 27.5, 14.4, 1.4, 1.4, '#ffffff'); },
    front: (g, f) => on(g, f.cx + 0.5, f.cy + 4, 5, 3.6, '#fff8ea'),
    over: (g, f) => both((s) => ellipse(g, f.cx + s * 5 + 0.5, f.cy + f.ry, 3.4, 1.3, '#fff0d4')) } },
  harvest: { name: 'Wheatle', kind: 'harvest mouse', nature: 'counts every grain', creature: base('Wheatle', { body: 'pear', mouth: 'cat', features: ['nose', 'whiskers', 'blush'], palette: pal('#f0b884', '#c97f4c', '#8a4f30', '#ffc4c0'), scale: 0.9 }), parts: {
    behind: (g, f) => { both((s) => { ellipse(g, f.cx + s * 7 + 0.5, f.top + 0.5, 4.2, 4.2, '#c97f4c'); ellipse(g, f.cx + s * 7 + 0.5, f.top + 0.7, 2.5, 2.5, '#ffb8b0'); }); },
    front: (g, f) => on(g, f.cx + 0.5, f.cy + 4.4, 4.8, 3.8, '#fff0dc'),
    over: (g, f) => { const x = f.cx + 9; for (let y = -7; y < 8; y += 1) set(g, x, Math.round(f.cy + y), '#c49a3c'); for (let i = 0; i < 4; i += 1) px(g, [[x - 1, f.cy - 8 + i * 2], [x + 1, f.cy - 8 + i * 2], [x - 2, f.cy - 9 + i * 2], [x + 2, f.cy - 9 + i * 2]], '#ffd860'); px(g, [[x, f.cy - 10], [x, f.cy - 9]], '#ffd860'); ellipse(g, x - 1, f.cy + 3.4, 1.8, 1.5, '#8a4f30'); } } },
  falls: { name: 'Rumbun', kind: 'red panda', nature: 'stands tall when surprised', creature: base('Rumbun', { body: 'loaf', mouth: 'smile', features: ['nose'], palette: pal('#f59a5c', '#cf5c30', '#8a3424', '#fff4e4'), scale: 0.98 }), parts: {
    behind: (g, f) => { both((s) => { ellipse(g, f.cx + s * 7 + 0.5, f.top + 1, 3.2, 3.4, '#fff4e4'); ellipse(g, f.cx + s * 7 + 0.5, f.top + 1.6, 1.6, 1.8, '#5a2420'); }); for (let i = 0; i < 9; i += 1) ellipse(g, f.cx + 9 + Math.min(i, 4), f.cy + 5 - i * 1.3, 2.4, 1.6, Math.floor(i / 2) % 2 ? '#ffc48a' : '#b84a2a'); },
    front: (g, f, e) => { both((s) => { on(g, f.cx + s * 6 + 0.5, e + 2, 3, 2.6, '#fff4e4'); on(g, f.cx + s * 3.4 + 0.5, e - 3, 1.8, 1.2, '#fff4e4'); px(g, [[f.cx + s * 5 + (s > 0 ? 0 : 1), e + 3], [f.cx + s * 5 + (s > 0 ? 0 : 1), e + 4]], '#8a3424'); }); on(g, f.cx + 0.5, e + 3, 2.8, 2.2, '#fff4e4'); on(g, f.cx + 0.5, f.cy + 6, 5.4, 2.8, '#4a2024'); } } },
};

export const draw = (key: string, expression: Expression = 'idle'): Grid => { const a = ANIMALS[key] as Animal; return creatureGrid(a.creature, expression, a.parts); };
