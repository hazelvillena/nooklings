/**
 * The app's icons and store pictures, drawn from the game's own pixels so
 * they can never drift from it. render.mjs opens this in a browser, calls
 * `paint` and saves what comes back.
 */
import { createRandom, generateDay, hashString } from '../../src/shared/nooklings';
import { creatureGrid, drawGrid, emptyGrid, outline, set, type Grid } from '../../src/client/pixels';

/** The face of the app: change the name to change every icon at once. */
const FACE = 'cast:Dimple';
const GROUND = '#b8de6f';
const INK = '#1d1a24';
const PAPER = '#fbf1d9';
const SKY = ['#2e3260', '#3b3f72', '#535690', '#6a6fa8', '#8f79c9', '#b48fd0', '#e0a3c0', '#f7b49a'];
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

type Ctx = CanvasRenderingContext2D;

/** `solid` leaves out the transparency channel, which the App Store refuses. */
function canvas(width: number, height = width, solid = false): [HTMLCanvasElement, Ctx] {
  const element = document.createElement('canvas');
  element.width = width;
  element.height = height;
  const ctx = element.getContext('2d', { alpha: !solid });
  if (!ctx) throw new Error('No canvas');
  ctx.imageSmoothingEnabled = false;
  return [element, ctx];
}

/** Only the drawn part of a grid. */
function crop(grid: Grid): Grid {
  const rows = grid.flatMap((row, y) => (row.some(Boolean) ? [y] : []));
  const columns = grid.flatMap((row) => row.flatMap((cell, x) => (cell ? [x] : [])));
  const left = Math.min(...columns);
  const right = Math.max(...columns);
  return grid.slice(Math.min(...rows), Math.max(...rows) + 1).map((row) => row.slice(left, right + 1));
}

const friend = (seed = FACE): Grid => crop(creatureGrid(generateDay(seed).creature, 'loves'));

const HEART = (() => {
  const lines = ['.xx.xx.', 'xxxxxxx', 'xxxxxxx', '.xxxxx.', '..xxx..', '...x...'];
  const grid = emptyGrid(9, 8);
  lines.forEach((line, y) => [...line].forEach((cell, x) => cell === 'x' && set(grid, x + 1, y + 1, '#ff5a5f')));
  return outline(grid);
})();

/** Dusk over a meadow, `cells` across, the horizon a little under halfway. */
function dusk(ctx: Ctx, width: number, height: number, cell: number, horizonAt: number): void {
  const columns = Math.ceil(width / cell);
  const rows = Math.ceil(height / cell);
  const horizon = Math.round(rows * horizonAt);
  const random = createRandom(hashString('icon'));
  const grid = emptyGrid(columns, rows);
  for (let y = 0; y < rows; y += 1) {
    const at = Math.min(0.999, y / horizon) * (SKY.length - 1);
    const band = Math.floor(at);
    for (let x = 0; x < columns; x += 1) set(grid, x, y, (at - band) * 16 > (BAYER[(y % 4) * 4 + (x % 4)] ?? 0) ? (SKY[band + 1] ?? '') : (SKY[band] ?? ''));
  }
  for (let star = 0; star < (columns * rows) / 50; star += 1) set(grid, Math.floor(random() * columns), Math.floor(random() * horizon * 0.65), random() < 0.3 ? '#ffe56b' : '#fff6d6');
  for (let x = 0; x < columns; x += 1) {
    const hill = Math.round(horizon - 1 - 1.5 * Math.sin(x / 5 + 1));
    const grass = Math.round(horizon + 2 - Math.sin(x / 7) * 0.8);
    for (let y = hill; y < rows; y += 1) {
      set(grid, x, y, y < grass ? (y === hill ? '#6f9a5a' : '#4f7f4a') : y === grass ? '#5f8f3a' : (x * 7 + y * 13) % 29 === 0 ? '#7fb04a' : y < grass + 3 ? '#8cbf4a' : '#9fcf6a');
    }
  }
  drawGrid(ctx, grid, 0, 0, { scale: cell });
}

/** A nookling standing with its feet at (x, y), and its shadow. */
function stand(ctx: Ctx, grid: Grid, x: number, y: number, scale: number, shadow = true): void {
  const width = grid[0]?.length ?? 0;
  if (shadow) {
    ctx.fillStyle = 'rgb(29 26 36 / 0.25)';
    ctx.beginPath();
    ctx.ellipse(x, y - scale / 4, width * scale * 0.42, scale * 1.1, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  const left = Math.round(x - (width * scale) / 2);
  const top = y - grid.length * scale;
  ctx.translate(left, top);
  drawGrid(ctx, grid, 0, 0, { scale });
  ctx.translate(-left, -top);
}

function heart(ctx: Ctx, x: number, y: number, scale: number): void {
  ctx.translate(x, y);
  drawGrid(ctx, HEART, 0, 0, { scale });
  ctx.translate(-x, -y);
}

/** The square icon, no transparency: the App Store cuts its own corners. */
function icon(): HTMLCanvasElement {
  const [element, ctx] = canvas(1024, 1024, true);
  dusk(ctx, 1024, 1024, 32, 0.6);
  stand(ctx, friend(), 512, 880, 36);
  heart(ctx, 128, 288, 20);
  heart(ctx, 736, 160, 20);
  return element;
}

/** Android's two layers. Phones show the middle 72 of 108 and may shift them. */
function iconBackground(): HTMLCanvasElement {
  const [element, ctx] = canvas(864);
  dusk(ctx, 864, 864, 18, 0.57);
  return element;
}

function iconForeground(): HTMLCanvasElement {
  const [element, ctx] = canvas(864);
  stand(ctx, friend(), 432, 640, 20);
  heart(ctx, 208, 272, 10);
  heart(ctx, 568, 224, 10);
  return element;
}

/** One flat colour: the body without its outline, the face cut out. */
function silhouette(size: number, scale: number, color: string): HTMLCanvasElement {
  const grid = friend();
  const dark = (x: number, y: number): boolean => {
    const cell = grid[y]?.[x];
    if (!cell) return false;
    const [red = 255, green = 255, blue = 255] = (cell.slice(1).match(/../g) ?? []).map((part) => parseInt(part, 16));
    return red + green + blue < 150;
  };
  const flat = grid.map((row, y) => row.map((cell, x) => (cell && !dark(x, y) ? color : null)));
  const [element, ctx] = canvas(size);
  const height = flat.length * scale;
  stand(ctx, flat, size / 2, Math.round((size + height) / 2), scale, false);
  return element;
}

/** Opening screen: the friend alone on the Home's grass, small enough for any crop. */
function splash(): HTMLCanvasElement {
  const [element, ctx] = canvas(2732, 2732, true);
  ctx.fillStyle = GROUND;
  ctx.fillRect(0, 0, 2732, 2732);
  stand(ctx, friend(), 1366, 1530, 22);
  return element;
}

/** The same friend for Android 12's splash circle, on no background. */
function splashIcon(): HTMLCanvasElement {
  const [element, ctx] = canvas(1152);
  stand(ctx, friend(), 576, 800, 26);
  return element;
}

function words(ctx: Ctx, text: string, x: number, y: number, size: number, color: string, align: CanvasTextAlign = 'left'): void {
  ctx.font = `${size}px 'Pixelify Sans', 'Display'`;
  // Any spacing at all turns off the font's fi and fl, which read as A.
  ctx.letterSpacing = '1px';
  ctx.textAlign = align;
  ctx.textBaseline = 'alphabetic';
  ctx.fillStyle = color;
  ctx.fillText(text, x, y);
}

/** Play's wide banner. */
function feature(): HTMLCanvasElement {
  const [element, ctx] = canvas(1024, 500, true);
  dusk(ctx, 1024, 500, 10, 0.62);
  stand(ctx, friend('cast:Grizzle'), 590, 425, 9);
  stand(ctx, friend(), 752, 455, 10);
  stand(ctx, friend('cast:Lumen'), 910, 425, 9);
  heart(ctx, 655, 170, 6);
  heart(ctx, 800, 130, 6);
  words(ctx, 'Nooklings', 60, 170, 92, PAPER);
  words(ctx, 'A new friend hides', 64, 235, 36, PAPER);
  words(ctx, 'every morning', 64, 280, 36, PAPER);
  return element;
}

/** A store screenshot: a few words over the real screen. */
async function shot(source: string, title: string, ground: string, width: number, height: number): Promise<HTMLCanvasElement> {
  const image = new Image();
  image.src = source;
  await image.decode();
  const [element, ctx] = canvas(width, height, true);
  ctx.imageSmoothingEnabled = true;
  ctx.fillStyle = ground;
  ctx.fillRect(0, 0, width, height);
  const lines = title.split('|');
  const size = Math.round(width * 0.078);
  lines.forEach((line, index) => words(ctx, line, width / 2, Math.round(width * 0.16 + index * size * 1.12), size, INK, 'center'));
  // The phone's own top strip is empty, so the picture starts under it.
  const cut = Math.round(image.height * 0.069);
  const top = Math.round(width * 0.16 + (lines.length - 1) * size * 1.12 + size * 0.75);
  const shown = Math.round(width * 0.84);
  const scale = shown / image.width;
  const left = Math.round((width - shown) / 2);
  const border = Math.round(width / 130);
  ctx.fillStyle = INK;
  const tall = Math.min(height - top, Math.round((image.height - cut) * scale));
  ctx.fillRect(left - border, top - border, shown + border * 3, tall + border * 3);
  ctx.drawImage(image, 0, cut, image.width, tall / scale, left, top, shown, tall);
  return element;
}

const PICTURES = { icon, iconBackground, iconForeground, splash, splashIcon, feature, monochrome: () => silhouette(864, 18, '#000000'), notification: () => silhouette(96, 4, '#ffffff') };

export type Picture = keyof typeof PICTURES;

const SOLID: Picture[] = ['icon', 'splash', 'feature'];

declare global {
  interface Window {
    paint: (picture: Picture, sizes: number[]) => string[];
    shot: (...args: Parameters<typeof shot>) => Promise<string>;
  }
}

window.paint = (picture, sizes) => {
  const drawn = PICTURES[picture]();
  return sizes.map((width) => {
    if (width === drawn.width) return drawn.toDataURL('image/png');
    const [element, ctx] = canvas(width, Math.round((drawn.height * width) / drawn.width), SOLID.includes(picture));
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(drawn, 0, 0, element.width, element.height);
    return element.toDataURL('image/png');
  });
};
window.shot = async (...args) => (await shot(...args)).toDataURL('image/png');
