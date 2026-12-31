/** The last six animal nooklings: a pond skater, then the five special days. */
import { ellipse } from '../../src/client/pixels';
import { base, both, on, pal, px, type Animal } from './animals';

export const ANIMALS13: Record<string, Animal> = {
  paperBoat: { name: 'Skimmy', kind: 'pond skater', nature: 'has never once been wet', creature: base('Skimmy', { body: 'egg', mouth: 'smile', eyes: 'big', features: ['blush'], palette: pal('#c4dcfc', '#7c9cdc', '#4c5ca4', '#ffb0c0'), scale: 0.86 }), parts: {
    behind: (g, f) => both((s) => { for (const [y, d] of [[-1, -1], [3, 0], [6, 1]] as const) for (let i = 0; i < 6; i += 1) px(g, [[f.cx + s * (7 + i), f.cy + y + (i < 3 ? d * i - i : (d - 1) * 3 + (i - 2) * 2)]], '#4c5ca4'); for (const [x, y] of [[2, 0], [3, 1], [4, 2], [5, 3]] as const) px(g, [[f.cx + s * x, f.top - y]], '#4c5ca4'); }),
    front: (g, f) => { on(g, f.cx + 0.5, f.cy + 7, 4.6, 3.6, '#ecf4ff'); } } },
  newYear: { name: 'Fizzabel', kind: 'snow finch', nature: 'starts the countdown at noon', creature: base('Fizzabel', { body: 'round', mouth: 'beak', features: ['blush'], palette: pal('#ffffff', '#ece8f4', '#a8a0c4', '#ffb0bc'), scale: 0.9 }), parts: {
    behind: (g, f) => both((s) => ellipse(g, f.cx + s * 9 + 0.5, f.cy + 3, 2.6, 4.4, '#8c7c9c')),
    front: (g, f) => { on(g, f.cx + 0.5, f.top + 1.5, 6, 2, '#a49cb8'); },
    over: (g, f) => { for (let y = 0; y < 7; y += 1) for (let x = -Math.floor((7 - y) / 2); x <= Math.floor((7 - y) / 2); x += 1) px(g, [[f.cx + x, f.top - y]], (x + y) % 3 === 0 ? '#ffe07c' : '#fc7cac'); ellipse(g, f.cx + 0.5, f.top - 7, 1.4, 1.4, '#5ce4dc'); } } },
  heartGarden: { name: 'Lovelyn', kind: 'lovebird', nature: 'writes back immediately', creature: base('Lovelyn', { body: 'egg', mouth: 'beak', eyes: 'sparkle', features: ['blush'], palette: pal('#c4f0a4', '#7ccc84', '#448c74', '#ff8ca4'), scale: 0.96 }), parts: {
    behind: (g, f) => both((s) => ellipse(g, f.cx + s * 9 + 0.5, f.cy + 3.4, 2.5, 4.6, '#5cb47c')),
    front: (g, f, e) => { on(g, f.cx + 0.5, f.top + 3, 7, 4, '#fc9c84'); on(g, f.cx + 0.5, e + 2, 7.6, 3.6, '#ffb49c'); both((s) => on(g, f.cx + s * 1.2 + 0.5, f.cy + 7, 1.5, 1.3, '#f4607c')); on(g, f.cx + 0.5, f.cy + 8.4, 1.3, 1.3, '#f4607c'); } } },
  eggMeadow: { name: 'Easterby', kind: 'bilby', nature: 'found them all, told no one', creature: base('Easterby', { body: 'round', mouth: 'cat', features: ['nose', 'whiskers', 'blush'], palette: pal('#f4f0fc', '#bcb0cc', '#847498', '#ffa4b8'), scale: 0.92 }), parts: {
    behind: (g, f) => both((s) => { for (let i = 0; i < 9; i += 1) { ellipse(g, f.cx + s * (4 + i * 0.5) + 0.5, f.top + 2 - i, 2.4 - Math.abs(i - 4) * 0.2, 1.4, '#bcb0cc'); if (i > 1 && i < 8) px(g, [[f.cx + s * Math.round(4 + i * 0.5), f.top + 2 - i]], '#ffb4c8'); } }),
    front: (g, f, e) => { on(g, f.cx + 0.5, e + 4, 4.6, 2.6, '#ffffff'); on(g, f.cx + 0.5, f.cy + 8, 6, 3.4, '#ffffff'); } } },
  midsummer: { name: 'Solstina', kind: 'glow moth', nature: 'on her way toward the light', creature: base('Solstina', { body: 'cloud', mouth: 'smile', eyes: 'big', features: ['blush'], palette: pal('#fffce4', '#fce4a4', '#c49c6c', '#ffac94'), scale: 0.84 }), parts: {
    behind: (g, f) => both((s) => { ellipse(g, f.cx + s * 9.6 + 0.5, f.cy - 1, 4.4, 5.4, '#fcb45c'); ellipse(g, f.cx + s * 8.6 + 0.5, f.cy + 6, 3.4, 3.4, '#f48c5c'); ellipse(g, f.cx + s * 10.4 + 0.5, f.cy - 2, 1.6, 1.8, '#fff4b4'); for (const [x, y] of [[2, 0], [3, 1], [4, 2], [5, 3], [6, 3], [4, 3], [5, 2]] as const) px(g, [[f.cx + s * x, f.top - y]], '#c48c5c'); }) } },
  pumpkinNight: { name: 'Batrick', kind: 'vampire bat', nature: 'only here for the jam', creature: base('Batrick', { body: 'round', mouth: 'fang', features: ['blush'], palette: pal('#c4a4ec', '#8464b4', '#503c80', '#ff94b4'), scale: 0.9 }), parts: {
    behind: (g, f) => { both((s) => { for (let i = 0; i < 6; i += 1) ellipse(g, f.cx + s * (5 + i * 0.5) + 0.5, f.top + 2 - i, 2.7 - i * 0.44, 1.2, '#8464b4'); ellipse(g, f.cx + s * 6 + 0.5, f.top + 0.6, 1.2, 1.6, '#fcb0cc'); for (let i = 0; i < 6; i += 1) for (let y = -4 + i; y < 6 - (i % 3); y += 1) px(g, [[f.cx + s * (8 + i), f.cy + y]], i % 3 === 0 ? '#503c80' : '#6c509c'); }); },
    front: (g, f) => { on(g, f.cx + 0.5, f.cy + 7, 5, 3.6, '#e4d0fc'); },
    over: (g, f) => { both((s) => ellipse(g, f.cx + s * 2 + 0.5, f.cy + 5, 1.8, 1.4, '#f4744c')); px(g, [[f.cx, f.cy + 5]], '#ffd45c'); } } },
};
