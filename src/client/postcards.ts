/**
 * Postcards: hand-drawn art by Hazel, earned by exploring every nook in a
 * place. Inlined as data URLs so this module is one lazy chunk that loads
 * only when the atlas opens, with no extra requests or binary files.
 *
 * To add one: export a 480x300 WebP to assets/postcards/<place-slug>.webp
 * and list it here. Places without one show a code-drawn postcard.
 */
import riverbank from './assets/postcards/riverbank.webp?inline';
import mushroomGrove from './assets/postcards/mushroom-grove.webp?inline';
import paddyAtDusk from './assets/postcards/paddy-at-dusk.webp?inline';

export const POSTCARD_ART: Readonly<Record<string, string>> = {
  Riverbank: riverbank,
  'Mushroom grove': mushroomGrove,
  'Paddy at dusk': paddyAtDusk,
};
