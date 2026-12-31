import { crc32, deflateSync } from 'node:zlib';
import type { Grid } from '../../src/client/pixels';

/** A grid as a PNG file: a palette image when its colors fit in one, otherwise full color. Clear where the grid is empty. */
export function gridPng(grid: Grid): Buffer {
  const height = grid.length;
  const width = grid[0]?.length ?? 0;
  const index = new Map<string, number>([['', 0]]);
  for (const row of grid) for (const color of row) if (color && !index.has(color)) index.set(color, index.size);
  const small = index.size <= 256;
  const bytes = small ? 1 : 4;
  const raw = Buffer.alloc((width * bytes + 1) * height);
  grid.forEach((row, y) => row.forEach((color, x) => {
    const at = y * (width * bytes + 1) + 1 + x * bytes;
    if (small) raw[at] = index.get(color ?? '') ?? 0;
    else if (color) raw.writeUInt32BE(((parseInt(color.slice(1), 16) << 8) | 255) >>> 0, at);
  }));
  const chunk = (type: string, data: Buffer): Buffer => {
    const body = Buffer.concat([Buffer.from(type), data]);
    const out = Buffer.alloc(body.length + 8);
    out.writeUInt32BE(data.length);
    body.copy(out, 4);
    out.writeUInt32BE(crc32(body), body.length + 4);
    return out;
  };
  const head = Buffer.alloc(13);
  head.writeUInt32BE(width);
  head.writeUInt32BE(height, 4);
  head.set([8, small ? 3 : 6, 0, 0, 0], 8);
  const palette = small ? [chunk('PLTE', Buffer.from([...index.keys()].flatMap((color) => (color ? [1, 3, 5].map((i) => parseInt(color.slice(i, i + 2), 16)) : [0, 0, 0])))), chunk('tRNS', Buffer.from([0]))] : [];
  return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', head), ...palette, chunk('IDAT', deflateSync(raw, { level: 9 })), chunk('IEND', Buffer.alloc(0))]);
}
