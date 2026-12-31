/**
 * Painting helpers for the year-of-worlds study. Positions are in art pixels
 * (the scene is 200 x 128) and shapes land on the fine grid, like world.ts.
 */
import { createRandom, hashString } from '../../src/shared/random';
import { DETAIL as D, emptyGrid, get, mix, outline, set, upscale, withDetail, detailOf, type Grid } from '../../src/client/pixels';

export const W = 200;
export const H = 128;
export { mix };
export const rng = (seed: string): (() => number) => createRandom(hashString(seed));

export class Paint {
  g: Grid;
  constructor(g?: Grid) {
    this.g = g ?? withDetail(emptyGrid(W * D, H * D), D);
  }
  /** One fine pixel, placed in art pixels. */
  dot(x: number, y: number, c: string): void { set(this.g, Math.floor(x * D), Math.floor(y * D), c); }
  at(x: number, y: number): string | null { return get(this.g, Math.floor(x * D), Math.floor(y * D)); }
  rect(x0: number, y0: number, x1: number, y1: number, c: string): void {
    for (let y = Math.round(y0 * D); y < Math.round(y1 * D); y += 1) for (let x = Math.round(x0 * D); x < Math.round(x1 * D); x += 1) set(this.g, x, y, c);
  }
  oval(cx: number, cy: number, rx: number, ry: number, c: string | ((x: number, y: number) => string | null)): void {
    for (let y = Math.floor((cy - ry) * D); y <= Math.ceil((cy + ry) * D); y += 1) {
      for (let x = Math.floor((cx - rx) * D); x <= Math.ceil((cx + rx) * D); x += 1) {
        const dx = ((x + 0.5) / D - cx) / rx;
        const dy = ((y + 0.5) / D - cy) / ry;
        if (dx * dx + dy * dy > 1) continue;
        const color = typeof c === 'string' ? c : c(dx, dy);
        if (color) set(this.g, x, y, color);
      }
    }
  }
  /** A ball: lit upper left, shaded lower right, with a dithered seam. */
  ball(cx: number, cy: number, rx: number, ry: number, light: string, base: string, shade: string): void {
    this.oval(cx, cy, rx, ry, (dx, dy) => {
      const d = dx + dy;
      const seam = (Math.round((cx + dx * rx) * D) + Math.round((cy + dy * ry) * D)) % 2 === 0;
      return d > 0.75 || (d > 0.6 && seam) ? shade : d < -0.75 || (d < -0.6 && seam) ? light : base;
    });
  }
  poly(points: readonly (readonly [number, number])[], c: string | ((x: number, y: number) => string | null)): void {
    const ys = points.map((p) => p[1]);
    for (let y = Math.floor(Math.min(...ys) * D); y <= Math.ceil(Math.max(...ys) * D); y += 1) {
      const wy = (y + 0.5) / D;
      const hits: number[] = [];
      points.forEach(([x0, y0], i) => {
        const [x1, y1] = points[(i + 1) % points.length] as readonly [number, number];
        if ((y0 <= wy) !== (y1 <= wy)) hits.push(x0 + ((wy - y0) / (y1 - y0)) * (x1 - x0));
      });
      hits.sort((a, b) => a - b);
      for (let i = 0; i + 1 < hits.length; i += 2) {
        for (let x = Math.round((hits[i] ?? 0) * D); x < Math.round((hits[i + 1] ?? 0) * D); x += 1) {
          const color = typeof c === 'string' ? c : c((x + 0.5) / D, wy);
          if (color) set(this.g, x, y, color);
        }
      }
    }
  }
  /** A round brush pulled along a path; width may taper. */
  stroke(points: readonly (readonly [number, number])[], w: number, c: string, w2 = w): void {
    const total = points.length - 1;
    points.slice(0, -1).forEach(([x0, y0], i) => {
      const [x1, y1] = points[i + 1] as readonly [number, number];
      const steps = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0) * D));
      for (let s = 0; s <= steps; s += 1) {
        const t = s / steps;
        const r = (w + (w2 - w) * ((i + t) / total)) / 2;
        const x = x0 + (x1 - x0) * t;
        const y = y0 + (y1 - y0) * t;
        if (r <= 0.3) this.dot(x, y, c); else this.oval(x, y, r, r, c);
      }
    });
  }
  /** Horizontal bands of color with a checkered seam between them. */
  bands(y0: number, y1: number, colors: readonly string[], wave = 0): void {
    for (let x = 0; x < W * D; x += 1) {
      for (let y = Math.round(y0 * D); y < Math.round(y1 * D); y += 1) {
        const shift = wave ? Math.sin(x / 31) * wave + Math.sin(x / 13) * wave * 0.4 : 0;
        const t = ((y / D - y0 + shift) / (y1 - y0)) * colors.length;
        const i = Math.max(0, Math.min(colors.length - 1, Math.floor(t)));
        const near = t - Math.floor(t);
        const mixUp = near > 0.8 && (x + y) % 2 === 0 ? 1 : near > 0.6 && x % 2 === 0 && y % 4 === (x % 4 ? 0 : 2) ? 1 : 0;
        set(this.g, x, y, colors[Math.min(colors.length - 1, i + mixUp)] as string);
      }
    }
  }
  /** Draw on a clear layer, outline it, then set it down. */
  ink(color: string, draw: (p: Paint) => void): void {
    const layer = new Paint();
    draw(layer);
    this.stamp(outline(layer.g, color));
  }
  stamp(layer: Grid, dx = 0, dy = 0, clipBottom = Infinity): void {
    const fine = detailOf(layer) === D ? layer : upscale(layer, D / detailOf(layer));
    fine.forEach((row, y) => {
      if (y / D + dy >= clipBottom) return;
      row.forEach((c, x) => { if (c) set(this.g, x + Math.round(dx * D), y + Math.round(dy * D), c); });
    });
  }
  /** Sprinkle small marks over one color only. */
  fleck(on: readonly string[], c: string, count: number, r: () => number, shape: readonly (readonly [number, number])[] = [[0, 0]], box: readonly [number, number, number, number] = [0, 0, W, H]): void {
    for (let i = 0; i < count; i += 1) {
      const x = Math.floor((box[0] + r() * (box[2] - box[0])) * D);
      const y = Math.floor((box[1] + r() * (box[3] - box[1])) * D);
      if (!shape.every(([dx, dy]) => on.includes(get(this.g, x + dx, y + dy) ?? ''))) continue;
      for (const [dx, dy] of shape) set(this.g, x + dx, y + dy, c);
    }
  }
  /** Tint everything already painted inside a test, for light and mist. */
  glow(test: (x: number, y: number) => number, c: string): void {
    this.g.forEach((row, y) => row.forEach((color, x) => {
      const t = test((x + 0.5) / D, (y + 0.5) / D);
      if (color && t > 0) row[x] = mix(color, c, Math.round(t * 6) / 6);
    }));
  }
}

export const wavy = (x0: number, y0: number, y1: number, amp: number, len: number, phase = 0): [number, number][] => {
  const out: [number, number][] = [];
  const n = 14;
  for (let i = 0; i <= n; i += 1) {
    const y = y0 + ((y1 - y0) * i) / n;
    out.push([x0 + Math.sin(y / len + phase) * amp, y]);
  }
  return out;
};
