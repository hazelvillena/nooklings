import { generateDay } from './day';
import { worldByKey } from './worlds';
import { createRandom, hashString, pick } from './random';

/**
 * Gifts: every befriended nookling brings something for your Home. You pick
 * one of two: a keepsake from the place you met it, or the friend's own
 * pick, which is a keepsake, an accessory it wears from then on, or the next
 * upgrade for the stump. Keepsakes can be dragged around the yard. Missed
 * days bring nothing.
 *
 * Positions are in art pixels of the 200 x 128 home scene: the top-left of
 * the keepsake's art.
 */
export const GIFTS = [
  'lantern',
  'flowerpot',
  'birdhouse',
  'bunting',
  'toadstool',
  'crystals',
  'honeypot',
  'bellpost',
  'berrybush',
  'pond',
  'bench',
  'snowman',
  'pumpkin',
  'shells',
  'cactus',
  'pinecones',
  // The next step of the stump's upgrades (see STUMP_UPGRADES).
  'upgrade',
  // Accessories: worn by the friend who brought them.
  'bow',
  'halo',
  'crown',
  'leafhat',
] as const;
export type Gift = (typeof GIFTS)[number];

export const GIFT_LABELS: Record<Gift, string> = {
  lantern: 'Paper lantern',
  flowerpot: 'Flower pot',
  birdhouse: 'Birdhouse',
  bunting: 'Bunting',
  toadstool: 'Big toadstool',
  crystals: 'Crystal cluster',
  honeypot: 'Honey pot',
  bellpost: 'Bell post',
  berrybush: 'Berry bush',
  pond: 'Little pond',
  bench: 'Garden bench',
  snowman: 'Snowman',
  pumpkin: 'Pumpkin',
  shells: 'Shell pile',
  cactus: 'Potted cactus',
  pinecones: 'Pinecone pile',
  upgrade: 'Stump upgrade',
  bow: 'Ribbon bow',
  halo: 'Little halo',
  crown: 'Flower crown',
  leafhat: 'Leaf hat',
};

/** Accessories: the friend who brought one wears it in Home and on its card. */
export const WEARABLES = ['bow', 'halo', 'crown', 'leafhat'] as const satisfies readonly Gift[];
export type Wearable = (typeof WEARABLES)[number];
export function isWearable(gift: Gift): gift is Wearable {
  return (WEARABLES as readonly Gift[]).includes(gift);
}

/** Gifts that stand in the yard and can be arranged. */
export function isPlaceable(gift: Gift): boolean {
  return gift !== 'upgrade' && !isWearable(gift);
}

/** The stump grows in this order, one step per upgrade picked. */
export const STUMP_UPGRADES = ['window', 'moss', 'lantern', 'flowerbox', 'chimney', 'mat', 'sign'] as const;
export type StumpUpgrade = (typeof STUMP_UPGRADES)[number];
export const UPGRADE_LABELS: Record<StumpUpgrade, string> = {
  window: 'A round window',
  moss: 'A moss roof',
  lantern: 'A porch lantern',
  flowerbox: 'A flower box',
  chimney: 'A little chimney',
  mat: 'A welcome mat',
  sign: 'A name sign',
};

/** Upgrades already on the stump, from a yard. */
export function stumpLevel(yard: Yard): number {
  return Object.values(yard).filter((spot) => spot.gift === 'upgrade').length;
}

/** The upgrade the next "Stump upgrade" gift adds, or none once it's all done. */
export function nextUpgrade(level: number): StumpUpgrade | undefined {
  return STUMP_UPGRADES[level];
}

/** Gifts drawn in the nookling's own colors. */
export const TINTED_GIFTS: readonly Gift[] = ['lantern', 'flowerpot', 'birdhouse', 'bunting', 'toadstool', 'crystals'];

/** What each place sends home. */
const PLACE_GIFTS: Record<string, Gift> = {
  Meadow: 'bench',
  'Pine ridge': 'snowman',
  Riverbank: 'pond',
  'Mushroom grove': 'toadstool',
  'Autumn lane': 'pumpkin',
  'Mossy ruins': 'pond',
  'Paddy at dusk': 'lantern',
  'Sandy cove': 'shells',
  'Lantern hollow': 'lantern',
  'Crystal hollow': 'crystals',
  'Berry thicket': 'berrybush',
  'Birch wood': 'birdhouse',
  'Cactus flats': 'cactus',
};

const KEEPSAKE_GIFTS: readonly Gift[] = ['honeypot', 'bellpost', 'flowerpot', 'birdhouse', 'bunting', 'toadstool', 'lantern', 'crystals', 'pinecones'];

export function isGift(value: unknown): value is Gift {
  return typeof value === 'string' && (GIFTS as readonly string[]).includes(value);
}

/** The two gifts a nookling offers: one from its place, one from itself. Same for every player. */
export function giftChoices(seed: string): [Gift, Gift] {
  const { place } = generateDay(seed);
  const fromPlace = PLACE_GIFTS[place.name] ?? worldByKey(place.world)?.gift ?? 'bench';
  const random = createRandom(hashString(`gift:${seed}`));
  const keepsake = pick(random, KEEPSAKE_GIFTS.filter((gift) => gift !== fromPlace));
  // The friend's own pick: a keepsake, something to wear, or the stump's next upgrade.
  const kind = random();
  const fromFriend: Gift = kind < 0.34 ? keepsake : kind < 0.72 ? pick(random, WEARABLES) : 'upgrade';
  return [fromPlace, fromFriend];
}

/** Where a gift may stand in the home scene (top-left, art pixels). */
export const GIFT_AREA = { left: 0, top: 24, right: 200, bottom: 128 } as const;

export type GiftSpot = { gift: Gift; x: number; y: number };
/** Your yard: the gift each friend brought, by the friend's seed. */
export type Yard = Record<string, GiftSpot>;

/** Keep a position inside the yard, in whole art pixels. */
export function clampSpot(x: number, y: number): { x: number; y: number } {
  const clamp = (value: number, low: number, high: number) => Math.min(high, Math.max(low, Math.round(Number.isFinite(value) ? value : low)));
  return { x: clamp(x, GIFT_AREA.left, GIFT_AREA.right - 8), y: clamp(y, GIFT_AREA.top, GIFT_AREA.bottom - 8) };
}

/** Starting spots for new gifts, around the edges first so the middle stays open. */
export const GIFT_SPOTS: readonly (readonly [number, number])[] = [
  [8, 92], [170, 92], [40, 104], [140, 104], [10, 64], [176, 64], [72, 108], [108, 108],
  [26, 80], [158, 80], [48, 70], [140, 70], [88, 96], [4, 108], [184, 108], [120, 88],
];

/** The next free starting spot, for the n-th gift in the yard. */
export function defaultSpot(index: number): { x: number; y: number } {
  const [x, y] = GIFT_SPOTS[index % GIFT_SPOTS.length] ?? [8, 92];
  // A second lap shifts a little, so gifts never land exactly on each other.
  const lap = Math.floor(index / GIFT_SPOTS.length);
  return clampSpot(x + lap * 6, y - lap * 4);
}
