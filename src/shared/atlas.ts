/**
 * The places atlas: the second collection, next to the nooklings.
 *
 * Every day happens in one place and one hiding spot ("nook"). Playing a day
 * marks the place visited and the nook found. Finding every nook a place
 * allows explores it and earns its postcard. All of it is derived from the
 * journal's seeds, so the server stores nothing new.
 */
import { generateDay } from './day';
import { PLACES, type Hideout, type Place } from './palettes';
import { WORLD_PLACES } from './worlds';

export type PlaceProgress = {
  place: Place;
  visits: number;
  nooks: Hideout[];
  explored: boolean;
};

export type Discoveries = {
  newPlace: boolean;
  newNook: boolean;
  explored: boolean;
  nooksFound: number;
  nooksTotal: number;
};

/** Short names for nooks, for pips and ribbons. */
export const NOOK_NAMES: Record<Hideout, string> = {
  hedge: 'Hedge',
  stump: 'Stump',
  log: 'Log',
  rocks: 'Rocks',
  roots: 'Roots',
  nook: 'Nook',
};

/** Progress for every place, in atlas order, from the seeds a player has played. */
export function atlasProgress(seeds: readonly string[], worldsOpen = false): PlaceProgress[] {
  const found = new Map<string, { visits: number; nooks: Set<Hideout> }>();
  for (const seed of seeds) {
    const { place, hideout } = generateDay(seed);
    const entry = found.get(place.name) ?? { visits: 0, nooks: new Set<Hideout>() };
    entry.visits += 1;
    entry.nooks.add(hideout);
    found.set(place.name, entry);
  }
  // The old places can't be reached once the worlds open, nor the worlds
  // before that: either way, a page only waits for places you can still visit.
  const visited = (place: Place): boolean => found.has(place.name);
  const pages = worldsOpen ? [...PLACES.filter(visited), ...WORLD_PLACES] : [...PLACES, ...WORLD_PLACES.filter(visited)];
  return pages.map((place) => {
    const entry = found.get(place.name);
    const nooks = place.hideouts.filter((nook) => entry?.nooks.has(nook));
    return { place, visits: entry?.visits ?? 0, nooks, explored: nooks.length === place.hideouts.length };
  });
}

/** What today's day adds to the atlas, given the seeds played before it. */
export function discoveriesFor(todaySeed: string, earlierSeeds: readonly string[]): Discoveries {
  const { place, hideout } = generateDay(todaySeed);
  const before = atlasProgress(earlierSeeds.filter((seed) => seed !== todaySeed)).find((entry) => entry.place.name === place.name);
  const after = atlasProgress([...earlierSeeds, todaySeed]).find((entry) => entry.place.name === place.name);
  return {
    newPlace: !before || before.visits === 0,
    newNook: !before?.nooks.includes(hideout),
    explored: Boolean(after?.explored && !before?.explored),
    nooksFound: after?.nooks.length ?? 1,
    nooksTotal: place.hideouts.length,
  };
}
