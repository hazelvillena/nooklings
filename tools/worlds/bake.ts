/**
 * Bakes the 150 worlds for the game: node tools/worlds/bake.mjs
 *
 *   public/worlds/<key>.png   the scene, with the nook's rim in a strip below it
 *   src/shared/worldList.ts   names, lore, colors and nooklings, for client and server
 *
 * Pass world keys to redraw only those pictures (the list is always rewritten).
 */
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { WORLD_ART } from '../../src/client/worlds/art';
import { ALL_ANIMALS } from '../../src/client/worlds/index';
import { DETAIL, mix, type Grid } from '../../src/client/pixels';
import { hashString } from '../../src/shared/random';
import type { Rarity } from '../../src/shared/day';
import { YEAR } from './catalog';
import { gridPng } from './png';
import { LEGENDARY, LORE, RARE, REALMS, WHERE } from './places';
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

const FILES = 13;
const build = { ...scenes, ...scenes2, ...scenes3, ...scenes4, ...scenes5, ...scenes6, ...scenes7, ...scenes8, ...scenes9, ...scenes10, ...scenes11, ...scenes12, ...scenes13 } as unknown as Record<string, () => scenes.World>;
const only = process.argv.slice(2);
const tints = JSON.parse(readFileSync('tools/worlds/tints.json', 'utf8')) as Record<string, string>;
const captions = new Map<string, string>();
for (let file = 1; file <= FILES; file += 1) {
  const source = readFileSync(`tools/worlds/scenes${file === 1 ? '' : file}.ts`, 'utf8');
  for (const match of source.matchAll(/\/\* \d+\. (.*?) \*\/\nexport function (\w+)/gs)) captions.set(match[2]!, match[1]!.replace(/\s+/g, ' '));
}
const quote = (text: string): string => `'${text.replaceAll('\\', '\\\\').replaceAll("'", "\\'")}'`;
const literal = (value: unknown): string =>
  typeof value === 'string' ? quote(value)
  : Array.isArray(value) ? `[${value.map(literal).join(', ')}]`
  : typeof value === 'object' && value !== null ? `{ ${Object.entries(value).map(([key, item]) => `${key}: ${literal(item)}`).join(', ')} }`
  : String(value);

mkdirSync('public/worlds', { recursive: true });
const { rim: strip } = WORLD_ART;
const lines: string[] = [];
let bytes = 0;
for (const [key, animal] of Object.entries(ALL_ANIMALS)) {
  const entry = YEAR.find((item) => item.name === animal.name);
  const draw = build[key];
  const lore = LORE[key] ?? captions.get(key);
  const tint = tints[key];
  if (!entry || !draw || !lore || !tint) throw new Error(`World ${key} is missing its catalog entry, scene, lore or tint.`);
  const world = draw();
  const picture: Grid = world.ground.g.map((row) => [...row]);
  world.rim.forEach((row, y) => {
    const inside = y >= strip.top * DETAIL && y < (strip.top + strip.height) * DETAIL;
    if (inside) picture.push([...row]);
    else if (row.some(Boolean)) throw new Error(`The rim of ${key} leaves its strip.`);
  });
  const file = `public/worlds/${key}.png`;
  const png = gridPng(picture);
  bytes += png.length;
  if (!only.length || only.includes(key) || !existsSync(file)) writeFileSync(file, png);

  const nook = scenes.lastNook;
  const realm = REALMS[entry.realm];
  if (!realm) throw new Error(`No realm ${entry.realm}.`);
  const special = entry.realm === 'Special days';
  const roll = hashString(`rarity:${key}`) % 100;
  const rarity: Rarity = special || LEGENDARY.includes(key) ? 'legendary' : RARE.includes(key) ? 'rare' : roll < 30 ? 'uncommon' : 'common';
  const { body, eyes, mouth, features, palette, scale } = animal.creature;
  lines.push(
    `  ${literal({
      key,
      realm: entry.realm,
      place: entry.place,
      where: WHERE[key] ?? `in the ${entry.place.toLowerCase()}`,
      lore,
      colors: { ground: tint, groundDots: mix(tint, nook.shade, 0.3), path: mix(tint, '#ffffff', 0.4), hedgeLight: nook.base, hedge: nook.shade, hedgeShade: mix(nook.shade, nook.dark, 0.6), outline: nook.ink, flower: nook.base, flowerCenter: nook.light },
      keepsake: realm.keepsake, gift: realm.gift, air: realm.air,
      name: animal.name, animal: animal.kind, nature: animal.nature, rarity,
      size: Math.max(4, Math.round(18 * scale ** 3) + (hashString(`size:${key}`) % 5) - 2),
      look: { body, eyes, mouth, features, palette, scale },
    })},`
  );
}
writeFileSync(
  'src/shared/worldList.ts',
  `import type { WorldEntry } from './worlds';

/**
 * The 150 worlds, in the order they visit. Written by
 * \`node tools/worlds/bake.mjs\` from the drawings in tools/worlds and the
 * animals in src/client/worlds; change those and bake again.
 */
export const WORLD_LIST: readonly WorldEntry[] = [
${lines.join('\n')}
];
`
);
console.log(`${lines.length} worlds, ${Math.round(bytes / 1024)} KB of pictures`);
