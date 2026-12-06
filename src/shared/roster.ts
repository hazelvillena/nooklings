import type { Body, Crown, CreaturePalette, Eyes, Feature, Mouth, Pattern, Tail } from './palettes';
import type { Rarity } from './day';

/**
 * The cast: fifty hand-designed nooklings. Each one has its own name, look,
 * size, face and nature, so no two visitors are alike. Daily posts walk the
 * list in this order, one a day, and start again after the fiftieth; the
 * order keeps neighbours from sharing a body or a crown.
 *
 * Adding a nookling: append an entry and run the tests (they check the
 * neighbour rule and that every name is unique).
 */
export type CastMember = {
  name: string;
  body: Body;
  crown: Crown;
  pattern: Pattern;
  eyes: Eyes;
  mouth: Mouth;
  features: readonly Feature[];
  tail: Tail;
  palette: CreaturePalette;
  /** How big it is drawn, from 0.7 (a pebble) to 1.2 (a gentle giant). */
  scale: number;
  /** Field-guide size in centimetres, for the journal card. */
  size: number;
  rarity: Rarity;
  /** Its nature, shown on the journal card. A few words. */
  nature: string;
};

const tone = (light: string, base: string, shade: string, accent: string): CreaturePalette => ({ light, base, shade, accent });

/** Body colors for the cast. Light, base and shade of one color, plus an accent. */
export const TONES = {
  cherry: tone('#ff8a7a', '#e8443a', '#a82a2e', '#ffd23f'),
  teal: tone('#5fb7b0', '#2f7f86', '#1d5560', '#f4e9c8'),
  tangerine: tone('#ffc76b', '#f08c2e', '#b35a1f', '#7a3b8f'),
  lilac: tone('#b9a6ff', '#7f67d6', '#4f3f99', '#ffe08a'),
  rose: tone('#f7a8c8', '#e0679b', '#a03f6e', '#fff3c4'),
  sky: tone('#8fc9ff', '#4a8fe0', '#2d5aa3', '#ffb3c7'),
  bone: tone('#f3efe2', '#d6cfb8', '#9a917a', '#e8443a'),
  cocoa: tone('#c99a72', '#8f5f3f', '#5e3a26', '#ffd9a0'),
  mint: tone('#e2fbef', '#a8e6c8', '#5fa88a', '#e0679b'),
  butter: tone('#fff3b0', '#f5d65a', '#c49a2a', '#6b4fa0'),
  plum: tone('#c27bb0', '#8a3f7a', '#5a2550', '#ffd23f'),
  slate: tone('#b3bdd0', '#77839c', '#4a546c', '#ffcf6b'),
  night: tone('#6a6fa8', '#3b3f72', '#23264a', '#ffe56b'),
  peach: tone('#ffe0cf', '#f7b49a', '#c4735a', '#5fb7b0'),
  coral: tone('#ffa58f', '#f26b5b', '#b8443a', '#fff3c4'),
  snow: tone('#ffffff', '#e9eef5', '#b3bccb', '#7fb0ff'),
  ink: tone('#6a6178', '#3f374b', '#241f2c', '#ff6fae'),
  lavender: tone('#f0e8ff', '#cbb8f7', '#8f79c9', '#ff9ec4'),
  pumpkin: tone('#ffb36b', '#e9762b', '#a8481a', '#3f8a3a'),
  ocean: tone('#8fdcf0', '#2f9fc8', '#1f6a8f', '#ffd23f'),
  moth: tone('#f5ead2', '#d8c49c', '#9a8460', '#6b4fa0'),
  berry: tone('#ff9ec4', '#d9437f', '#962a55', '#a8e6c8'),
  ghost: tone('#ffffff', '#eef1fa', '#bcc3d8', '#9ad0ff'),
  sand: tone('#f7e8c4', '#e0c994', '#a88a52', '#e8443a'),
  rust: tone('#e88a5a', '#b8552f', '#7a3418', '#a8e6c8'),
  gold: tone('#fff4b8', '#f2c94c', '#b88a1f', '#e8443a'),
  aurora: tone('#d2fff6', '#8fe3e8', '#4f9fc8', '#ff9ef0'),
  lagoon: tone('#c8f6ff', '#5fd0e8', '#2f8fb0', '#ffd23f'),
  fawn: tone('#f7d9b8', '#d9965f', '#9a5f35', '#fff3c4'),
} as const;

const T = TONES;

export const CAST: readonly CastMember[] = [
  { name: 'Pipkin', body: 'round', crown: 'sprout', pattern: 'cheeks', eyes: 'button', mouth: 'cat', features: [], tail: 'none', palette: T.peach, scale: 0.74, size: 7, rarity: 'common', nature: 'naps in teacups' },
  { name: 'Bramble', body: 'loaf', crown: 'horns', pattern: 'mask', eyes: 'sly', mouth: 'fang', features: ['grumpy'], tail: 'spade', palette: T.ink, scale: 1.08, size: 26, rarity: 'uncommon', nature: 'grumpy until fed' },
  { name: 'Dewlet', body: 'drop', crown: 'none', pattern: 'belly', eyes: 'big', mouth: 'o', features: ['sweat'], tail: 'none', palette: T.sky, scale: 0.72, size: 6, rarity: 'common', nature: 'easily startled' },
  { name: 'Mossmop', body: 'cloud', crown: 'leaf-crest', pattern: 'belly', eyes: 'sleepy', mouth: 'smile', features: ['blush'], tail: 'fluffy', palette: T.moth, scale: 1.04, size: 20, rarity: 'common', nature: 'sleepy, always' },
  { name: 'Fennick', body: 'bean', crown: 'cat-ears', pattern: 'tabby', eyes: 'wink', mouth: 'cat', features: ['whiskers'], tail: 'curl', palette: T.tangerine, scale: 0.9, size: 14, rarity: 'common', nature: 'a little vain' },
  { name: 'Grublet', body: 'squat', crown: 'antennae', pattern: 'stripe', eyes: 'dot', mouth: 'grin', features: [], tail: 'spade', palette: T.butter, scale: 0.8, size: 9, rarity: 'common', nature: 'hums when happy' },
  { name: 'Hobnub', body: 'pear', crown: 'round-ears', pattern: 'belly', eyes: 'button', mouth: 'buck', features: ['whiskers', 'blush'], tail: 'none', palette: T.sand, scale: 0.9, size: 13, rarity: 'uncommon', nature: 'stuffs its cheeks' },
  { name: 'Wispet', body: 'ghost', crown: 'flame', pattern: 'plain', eyes: 'cyclops', mouth: 'o', features: [], tail: 'none', palette: T.ghost, scale: 0.92, size: 15, rarity: 'rare', nature: 'only out at dusk' },
  { name: 'Snickle', body: 'egg', crown: 'shell', pattern: 'freckles', eyes: 'dot', mouth: 'smile', features: ['blush'], tail: 'none', palette: T.lavender, scale: 0.86, size: 10, rarity: 'common', nature: 'slow and sure' },
  { name: 'Tansy', body: 'pear', crown: 'flower', pattern: 'heart', eyes: 'sparkle', mouth: 'smile', features: ['lashes'], tail: 'leaf', palette: T.rose, scale: 0.94, size: 13, rarity: 'common', nature: 'loves a compliment' },
  { name: 'Rokkit', body: 'tall', crown: 'unihorn', pattern: 'socks', eyes: 'glasses', mouth: 'flat', features: ['brows'], tail: 'none', palette: T.slate, scale: 1.0, size: 19, rarity: 'uncommon', nature: 'reads the clouds' },
  { name: 'Burr', body: 'round', crown: 'spikes', pattern: 'spots', eyes: 'derp', mouth: 'tongue', features: [], tail: 'curl', palette: T.coral, scale: 0.8, size: 9, rarity: 'common', nature: 'bold and nosy' },
  { name: 'Quill', body: 'bean', crown: 'plume', pattern: 'stripe', eyes: 'sly', mouth: 'beak', features: [], tail: 'fish', palette: T.ocean, scale: 0.98, size: 17, rarity: 'common', nature: 'a fearless explorer' },
  { name: 'Thimble', body: 'round', crown: 'beanie', pattern: 'cheeks', eyes: 'button', mouth: 'cat', features: [], tail: 'fluffy', palette: T.snow, scale: 0.72, size: 6, rarity: 'common', nature: 'always a bit cold' },
  { name: 'Loam', body: 'loaf', crown: 'acorn-hat', pattern: 'patch', eyes: 'dot', mouth: 'smile', features: ['nose'], tail: 'leaf', palette: T.sand, scale: 1.04, size: 21, rarity: 'common', nature: 'hoards acorns' },
  { name: 'Murk', body: 'cloud', crown: 'antlers', pattern: 'stars', eyes: 'star', mouth: 'grin', features: [], tail: 'spade', palette: T.night, scale: 1.1, size: 25, rarity: 'rare', nature: 'counts the stars' },
  { name: 'Skib', body: 'drop', crown: 'fin', pattern: 'zigzag', eyes: 'big', mouth: 'fang', features: [], tail: 'fish', palette: T.lagoon, scale: 0.86, size: 12, rarity: 'common', nature: 'fond of puddles' },
  { name: 'Wren', body: 'round', crown: 'bow', pattern: 'freckles', eyes: 'wink', mouth: 'smile', features: ['lashes'], tail: 'none', palette: T.peach, scale: 0.8, size: 9, rarity: 'common', nature: 'hums off key' },
  { name: 'Flint', body: 'wide', crown: 'crystal', pattern: 'stars', eyes: 'sly', mouth: 'tusks', features: ['brows'], tail: 'none', palette: T.rust, scale: 1.12, size: 28, rarity: 'uncommon', nature: 'guards shiny things' },
  { name: 'Nibbs', body: 'egg', crown: 'bunny', pattern: 'belly', eyes: 'tiny', mouth: 'buck', features: ['nose', 'whiskers'], tail: 'fluffy', palette: T.bone, scale: 0.8, size: 8, rarity: 'common', nature: 'nibbles everything' },
  { name: 'Gloop', body: 'drop', crown: 'none', pattern: 'plain', eyes: 'triple', mouth: 'wobbly', features: [], tail: 'none', palette: T.mint, scale: 1.0, size: 16, rarity: 'rare', nature: 'odd, and very kind' },
  { name: 'Bogwort', body: 'squat', crown: 'tuft', pattern: 'spots', eyes: 'big', mouth: 'grin', features: [], tail: 'none', palette: T.berry, scale: 0.9, size: 11, rarity: 'common', nature: 'jumps at shadows' },
  { name: 'Puffkin', body: 'cloud', crown: 'petals', pattern: 'cheeks', eyes: 'sparkle', mouth: 'cat', features: [], tail: 'fluffy', palette: T.butter, scale: 1.0, size: 15, rarity: 'uncommon', nature: 'sneezes pollen' },
  { name: 'Tumble', body: 'round', crown: 'cap', pattern: 'belly', eyes: 'sleepy', mouth: 'smile', features: [], tail: 'none', palette: T.bone, scale: 0.9, size: 12, rarity: 'common', nature: 'grows where it naps' },
  { name: 'Otterby', body: 'tall', crown: 'round-ears', pattern: 'mask', eyes: 'dot', mouth: 'buck', features: ['whiskers', 'nose'], tail: 'spade', palette: T.cocoa, scale: 1.04, size: 22, rarity: 'common', nature: 'floats on its back' },
  { name: 'Sorrel', body: 'bean', crown: 'moth-wings', pattern: 'belly', eyes: 'big', mouth: 'o', features: ['lashes'], tail: 'none', palette: T.lilac, scale: 0.94, size: 12, rarity: 'uncommon', nature: 'drawn to lanterns' },
  { name: 'Gnarl', body: 'egg', crown: 'horns', pattern: 'patch', eyes: 'derp', mouth: 'tusks', features: ['bandaid'], tail: 'spade', palette: T.plum, scale: 1.08, size: 24, rarity: 'uncommon', nature: 'tougher than it looks' },
  { name: 'Mopsy', body: 'cloud', crown: 'tuft', pattern: 'plain', eyes: 'fringe', mouth: 'tongue', features: [], tail: 'fluffy', palette: T.bone, scale: 1.0, size: 18, rarity: 'common', nature: "can't see, doesn't mind" },
  { name: 'Ember', body: 'drop', crown: 'flame', pattern: 'belly', eyes: 'sparkle', mouth: 'fang', features: [], tail: 'curl', palette: T.pumpkin, scale: 0.86, size: 11, rarity: 'rare', nature: 'warm to the touch' },
  { name: 'Pebble', body: 'squat', crown: 'none', pattern: 'freckles', eyes: 'dot', mouth: 'smile', features: ['blush'], tail: 'none', palette: T.slate, scale: 0.74, size: 5, rarity: 'common', nature: 'mistaken for a rock' },
  { name: 'Wickle', body: 'tall', crown: 'tuft', pattern: 'belly', eyes: 'glasses', mouth: 'smile', features: ['mustache'], tail: 'none', palette: T.sand, scale: 1.1, size: 23, rarity: 'uncommon', nature: 'knows every path' },
  { name: 'Fizz', body: 'round', crown: 'antennae', pattern: 'spots', eyes: 'star', mouth: 'grin', features: [], tail: 'bolt', palette: T.berry, scale: 0.76, size: 7, rarity: 'common', nature: "can't sit still" },
  { name: 'Lumen', body: 'ghost', crown: 'crystal', pattern: 'stars', eyes: 'button', mouth: 'o', features: ['blush'], tail: 'none', palette: T.aurora, scale: 1.0, size: 16, rarity: 'legendary', nature: 'glows when it dreams' },
  { name: 'Barnaby', body: 'wide', crown: 'horns', pattern: 'socks', eyes: 'sleepy', mouth: 'smile', features: ['snout'], tail: 'fluffy', palette: T.sand, scale: 1.18, size: 32, rarity: 'common', nature: 'a gentle giant' },
  { name: 'Snoot', body: 'bean', crown: 'none', pattern: 'plain', eyes: 'dot', mouth: 'smile', features: ['snout'], tail: 'curl', palette: T.coral, scale: 0.9, size: 12, rarity: 'common', nature: 'follows its nose' },
  { name: 'Ripple', body: 'egg', crown: 'tuft', pattern: 'belly', eyes: 'dot', mouth: 'beak', features: [], tail: 'none', palette: T.butter, scale: 0.8, size: 9, rarity: 'common', nature: 'quacks at nothing' },
  { name: 'Cobble', body: 'loaf', crown: 'shell', pattern: 'patch', eyes: 'sly', mouth: 'flat', features: ['brows'], tail: 'none', palette: T.slate, scale: 0.9, size: 13, rarity: 'uncommon', nature: 'carries its house' },
  { name: 'Juniper', body: 'pear', crown: 'antlers', pattern: 'freckles', eyes: 'sparkle', mouth: 'smile', features: ['lashes', 'nose'], tail: 'fluffy', palette: T.fawn, scale: 1.04, size: 20, rarity: 'rare', nature: "the forest's quiet friend" },
  { name: 'Nim', body: 'round', crown: 'bunny', pattern: 'cheeks', eyes: 'cyclops', mouth: 'cat', features: [], tail: 'fluffy', palette: T.lavender, scale: 0.8, size: 9, rarity: 'rare', nature: 'sees everything once' },
  { name: 'Tusk', body: 'wide', crown: 'none', pattern: 'mask', eyes: 'tiny', mouth: 'tusks', features: ['grumpy', 'snout'], tail: 'spade', palette: T.ink, scale: 1.14, size: 29, rarity: 'uncommon', nature: 'grumpy, secretly soft' },
  { name: 'Marzi', body: 'cloud', crown: 'flower', pattern: 'heart', eyes: 'button', mouth: 'smile', features: ['blush'], tail: 'curl', palette: T.berry, scale: 0.86, size: 10, rarity: 'common', nature: 'gives out flowers' },
  { name: 'Puddle', body: 'squat', crown: 'sprout', pattern: 'plain', eyes: 'big', mouth: 'tongue', features: ['sweat'], tail: 'leaf', palette: T.ocean, scale: 0.76, size: 8, rarity: 'common', nature: 'splashes everyone' },
  { name: 'Oddkin', body: 'egg', crown: 'unihorn', pattern: 'zigzag', eyes: 'derp', mouth: 'wobbly', features: [], tail: 'bolt', palette: T.peach, scale: 0.94, size: 14, rarity: 'uncommon', nature: 'a bit of a trickster' },
  { name: 'Bumble', body: 'round', crown: 'antennae', pattern: 'stripe', eyes: 'button', mouth: 'smile', features: ['blush'], tail: 'spade', palette: T.butter, scale: 0.86, size: 10, rarity: 'common', nature: 'busy, busy, busy' },
  { name: 'Velvet', body: 'bean', crown: 'moth-wings', pattern: 'plain', eyes: 'sly', mouth: 'cat', features: ['lashes'], tail: 'none', palette: T.night, scale: 0.94, size: 13, rarity: 'rare', nature: 'only flies at night' },
  { name: 'Crumpet', body: 'loaf', crown: 'acorn-hat', pattern: 'belly', eyes: 'sleepy', mouth: 'smile', features: [], tail: 'fluffy', palette: T.tangerine, scale: 0.9, size: 12, rarity: 'common', nature: 'smells like toast' },
  { name: 'Grizzle', body: 'wide', crown: 'round-ears', pattern: 'belly', eyes: 'dot', mouth: 'grin', features: ['nose'], tail: 'none', palette: T.cocoa, scale: 1.2, size: 34, rarity: 'uncommon', nature: 'hugs too hard' },
  { name: 'Starling', body: 'drop', crown: 'plume', pattern: 'stars', eyes: 'star', mouth: 'o', features: ['blush'], tail: 'fish', palette: T.gold, scale: 1.0, size: 18, rarity: 'legendary', nature: 'falls from the sky' },
  { name: 'Mallow', body: 'cloud', crown: 'none', pattern: 'cheeks', eyes: 'button', mouth: 'cat', features: [], tail: 'fluffy', palette: T.snow, scale: 0.9, size: 12, rarity: 'common', nature: 'softest in the meadow' },
  { name: 'Thistle', body: 'tall', crown: 'spikes', pattern: 'freckles', eyes: 'sly', mouth: 'fang', features: ['brows'], tail: 'leaf', palette: T.lilac, scale: 1.0, size: 18, rarity: 'common', nature: 'prickly, then sweet' },
];
