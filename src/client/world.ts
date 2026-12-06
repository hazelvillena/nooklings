import {
  createRandom,
  hashString,
  pick,
  PLACES,
  STUMP_UPGRADES,
  isSnowDay,
  seedDate,
  type Hideout,
  type Place,
  type Prop,
} from '../shared/nooklings';
import { ellipse, emptyGrid, get, outline, set, type Grid } from './pixels';
import { UPGRADE_SPOTS, upgradeGrid } from './decor';

/**
 * Worldbuilding: turns a day's place and hideout into pixel layers.
 *
 *   ground  - grass, path, water, scattered props (static, drawn once)
 *   hideout - the hiding place with its dark opening (static)
 *   rim     - the lip of the opening, drawn over the nookling so it peeks
 *
 * Everything is seeded, so every player sees the same world for the day.
 */
export const WORLD_WIDTH = 200;
export const WORLD_HEIGHT = 128;

/** The dark opening the nookling peeks out of. */
export const HOLE = { x: WORLD_WIDTH / 2, y: 62, rx: 20, ry: 15 };
export const HOLE_BOTTOM = HOLE.y + HOLE.ry - 1;

type Material = { light: string; base: string; shade: string };
const BARK: Material = { light: '#c08a55', base: '#8a5a34', shade: '#5c3a22' };
const STONE: Material = { light: '#d3cebf', base: '#a29d90', shade: '#6f6b62' };
const CREAM = '#f3efe2';

export type World = { ground: Grid; rim: Grid };

/** Paint `layer` onto `base` wherever the layer has color. */
function stamp(base: Grid, layer: Grid, dx = 0, dy = 0): void {
  layer.forEach((row, y) =>
    row.forEach((color, x) => {
      if (color) set(base, x + dx, y + dy, color);
    })
  );
}

function rect(grid: Grid, x0: number, y0: number, x1: number, y1: number, color: string): void {
  for (let y = Math.round(y0); y <= y1; y += 1) for (let x = Math.round(x0); x <= x1; x += 1) set(grid, x, y, color);
}

/** Shade a filled area: light on the upper-left, shade on the lower-right. */
function shadeShape(grid: Grid, color: string, m: Material, cx: number, cy: number, rx: number, ry: number): void {
  for (let y = 0; y < grid.length; y += 1) {
    for (let x = 0; x < (grid[y]?.length ?? 0); x += 1) {
      if (get(grid, x, y) !== color) continue;
      const d = (x - cx) / rx + (y - cy) / ry;
      if (d > 0.9) set(grid, x, y, m.shade);
      else if (d < -0.85) set(grid, x, y, m.light);
    }
  }
}

/* ------------------------------------------------------------------ */
/* Ground, water and path                                              */
/* ------------------------------------------------------------------ */

/** Fresh snow: soft drifts and flakes over the finished scene, wx/wy in world units. */
function paintSnow(grid: Grid, seed: string, place: Place, left: number, top: number, cols: number, rows: number): void {
  const random = createRandom(hashString(`snow:${seed}:${left}:${top}`));
  const flakes = Math.round((cols * rows) / 55);
  for (let index = 0; index < flakes; index += 1) {
    const x = Math.floor(random() * cols);
    const y = Math.floor(random() * rows);
    if (get(grid, x, y) !== null) set(grid, x, y, index % 3 ? '#ffffff' : '#e6f0f2');
  }
  // Snow settles on top of anything leafy: tree crowns, grass tufts, moss.
  const isLeafy = (color: string | null | undefined) => {
    if (!color || color.length !== 7) return false;
    const [r, g, b] = [1, 3, 5].map((at) => parseInt(color.slice(at, at + 2), 16)) as [number, number, number];
    return g > r + 20 && g > b + 10;
  };
  // Each column's cap is 2 to 4 pixels deep, so crowns get a lumpy blanket.
  const capDepth = Array.from({ length: cols }, (_, x) => 2 + (Math.abs(hashString(`cap:${seed}:${left + x}`)) % 3));
  const depth = new Array<number>(cols).fill(0);
  const caps: [number, number, boolean][] = [];
  for (let y = 0; y < rows; y += 1) {
    for (let x = 0; x < cols; x += 1) {
      depth[x] = isLeafy(get(grid, x, y)) ? (depth[x] ?? 0) + 1 : 0;
      const deep = capDepth[x] ?? 2;
      if ((depth[x] ?? 0) > 0 && (depth[x] ?? 0) <= deep) caps.push([x, y, depth[x] === deep]);
    }
  }
  for (const [x, y, edge] of caps) set(grid, x, y, edge ? '#dce8ec' : '#f7fbfb');
  // Drifts settle only on open ground, never on props or the hideout.
  const open = new Set([place.ground, place.groundDots]);
  for (let index = 0; index < Math.round(cols / 20); index += 1) {
    const drift = emptyGrid(cols, rows);
    ellipse(drift, random() * cols, random() * rows, 5 + random() * 6, 1.6, '#f4f8f8');
    drift.forEach((row, y) => row.forEach((color, x) => {
      if (color && open.has(get(grid, x, y) ?? '')) set(grid, x, y, color);
    }));
  }
}

const PUMPKIN = ['...gg....', '..oogoo..', '.oOoooOo.', 'oOoOoOoOo', 'oOoOoOoOo', '.oOoOoOo.', '..ooooo..'];
const BAT = ['k.....k', 'kk.k.kk', '.kkkkk.', '..k.k..'];
const HALLOWEEN_COLORS: Record<string, string> = { g: '#3f7a32', o: '#f08a24', O: '#c8641a', k: '#2a2230' };

/** Draw pixel art only where every pixel lands on open ground. */
function stampOnOpen(grid: Grid, art: readonly string[], x: number, y: number, open: ReadonlySet<string>): boolean {
  for (let dy = 0; dy < art.length; dy += 1) {
    for (let dx = 0; dx < (art[dy]?.length ?? 0); dx += 1) {
      if (art[dy]?.[dx] !== '.' && !open.has(get(grid, x + dx, y + dy) ?? '')) return false;
    }
  }
  art.forEach((row, dy) => [...row].forEach((key, dx) => {
    const color = HALLOWEEN_COLORS[key];
    if (color) set(grid, x + dx, y + dy, color);
  }));
  return true;
}

/** Halloween: pumpkins on open ground and a few bats, whatever the place. */
function paintHalloween(grid: Grid, seed: string, place: Place, left: number, top: number, cols: number, rows: number): void {
  const random = createRandom(hashString(`halloween:${seed}:${left}:${top}`));
  const open = new Set([place.ground, place.groundDots]);
  let pumpkins = Math.max(3, Math.round(cols / 28));
  for (let attempt = 0; attempt < 200 && pumpkins > 0; attempt += 1) {
    if (stampOnOpen(grid, PUMPKIN, Math.floor(random() * (cols - 9)), Math.floor(random() * (rows - 7)), open)) pumpkins -= 1;
  }
  let bats = Math.max(2, Math.round(cols / 60));
  for (let attempt = 0; attempt < 200 && bats > 0; attempt += 1) {
    if (stampOnOpen(grid, BAT, Math.floor(random() * (cols - 7)), Math.floor(random() * Math.max(1, rows / 3)), open)) bats -= 1;
  }
}

/** The sea along the top edge: waves, then a ribbon of foam on the sand. */
function shoreTop(x: number): number {
  return 14 + Math.round(Math.sin(x / 13) * 2 + Math.sin(x / 5) * 1);
}

function paintShore(grid: Grid, place: Place, left: number, top: number, cols: number): void {
  for (let wx = left; wx < left + cols; wx += 1) {
    const edge = shoreTop(wx);
    for (let wy = 0; wy < edge; wy += 1) set(grid, wx - left, wy - top, wy < 5 ? '#3a93b0' : place.waterColor);
    set(grid, wx - left, edge - top, CREAM);
    set(grid, wx - left, edge + 1 - top, ((wx % 7) + 7) % 7 < 4 ? CREAM : place.groundDots);
    if (((wx % 11) + 11) % 11 === 0) set(grid, wx - left, 7 - top, CREAM);
  }
}

function paintGround(grid: Grid, place: Place, random: () => number): void {
  for (let y = 0; y < WORLD_HEIGHT; y += 1) {
    for (let x = 0; x < WORLD_WIDTH; x += 1) {
      set(grid, x, y, (x * 7 + y * 13) % 29 === 0 ? place.groundDots : place.ground);
    }
  }
  // Soft grass texture: little two-pixel blades.
  for (let index = 0; index < 120; index += 1) {
    const x = Math.floor(random() * WORLD_WIDTH);
    const y = Math.floor(random() * WORLD_HEIGHT);
    set(grid, x, y, place.groundDots);
    set(grid, x + 1, y - 1, place.groundDots);
  }

  if (place.water === 'river') {
    for (let x = 0; x < WORLD_WIDTH; x += 1) {
      const top = 6 + Math.round(Math.sin(x / 17) * 3);
      for (let y = top; y < top + 16; y += 1) set(grid, x, y, place.waterColor);
      set(grid, x, top - 1, place.path);
      set(grid, x, top + 16, place.path);
      if ((x + top) % 9 === 0) set(grid, x, top + 5 + (x % 3), CREAM);
    }
  } else if (place.water === 'paddies') {
    for (let col = 0; col < 5; col += 1) {
      for (let row = 0; row < 2; row += 1) {
        const x0 = col * 42 - 4;
        const y0 = 2 + row * 14;
        rect(grid, x0, y0, x0 + 37, y0 + 10, place.waterColor);
        for (let tuft = 0; tuft < 6; tuft += 1) {
          const tx = x0 + 4 + tuft * 6;
          set(grid, tx, y0 + 5, place.hedgeLight);
          set(grid, tx, y0 + 4, place.hedgeLight);
          set(grid, tx + 1, y0 + 3, place.hedgeLight);
        }
      }
    }
  } else if (place.water === 'shore') {
    paintShore(grid, place, 0, 0, WORLD_WIDTH);
  } else if (place.water === 'pond') {
    const pond = emptyGrid(WORLD_WIDTH, WORLD_HEIGHT);
    ellipse(pond, 26, 104, 22, 10, place.waterColor);
    ellipse(pond, 22, 101, 8, 2.5, CREAM);
    stamp(grid, outline(pond, place.outline));
  }

  // A path from the bottom edge up to the hideout.
  for (let y = HOLE_BOTTOM + 4; y < WORLD_HEIGHT; y += 1) {
    const wobble = Math.sin(y / 10) * 9;
    const half = 8 + (y - HOLE_BOTTOM) / 5;
    for (let x = Math.floor(HOLE.x + wobble - half); x <= HOLE.x + wobble + half; x += 1) {
      set(grid, x, y, (x + y) % 13 === 0 ? place.groundDots : place.path);
    }
  }
}


/* ------------------------------------------------------------------ */
/* Light and texture: soft ground tones, flower clusters, shadows      */
/* ------------------------------------------------------------------ */

function hexMix(a: string, b: string, t: number): string {
  const channel = (hex: string, at: number) => parseInt(hex.slice(at, at + 2), 16);
  const mixed = [1, 3, 5].map((at) => Math.round(channel(a, at) + (channel(b, at) - channel(a, at)) * t));
  return `#${mixed.map((value) => value.toString(16).padStart(2, '0')).join('')}`;
}

/** Smooth value noise in [0, 1], in world coordinates, so the world and its backdrop meet seamlessly. */
function valueNoise(seed: string, wx: number, wy: number, cell: number): number {
  const at = (cx: number, cy: number) => (Math.abs(hashString(`${seed}:${cx}:${cy}:${cell}`)) % 1000) / 1000;
  const gx = Math.floor(wx / cell);
  const gy = Math.floor(wy / cell);
  const fx = wx / cell - gx;
  const fy = wy / cell - gy;
  const sx = fx * fx * (3 - 2 * fx);
  const sy = fy * fy * (3 - 2 * fy);
  const top = at(gx, gy) + (at(gx + 1, gy) - at(gx, gy)) * sx;
  const bottom = at(gx, gy + 1) + (at(gx + 1, gy + 1) - at(gx, gy + 1)) * sx;
  return top + (bottom - top) * sy;
}

/**
 * Give open ground depth: sunlit patches and shaded hollows in two or three
 * tones, a soft clearing of light around the nook, the far edges a touch
 * darker, and little clusters of flowers in the sunny spots. Only plain
 * ground changes; paths, water and props keep their colors.
 */
function enrichGround(grid: Grid, seed: string, place: Place, left: number, top: number, cols: number, rows: number): void {
  const light = hexMix(place.ground, '#fffaf0', 0.16);
  const dark = hexMix(place.ground, place.groundDots, 0.5);
  const deep = hexMix(place.groundDots, place.outline, 0.18);
  const open = new Set([place.ground, place.groundDots]);
  const tone = (wx: number, wy: number): number => {
    const n = valueNoise(`tone:${seed}`, wx, wy, 26) * 0.7 + valueNoise(`tone2:${seed}`, wx, wy, 9) * 0.3;
    const d = Math.hypot((wx - HOLE.x) / 1.5, wy - HOLE.y);
    return n + Math.max(0, 1 - d / 60) * 0.28 - Math.min(1, Math.max(0, (d - 70) / 70)) * 0.3;
  };
  for (let y = 0; y < rows; y += 1) {
    for (let x = 0; x < cols; x += 1) {
      const color = get(grid, x, y);
      if (color !== place.ground) continue;
      const wx = left + x;
      const wy = top + y;
      const n = tone(wx, wy);
      const checker = (wx + wy) % 2 === 0;
      if (n > 0.66 || (n > 0.62 && checker)) set(grid, x, y, light);
      else if (n < 0.24 || (n < 0.28 && checker)) set(grid, x, y, deep);
      else if (n < 0.38 || (n < 0.42 && checker)) set(grid, x, y, dark);
    }
  }
  // Flowers grow in little clusters where the light falls.
  const random = createRandom(hashString(`flowers:${seed}:${left}:${top}`));
  const clusters = Math.round((cols * rows) / 2600);
  for (let index = 0; index < clusters; index += 1) {
    const cx = Math.floor(random() * cols);
    const cy = Math.floor(random() * rows);
    if (tone(left + cx, top + cy) < 0.5) continue;
    const count = 3 + Math.floor(random() * 4);
    for (let flower = 0; flower < count; flower += 1) {
      const fx = cx + Math.round((random() - 0.5) * 12);
      const fy = cy + Math.round((random() - 0.5) * 6);
      const here = get(grid, fx, fy);
      const below = get(grid, fx, fy + 1);
      if (!here || !below || (!open.has(here) && here !== light && here !== dark)) continue;
      set(grid, fx, fy, place.flower);
      set(grid, fx, fy + 1, place.flowerCenter);
    }
  }
}

/** A soft shadow under a prop, on the ground only, so props sit in the world instead of floating. */
function propShadow(grid: Grid, prop: Grid, dx: number, dy: number, place: Place): void {
  let bottom = -1;
  prop.forEach((row, y) => {
    if (row.some(Boolean)) bottom = y;
  });
  if (bottom < 0) return;
  let minX = Infinity;
  let maxX = -Infinity;
  for (let y = Math.max(0, bottom - 2); y <= bottom; y += 1) {
    prop[y]?.forEach((color, x) => {
      if (color) {
        minX = Math.min(minX, x);
        maxX = Math.max(maxX, x);
      }
    });
  }
  const shade = hexMix(place.ground, place.outline, 0.28);
  const cx = dx + (minX + maxX) / 2;
  const cy = dy + bottom + 1;
  const rx = (maxX - minX) / 2 + 3;
  for (let y = Math.floor(cy - 2); y <= cy + 2; y += 1) {
    for (let x = Math.floor(cx - rx); x <= cx + rx; x += 1) {
      const ex = (x - cx) / rx;
      const ey = (y - cy) / 2.2;
      if (ex * ex + ey * ey > 1) continue;
      const color = get(grid, x, y);
      if (color && color !== place.path && color !== place.waterColor && !prop[y - dy]?.[x - dx]) set(grid, x, y, shade);
    }
  }
}

/* ------------------------------------------------------------------ */
/* Props                                                               */
/* ------------------------------------------------------------------ */

function propGrid(prop: Prop, place: Place, random: () => number): Grid {
  const g = emptyGrid(28, 34);
  switch (prop) {
    case 'tree': {
      rect(g, 12, 18, 15, 31, BARK.base);
      rect(g, 12, 18, 12, 31, BARK.light);
      ellipse(g, 14, 12, 11, 9, place.hedge);
      ellipse(g, 10, 9, 5, 4, place.hedgeLight);
      ellipse(g, 18, 16, 5, 3, place.hedgeShade);
      break;
    }
    case 'pine': {
      rect(g, 13, 26, 14, 32, BARK.base);
      for (let tier = 0; tier < 3; tier += 1) {
        const top = 2 + tier * 7;
        for (let y = 0; y < 11; y += 1) {
          const half = Math.round(y * 0.8) + tier;
          rect(g, 14 - half, top + y, 13 + half, top + y, y < 3 ? place.hedgeLight : place.hedge);
        }
      }
      if (place.name === 'Pine ridge') {
        set(g, 13, 2, CREAM);
        set(g, 14, 2, CREAM);
        rect(g, 11, 10, 16, 10, CREAM);
      }
      break;
    }
    case 'stone': {
      ellipse(g, 14, 28, 6 + random() * 3, 4, STONE.base);
      shadeShape(g, STONE.base, STONE, 14, 28, 8, 4);
      break;
    }
    case 'flowers': {
      for (let index = 0; index < 3; index += 1) {
        const x = 7 + index * 6 + Math.round(random() * 2);
        const y = 24 + Math.round(random() * 6);
        rect(g, x, y + 1, x, y + 4, place.hedgeShade);
        for (const [dx, dy] of [[0, -1], [-1, 0], [1, 0], [0, 1]]) set(g, x + (dx ?? 0), y + (dy ?? 0), place.flower);
        set(g, x, y, place.flowerCenter);
      }
      break;
    }
    case 'mushroom': {
      rect(g, 12, 22, 15, 31, CREAM);
      ellipse(g, 13.5, 20, 9, 5, place.flower);
      rect(g, 5, 20, 22, 21, place.flower);
      for (const [x, y] of [[9, 18], [15, 17], [19, 20], [12, 21]]) set(g, x ?? 0, y ?? 0, CREAM);
      break;
    }
    case 'reeds': {
      for (let index = 0; index < 4; index += 1) {
        const x = 8 + index * 4;
        const height = 12 + Math.round(random() * 8);
        rect(g, x, 32 - height, x, 32, place.hedge);
        rect(g, x, 32 - height - 3, x + 1, 32 - height, BARK.base);
      }
      break;
    }
    case 'fence': {
      for (const x of [3, 13, 23]) rect(g, x, 18, x + 2, 32, BARK.base);
      rect(g, 0, 21, 27, 22, BARK.light);
      rect(g, 0, 27, 27, 28, BARK.light);
      break;
    }
    case 'pillar': {
      const height = 12 + Math.round(random() * 10);
      rect(g, 9, 32 - height, 18, 32, STONE.base);
      rect(g, 9, 32 - height, 10, 32, STONE.light);
      rect(g, 17, 32 - height, 18, 32, STONE.shade);
      rect(g, 7, 30, 20, 32, STONE.shade);
      ellipse(g, 12, 32 - height, 4, 2, place.hedgeLight);
      break;
    }
    case 'pole': {
      rect(g, 13, 0, 15, 32, STONE.base);
      rect(g, 13, 0, 13, 32, STONE.light);
      rect(g, 7, 4, 21, 5, STONE.shade);
      for (const x of [8, 12, 16, 20]) set(g, x, 3, CREAM);
      break;
    }
    case 'leaves': {
      for (let index = 0; index < 7; index += 1) {
        const x = 3 + Math.round(random() * 22);
        const y = 18 + Math.round(random() * 14);
        set(g, x, y, index % 2 ? place.hedge : place.hedgeLight);
        set(g, x + 1, y, index % 2 ? place.hedge : place.hedgeLight);
      }
      return g;
    }
    case 'snow': {
      ellipse(g, 14, 29, 11, 3, CREAM);
      ellipse(g, 10, 28, 5, 2, '#ffffff');
      return outline(g, '#b9cfd2');
    }
    case 'tuft': {
      for (let index = 0; index < 5; index += 1) {
        const x = 9 + index * 2;
        const height = 3 + (index % 3) * 2;
        rect(g, x, 32 - height, x, 32, index % 2 ? place.hedge : place.hedgeLight);
      }
      break;
    }
    case 'cactus': {
      const height = 16 + Math.round(random() * 8);
      rect(g, 11, 32 - height, 16, 32, place.hedge);
      rect(g, 11, 32 - height, 12, 32, place.hedgeLight);
      rect(g, 4, 18, 7, 24, place.hedge);
      rect(g, 4, 24, 11, 26, place.hedge);
      rect(g, 20, 14, 23, 21, place.hedge);
      rect(g, 16, 21, 23, 23, place.hedge);
      ellipse(g, 13.5, 32 - height, 2, 1.5, place.flower);
      for (let y = 34 - height; y < 31; y += 4) set(g, 14, y, place.hedgeShade);
      break;
    }
    case 'lantern': {
      rect(g, 13, 8, 14, 32, BARK.shade);
      rect(g, 14, 8, 20, 9, BARK.shade);
      rect(g, 18, 10, 22, 17, place.flower);
      rect(g, 19, 11, 21, 16, place.flowerCenter);
      rect(g, 17, 18, 23, 18, BARK.shade);
      rect(g, 17, 9, 23, 9, BARK.shade);
      break;
    }
    case 'crystal': {
      const shards: [number, number, number][] = [[9, 14, 2], [14, 9, 3], [19, 16, 2]];
      for (const [x, top, half] of shards) {
        for (let y = top; y <= 31; y += 1) {
          const w = y < top + half ? y - top : half;
          rect(g, x - w, y, x + w, y, y < top + 4 ? place.flowerCenter : place.flower);
          set(g, x - w, y, '#ffffff');
        }
      }
      ellipse(g, 14, 31, 9, 1.5, STONE.shade);
      break;
    }
    case 'shell': {
      const x = 10 + Math.round(random() * 8);
      for (let r = 0; r < 4; r += 1) rect(g, x - 4 + r, 26 + r, x + 4 - r, 26 + r, r % 2 ? place.flowerCenter : place.flower);
      for (let r = 0; r < 3; r += 1) set(g, x - 2 + r * 2, 25, place.flower);
      ellipse(g, x + 8, 30, 2, 1.2, CREAM);
      break;
    }
    case 'berrybush': {
      ellipse(g, 14, 24, 11, 8, place.hedge);
      ellipse(g, 10, 21, 5, 4, place.hedgeLight);
      ellipse(g, 18, 27, 5, 3, place.hedgeShade);
      for (let index = 0; index < 6; index += 1) {
        const bx = 6 + Math.round(random() * 16);
        const by = 19 + Math.round(random() * 9);
        set(g, bx, by, place.flower);
        set(g, bx + 1, by, place.flower);
        set(g, bx, by - 1, place.flowerCenter);
      }
      break;
    }
    case 'birch': {
      // A tall white trunk with dark marks, and a loose, airy crown of leaves.
      rect(g, 13, 6, 15, 32, CREAM);
      rect(g, 15, 6, 15, 32, STONE.light);
      for (const y of [10, 14, 19, 23, 28]) rect(g, 13 + (y % 2), y, 14 + (y % 2), y, '#3a3a3a');
      rect(g, 15, 12, 19, 12, CREAM);
      for (const [x, y, rx, ry] of [[8, 9, 5, 4], [20, 7, 5, 4], [14, 3, 6, 3], [21, 14, 3.5, 3]] as const) {
        ellipse(g, x, y, rx, ry, place.hedge);
        ellipse(g, x - 1, y - 1, rx * 0.5, ry * 0.5, place.hedgeLight);
      }
      break;
    }
  }
  return outline(g, place.outline);
}

/**
 * Scatter props around the edges. A prop is only placed where every one of
 * its pixels (and a small margin) lands on open ground: never on the
 * hideout, the path or water, so nothing overlaps or floats.
 */
function paintProps(grid: Grid, place: Place, random: () => number, hideout: Grid): void {
  const spots: { x: number; y: number; prop: Prop; art: Grid }[] = [];
  const scattered = place.props.filter((prop) => prop !== 'pole');
  const blocked = (wx: number, wy: number): boolean => {
    if (wx < -8 || wx >= WORLD_WIDTH + 8 || wy < 0 || wy >= WORLD_HEIGHT + 8) return false;
    if (get(hideout, wx, wy)) return true;
    const ground = get(grid, wx, wy);
    return ground === place.path || ground === place.waterColor || ground === CREAM;
  };
  const taken = emptyGrid(WORLD_WIDTH + 16, WORLD_HEIGHT + 16);
  const clear = (art: Grid, x: number, y: number): boolean => {
    for (let ay = 0; ay < art.length; ay += 1) {
      for (let ax = 0; ax < (art[ay]?.length ?? 0); ax += 1) {
        if (!art[ay]?.[ax]) continue;
        for (const [mx, my] of [[0, 0], [-2, 0], [2, 0], [0, 3]] as const) {
          if (blocked(x + ax + mx, y + ay + my) || get(taken, x + ax + mx + 8, y + ay + my + 8)) return false;
        }
      }
    }
    return true;
  };
  const take = (art: Grid, x: number, y: number): void =>
    art.forEach((row, ay) => row.forEach((color, ax) => color && set(taken, x + ax + 8, y + ay + 8, color)));
  let attempts = 0;
  while (spots.length < 16 && attempts < 400) {
    attempts += 1;
    const x = Math.floor(random() * (WORLD_WIDTH - 20)) - 4;
    const y = Math.floor(10 + random() * (WORLD_HEIGHT - 40));
    const crowded = spots.some((spot) => Math.abs(spot.x - x) < 18 && Math.abs(spot.y - y) < 14);
    if (crowded) continue;
    const prop = pick(random, scattered);
    const art = propGrid(prop, place, random);
    if (!clear(art, x, y)) continue;
    take(art, x, y);
    spots.push({ x, y, prop, art });
  }
  // Poles are landmarks, not scatter: two of them, carrying wires across the sky.
  if (place.props.includes('pole')) {
    const wireY = (x: number): number => 30 + Math.round(Math.sin(x / 60) * 2);
    for (let x = 0; x < WORLD_WIDTH; x += 1) {
      set(grid, x, wireY(x), STONE.shade);
      set(grid, x, wireY(x) + 4, STONE.shade);
    }
    for (const x of [6, WORLD_WIDTH - 34]) spots.push({ x, y: wireY(x + 14) - 3, prop: 'pole', art: propGrid('pole', place, random) });
  }
  spots
    .sort((a, b) => a.y - b.y)
    .forEach(({ x, y, art }) => {
      propShadow(grid, art, x, y, place);
      stamp(grid, art, x, y);
    });
}

/* ------------------------------------------------------------------ */
/* Hideouts                                                            */
/* ------------------------------------------------------------------ */

function hideoutGrid(hideout: Hideout, place: Place, random: () => number): { body: Grid; rimMaterial: Material } {
  const g = emptyGrid(WORLD_WIDTH, WORLD_HEIGHT);
  const leafy: Material = { light: place.hedgeLight, base: place.hedge, shade: place.hedgeShade };
  switch (hideout) {
    case 'hedge': {
      for (let index = 0; index < 30; index += 1) {
        const x = 28 + random() * (WORLD_WIDTH - 56);
        const y = 44 + random() * 30;
        const r = 10 + random() * 9;
        ellipse(g, x, y, r, r / 1.15, place.hedgeShade);
        ellipse(g, x - 1, y - 1.5, r - 1.5, (r - 1.5) / 1.15, place.hedge);
        ellipse(g, x - 3, y - 4, r * 0.45, r * 0.4, place.hedgeLight);
      }
      for (let index = 0; index < 220; index += 1) {
        const x = Math.floor(random() * WORLD_WIDTH);
        const y = Math.floor(random() * WORLD_HEIGHT);
        const here = get(g, x, y);
        if (!here || !get(g, x + 2, y) || !get(g, x + 1, y + 1)) continue;
        const mark = here === place.hedgeLight ? place.hedge : place.hedgeShade;
        set(g, x, y, mark);
        set(g, x + 2, y, mark);
        set(g, x + 1, y + 1, mark);
      }
      return { body: g, rimMaterial: leafy };
    }
    case 'stump': {
      rect(g, HOLE.x - 30, 40, HOLE.x + 30, 88, BARK.base);
      ellipse(g, HOLE.x - 34, 86, 9, 5, BARK.base);
      ellipse(g, HOLE.x + 34, 86, 9, 5, BARK.base);
      shadeShape(g, BARK.base, BARK, HOLE.x, 64, 30, 40);
      for (let x = HOLE.x - 26; x < HOLE.x + 28; x += 7) rect(g, x, 46, x, 84, BARK.shade);
      ellipse(g, HOLE.x, 40, 30, 7, BARK.light);
      ellipse(g, HOLE.x, 40, 22, 4.5, '#e0b07a');
      ellipse(g, HOLE.x, 40, 13, 2.5, BARK.light);
      ellipse(g, HOLE.x - 14, 37, 7, 3, place.hedgeLight);
      return { body: g, rimMaterial: BARK };
    }
    case 'log': {
      // Short enough to sit whole in a phone's frame (about 100 art pixels
      // with its end caps), so the nook is always centered and never cut.
      rect(g, 58, 46, 141, 84, BARK.base);
      ellipse(g, 58, 65, 7, 19, BARK.base);
      ellipse(g, 141, 65, 9, 19, '#e0b07a');
      ellipse(g, 141, 65, 6, 13, BARK.light);
      ellipse(g, 141, 65, 3, 7, '#e0b07a');
      shadeShape(g, BARK.base, BARK, 99, 65, 50, 19);
      for (let x = 63; x < 134; x += 9) rect(g, x, 50 + (x % 3), x + 4, 50 + (x % 3), BARK.shade);
      for (let x = 61; x < 134; x += 11) rect(g, x, 79 - (x % 2), x + 5, 79 - (x % 2), BARK.shade);
      ellipse(g, 72, 45, 8, 3, place.hedgeLight);
      ellipse(g, 124, 46, 6, 2.5, place.hedge);
      return { body: g, rimMaterial: BARK };
    }
    case 'rocks': {
      const boulders = [
        [HOLE.x - 30, 70, 17, 14],
        [HOLE.x + 30, 72, 18, 14],
        [HOLE.x - 16, 46, 17, 13],
        [HOLE.x + 18, 44, 18, 14],
        [HOLE.x, 36, 14, 10],
        [HOLE.x - 39, 88, 9, 7],
        [HOLE.x + 40, 89, 9, 7],
      ];
      for (const [x = 0, y = 0, rx = 0, ry = 0] of boulders) {
        const one = emptyGrid(WORLD_WIDTH, WORLD_HEIGHT);
        ellipse(one, x, y, rx, ry, STONE.base);
        shadeShape(one, STONE.base, STONE, x, y, rx, ry);
        ellipse(one, x - rx * 0.3, y - ry * 0.7, rx * 0.5, ry * 0.25, place.hedgeLight);
        stamp(g, outline(one, place.outline));
      }
      rockAccents(g, place, random);
      return { body: g, rimMaterial: STONE };
    }
    case 'roots': {
      rect(g, HOLE.x - 22, 0, HOLE.x + 22, 80, BARK.base);
      for (const side of [-1, 1]) {
        for (let step = 0; step < 15; step += 1) {
          ellipse(g, HOLE.x + side * (24 + step * 1.6), 70 + step * 0.9, 5 - step * 0.2, 4, BARK.base);
        }
      }
      shadeShape(g, BARK.base, BARK, HOLE.x, 40, 22, 60);
      for (let y = 4; y < 76; y += 6) rect(g, HOLE.x - 14 + (y % 4), y, HOLE.x - 14 + (y % 4), y + 4, BARK.shade);
      for (let y = 8; y < 70; y += 7) rect(g, HOLE.x + 12 - (y % 3), y, HOLE.x + 12 - (y % 3), y + 3, BARK.light);
      for (let index = 0; index < 9; index += 1) {
        ellipse(g, HOLE.x - 50 + index * 12.5, 2 + (index % 3) * 4, 14, 10, place.hedge);
        ellipse(g, HOLE.x - 54 + index * 12.5, 0 + (index % 3) * 4, 6, 4, place.hedgeLight);
      }
      return { body: g, rimMaterial: BARK };
    }
  }
}

/**
 * The same boulder pile turns up in several places, so each one marks it as
 * its own: crystals grow from it in Crystal hollow, snow settles on it on
 * Pine ridge, ivy and carved blocks cling to it in Mossy ruins, and reeds and
 * still water ring it in the paddies. Accents stay on the stone's top and
 * sides, clear of the opening.
 */
function rockAccents(g: Grid, place: Place, random: () => number): void {
  const onStone = (x: number, y: number): boolean => {
    const color = get(g, x, y);
    return Boolean(color) && color !== place.outline && Math.hypot((x - HOLE.x) / (HOLE.rx + 6), (y - HOLE.y) / (HOLE.ry + 6)) > 1;
  };
  const topOf = (x: number): number => {
    for (let y = 0; y < WORLD_HEIGHT; y += 1) if (onStone(x, y)) return y;
    return -1;
  };
  switch (place.name) {
    case 'Crystal hollow': {
      for (const [x, height] of [[HOLE.x - 26, 9], [HOLE.x - 21, 6], [HOLE.x + 24, 11], [HOLE.x + 30, 7], [HOLE.x + 3, 6]] as const) {
        const base = topOf(x) + 3;
        if (base < 3) continue;
        for (let y = base - height; y <= base; y += 1) {
          const w = Math.min(2, Math.floor((y - (base - height)) / 2));
          rect(g, x - w, y, x + w, y, y < base - height + 3 ? place.flowerCenter : place.flower);
          set(g, x - w, y, '#ffffff');
          set(g, x + w + 1, y, place.outline);
          set(g, x - w - 1, y, place.outline);
        }
        set(g, x, base - height - 1, place.outline);
      }
      break;
    }
    case 'Pine ridge': {
      for (let x = HOLE.x - 50; x <= HOLE.x + 50; x += 1) {
        const top = topOf(x);
        if (top < 0) continue;
        const depth = 1 + Math.round((Math.sin(x / 4) + 1) * 0.8);
        for (let y = top; y < top + depth; y += 1) if (onStone(x, y)) set(g, x, y, y === top ? '#ffffff' : CREAM);
      }
      break;
    }
    case 'Mossy ruins': {
      // Ivy hangs down the stones' faces, with a leaf every few pixels.
      for (const x of [HOLE.x - 34, HOLE.x - 27, HOLE.x + 26, HOLE.x + 33, HOLE.x - 8, HOLE.x + 12]) {
        const top = topOf(x);
        if (top < 0) continue;
        const length = 5 + Math.floor(random() * 7);
        for (let y = top; y < top + length; y += 1) {
          if (!onStone(x, y)) break;
          set(g, x, y, place.hedge);
          if ((y - top) % 3 === 1) {
            set(g, x - 1, y, place.hedgeLight);
            set(g, x + 1, y + 1, place.hedgeShade);
          }
        }
      }
      // Old carved seams: the stones were once a wall.
      for (let x = HOLE.x - 40; x <= HOLE.x + 40; x += 1) {
        for (const y of [52, 80]) if (onStone(x, y) && x % 9 !== 0) set(g, x, y, STONE.shade);
      }
      break;
    }
    case 'Paddy at dusk': {
      // Rice shoots tuck in where the stones meet the flooded ground.
      for (let x = HOLE.x - 48; x <= HOLE.x + 48; x += 5) {
        let bottom = -1;
        for (let y = WORLD_HEIGHT - 1; y >= 0; y -= 1) if (get(g, x, y)) { bottom = y; break; }
        if (bottom < 0 || Math.abs(x - HOLE.x) < 16) continue;
        for (let y = bottom - 3; y <= bottom; y += 1) set(g, x, y, place.hedgeLight);
        set(g, x + 1, bottom - 4, place.hedgeLight);
      }
      break;
    }
  }
}

function paintHole(grid: Grid, place: Place): void {
  ellipse(grid, HOLE.x, HOLE.y, HOLE.rx, HOLE.ry, place.hedgeShade);
  ellipse(grid, HOLE.x, HOLE.y + 1, HOLE.rx - 2, HOLE.ry - 1.5, place.outline);
}

function rimGrid(material: Material, place: Place): Grid {
  const rim = emptyGrid(WORLD_WIDTH, WORLD_HEIGHT);
  for (let step = 0; step <= 11; step += 1) {
    const angle = (step / 11) * Math.PI;
    const x = HOLE.x + Math.cos(angle) * (HOLE.rx - 1);
    const y = HOLE.y + Math.sin(angle) * (HOLE.ry - 1) + 2;
    ellipse(rim, x, y, 4.4, 4, material.base);
    ellipse(rim, x - 1, y - 1.6, 1.9, 1.5, material.light);
  }
  return outline(rim, place.outline);
}

/** Build the static world for a day. Cheap enough to run once per load. */
export function buildWorld(seed: string, place: Place, hideout: Hideout): World {
  const random = createRandom(hashString(`world:${seed}`));
  const ground = emptyGrid(WORLD_WIDTH, WORLD_HEIGHT);
  paintGround(ground, place, random);
  enrichGround(ground, seed, place, 0, 0, WORLD_WIDTH, WORLD_HEIGHT);
  const { body, rimMaterial } = hideoutGrid(hideout, place, random);
  const shell = hideout === 'rocks' ? body : outline(body, place.outline);
  paintProps(ground, place, random, shell);
  propShadow(ground, shell, 0, 0, place);
  paintHole(shell, place);
  stamp(ground, outline(shell, place.outline));
  if (isSnowDay(seed)) paintSnow(ground, seed, place, 0, 0, WORLD_WIDTH, WORLD_HEIGHT);
  if (seedDate(seed)?.endsWith('-10-31')) paintHalloween(ground, seed, place, 0, 0, WORLD_WIDTH, WORLD_HEIGHT);
  return { ground, rim: rimGrid(rimMaterial, place) };
}

/**
 * More of the same place around the world's edges, for screens that are
 * wider or taller than the world: grass, the river, paddies, wires and the
 * path carry on, with props scattered clear of the world. The grid covers
 * world coordinates [left, left + cols) x [top, top + rows); the world is
 * drawn on top of it, so nothing inside the world matters here.
 */
/**
 * An explored place's postcard: that place's world, with the friends you
 * made there standing in front of the nook. Drawn in the game's own pixel
 * style, so every place (old or new) gets one automatically.
 */
export function buildPostcard(seed: string, place: Place, hideout: Hideout, friends: readonly Grid[]): Grid {
  const card = buildWorld(seed, place, hideout).ground.map((row) => [...row]);
  const shown = friends.slice(0, 5);
  shown.forEach((sprite, index) => {
    const width = sprite[0]?.length ?? 0;
    const x = Math.round(((index + 1) / (shown.length + 1)) * WORLD_WIDTH - width / 2);
    const y = WORLD_HEIGHT - sprite.length - 4 - (index % 2) * 5;
    stamp(card, sprite, x, y);
  });
  return card;
}

export function buildBackdrop(seed: string, place: Place, left: number, top: number, cols: number, rows: number): Grid {
  const grid = emptyGrid(cols, rows);
  const random = createRandom(hashString(`backdrop:${left}:${top}:${seed}`));
  const mod = (value: number, by: number): number => ((value % by) + by) % by;
  const inWorld = (wx: number, wy: number): boolean => wx >= 0 && wx < WORLD_WIDTH && wy >= 0 && wy < WORLD_HEIGHT;
  const put = (wx: number, wy: number, color: string): void => set(grid, wx - left, wy - top, color);

  for (let y = 0; y < rows; y += 1) {
    for (let x = 0; x < cols; x += 1) {
      set(grid, x, y, mod((left + x) * 7 + (top + y) * 13, 29) === 0 ? place.groundDots : place.ground);
    }
  }
  for (let index = 0; index < Math.round((cols * rows * 120) / (WORLD_WIDTH * WORLD_HEIGHT)); index += 1) {
    const x = Math.floor(random() * cols);
    const y = Math.floor(random() * rows);
    set(grid, x, y, place.groundDots);
    set(grid, x + 1, y - 1, place.groundDots);
  }
  for (let wx = left; wx < left + cols; wx += 1) {
    if (place.water === 'river') {
      const riverTop = 6 + Math.round(Math.sin(wx / 17) * 3);
      for (let wy = riverTop; wy < riverTop + 16; wy += 1) put(wx, wy, place.waterColor);
      put(wx, riverTop - 1, place.path);
      put(wx, riverTop + 16, place.path);
      if (mod(wx + riverTop, 9) === 0) put(wx, riverTop + 5 + mod(wx, 3), CREAM);
    }
    if (place.water === 'shore') {
      const edge = shoreTop(wx);
      for (let wy = 0; wy < edge; wy += 1) put(wx, wy, wy < 5 ? '#3a93b0' : place.waterColor);
      put(wx, edge, CREAM);
      put(wx, edge + 1, mod(wx, 7) < 4 ? CREAM : place.groundDots);
      if (mod(wx, 11) === 0) put(wx, 7, CREAM);
    }
    if (place.props.includes('pole')) {
      const wireY = 30 + Math.round(Math.sin(wx / 60) * 2);
      put(wx, wireY, STONE.shade);
      put(wx, wireY + 4, STONE.shade);
    }
  }
  if (place.water === 'paddies') {
    for (let col = Math.floor((left + 4) / 42) - 1; col <= Math.ceil((left + cols) / 42) + 1; col += 1) {
      for (let row = 0; row < 2; row += 1) {
        const x0 = col * 42 - 4;
        const y0 = 2 + row * 14;
        for (let wy = y0; wy <= y0 + 10; wy += 1) for (let wx = x0; wx <= x0 + 37; wx += 1) put(wx, wy, place.waterColor);
        for (let tuft = 0; tuft < 6; tuft += 1) {
          const tx = x0 + 4 + tuft * 6;
          put(tx, y0 + 5, place.hedgeLight);
          put(tx, y0 + 4, place.hedgeLight);
          put(tx + 1, y0 + 3, place.hedgeLight);
        }
      }
    }
  }
  // The path keeps winding down past the bottom edge.
  for (let wy = Math.max(top, WORLD_HEIGHT); wy < top + rows; wy += 1) {
    const wobble = Math.sin(wy / 10) * 9;
    const half = 8 + (wy - HOLE_BOTTOM) / 5;
    for (let wx = Math.floor(HOLE.x + wobble - half); wx <= HOLE.x + wobble + half; wx += 1) {
      put(wx, wy, mod(wx + wy, 13) === 0 ? place.groundDots : place.path);
    }
  }

  enrichGround(grid, seed, place, left, top, cols, rows);

  // Props, kept fully outside the world and off the path.
  const scattered = place.props.filter((prop) => prop !== 'pole');
  const spots: { x: number; y: number }[] = [];
  // Sparser than the world itself, so the edges stay calm and the hideout leads.
  const target = Math.ceil((cols * rows) / 1800);
  for (let attempt = 0; spots.length < target && attempt < target * 30; attempt += 1) {
    const wx = left + Math.floor(random() * Math.max(1, cols - 28));
    const wy = top + Math.floor(random() * Math.max(1, rows - 34));
    const overlapsWorld = wx + 28 > 0 && wx < WORLD_WIDTH && wy + 34 > 0 && wy < WORLD_HEIGHT;
    const onPath = wy + 34 > WORLD_HEIGHT && Math.abs(wx + 14 - HOLE.x) < 44;
    const outside = wx >= left && wx + 28 <= left + cols && wy >= top && wy + 34 <= top + rows;
    if (overlapsWorld || onPath || !outside || inWorld(wx + 14, wy + 30)) continue;
    if (spots.some((spot) => Math.abs(spot.x - wx) < 18 && Math.abs(spot.y - wy) < 14)) continue;
    spots.push({ x: wx, y: wy });
  }
  spots
    .sort((a, b) => a.y - b.y)
    .forEach(({ x, y }) => {
      const art = propGrid(pick(random, scattered), place, random);
      propShadow(grid, art, x - left, y - top, place);
      stamp(grid, art, x - left, y - top);
    });
  if (isSnowDay(seed)) paintSnow(grid, seed, place, left, top, cols, rows);
  if (seedDate(seed)?.endsWith('-10-31')) paintHalloween(grid, seed, place, left, top, cols, rows);
  return grid;
}

/* ------------------------------------------------------------------ */
/* Home                                                                */
/* ------------------------------------------------------------------ */

/** Where keepsakes stand in the home, around the edges, clear of the stump. */
const KEEPSAKE_SLOTS: readonly [number, number][] = [
  [4, 2],
  [168, 2],
  [34, 16],
  [138, 16],
  [2, 44],
  [170, 44],
  [4, 92],
  [170, 92],
  [2, 68],
  [172, 68],
  [32, 98],
  [142, 98],
  [30, -4],
];

/**
 * The player's home: a big old stump in a meadow where befriended nooklings
 * live. Every place the player has visited leaves its keepsake around it.
 */
export function buildHome(visited: readonly Place[], level = 0): Grid {
  const home = PLACES[0];
  if (!home) return emptyGrid(WORLD_WIDTH, WORLD_HEIGHT);
  const random = createRandom(hashString('home'));
  const ground = emptyGrid(WORLD_WIDTH, WORLD_HEIGHT);
  paintGround(ground, home, random);
  visited.slice(0, KEEPSAKE_SLOTS.length).forEach((place, index) => {
    const [x, y] = KEEPSAKE_SLOTS[index] ?? [0, 0];
    stamp(ground, propGrid(place.keepsake, place, createRandom(hashString(`keepsake:${place.name}`))), x, y);
  });
  const { body } = hideoutGrid('stump', home, random);
  const shell = outline(body, home.outline);
  paintHole(shell, home);
  stamp(ground, outline(shell, home.outline));
  // Upgrades friends brought, in the order they came.
  STUMP_UPGRADES.slice(0, level).forEach((step) => {
    const [x, y] = UPGRADE_SPOTS[step];
    stamp(ground, upgradeGrid(step), x, y);
  });
  return ground;
}

