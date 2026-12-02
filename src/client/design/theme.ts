import type { Creature, Place } from '../../shared/nooklings';

/**
 * Re-skin the whole UI for the day. Tokens in tokens.css are the defaults;
 * this overwrites the per-day ones from the day's place and nookling, so a
 * new place in shared/palettes.ts restyles every screen automatically.
 */
export function applyTheme(place: Place, creature: Creature, root: HTMLElement = document.documentElement): void {
  const tokens: Record<string, string> = {
    '--place-ground': place.ground,
    '--place-ground-dots': place.groundDots,
    '--place-hedge': place.hedge,
    '--place-hedge-light': place.hedgeLight,
    '--accent': creature.palette.base,
    '--accent-ink': readableInk(creature.palette.base),
  };
  for (const [name, value] of Object.entries(tokens)) root.style.setProperty(name, value);
}

/** Cream text on dark accents, ink text on light ones. */
function readableInk(hex: string): string {
  const [r = 0, g = 0, b = 0] = [1, 3, 5].map((index) => parseInt(hex.slice(index, index + 2), 16) || 0);
  const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
  return luminance > 0.62 ? '#1d1a24' : '#fffaf0';
}
