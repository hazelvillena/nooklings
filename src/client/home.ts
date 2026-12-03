import { createRandom, hashString, type Creature, type Place } from '../shared/nooklings';
import { CREATURE_SIZE, creatureGrid, drawGrid, type Expression } from './pixels';
import { buildHome, WORLD_HEIGHT, WORLD_WIDTH } from './world';

/**
 * Home: a meadow with a big old stump where every befriended nookling lives.
 * Friends amble about on their own; tapping one makes it light up and names
 * it. Keepsakes from visited places decorate the edges.
 *
 * Same rendering approach as Scene: art pixels snapped to device pixels,
 * static ground cached once, sprites cached per scale.
 */
export type Friend = { seed: string; creature: Creature; name: string; met: string; place: string; isNew: boolean };

/** Most friends shown at once; the rest are in the journal. */
export const HOME_CAPACITY = 12;

/** Where friends can stand (top-left of a 32x32 sprite, in art pixels). */
const YARD = { left: 4, right: WORLD_WIDTH - CREATURE_SIZE - 4, top: 44, bottom: WORLD_HEIGHT - CREATURE_SIZE };
/** The stump in the middle: friends stand beside or in front of it, never on it. */
const STUMP = { left: 60, right: 140, bottom: 66 };
const onStump = (x: number, y: number): boolean => y < STUMP.bottom && x + CREATURE_SIZE > STUMP.left && x < STUMP.right;
const STEP_MS = 120;
/** Starting cells (column, row) of a 4 x 3 yard, in a scattered order. */
const HOME_CELLS: readonly [number, number][] = [
  [1, 2], [2, 2], [0, 1], [3, 1], [0, 2], [3, 2], [1, 1], [2, 1], [0, 0], [3, 0],
];
const CHEER_MS = 1400;
/** A 7x6 pixel heart, for saying hi. */
const HEART_PIXELS: readonly (readonly [number, number])[] = [
  [1, 0], [2, 0], [4, 0], [5, 0],
  [0, 1], [1, 1], [2, 1], [3, 1], [4, 1], [5, 1], [6, 1],
  [0, 2], [1, 2], [2, 2], [3, 2], [4, 2], [5, 2], [6, 2],
  [1, 3], [2, 3], [3, 3], [4, 3], [5, 3],
  [2, 4], [3, 4], [4, 4],
  [3, 5],
];

type Walker = {
  friend: Friend;
  x: number;
  y: number;
  targetX: number;
  targetY: number;
  restUntil: number;
  phase: number;
  cheerUntil: number;
  facingLeft: boolean;
};

function layer(width: number, height: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas is not available.');
  return [canvas, ctx];
}

const reducedMotion = (): boolean => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

export class HomeScene {
  private readonly ctx: CanvasRenderingContext2D;
  private readonly random = createRandom(hashString('home-walk'));
  private walkers: Walker[] = [];
  private ground: HTMLCanvasElement | undefined;
  private readonly sprites = new Map<string, HTMLCanvasElement>();
  private scale = 1;
  private visited: readonly Place[] = [];
  private lastStep = 0;
  private running = false;
  private readonly observer: ResizeObserver;

  constructor(
    private readonly canvas: HTMLCanvasElement,
    private readonly onTap: (friend: Friend) => void
  ) {
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('Canvas is not available.');
    this.ctx = ctx;
    this.observer = new ResizeObserver(() => this.resize());
    this.observer.observe(canvas);
    canvas.addEventListener('pointerdown', (event) => this.tap(event));
  }

  /** Replace who lives here and which keepsakes stand around. */
  set(friends: readonly Friend[], visited: readonly Place[]): void {
    this.visited = visited;
    this.ground = undefined;
    this.walkers = friends.slice(0, HOME_CAPACITY).map((friend, index) => {
      // Start spread out: each friend gets its own cell of a 4 x 3 yard, jittered.
      const spot = createRandom(hashString(`home:${friend.seed}`));
      const cell = HOME_CELLS[index % HOME_CELLS.length] ?? [0, 0];
      const cellWidth = (YARD.right - YARD.left) / 4;
      const cellHeight = (YARD.bottom - YARD.top) / 3;
      const x = Math.round(YARD.left + (cell[0] + 0.2 + spot() * 0.6) * cellWidth);
      const y = Math.round(YARD.top + (cell[1] + 0.2 + spot() * 0.6) * cellHeight);
      return {
        friend,
        x: friend.isNew ? Math.round(WORLD_WIDTH / 2 - CREATURE_SIZE / 2) : x,
        y: friend.isNew ? STUMP.bottom - 10 : y,
        targetX: x,
        targetY: y,
        restUntil: 0,
        phase: index * 0.37,
        cheerUntil: friend.isNew ? performance.now() + CHEER_MS * 2 : 0,
        facingLeft: spot() < 0.5,
      };
    });
    this.resize();
  }

  start(): void {
    if (this.running) return;
    this.running = true;
    requestAnimationFrame((time) => this.frame(time));
  }

  stop(): void {
    this.running = false;
  }

  private resize(): void {
    const cssWidth = this.canvas.clientWidth || WORLD_WIDTH * 2;
    const ratio = window.devicePixelRatio || 1;
    const width = Math.round(cssWidth * ratio);
    const scale = width / WORLD_WIDTH;
    const height = Math.round(WORLD_HEIGHT * scale);
    if (this.canvas.width !== width || this.canvas.height !== height) {
      this.canvas.width = width;
      this.canvas.height = height;
      this.sprites.clear();
      this.ground = undefined;
    }
    this.scale = scale;
    if (!this.ground) {
      const [ground, groundCtx] = layer(width, height);
      drawGrid(groundCtx, buildHome(this.visited), 0, 0, { scale });
      this.ground = ground;
    }
    this.draw(performance.now());
  }

  private sprite(friend: Friend, expression: Expression, flip: boolean): HTMLCanvasElement {
    const key = `${friend.seed}:${expression}:${flip ? 'l' : 'r'}`;
    const cached = this.sprites.get(key);
    if (cached) return cached;
    const size = Math.round(CREATURE_SIZE * this.scale);
    const [canvas, ctx] = layer(size, size);
    if (flip) {
      ctx.translate(size, 0);
      ctx.scale(-1, 1);
    }
    drawGrid(ctx, creatureGrid(friend.creature, expression), 0, 0, { scale: this.scale });
    this.sprites.set(key, canvas);
    return canvas;
  }

  private tap(event: PointerEvent): void {
    const rect = this.canvas.getBoundingClientRect();
    const artX = ((event.clientX - rect.left) / rect.width) * WORLD_WIDTH;
    const artY = ((event.clientY - rect.top) / rect.height) * WORLD_HEIGHT;
    // Front-most friend first: the one drawn last is lowest on screen.
    const hit = [...this.walkers]
      .sort((a, b) => b.y - a.y)
      .find((walker) => artX >= walker.x + 4 && artX <= walker.x + CREATURE_SIZE - 4 && artY >= walker.y + 4 && artY <= walker.y + CREATURE_SIZE);
    if (!hit) return;
    hit.cheerUntil = performance.now() + CHEER_MS;
    hit.restUntil = hit.cheerUntil;
    this.onTap(hit.friend);
    if (!this.running) this.draw(performance.now());
  }

  /** Of a few random spots, the one farthest from everyone else, so friends don't pile up. */
  private roomyTarget(walker: Walker): [number, number] {
    let best: [number, number] = [walker.x, walker.y];
    let bestRoom = -1;
    for (let attempt = 0; attempt < 5; attempt += 1) {
      const x = Math.round(YARD.left + this.random() * (YARD.right - YARD.left));
      const y = Math.round(YARD.top + this.random() * (YARD.bottom - YARD.top));
      if (onStump(x, y)) continue;
      const room = Math.min(
        Infinity,
        ...this.walkers.filter((other) => other !== walker).map((other) => Math.hypot(other.targetX - x, (other.targetY - y) * 1.6))
      );
      if (room > bestRoom) {
        bestRoom = room;
        best = [x, y];
      }
    }
    return best;
  }

  /** Move each friend one art pixel toward its target, then rest a while. */
  private step(now: number): void {
    for (const walker of this.walkers) {
      if (now < walker.restUntil) continue;
      const dx = Math.sign(walker.targetX - walker.x);
      const dy = Math.sign(walker.targetY - walker.y);
      if (dx === 0 && dy === 0) {
        walker.restUntil = now + 1500 + this.random() * 3500;
        [walker.targetX, walker.targetY] = this.roomyTarget(walker);
        continue;
      }
      walker.x += dx;
      walker.y += dy;
      if (dx !== 0) walker.facingLeft = dx < 0;
    }
  }

  private frame(now: number): void {
    if (!this.running) return;
    if (!reducedMotion() && now - this.lastStep > STEP_MS) {
      this.lastStep = now;
      this.step(now);
    }
    this.draw(now);
    requestAnimationFrame((time) => this.frame(time));
  }

  private draw(now: number): void {
    const { ctx, scale } = this;
    ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
    if (this.ground) ctx.drawImage(this.ground, 0, 0);
    const still = reducedMotion();
    for (const walker of [...this.walkers].sort((a, b) => a.y - b.y)) {
      const cheering = now < walker.cheerUntil;
      const moving = now >= walker.restUntil && (walker.x !== walker.targetX || walker.y !== walker.targetY);
      const bob = still ? 0 : cheering ? -Math.abs(Math.round(Math.sin(now / 90) * 3)) : moving && Math.floor(now / 260 + walker.phase * 4) % 2 ? -1 : 0;
      const blink = !cheering && Math.floor(now / 3000 + walker.phase * 7) % 7 === 0 && now % 3000 < 160;
      const expression: Expression = cheering ? 'loves' : blink ? 'blink' : 'idle';
      const image = this.sprite(walker.friend, expression, walker.facingLeft);
      // A soft shadow keeps friends grounded.
      ctx.fillStyle = 'rgb(0 0 0 / 0.16)';
      ctx.beginPath();
      ctx.ellipse((walker.x + CREATURE_SIZE / 2) * scale, (walker.y + CREATURE_SIZE - 2) * scale, 10 * scale, 2.5 * scale, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.drawImage(image, Math.round(walker.x * scale), Math.round((walker.y + bob) * scale));
      // Saying hi: a little heart floats up and fades.
      if (cheering) {
        const left = 1 - (walker.cheerUntil - now) / CHEER_MS;
        const rise = Math.round(Math.max(0, Math.min(1, left)) * 10);
        ctx.globalAlpha = Math.max(0, 1 - left * 0.8);
        ctx.fillStyle = '#ff5a5f';
        const hx = walker.x + CREATURE_SIZE / 2 - 3;
        const hy = walker.y - 6 - rise;
        for (const [x, y] of HEART_PIXELS) ctx.fillRect(Math.round((hx + x) * scale), Math.round((hy + y) * scale), Math.ceil(scale), Math.ceil(scale));
        ctx.globalAlpha = 1;
      }
    }
  }
}
