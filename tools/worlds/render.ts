/** Renders the study to PNG files: node tools/worlds/render.mjs <out dir> [world ...] */
import { mkdirSync, writeFileSync } from 'node:fs';
import { deflateSync, crc32 } from 'node:zlib';
import { creatureGrid, type Expression, type Grid } from '../../src/client/pixels';
import { ANIMALS } from '../../src/client/worlds/animals';
import { ANIMALS2 } from '../../src/client/worlds/animals2';
import { ANIMALS3 } from '../../src/client/worlds/animals3';
import { ANIMALS4 } from '../../src/client/worlds/animals4';
import { ANIMALS5 } from '../../src/client/worlds/animals5';
import { ANIMALS6 } from '../../src/client/worlds/animals6';
import { ANIMALS7 } from '../../src/client/worlds/animals7';
import { ANIMALS8 } from '../../src/client/worlds/animals8';
import { ANIMALS9 } from '../../src/client/worlds/animals9';
import { ANIMALS10 } from '../../src/client/worlds/animals10';
import { ANIMALS11 } from '../../src/client/worlds/animals11';
import { ANIMALS12 } from '../../src/client/worlds/animals12';
import { ANIMALS13 } from '../../src/client/worlds/animals13';
import { Paint } from './paint';
import * as scenes from './scenes';
import * as scenes2 from './scenes2';
import * as scenes3 from './scenes3';
import * as scenes4 from './scenes4';
import * as scenes5 from './scenes5';
import * as scenes6 from './scenes6';
import * as scenes7 from './scenes7';
import * as scenes8 from './scenes8';
import * as scenes9 from './scenes9';
import * as scenes10 from './scenes10';
import * as scenes11 from './scenes11';
import * as scenes12 from './scenes12';
import * as scenes13 from './scenes13';
import { buildWorld } from '../../src/client/world';
import { generateDay, PLACES } from '../../src/shared/nooklings';

function png(grid: Grid, scale: number): Buffer {
  const h = grid.length; const w = grid[0]?.length ?? 0; const row = w * scale * 4 + 1; const raw = Buffer.alloc(row * h * scale);
  for (let y = 0; y < h; y += 1) {
    const line = Buffer.alloc(row);
    for (let x = 0; x < w; x += 1) { const c = grid[y]?.[x]; if (!c) continue; const n = parseInt(c.slice(1), 16); for (let s = 0; s < scale; s += 1) line.writeUInt32BE(((n << 8) | 255) >>> 0, 1 + (x * scale + s) * 4); }
    for (let s = 0; s < scale; s += 1) line.copy(raw, (y * scale + s) * row);
  }
  const chunk = (type: string, data: Buffer): Buffer => { const body = Buffer.concat([Buffer.from(type), data]); const out = Buffer.alloc(8 + data.length + 4); out.writeUInt32BE(data.length); body.copy(out, 4); out.writeUInt32BE(crc32(body), 8 + data.length); return out; };
  const head = Buffer.alloc(13); head.writeUInt32BE(w * scale); head.writeUInt32BE(h * scale, 4); head.set([8, 6, 0, 0, 0], 8);
  return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', head), chunk('IDAT', deflateSync(raw, { level: 9 })), chunk('IEND', Buffer.alloc(0))]);
}

const [out = '/tmp/worlds', ...only] = process.argv.slice(2);
mkdirSync(out, { recursive: true });
const all = { ...ANIMALS, ...ANIMALS2, ...ANIMALS3, ...ANIMALS4, ...ANIMALS5, ...ANIMALS6, ...ANIMALS7, ...ANIMALS8, ...ANIMALS9, ...ANIMALS10, ...ANIMALS11, ...ANIMALS12, ...ANIMALS13 };
const draw = (key: string, expression: Expression = 'idle'): Grid => creatureGrid(all[key]!.creature, expression, all[key]!.parts);
const build = { ...scenes, ...scenes2, ...scenes3, ...scenes4, ...scenes5, ...scenes6, ...scenes7, ...scenes8, ...scenes9, ...scenes10, ...scenes11, ...scenes12, ...scenes13 } as unknown as Record<string, () => scenes.World>;
const compose = (world: scenes.World, key: string): Grid => { const p = new Paint(world.ground.g.map((row) => [...row])); p.stamp(draw(key), 84, 47, 77); p.stamp(world.rim); return p.g; };
for (const key of Object.keys(all)) {
  if (only.length && !only.includes(key)) continue;
  writeFileSync(`${out}/${key}.png`, png(compose(build[key]!(), key), 2));
  writeFileSync(`${out}/a-${key}.png`, png(draw(key), 6));
  writeFileSync(`${out}/b-${key}.png`, png(draw(key, 'loves'), 6));
}
const looks: Record<string, scenes.PondLook> = {
  autumn: { ...scenes.POND_DAY, water: ['#8a8f6a', '#6f7a5c', '#56624e'], pad: ['#f0c45a', '#cf8a34', '#96562a'], petal: ['#fff0c8', '#ffb45a', '#e06a34'], small: ['#fff4d8', '#ffd890', '#e8a050'], ink: '#33251c', dark: '#4a1c1c', extra: 'leaves' },
  night: { ...scenes.POND_DAY, water: ['#33408f', '#232c70', '#181e54'], pad: ['#5fa0a8', '#34707f', '#224c62'], petal: ['#f0ecff', '#b4a4f4', '#6f5cc8'], heart: ['#fffbd0', '#ffe27a', '#c4a04a'], small: ['#ffffff', '#dcd8ff', '#a49ae8'], ink: '#0c0f30', dark: '#1a0f3c', extra: 'stars' },
  rain: { ...scenes.POND_DAY, water: ['#a4b8c4', '#8aa2b2', '#70899c'], pad: ['#9cc8a0', '#5f9a80', '#3c7068'], petal: ['#ffffff', '#e4eef4', '#a8bccc'], heart: ['#eaf6b0', '#c4d86a', '#8aa044'], small: ['#fff4f8', '#ffd0dc', '#e098b0'], ink: '#24384a', dark: '#2c3a50', extra: 'rain' },
};
if (!only.length || only.includes('looks')) for (const [name, look] of Object.entries(looks)) writeFileSync(`${out}/pond-${name}.png`, png(compose(scenes.pond(look, `pond-${name}`), 'pond'), 2));

if (!only.length || only.includes('today')) for (const [name, seed] of [['Meadow', 'cast:Dimple'], ['Mossy ruins', 'cast:Tumble'], ['Birch wood', 'cast:Grublet'], ['Crystal hollow', 'cast:Puffkin']] as const) {
  const place = PLACES.find((item) => item.name === name)!;
  const { ground, rim } = buildWorld(seed, place, place.hideouts[0]!);
  const p = new Paint(ground.map((row) => [...row]));
  p.stamp(creatureGrid(generateDay(seed).creature), 84, 47, 77);
  p.stamp(rim);
  writeFileSync(`${out}/today-${name.toLowerCase().replace(' ', '-')}.png`, png(p.g, 2));
}
