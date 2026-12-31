import { createRandom, hashString, type Creature, type Lure } from '../shared/nooklings';

/**
 * Pixel art drawn in code. A Grid is rows of CSS colors (or null for clear).
 * Everything is built at 1 pixel = 1 grid cell and scaled up by the canvas
 * with image-rendering: pixelated, so edges stay crisp at any size.
 *
 * Two pixel sizes: nooklings are drawn on the art grid (1 cell = 1 art
 * pixel), while places and objects are drawn DETAIL times finer, so their
 * outlines, grain and leaves are half as thick and the characters stay the
 * boldest thing on screen. A fine grid says so in `detail`; positions and
 * sizes outside this file stay in art pixels.
 */
export type Grid = (string | null)[][] & { detail?: number };

/** How many fine pixels make one art pixel, for environments and objects. */
export const DETAIL = 2;

/** Cells per art pixel: 1 for nooklings and icons, DETAIL for scenery and objects. */
export function detailOf(grid: Grid): number {
  return grid.detail ?? 1;
}

/** Mark a grid as drawn at `detail` cells per art pixel. */
export function withDetail(grid: (string | null)[][], detail: number): Grid {
  return detail === 1 ? grid : Object.assign(grid, { detail });
}

/** Width and height in art pixels, whatever the grid's detail. */
export function artWidth(grid: Grid): number {
  return (grid[0]?.length ?? 0) / detailOf(grid);
}

export function artHeight(grid: Grid): number {
  return grid.length / detailOf(grid);
}

/** A fine grid `width` x `height` art pixels big. */
export function fineGrid(width: number, height: number): Grid {
  return withDetail(emptyGrid(Math.round(width * DETAIL), Math.round(height * DETAIL)), DETAIL);
}

/** Blend two #rrggbb colors; t = 0 gives a, 1 gives b. */
export function mix(a: string, b: string, t: number): string {
  const channel = (hex: string, at: number) => parseInt(hex.slice(at, at + 2), 16);
  const mixed = [1, 3, 5].map((at) => Math.round(channel(a, at) + (channel(b, at) - channel(a, at)) * t));
  return `#${mixed.map((value) => value.toString(16).padStart(2, '0')).join('')}`;
}

export const INK = '#1d1a24';
const WHITE = '#fffaf0';
const BLUSH = '#ff8fa8';

export function emptyGrid(width: number, height: number): Grid {
  const grid: (string | null)[][] = [];
  for (let y = 0; y < height; y += 1) grid.push(new Array<string | null>(width).fill(null));
  return grid;
}

export function set(grid: Grid, x: number, y: number, color: string | null): void {
  const row = grid[y];
  if (!row || x < 0 || x >= row.length) return;
  row[x] = color;
}

export function get(grid: Grid, x: number, y: number): string | null {
  return grid[y]?.[x] ?? null;
}

/** Fill an ellipse. Used for bodies, ears, petals and hedge clumps. */
export function ellipse(grid: Grid, cx: number, cy: number, rx: number, ry: number, color: string): void {
  for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y += 1) {
    for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x += 1) {
      const dx = (x + 0.5 - cx) / rx;
      const dy = (y + 0.5 - cy) / ry;
      if (dx * dx + dy * dy <= 1) set(grid, x, y, color);
    }
  }
}

/** Wrap every shape in a 1px ink outline, the look of the reference art. */
export function outline(grid: Grid, color = INK): Grid {
  const result = withDetail(grid.map((row) => [...row]), detailOf(grid));
  for (let y = 0; y < grid.length; y += 1) {
    const row = grid[y] ?? [];
    for (let x = 0; x < row.length; x += 1) {
      if (get(grid, x, y)) continue;
      const touches = get(grid, x - 1, y) || get(grid, x + 1, y) || get(grid, x, y - 1) || get(grid, x, y + 1);
      if (touches) set(result, x, y, color);
    }
  }
  return result;
}

/**
 * Redraw art-pixel string art at the fine detail: each pixel becomes a 2x2
 * block, and stair-stepped diagonals are smoothed (Scale2x), so curves read
 * rounder. Then every shape gets a one-fine-pixel rim of light along its top
 * and a soft shade along its bottom, the hand-shaded look of finer pixel art.
 * Run it before `outline`, so the outline is one fine pixel thin.
 */
export function refine(grid: Grid): Grid {
  const height = grid.length;
  const width = grid[0]?.length ?? 0;
  const fine = withDetail(emptyGrid(width * 2, height * 2), DETAIL);
  for (let y = 0; y < height; y += 1) {
    for (let x = 0; x < width; x += 1) {
      const p = get(grid, x, y);
      const a = get(grid, x, y - 1);
      const b = get(grid, x + 1, y);
      const c = get(grid, x - 1, y);
      const d = get(grid, x, y + 1);
      const smooth = a !== d && c !== b;
      set(fine, x * 2, y * 2, smooth && c === a ? a : p);
      set(fine, x * 2 + 1, y * 2, smooth && a === b ? b : p);
      set(fine, x * 2, y * 2 + 1, smooth && d === c ? c : p);
      set(fine, x * 2 + 1, y * 2 + 1, smooth && b === d ? d : p);
    }
  }
  return bevel(fine);
}

/** Light the top edge and shade the bottom edge of every shape, one fine pixel deep. */
export function bevel(grid: Grid, light = 0.28, shade = 0.22): Grid {
  const result = withDetail(grid.map((row) => [...row]), detailOf(grid));
  for (let y = 0; y < grid.length; y += 1) {
    for (let x = 0; x < (grid[y]?.length ?? 0); x += 1) {
      const color = get(grid, x, y);
      if (!color || color.length !== 7 || color === INK) continue;
      if (!get(grid, x, y - 1)) set(result, x, y, mix(color, WHITE, light));
      else if (!get(grid, x, y + 1) || !get(grid, x + 1, y)) set(result, x, y, mix(color, INK, shade));
    }
  }
  return result;
}

/** Blow a grid up by whole cells, keeping it blocky (a nookling stamped into a fine scene). */
export function upscale(grid: Grid, by: number): Grid {
  const result = emptyGrid((grid[0]?.length ?? 0) * by, grid.length * by);
  grid.forEach((row, y) => row.forEach((color, x) => {
    if (!color) return;
    for (let dy = 0; dy < by; dy += 1) for (let dx = 0; dx < by; dx += 1) set(result, x * by + dx, y * by + dy, color);
  }));
  return withDetail(result, detailOf(grid) * by);
}

/* ------------------------------------------------------------------ */
/* Nooklings                                                           */
/* ------------------------------------------------------------------ */

export const CREATURE_SIZE = 32;

export type Expression = 'idle' | 'blink' | 'loves' | 'curious' | 'ignores';

/** Where a nookling's parts sit, worked out once from its body and scale. */
export type Frame = {
  cx: number;
  cy: number;
  rx: number;
  ry: number;
  top: number;
  /** Scales a pixel offset by the nookling's size, never below 1. */
  u: (offset: number) => number;
  k: number;
};

/**
 * Extra painters that turn the shared body and face into one animal (an
 * owl's ear tufts, a frog's raised eyes). They run inside the build, before
 * the outline, so the parts merge into one creature.
 */
export type AnimalParts = {
  /** Raises the face this many pixels, for eyes that sit on top of the head. */
  eyeLift?: number;
  behind?: (grid: Grid, f: Frame, eyeY: number) => void;
  front?: (grid: Grid, f: Frame, eyeY: number) => void;
  over?: (grid: Grid, f: Frame, eyeY: number) => void;
};

/**
 * Where creatureGrid finds an animal's painters. They are 150 small drawings,
 * so the feed card only fetches them on a day that needs them (ADR 0049).
 */
let animalParts: (world: string | undefined) => AnimalParts = () => ({});
export function setAnimalParts(lookup: (world: string | undefined) => AnimalParts): void {
  animalParts = lookup;
}

/** Relative brightness of a #rrggbb color, 0 (black) to 1 (white). */
function lightness(hex: string): number {
  const [r = 0, g = 0, b = 0] = [1, 3, 5].map((index) => parseInt(hex.slice(index, index + 2), 16) || 0);
  return (0.299 * r + 0.587 * g + 0.114 * b) / 255;
}

/** The leftmost and rightmost filled pixels of a row, or undefined if it's empty. */
function rowSpan(grid: Grid, y: number): [number, number] | undefined {
  const row = grid[y];
  if (!row) return undefined;
  const first = row.findIndex((color) => color !== null);
  if (first < 0) return undefined;
  let last = row.length - 1;
  while (last > first && row[last] === null) last -= 1;
  return [first, last];
}

/** Fill the body's silhouette in one color. Most bodies are an ellipse with a twist. */
function fillBody(grid: Grid, creature: Creature, f: Frame, color: string): void {
  const { cx, cy, rx, ry, k } = f;
  switch (creature.body) {
    case 'egg':
      // Narrower at the top, like an egg standing up.
      for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y += 1) {
        const t = (y + 0.5 - cy) / ry;
        if (Math.abs(t) > 1) continue;
        const half = rx * Math.sqrt(1 - t * t) * (t < 0 ? 1 + 0.3 * t : 1);
        for (let x = Math.floor(cx - half); x <= Math.ceil(cx + half); x += 1) if (Math.abs(x + 0.5 - cx) <= half) set(grid, x, y, color);
      }
      return;
    case 'loaf':
      // A soft-cornered block, like a loaf of bread.
      for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y += 1) {
        for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x += 1) {
          const dx = Math.abs(x + 0.5 - cx) / rx;
          const dy = Math.abs(y + 0.5 - cy) / ry;
          if (dx ** 4 + dy ** 4 <= 1) set(grid, x, y, color);
        }
      }
      return;
    case 'ghost': {
      // A round head, straight sides and a wavy hem; it floats, so no feet.
      const hem = Math.round(cy + ry);
      for (let y = Math.floor(cy - ry); y <= hem; y += 1) {
        const t = Math.min(0, (y + 0.5 - cy) / ry);
        const half = rx * Math.sqrt(1 - t * t);
        for (let x = Math.floor(cx - half); x <= Math.ceil(cx + half); x += 1) {
          if (Math.abs(x + 0.5 - cx) > half) continue;
          if (y === hem && Math.floor((x - Math.floor(cx - rx)) / 2) % 2 === 1) continue;
          set(grid, x, y, color);
        }
      }
      return;
    }
    default:
      ellipse(grid, cx, cy, rx, ry, color);
  }
  if (creature.body === 'pear') ellipse(grid, cx, cy + 3 * k, rx + 1.5 * k, ry - 3 * k, color);
  if (creature.body === 'drop') {
    // A teardrop: the top narrows to a soft point.
    const tip = Math.max(2, Math.round(4 * k));
    for (let step = 1; step <= tip; step += 1) {
      const half = Math.max(0, tip - 1 - step);
      for (let dx = -half; dx <= half; dx += 1) set(grid, cx + dx, Math.round(f.top - step + 1), color);
    }
  }
  if (creature.body === 'cloud') {
    // Puffy bumps along the top and sides.
    for (const angle of [-2.6, -2, -1.57, -1.1, -0.5]) {
      ellipse(grid, cx + Math.cos(angle) * (rx - 1), cy + Math.sin(angle) * (ry - 1), 3 * k, 3 * k, color);
    }
  }
}

function drawTail(grid: Grid, creature: Creature, f: Frame): void {
  const { cx, cy, rx, k } = f;
  const { palette } = creature;
  const edge = Math.round(cx + rx);
  switch (creature.tail) {
    case 'curl':
      for (const [dx, dy] of [[0, 0], [1, 0], [2, -1], [2, -2], [1, -3], [0, -2], [3, 0], [3, 1]] as const) set(grid, edge + dx, Math.round(cy + 2 + dy), palette.base);
      break;
    case 'fluffy':
      ellipse(grid, cx + rx + 1, cy + 2, 3.2 * k, 3 * k, palette.light);
      break;
    case 'leaf':
      ellipse(grid, cx + rx + 2, cy + 1, 3.4 * k, 1.6, '#7fc04a');
      set(grid, edge, Math.round(cy + 2), '#4f9a3a');
      break;
    case 'spade':
      for (let step = 0; step < 3; step += 1) set(grid, edge + step, Math.round(cy + 3 - step), palette.shade);
      ellipse(grid, cx + rx + 4, cy, 1.8, 1.8, palette.accent);
      break;
    case 'bolt':
      // A zigzag, like a little lightning bolt.
      for (const [dx, dy] of [[0, 2], [1, 2], [1, 1], [2, 1], [2, 0], [3, 0], [3, -1], [2, -2], [3, -2], [4, -2], [4, -3], [5, -3], [5, -4]] as const) {
        set(grid, edge + dx, Math.round(cy + dy), palette.accent);
      }
      break;
    case 'fish':
      // A fan that opens away from the body, like a fish's tail.
      for (let dx = 0; dx <= 3; dx += 1) {
        const spread = dx === 0 ? 0 : dx - 1;
        for (let dy = -spread - (dx === 3 ? 1 : 0); dy <= spread + (dx === 3 ? 1 : 0); dy += 1) set(grid, edge + dx, Math.round(cy + 1 + dy), dx === 3 ? palette.accent : palette.light);
      }
      break;
    case 'none':
      break;
  }
}

/** Crowns that sit behind the body, so the outline merges them with it. */
function drawBackCrown(grid: Grid, creature: Creature, f: Frame): void {
  const { cx, cy, rx, ry, top, u, k } = f;
  const { palette } = creature;
  switch (creature.crown) {
    case 'petals': {
      const petals = 8;
      for (let index = 0; index < petals; index += 1) {
        const angle = (index / petals) * Math.PI * 2 + 0.3;
        ellipse(grid, cx + Math.cos(angle) * (rx - 1), cy + Math.sin(angle) * (ry - 1), 3.6 * k, 3.6 * k, palette.base);
      }
      break;
    }
    case 'bunny':
      for (const side of [-1, 1]) {
        ellipse(grid, cx + side * u(4), top - 3 * k, 2.2 * k, 5 * k, palette.base);
        ellipse(grid, cx + side * u(4), top - 3 * k, 0.9, 3 * k, palette.accent);
      }
      break;
    case 'sprout':
      for (let y = 0; y < u(5); y += 1) set(grid, cx, Math.round(top - y), '#4f9a3a');
      ellipse(grid, cx - 3 * k, top - u(5), 3 * k, 1.6, '#7fc04a');
      ellipse(grid, cx + 3 * k, top - u(5) - 1, 3 * k, 1.6, '#7fc04a');
      break;
    case 'round-ears':
      for (const side of [-1, 1]) {
        ellipse(grid, cx + side * (rx - 2), top + 1, 3.2 * k, 3.2 * k, palette.base);
        ellipse(grid, cx + side * (rx - 2), top + 1, 1.5 * k, 1.5 * k, palette.accent);
      }
      break;
    case 'antennae':
      for (let step = 0; step < u(5); step += 1) {
        set(grid, cx - u(3) - Math.floor(step / 2), Math.round(top - step + 1), INK);
        set(grid, cx + u(3) + Math.floor(step / 2), Math.round(top - step + 1), INK);
      }
      for (const side of [-1, 1]) ellipse(grid, cx + side * (u(3) + Math.floor(u(5) / 2)) + (side < 0 ? 0 : 1), top - u(5) + 1, 1.6, 1.6, palette.accent);
      break;
    case 'horns':
      // Two curved horns, thick at the base and curling outward.
      for (const side of [-1, 1]) {
        const base = cx + side * u(4) + (side > 0 ? 1 : 0);
        const path = [[0, 1], [0, 0], [1, -1], [1, -2], [2, -2], [3, -3], [4, -3]] as const;
        path.forEach(([dx, dy], step) => {
          const x = base + side * dx;
          const y = Math.round(top + dy * k);
          set(grid, x, y, step < 5 ? '#f3efe2' : '#d9cfb6');
          if (step < 4) set(grid, x - side, y, '#d9cfb6');
        });
      }
      break;
    case 'spikes':
      for (let index = -2; index <= 2; index += 1) {
        const x = cx + index * Math.max(2, u(3));
        const edge = Math.round(cy - ry * Math.sqrt(Math.max(0, 1 - ((x - cx) / rx) ** 2)));
        for (let y = 0; y < u(4); y += 1) {
          set(grid, x, edge - y, palette.accent);
          if (y < 2) set(grid, x - 1, edge - y, palette.accent);
        }
      }
      break;
    case 'leaf-crest':
      ellipse(grid, cx + 2, top - 2, 4.5 * k, 2.2, '#7fc04a');
      ellipse(grid, cx - 3, top - 1, 3 * k, 1.8, '#4f9a3a');
      break;
    case 'cat-ears':
      for (const side of [-1, 1]) {
        for (let step = 0; step < u(5); step += 1) {
          const half = Math.max(0, 2 - Math.floor(step / 2));
          for (let dx = -half; dx <= half; dx += 1) set(grid, cx + side * u(5) + dx, Math.round(top + 1 - step), step < 2 && dx === 0 ? palette.accent : palette.base);
        }
      }
      break;
    case 'unihorn':
      for (let step = 0; step < u(7); step += 1) {
        const color = step % 2 ? '#e7c768' : '#f6f1df';
        set(grid, cx, Math.round(top - step + 1), color);
        if (step < u(4)) set(grid, cx - 1, Math.round(top - step + 1), color);
      }
      break;
    case 'fin':
      for (let step = 0; step < u(5); step += 1) {
        for (let dx = -(u(4) - step); dx <= Math.max(0, 1 - step); dx += 1) set(grid, cx + dx, Math.round(top + 1 - step), palette.accent);
      }
      break;
    case 'moth-wings':
      // An upper and a lower wing on each side, with an eye spot.
      for (const side of [-1, 1]) {
        ellipse(grid, cx + side * (rx + 1.5), cy - 4 * k, 4 * k, 4.2 * k, palette.light);
        ellipse(grid, cx + side * (rx + 0.5), cy + 1.5 * k, 2.6 * k, 2.6 * k, palette.light);
        ellipse(grid, cx + side * (rx + 2), cy - 4.5 * k, 1.6, 1.6, palette.accent);
        set(grid, Math.round(cx + side * (rx + 2)), Math.round(cy - 4.5 * k), palette.shade);
      }
      break;
    case 'tuft':
      for (let index = -2; index <= 2; index += 1) {
        const height = 4 - Math.abs(index);
        for (let y = 0; y < height; y += 1) set(grid, cx + index, Math.round(top - y), palette.shade);
      }
      break;
    case 'antlers':
      // Two branching twigs, a little lopsided like real ones.
      for (const side of [-1, 1]) {
        const base = cx + side * u(3) + (side > 0 ? 1 : 0);
        for (let step = 0; step < u(6); step += 1) {
          const x = base + side * Math.floor(step / 2);
          set(grid, x, Math.round(top + 1 - step), step % 3 === 0 ? '#b07a45' : '#8a5a2b');
          if (step === u(3)) for (let reach = 1; reach <= 2; reach += 1) set(grid, x + side * reach, Math.round(top + 1 - step - (reach - 1)), '#8a5a2b');
          if (step === u(5)) set(grid, x - side, Math.round(top - step), '#8a5a2b');
        }
      }
      break;
    case 'plume':
      // One long feather that curls back over the head.
      for (const [dx, dy, color] of [[0, 0, palette.accent], [0, -1, palette.accent], [1, -2, palette.accent], [2, -3, palette.accent], [3, -4, palette.accent], [4, -4, palette.accent], [5, -3, palette.accent], [1, -1, palette.light], [2, -2, palette.light], [3, -3, palette.light], [4, -3, palette.light]] as const) {
        set(grid, cx + dx, Math.round(top + 1 + dy * k), color);
      }
      break;
    case 'crystal': {
      // A cluster of three gems growing out of the head.
      const gem = (gx: number, height: number): void => {
        for (let step = 0; step < height; step += 1) {
          const half = step === height - 1 ? 0 : 1;
          for (let dx = -half; dx <= half; dx += 1) set(grid, gx + dx, Math.round(top + 1 - step), dx < 0 ? '#bff4ff' : dx > 0 ? '#3f8fc0' : '#6fd0ef');
        }
        set(grid, gx - 1, Math.round(top - 1), WHITE);
      };
      gem(cx - u(3), u(4));
      gem(cx + u(3), u(3) + 1);
      gem(cx, u(6));
      break;
    }
    case 'shell': {
      // A snail's spiral shell on its back.
      const sx = cx + rx * 0.45;
      const sy = cy - ry * 0.6;
      const radius = Math.max(4.5, rx * 0.85);
      ellipse(grid, sx, sy, radius, radius * 0.95, palette.accent);
      for (let step = 0; step < 34; step += 1) {
        const angle = step * 0.42;
        const r = radius * (1 - step / 38);
        set(grid, Math.round(sx + Math.cos(angle) * r * 0.8), Math.round(sy + Math.sin(angle) * r * 0.8), palette.shade);
      }
      break;
    }
    case 'flame': {
      // A flickering flame; ghosts carry a cold blue one.
      const cold = creature.body === 'ghost';
      const [outer, middle, core] = cold ? ['#5fa8e8', '#9ad8ff', '#eaf8ff'] : ['#e9762b', '#ffb13b', '#fff3c4'];
      const widths = [3, 3, 2, 2, 1, 1, 0];
      widths.forEach((half, step) => {
        const sway = step > 3 ? 1 : 0;
        for (let dx = -half; dx <= half; dx += 1) {
          const color = Math.abs(dx) === half && half > 0 ? outer : step < 3 && Math.abs(dx) <= 1 ? core : middle;
          set(grid, cx + dx + sway, Math.round(top + 1 - step), color);
        }
      });
      break;
    }
    default:
      break; // Hats and bows are worn in front, below.
  }
}

/** Hats and bows sit in front of the body. */
function drawFrontCrown(grid: Grid, creature: Creature, f: Frame, eyeY: number): void {
  const { cx, rx, top, k } = f;
  const { palette } = creature;
  switch (creature.crown) {
    case 'cap':
      ellipse(grid, cx, top + 1, rx + 1.5, 3.4 * k, palette.accent);
      for (const [x, y] of [[cx - 4, top], [cx + 2, top - 1], [cx + 5, top + 1]] as const) set(grid, Math.round(x * 1), Math.round(y), WHITE);
      break;
    case 'acorn-hat':
      ellipse(grid, cx, top + 1, 6 * k, 2.8 * k, '#8a5a2b');
      for (let x = Math.round(cx - 5 * k); x <= cx + 5 * k; x += 2) set(grid, x, Math.round(top + 1), '#a8743c');
      set(grid, cx, Math.round(top - 2), '#5b3a1a');
      set(grid, cx + 1, Math.round(top - 3), '#5b3a1a');
      break;
    case 'flower': {
      const fx = Math.round(cx + rx * 0.55);
      const fy = Math.round(top + 1);
      for (const [dx, dy] of [[-1, 0], [1, 0], [0, -1], [0, 1]] as const) ellipse(grid, fx + dx * 2, fy + dy * 2, 1.4, 1.4, '#fbe9f0');
      set(grid, fx, fy, '#f2b53c');
      break;
    }
    case 'bow': {
      const bx = Math.round(cx - rx * 0.45);
      const by = Math.round(top + 1);
      for (const side of [-1, 1]) {
        for (let step = 1; step <= 3; step += 1) for (let dy = -step + 1; dy <= step - 1; dy += 1) set(grid, bx + side * step, by + dy, '#e8505f');
      }
      set(grid, bx, by, '#b8323f');
      break;
    }
    case 'beanie': {
      // A knitted hat pulled down to the brows, a little dome, and a pom-pom.
      const bottom = eyeY - 2;
      const [from, to] = rowSpan(grid, bottom) ?? [cx - 4, cx + 4];
      const half = (to - from) / 2;
      const mid = (from + to) / 2;
      for (let lift = 0; lift <= 4; lift += 1) {
        const width = half + 0.5 - Math.max(0, lift - 1) * 1.2;
        for (let x = Math.ceil(mid - width); x <= Math.floor(mid + width); x += 1) {
          set(grid, x, bottom - lift, lift === 0 ? palette.shade : (x + lift) % 2 === 0 ? palette.light : palette.accent);
        }
      }
      ellipse(grid, mid + 0.5, bottom - 6, 1.8, 1.8, WHITE);
      break;
    }
    default:
      break;
  }
}

function drawPattern(grid: Grid, creature: Creature, f: Frame, eyeY: number, random: () => number): void {
  const { cx, cy, rx, ry, top, u } = f;
  const { palette } = creature;
  const onBody = (x: number, y: number): boolean => get(grid, x, y) !== null;
  switch (creature.pattern) {
    case 'belly':
      ellipse(grid, cx, cy + ry * 0.45, rx * 0.55, ry * 0.4, palette.light);
      break;
    case 'spots':
      for (let index = 0; index < 5; index += 1) {
        const x = Math.round(cx + (random() - 0.5) * rx * 1.3);
        const y = Math.round(cy + random() * ry * 0.7);
        if (onBody(x, y) && onBody(x + 1, y)) {
          set(grid, x, y, palette.accent);
          set(grid, x + 1, y, palette.accent);
        }
      }
      break;
    case 'stripe':
      for (let x = 0; x < CREATURE_SIZE; x += 1) {
        for (const y of [Math.round(cy + ry * 0.15), Math.round(cy + ry * 0.15) + 1, Math.round(cy + ry * 0.6)]) if (onBody(x, y)) set(grid, x, y, palette.shade);
      }
      break;
    case 'mask': {
      const dark = lightness(palette.base) < 0.35;
      for (let x = 0; x < CREATURE_SIZE; x += 1) {
        for (const y of [eyeY - 1, eyeY, eyeY + 1]) if (onBody(x, y)) set(grid, x, y, dark ? palette.light : palette.shade);
      }
      break;
    }
    case 'freckles':
      for (const [x, y] of [[cx - u(6), eyeY + 2], [cx - u(5), eyeY + 3], [cx - u(7), eyeY + 3], [cx + u(5), eyeY + 2], [cx + u(6), eyeY + 3], [cx + u(4), eyeY + 3]] as const) {
        if (onBody(x, y)) set(grid, x, y, palette.shade);
      }
      break;
    case 'heart': {
      const hy = Math.round(cy + ry * 0.35);
      for (const [dx, dy] of [[-2, 0], [-1, 0], [1, 0], [2, 0], [-2, 1], [-1, 1], [0, 1], [1, 1], [2, 1], [-1, 2], [0, 2], [1, 2], [0, 3]] as const) set(grid, cx + dx, hy + dy, palette.accent);
      break;
    }
    case 'patch':
      ellipse(grid, cx - 3 * f.k, eyeY, 2.6 * f.k, 2.4 * f.k, palette.shade);
      break;
    case 'stars':
      for (let index = 0; index < 4; index += 1) {
        const x = Math.round(cx + (random() - 0.5) * rx * 1.4);
        const y = Math.round(cy + 1 + random() * ry * 0.6);
        for (const [dx, dy] of [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]] as const) if (onBody(x + dx, y + dy) && (dx === 0 || dy === 0)) set(grid, x + dx, y + dy, dx || dy ? palette.light : palette.accent);
      }
      break;
    case 'zigzag': {
      const y0 = Math.round(cy + ry * 0.4);
      for (let x = 0; x < CREATURE_SIZE; x += 1) {
        const y = y0 + (Math.floor(x / 2) % 2 === 0 ? 0 : 1);
        if (onBody(x, y)) set(grid, x, y, palette.accent);
      }
      break;
    }
    case 'tabby':
      for (const dx of [-2, 0, 2]) for (let dy = 1; dy <= 2; dy += 1) if (onBody(cx + dx, Math.round(top) + dy)) set(grid, cx + dx, Math.round(top) + dy, palette.shade);
      for (const side of [-1, 1]) for (let step = 0; step < 2; step += 1) {
        const x = Math.round(cx + side * (rx - 1 - step));
        if (onBody(x, Math.round(cy + 1 + step * 2))) set(grid, x, Math.round(cy + 1 + step * 2), palette.shade);
      }
      break;
    case 'socks':
    case 'cheeks':
    case 'plain':
      break;
  }
}

/**
 * Build one nookling from its parts. Layers go back to front: tail and crown
 * behind, body, pattern, hat, face, then a single outline pass so the parts
 * read as one hand-drawn creature rather than stacked stickers. Small ones
 * are drawn smaller, standing on the same ground line as everyone else.
 */
export function creatureGrid(creature: Creature, expression: Expression = 'idle', parts: AnimalParts = animalParts(creature.world)): Grid {
  const grid = emptyGrid(CREATURE_SIZE, CREATURE_SIZE);
  const { palette } = creature;
  const random = createRandom(hashString(`${creature.name}:${creature.body}:${creature.crown}`));
  const plump = creature.plumpness;
  const k = creature.scale;
  const shape = {
    round: { rx: 8.5 + plump, ry: 8 + plump * 0.5 },
    pear: { rx: 8 + plump, ry: 9 },
    wide: { rx: 10.5 + plump, ry: 7 },
    bean: { rx: 7.5 + plump * 0.5, ry: 9 + plump * 0.5 },
    tall: { rx: 6.5 + plump * 0.5, ry: 10 },
    squat: { rx: 9.5 + plump, ry: 6.2 },
    drop: { rx: 8 + plump * 0.5, ry: 8 },
    cloud: { rx: 8.5 + plump * 0.5, ry: 7.5 },
    egg: { rx: 7.5 + plump * 0.5, ry: 9 },
    loaf: { rx: 9 + plump, ry: 7 },
    ghost: { rx: 8 + plump * 0.5, ry: 8.5 },
  }[creature.body];
  // Big ones are capped so they never spill off their 32px sprite.
  const rx = Math.min(shape.rx * k, 11.5);
  const ry = Math.min(shape.ry * k, 10.5);
  // Everyone stands on the same ground line; ghosts hover just above it.
  const ground = 28 - (creature.body === 'ghost' ? 2 : 0);
  const cy = Math.round(ground - ry);
  // A wide nookling with a tail steps left a little so the tail stays in frame.
  const cx = 16 - (creature.tail === 'none' ? 0 : Math.max(0, Math.min(4, Math.ceil(16 + rx + 5 - 30))));
  const f: Frame = { cx, cy, rx, ry, top: cy - ry, k, u: (offset) => Math.max(1, Math.round(offset * k)) };
  const eyeY = Math.round(cy - 1 - k) - (parts.eyeLift ?? 0);

  drawTail(grid, creature, f);
  parts.behind?.(grid, f, eyeY);
  drawBackCrown(grid, creature, f);

  // Body with a soft highlight and shade, like gouache on a pixel grid.
  fillBody(grid, creature, f, palette.base);
  for (let y = 0; y < CREATURE_SIZE; y += 1) {
    for (let x = 0; x < CREATURE_SIZE; x += 1) {
      if (get(grid, x, y) !== palette.base) continue;
      const dx = (x - cx) / rx;
      const dy = (y - cy) / ry;
      if (dx + dy > 0.95) set(grid, x, y, palette.shade);
      else if (dx + dy < -0.9) set(grid, x, y, palette.light);
    }
  }

  drawPattern(grid, creature, f, eyeY, random);
  drawFrontCrown(grid, creature, f, eyeY);
  parts.front?.(grid, f, eyeY);

  // Feet: two little nubs under the body. Ghosts float instead.
  if (creature.body !== 'ghost') {
    const footY = Math.round(cy + ry);
    const feet = creature.pattern === 'socks' ? palette.light : palette.shade;
    ellipse(grid, cx - 4 * k, footY, 2 * k, 1.2, feet);
    ellipse(grid, cx + 4 * k, footY, 2 * k, 1.2, feet);
  }

  drawFace(grid, creature, expression, f, eyeY);
  parts.over?.(grid, f, eyeY);
  if (creature.scarf) drawScarf(grid, creature.scarf, cx, cy, rx, ry);
  const drawn = outline(grid);
  // Legendary nooklings carry a few sparkles with them, wherever they go.
  if (creature.rarity === 'legendary') {
    for (const [x, y] of [[3, 6], [28, 9], [2, 24], [29, 22]] as const) {
      for (const [dx, dy] of [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]] as const) if (!get(drawn, x + dx, y + dy)) set(drawn, x + dx, y + dy, dx || dy ? '#ffe9a3' : '#fff8d6');
    }
  }
  return drawn;
}

/** A holiday scarf: a striped band under the face and one end hanging down. */
function drawScarf(grid: Grid, [stripe, trim]: readonly [string, string], cx: number, cy: number, rx: number, ry: number): void {
  for (const dy of [3, 4]) {
    const y = cy + dy;
    const half = Math.floor(rx * Math.sqrt(Math.max(0, 1 - (dy / ry) ** 2)));
    for (let x = cx - half; x <= cx + half; x += 1) {
      if (get(grid, x, y) !== null) set(grid, x, y, Math.floor((x - cx + 32) / 2) % 2 ? trim : stripe);
    }
  }
  for (let dy = 5; dy <= 8; dy += 1) {
    for (const dx of [3, 4]) set(grid, cx + dx, cy + dy, dy === 8 ? trim : stripe);
  }
}

/**
 * The face: eyes, brows, mouth and extras. Each nookling has its own resting
 * face; reactions borrow a shared one (^ ^ when it loves the offer, eyes shut
 * when it ignores it, an o when curious) so they always read the same.
 */
function drawFace(grid: Grid, creature: Creature, expression: Expression, f: Frame, eyeY: number): void {
  const { cx, u } = f;
  const { palette, features } = creature;
  const dark = lightness(palette.base) < 0.35;
  // Dark nooklings have glowing eyes, so their faces still read.
  const ink = dark ? palette.accent : INK;
  const soft = dark ? palette.light : palette.shade;
  const left = cx - u(4);
  const right = cx + u(3);
  const happy = expression === 'loves';
  const closed = expression === 'blink' || expression === 'ignores' || (creature.eyes === 'sleepy' && !happy);
  const has = (feature: (typeof features)[number]): boolean => features.includes(feature);

  const happyEye = (x: number, width = 3): void => {
    set(grid, x, eyeY, ink);
    for (let dx = 1; dx < width - 1; dx += 1) set(grid, x + dx, eyeY - 1, ink);
    set(grid, x + width - 1, eyeY, ink);
  };
  const shutEye = (x: number, width = 3): void => {
    for (let dx = 0; dx < width; dx += 1) set(grid, x + dx, eyeY, ink);
  };
  const dotEye = (x: number): void => {
    for (let dy = 0; dy <= 1; dy += 1) for (let dx = 1; dx <= 2; dx += 1) set(grid, x + dx, eyeY + dy, ink);
    set(grid, x + 2, eyeY, WHITE);
  };
  const bigEye = (x: number, look = 1): void => {
    for (let dy = -1; dy <= 1; dy += 1) for (let dx = 0; dx < 3; dx += 1) set(grid, x + dx, eyeY + dy, WHITE);
    for (let dy = 0; dy <= 1; dy += 1) for (let dx = look; dx <= look + 1; dx += 1) set(grid, x + dx, eyeY + dy, INK);
  };
  const styledEye = (x: number, side: 'left' | 'right'): void => {
    switch (creature.eyes) {
      case 'big':
        bigEye(x);
        break;
      case 'tiny':
        set(grid, x + 1, eyeY, ink);
        break;
      case 'sparkle':
        for (let dy = 0; dy <= 1; dy += 1) for (let dx = 1; dx <= 2; dx += 1) set(grid, x + dx, eyeY + dy, ink);
        set(grid, x + 2, eyeY, WHITE);
        set(grid, x + 1, eyeY + 1, WHITE);
        break;
      case 'button':
        // Big shiny eyes: a solid 3x3 with a bright glint.
        for (let dy = -1; dy <= 1; dy += 1) for (let dx = 0; dx < 3; dx += 1) set(grid, x + dx, eyeY + dy, ink);
        set(grid, x + (side === 'left' ? 0 : 0), eyeY - 1, WHITE);
        set(grid, x + 2, eyeY + 1, dark ? WHITE : '#5a5266');
        break;
      case 'wink':
        if (side === 'left') dotEye(x);
        else happyEye(x);
        break;
      case 'star':
        for (const [dx, dy] of [[1, -1], [0, 0], [1, 0], [2, 0], [1, 1]] as const) set(grid, x + dx, eyeY + dy, ink);
        set(grid, x + 1, eyeY, WHITE);
        break;
      case 'glasses':
        // Round spectacles: a ring around each eye and a bridge between.
        for (let dy = -2; dy <= 2; dy += 1) {
          for (let dx = -1; dx <= 3; dx += 1) {
            const ring = Math.abs(dy) === 2 || dx === -1 || dx === 3;
            const corner = Math.abs(dy) === 2 && (dx === -1 || dx === 3);
            if (corner) continue;
            set(grid, x + dx, eyeY + dy, ring ? INK : '#e6f6ff');
          }
        }
        set(grid, x + 1, eyeY, INK);
        set(grid, x + 1, eyeY + 1, INK);
        break;
      case 'sly':
        // Half-lidded and pleased with itself.
        for (let dx = 0; dx < 3; dx += 1) set(grid, x + dx, eyeY, ink);
        set(grid, x + (side === 'left' ? 2 : 1), eyeY + 1, ink);
        set(grid, x + (side === 'left' ? 1 : 2), eyeY + 1, ink);
        break;
      case 'derp':
        if (side === 'left') bigEye(x, 0);
        else set(grid, x + 1, eyeY, ink);
        break;
      default:
        dotEye(x);
    }
  };

  // Eyes.
  if (creature.eyes === 'fringe') {
    // A shaggy fringe covers the eyes completely.
    for (let y = eyeY - 3; y <= eyeY + 1; y += 1) {
      const span = rowSpan(grid, y);
      if (!span) continue;
      for (let x = span[0]; x <= span[1]; x += 1) {
        if (y === eyeY + 1 && x % 2 === 0) continue;
        set(grid, x, y, (x + y) % 4 === 0 ? palette.base : palette.light);
      }
    }
  } else if (creature.eyes === 'cyclops') {
    const x = cx - 3;
    if (happy) happyEye(x + 1, 5);
    else if (closed) shutEye(x + 1, 5);
    else {
      // One big shiny eye, like a dark marble, with two glints.
      for (let dy = -3; dy <= 1; dy += 1) {
        for (let dx = 1; dx <= 5; dx += 1) {
          if ((dy === -3 || dy === 1) && (dx === 1 || dx === 5)) continue;
          set(grid, x + dx, eyeY + dy, ink);
        }
      }
      set(grid, x + 2, eyeY - 2, WHITE);
      set(grid, x + 3, eyeY - 2, WHITE);
      set(grid, x + 2, eyeY - 1, WHITE);
      set(grid, x + 4, eyeY, dark ? WHITE : '#6a6178');
    }
  } else {
    const eyes: [number, 'left' | 'right'][] = [[left, 'left'], [right, 'right']];
    for (const [x, side] of eyes) {
      if (happy) happyEye(x);
      else if (closed) shutEye(x);
      else styledEye(x, side);
    }
    if (creature.eyes === 'triple') {
      // A third eye, up on the forehead.
      const x = cx - 2;
      const y = eyeY - 3;
      if (happy) {
        set(grid, x + 1, y, ink);
        set(grid, x + 2, y - 1, ink);
        set(grid, x + 3, y, ink);
      } else if (closed) for (let dx = 1; dx <= 3; dx += 1) set(grid, x + dx, y, ink);
      else {
        for (let dx = 1; dx <= 3; dx += 1) set(grid, x + dx, y, ink);
        set(grid, x + 2, y - 1, ink);
        set(grid, x + 3, y - 1, WHITE);
      }
    }
  }

  // Brows and lashes sit just above the eyes.
  const browY = eyeY - (['big', 'button', 'glasses', 'cyclops'].includes(creature.eyes) ? 3 : 2);
  if (has('grumpy') && !happy) {
    for (const [x, inner] of [[left, 1], [right, -1]] as const) {
      for (let dx = 0; dx < 3; dx += 1) set(grid, x + dx, browY + (inner > 0 ? (dx === 2 ? 1 : 0) : dx === 0 ? 1 : 0), ink);
    }
  } else if (has('brows')) {
    for (const x of [left, right]) {
      set(grid, x, browY, soft);
      set(grid, x + 1, browY - 1, soft);
      set(grid, x + 2, browY, soft);
    }
  }
  if (has('lashes') && creature.eyes !== 'fringe') {
    set(grid, left - 1, eyeY - 1, ink);
    set(grid, right + 3, eyeY - 1, ink);
  }

  // Cheeks.
  if (creature.pattern === 'cheeks' || has('blush') || happy) {
    for (const x of [left - 1, left, right + 2, right + 3]) set(grid, x, eyeY + 2, BLUSH);
  }
  if (has('bandaid')) {
    for (const [dx, dy] of [[0, 0], [1, 0], [2, 0], [1, -1], [1, 1]] as const) set(grid, right + 1 + dx, eyeY + 2 + dy, dx === 1 && dy === 0 ? '#e0b080' : '#f6dcb4');
  }
  if (has('sweat')) {
    const span = rowSpan(grid, Math.round(f.top) + 2);
    const x = (span?.[1] ?? cx + 6) + 1;
    set(grid, x, Math.round(f.top) + 1, '#eaf8ff');
    set(grid, x, Math.round(f.top) + 2, '#7fc6f0');
    set(grid, x, Math.round(f.top) + 3, '#7fc6f0');
  }
  if (has('whiskers')) {
    for (const side of [-1, 1]) {
      for (const dy of [1, 3]) {
        const y = eyeY + dy;
        const span = rowSpan(grid, y);
        if (!span) continue;
        const edge = side < 0 ? span[0] + 1 : span[1] - 1;
        set(grid, edge, y, soft);
        set(grid, edge - side, y + (dy === 1 ? 0 : 0), soft);
      }
    }
  }

  // Nose or snout, then the mouth under it.
  let mouthY = eyeY + 3;
  if (has('snout')) {
    for (let dx = -2; dx <= 2; dx += 1) for (let dy = 0; dy <= 1; dy += 1) if (!(Math.abs(dx) === 2 && dy === 1)) set(grid, cx + dx, eyeY + 2 + dy, '#ffd3de');
    set(grid, cx - 1, eyeY + 2, '#a8485e');
    set(grid, cx + 1, eyeY + 2, '#a8485e');
    mouthY = eyeY + 5;
  } else if (has('nose')) {
    set(grid, cx, eyeY + 2, dark ? palette.light : '#3b2a2e');
  }

  const mouth = ((): typeof creature.mouth => {
    if (expression === 'curious') return creature.mouth === 'beak' ? 'beak' : 'o';
    if (happy) return ['flat', 'o', 'wobbly'].includes(creature.mouth) ? 'smile' : creature.mouth;
    if (expression === 'ignores') return creature.mouth === 'beak' || creature.mouth === 'tusks' ? creature.mouth : 'flat';
    return creature.mouth;
  })();
  const y = mouthY;
  const mouthInk = dark ? palette.light : INK;
  if (has('mustache')) {
    for (const [dx, dy] of [[-4, -1], [-3, 0], [-2, 0], [-1, 0], [0, 0], [1, 0], [2, 0], [3, 0], [4, -1]] as const) set(grid, cx + dx, y + dy, '#5b3a1a');
    if (mouth === 'o') set(grid, cx, y + 1, mouthInk);
    return;
  }
  const dots = (points: readonly (readonly [number, number])[], color = mouthInk): void => {
    for (const [dx, dy] of points) set(grid, cx + dx, y + dy, color);
  };
  switch (mouth) {
    case 'smile':
      dots([[-1, 0], [0, 1], [1, 0]]);
      break;
    case 'cat':
      dots([[-2, 0], [-1, 1], [0, 0], [1, 1], [2, 0]]);
      break;
    case 'fang':
      dots([[-1, 0], [0, 0], [1, 0], [2, -1]]);
      set(grid, cx + 1, y + 1, WHITE);
      break;
    case 'tongue':
      dots([[-1, 0], [0, 0], [1, 0]]);
      dots([[0, 1], [1, 1]], '#f2708f');
      break;
    case 'grin':
      dots([[-3, -1], [-2, 0], [-1, 0], [0, 0], [1, 0], [2, 0], [3, -1]]);
      dots([[-1, 1], [0, 1], [1, 1]]);
      break;
    case 'o':
      dots([[0, 0], [0, 1]]);
      break;
    case 'beak':
      dots([[-1, 0], [0, 0], [1, 0]], '#f2a33c');
      dots([[0, 1]], '#c4731f');
      break;
    case 'tusks':
      dots([[-2, 1], [-1, 1], [0, 1], [1, 1], [2, 1]]);
      dots([[-2, 0], [2, 0]], WHITE);
      break;
    case 'buck':
      dots([[-1, 0], [0, 0], [1, 0]]);
      dots([[-1, 1], [0, 1]], WHITE);
      break;
    case 'wobbly':
      dots([[-2, 1], [-1, 0], [0, 1], [1, 0], [2, 1]]);
      break;
    case 'flat':
      dots([[-1, 1], [0, 1]]);
      break;
  }
}

/**
 * A shadow version of a sprite: every pixel becomes one dark tone except the
 * white eye glints, for the mysterious first look in the nook.
 */
export function silhouette(grid: Grid, shadow: string): Grid {
  return grid.map((row) => row.map((color) => (color === null ? null : color === WHITE ? WHITE : shadow)));
}

/* ------------------------------------------------------------------ */
/* Lures: hand-placed sprites, lit from the top left                   */
/* ------------------------------------------------------------------ */

/**
 * Each lure fits a 10x10 box inside a 12x12 grid, leaving room for the ink
 * outline. Three tones per material (light, base, shade) plus one glint, so
 * every offering reads as a small, finished object at any size.
 */
const LURE_ART: Record<Lure, { art: string[]; colors: Record<string, string> }> = {
  berry: {
    colors: { L: '#7cc25a', g: '#3d7a2c', r: '#e8443a', h: '#ff8a74', d: '#a82a2e', w: '#fff0e8' },
    art: [
      '......LLL...',
      '.....gLL....',
      '.....g......',
      '....g.g.....',
      '...g...g....',
      '..rr...rr...',
      '.rwhr.rwhr..',
      '.rhrd.rhrd..',
      '.rrrd.rrrd..',
      '..dd...dd...',
    ],
  },
  acorn: {
    colors: { s: '#4a2e18', t: '#b07a48', c: '#8a5a32', k: '#5e3a20', n: '#c98a48', l: '#efc07a', d: '#9a6230', w: '#fff3dc' },
    art: [
      '.....ss.....',
      '....tcct....',
      '..tctcctck..',
      '.tctctctctk.',
      '.kkkkkkkkkk.',
      '..lwnnnnnd..',
      '..llnnnndd..',
      '...lnnnnd...',
      '....nnnd....',
      '.....dd.....',
    ],
  },
  bell: {
    colors: { r: '#e8443a', R: '#a82a2e', y: '#ffd23f', o: '#e0a020', b: '#a8701a', w: '#fffbe0' },
    art: [
      '...rr..rr...',
      '...rRRRRr...',
      '....yyyy....',
      '...wwyyyo...',
      '...wyyyyo...',
      '..ywyyyyyo..',
      '..yyyyyyoo..',
      '.yyyyyyyoob.',
      '.oooooooobb.',
      '.....bb.....',
    ],
  },
  feather: {
    colors: { t: '#7fe0cf', l: '#9fd4ff', b: '#4a8fe0', d: '#2d5aa3', s: '#f3efe2' },
    art: [
      '........ttt.',
      '.......ltsd.',
      '.....llbsdd.',
      '....lbbsdd..',
      '...lbbsdd...',
      '..lbbsdd....',
      '..lbsd......',
      '..bsd.......',
      '..s.........',
      '.s..........',
    ],
  },
  honey: {
    colors: { c: '#f3ead6', k: '#d0503a', s: '#7a4a2a', j: '#d8701e', h: '#ffb340', H: '#ffd98a', b: '#b35a1f', l: '#fff3dc', w: '#fffbe8' },
    art: [
      '..ckckckck..',
      '.kckckckckc.',
      '...ssssss...',
      '..jjjjjjjj..',
      '..jwHhhhbj..',
      '..jHllllbj..',
      '..jhllllbj..',
      '..jhhhhhbj..',
      '..jbbbbbbj..',
      '...jjjjjj...',
    ],
  },
  lamp: {
    colors: { k: '#3a3440', m: '#7a6a5a', M: '#a8988a', y: '#fff3a0', w: '#fffde8', o: '#ffd23f', f: '#ff8a3a', r: '#e8443a' },
    art: [
      '....kkkk....',
      '....k..k....',
      '...MMmmmm...',
      '..MmmmmmmM..',
      '..kwyyyyyk..',
      '..kwyyoyyk..',
      '..kyyofoyk..',
      '..kyyfrfyk..',
      '..mmmmmmmm..',
      '...kkkkkk...',
    ],
  },
  ribbon: {
    colors: { p: '#8a5cd6', l: '#c9b0f2', w: '#efe6ff', d: '#4f3390' },
    art: [
      '.ppp....ppp.',
      '.pwlp..pwlp.',
      '.pllpddpllp.',
      '.ddppddppdd.',
      '..dd.dd.dd..',
      '....plpd....',
      '...pl..pd...',
      '..pl....pd..',
      '..p......d..',
    ],
  },
  pinecone: {
    colors: { g: '#3d7a2c', G: '#7cc25a', d: '#4a2e18', b: '#94602f', l: '#d09a5c', L: '#f0c890' },
    art: [
      '....gGg.....',
      '....dlbd....',
      '...lbdlbd...',
      '..dLbdLbdd..',
      '..lbdlbdlb..',
      '..dLbdLbdd..',
      '..lbdlbdlb..',
      '...dLbdLb...',
      '....lbdb....',
      '.....dd.....',
    ],
  },
};

const LURE_SIZE = 12;

export function lureGrid(lure: Lure): Grid {
  const { art, colors } = LURE_ART[lure];
  const grid = emptyGrid(LURE_SIZE, LURE_SIZE);
  const top = Math.floor((LURE_SIZE - art.length) / 2);
  art.forEach((line, y) => {
    for (let x = 0; x < line.length; x += 1) {
      const key = line[x] ?? '.';
      const color = colors[key];
      if (color) set(grid, x, y + top, color);
    }
  });
  return outline(glint(refine(grid)));
}

/** A single fine sparkle on the lightest spot near the top-left of the art. */
function glint(grid: Grid): Grid {
  let best: [number, number, number] | undefined;
  grid.forEach((row, y) => row.forEach((color, x) => {
    if (!color || color.length !== 7 || !get(grid, x - 1, y) || !get(grid, x, y - 1) || !get(grid, x + 1, y + 1)) return;
    const score = lightness(color) - (x + y) * 0.004;
    if (!best || score > best[2]) best = [x, y, score];
  }));
  if (best) set(grid, best[0], best[1], WHITE);
  return grid;
}

/* ------------------------------------------------------------------ */
/* Drawing                                                             */
/* ------------------------------------------------------------------ */

/**
 * Draw a grid at (left, top) in art pixels, each art pixel `scale` device
 * pixels wide (a fine grid packs `detail` cells into each). Edges are
 * rounded to whole device pixels, so the art stays crisp at any size, even
 * when the scale is not a whole number. Runs of one color are drawn as one
 * rectangle, so big fine scenes stay quick.
 */
export function drawGrid(
  ctx: CanvasRenderingContext2D,
  grid: Grid,
  left: number,
  top: number,
  options: { clipBottom?: number; scale?: number } = {}
): void {
  const scale = options.scale ?? 1;
  const detail = detailOf(grid);
  grid.forEach((row, y) => {
    const artY = top + y / detail;
    if (options.clipBottom !== undefined && artY >= options.clipBottom) return;
    const y0 = Math.round(artY * scale);
    const y1 = Math.round((artY + 1 / detail) * scale);
    if (y1 <= y0) return;
    let x = 0;
    while (x < row.length) {
      const color = row[x];
      let end = x + 1;
      while (end < row.length && row[end] === color) end += 1;
      if (color) {
        const x0 = Math.round((left + x / detail) * scale);
        const x1 = Math.round((left + end / detail) * scale);
        ctx.fillStyle = color;
        ctx.fillRect(x0, y0, x1 - x0, y1 - y0);
      }
      x = end;
    }
  });
}

/**
 * Render a grid into its own small canvas, for buttons and journal cards,
 * `scale` CSS pixels per art pixel. Fine grids are drawn at the screen's
 * own resolution and sized in CSS, so their small pixels stay sharp.
 */
export function gridCanvas(grid: Grid, scale: number, label: string): HTMLCanvasElement {
  const canvas = document.createElement('canvas');
  const detail = detailOf(grid);
  const height = grid.length;
  const width = grid[0]?.length ?? 0;
  // Whole device pixels per cell, so every fine pixel is the same size.
  const cell = detail === 1 ? scale : Math.max(1, Math.round((scale * (window.devicePixelRatio || 1)) / detail));
  canvas.width = width * cell;
  canvas.height = height * cell;
  canvas.className = 'pixel';
  if (detail !== 1) {
    canvas.classList.add('is-fine');
    canvas.style.setProperty('--art-width', `${(width * scale) / detail}px`);
  }
  canvas.setAttribute('role', 'img');
  canvas.setAttribute('aria-label', label);
  const ctx = canvas.getContext('2d');
  if (ctx) drawGrid(ctx, grid, 0, 0, { scale: cell * detail });
  return canvas;
}
