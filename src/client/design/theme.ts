import type { Creature, Place } from '../../shared/nooklings';

/**
 * Re-skin the whole UI for the day. Tokens in tokens.css are the defaults;
 * this overwrites the per-day ones from the day's place, so a new place in
 * shared/palettes.ts restyles every screen automatically. The accent is fixed
 * (tokens.css): a creature's color can be a soft pink that won't read as text.
 */
export function applyTheme(place: Place, _creature: Creature, root: HTMLElement = document.documentElement): void {
  const tokens: Record<string, string> = {
    '--place-ground': place.ground,
    '--place-ground-dots': place.groundDots,
    '--place-hedge': place.hedge,
    '--place-hedge-light': place.hedgeLight,
  };
  for (const [name, value] of Object.entries(tokens)) root.style.setProperty(name, value);
}
