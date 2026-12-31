/**
 * Design data for generated content: nookling body colors and the places
 * (scene palettes). Adding a palette or a place here adds it to the daily
 * rotation with no other changes. The UI theme is derived from these too
 * (see client/design/theme.ts).
 */

/** The parts a nookling is assembled from. */
export const BODIES = ['round', 'pear', 'wide', 'bean', 'tall', 'squat', 'drop', 'cloud', 'egg', 'loaf', 'ghost'] as const;
export const CROWNS = ['none', 'petals', 'bunny', 'sprout', 'round-ears', 'antennae', 'tuft', 'horns', 'spikes', 'leaf-crest', 'cat-ears', 'cap', 'flower', 'unihorn', 'bow', 'acorn-hat', 'fin', 'moth-wings', 'antlers', 'plume', 'crystal', 'beanie', 'shell', 'flame'] as const;
export const PATTERNS = ['plain', 'belly', 'spots', 'stripe', 'cheeks', 'mask', 'freckles', 'heart', 'socks', 'patch', 'stars', 'zigzag', 'tabby'] as const;
export const EYES = ['dot', 'big', 'sleepy', 'tiny', 'sparkle', 'button', 'wink', 'star', 'glasses', 'sly', 'cyclops', 'triple', 'derp', 'fringe'] as const;
/** The resting mouth; reactions still borrow their own (a w when pleased, an o when curious). */
export const MOUTHS = ['smile', 'cat', 'fang', 'tongue', 'grin', 'o', 'beak', 'tusks', 'buck', 'flat', 'wobbly'] as const;
/** Small extras on the face that give each nookling its own look. */
export const FEATURES = ['whiskers', 'brows', 'grumpy', 'nose', 'snout', 'mustache', 'sweat', 'bandaid', 'lashes', 'blush'] as const;

export type Body = (typeof BODIES)[number];
export type Crown = (typeof CROWNS)[number];
export type Pattern = (typeof PATTERNS)[number];
export type Eyes = (typeof EYES)[number];
export type Mouth = (typeof MOUTHS)[number];
export type Feature = (typeof FEATURES)[number];
export const TAILS = ['none', 'curl', 'fluffy', 'leaf', 'spade', 'bolt', 'fish'] as const;
export type Tail = (typeof TAILS)[number];

/** Three tones of one body color, plus an accent for crown and pattern. */
export type CreaturePalette = { light: string; base: string; shade: string; accent: string };

/** Body colors tuned to sit on every place palette below. */
export const CREATURE_PALETTES: readonly CreaturePalette[] = [
  { light: '#ff8a7a', base: '#e8443a', shade: '#a82a2e', accent: '#ffd23f' },
  { light: '#5fb7b0', base: '#2f7f86', shade: '#1d5560', accent: '#f4e9c8' },
  { light: '#ffc76b', base: '#f08c2e', shade: '#b35a1f', accent: '#7a3b8f' },
  { light: '#b9a6ff', base: '#7f67d6', shade: '#4f3f99', accent: '#ffe08a' },
  { light: '#f7a8c8', base: '#e0679b', shade: '#a03f6e', accent: '#fff3c4' },
  { light: '#d9e88a', base: '#9fbf3b', shade: '#5f7f24', accent: '#e8443a' },
  { light: '#8fc9ff', base: '#4a8fe0', shade: '#2d5aa3', accent: '#ffb3c7' },
  { light: '#f3efe2', base: '#d6cfb8', shade: '#9a917a', accent: '#e8443a' },
];


/** Where today's nookling hides. Every hideout has a dark opening it peeks out of. */
export const HIDEOUTS = ['hedge', 'stump', 'log', 'rocks', 'roots'] as const;
/** The five drawn hideouts, or the one nook that is part of a world's picture. */
export type Hideout = (typeof HIDEOUTS)[number] | 'nook';

export const HIDEOUT_LABELS: Record<Hideout, string> = {
  hedge: 'a hollow in the hedge',
  stump: 'an old tree stump',
  log: 'a fallen log',
  rocks: 'a pile of mossy rocks',
  roots: 'the roots of a big tree',
  nook: 'a snug little nook',
};

/** Scenery scattered around the hideout to build the place. */
export const PROPS = ['tree', 'pine', 'stone', 'flowers', 'mushroom', 'reeds', 'fence', 'pillar', 'pole', 'leaves', 'snow', 'tuft', 'cactus', 'lantern', 'crystal', 'shell', 'berrybush', 'birch'] as const;
export type Prop = (typeof PROPS)[number];

/** Water feature along the top of the scene, if any. */
export type Water = 'none' | 'river' | 'paddies' | 'pond' | 'shore';

/**
 * A place is a full scene palette plus what grows there and where a
 * nookling can hide. Earthy, varied places keep the look for everyone.
 */
export type Place = {
  name: string;
  /** One line of field-guide flavour for the place. */
  lore: string;
  ground: string;
  groundDots: string;
  path: string;
  hedgeLight: string;
  hedge: string;
  hedgeShade: string;
  outline: string;
  flower: string;
  flowerCenter: string;
  water: Water;
  waterColor: string;
  hideouts: readonly Hideout[];
  props: readonly Prop[];
  /** What a visit leaves in the player's home: one prop in this place's colors. */
  keepsake: Prop;
  /** Set for one of the 150 worlds: its picture's key (see worlds.ts). */
  world?: string;
};

export const PLACES: readonly Place[] = [
  {
    name: 'Meadow',
    lore: 'Warm grass, bees, and a path everyone takes.',
    ground: '#b8de6f',
    groundDots: '#8cbf4a',
    path: '#e6d79c',
    hedgeLight: '#7fc04a',
    hedge: '#4f9a3a',
    hedgeShade: '#2f6b2c',
    outline: '#1a1f16',
    flower: '#e0552e',
    flowerCenter: '#ffd23f',
    water: 'none',
    waterColor: '#7fd3e0',
    hideouts: ['hedge', 'stump', 'roots'],
    props: ['tree', 'flowers', 'flowers', 'stone', 'tuft', 'fence'],
    keepsake: 'tree',
  },
  {
    name: 'Pine ridge',
    lore: 'Cold air, deep shade, snow that never quite melts.',
    ground: '#8fb5a0',
    groundDots: '#6f9584',
    path: '#e8efe9',
    hedgeLight: '#5f9a76',
    hedge: '#2f6b55',
    hedgeShade: '#1d4a3d',
    outline: '#141e1f',
    flower: '#f3efe2',
    flowerCenter: '#7fd3e0',
    water: 'none',
    waterColor: '#a8dbe8',
    hideouts: ['rocks', 'log', 'roots'],
    props: ['pine', 'pine', 'snow', 'stone', 'snow', 'tuft'],
    keepsake: 'pine',
  },
  {
    name: 'Riverbank',
    lore: 'Smooth pebbles, reeds, and the sound of water.',
    ground: '#c9d77a',
    groundDots: '#a7b85a',
    path: '#efe2b4',
    hedgeLight: '#88b84f',
    hedge: '#5a8f3c',
    hedgeShade: '#3a6630',
    outline: '#1b2016',
    flower: '#7f67d6',
    flowerCenter: '#ffd23f',
    water: 'river',
    waterColor: '#5fb7c9',
    hideouts: ['log', 'roots', 'rocks'],
    props: ['reeds', 'reeds', 'stone', 'tree', 'tuft', 'flowers'],
    keepsake: 'reeds',
  },
  {
    name: 'Mushroom grove',
    lore: 'Damp moss and caps taller than a nookling.',
    ground: '#2fae95',
    groundDots: '#1f8a76',
    path: '#9ee6b4',
    hedgeLight: '#6fd0a0',
    hedge: '#2e8f6d',
    hedgeShade: '#1d6250',
    outline: '#16222a',
    flower: '#e2629a',
    flowerCenter: '#fff3c4',
    water: 'none',
    waterColor: '#7fd3e0',
    hideouts: ['stump', 'hedge', 'log'],
    props: ['mushroom', 'mushroom', 'mushroom', 'tuft', 'stone', 'flowers'],
    keepsake: 'mushroom',
  },
  {
    name: 'Autumn lane',
    lore: 'Crunchy leaves and a fence that leans a little.',
    ground: '#e3b45c',
    groundDots: '#c9913c',
    path: '#f3e2b0',
    hedgeLight: '#e9763a',
    hedge: '#c04a2a',
    hedgeShade: '#7f2f24',
    outline: '#2a1a14',
    flower: '#fff3c4',
    flowerCenter: '#7f2f24',
    water: 'none',
    waterColor: '#7fd3e0',
    hideouts: ['hedge', 'log', 'stump'],
    props: ['leaves', 'leaves', 'fence', 'tree', 'stone', 'mushroom'],
    keepsake: 'tree',
  },
  {
    name: 'Mossy ruins',
    lore: 'Old stones nobody remembers stacking.',
    ground: '#9db58a',
    groundDots: '#7f9870',
    path: '#d8d3c0',
    hedgeLight: '#9cc26a',
    hedge: '#5f8a45',
    hedgeShade: '#3f6234',
    outline: '#1c1f1a',
    flower: '#ffd23f',
    flowerCenter: '#e0552e',
    water: 'pond',
    waterColor: '#5f9fb3',
    hideouts: ['rocks', 'roots', 'hedge'],
    props: ['pillar', 'pillar', 'stone', 'tuft', 'flowers', 'tree'],
    keepsake: 'pillar',
  },
  {
    name: 'Paddy at dusk',
    lore: 'Flooded fields, humming wires, the last warm light.',
    ground: '#5b78d9',
    groundDots: '#4560bf',
    path: '#e9dcae',
    hedgeLight: '#5fb38f',
    hedge: '#2f8a74',
    hedgeShade: '#1f5f5a',
    outline: '#1b1d3a',
    flower: '#f4e9c8',
    flowerCenter: '#ffb3c7',
    water: 'paddies',
    waterColor: '#4a62c9',
    hideouts: ['hedge', 'stump', 'rocks'],
    props: ['pole', 'tuft', 'tuft', 'reeds', 'stone', 'flowers'],
    keepsake: 'flowers',
  },
  {
    name: 'Sandy cove',
    lore: 'Warm sand, cold waves, and shells worth keeping.',
    ground: '#ecd59a',
    groundDots: '#d6b977',
    path: '#f7ead0',
    hedgeLight: '#9cc26a',
    hedge: '#5f9a5a',
    hedgeShade: '#3d6b45',
    outline: '#2a2218',
    flower: '#f7a8c8',
    flowerCenter: '#fff3c4',
    water: 'shore',
    waterColor: '#4fb3c9',
    hideouts: ['rocks', 'log', 'hedge'],
    props: ['shell', 'shell', 'stone', 'tuft', 'tuft', 'reeds'],
    keepsake: 'shell',
  },
  {
    name: 'Lantern hollow',
    lore: 'Someone hangs lanterns here every night. Nobody knows who.',
    ground: '#3d5a6b',
    groundDots: '#2e4757',
    path: '#c9b27a',
    hedgeLight: '#5f9a76',
    hedge: '#2f6b55',
    hedgeShade: '#1d4a3d',
    outline: '#0f161c',
    flower: '#ffd27a',
    flowerCenter: '#fff6d6',
    water: 'none',
    waterColor: '#7fd3e0',
    hideouts: ['roots', 'stump', 'hedge'],
    props: ['lantern', 'lantern', 'tree', 'mushroom', 'tuft', 'flowers'],
    keepsake: 'lantern',
  },
  {
    name: 'Crystal hollow',
    lore: 'The rocks hum if you hold your breath.',
    ground: '#8f86b8',
    groundDots: '#756c9e',
    path: '#d9d3ec',
    hedgeLight: '#8fc9b8',
    hedge: '#4f8a86',
    hedgeShade: '#33605f',
    outline: '#1a1730',
    flower: '#bff0ff',
    flowerCenter: '#ffffff',
    water: 'none',
    waterColor: '#7fd3e0',
    hideouts: ['rocks', 'roots', 'log'],
    props: ['crystal', 'crystal', 'stone', 'stone', 'pillar', 'tuft'],
    keepsake: 'crystal',
  },
  {
    name: 'Berry thicket',
    lore: 'Brambles heavy with fruit. Mind your sleeves.',
    ground: '#9fcf6a',
    groundDots: '#7fb04a',
    path: '#ead9a8',
    hedgeLight: '#6fb04a',
    hedge: '#3f8a3a',
    hedgeShade: '#2a5f2c',
    outline: '#18200f',
    flower: '#c4305a',
    flowerCenter: '#ffd1dc',
    water: 'none',
    waterColor: '#7fd3e0',
    hideouts: ['hedge', 'stump', 'roots'],
    props: ['berrybush', 'berrybush', 'tree', 'flowers', 'tuft', 'fence'],
    keepsake: 'berrybush',
  },
  {
    name: 'Birch wood',
    lore: 'White trunks, gold leaves, and a quiet you can hear.',
    ground: '#d9d08a',
    groundDots: '#bfb36a',
    path: '#f2ecd0',
    hedgeLight: '#f2c94c',
    hedge: '#d99a2b',
    hedgeShade: '#9a6a1f',
    outline: '#2b2416',
    flower: '#f3efe2',
    flowerCenter: '#d99a2b',
    water: 'none',
    waterColor: '#7fd3e0',
    hideouts: ['log', 'stump', 'roots'],
    props: ['birch', 'birch', 'birch', 'leaves', 'stone', 'tuft'],
    keepsake: 'birch',
  },
  {
    name: 'Cactus flats',
    lore: 'Hot days, cold nights, and flowers that open only after rain.',
    ground: '#e89a5c',
    groundDots: '#cc7c42',
    path: '#f5d8a8',
    hedgeLight: '#8fbf6a',
    hedge: '#4f8f55',
    hedgeShade: '#33653d',
    outline: '#2a1610',
    flower: '#f25c8a',
    flowerCenter: '#ffe27a',
    water: 'none',
    waterColor: '#7fd3e0',
    hideouts: ['rocks', 'log', 'stump'],
    props: ['cactus', 'cactus', 'stone', 'stone', 'flowers', 'tuft'],
    keepsake: 'cactus',
  },
];
