import { WORLD_HEIGHT, WORLD_WIDTH } from '../world';
import { DETAIL, drawGrid, detailOf, type Grid } from '../pixels';

/**
 * Pictures of the 150 worlds, baked to PNG from the drawing code in
 * tools/worlds (ADR 0049). Each file holds the scene, and under it a strip
 * with the nook's rim, which is drawn over the nookling.
 */
export const WORLD_ART = {
  width: WORLD_WIDTH * DETAIL,
  height: WORLD_HEIGHT * DETAIL,
  /** Where the rim strip sits in the world, in art pixels. */
  rim: { left: 0, top: 54, width: WORLD_WIDTH, height: 36 },
} as const;

const pictures = new Map<string, Promise<HTMLImageElement>>();

/** Load a world's picture once. A failed load may be tried again. */
export function loadWorldArt(key: string): Promise<HTMLImageElement> {
  const known = pictures.get(key);
  if (known) return known;
  const picture = new Image();
  picture.src = `worlds/${key}.png`;
  const loading = picture.decode().then(() => picture);
  loading.catch(() => pictures.delete(key));
  pictures.set(key, loading);
  return loading;
}

/** Draw the scene with its top left at 0, 0; `scale` is device pixels per art pixel. */
export function drawWorldGround(ctx: CanvasRenderingContext2D, art: HTMLImageElement, scale: number): void {
  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(art, 0, 0, WORLD_ART.width, WORLD_ART.height, 0, 0, Math.round(WORLD_WIDTH * scale), Math.round(WORLD_HEIGHT * scale));
}

/** Draw the lip of the nook, to go over the nookling's feet. */
export function drawWorldRim(ctx: CanvasRenderingContext2D, art: HTMLImageElement, scale: number): void {
  const { left, top, width, height } = WORLD_ART.rim;
  const y0 = Math.round(top * scale);
  const y1 = Math.round((top + height) * scale);
  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(art, left * DETAIL, WORLD_ART.height, width * DETAIL, height * DETAIL, Math.round(left * scale), y0, Math.round(width * scale), y1 - y0);
}

/** How much of the world's edge is mirrored outside it: short of the nook. */
const EDGE = { x: 44, y: 30 } as const;

/**
 * Screens bigger than the world: its edges carry on, mirrored back and
 * forth, under a veil of the place's own color so the nook still leads.
 */
export function drawWorldSides(ctx: CanvasRenderingContext2D, art: HTMLImageElement, scale: number, sides: { x: number; y: number }, veil: string): void {
  const tilesX = Math.ceil(Math.max(0, sides.x) / EDGE.x);
  const tilesY = Math.ceil(Math.max(0, sides.y) / EDGE.y);
  ctx.save();
  ctx.imageSmoothingEnabled = false;
  // Every tile is a slice of the picture: its place on screen, its place in
  // the art, and whether it is flipped.
  type Slice = { at: number; size: number; from: number; flip: boolean };
  const slices = (tiles: number, edge: number, full: number): Slice[] => {
    const list: Slice[] = [{ at: 0, size: full, from: 0, flip: false }];
    for (let tile = 0; tile < tiles; tile += 1) {
      const flip = tile % 2 === 0;
      list.push({ at: -(tile + 1) * edge, size: edge, from: 0, flip });
      list.push({ at: full + tile * edge, size: edge, from: full - edge, flip });
    }
    return list;
  };
  for (const column of slices(tilesX, EDGE.x, WORLD_WIDTH)) {
    for (const row of slices(tilesY, EDGE.y, WORLD_HEIGHT)) {
      if (column.size === WORLD_WIDTH && row.size === WORLD_HEIGHT) continue;
      const x0 = Math.round(column.at * scale);
      const x1 = Math.round((column.at + column.size) * scale);
      const y0 = Math.round(row.at * scale);
      const y1 = Math.round((row.at + row.size) * scale);
      ctx.save();
      ctx.translate(column.flip ? x1 : x0, row.flip ? y1 : y0);
      ctx.scale(column.flip ? -1 : 1, row.flip ? -1 : 1);
      ctx.drawImage(art, column.from * DETAIL, row.from * DETAIL, column.size * DETAIL, row.size * DETAIL, 0, 0, x1 - x0, y1 - y0);
      ctx.restore();
    }
  }
  const left = -tilesX * EDGE.x * scale;
  const top = -tilesY * EDGE.y * scale;
  ctx.globalAlpha = 0.15;
  ctx.fillStyle = veil;
  ctx.fillRect(left, top, WORLD_WIDTH * scale - 2 * left, WORLD_HEIGHT * scale - 2 * top);
  ctx.restore();
}

/** A world's picture for the atlas, with the friends met there standing in front. Fills in when the art arrives. */
export function worldCanvas(key: string, scale: number, label: string, ground: string, friends: readonly Grid[] = []): HTMLCanvasElement {
  const canvas = document.createElement('canvas');
  canvas.width = WORLD_ART.width;
  canvas.height = WORLD_ART.height;
  canvas.className = 'pixel is-fine';
  canvas.style.setProperty('--art-width', `${WORLD_WIDTH * scale}px`);
  canvas.setAttribute('role', 'img');
  if (label) canvas.setAttribute('aria-label', label);
  else canvas.setAttribute('aria-hidden', 'true');
  const ctx = canvas.getContext('2d');
  if (!ctx) return canvas;
  ctx.fillStyle = ground;
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  const shown = friends.slice(0, 5);
  loadWorldArt(key).then(
    (art) => {
      drawWorldGround(ctx, art, DETAIL);
      shown.forEach((sprite, index) => {
        const width = (sprite[0]?.length ?? 0) / detailOf(sprite);
        const height = sprite.length / detailOf(sprite);
        const x = Math.round(((index + 1) / (shown.length + 1)) * WORLD_WIDTH - width / 2);
        drawGrid(ctx, sprite, x, WORLD_HEIGHT - height - 4 - (index % 2) * 5, { scale: DETAIL });
      });
    },
    () => undefined
  );
  return canvas;
}
