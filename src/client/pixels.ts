import { createRandom, hashString, type Creature, type Lure } from '../shared/nooklings';

/**
 * Pixel art drawn in code. A Grid is rows of CSS colors (or null for clear).
 * Everything is built at 1 pixel = 1 grid cell and scaled up by the canvas
 * with image-rendering: pixelated, so edges stay crisp at any size.
 */
export type Grid = (string | null)[][];

export const INK = '#1d1a24';
const WHITE = '#fffaf0';
const BLUSH = '#ff8fa8';

export function emptyGrid(width: number, height: number): Grid {
  return Array.from({ length: height }, () => Array.from({ length: width }, () => null));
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
  const result = grid.map((row) => [...row]);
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

/* ------------------------------------------------------------------ */
/* Nooklings                                                           */
/* ------------------------------------------------------------------ */

export const CREATURE_SIZE = 32;

export type Expression = 'idle' | 'blink' | 'loves' | 'curious' | 'ignores';

/**
 * Build one nookling from its parts. Layers go back to front: crown behind,
 * body, pattern, face, then a single outline pass so the parts read as one
 * hand-drawn creature rather than stacked stickers.
 */
export function creatureGrid(creature: Creature, expression: Expression = 'idle'): Grid {
  const size = CREATURE_SIZE;
  const grid = emptyGrid(size, size);
  const { palette } = creature;
  const random = createRandom(hashString(`${creature.name}:${creature.body}:${creature.crown}`));
  const plump = creature.plumpness;

  const cx = 16;
  const cy = 20;
  const shape = {
    round: { rx: 8.5 + plump, ry: 8 + plump * 0.5 },
    pear: { rx: 8 + plump, ry: 9 },
    wide: { rx: 10.5 + plump, ry: 7 },
    bean: { rx: 7.5 + plump * 0.5, ry: 9 + plump * 0.5 },
    tall: { rx: 6.5 + plump * 0.5, ry: 10 },
    squat: { rx: 9.5 + plump, ry: 6.2 },
    drop: { rx: 8 + plump * 0.5, ry: 8 },
    cloud: { rx: 8.5 + plump * 0.5, ry: 7.5 },
  }[creature.body];
  const top = cy - shape.ry;

  // Tail first, so it peeks out from behind the body.
  switch (creature.tail) {
    case 'curl':
      for (const [dx, dy] of [[0, 0], [1, 0], [2, -1], [2, -2], [1, -3], [0, -2], [3, 0], [3, 1]] as const) {
        set(grid, Math.round(cx + shape.rx + dx), Math.round(cy + 2 + dy), palette.base);
      }
      break;
    case 'fluffy':
      ellipse(grid, cx + shape.rx + 1, cy + 2, 3.2, 3, palette.light);
      break;
    case 'leaf':
      ellipse(grid, cx + shape.rx + 2, cy + 1, 3.4, 1.6, '#7fc04a');
      set(grid, Math.round(cx + shape.rx), cy + 2, '#4f9a3a');
      break;
    case 'spade':
      for (let step = 0; step < 3; step += 1) set(grid, Math.round(cx + shape.rx + step), cy + 3 - step, palette.shade);
      ellipse(grid, cx + shape.rx + 4, cy, 1.8, 1.8, palette.accent);
      break;
    case 'none':
      break;
  }

  // Crown sits behind the body so the outline merges with it.
  switch (creature.crown) {
    case 'petals': {
      const petals = 8;
      for (let index = 0; index < petals; index += 1) {
        const angle = (index / petals) * Math.PI * 2 + 0.3;
        ellipse(grid, cx + Math.cos(angle) * (shape.rx - 1), cy + Math.sin(angle) * (shape.ry - 1), 3.6, 3.6, palette.base);
      }
      break;
    }
    case 'bunny':
      ellipse(grid, cx - 4, cy - shape.ry - 3, 2.2, 5, palette.base);
      ellipse(grid, cx + 4, cy - shape.ry - 3, 2.2, 5, palette.base);
      ellipse(grid, cx - 4, cy - shape.ry - 3, 0.9, 3, palette.accent);
      ellipse(grid, cx + 4, cy - shape.ry - 3, 0.9, 3, palette.accent);
      break;
    case 'sprout':
      for (let y = 0; y < 5; y += 1) set(grid, cx, Math.round(cy - shape.ry - y), '#4f9a3a');
      ellipse(grid, cx - 3, cy - shape.ry - 5, 3, 1.6, '#7fc04a');
      ellipse(grid, cx + 3, cy - shape.ry - 6, 3, 1.6, '#7fc04a');
      break;
    case 'round-ears':
      ellipse(grid, cx - shape.rx + 2, cy - shape.ry + 1, 3.2, 3.2, palette.base);
      ellipse(grid, cx + shape.rx - 2, cy - shape.ry + 1, 3.2, 3.2, palette.base);
      ellipse(grid, cx - shape.rx + 2, cy - shape.ry + 1, 1.5, 1.5, palette.accent);
      ellipse(grid, cx + shape.rx - 2, cy - shape.ry + 1, 1.5, 1.5, palette.accent);
      break;
    case 'antennae':
      for (let step = 0; step < 5; step += 1) {
        set(grid, cx - 3 - Math.floor(step / 2), Math.round(cy - shape.ry - step), INK);
        set(grid, cx + 3 + Math.floor(step / 2), Math.round(cy - shape.ry - step), INK);
      }
      ellipse(grid, cx - 6, cy - shape.ry - 5, 1.6, 1.6, palette.accent);
      ellipse(grid, cx + 6, cy - shape.ry - 5, 1.6, 1.6, palette.accent);
      break;
    case 'horns':
      for (let step = 0; step < 5; step += 1) {
        const y = Math.round(cy - shape.ry - step + 2);
        set(grid, cx - 5 - Math.floor(step / 2), y, '#f3efe2');
        set(grid, cx - 6 - Math.floor(step / 2), y, '#f3efe2');
        set(grid, cx + 4 + Math.floor(step / 2), y, '#f3efe2');
        set(grid, cx + 5 + Math.floor(step / 2), y, '#f3efe2');
      }
      break;
    case 'spikes':
      for (let index = -2; index <= 2; index += 1) {
        const x = cx + index * 3;
        const top = Math.round(cy - shape.ry * Math.sqrt(Math.max(0, 1 - ((x - cx) / shape.rx) ** 2)));
        for (let y = 0; y < 4; y += 1) {
          set(grid, x, top - y, palette.accent);
          if (y < 2) set(grid, x - 1, top - y, palette.accent);
        }
      }
      break;
    case 'leaf-crest':
      ellipse(grid, cx + 2, cy - shape.ry - 2, 4.5, 2.2, '#7fc04a');
      ellipse(grid, cx - 3, cy - shape.ry - 1, 3, 1.8, '#4f9a3a');
      break;
    case 'cat-ears':
      for (const side of [-1, 1]) {
        for (let step = 0; step < 5; step += 1) {
          const half = Math.max(0, 2 - Math.floor(step / 2));
          for (let dx = -half; dx <= half; dx += 1) {
            set(grid, Math.round(cx + side * 5 + dx), Math.round(top + 1 - step), step < 2 && dx === 0 ? palette.accent : palette.base);
          }
        }
      }
      break;
    case 'unihorn':
      for (let step = 0; step < 7; step += 1) {
        const color = step % 2 ? '#e7c768' : '#f6f1df';
        set(grid, cx, Math.round(top - step + 1), color);
        if (step < 4) set(grid, cx - 1, Math.round(top - step + 1), color);
      }
      break;
    case 'fin':
      for (let step = 0; step < 5; step += 1) {
        for (let dx = -(4 - step); dx <= Math.max(0, 1 - step); dx += 1) set(grid, cx + dx, Math.round(top + 1 - step), palette.accent);
      }
      break;
    case 'moth-wings':
      for (const side of [-1, 1]) {
        ellipse(grid, cx + side * (shape.rx + 1), cy - 3, 4, 5.5, palette.light);
        ellipse(grid, cx + side * (shape.rx + 1.5), cy - 3, 1.4, 1.4, palette.accent);
      }
      break;
    case 'cap':
    case 'flower':
    case 'bow':
    case 'acorn-hat':
      break; // Worn in front of the body, below.
    case 'tuft':
      for (let index = -2; index <= 2; index += 1) {
        const height = 4 - Math.abs(index);
        for (let y = 0; y < height; y += 1) set(grid, cx + index, Math.round(cy - shape.ry - y), palette.shade);
      }
      break;
  }

  // Body with a soft highlight and shade, like gouache on a pixel grid.
  ellipse(grid, cx, cy, shape.rx, shape.ry, palette.base);
  if (creature.body === 'pear') ellipse(grid, cx, cy + 3, shape.rx + 1.5, shape.ry - 3, palette.base);
  if (creature.body === 'drop') {
    // A teardrop: the top narrows to a soft point.
    for (let step = 1; step <= 4; step += 1) {
      const half = Math.max(0, 3 - step);
      for (let dx = -half; dx <= half; dx += 1) set(grid, cx + dx, Math.round(top - step + 1), palette.base);
    }
  }
  if (creature.body === 'cloud') {
    // Puffy bumps along the top and sides.
    for (const angle of [-2.6, -2, -1.57, -1.1, -0.5]) {
      ellipse(grid, cx + Math.cos(angle) * (shape.rx - 1), cy + Math.sin(angle) * (shape.ry - 1), 3, 3, palette.base);
    }
  }
  for (let y = 0; y < size; y += 1) {
    for (let x = 0; x < size; x += 1) {
      if (get(grid, x, y) !== palette.base) continue;
      const dx = (x - cx) / shape.rx;
      const dy = (y - cy) / shape.ry;
      if (dx + dy > 0.95) set(grid, x, y, palette.shade);
      else if (dx + dy < -0.9) set(grid, x, y, palette.light);
    }
  }

  switch (creature.pattern) {
    case 'belly':
      ellipse(grid, cx, cy + shape.ry * 0.45, shape.rx * 0.55, shape.ry * 0.4, palette.light);
      break;
    case 'spots':
      for (let index = 0; index < 5; index += 1) {
        const x = Math.round(cx + (random() - 0.5) * shape.rx * 1.3);
        const y = Math.round(cy + random() * shape.ry * 0.7);
        if (get(grid, x, y)) {
          set(grid, x, y, palette.accent);
          set(grid, x + 1, y, palette.accent);
        }
      }
      break;
    case 'stripe':
      for (let x = 0; x < size; x += 1) {
        const y = Math.round(cy - shape.ry * 0.55);
        if (get(grid, x, y)) set(grid, x, y, palette.shade);
        if (get(grid, x, y + 1)) set(grid, x, y + 1, palette.shade);
      }
      break;
    case 'mask':
      for (let x = 0; x < size; x += 1) {
        for (const y of [cy - 4, cy - 3, cy - 2]) if (get(grid, x, y)) set(grid, x, y, palette.shade);
      }
      break;
    case 'freckles':
      for (const [x, y] of [[cx - 6, cy], [cx - 5, cy + 1], [cx - 7, cy + 1], [cx + 5, cy], [cx + 6, cy + 1], [cx + 4, cy + 1]] as const) {
        if (get(grid, x, y)) set(grid, x, y, palette.accent);
      }
      break;
    case 'heart': {
      const hy = Math.round(cy + shape.ry * 0.35);
      for (const [dx, dy] of [[-2, 0], [-1, 0], [1, 0], [2, 0], [-2, 1], [-1, 1], [0, 1], [1, 1], [2, 1], [-1, 2], [0, 2], [1, 2], [0, 3]] as const) {
        set(grid, cx + dx, hy + dy, palette.accent);
      }
      break;
    }
    case 'patch':
      ellipse(grid, cx - 3, cy - 2, 2.6, 2.4, palette.shade);
      break;
    case 'socks':
    case 'cheeks':
    case 'plain':
      break;
  }

  // Hats and bows sit in front of the body.
  switch (creature.crown) {
    case 'cap':
      ellipse(grid, cx, top + 1, shape.rx + 1.5, 3.4, palette.accent);
      for (const [x, y] of [[cx - 4, top], [cx + 2, top - 1], [cx + 5, top + 1]] as const) set(grid, x, Math.round(y), WHITE);
      break;
    case 'acorn-hat':
      ellipse(grid, cx, top + 1, 6, 2.8, '#8a5a2b');
      for (let x = cx - 5; x <= cx + 5; x += 2) set(grid, x, Math.round(top + 1), '#a8743c');
      set(grid, cx, Math.round(top - 2), '#5b3a1a');
      set(grid, cx + 1, Math.round(top - 3), '#5b3a1a');
      break;
    case 'flower': {
      const fx = Math.round(cx + shape.rx * 0.55);
      const fy = Math.round(top + 1);
      for (const [dx, dy] of [[-1, 0], [1, 0], [0, -1], [0, 1]] as const) ellipse(grid, fx + dx * 2, fy + dy * 2, 1.4, 1.4, '#fbe9f0');
      set(grid, fx, fy, '#f2b53c');
      break;
    }
    case 'bow': {
      const bx = Math.round(cx - shape.rx * 0.45);
      const by = Math.round(top + 1);
      for (const side of [-1, 1]) {
        for (let step = 1; step <= 3; step += 1) for (let dy = -step + 1; dy <= step - 1; dy += 1) set(grid, bx + side * step, by + dy, '#e8505f');
      }
      set(grid, bx, by, '#b8323f');
      break;
    }
    default:
      break;
  }

  // Feet: two little nubs under the body.
  const footY = Math.round(cy + shape.ry);
  const feet = creature.pattern === 'socks' ? palette.light : palette.shade;
  ellipse(grid, cx - 4, footY, 2, 1.2, feet);
  ellipse(grid, cx + 4, footY, 2, 1.2, feet);

  drawFace(grid, creature, expression, cx, cy - 1);
  if (creature.scarf) drawScarf(grid, creature.scarf, cx, cy, shape.rx, shape.ry);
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

function drawFace(grid: Grid, creature: Creature, expression: Expression, cx: number, cy: number): void {
  const eyeY = Math.round(cy - 1);
  const left = cx - 4;
  const right = cx + 3;

  const happy = expression === 'loves';
  const closed = expression === 'blink' || expression === 'ignores' || creature.eyes === 'sleepy';

  for (const x of [left, right]) {
    if (happy) {
      // ^ ^ shaped happy eyes.
      set(grid, x, eyeY, INK);
      set(grid, x + 1, eyeY - 1, INK);
      set(grid, x + 2, eyeY, INK);
    } else if (closed) {
      set(grid, x, eyeY, INK);
      set(grid, x + 1, eyeY, INK);
      set(grid, x + 2, eyeY, INK);
    } else if (creature.eyes === 'tiny') {
      set(grid, x + 1, eyeY, INK);
    } else if (creature.eyes === 'sparkle') {
      for (let dy = 0; dy <= 1; dy += 1) for (let dx = 1; dx <= 2; dx += 1) set(grid, x + dx, eyeY + dy, INK);
      set(grid, x + 2, eyeY, WHITE);
      set(grid, x + 1, eyeY + 1, WHITE);
    } else if (creature.eyes === 'big') {
      for (let dy = -1; dy <= 1; dy += 1) for (let dx = 0; dx < 3; dx += 1) set(grid, x + dx, eyeY + dy, WHITE);
      set(grid, x + 1, eyeY, INK);
      set(grid, x + 2, eyeY, INK);
      set(grid, x + 1, eyeY + 1, INK);
      set(grid, x + 2, eyeY + 1, INK);
    } else {
      set(grid, x + 1, eyeY, INK);
      set(grid, x + 1, eyeY + 1, INK);
      set(grid, x + 2, eyeY, INK);
      set(grid, x + 2, eyeY + 1, INK);
      set(grid, x + 2, eyeY, WHITE);
    }
  }

  if (creature.pattern === 'cheeks' || happy) {
    set(grid, left - 1, eyeY + 2, BLUSH);
    set(grid, left, eyeY + 2, BLUSH);
    set(grid, right + 2, eyeY + 2, BLUSH);
    set(grid, right + 3, eyeY + 2, BLUSH);
  }

  // Mouth: a tiny w when pleased, an o when curious, flat otherwise.
  const mouthY = eyeY + 3;
  if (expression === 'curious') {
    set(grid, cx, mouthY, INK);
    set(grid, cx, mouthY + 1, INK);
  } else if (happy || expression === 'idle' || expression === 'blink') {
    set(grid, cx - 1, mouthY, INK);
    set(grid, cx, mouthY + 1, INK);
    set(grid, cx + 1, mouthY, INK);
  } else {
    set(grid, cx - 1, mouthY + 1, INK);
    set(grid, cx, mouthY + 1, INK);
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
  return outline(grid);
}

/* ------------------------------------------------------------------ */
/* Drawing                                                             */
/* ------------------------------------------------------------------ */

/**
 * Draw a grid at (left, top) in art pixels, each art pixel `scale` device
 * pixels wide. Edges are rounded to whole device pixels, so the art stays
 * crisp at any size, even when the scale is not a whole number.
 */
export function drawGrid(
  ctx: CanvasRenderingContext2D,
  grid: Grid,
  left: number,
  top: number,
  options: { clipBottom?: number; scale?: number } = {}
): void {
  const scale = options.scale ?? 1;
  grid.forEach((row, y) => {
    const artY = top + y;
    if (options.clipBottom !== undefined && artY >= options.clipBottom) return;
    const y0 = Math.round(artY * scale);
    const y1 = Math.round((artY + 1) * scale);
    row.forEach((color, x) => {
      if (!color) return;
      const x0 = Math.round((left + x) * scale);
      const x1 = Math.round((left + x + 1) * scale);
      ctx.fillStyle = color;
      ctx.fillRect(x0, y0, x1 - x0, y1 - y0);
    });
  });
}

/** Render a grid into its own small canvas, for buttons and journal cards. */
export function gridCanvas(grid: Grid, scale: number, label: string): HTMLCanvasElement {
  const canvas = document.createElement('canvas');
  const height = grid.length;
  const width = grid[0]?.length ?? 0;
  canvas.width = width * scale;
  canvas.height = height * scale;
  canvas.className = 'pixel';
  canvas.setAttribute('role', 'img');
  canvas.setAttribute('aria-label', label);
  const ctx = canvas.getContext('2d');
  if (ctx) drawGrid(ctx, grid, 0, 0, { scale });
  return canvas;
}
