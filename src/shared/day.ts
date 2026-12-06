import { BODIES, CREATURE_PALETTES, CROWNS, EYES, PATTERNS, PLACES, TAILS, type Body, type Crown, type CreaturePalette, type Eyes, type Hideout, type Pattern, type Place, type Tail } from './palettes';
import { createRandom, hashString, pick, shuffled } from './random';

/**
 * The daily content engine. A seed (the UTC date for daily posts) decides the
 * nookling's parts, colors, name and temperament, plus the place it hides in.
 * The answer is deliberately NOT derived here: see server/core/puzzle.ts.
 */

export type Creature = {
  body: Body;
  crown: Crown;
  pattern: Pattern;
  eyes: Eyes;
  tail: Tail;
  palette: CreaturePalette;
  /** Small per-creature shape variation, 0..1. */
  plumpness: number;
  name: string;
  temperament: string;
  rarity: Rarity;
  /** Field-guide size in centimetres, for the journal card. */
  size: number;
  /** Holiday visitors wear a striped scarf in the day's two colors. */
  scarf?: readonly [string, string];
};

/** How rare today's nookling is. Rarer ones sparkle and get a gold card. */
export type Rarity = 'common' | 'uncommon' | 'rare' | 'legendary';

export const RARITY_LABELS: Record<Rarity, string> = {
  common: 'Common',
  uncommon: 'Uncommon',
  rare: 'Rare',
  legendary: 'Legendary',
};

function rollRarity(roll: number): Rarity {
  if (roll < 0.03) return 'legendary';
  if (roll < 0.15) return 'rare';
  if (roll < 0.45) return 'uncommon';
  return 'common';
}

export type Day = { creature: Creature; place: Place; hideout: Hideout };

const NAME_STARTS = ['Pip', 'Bram', 'Moss', 'Tum', 'Fen', 'Wick', 'Dew', 'Nib', 'Clo', 'Bur', 'Grub', 'Sor', 'Thorn', 'Rok', 'Flint', 'Bog', 'Quin', 'Mur', 'Tansy', 'Loam', 'Fern', 'Hob', 'Skib', 'Wren'];
const fieldName = (start: string, end: string): string => `${start}${end}`.replace(/(.)\1\1/g, '$1$1');

/** True for any name the field guide could give a nookling, like "Bramble". */
export function isFieldName(name: string): boolean {
  const lower = name.toLowerCase();
  return NAME_STARTS.some((start) => NAME_ENDS.some((end) => fieldName(start, end).toLowerCase() === lower));
}

/**
 * Every field name in one fixed shuffled order. Daily posts walk through it a
 * day at a time, so no name comes back until all of them have been used.
 */
let nameOrder: string[] | undefined;
function dailyName(day: number): string {
  nameOrder ??= shuffled(createRandom(hashString('field-names')), [...new Set(NAME_STARTS.flatMap((start) => NAME_ENDS.map((end) => fieldName(start, end))))]);
  return nameOrder[((day % nameOrder.length) + nameOrder.length) % nameOrder.length] ?? 'Mossling';
}

/**
 * Special dates bring a special visitor: always legendary, and named on the
 * feed card and in the game, so holidays feel like an occasion.
 */
export const SPECIAL_DAYS: Readonly<Record<string, string>> = {
  '01-01': 'New Year visitor',
  '02-14': 'Valentine visitor',
  '04-01': 'Trickster visitor',
  '10-31': 'Halloween visitor',
  '12-24': 'Winter Eve visitor',
  '12-25': 'Winter visitor',
  '12-31': 'Last visitor of the year',
};

/** Each holiday visitor's scarf: stripe color, then trim color. */
const HOLIDAY_SCARVES: Readonly<Record<string, readonly [string, string]>> = {
  '01-01': ['#f2c94c', '#2d3a6b'],
  '02-14': ['#f27aa0', '#fff4f6'],
  '04-01': ['#7fc04a', '#9a6ad6'],
  '10-31': ['#f08a24', '#2a2230'],
  '12-24': ['#d23b3b', '#fff4f6'],
  '12-25': ['#d23b3b', '#3f8a4a'],
  '12-31': ['#f2c94c', '#2a2230'],
};

/** Winter holidays: snow has fallen, whatever the place. */
const SNOW_DAYS = new Set(['12-24', '12-25', '12-31', '01-01']);
export function isSnowDay(seed: string): boolean {
  return SNOW_DAYS.has(seedDate(seed)?.slice(5) ?? '');
}

/** The same place under fresh snow: pale ground, holly flowers, icy water. */
function snowedIn(place: Place): Place {
  return { ...place, ground: '#e6eef0', groundDots: '#cbd9df', path: '#f7fafb', flower: '#d23b3b', flowerCenter: '#2e6b3c', waterColor: '#bcdcea' };
}

/** "a Halloween visitor", "a winter eve visitor": the special visitor mid-sentence. */
export function specialPhrase(seed: string): string | undefined {
  const name = specialDay(seed);
  // "Winter Eve visitor" reads "a winter eve visitor" mid-sentence.
  return name?.replace(/^(Winter Eve|Winter|Last)\b/, (words) => words.toLowerCase());
}

/** The special visitor for a daily seed, if today is one of those dates. */
export function specialDay(seed: string): string | undefined {
  const date = seedDate(seed);
  return date ? SPECIAL_DAYS[date.slice(5)] : undefined;
}

const NAME_ENDS = ['wort', 'ling', 'kin', 'bun', 'pod', 'let', 'nub', 'ble', 'nook', 'puff', 'tusk', 'mop', 'snout', 'bark', 'whisk', 'tuft', 'drop', 'paw'];
const TEMPERAMENTS = [
  'bold and nosy',
  'a fearless explorer',
  'grumpy until fed',
  'shy but greedy',
  'very curious',
  'sleepy',
  'a little vain',
  'easily startled',
  'fond of puddles',
  'picky',
  'friendly once fed',
];

/**
 * Daily seeds are the date, YYYY-MM-DD. When the sub picked the place in the
 * comments, the seed carries it: YYYY-MM-DD@mossy-ruins. Practice seeds are
 * anything else.
 */
const DAILY_SEED = /^(\d{4}-\d{2}-\d{2})(?:@([a-z-]+))?$/;

/** The date part of a daily seed; undefined for practice seeds. */
export function seedDate(seed: string): string | undefined {
  return DAILY_SEED.exec(seed)?.[1];
}

export function placeSlug(place: Pick<Place, 'name'>): string {
  return place.name.toLowerCase().replace(/[^a-z]+/g, '-');
}

/** The place the sub picked for this seed, if it did. */
export function pickedPlace(seed: string): Place | undefined {
  const slug = DAILY_SEED.exec(seed)?.[2];
  return slug ? PLACES.find((place) => placeSlug(place) === slug) : undefined;
}

/** A daily seed with the sub's pick in it. */
export function seedWithPlace(date: string, place: Place): string {
  return `${date}@${placeSlug(place)}`;
}

/** Days since 1970 for a daily seed; undefined for practice seeds. */
function dayNumber(seed: string): number | undefined {
  const date = seedDate(seed);
  if (!date) return undefined;
  const time = Date.parse(`${date}T00:00:00Z`);
  return Number.isNaN(time) ? undefined : Math.floor(time / 86_400_000);
}

function cycleOrder<T>(list: readonly T[], salt: string, cycle: number): T[] {
  return shuffled(createRandom(hashString(`${salt}:${cycle}`)), list);
}

/**
 * Daily rotation: each run of list.length days uses every item once, in a
 * shuffled order, and never the same item two days in a row (even across
 * runs). With 13 places, every 13 days visit every place.
 */
export function rotation<T>(list: readonly T[], salt: string, day: number): T {
  const length = list.length;
  const cycle = Math.floor(day / length);
  const order = cycleOrder(list, salt, cycle);
  // If this run would start with the item the last run ended on, swap its
  // first two. Runs only ever swap their first two, so last items stay put.
  if (length > 2 && order[0] === cycleOrder(list, salt, cycle - 1)[length - 1]) {
    [order[0], order[1]] = [order[1] as T, order[0] as T];
  }
  return order[day - cycle * length] as T;
}

/** Same seed, same nookling and place, on every device and on the server. */
export function generateDay(seed: string): Day {
  // The sub's place pick changes the place only, never the nookling.
  const random = createRandom(hashString(`look:${seedDate(seed) ?? seed}`));
  const day = dayNumber(seed);
  const rolledBody = pick(random, BODIES);
  const rolledCrown = pick(random, CROWNS);
  const creature: Creature = {
    // Daily posts rotate body and crown so neighbors never look alike.
    body: day === undefined ? rolledBody : rotation(BODIES, 'body', day),
    crown: day === undefined ? rolledCrown : rotation(CROWNS, 'crown', day),
    pattern: pick(random, PATTERNS),
    eyes: pick(random, EYES),
    // Tails roll on their own stream so adding parts never reshuffles the rest.
    tail: pick(createRandom(hashString(`tail:${seedDate(seed) ?? seed}`)), TAILS),
    palette: CREATURE_PALETTES[0] ?? fallbackPalette(),
    plumpness: random(),
    // Daily posts walk through every field name before any repeats.
    name: ((rolled) => (day === undefined ? rolled : dailyName(day)))(fieldName(pick(random, NAME_STARTS), pick(random, NAME_ENDS))),
    temperament: pick(random, TEMPERAMENTS),
    rarity: ((rolled) => (specialDay(seed) ? 'legendary' : rolled))(rollRarity(random())),
    size: 8 + Math.round(random() * 14),
  };
  const rolledPlace = pick(random, PLACES);
  const usual = pickedPlace(seed) ?? (day === undefined ? rolledPlace : rotation(PLACES, 'place', day));
  const place = isSnowDay(seed) ? snowedIn(usual) : usual;
  const scarf = HOLIDAY_SCARVES[seedDate(seed)?.slice(5) ?? ''];
  if (scarf) creature.scarf = scarf;
  // Pick a body color that stands out from the hedge, so the nookling never
  // blends in. Palettes are tried in a seeded order; the most distant wins.
  const candidates = shuffled(random, CREATURE_PALETTES);
  creature.palette = candidates.reduce((best, palette) =>
    colorDistance(palette.base, place.hedge) > colorDistance(best.base, place.hedge) * 1.35 ? palette : best
  , candidates[0] ?? fallbackPalette());
  const hideout = pick(random, place.hideouts);
  return { creature, place, hideout };
}

/**
 * A new nookling arrives at 12:00 UTC: 7 AM in New York (8 AM in summer),
 * 4 AM in Los Angeles, noon in London. Morning in the Americas, so people
 * can play it with their coffee. The scheduler in devvit.json matches it.
 */
export const ARRIVAL_UTC_HOUR = 12;

/** When the next nookling arrives: the next 12:00 UTC. */
export function nextArrival(now = new Date()): Date {
  const today = Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate(), ARRIVAL_UTC_HOUR);
  return new Date(now.getTime() >= today ? today + 86_400_000 : today);
}

/** That time on the player's own clock, e.g. "7 PM" (8 PM in summer in New York). */
export function arrivalLabel(now = new Date()): string {
  const at = nextArrival(now);
  return at.toLocaleTimeString([], at.getMinutes() ? { hour: 'numeric', minute: '2-digit' } : { hour: 'numeric' });
}

/**
 * The puzzle day, YYYY-MM-DD. Each day starts at 12:00 UTC the day before,
 * when its nookling arrives: it is the UTC date 12 hours ahead. Moving the
 * arrival this way only ever brings the next day sooner, so no player sees
 * a day twice.
 */
export function getUtcDate(date = new Date()): string {
  return new Date(date.getTime() + (24 - ARRIVAL_UTC_HOUR) * 3_600_000).toISOString().slice(0, 10);
}

function fallbackPalette(): CreaturePalette {
  const palette = CREATURE_PALETTES[0];
  if (!palette) throw new Error('No creature palettes defined.');
  return palette;
}

/** Rough perceptual distance between two #rrggbb colors (redmean formula). */
export function colorDistance(a: string, b: string): number {
  const parse = (hex: string) => [1, 3, 5].map((index) => parseInt(hex.slice(index, index + 2), 16) || 0);
  const [r1 = 0, g1 = 0, b1 = 0] = parse(a);
  const [r2 = 0, g2 = 0, b2 = 0] = parse(b);
  const mean = (r1 + r2) / 2;
  const dr = r1 - r2;
  const dg = g1 - g2;
  const db = b1 - b2;
  return Math.sqrt((2 + mean / 256) * dr * dr + 4 * dg * dg + (2 + (255 - mean) / 256) * db * db);
}

/**
 * Places the sub may pick for tomorrow: four places not seen in the last
 * three days (today's seed and the two before it), so picks can't loop.
 */
export function placeChoices(recentSeeds: readonly string[]): Place[] {
  const recent = new Set(recentSeeds.map((seed) => generateDay(seed).place.name));
  // Four at most, seeded by today, so the vote stays a quick pick.
  const fresh = PLACES.filter((place) => !recent.has(place.name));
  const order = shuffled(createRandom(hashString(`choices:${recentSeeds[0] ?? ''}`)), fresh).slice(0, PLACE_CHOICES);
  return fresh.filter((place) => order.includes(place));
}

/** How many places the sub can pick from for tomorrow. */
export const PLACE_CHOICES = 4;
