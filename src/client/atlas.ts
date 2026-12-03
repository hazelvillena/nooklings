import { atlasProgress, generateDay, NOOK_NAMES, type JournalEntry, type PlaceProgress } from '../shared/nooklings';
import { h } from './design/dom';
import { motion } from './design/motion';
import { gridCanvas } from './pixels';
import { buildWorld } from './world';

/**
 * The places atlas: one postcard per place. Locked until visited, a
 * code-drawn view once visited, and Hazel's postcard art (when the place
 * has one) once every nook there has been found.
 */

let postcards: Promise<Readonly<Record<string, string>>> | undefined;

/** Lazy-load the postcard art chunk once. */
function loadPostcards(): Promise<Readonly<Record<string, string>>> {
  postcards ??= import('./postcards').then((module) => module.POSTCARD_ART).catch(() => ({}));
  return postcards;
}

/** The place as last seen by the player, drawn from that day's world. */
function placeView(entry: PlaceProgress, seeds: readonly string[]): HTMLCanvasElement {
  const seed = seeds.find((candidate) => generateDay(candidate).place.name === entry.place.name) ?? entry.place.name;
  const day = generateDay(seed);
  return gridCanvas(buildWorld(seed, entry.place, day.hideout).ground, 1, entry.place.name);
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

function postcard(entry: PlaceProgress, seeds: readonly string[], art: Readonly<Record<string, string>>, index: number): HTMLElement {
  const delay = { 'animation-delay': `${index * motion.stagger}ms` };
  if (entry.visits === 0) {
    return h('div', { className: 'postcard is-locked', style: delay }, [
      h('div', { className: 'postcard-art', text: '?' }),
      h('span', { className: 'postcard-name', text: 'Not visited yet' }),
    ]);
  }
  const painted = entry.explored ? art[entry.place.name] : undefined;
  const picture = painted
    ? h('img', { className: 'postcard-img', attrs: { src: painted, alt: `${entry.place.name}, a postcard`, loading: 'lazy' } })
    : placeView(entry, seeds);
  return h(
    'div',
    {
      className: `postcard${entry.explored ? ' is-explored' : ''}`,
      style: { ...delay, '--card-ground': entry.place.ground },
    },
    [
      h('div', { className: 'postcard-art' }, [picture]),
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
export async function renderAtlas(container: HTMLElement, entries: readonly JournalEntry[]): Promise<void> {
  const seeds = entries.map((entry) => entry.seed);
  const rank = (entry: { visits: number; explored: boolean }) => (entry.explored ? 0 : entry.visits > 0 ? 1 : 2);
  const progress = atlasProgress(seeds).sort((a, b) => rank(a) - rank(b));
  const art = await loadPostcards();
  container.replaceChildren(...progress.map((entry, index) => postcard(entry, seeds, art, index)));
}
