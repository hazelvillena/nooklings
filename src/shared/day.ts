import { CREATURE_PALETTES, HIDEOUT_LABELS, PLACES, type Body, type Crown, type CreaturePalette, type Eyes, type Feature, type Hideout, type Mouth, type Pattern, type Place, type Tail } from './palettes';
import { CAST, type CastMember } from './roster';
import { createRandom, hashString, pick, shuffled } from './random';
import { visitorDate, visitorNumber } from './rules';
import { datedWorld, easter, hasWorlds, WORLD_PLACES, worldByKey, worldCandidates, worldCreature, worldFor, worldPlace } from './worlds';
import { WORLD_LIST } from './worldList';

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
  mouth: Mouth;
  features: readonly Feature[];
  tail: Tail;
  palette: CreaturePalette;
  /** Small per-creature shape variation, 0..1. */
  plumpness: number;
  /** How big it is drawn, from 0.7 (a pebble) to 1.2 (a gentle giant). */
  scale: number;
  name: string;
  temperament: string;
  rarity: Rarity;
  /** Field-guide size in centimetres, for the journal card. */
  size: number;
  /** Holiday visitors wear a striped scarf in the day's two colors. */
  scarf?: readonly [string, string];
  /** Set for the animal nooklings of the 150 worlds: whose painters to use. */
  world?: string;
  /** The animal it takes after, like "tree frog". */
  animal?: string;
};

/** How rare today's nookling is. Rarer ones sparkle and get a gold card. */
export type Rarity = 'common' | 'uncommon' | 'rare' | 'legendary';

export const RARITY_LABELS: Record<Rarity, string> = {
  common: 'Common',
  uncommon: 'Uncommon',
  rare: 'Rare',
  legendary: 'Legendary',
};


export type Day = { creature: Creature; place: Place; hideout: Hideout };

/** True for any name the field guide gives a nookling, like "Bramble". */
export function isFieldName(name: string): boolean {
  const lower = name.toLowerCase();
  return CAST.some((member) => member.name.toLowerCase() === lower) || WORLD_LIST.some((world) => world.name.toLowerCase() === lower);
}

/** Days since the cast's first day: 2026-12-07 is Dimple. */
const CAST_EPOCH = Math.floor(Date.parse('2026-12-07T00:00:00Z') / 86_400_000);

/** Old cast names that saved seeds may still carry. */
const RENAMED: Readonly<Record<string, string>> = { Pipkin: 'Dimple' };

/**
 * The field name is a kind of nookling, not a name: "a tumble", like "a
 * robin". The sub gives each visitor its own name in the comments.
 */
export function kindName(creature: Pick<Creature, 'name'>): string {
  return creature.name.toLowerCase();
}

/** "a tumble", "an oakling": the kind with its article, mid-sentence. */
export function aKind(creature: Pick<Creature, 'name'>): string {
  const kind = kindName(creature);
  return `${/^[aeiou]/.test(kind) ? 'an' : 'a'} ${kind}`;
}

/** "Pip the tumble" once named, otherwise "the tumble". */
export function theNookling(creature: Pick<Creature, 'name'>, nickname?: string): string {
  return nickname ? nickname : `the ${kindName(creature)}`;
}

/** First letter up, for the start of a sentence. */
export function capitalize(text: string): string {
  return text.charAt(0).toUpperCase() + text.slice(1);
}

/**
 * Today's cast member. Daily posts walk the cast in order, one a day, so all
 * fifty visit before anyone comes back; practice seeds pick one by hash,
 * and a "cast:Name" seed picks that one.
 */
export function castMember(seed: string): CastMember {
  // "cast:Dimple" asks for one nookling by name (the welcome friends use it).
  // Renamed nooklings keep answering to their old seed, which yards store.
  const wanted = seed.startsWith('cast:') ? (RENAMED[seed.slice(5)] ?? seed.slice(5)) : undefined;
  const named = wanted ? CAST.find((member) => member.name === wanted) : undefined;
  if (named) return named;
  // A visitor comes from far along the cast: never today's nookling, nor one
  // due in the next few weeks (ADR 0038).
  const visitorDay = visitorDate(seed);
  if (visitorDay) {
    const base = (dayNumber(visitorDay) ?? 0) - CAST_EPOCH;
    const offset = 20 + 9 * (visitorNumber(seed) ?? 1);
    const length = CAST.length;
    return CAST[(((base + offset) % length) + length) % length] ?? (CAST[0] as CastMember);
  }
  const day = dayNumber(seed);
  // A second edition skips ahead in the cast, clear of tomorrow and the visitors.
  const index = day === undefined ? hashString(`cast:${seed}`) : day - CAST_EPOCH + 13 * (seedEdition(seed) - 1);
  const length = CAST.length;
  return CAST[((index % length) + length) % length] ?? (CAST[0] as CastMember);
}

/**
 * Special dates bring a holiday nookling: always legendary, and named on the
 * feed card and in the game, so holidays feel like an occasion.
 */
export const SPECIAL_DAYS: Readonly<Record<string, string>> = {
  '01-01': 'New Year nookling',
  '02-14': 'Valentine nookling',
  '04-01': 'Trickster nookling',
  '10-31': 'Halloween nookling',
  '12-24': 'Winter Eve nookling',
  '12-25': 'Winter nookling',
  '12-31': 'Last nookling of the year',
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

/** "a Halloween nookling", "a winter eve nookling": the holiday nookling mid-sentence. */
export function specialPhrase(seed: string): string | undefined {
  const name = specialDay(seed);
  // "Winter Eve nookling" reads "a winter eve nookling" mid-sentence.
  return name?.replace(/^(Winter Eve|Winter|Last)\b/, (words) => words.toLowerCase());
}

/** The special visitor for a daily seed, if today is one of those dates. */
export function specialDay(seed: string): string | undefined {
  const date = seedDate(seed);
  if (!date) return undefined;
  // Two more special days came with the 150 worlds.
  if (hasWorlds(date) && date.slice(5) === easter(Number(date.slice(0, 4)))) return 'Easter nookling';
  if (hasWorlds(date) && date.endsWith('-06-21')) return 'Midsummer nookling';
  return SPECIAL_DAYS[date.slice(5)];
}

/**
 * Daily seeds are the date, YYYY-MM-DD. When the sub picked the place in the
 * comments, the seed carries it: YYYY-MM-DD@mossy-ruins. Practice seeds are
 * anything else.
 */
const DAILY_SEED = /^(\d{4}-\d{2}-\d{2})(?:@([a-z-]+))?(?:~([2-9]))?$/;

/**
 * A second edition of a day ("2026-12-07~2"): a fresh nookling, place and
 * answer on the same date. Used once, when the clock change (ADR 0034) made
 * Dec 7 last two days. Every other seed is edition 1.
 */
export function seedEdition(seed: string): number {
  return Number(DAILY_SEED.exec(seed)?.[3] ?? 1);
}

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
  if (!slug) return undefined;
  const date = seedDate(seed);
  // From the first day of the worlds, only a world can be picked, and a day
  // with its own world keeps it.
  if (hasWorlds(date)) return datedWorld(date) ? undefined : WORLD_PLACES.find((place) => placeSlug(place) === slug);
  return PLACES.find((place) => placeSlug(place) === slug);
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

/** A day of the new lineup: a world and the nookling who lives there. */
function worldDay(seed: string, date: string): Day {
  const world = worldFor(date, pickedPlace(seed)?.world, seedEdition(seed));
  const place = worldPlace(world.key);
  if (!place) throw new Error(`No place for world ${world.key}.`);
  const creature = worldCreature(world);
  if (specialDay(seed)) creature.rarity = 'legendary';
  // The five special days are dressed by their own drawing.
  const scarf = world.realm === 'Special days' ? undefined : HOLIDAY_SCARVES[date.slice(5)];
  if (scarf) creature.scarf = scarf;
  return { creature, place, hideout: 'nook' };
}

/** The place mid-sentence: "in the mossy ruins", "behind the waterfall". */
export function whereIs(place: Pick<Place, 'name' | 'world'>): string {
  return worldByKey(place.world)?.where ?? `in the ${place.name.toLowerCase()}`;
}

/** Where the day's nookling hides: "in an old tree stump", "behind the waterfall". */
export function hidingSpot({ place, hideout }: Pick<Day, 'place' | 'hideout'>): string {
  return place.world ? whereIs(place) : `in ${HIDEOUT_LABELS[hideout]}`;
}

/** Any place by its name, old or new. */
export function findPlace(name: string | undefined): Place | undefined {
  return PLACES.find((place) => place.name === name) ?? WORLD_PLACES.find((place) => place.name === name);
}

/** Same seed, same nookling and place, on every device and on the server. */
export function generateDay(seed: string): Day {
  const date = seedDate(seed);
  if (hasWorlds(date)) return worldDay(seed, date);
  // The sub's place pick changes the place only, never the nookling.
  const edition = seedEdition(seed);
  const random = createRandom(hashString(`look:${seedDate(seed) ?? seed}${edition > 1 ? `~${edition}` : ''}`));
  const day = dayNumber(seed);
  const member = castMember(seed);
  // The look comes from the cast now, but the same draws are still taken from
  // the seed's stream, so every earlier day keeps its place and hiding spot.
  const skip = (count: number): void => {
    for (let index = 0; index < count; index += 1) random();
  };
  skip(4);
  const plumpness = random();
  skip(5);
  const creature: Creature = {
    body: member.body,
    crown: member.crown,
    pattern: member.pattern,
    eyes: member.eyes,
    mouth: member.mouth,
    features: member.features,
    tail: member.tail,
    palette: member.palette,
    plumpness,
    scale: member.scale,
    name: member.name,
    temperament: member.nature,
    rarity: specialDay(seed) ? 'legendary' : member.rarity,
    size: member.size,
  };
  const rolledPlace = pick(random, PLACES);
  const usual = pickedPlace(seed) ?? (day === undefined ? rolledPlace : rotation(PLACES, 'place', day + 6 * (edition - 1)));
  const place = isSnowDay(seed) ? snowedIn(usual) : usual;
  const scarf = HOLIDAY_SCARVES[seedDate(seed)?.slice(5) ?? ''];
  if (scarf) creature.scarf = scarf;
  // Each nookling keeps its own colors, unless they would blend into this
  // place's hedge: then it borrows the body color that stands out most.
  const candidates = shuffled(random, CREATURE_PALETTES);
  if (colorDistance(creature.palette.base, place.hedge) < 130) {
    creature.palette = candidates.reduce((best, palette) =>
      colorDistance(palette.base, place.hedge) > colorDistance(best.base, place.hedge) ? palette : best
    , candidates[0] ?? fallbackPalette());
  }
  const hideout = pick(random, place.hideouts);
  return { creature, place, hideout };
}

/**
 * A new nookling arrives at 12:00 UTC: 7 AM in New York (8 AM in summer),
 * 4 AM in Los Angeles, noon in London. Morning in the Americas, so people
 * can play it with their coffee. The scheduler in devvit.json matches it.
 */
export const ARRIVAL_UTC_HOUR = 12;

/** Set in the phone app, where a day starts at this hour on the phone's own clock. */
let localArrivalHour: number | undefined;

/**
 * Start days on the phone's own clock instead of at 12:00 UTC. Reddit needs
 * one moment for everyone, since a day is one shared post; the app has no one
 * to line up with, so a new nookling comes in the morning everywhere.
 */
export function useLocalArrival(hour: number | undefined): void {
  localArrivalHour = hour;
}

/** When the next nookling arrives: the next 12:00 UTC (in the app, the next local morning). */
export function nextArrival(now = new Date()): Date {
  if (localArrivalHour !== undefined) {
    const later = now.getHours() >= localArrivalHour ? 1 : 0;
    return new Date(now.getFullYear(), now.getMonth(), now.getDate() + later, localArrivalHour);
  }
  const today = Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate(), ARRIVAL_UTC_HOUR);
  return new Date(now.getTime() >= today ? today + 86_400_000 : today);
}

/** That time on the player's own clock, e.g. "7 PM" (8 PM in summer in New York). */
export function arrivalLabel(now = new Date()): string {
  const at = nextArrival(now);
  return at.toLocaleTimeString([], at.getMinutes() ? { hour: 'numeric', minute: '2-digit' } : { hour: 'numeric' });
}

/**
 * The puzzle day, YYYY-MM-DD. A day starts at 12:00 UTC on that date, when
 * its nookling arrives (7 AM in New York), and runs until the next arrival:
 * it is the UTC date 12 hours earlier. So a post's date, its weekday twist
 * and any holiday visitor match the local calendar in the Americas and
 * Europe. (Before Dec 7, 2026 the day ran 12 hours ahead instead; the
 * switch made Dec 7 last two days, once.)
 */
export function getUtcDate(date = new Date()): string {
  if (localArrivalHour !== undefined) {
    const early = date.getHours() < localArrivalHour ? 1 : 0;
    // Noon UTC on the local calendar day, so the ISO date is that day everywhere.
    return new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate() - early, 12)).toISOString().slice(0, 10);
  }
  return new Date(date.getTime() - ARRIVAL_UTC_HOUR * 3_600_000).toISOString().slice(0, 10);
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
 * Once tomorrow is a day of the new lineup, the choices are worlds instead,
 * and there is no vote on the eve of a day that has its own world.
 */
export function placeChoices(recentSeeds: readonly string[]): Place[] {
  const recent = new Set(recentSeeds.map((seed) => generateDay(seed).place.name));
  const today = seedDate(recentSeeds[0] ?? '');
  const tomorrow = today ? new Date(Date.parse(`${today}T00:00:00Z`) + 86_400_000).toISOString().slice(0, 10) : undefined;
  // Four at most, seeded by today, so the vote stays a quick pick.
  const fresh = (hasWorlds(tomorrow) ? worldCandidates(tomorrow) : PLACES).filter((place) => !recent.has(place.name));
  const order = shuffled(createRandom(hashString(`choices:${recentSeeds[0] ?? ''}`)), fresh).slice(0, PLACE_CHOICES);
  return fresh.filter((place) => order.includes(place));
}

/** How many places the sub can pick from for tomorrow. */
export const PLACE_CHOICES = 4;
