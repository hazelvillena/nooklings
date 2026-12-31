import { atlasProgress, generateDay, NOOK_NAMES, type JournalEntry, type PlaceProgress } from '../shared/nooklings';
import { h } from './design/dom';
import { motion } from './design/motion';
import { creatureGrid, gridCanvas } from './pixels';
import { buildPostcard, buildWorld } from './world';
import { worldCanvas } from './worlds/art';

/**
 * The places atlas: one card per place. Locked until visited, the place's
 * view once visited, and a postcard (the place with the friends you made
 * there) once every nook there has been found.
 */

/** A place's picture: a postcard with your friends from there once explored, otherwise the plain view. */
export function placePicture(entry: PlaceProgress, entries: readonly JournalEntry[], scale = 1): HTMLCanvasElement {
  const here = entries.filter((item) => generateDay(item.seed).place.name === entry.place.name);
  const befriended = () => here.filter((item) => item.befriended).map((item) => creatureGrid(generateDay(item.seed).creature, 'loves'));
  if (entry.place.world) return worldCanvas(entry.place.world, scale, `${entry.place.name}, a postcard`, entry.place.ground, befriended());
  const seed = here[0]?.seed ?? entry.place.name;
  const hideout = generateDay(seed).hideout;
  if (!entry.explored) return gridCanvas(buildWorld(seed, entry.place, hideout).ground, scale, entry.place.name);
  return gridCanvas(buildPostcard(seed, entry.place, hideout, befriended()), scale, `${entry.place.name}, a postcard`);
}

/** Three little squares: nooks found here, and how many are left. */
function nookPips(entry: PlaceProgress): HTMLElement {
  const found = entry.nooks.length;
  const total = entry.place.hideouts.length;
  return h('p', { className: 'nooks', attrs: { 'aria-label': `${found} of ${total} nooks found` } }, [
    h(
      'span',
      { className: 'nook-pips', attrs: { 'aria-hidden': 'true' } },
      entry.place.hideouts.map((nook) =>
        h('span', { className: `nook${entry.nooks.includes(nook) ? ' is-found' : ''}`, attrs: { title: entry.nooks.includes(nook) ? NOOK_NAMES[nook] : 'Not found yet' } })
      )
    ),
    h('span', { text: found === total ? 'All nooks found' : `${found} of ${total} nooks` }),
  ]);
}

export type OpenPlace = (entry: PlaceProgress) => void;

function postcard(entry: PlaceProgress, entries: readonly JournalEntry[], index: number, open?: OpenPlace): HTMLElement {
  const delay = { 'animation-delay': `${index * motion.stagger}ms` };
  if (entry.visits === 0) {
    // A soft shape of the place: something to look forward to, not a blank.
    const hint = entry.place.world ? worldCanvas(entry.place.world, 1, '', entry.place.ground) : gridCanvas(buildWorld(entry.place.name, entry.place, entry.place.hideouts[0] ?? 'stump').ground, 1, '');
    return h('div', { className: 'postcard is-locked', style: delay }, [
      h('div', { className: 'postcard-art' }, [hint, h('span', { className: 'postcard-lock', text: '?' })]),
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
      h('div', { className: 'postcard-art' }, [picture]),
      h('span', { className: 'postcard-name', text: entry.place.name }),
      h('span', { className: 'postcard-lore', text: entry.place.lore }),
      ...(entry.place.world ? [] : [nookPips(entry)]),
      ...(entry.explored && !entry.place.world ? [h('span', { className: 'stamp stamp-explored', text: 'EXPLORED' })] : []),
    ]
  );
}

export type AtlasSummary = { visited: number; explored: number; total: number };

export function atlasSummary(entries: readonly JournalEntry[], worldsOpen = false): AtlasSummary {
  const progress = atlasProgress(entries.map((entry) => entry.seed), worldsOpen);
  return {
    visited: progress.filter((entry) => entry.visits > 0).length,
    explored: progress.filter((entry) => entry.explored).length,
    total: progress.length,
  };
}

/** With 150 worlds to find, only the next few unknown ones are shown. */
const WORLD_HINTS = 6;

/** Render every place into the container: explored, then visited, then still unknown. */
export function renderAtlas(container: HTMLElement, entries: readonly JournalEntry[], open?: OpenPlace, worldsOpen = false): void {
  const seeds = entries.map((entry) => entry.seed);
  const rank = (entry: { visits: number; explored: boolean }) => (entry.explored ? 0 : entry.visits > 0 ? 1 : 2);
  let hints = 0;
  const progress = atlasProgress(seeds, worldsOpen)
    .sort((a, b) => rank(a) - rank(b))
    .filter((entry) => !worldsOpen || entry.visits > 0 || (hints += 1) <= WORLD_HINTS);
  container.replaceChildren(...progress.map((entry, index) => postcard(entry, entries, index, open)));
}
