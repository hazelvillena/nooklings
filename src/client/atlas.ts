import { atlasProgress, generateDay, NOOK_NAMES, type JournalEntry, type PlaceProgress } from '../shared/nooklings';
import { h } from './design/dom';
import { motion } from './design/motion';
import { creatureGrid, gridCanvas } from './pixels';
import { buildPostcard, buildWorld } from './world';

/**
 * The places atlas: one card per place. Locked until visited, the place's
 * view once visited, and a postcard (the place with the friends you made
 * there) once every nook there has been found.
 */

/** A place's picture: a postcard with your friends from there once explored, otherwise the plain view. */
export function placePicture(entry: PlaceProgress, entries: readonly JournalEntry[], scale = 1): HTMLCanvasElement {
  const here = entries.filter((item) => generateDay(item.seed).place.name === entry.place.name);
  const seed = here[0]?.seed ?? entry.place.name;
  const hideout = generateDay(seed).hideout;
  if (!entry.explored) return gridCanvas(buildWorld(seed, entry.place, hideout).ground, scale, entry.place.name);
  const friends = here.filter((item) => item.befriended).map((item) => creatureGrid(generateDay(item.seed).creature, 'loves'));
  return gridCanvas(buildPostcard(seed, entry.place, hideout, friends), scale, `${entry.place.name}, a postcard`);
}

function nookPips(entry: PlaceProgress): HTMLElement {
  return h(
    'ul',
    { className: 'nooks', attrs: { 'aria-label': `${entry.nooks.length} of ${entry.place.hideouts.length} nooks found` } },
    entry.place.hideouts.map((nook) =>
      h('li', { className: `nook${entry.nooks.includes(nook) ? ' is-found' : ''}`, text: NOOK_NAMES[nook] })
    )
  );
}

export type OpenPlace = (entry: PlaceProgress) => void;

function postcard(entry: PlaceProgress, entries: readonly JournalEntry[], index: number, open?: OpenPlace): HTMLElement {
  const delay = { 'animation-delay': `${index * motion.stagger}ms` };
  if (entry.visits === 0) {
    return h('div', { className: 'postcard is-locked', style: delay }, [
      h('div', { className: 'postcard-art', text: '?' }),
      h('span', { className: 'postcard-name', text: 'Not visited yet' }),
    ]);
  }
  const picture = placePicture(entry, entries);
  return h(
    'button',
    {
      className: `postcard${entry.explored ? ' is-explored' : ''}`,
      style: { ...delay, '--card-ground': entry.place.ground },
      attrs: { type: 'button', 'aria-label': `${entry.place.name}: ${entry.visits} ${entry.visits === 1 ? 'visit' : 'visits'}, ${entry.nooks.length} of ${entry.place.hideouts.length} nooks found` },
      ...(open ? { on: { click: () => open(entry) } } : {}),
    },
    [
      h('div', { className: 'postcard-art' }, [picture, ...(entry.explored ? [h('span', { className: 'postcard-greeting', text: `Greetings from ${entry.place.name}` })] : [])]),
      h('span', { className: 'postcard-name', text: entry.place.name }),
      h('span', { className: 'postcard-lore', text: entry.place.lore }),
      nookPips(entry),
      ...(entry.explored ? [h('span', { className: 'stamp stamp-explored', text: 'EXPLORED' })] : []),
    ]
  );
}

export type AtlasSummary = { visited: number; explored: number; total: number };

export function atlasSummary(entries: readonly JournalEntry[]): AtlasSummary {
  const progress = atlasProgress(entries.map((entry) => entry.seed));
  return {
    visited: progress.filter((entry) => entry.visits > 0).length,
    explored: progress.filter((entry) => entry.explored).length,
    total: progress.length,
  };
}

/** Render every place into the container: explored, then visited, then still unknown. */
export function renderAtlas(container: HTMLElement, entries: readonly JournalEntry[], open?: OpenPlace): void {
  const seeds = entries.map((entry) => entry.seed);
  const rank = (entry: { visits: number; explored: boolean }) => (entry.explored ? 0 : entry.visits > 0 ? 1 : 2);
  const progress = atlasProgress(seeds).sort((a, b) => rank(a) - rank(b));
  container.replaceChildren(...progress.map((entry, index) => postcard(entry, entries, index, open)));
}
