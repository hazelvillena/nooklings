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
import { DETAIL, ellipse, fineGrid, get, mix, outline, refine, set, upscale, withDetail, emptyGrid, detailOf, type Grid } from './pixels';
import { UPGRADE_SPOTS, upgradeGrid } from './decor';

/**
 * Worldbuilding: turns a day's place and hideout into pixel layers.
 *
 *   ground  - grass, path, water, scattered props (static, drawn once)
 *   hideout - the hiding place with its dark opening (static)
 *   rim     - the lip of the opening, drawn over the nookling so it peeks
 *
 * Positions and sizes are in art pixels (the nookling's pixel), but the
 * world is painted on a grid DETAIL times finer: thin outlines, bark grain,
 * single leaves and pebbles, so the places show more craft while the
 * nooklings stay bold. Shapes are placed in art pixels with the helpers
 * below; texture is added fine pixel by fine pixel.
 *
 * Everything is seeded, so every player sees the same world for the day.
 */
export const WORLD_WIDTH = 200;
export const WORLD_HEIGHT = 128;

/** The dark opening the nookling peeks out of. */
export const HOLE = { x: WORLD_WIDTH / 2, y: 62, rx: 20, ry: 15 };
export const HOLE_BOTTOM = HOLE.y + HOLE.ry - 1;

/** Fine pixels per art pixel. */
const D = DETAIL;

type Material = { light: string; base: string; shade: string };
const BARK: Material = { light: '#c08a55', base: '#8a5a34', shade: '#5c3a22' };
const STONE: Material = { light: '#d3cebf', base: '#a29d90', shade: '#6f6b62' };
const CREAM = '#f3efe2';
const HEARTWOOD = '#e0b07a';

export type World = { ground: Grid; rim: Grid };

/* ------------------------------------------------------------------ */
/* Drawing helpers: shapes in art pixels, painted on the fine grid      */
/* ------------------------------------------------------------------ */

/** Paint `layer` onto `base` wherever the layer has color; dx, dy in art pixels. */
function stamp(base: Grid, layer: Grid, dx = 0, dy = 0): void {
  const fine = detailOf(layer) === D ? layer : upscale(layer, D / detailOf(layer));
  const ox = Math.round(dx * D);
  const oy = Math.round(dy * D);
  fine.forEach((row, y) =>
    row.forEach((color, x) => {
      if (color) set(base, x + ox, y + oy, color);
    })
  );
}

/** Fill art pixels x0..x1, y0..y1 (inclusive, like the old blocky rects). */
function rect(grid: Grid, x0: number, y0: number, x1: number, y1: number, color: string): void {
  fineRect(grid, Math.round(x0 * D), Math.round(y0 * D), Math.round((x1 + 1) * D) - 1, Math.round((y1 + 1) * D) - 1, color);
}

/** Fill fine pixels x0..x1, y0..y1 inclusive. */
function fineRect(grid: Grid, x0: number, y0: number, x1: number, y1: number, color: string): void {
  for (let y = y0; y <= y1; y += 1) for (let x = x0; x <= x1; x += 1) set(grid, x, y, color);
}

/** An ellipse placed in art pixels, rasterized on the fine grid so its curve is smooth. */
function oval(grid: Grid, cx: number, cy: number, rx: number, ry: number, color: string): void {
  ellipse(grid, cx * D, cy * D, rx * D, ry * D, color);
}

/** The color under an art-pixel position. */
function at(grid: Grid, wx: number, wy: number): string | null {
  return get(grid, Math.floor(wx * D), Math.floor(wy * D));
}

/** Shade a filled area: light on the upper-left, shade on the lower-right. Center and radii in art pixels. */
function shadeShape(grid: Grid, color: string, m: Material, cx: number, cy: number, rx: number, ry: number): void {
  for (let y = 0; y < grid.length; y += 1) {
    for (let x = 0; x < (grid[y]?.length ?? 0); x += 1) {
      if (get(grid, x, y) !== color) continue;
      const d = ((x + 0.5) / D - cx) / rx + ((y + 0.5) / D - cy) / ry;
      // A dithered seam between tones, one fine pixel wide.
      const seam = (x + y) % 2 === 0;
      if (d > 0.9 || (d > 0.8 && seam)) set(grid, x, y, m.shade);
      else if (d < -0.85 || (d < -0.75 && seam)) set(grid, x, y, m.light);
    }
  }
}

/** Fine-pixel helper: a random fine position inside a grid. */
function anywhere(grid: Grid, random: () => number): [number, number] {
  return [Math.floor(random() * (grid[0]?.length ?? 0)), Math.floor(random() * grid.length)];
}

/**
 * Leaves: small marks scattered over leafy color, each a shade pixel with a
 * light pixel above-left, so crowns and hedges read as clusters of leaves.
 */
function leafTexture(grid: Grid, place: Place, random: () => number, count: number): void {
  const leafy = new Set([place.hedge, place.hedgeLight]);
  for (let index = 0; index < count; index += 1) {
    const [x, y] = anywhere(grid, random);
    const here = get(grid, x, y);
    if (!here || !leafy.has(here) || !get(grid, x, y - 2) || !get(grid, x + 2, y) || !get(grid, x - 2, y)) continue;
    const dark = here === place.hedgeLight ? place.hedge : place.hedgeShade;
    set(grid, x, y, dark);
    set(grid, x + 1, y, dark);
    set(grid, x, y - 1, here === place.hedgeLight ? mix(place.hedgeLight, '#fffaf0', 0.3) : place.hedgeLight);
  }
}

/** Bark grain: thin broken vertical lines over the base bark, plus a knot or two. */
function barkGrain(grid: Grid, random: () => number, from: number, to: number, density = 0.22): void {
  for (let x = from; x <= to; x += 1) {
    if (random() > density) continue;
    let y = Math.floor(random() * 6);
    while (y < grid.length) {
      const length = 3 + Math.floor(random() * 10);
      for (let step = 0; step < length; step += 1) {
        const here = get(grid, x, y + step);
        if (here === BARK.base) set(grid, x, y + step, BARK.shade);
        else if (here === BARK.light) set(grid, x, y + step, BARK.base);
      }
      y += length + 2 + Math.floor(random() * 8);
    }
  }
}

/** Speckle a stone surface with darker and lighter grains. */
function speckle(grid: Grid, base: string, m: Material, random: () => number, count: number): void {
  for (let index = 0; index < count; index += 1) {
    const [x, y] = anywhere(grid, random);
    if (get(grid, x, y) !== base) continue;
    set(grid, x, y, index % 3 === 0 ? m.light : m.shade);
  }
}

/* ------------------------------------------------------------------ */
/* Noise                                                               */
/* ------------------------------------------------------------------ */

/** Smooth value noise in [0, 1], in art-pixel coordinates, so the world and its backdrop meet seamlessly. */
function noiseField(seed: string, cell: number): (wx: number, wy: number) => number {
  const base = hashString(`${seed}:${cell}`);
  // A quick integer hash of a lattice point, the same everywhere for the day.
  const at = (cx: number, cy: number): number => {
    let h = base ^ Math.imul(cx, 374761393) ^ Math.imul(cy, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return (((h ^ (h >>> 16)) >>> 0) % 1000) / 1000;
  };
  return (wx, wy) => {
    const gx = Math.floor(wx / cell);
    const gy = Math.floor(wy / cell);
    const fx = wx / cell - gx;
    const fy = wy / cell - gy;
    const sx = fx * fx * (3 - 2 * fx);
    const sy = fy * fy * (3 - 2 * fy);
    const top = at(gx, gy) + (at(gx + 1, gy) - at(gx, gy)) * sx;
    const bottom = at(gx, gy + 1) + (at(gx + 1, gy + 1) - at(gx, gy + 1)) * sx;
    return top + (bottom - top) * sy;
  };
}

/* ------------------------------------------------------------------ */
/* Seasons                                                             */
/* ------------------------------------------------------------------ */

/** Fresh snow: soft drifts and flakes over the finished scene; left, top, cols, rows in art pixels. */
function paintSnow(grid: Grid, seed: string, place: Place, left: number, top: number, cols: number, rows: number): void {
  const random = createRandom(hashString(`snow:${seed}:${left}:${top}`));
  const width = cols * D;
  const height = rows * D;
  const flakes = Math.round((width * height) / 90);
  for (let index = 0; index < flakes; index += 1) {
    const x = Math.floor(random() * width);
    const y = Math.floor(random() * height);
    if (get(grid, x, y) !== null) set(grid, x, y, index % 3 ? '#ffffff' : '#e6f0f2');
  }
  // Snow settles on top of anything leafy: tree crowns, grass tufts, moss.
  const isLeafy = (color: string | null | undefined) => {
    if (!color || color.length !== 7) return false;
    const [r = 0, g = 0, b = 0] = [1, 3, 5].map((index) => parseInt(color.slice(index, index + 2), 16));
    return g > r + 20 && g > b + 10;
  };
  // Each column's cap is 3 to 7 fine pixels deep, so crowns get a lumpy blanket.
  const capDepth = Array.from({ length: width }, (_, x) => 3 + (Math.abs(hashString(`cap:${seed}:${left * D + x}`)) % 3) + (x % 5 === 0 ? 1 : 0));
  const depth = new Array<number>(width).fill(0);
  const caps: [number, number, boolean][] = [];
  for (let y = 0; y < height; y += 1) {
    for (let x = 0; x < width; x += 1) {
      depth[x] = isLeafy(get(grid, x, y)) ? (depth[x] ?? 0) + 1 : 0;
      const deep = capDepth[x] ?? 3;
      if ((depth[x] ?? 0) > 0 && (depth[x] ?? 0) <= deep) caps.push([x, y, depth[x] === deep]);
    }
  }
  for (const [x, y, edge] of caps) set(grid, x, y, edge ? '#dce8ec' : '#f7fbfb');
  // Drifts settle only on open ground, never on props or the hideout.
  const open = openGround(place);
  for (let index = 0; index < Math.round(cols / 20); index += 1) {
    const drift = emptyGrid(width, height);
    const cx = random() * cols;
    const cy = random() * rows;
    const rx = 5 + random() * 6;
    oval(drift, cx, cy, rx, 1.6, '#f4f8f8');
    oval(drift, cx - rx * 0.3, cy - 0.5, rx * 0.5, 0.7, '#ffffff');
    drift.forEach((row, y) => row.forEach((color, x) => {
      if (color && open.has(get(grid, x, y) ?? '')) set(grid, x, y, color);
    }));
  }
}

const PUMPKIN = ['...gg....', '..oogoo..', '.oOoooOo.', 'oOoOoOoOo', 'oOoOoOoOo', '.oOoOoOo.', '..ooooo..'];
const BAT = ['k.....k', 'kk.k.kk', '.kkkkk.', '..k.k..'];
const HALLOWEEN_COLORS: Record<string, string> = { g: '#3f7a32', o: '#f08a24', O: '#c8641a', k: '#2a2230' };

/** String art in art pixels, redrawn at the fine detail. */
function stringArt(art: readonly string[], colors: Record<string, string>): Grid {
  const grid = emptyGrid(Math.max(...art.map((line) => line.length)), art.length);
  art.forEach((line, y) => [...line].forEach((key, x) => {
    const color = colors[key];
    if (color) set(grid, x, y, color);
  }));
  return refine(grid);
}

/** Draw fine art only where every pixel lands on open ground; x, y in fine pixels. */
function stampOnOpen(grid: Grid, art: Grid, x: number, y: number, open: ReadonlySet<string>): boolean {
  for (let dy = 0; dy < art.length; dy += 1) {
    for (let dx = 0; dx < (art[dy]?.length ?? 0); dx += 1) {
      if (art[dy]?.[dx] && !open.has(get(grid, x + dx, y + dy) ?? '')) return false;
    }
  }
  art.forEach((row, dy) => row.forEach((color, dx) => {
    if (color) set(grid, x + dx, y + dy, color);
  }));
  return true;
}

/** Halloween: pumpkins on open ground and a few bats, whatever the place. */
function paintHalloween(grid: Grid, seed: string, place: Place, left: number, top: number, cols: number, rows: number): void {
  const random = createRandom(hashString(`halloween:${seed}:${left}:${top}`));
  const open = openGround(place);
  const pumpkin = outline(stringArt(PUMPKIN, HALLOWEEN_COLORS), place.outline);
  const bat = stringArt(BAT, HALLOWEEN_COLORS);
  let pumpkins = Math.max(3, Math.round(cols / 28));
  for (let attempt = 0; attempt < 200 && pumpkins > 0; attempt += 1) {
    if (stampOnOpen(grid, pumpkin, Math.floor(random() * (cols - 11) * D), Math.floor(random() * (rows - 9) * D), open)) pumpkins -= 1;
  }
  let bats = Math.max(2, Math.round(cols / 60));
  for (let attempt = 0; attempt < 200 && bats > 0; attempt += 1) {
    if (stampOnOpen(grid, bat, Math.floor(random() * (cols - 7) * D), Math.floor(random() * Math.max(1, rows / 3) * D), open)) bats -= 1;
  }
}

/* ------------------------------------------------------------------ */
/* Ground, water and path                                              */
/* ------------------------------------------------------------------ */

/** Every tone of plain ground, which props, drifts and pumpkins may cover. */
function openGround(place: Place): Set<string> {
  const tones = groundTones(place);
  return new Set([place.ground, place.groundDots, tones.light, tones.dark, tones.deep]);
}

function groundTones(place: Place): { light: string; dark: string; deep: string } {
  return {
    light: mix(place.ground, '#fffaf0', 0.16),
    dark: mix(place.ground, place.groundDots, 0.5),
    deep: mix(place.groundDots, place.outline, 0.18),
  };
}

/** The sea along the top edge: waves, then a ribbon of foam on the sand (art pixels in, art pixels out). */
function shoreTop(wx: number): number {
  return 14 + Math.sin(wx / 13) * 2 + Math.sin(wx / 5);
}

/** Water along the top of the scene, fine column by fine column. `put` takes fine world positions. */
function paintWater(place: Place, fromX: number, toX: number, put: (fx: number, fy: number, color: string) => void): void {
  const deepSea = '#3a93b0';
  const ripple = mix(place.waterColor, '#fffaf0', 0.35);
  const bankShade = mix(place.waterColor, place.outline, 0.25);
  const mod = (value: number, by: number): number => ((value % by) + by) % by;
  for (let fx = fromX; fx < toX; fx += 1) {
    const wx = (fx + 0.5) / D;
    if (place.water === 'river') {
      const top = Math.round((6 + Math.sin(wx / 17) * 3) * D);
      const bottom = top + 16 * D;
      for (let fy = top; fy < bottom; fy += 1) put(fx, fy, place.waterColor);
      // The near bank throws a thin shadow on the water; the far bank catches light.
      put(fx, top, bankShade);
      put(fx, top + 1, bankShade);
      for (let fy = 1; fy <= D; fy += 1) {
        put(fx, top - fy, place.path);
        put(fx, bottom - 1 + fy, place.path);
      }
      if (mod(fx, 3) === 0) put(fx, bottom + D, place.path);
      // Ripples: short bright dashes drifting along the current.
      const lane = mod(Math.floor(fx / 7), 4);
      const dash = mod(fx + lane * 5, 19) < 4;
      if (dash) put(fx, top + 6 + lane * 6 + (mod(fx, 19) === 0 ? 1 : 0), ripple);
      if (mod(fx * 7 + lane, 23) === 0) put(fx, top + 4 + lane * 7, CREAM);
    } else if (place.water === 'shore') {
      const edge = Math.round(shoreTop(wx) * D);
      for (let fy = 0; fy < edge; fy += 1) put(fx, fy, fy < 5 * D ? deepSea : place.waterColor);
      // A soft band where the deep water meets the shallows.
      if (mod(fx, 2) === 0) put(fx, 5 * D, deepSea);
      put(fx, edge - 1, ripple);
      put(fx, edge, CREAM);
      put(fx, edge + 1, CREAM);
      put(fx, edge + 2, mod(fx, 14) < 8 ? CREAM : place.groundDots);
      if (mod(fx, 22) < 4) put(fx, 7 * D + (mod(fx, 22) === 0 ? 1 : 0), CREAM);
      if (mod(fx + 9, 31) < 3) put(fx, 3 * D, ripple);
    }
  }
}

/** Rice paddies in rows along the top; `put` takes fine world positions. */
function paintPaddies(place: Place, fromCol: number, toCol: number, put: (fx: number, fy: number, color: string) => void): void {
  const ripple = mix(place.waterColor, '#fffaf0', 0.3);
  const lip = mix(place.waterColor, place.outline, 0.3);
  for (let col = fromCol; col <= toCol; col += 1) {
    for (let row = 0; row < 2; row += 1) {
      const x0 = (col * 42 - 4) * D;
      const y0 = (2 + row * 14) * D;
      const x1 = x0 + 38 * D - 1;
      const y1 = y0 + 11 * D - 1;
      for (let fy = y0; fy <= y1; fy += 1) for (let fx = x0; fx <= x1; fx += 1) put(fx, fy, fy === y0 ? lip : place.waterColor);
      for (let fx = x0 + 3; fx < x1 - 3; fx += 9) put(fx, y0 + 15, ripple);
      // Rice shoots: thin two-leaf sprigs in a row.
      for (let tuft = 0; tuft < 12; tuft += 1) {
        const tx = x0 + 6 + tuft * 6;
        const ty = y0 + 12;
        for (let step = 0; step < 4; step += 1) put(tx, ty - step, place.hedgeLight);
        put(tx - 1, ty - 4, place.hedgeLight);
        put(tx + 1, ty - 3, place.hedgeLight);
        put(tx + 1, ty + 1, mix(place.waterColor, place.outline, 0.2));
      }
    }
  }
}

/** The winding path: a pebbly band with soft edges; `put` takes fine world positions. */
function paintPath(place: Place, fromY: number, toY: number, put: (fx: number, fy: number, color: string) => void): void {
  const edge = mix(place.path, place.ground, 0.5);
  const pebble = mix(place.path, place.outline, 0.22);
  const pebbleLight = mix(place.path, '#fffaf0', 0.35);
  const mod = (value: number, by: number): number => ((value % by) + by) % by;
  for (let fy = fromY; fy < toY; fy += 1) {
    const wy = (fy + 0.5) / D;
    const wobble = Math.sin(wy / 10) * 9;
    const half = 8 + (wy - HOLE_BOTTOM) / 5;
    const from = Math.floor((HOLE.x + wobble - half) * D);
    const to = Math.ceil((HOLE.x + wobble + half) * D);
    for (let fx = from; fx <= to; fx += 1) {
      const border = fx - from < 1 || to - fx < 1;
      const dither = (fx - from < 2 || to - fx < 2) && mod(fx + fy, 2) === 0;
      // The path's diagonal raking, kept from the bolder art, now one fine pixel thin.
      const raked = mod(fx + fy, 13 * D) === 0;
      put(fx, fy, border || dither ? edge : raked ? place.groundDots : place.path);
    }
    // Pebbles: a dark grain with a light one above it.
    for (let fx = from + 3; fx <= to - 3; fx += 1) {
      const h = mod(fx * 31 + fy * 17 + (fx >> 3) * 7, 53);
      if (h === 0) {
        put(fx, fy, pebble);
        put(fx + 1, fy, pebble);
        put(fx, fy - 1, pebbleLight);
      } else if (h === 27) put(fx, fy, mix(place.path, place.groundDots, 0.6));
    }
  }
}

function paintGround(grid: Grid, place: Place, random: () => number): void {
  const width = WORLD_WIDTH * D;
  const height = WORLD_HEIGHT * D;
  for (let y = 0; y < height; y += 1) {
    for (let x = 0; x < width; x += 1) set(grid, x, y, speck(x, y) ? place.groundDots : place.ground);
  }
  grassBlades(grid, place, random, Math.round((width * height) / 110));
  const put = (fx: number, fy: number, color: string): void => set(grid, fx, fy, color);

  if (place.water === 'river' || place.water === 'shore') paintWater(place, 0, width, put);
  else if (place.water === 'paddies') paintPaddies(place, 0, 4, put);
  else if (place.water === 'pond') {
    const pond = fineGrid(WORLD_WIDTH, WORLD_HEIGHT);
    oval(pond, 26, 104, 22, 10, place.waterColor);
    oval(pond, 26, 105.5, 20.5, 8, mix(place.waterColor, place.outline, 0.12));
    oval(pond, 26, 104.5, 20.5, 8, place.waterColor);
    oval(pond, 22, 101, 8, 2.5, mix(place.waterColor, '#fffaf0', 0.4));
    oval(pond, 21, 100.6, 5, 1.2, CREAM);
    for (const [lx, ly] of [[38, 106], [14, 108]] as const) {
      oval(pond, lx, ly, 3, 1.6, place.hedge);
      oval(pond, lx - 0.6, ly - 0.4, 1.5, 0.8, place.hedgeLight);
      set(pond, lx * D + 2, ly * D, place.waterColor);
    }
    stamp(grid, outline(pond, place.outline));
  }

  // A path from the bottom edge up to the hideout.
  paintPath(place, (HOLE_BOTTOM + 4) * D, height, put);
}

/** A scattered fine speck of darker ground, the same at any fine world position. */
function speck(fx: number, fy: number): boolean {
  let h = Math.imul(fx, 374761393) ^ Math.imul(fy, 668265263);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) & 63) === 0;
}

/** Grass: little fine blades, a dark stroke leaning one way with a light tip. */
function grassBlades(grid: Grid, place: Place, random: () => number, count: number): void {
  const tip = mix(place.ground, '#fffaf0', 0.22);
  for (let index = 0; index < count; index += 1) {
    const [x, y] = anywhere(grid, random);
    const lean = random() < 0.5 ? -1 : 1;
    set(grid, x, y, place.groundDots);
    set(grid, x, y - 1, place.groundDots);
    set(grid, x + lean, y - 2, index % 4 === 0 ? tip : place.groundDots);
    if (index % 3 === 0) {
      set(grid, x - lean, y, place.groundDots);
      set(grid, x - lean * 2, y - 1, place.groundDots);
    }
  }
}

/* ------------------------------------------------------------------ */
/* Light and texture: soft ground tones, flower clusters, shadows      */
/* ------------------------------------------------------------------ */

/**
 * Give open ground depth: sunlit patches and shaded hollows in two or three
 * tones, a soft clearing of light around the nook, the far edges a touch
 * darker, and little clusters of flowers in the sunny spots. Only plain
 * ground changes; paths, water and props keep their colors. left, top, cols
 * and rows are in art pixels; the grid is fine.
 */
function enrichGround(grid: Grid, seed: string, place: Place, left: number, top: number, cols: number, rows: number): void {
  const { light, dark, deep } = groundTones(place);
  const open = openGround(place);
  const broad = noiseField(`tone:${seed}`, 26);
  const small = noiseField(`tone2:${seed}`, 9);
  const tone = (wx: number, wy: number): number => {
    const n = broad(wx, wy) * 0.7 + small(wx, wy) * 0.3;
    const d = Math.hypot((wx - HOLE.x) / 1.5, wy - HOLE.y);
    return n + Math.max(0, 1 - d / 60) * 0.28 - Math.min(1, Math.max(0, (d - 70) / 70)) * 0.3;
  };
  for (let y = 0; y < rows * D; y += 1) {
    for (let x = 0; x < cols * D; x += 1) {
      if (get(grid, x, y) !== place.ground) continue;
      const n = tone(left + x / D, top + y / D);
      // A fine checker blends each edge between tones.
      const checker = (x + y) % 2 === 0;
      if (n > 0.66 || (n > 0.63 && checker)) set(grid, x, y, light);
      else if (n < 0.24 || (n < 0.27 && checker)) set(grid, x, y, deep);
      else if (n < 0.38 || (n < 0.41 && checker)) set(grid, x, y, dark);
    }
  }
  // Flowers grow in little clusters where the light falls: four petals round a center, on a stem.
  const random = createRandom(hashString(`flowers:${seed}:${left}:${top}`));
  const clusters = Math.round((cols * rows) / 2600);
  for (let index = 0; index < clusters; index += 1) {
    const cx = Math.floor(random() * cols * D);
    const cy = Math.floor(random() * rows * D);
    if (tone(left + cx / D, top + cy / D) < 0.5) continue;
    const count = 3 + Math.floor(random() * 4);
    for (let flower = 0; flower < count; flower += 1) {
      const fx = cx + Math.round((random() - 0.5) * 12 * D);
      const fy = cy + Math.round((random() - 0.5) * 6 * D);
      const spot = [[0, 0], [-1, 0], [1, 0], [0, -1], [0, 1], [0, 2]].every(([dx = 0, dy = 0]) => open.has(get(grid, fx + dx, fy + dy) ?? ''));
      if (!spot) continue;
      for (const [dx, dy] of [[-1, 0], [1, 0], [0, -1]] as const) set(grid, fx + dx, fy + dy, place.flower);
      set(grid, fx, fy, place.flowerCenter);
      set(grid, fx, fy + 1, place.hedgeShade);
      set(grid, fx, fy + 2, place.hedgeShade);
    }
  }
}

/** A soft shadow under a prop, on the ground only, so props sit in the world instead of floating. dx, dy in art pixels. */
function propShadow(grid: Grid, prop: Grid, dx: number, dy: number, place: Place): void {
  let bottom = -1;
  prop.forEach((row, y) => {
    if (row.some(Boolean)) bottom = y;
  });
  if (bottom < 0) return;
  let minX = Infinity;
  let maxX = -Infinity;
  for (let y = Math.max(0, bottom - 2 * D); y <= bottom; y += 1) {
    prop[y]?.forEach((color, x) => {
      if (color) {
        minX = Math.min(minX, x);
        maxX = Math.max(maxX, x);
      }
    });
  }
  const shade = mix(place.ground, place.outline, 0.28);
  const soft = mix(place.ground, place.outline, 0.16);
  const ox = Math.round(dx * D);
  const oy = Math.round(dy * D);
  const cx = ox + (minX + maxX) / 2;
  const cy = oy + bottom + 1;
  const rx = (maxX - minX) / 2 + 3 * D;
  const ry = 2.2 * D;
  for (let y = Math.floor(cy - ry); y <= cy + ry; y += 1) {
    for (let x = Math.floor(cx - rx); x <= cx + rx; x += 1) {
      const ex = (x - cx) / rx;
      const ey = (y - cy) / ry;
      const d = ex * ex + ey * ey;
      if (d > 1) continue;
      const color = get(grid, x, y);
      if (!color || color === place.path || color === place.waterColor || prop[y - oy]?.[x - ox]) continue;
      // A darker core and a dithered soft rim.
      if (d < 0.55) set(grid, x, y, shade);
      else if ((x + y) % 2 === 0 || d < 0.75) set(grid, x, y, soft);
    }
  }
}

/* ------------------------------------------------------------------ */
/* Props                                                               */
/* ------------------------------------------------------------------ */

/** One prop, 28 x 34 art pixels, drawn fine. */
function propGrid(prop: Prop, place: Place, random: () => number): Grid {
  const g = fineGrid(28, 34);
  switch (prop) {
    case 'tree': {
      rect(g, 12, 18, 15, 31, BARK.base);
      rect(g, 12, 18, 12.5, 31, BARK.light);
      rect(g, 15, 18, 15, 31, BARK.shade);
      // Roots flare where the trunk meets the ground.
      oval(g, 11.5, 31.5, 1.6, 0.9, BARK.base);
      oval(g, 16.5, 31.5, 1.6, 0.9, BARK.shade);
      barkGrain(g, random, 25, 30, 0.5);
      oval(g, 14, 12, 11, 9, place.hedgeShade);
      oval(g, 13.6, 11.4, 10.4, 8.4, place.hedge);
      oval(g, 9, 13, 4.5, 3.4, place.hedge);
      oval(g, 19, 10, 4.5, 3.4, place.hedge);
      oval(g, 10, 8.5, 5, 3.6, place.hedgeLight);
      oval(g, 9, 7.6, 2.4, 1.4, mix(place.hedgeLight, '#fffaf0', 0.25));
      oval(g, 18, 16.5, 5, 2.6, place.hedgeShade);
      leafTexture(g, place, random, 260);
      break;
    }
    case 'pine': {
      rect(g, 13, 26, 14, 32, BARK.base);
      rect(g, 13, 26, 13, 32, BARK.light);
      for (let tier = 0; tier < 3; tier += 1) {
        const top = (2 + tier * 7) * D;
        for (let fy = 0; fy < 11 * D; fy += 1) {
          const half = (fy / D) * 0.8 + tier + 0.5;
          const from = Math.round((14 - half) * D);
          const to = Math.round((14 + half) * D) - 1;
          for (let fx = from; fx <= to; fx += 1) {
            const lit = fx < (from + to) / 2 - fy / 6;
            const color = fy < 3 * D ? place.hedgeLight : lit ? place.hedge : place.hedgeShade;
            set(g, fx, top + fy, color);
          }
          // Needles: the tier's lower edge is ragged and catches light.
          if (fy === 11 * D - 1) for (let fx = from; fx <= to; fx += 3) set(g, fx, top + fy + 1, place.hedgeShade);
        }
        for (let fx = Math.round((14 - tier - 8.5) * D); fx < Math.round((14 + tier + 8.5) * D); fx += 4) {
          set(g, fx, top + 11 * D - 3, place.hedgeLight);
        }
      }
      if (place.name === 'Pine ridge') {
        rect(g, 13, 2, 14, 2, CREAM);
        for (let tier = 0; tier < 3; tier += 1) {
          const y = (2 + tier * 7 + 8) * D;
          const half = 6.4 + tier;
          for (let fx = Math.round((14 - half) * D); fx < Math.round((14 + half) * D); fx += 1) {
            set(g, fx, y, CREAM);
            if ((fx >> 1) % 3 !== 0) set(g, fx, y + 1, '#ffffff');
          }
        }
      }
      break;
    }
    case 'stone': {
      const rx = 6 + random() * 3;
      oval(g, 14, 28, rx, 4, STONE.base);
      shadeShape(g, STONE.base, STONE, 14, 28, rx + 2, 4);
      oval(g, 12, 26.4, rx * 0.4, 0.9, mix(STONE.light, '#ffffff', 0.4));
      speckle(g, STONE.base, STONE, random, 40);
      if (random() < 0.5) oval(g, 15, 24.8, 2.4, 0.8, place.hedgeLight);
      break;
    }
    case 'flowers': {
      for (let index = 0; index < 4; index += 1) {
        const x = (5 + index * 5 + Math.round(random() * 2)) * D;
        const y = (23 + Math.round(random() * 6)) * D;
        // A thin stem with a leaf, and five petals round a center.
        for (let step = 1; step < 9; step += 1) set(g, x + (step > 6 ? 1 : 0), y + step, place.hedgeShade);
        set(g, x - 1, y + 5, place.hedge);
        set(g, x - 2, y + 4, place.hedgeLight);
        for (const [dx, dy] of [[0, -2], [-2, -1], [2, -1], [-1, 1], [1, 1], [-1, -2], [1, -2], [-2, 0], [2, 0], [0, 1]] as const) set(g, x + dx, y + dy, place.flower);
        set(g, x, y, place.flowerCenter);
        set(g, x, y - 1, place.flowerCenter);
        set(g, x - 1, y - 2, mix(place.flower, '#fffaf0', 0.45));
      }
      break;
    }
    case 'mushroom': {
      rect(g, 12, 22, 15, 31, CREAM);
      rect(g, 15, 22, 15, 31, mix(CREAM, STONE.shade, 0.35));
      oval(g, 13.5, 31.6, 3.4, 0.9, CREAM);
      oval(g, 13.5, 20, 9, 5, place.flower);
      rect(g, 5, 20, 22, 21, place.flower);
      // Gills under the cap, in shade.
      rect(g, 5, 21.5, 22, 21.5, mix(place.flower, place.outline, 0.35));
      for (let fx = 6 * D; fx < 22 * D; fx += 3) set(g, fx, 21 * D, mix(place.flower, place.outline, 0.25));
      oval(g, 11, 17.4, 4, 1.6, mix(place.flower, '#fffaf0', 0.3));
      for (const [x, y, r] of [[9, 18, 1.2], [15.5, 17, 1.5], [19, 19.5, 1.1], [12, 20.4, 0.8], [6.5, 20, 0.7]] as const) oval(g, x, y, r, r * 0.85, CREAM);
      break;
    }
    case 'reeds': {
      for (let index = 0; index < 6; index += 1) {
        const x = (7 + index * 2.8) * D;
        const height = (12 + Math.round(random() * 8)) * D;
        const sway = index % 2 ? 1 : -1;
        for (let step = 0; step < height; step += 1) set(g, Math.round(x + (step > height * 0.7 ? sway : 0)), 33 * D - step, step % 9 === 0 ? place.hedgeLight : place.hedge);
        // A cattail head: a soft brown capsule with a highlight and a spike.
        const top = 33 * D - height;
        const hx = Math.round(x + sway);
        fineRect(g, hx - 1, top - 7, hx + 1, top, BARK.base);
        set(g, hx - 1, top - 6, BARK.light);
        set(g, hx - 1, top - 5, BARK.light);
        set(g, hx + 1, top - 1, BARK.shade);
        set(g, hx, top - 8, place.hedge);
        set(g, hx, top - 9, place.hedge);
        // A long leaf curling out low on the stem.
        for (let step = 0; step < 9; step += 1) set(g, hx + sway * Math.round(step / 2), 33 * D - 6 - step, place.hedgeLight);
      }
      break;
    }
    case 'fence': {
      rect(g, 0, 21, 27, 22, BARK.light);
      rect(g, 0, 22.5, 27, 22.5, BARK.base);
      rect(g, 0, 27, 27, 28, BARK.light);
      rect(g, 0, 28.5, 27, 28.5, BARK.base);
      for (const x of [3, 13, 23]) {
        rect(g, x, 18, x + 2, 32, BARK.base);
        rect(g, x, 18, x, 32, BARK.light);
        rect(g, x + 2.5, 18.5, x + 2.5, 32, BARK.shade);
        // A pointed, weathered top and two nail heads.
        set(g, x * D, 18 * D, null);
        set(g, (x + 3) * D - 1, 18 * D, null);
        set(g, x * D + 2, 21 * D + 1, STONE.shade);
        set(g, x * D + 2, 27 * D + 1, STONE.shade);
      }
      barkGrain(g, random, 0, 28 * D, 0.25);
      break;
    }
    case 'pillar': {
      const height = 12 + Math.round(random() * 10);
      rect(g, 9, 32 - height, 18, 32, STONE.base);
      rect(g, 9, 32 - height, 10, 32, STONE.light);
      rect(g, 17, 32 - height, 18, 32, STONE.shade);
      rect(g, 7, 30, 20, 32, STONE.shade);
      rect(g, 7, 30, 20, 30, STONE.base);
      // Carved blocks: mortar seams, staggered.
      for (let y = 32 - height + 4; y < 30; y += 4) {
        rect(g, 9, y, 18, y - 0.5, STONE.shade);
        const seam = (y / 4) % 2 ? 12 : 15;
        rect(g, seam, y - 3.5, seam, y - 0.5, STONE.shade);
      }
      speckle(g, STONE.base, STONE, random, 30);
      oval(g, 12, 32 - height, 4, 2, place.hedge);
      oval(g, 11.6, 32 - height - 0.4, 3, 1.2, place.hedgeLight);
      for (let step = 0; step < 6; step += 1) set(g, 10 * D + (step % 2), (33 - height) * D + step + 2, place.hedge);
      break;
    }
    case 'pole': {
      rect(g, 13, 0, 15, 32, STONE.base);
      rect(g, 13, 0, 13, 32, STONE.light);
      rect(g, 15.5, 0, 15.5, 32, STONE.shade);
      for (let fy = 6; fy < 32 * D; fy += 9) set(g, 14 * D, fy, STONE.shade);
      rect(g, 7, 4, 21, 5, STONE.shade);
      rect(g, 7, 4, 21, 4, STONE.base);
      for (const x of [8, 12, 16, 20]) {
        rect(g, x, 3, x, 3, CREAM);
        set(g, x * D + 1, 3 * D + 1, STONE.light);
      }
      break;
    }
    case 'leaves': {
      for (let index = 0; index < 11; index += 1) {
        const x = (3 + random() * 22) * D;
        const y = (18 + random() * 14) * D;
        const color = index % 3 === 0 ? place.hedgeLight : place.hedge;
        // A little fallen leaf: an oval with a darker vein.
        oval(g, x / D, y / D, 1.4, 0.8, color);
        set(g, Math.round(x), Math.round(y), index % 3 === 0 ? place.hedge : place.hedgeShade);
        set(g, Math.round(x) + 1, Math.round(y), index % 3 === 0 ? place.hedge : place.hedgeShade);
      }
      return outline(g, place.outline);
    }
    case 'snow': {
      oval(g, 14, 29, 11, 3, CREAM);
      oval(g, 10, 28, 5, 2, '#ffffff');
      oval(g, 18, 30, 4, 1, '#e6f0f2');
      return outline(g, '#b9cfd2');
    }
    case 'tuft': {
      for (let index = 0; index < 9; index += 1) {
        const x = 9 * D + index * 2;
        const height = 5 + ((index * 5) % 7) * 2;
        const lean = index < 4 ? -1 : index > 4 ? 1 : 0;
        for (let step = 0; step < height; step += 1) {
          const color = step > height - 3 ? place.hedgeLight : index % 2 ? place.hedge : place.hedgeShade;
          set(g, x + Math.round((lean * step * step) / (height * 2)), 33 * D - step, color);
        }
      }
      break;
    }
    case 'cactus': {
      const height = 16 + Math.round(random() * 8);
      rect(g, 11, 32 - height, 16, 32, place.hedge);
      rect(g, 11, 32 - height, 12, 32, place.hedgeLight);
      rect(g, 15.5, 32 - height, 16, 32, place.hedgeShade);
      rect(g, 4, 18, 7, 24, place.hedge);
      rect(g, 4, 18, 4.5, 24, place.hedgeLight);
      rect(g, 4, 24, 11, 26, place.hedge);
      rect(g, 4, 26, 11, 26, place.hedgeShade);
      rect(g, 20, 14, 23, 21, place.hedge);
      rect(g, 20, 14, 20.5, 21, place.hedgeLight);
      rect(g, 16, 21, 23, 23, place.hedge);
      rect(g, 16, 23, 23, 23, place.hedgeShade);
      // Ribs and tiny spines.
      for (let fy = (33 - height) * D; fy < 32 * D; fy += 1) set(g, 14 * D, fy, place.hedgeShade);
      for (let fy = (33 - height) * D; fy < 31 * D; fy += 5) {
        set(g, 11 * D - 1, fy, CREAM);
        set(g, 17 * D, fy + 2, CREAM);
        set(g, 14 * D + 1, fy + 1, CREAM);
      }
      oval(g, 13.5, 32 - height, 2, 1.5, place.flower);
      set(g, Math.round(13.5 * D), (32 - height) * D - 1, place.flowerCenter);
      break;
    }
    case 'lantern': {
      rect(g, 13, 8, 14, 32, BARK.shade);
      rect(g, 13, 8, 13, 32, BARK.base);
      rect(g, 14, 8, 20, 9, BARK.shade);
      rect(g, 18, 10, 22, 17, place.flower);
      rect(g, 19, 11, 21, 16, place.flowerCenter);
      // The flame and its glow, with thin window bars.
      oval(g, 20, 13.8, 0.9, 1.6, '#fffaf0');
      rect(g, 20, 10, 20, 17, place.flower);
      rect(g, 17, 18, 23, 18, BARK.shade);
      rect(g, 17, 9, 23, 9, BARK.shade);
      set(g, 20 * D, 9 * D - 1, BARK.shade);
      break;
    }
    case 'crystal': {
      const shards: [number, number, number][] = [[9, 14, 2], [14, 9, 3], [19, 16, 2], [23, 22, 1.5]];
      for (const [x, top, half] of shards) {
        for (let fy = top * D; fy <= 31 * D; fy += 1) {
          const w = Math.min((fy - top * D) / D, half) * D;
          const from = Math.round(x * D - w);
          const to = Math.round(x * D + w);
          for (let fx = from; fx <= to; fx += 1) {
            // Facets: a lit left face, a deep right face.
            const color = fy < (top + 4) * D ? place.flowerCenter : fx < x * D ? mix(place.flower, '#fffaf0', 0.2) : place.flower;
            set(g, fx, fy, color);
          }
          set(g, from, fy, '#ffffff');
          set(g, Math.round(x * D), fy, mix(place.flower, place.outline, 0.15));
        }
      }
      oval(g, 14, 31, 10, 1.5, STONE.shade);
      oval(g, 14, 30.6, 9, 0.8, STONE.base);
      break;
    }
    case 'shell': {
      const x = 10 + Math.round(random() * 8);
      // A scallop: fanned ribs between two tones.
      oval(g, x, 28, 4.6, 3.6, place.flower);
      for (let fy = 28 * D - 7; fy < 31 * D; fy += 1) set(g, Math.round(x * D), fy, place.flowerCenter);
      for (const lean of [-1, 1]) for (let step = 0; step < 8; step += 1) set(g, Math.round(x * D + lean * (2 + step * 0.9)), 28 * D - 5 + step, place.flowerCenter);
      rect(g, x - 1.5, 31, x + 1.5, 32, place.flowerCenter);
      oval(g, x - 1.5, 26.6, 1.4, 0.7, mix(place.flower, '#fffaf0', 0.45));
      oval(g, x + 8, 30, 2, 1.2, CREAM);
      set(g, (x + 8) * D - 1, 30 * D - 1, '#ffffff');
      break;
    }
    case 'berrybush': {
      oval(g, 14, 24, 11, 8, place.hedgeShade);
      oval(g, 13.6, 23.4, 10.4, 7.4, place.hedge);
      oval(g, 10, 21, 5, 4, place.hedgeLight);
      oval(g, 18, 27, 5, 3, place.hedgeShade);
      leafTexture(g, place, random, 220);
      for (let index = 0; index < 9; index += 1) {
        const bx = Math.round((6 + random() * 16) * D);
        const by = Math.round((19 + random() * 9) * D);
        // A round berry with a light glint.
        fineRect(g, bx, by, bx + 1, by + 1, place.flower);
        set(g, bx + 2, by + 1, mix(place.flower, place.outline, 0.3));
        set(g, bx, by + 2, mix(place.flower, place.outline, 0.3));
        set(g, bx, by, place.flowerCenter);
      }
      break;
    }
    case 'birch': {
      // A tall white trunk with dark marks, and a loose, airy crown of leaves.
      rect(g, 13, 6, 15, 32, CREAM);
      rect(g, 15, 6, 15, 32, STONE.light);
      for (const y of [10, 14, 19, 23, 28]) {
        rect(g, 13 + (y % 2), y, 14 + (y % 2), y, '#3a3a3a');
        set(g, (13 + (y % 2)) * D, y * D - 1, '#3a3a3a');
      }
      for (const y of [12, 17, 25]) set(g, 15 * D, y * D, '#3a3a3a');
      rect(g, 15, 12, 19, 12, CREAM);
      for (const [x, y, rx, ry] of [[8, 9, 5, 4], [20, 7, 5, 4], [14, 3, 6, 3], [21, 14, 3.5, 3]] as const) {
        oval(g, x, y, rx, ry, place.hedge);
        oval(g, x - 1, y - 1, rx * 0.5, ry * 0.5, place.hedgeLight);
      }
      leafTexture(g, place, random, 160);
      break;
    }
  }
  return outline(g, place.outline);
}

/**
 * Scatter props around the edges. A prop is only placed where every one of
 * its pixels (and a small margin) lands on open ground: never on the
 * hideout, the path or water, so nothing overlaps or floats. Checked in art
 * pixels, sampling the fine layers at each art pixel's corner.
 */
function paintProps(grid: Grid, place: Place, random: () => number, hideout: Grid): void {
  const spots: { x: number; y: number; prop: Prop; art: Grid }[] = [];
  const scattered = place.props.filter((prop) => prop !== 'pole');
  const pathEdge = mix(place.path, place.ground, 0.5);
  const blocked = (wx: number, wy: number): boolean => {
    if (wx < -8 || wx >= WORLD_WIDTH + 8 || wy < 0 || wy >= WORLD_HEIGHT + 8) return false;
    if (at(hideout, wx, wy) || at(hideout, wx + 0.5, wy + 0.5)) return true;
    const ground = at(grid, wx, wy);
    return ground === place.path || ground === place.waterColor || ground === CREAM || ground === pathEdge;
  };
  const taken = emptyGrid(WORLD_WIDTH + 16, WORLD_HEIGHT + 16);
  const solid = (art: Grid, ax: number, ay: number): boolean => Boolean(at(art, ax, ay) || at(art, ax + 0.5, ay + 0.5));
  const clear = (art: Grid, x: number, y: number): boolean => {
    for (let ay = 0; ay < 34; ay += 1) {
      for (let ax = 0; ax < 28; ax += 1) {
        if (!solid(art, ax, ay)) continue;
        for (const [mx, my] of [[0, 0], [-2, 0], [2, 0], [0, 3]] as const) {
          if (blocked(x + ax + mx, y + ay + my) || get(taken, x + ax + mx + 8, y + ay + my + 8)) return false;
        }
      }
    }
    return true;
  };
  const take = (art: Grid, x: number, y: number): void => {
    for (let ay = 0; ay < 34; ay += 1) for (let ax = 0; ax < 28; ax += 1) if (solid(art, ax, ay)) set(taken, x + ax + 8, y + ay + 8, 'x');
  };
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
    paintWires(place, 0, WORLD_WIDTH * D, (fx, fy, color) => set(grid, fx, fy, color));
    for (const x of [6, WORLD_WIDTH - 34]) spots.push({ x, y: wireY(x + 14) - 3, prop: 'pole', art: propGrid('pole', place, random) });
  }
  // Shadows go down first, the hideout's too, so no shadow ever paints over
  // a prop; then the props, back to front.
  const ordered = spots.sort((a, b) => a.y - b.y);
  propShadow(grid, hideout, 0, 0, place);
  for (const { x, y, art } of ordered) propShadow(grid, art, x, y, place);
  for (const { x, y, art } of ordered) stamp(grid, art, x, y);
}

/** Two thin wires that sag gently between the poles; `put` takes fine world positions. */
function paintWires(place: Place, fromX: number, toX: number, put: (fx: number, fy: number, color: string) => void): void {
  for (let fx = fromX; fx < toX; fx += 1) {
    const wx = (fx + 0.5) / D;
    const y = Math.round((30.5 + Math.sin(wx / 60) * 2) * D);
    put(fx, y, STONE.shade);
    put(fx, y + 4 * D, STONE.shade);
    if (((fx % 97) + 97) % 97 === 0) put(fx, y + 1, place.outline);
  }
}

/* ------------------------------------------------------------------ */
/* Hideouts                                                            */
/* ------------------------------------------------------------------ */

function hideoutGrid(hideout: Hideout, place: Place, random: () => number): { body: Grid; rimMaterial: Material } {
  const g = fineGrid(WORLD_WIDTH, WORLD_HEIGHT);
  const leafy: Material = { light: place.hedgeLight, base: place.hedge, shade: place.hedgeShade };
  switch (hideout) {
    case 'nook':
      // Part of a world's own picture; there is nothing to build here.
      return { body: g, rimMaterial: leafy };
    case 'hedge': {
      for (let index = 0; index < 30; index += 1) {
        const x = 28 + random() * (WORLD_WIDTH - 56);
        const y = 44 + random() * 30;
        const r = 10 + random() * 9;
        oval(g, x, y, r, r / 1.15, place.hedgeShade);
        oval(g, x - 1, y - 1.5, r - 1.5, (r - 1.5) / 1.15, place.hedge);
        oval(g, x - 3, y - 4, r * 0.45, r * 0.4, place.hedgeLight);
        oval(g, x - 4, y - 5, r * 0.18, r * 0.14, mix(place.hedgeLight, '#fffaf0', 0.22));
      }
      leafTexture(g, place, random, 2600);
      return { body: g, rimMaterial: leafy };
    }
    case 'stump': {
      rect(g, HOLE.x - 30, 40, HOLE.x + 30, 88, BARK.base);
      oval(g, HOLE.x - 34, 86, 9, 5, BARK.base);
      oval(g, HOLE.x + 34, 86, 9, 5, BARK.base);
      shadeShape(g, BARK.base, BARK, HOLE.x, 64, 30, 40);
      barkGrain(g, random, (HOLE.x - 30) * D, (HOLE.x + 30) * D, 0.3);
      for (let x = HOLE.x - 26; x < HOLE.x + 28; x += 7) {
        // Deep furrows with a lit edge beside each one.
        rect(g, x, 46, x, 84, BARK.shade);
        rect(g, x + 1, 47, x + 1, 83, BARK.base);
        for (let fy = 46 * D; fy < 84 * D; fy += 11) set(g, x * D + 2, fy, BARK.light);
      }
      // The cut top: thin growth rings around the heartwood.
      oval(g, HOLE.x, 40, 30, 7, BARK.light);
      oval(g, HOLE.x, 40.4, 29, 6.2, HEARTWOOD);
      for (const [rx, ry, color] of [[25, 5.2, BARK.light], [24.4, 4.8, HEARTWOOD], [18, 3.8, BARK.light], [17.4, 3.4, HEARTWOOD], [11, 2.4, BARK.light], [10.4, 2, HEARTWOOD], [4, 1, BARK.light]] as const) {
        oval(g, HOLE.x, 40, rx, ry, color);
      }
      // A crack running out from the middle, and a cushion of moss.
      for (let step = 0; step < 18; step += 1) set(g, (HOLE.x + 3) * D + step, 40 * D - Math.round(step / 5), BARK.base);
      oval(g, HOLE.x - 14, 37, 7, 3, place.hedge);
      oval(g, HOLE.x - 14.6, 36.4, 5.6, 2, place.hedgeLight);
      leafTexture(g, place, random, 120);
      return { body: g, rimMaterial: BARK };
    }
    case 'log': {
      // Short enough to sit whole in a phone's frame (about 100 art pixels
      // with its end caps), so the nook is always centered and never cut.
      rect(g, 58, 46, 141, 84, BARK.base);
      oval(g, 58, 65, 7, 19, BARK.base);
      shadeShape(g, BARK.base, BARK, 99, 65, 50, 19);
      // Bark: long horizontal strips, broken and staggered.
      for (let fy = 47 * D; fy < 84 * D; fy += 5) {
        let fx = 52 * D + ((fy * 7) % 13);
        while (fx < 140 * D) {
          const length = 8 + ((fx * 3 + fy) % 17);
          for (let step = 0; step < length; step += 1) {
            const here = get(g, fx + step, fy);
            if (here === BARK.base) set(g, fx + step, fy, BARK.shade);
            else if (here === BARK.light) set(g, fx + step, fy, BARK.base);
          }
          fx += length + 6 + ((fx + fy) % 9);
        }
      }
      for (let x = 63; x < 134; x += 9) rect(g, x, 50 + (x % 3), x + 4, 50 + (x % 3), BARK.shade);
      for (let x = 61; x < 134; x += 11) rect(g, x, 79 - (x % 2), x + 5, 79 - (x % 2), BARK.shade);
      // The cut end: rings, a lit rim and a few cracks.
      oval(g, 141, 65, 9, 19, BARK.light);
      oval(g, 141.4, 65, 8.2, 18.2, HEARTWOOD);
      for (const [rx, ry, color] of [[6.8, 14.6, BARK.light], [6.2, 13.8, HEARTWOOD], [4.6, 10, BARK.light], [4, 9.2, HEARTWOOD], [2.4, 5.6, BARK.light], [1.8, 4.6, HEARTWOOD], [0.8, 1.6, BARK.light]] as const) {
        oval(g, 141, 65, rx, ry, color);
      }
      for (let step = 0; step < 12; step += 1) set(g, 141 * D + Math.round(step / 3), 65 * D + 4 + step, BARK.base);
      oval(g, 72, 45, 8, 3, place.hedge);
      oval(g, 71.4, 44.6, 6.4, 2, place.hedgeLight);
      oval(g, 124, 46, 6, 2.5, place.hedge);
      oval(g, 123.4, 45.6, 4, 1.4, place.hedgeLight);
      leafTexture(g, place, random, 160);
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
      for (const [bx = 0, by = 0, rx = 0, ry = 0] of boulders) {
        // Each boulder is drawn on its own small grid, then set in place.
        const left = Math.floor(bx - rx - 2);
        const top = Math.floor(by - ry - 2);
        const x = bx - left;
        const y = by - top;
        const one = fineGrid(rx * 2 + 5, ry * 2 + 5);
        oval(one, x, y, rx, ry, STONE.base);
        shadeShape(one, STONE.base, STONE, x, y, rx, ry);
        // A glossy lit crown and a hairline crack.
        oval(one, x - rx * 0.35, y - ry * 0.5, rx * 0.25, ry * 0.12, mix(STONE.light, '#ffffff', 0.4));
        const crack = Math.round((x + rx * 0.2) * D);
        for (let step = 0; step < ry * 0.6 * D; step += 1) set(one, crack + Math.round(Math.sin(step / 3) * 1.5), Math.round((y + ry * 0.15) * D) + step, STONE.shade);
        speckle(one, STONE.base, STONE, random, Math.round(rx * ry * 0.9));
        oval(one, x - rx * 0.3, y - ry * 0.7, rx * 0.5, ry * 0.25, place.hedge);
        oval(one, x - rx * 0.34, y - ry * 0.76, rx * 0.36, ry * 0.14, place.hedgeLight);
        leafTexture(one, place, random, Math.round(rx * 3));
        stamp(g, outline(one, place.outline), left, top);
      }
      rockAccents(g, place, random);
      return { body: g, rimMaterial: STONE };
    }
    case 'roots': {
      rect(g, HOLE.x - 22, 0, HOLE.x + 22, 80, BARK.base);
      for (const side of [-1, 1]) {
        for (let step = 0; step < 15; step += 1) {
          oval(g, HOLE.x + side * (24 + step * 1.6), 70 + step * 0.9, 5 - step * 0.2, 4, BARK.base);
        }
      }
      shadeShape(g, BARK.base, BARK, HOLE.x, 40, 22, 60);
      barkGrain(g, random, (HOLE.x - 22) * D, (HOLE.x + 22) * D, 0.32);
      for (let y = 4; y < 76; y += 6) rect(g, HOLE.x - 14 + (y % 4), y, HOLE.x - 14 + (y % 4), y + 4, BARK.shade);
      for (let y = 8; y < 70; y += 7) rect(g, HOLE.x + 12 - (y % 3), y, HOLE.x + 12 - (y % 3), y + 3, BARK.light);
      for (let index = 0; index < 9; index += 1) {
        oval(g, HOLE.x - 50 + index * 12.5, 2 + (index % 3) * 4, 14, 10, place.hedgeShade);
        oval(g, HOLE.x - 50.6 + index * 12.5, 1.4 + (index % 3) * 4, 13.2, 9.2, place.hedge);
        oval(g, HOLE.x - 54 + index * 12.5, 0 + (index % 3) * 4, 6, 4, place.hedgeLight);
      }
      leafTexture(g, place, random, 1400);
      return { body: g, rimMaterial: BARK };
    }
  }
}

/**
 * The same boulder pile turns up in several places, so each one marks it as
 * its own: crystals grow from it in Crystal hollow, snow settles on it on
 * Pine ridge, ivy and carved blocks cling to it in Mossy ruins, and reeds and
 * still water ring it in the paddies. Accents stay on the stone's top and
 * sides, clear of the opening. Works in fine pixels.
 */
function rockAccents(g: Grid, place: Place, random: () => number): void {
  const height = WORLD_HEIGHT * D;
  const onStone = (x: number, y: number): boolean => {
    const color = get(g, x, y);
    return Boolean(color) && color !== place.outline && Math.hypot((x / D - HOLE.x) / (HOLE.rx + 6), (y / D - HOLE.y) / (HOLE.ry + 6)) > 1;
  };
  const topOf = (x: number): number => {
    for (let y = 0; y < height; y += 1) if (onStone(x, y)) return y;
    return -1;
  };
  switch (place.name) {
    case 'Crystal hollow': {
      for (const [wx, tall] of [[HOLE.x - 26, 9], [HOLE.x - 21, 6], [HOLE.x + 24, 11], [HOLE.x + 30, 7], [HOLE.x + 3, 6]] as const) {
        const x = wx * D;
        const base = topOf(x) + 3 * D;
        const h = tall * D;
        if (base < 3 * D) continue;
        for (let y = base - h; y <= base; y += 1) {
          const w = Math.min(2 * D, Math.floor((y - (base - h)) / 2));
          for (let fx = x - w; fx <= x + w; fx += 1) set(g, fx, y, y < base - h + 3 * D ? place.flowerCenter : fx < x ? mix(place.flower, '#fffaf0', 0.2) : place.flower);
          set(g, x - w, y, '#ffffff');
          set(g, x + w + 1, y, place.outline);
          set(g, x - w - 1, y, place.outline);
        }
        set(g, x, base - h - 1, place.outline);
      }
      break;
    }
    case 'Pine ridge': {
      for (let x = (HOLE.x - 50) * D; x <= (HOLE.x + 50) * D; x += 1) {
        const top = topOf(x);
        if (top < 0) continue;
        const depth = 2 + Math.round((Math.sin(x / 8) + 1) * 1.6);
        for (let y = top; y < top + depth; y += 1) if (onStone(x, y)) set(g, x, y, y === top + depth - 1 ? '#dce8ec' : y === top ? '#ffffff' : CREAM);
      }
      break;
    }
    case 'Mossy ruins': {
      // Ivy hangs down the stones' faces, with a leaf every few pixels.
      for (const wx of [HOLE.x - 34, HOLE.x - 27, HOLE.x + 26, HOLE.x + 33, HOLE.x - 8, HOLE.x + 12]) {
        const x = wx * D;
        const top = topOf(x);
        if (top < 0) continue;
        const length = (5 + Math.floor(random() * 7)) * D;
        for (let y = top; y < top + length; y += 1) {
          if (!onStone(x, y)) break;
          const vx = x + Math.round(Math.sin(y / 4));
          set(g, vx, y, place.hedgeShade);
          if ((y - top) % 5 === 2) {
            set(g, vx - 1, y, place.hedge);
            set(g, vx - 2, y - 1, place.hedgeLight);
            set(g, vx + 1, y + 1, place.hedge);
            set(g, vx + 2, y + 1, place.hedgeLight);
          }
        }
      }
      // Old carved seams: the stones were once a wall.
      for (let x = (HOLE.x - 40) * D; x <= (HOLE.x + 40) * D; x += 1) {
        for (const y of [52 * D, 80 * D]) {
          if (onStone(x, y) && x % (9 * D) > 1) {
            set(g, x, y, STONE.shade);
            if (onStone(x, y + 1)) set(g, x, y + 1, STONE.light);
          }
        }
      }
      break;
    }
    case 'Paddy at dusk': {
      // Rice shoots tuck in where the stones meet the flooded ground.
      for (let x = (HOLE.x - 48) * D; x <= (HOLE.x + 48) * D; x += 5) {
        let bottom = -1;
        for (let y = height - 1; y >= 0; y -= 1) if (get(g, x, y)) { bottom = y; break; }
        if (bottom < 0 || Math.abs(x / D - HOLE.x) < 16) continue;
        for (let y = bottom - 7; y <= bottom; y += 1) set(g, x, y, place.hedgeLight);
        set(g, x - 1, bottom - 8, place.hedgeLight);
        set(g, x + 1, bottom - 6, place.hedgeLight);
        set(g, x + 2, bottom - 7, place.hedgeLight);
      }
      break;
    }
  }
}

/** The dark opening: a shaded lip, then deep dark that gets darker toward the back. */
function paintHole(grid: Grid, place: Place): void {
  oval(grid, HOLE.x, HOLE.y, HOLE.rx, HOLE.ry, place.hedgeShade);
  oval(grid, HOLE.x, HOLE.y + 0.5, HOLE.rx - 1, HOLE.ry - 0.8, mix(place.hedgeShade, place.outline, 0.5));
  oval(grid, HOLE.x, HOLE.y + 1, HOLE.rx - 2, HOLE.ry - 1.5, place.outline);
}

function rimGrid(material: Material, place: Place): Grid {
  const rim = fineGrid(WORLD_WIDTH, WORLD_HEIGHT);
  // One continuous lip: a band of the material, lit along its upper edge,
  // with a soft glint on every other stone so it still reads as a rim of stones.
  const stones = Array.from({ length: 12 }, (_, step) => {
    const angle = (step / 11) * Math.PI;
    return [HOLE.x + Math.cos(angle) * (HOLE.rx - 1), HOLE.y + Math.sin(angle) * (HOLE.ry - 1) + 2] as const;
  });
  for (const [x, y] of stones) oval(rim, x, y, 4.4, 4, material.base);
  for (const [x, y] of stones) oval(rim, x + 0.6, y + 1.4, 3.2, 2.2, material.shade);
  for (const [x, y] of stones) oval(rim, x, y + 0.2, 3.6, 2.8, material.base);
  stones.forEach(([x, y], index) => {
    oval(rim, x - 0.8, y - 1.6, 2.2, 1.3, material.light);
    if (index % 2 === 0) set(rim, Math.round((x - 1.4) * D), Math.round((y - 2.2) * D), mix(material.light, '#ffffff', 0.5));
  });
  return outline(rim, place.outline);
}

/** One of the 150 worlds before its picture arrives (or if it can't): its color, and the nook. */
function waitingWorld(place: Place): World {
  const ground = fineGrid(WORLD_WIDTH, WORLD_HEIGHT);
  rect(ground, 0, 0, WORLD_WIDTH - 1, WORLD_HEIGHT - 1, place.ground);
  oval(ground, HOLE.x, HOLE.y, HOLE.rx + 8, HOLE.ry + 7, place.path);
  paintHole(ground, place);
  return { ground, rim: rimGrid({ light: place.flowerCenter, base: place.hedgeLight, shade: place.hedge }, place) };
}

/** Build the static world for a day. Cheap enough to run once per load. */
export function buildWorld(seed: string, place: Place, hideout: Hideout): World {
  if (place.world) return waitingWorld(place);
  const random = createRandom(hashString(`world:${seed}`));
  const ground = fineGrid(WORLD_WIDTH, WORLD_HEIGHT);
  paintGround(ground, place, random);
  enrichGround(ground, seed, place, 0, 0, WORLD_WIDTH, WORLD_HEIGHT);
  const { body, rimMaterial } = hideoutGrid(hideout, place, random);
  const shell = hideout === 'rocks' ? body : outline(body, place.outline);
  paintProps(ground, place, random, shell);
  paintHole(shell, place);
  stamp(ground, outline(shell, place.outline));
  if (isSnowDay(seed)) paintSnow(ground, seed, place, 0, 0, WORLD_WIDTH, WORLD_HEIGHT);
  if (seedDate(seed)?.endsWith('-10-31')) paintHalloween(ground, seed, place, 0, 0, WORLD_WIDTH, WORLD_HEIGHT);
  return { ground, rim: rimGrid(rimMaterial, place) };
}

/**
 * An explored place's postcard: that place's world, with the friends you
 * made there standing in front of the nook. Drawn in the game's own pixel
 * style, so every place (old or new) gets one automatically.
 */
export function buildPostcard(seed: string, place: Place, hideout: Hideout, friends: readonly Grid[]): Grid {
  const card = withDetail(buildWorld(seed, place, hideout).ground.map((row) => [...row]), D);
  const shown = friends.slice(0, 5);
  shown.forEach((sprite, index) => {
    const width = (sprite[0]?.length ?? 0) / detailOf(sprite);
    const height = sprite.length / detailOf(sprite);
    const x = Math.round(((index + 1) / (shown.length + 1)) * WORLD_WIDTH - width / 2);
    const y = WORLD_HEIGHT - height - 4 - (index % 2) * 5;
    stamp(card, sprite, x, y);
  });
  return card;
}

/**
 * More of the same place around the world's edges, for screens that are
 * wider or taller than the world: grass, the river, paddies, wires and the
 * path carry on, with props scattered clear of the world. The grid covers
 * art-pixel coordinates [left, left + cols) x [top, top + rows), drawn fine;
 * the world is drawn on top of it, so nothing inside the world matters here.
 */
export function buildBackdrop(seed: string, place: Place, left: number, top: number, cols: number, rows: number): Grid {
  const grid = fineGrid(cols, rows);
  if (place.world) {
    rect(grid, 0, 0, cols - 1, rows - 1, place.ground);
    return grid;
  }
  const random = createRandom(hashString(`backdrop:${left}:${top}:${seed}`));
  const inWorld = (wx: number, wy: number): boolean => wx >= 0 && wx < WORLD_WIDTH && wy >= 0 && wy < WORLD_HEIGHT;
  const fl = left * D;
  const ft = top * D;
  const put = (fx: number, fy: number, color: string): void => set(grid, fx - fl, fy - ft, color);

  for (let y = 0; y < rows * D; y += 1) {
    for (let x = 0; x < cols * D; x += 1) {
      set(grid, x, y, speck(fl + x, ft + y) ? place.groundDots : place.ground);
    }
  }
  grassBlades(grid, place, random, Math.round((cols * rows * D * D) / 110));
  if (place.water === 'river' || place.water === 'shore') paintWater(place, fl, fl + cols * D, put);
  if (place.props.includes('pole')) paintWires(place, fl, fl + cols * D, put);
  if (place.water === 'paddies') paintPaddies(place, Math.floor((left + 4) / 42) - 1, Math.ceil((left + cols) / 42) + 1, put);
  // The path keeps winding down past the bottom edge.
  paintPath(place, Math.max(ft, WORLD_HEIGHT * D), ft + rows * D, put);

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
  // Shadows first, then the props back to front, so no shadow paints over a prop.
  const props = spots.sort((a, b) => a.y - b.y).map(({ x, y }) => ({ x: x - left, y: y - top, art: propGrid(pick(random, scattered), place, random) }));
  for (const { x, y, art } of props) propShadow(grid, art, x, y, place);
  for (const { x, y, art } of props) stamp(grid, art, x, y);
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
  if (!home) return fineGrid(WORLD_WIDTH, WORLD_HEIGHT);
  const random = createRandom(hashString('home'));
  const ground = fineGrid(WORLD_WIDTH, WORLD_HEIGHT);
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
