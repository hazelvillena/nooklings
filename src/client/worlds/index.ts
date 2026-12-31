import type { AnimalParts } from '../pixels';
import { ANIMALS, type Animal } from './animals';
import { ANIMALS2 } from './animals2';
import { ANIMALS3 } from './animals3';
import { ANIMALS4 } from './animals4';
import { ANIMALS5 } from './animals5';
import { ANIMALS6 } from './animals6';
import { ANIMALS7 } from './animals7';
import { ANIMALS8 } from './animals8';
import { ANIMALS9 } from './animals9';
import { ANIMALS10 } from './animals10';
import { ANIMALS11 } from './animals11';
import { ANIMALS12 } from './animals12';
import { ANIMALS13 } from './animals13';

/**
 * The 150 animal nooklings, by world key. Names, faces and colors are copied
 * into shared/worldList.ts by `node tools/worlds/bake.mjs`; the painters for
 * ears, wings and shells stay here, in the client.
 */
export const ALL_ANIMALS: Readonly<Record<string, Animal>> = {
  ...ANIMALS, ...ANIMALS2, ...ANIMALS3, ...ANIMALS4, ...ANIMALS5, ...ANIMALS6, ...ANIMALS7,
  ...ANIMALS8, ...ANIMALS9, ...ANIMALS10, ...ANIMALS11, ...ANIMALS12, ...ANIMALS13,
};

/** The painters for a world's nookling; none for the cast of fifty. */
export function partsFor(world: string | undefined): AnimalParts {
  return (world ? ALL_ANIMALS[world]?.parts : undefined) ?? {};
}
