/**
 * Design data for generated content: nookling body colors and the places
 * (scene palettes). Adding a palette or a place here adds it to the daily
 * rotation with no other changes. The UI theme is derived from these too
 * (see client/design/theme.ts).
 */

/** The parts a nookling is assembled from. */
export const BODIES = ['round', 'pear', 'wide', 'bean'] as const;
export const CROWNS = ['petals', 'bunny', 'sprout', 'round-ears', 'antennae', 'tuft', 'horns', 'spikes', 'leaf-crest'] as const;
export const PATTERNS = ['plain', 'belly', 'spots', 'stripe', 'cheeks'] as const;
export const EYES = ['dot', 'big', 'sleepy'] as const;

export type Body = (typeof BODIES)[number];
export type Crown = (typeof CROWNS)[number];
export type Pattern = (typeof PATTERNS)[number];
export type Eyes = (typeof EYES)[number];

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
export type Hideout = (typeof HIDEOUTS)[number];

export const HIDEOUT_LABELS: Record<Hideout, string> = {
  hedge: 'a hollow in the hedge',
  stump: 'an old tree stump',
  log: 'a fallen log',
  rocks: 'a pile of mossy rocks',
  roots: 'the roots of a big tree',
};

/** Scenery scattered around the hideout to build the place. */
export const PROPS = ['tree', 'pine', 'stone', 'flowers', 'mushroom', 'reeds', 'fence', 'pillar', 'pole', 'leaves', 'snow', 'tuft'] as const;
export type Prop = (typeof PROPS)[number];

/** Water feature along the top of the scene, if any. */
export type Water = 'none' | 'river' | 'paddies' | 'pond';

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
];
