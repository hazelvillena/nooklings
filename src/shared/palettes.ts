/**
 * Design data for generated content: nookling body colors and the places
 * (scene palettes). Adding a palette or a place here adds it to the daily
 * rotation with no other changes. The UI theme is derived from these too
 * (see client/design/theme.ts).
 */

/** The parts a nookling is assembled from. */
export const BODIES = ['round', 'pear', 'wide', 'bean'] as const;
export const CROWNS = ['petals', 'bunny', 'sprout', 'round-ears', 'antennae', 'tuft'] as const;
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


/** A place is a full scene palette: sky/ground, path, hedge and outline. */
export type Place = {
  name: string;
  ground: string;
  groundDots: string;
  path: string;
  hedgeLight: string;
  hedge: string;
  hedgeShade: string;
  outline: string;
  flower: string;
  flowerCenter: string;
};

export const PLACES: readonly Place[] = [
  {
    name: 'Meadow',
    ground: '#b8de6f',
    groundDots: '#8cbf4a',
    path: '#e6d79c',
    hedgeLight: '#7fc04a',
    hedge: '#4f9a3a',
    hedgeShade: '#2f6b2c',
    outline: '#1a1f16',
    flower: '#e0552e',
    flowerCenter: '#ffd23f',
  },
  {
    name: 'Mushroom grove',
    ground: '#2fae95',
    groundDots: '#1f8a76',
    path: '#5fe39f',
    hedgeLight: '#ff9cc2',
    hedge: '#e2629a',
    hedgeShade: '#a8406f',
    outline: '#16222a',
    flower: '#ffffff',
    flowerCenter: '#ff9cc2',
  },
  {
    name: 'Paddy at dusk',
    ground: '#5b78d9',
    groundDots: '#4560bf',
    path: '#e9dcae',
    hedgeLight: '#5fb38f',
    hedge: '#2f8a74',
    hedgeShade: '#1f5f5a',
    outline: '#1b1d3a',
    flower: '#f4e9c8',
    flowerCenter: '#ffb3c7',
  },
  {
    name: 'Autumn lane',
    ground: '#e3b45c',
    groundDots: '#c9913c',
    path: '#f3e2b0',
    hedgeLight: '#e9763a',
    hedge: '#c04a2a',
    hedgeShade: '#7f2f24',
    outline: '#2a1a14',
    flower: '#fff3c4',
    flowerCenter: '#7f2f24',
  },
];
