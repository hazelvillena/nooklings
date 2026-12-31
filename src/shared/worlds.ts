import type { Creature, Rarity } from './day';
import type { Body, CreaturePalette, Eyes, Feature, Mouth, Place, Prop } from './palettes';
import type { Gift } from './gifts';
import { WORLD_LIST } from './worldList';

/**
 * The 150 worlds (ADR 0049): each is one place with one animal nookling who
 * lives there. From WORLDS_START the daily post walks this list instead of
 * pairing the cast of fifty with the thirteen places.
 */

/** What drifts through the air of a place. */
export type Air = 'butterfly' | 'firefly' | 'leaf' | 'mote';

export type WorldEntry = {
  /** Names its picture, public/worlds/<key>.png, and its nookling's painters. */
  key: string;
  realm: string;
  place: string;
  /** The place mid-sentence: "Something is rustling <where>". */
  where: string;
  lore: string;
  colors: Pick<Place, 'ground' | 'groundDots' | 'path' | 'hedgeLight' | 'hedge' | 'hedgeShade' | 'outline' | 'flower' | 'flowerCenter'>;
  keepsake: Prop;
  gift: Gift;
  air: Air;
  name: string;
  animal: string;
  nature: string;
  rarity: Rarity;
  size: number;
  look: { body: Body; eyes: Eyes; mouth: Mouth; features: readonly Feature[]; palette: CreaturePalette; scale: number };
};

/**
 * The first day of the new lineup: the day after the last of the fifty has
 * had its visit. Every earlier date keeps its nookling and place.
 */
export const WORLDS_START = '2027-01-26';

/** A world as a Place, so the theme, the atlas and the vote treat it like any other. */
function placeOf(world: WorldEntry): Place {
  return { name: world.place, lore: world.lore, ...world.colors, water: 'none', waterColor: world.colors.hedgeLight, hideouts: ['nook'], props: [world.keepsake], keepsake: world.keepsake, world: world.key };
}

export const WORLD_PLACES: readonly Place[] = WORLD_LIST.map(placeOf);

const BY_KEY = new Map(WORLD_LIST.map((world, index) => [world.key, { world, place: WORLD_PLACES[index] ?? placeOf(world) }]));

export function worldByKey(key: string | undefined): WorldEntry | undefined {
  return key ? BY_KEY.get(key)?.world : undefined;
}

export function worldPlace(key: string): Place | undefined {
  return BY_KEY.get(key)?.place;
}

/** The nookling who lives in a world. */
export function worldCreature(world: WorldEntry): Creature {
  return { ...world.look, crown: 'none', pattern: 'plain', tail: 'none', plumpness: 0.5, name: world.name, temperament: world.nature, rarity: world.rarity, size: world.size, world: world.key, animal: world.animal };
}

/** Worlds that belong to one day of the year, and holidays that ask for snow. */
const DATED_WORLDS: Readonly<Record<string, string>> = {
  '01-01': 'newYear',
  '02-14': 'heartGarden',
  '06-21': 'midsummer',
  '10-31': 'pumpkinNight',
  '12-24': 'snowGlobe',
  '12-25': 'igloos',
  '12-31': 'aurora',
};

/** Easter Sunday, MM-DD (the anonymous Gregorian computus). */
export function easter(year: number): string {
  const a = year % 19;
  const b = Math.floor(year / 100);
  const c = year % 100;
  const d = (19 * a + b - Math.floor(b / 4) - Math.floor((b - Math.floor((b + 8) / 25) + 1) / 3) + 15) % 30;
  const e = (32 + 2 * (b % 4) + 2 * Math.floor(c / 4) - d - (c % 4)) % 7;
  const m = Math.floor((a + 11 * d + 22 * e) / 451);
  const days = d + e - 7 * m + 114;
  return `${String(Math.floor(days / 31)).padStart(2, '0')}-${String((days % 31) + 1).padStart(2, '0')}`;
}

/** The world that owns this date, if one does. */
export function datedWorld(date: string): string | undefined {
  const day = date.slice(5);
  return day === easter(Number(date.slice(0, 4))) ? 'eggMeadow' : DATED_WORLDS[day];
}

/** The worlds that take turns: all but the five special days. */
const TURNS = WORLD_LIST.filter((world) => world.realm !== 'Special days');

const dayOf = (date: string): number => Math.floor(Date.parse(`${date}T00:00:00Z`) / 86_400_000);

/** True once the new lineup has begun. */
export function hasWorlds(date: string | undefined): date is string {
  return date !== undefined && date >= WORLDS_START;
}

/** The world whose turn it is, `ahead` days after this date. */
function turn(date: string, ahead = 0): WorldEntry {
  const length = TURNS.length;
  const index = dayOf(date) - dayOf(WORLDS_START) + ahead;
  const world = TURNS[((index % length) + length) % length];
  if (!world) throw new Error('No worlds defined.');
  return world;
}

/**
 * The world for a date: the day's own if it has one, then the sub's pick,
 * then the next in turn. A second edition skips ahead.
 */
export function worldFor(date: string, picked?: string, edition = 1): WorldEntry {
  return worldByKey(datedWorld(date)) ?? worldByKey(picked) ?? turn(date, 13 * (edition - 1));
}

/** How far ahead the vote reaches: far enough that nobody has just been there, or is about to go. */
const VOTE_AHEAD = { from: 40, to: 110 } as const;

/** Worlds the sub could bring forward to this date. None when the date has its own. */
export function worldCandidates(date: string): Place[] {
  if (datedWorld(date)) return [];
  return Array.from({ length: VOTE_AHEAD.to - VOTE_AHEAD.from }, (_, index) => worldPlace(turn(date, VOTE_AHEAD.from + index).key)).filter((place) => place !== undefined);
}
