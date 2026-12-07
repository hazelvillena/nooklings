import { clampSpot, createRandom, hashString, type Creature, type Gift, type Place, type Wearable, PLACES } from '../shared/nooklings';
import { artHeight, artWidth, CREATURE_SIZE, drawGrid, type Expression, type Grid } from './pixels';
import { dressedGrid } from './decor';
import { buildBackdrop, buildHome, WORLD_HEIGHT, WORLD_WIDTH } from './world';

/**
 * Home: a meadow with a big old stump where every befriended nookling lives.
 * Friends amble about on their own; tapping one makes it light up and names
 * it. Keepsakes from visited places decorate the edges.
 *
 * Same rendering approach as Scene: art pixels snapped to device pixels,
 * static ground cached once, sprites cached per scale.
 */
export type Friend = { seed: string; creature: Creature; name: string; met: string; place: string; isNew: boolean; wear?: Wearable };

/** A keepsake a friend brought, standing in the yard (top-left, art pixels). */
export type Keepsake = { seed: string; gift: Gift; grid: Grid; x: number; y: number; isNew?: boolean };

/** Arranging: keepsakes can be dragged; friends hold still. */
export type HomeEvents = {
  onTap: (friend: Friend) => void;
  /** A keepsake was dropped somewhere new. */
  onMove?: (keepsake: Keepsake) => void;
  /** Keyboard arranging picked another keepsake. */
  onSelect?: (keepsake: Keepsake) => void;
};

/** Most friends shown at once; the rest are in the journal. */
export const HOME_CAPACITY = 12;

/** Where friends can stand (top-left of a 32x32 sprite, in art pixels). */
/** How far above the fingertip a picked-up keepsake rides, in CSS px. */
const LIFT_CSS = 18;
/** How far a finger moves before a press becomes a drag, in CSS px. */
const DRAG_SLOP_CSS = 6;
const YARD = { left: 4, right: WORLD_WIDTH - CREATURE_SIZE - 4, top: 44, bottom: WORLD_HEIGHT - CREATURE_SIZE };
/** How much of a bigger window friends may wander into, beyond the yard's own edges. */
const ROAM_SHARE = 0.7;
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

const ARRANGE_STEP = 2;
const WELCOME_MS = 1600;
/** A new keepsake falls into the yard and bounces once. */
const DROP_MS = 560;
/** Set down after a drag: a quick squash, then still. */
const SETTLE_MS = 240;
const DUST = '#d8cfb8';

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
  private keepsakes: Keepsake[] = [];
  private arranging = false;
  private selected: Keepsake | undefined;
  private drag: { keepsake: Keepsake; dx: number; dy: number; pointer: number; moved: boolean; lift: boolean; startX: number; startY: number } | undefined;
  private welcomeUntil = 0;
  private dropping: { seed: string; start: number } | undefined;
  /** The keepsake the guide points at: a ring that breathes while arranging. */
  private highlighted: string | undefined;
  /** Under the pointer while arranging: only it shows a dashed frame. */
  private hovered: Keepsake | undefined;
  private settling: { seed: string; start: number } | undefined;
  private ground: HTMLCanvasElement | undefined;
  private readonly sprites = new Map<string, HTMLCanvasElement>();
  private scale = 1;
  /** Where the yard's top-left sits on the canvas, in device pixels. */
  private offsetX = 0;
  private offsetY = 0;
  /** Where friends may stand: the yard, plus part of any extra meadow around it. */
  private bounds = { ...YARD };
  private visited: readonly Place[] = [];
  private level = 0;
  private lastStep = 0;
  private running = false;
  private readonly observer: ResizeObserver;

  constructor(
    private readonly canvas: HTMLCanvasElement,
    private readonly events: HomeEvents
  ) {
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('Canvas is not available.');
    this.ctx = ctx;
    this.observer = new ResizeObserver(() => this.resize());
    this.observer.observe(canvas);
    canvas.addEventListener('pointerdown', (event) => this.pointerDown(event));
    canvas.addEventListener('pointermove', (event) => this.pointerMove(event));
    canvas.addEventListener('pointerup', (event) => this.pointerUp(event));
    canvas.addEventListener('pointercancel', (event) => this.pointerUp(event));
    canvas.addEventListener('keydown', (event) => this.key(event));
  }

  /** The keepsakes friends brought, where they stand. */
  setKeepsakes(keepsakes: readonly Keepsake[]): void {
    this.keepsakes = keepsakes.map((keepsake) => ({ ...keepsake }));
    if (this.keepsakes.some((keepsake) => keepsake.isNew)) this.welcomeUntil = performance.now() + WELCOME_MS;
    this.selected = this.keepsakes.find((keepsake) => keepsake.seed === this.selected?.seed);
    this.sprites.clear();
    // A keepsake near the edge may need the camera to step back.
    this.resize();
  }

  /** Turn arranging on or off. While on, keepsakes drag and friends stand still. */
  setArranging(on: boolean): void {
    this.arranging = on;
    this.drag = undefined;
    this.selected = on ? (this.selected ?? this.keepsakes[this.keepsakes.length - 1]) : undefined;
    this.canvas.tabIndex = on ? 0 : -1;
    this.draw(performance.now());
  }

  /** Pick one keepsake to move, e.g. the one that just arrived. */
  select(seed: string): void {
    const keepsake = this.keepsakes.find((item) => item.seed === seed);
    if (!keepsake) return;
    this.selected = keepsake;
    this.draw(performance.now());
  }

  /** Drop a keepsake in from above, with a bounce and a puff of dust. */
  dropIn(seed: string): void {
    if (reducedMotion()) return;
    this.dropping = { seed, start: performance.now() };
  }

  /** Ring one keepsake while arranging (or none). */
  highlight(seed: string | undefined): void {
    this.highlighted = seed;
    this.draw(performance.now());
  }

  /** Where a keepsake is on screen, for pointing at it. */
  keepsakeRect(seed: string): DOMRect | undefined {
    const keepsake = this.keepsakes.find((item) => item.seed === seed);
    if (!keepsake) return undefined;
    const box = this.canvas.getBoundingClientRect();
    const ratio = box.width / Math.max(1, this.canvas.width);
    return new DOMRect(
      box.left + (this.offsetX + keepsake.x * this.scale) * ratio,
      box.top + (this.offsetY + keepsake.y * this.scale) * ratio,
      cols(keepsake.grid) * this.scale * ratio,
      rows(keepsake.grid) * this.scale * ratio
    );
  }

  /** Everyone says hi at once. */
  wave(): void {
    const now = performance.now();
    this.walkers.forEach((walker, index) => {
      walker.cheerUntil = now + CHEER_MS + index * 80;
      walker.restUntil = walker.cheerUntil;
    });
    if (!this.running) this.draw(now);
  }

  private artPoint(event: PointerEvent): [number, number] {
    const rect = this.canvas.getBoundingClientRect();
    const px = ((event.clientX - rect.left) / Math.max(1, rect.width)) * this.canvas.width;
    const py = ((event.clientY - rect.top) / Math.max(1, rect.height)) * this.canvas.height;
    return [(px - this.offsetX) / this.scale, (py - this.offsetY) / this.scale];
  }

  /** Art pixels per CSS pixel, for turning a finger's size into the yard's units. */
  private artPerCss(): number {
    const rect = this.canvas.getBoundingClientRect();
    return this.canvas.width / Math.max(1, rect.width) / this.scale;
  }

  /**
   * The keepsake a press means. A hit on the art itself wins (front-most, the
   * one drawn last). Otherwise each keepsake answers to a target at least
   * `reach` CSS px square around its middle (44 for a finger, 24 for a mouse:
   * WCAG 2.5.5 and 2.5.8), and where two targets overlap the nearer middle
   * wins, so a near miss still picks the one you aimed at.
   */
  private keepsakeAt(x: number, y: number, reach = 24): Keepsake | undefined {
    const front = [...this.keepsakes].sort((a, b) => b.y + rows(b.grid) - (a.y + rows(a.grid)));
    const direct = front.find((keepsake) => x >= keepsake.x && x <= keepsake.x + cols(keepsake.grid) && y >= keepsake.y && y <= keepsake.y + rows(keepsake.grid));
    if (direct) return direct;
    const half = (reach * this.artPerCss()) / 2;
    let best: Keepsake | undefined;
    let bestDistance = Infinity;
    for (const keepsake of front) {
      const cx = keepsake.x + cols(keepsake.grid) / 2;
      const cy = keepsake.y + rows(keepsake.grid) / 2;
      const hx = Math.max(half, cols(keepsake.grid) / 2);
      const hy = Math.max(half, rows(keepsake.grid) / 2);
      if (Math.abs(x - cx) > hx || Math.abs(y - cy) > hy) continue;
      const distance = Math.hypot(x - cx, y - cy);
      if (distance < bestDistance) {
        best = keepsake;
        bestDistance = distance;
      }
    }
    return best;
  }

  private pointerDown(event: PointerEvent): void {
    if (!this.arranging) {
      this.tap(event);
      return;
    }
    const [x, y] = this.artPoint(event);
    const finger = event.pointerType !== 'mouse';
    const hit = this.keepsakeAt(x, y, finger ? 44 : 24);
    if (!hit) return;
    event.preventDefault();
    this.canvas.setPointerCapture(event.pointerId);
    this.selected = hit;
    this.hovered = hit;
    // Picked up: it comes to the front of its row while it moves. Under a
    // finger it rides just above the fingertip, so the finger never hides
    // what you're placing; a mouse holds it where it was grabbed.
    this.drag = { keepsake: hit, dx: x - hit.x, dy: y - hit.y, pointer: event.pointerId, moved: false, lift: finger, startX: x, startY: y };
    this.draw(performance.now());
  }

  private pointerMove(event: PointerEvent): void {
    const drag = this.drag;
    if (this.arranging && !drag) {
      const [x, y] = this.artPoint(event);
      const hovered = this.keepsakeAt(x, y, event.pointerType === 'mouse' ? 24 : 44);
      if (hovered !== this.hovered) {
        this.hovered = hovered;
        this.canvas.style.cursor = hovered ? 'grab' : '';
        if (!this.running) this.draw(performance.now());
      }
    }
    if (!drag || event.pointerId !== drag.pointer) return;
    const [x, y] = this.artPoint(event);
    // Once a finger really starts to drag, the keepsake hops up to ride just
    // above the fingertip. A tap that doesn't move leaves it where it stood.
    if (drag.lift) {
      const slop = DRAG_SLOP_CSS * this.artPerCss();
      if (Math.hypot(x - drag.startX, y - drag.startY) < slop) return;
      drag.lift = false;
      drag.dx = cols(drag.keepsake.grid) / 2;
      drag.dy = rows(drag.keepsake.grid) + LIFT_CSS * this.artPerCss();
    }
    const spot = this.fit(drag.keepsake, x - drag.dx, y - drag.dy);
    if (spot.x === drag.keepsake.x && spot.y === drag.keepsake.y) return;
    drag.keepsake.x = spot.x;
    drag.keepsake.y = spot.y;
    drag.moved = true;
    if (!this.running) this.draw(performance.now());
  }

  private pointerUp(event: PointerEvent): void {
    const drag = this.drag;
    if (!drag || event.pointerId !== drag.pointer) return;
    this.drag = undefined;
    if (drag.moved && !reducedMotion()) this.settling = { seed: drag.keepsake.seed, start: performance.now() };
    if (drag.moved) this.events.onMove?.(drag.keepsake);
    else this.events.onSelect?.(drag.keepsake);
    this.draw(performance.now());
  }

  /** Arrow keys nudge the picked keepsake; Enter or Space picks the next one. */
  private key(event: KeyboardEvent): void {
    if (!this.arranging || this.keepsakes.length === 0) return;
    const moves: Record<string, [number, number]> = {
      ArrowLeft: [-ARRANGE_STEP, 0],
      ArrowRight: [ARRANGE_STEP, 0],
      ArrowUp: [0, -ARRANGE_STEP],
      ArrowDown: [0, ARRANGE_STEP],
    };
    const move = moves[event.key];
    if (move && this.selected) {
      event.preventDefault();
      const spot = this.fit(this.selected, this.selected.x + move[0], this.selected.y + move[1]);
      this.selected.x = spot.x;
      this.selected.y = spot.y;
      this.events.onMove?.(this.selected);
    } else if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      const index = this.selected ? this.keepsakes.indexOf(this.selected) : -1;
      this.selected = this.keepsakes[(index + 1) % this.keepsakes.length];
      if (this.selected) this.events.onSelect?.(this.selected);
    } else return;
    this.draw(performance.now());
  }

  /** Keep a keepsake fully inside the yard. */
  private fit(keepsake: Keepsake, x: number, y: number): { x: number; y: number } {
    const spot = clampSpot(x, y);
    return { x: Math.min(spot.x, WORLD_WIDTH - cols(keepsake.grid)), y: Math.min(spot.y, WORLD_HEIGHT - rows(keepsake.grid)) };
  }

  /** Replace who lives here and which keepsakes stand around. */
  set(friends: readonly Friend[], visited: readonly Place[], level = 0): void {
    this.visited = visited;
    this.level = level;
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

  /**
   * Match the canvas to its on-screen size. With `--home-fit: fill` (the yard
   * in the big window), the canvas fills its frame whatever its shape: the
   * whole yard shows, the meadow carries on around it, and friends wander
   * out into it.
   */
  private resize(): void {
    const cssWidth = this.canvas.clientWidth || WORLD_WIDTH * 2;
    const ratio = window.devicePixelRatio || 1;
    const width = Math.round(cssWidth * ratio);
    const fill = getComputedStyle(this.canvas).getPropertyValue('--home-fit').trim() === 'fill' && this.canvas.clientHeight > 0;
    let height: number;
    let scale: number;
    if (fill) {
      height = Math.round(this.canvas.clientHeight * ratio);
      // `--home-cols` lets a narrow frame come closer to the stump, showing
      // fewer art columns, but never so close that a keepsake is cut off.
      const asked = Number.parseFloat(getComputedStyle(this.canvas).getPropertyValue('--home-cols')) || WORLD_WIDTH;
      const needed = this.keepsakes.reduce((widest, keepsake) => Math.max(widest, 2 * Math.max(WORLD_WIDTH / 2 - keepsake.x, keepsake.x + cols(keepsake.grid) - WORLD_WIDTH / 2) + 4), 0);
      const shown = Math.min(WORLD_WIDTH, Math.max(asked, needed));
      scale = Math.min(width / shown, height / WORLD_HEIGHT);
    } else {
      scale = width / WORLD_WIDTH;
      height = Math.round(WORLD_HEIGHT * scale);
    }
    // Extra room goes a little more below the stump than above it, where
    // friends and the path have space to spread out.
    const spareX = width - WORLD_WIDTH * scale;
    const spareY = height - WORLD_HEIGHT * scale;
    // Centred on the stump; a negative offset crops the yard's far edges.
    const offsetX = Math.round(spareX / 2);
    const offsetY = Math.round(spareY * 0.4);
    if (this.canvas.width !== width || this.canvas.height !== height || this.scale !== scale) {
      this.canvas.width = width;
      this.canvas.height = height;
      this.sprites.clear();
      this.ground = undefined;
    }
    this.scale = scale;
    this.offsetX = offsetX;
    this.offsetY = offsetY;
    const extraLeft = offsetX / scale;
    const extraTop = offsetY / scale;
    const extraBottom = (height - offsetY) / scale - WORLD_HEIGHT;
    // Wider than the yard: wander out a little. Narrower: stay in view.
    const side = extraLeft >= 0 ? extraLeft * ROAM_SHARE : extraLeft - 2;
    this.bounds = {
      left: Math.round(YARD.left - side),
      right: Math.round(YARD.right + side),
      top: Math.round(YARD.top - extraTop * 0.2),
      bottom: Math.round(YARD.bottom + extraBottom * ROAM_SHARE),
    };
    if (!this.ground) {
      const [ground, groundCtx] = layer(width, height);
      const meadow = PLACES[0];
      if (meadow && (spareX > 0 || spareY > 0)) {
        const left = -Math.ceil(offsetX / scale) - 1;
        const top = -Math.ceil(offsetY / scale) - 1;
        const cols = Math.ceil(width / scale) + 2;
        const rows = Math.ceil(height / scale) + 2;
        groundCtx.save();
        groundCtx.translate(offsetX, offsetY);
        drawGrid(groundCtx, buildBackdrop('home', meadow, left, top, cols, rows), left, top, { scale });
        groundCtx.restore();
      }
      groundCtx.save();
      groundCtx.translate(offsetX, offsetY);
      drawGrid(groundCtx, buildHome(this.visited, this.level), 0, 0, { scale });
      groundCtx.restore();
      this.ground = ground;
    }
    this.draw(performance.now());
  }

  private keepsakeSprite(keepsake: Keepsake): HTMLCanvasElement {
    const key = `gift:${keepsake.seed}:${keepsake.gift}`;
    const cached = this.sprites.get(key);
    if (cached) return cached;
    const [canvas, ctx] = layer(Math.ceil(cols(keepsake.grid) * this.scale), Math.ceil(rows(keepsake.grid) * this.scale));
    // Keepsakes are a touch quieter than friends, so the friends read first.
    ctx.filter = 'saturate(0.7) brightness(0.97)';
    drawGrid(ctx, keepsake.grid, 0, 0, { scale: this.scale });
    this.sprites.set(key, canvas);
    return canvas;
  }

  private sprite(friend: Friend, expression: Expression, flip: boolean): HTMLCanvasElement {
    const key = `${friend.seed}:${friend.wear ?? ''}:${expression}:${flip ? 'l' : 'r'}`;
    const cached = this.sprites.get(key);
    if (cached) return cached;
    const size = Math.round(CREATURE_SIZE * this.scale);
    const [canvas, ctx] = layer(size, size);
    if (flip) {
      ctx.translate(size, 0);
      ctx.scale(-1, 1);
    }
    drawGrid(ctx, dressedGrid(friend.creature, expression, friend.wear), 0, 0, { scale: this.scale });
    this.sprites.set(key, canvas);
    return canvas;
  }

  private tap(event: PointerEvent): void {
    const [artX, artY] = this.artPoint(event);
    // Front-most friend first: the one drawn last is lowest on screen.
    const hit = [...this.walkers]
      .sort((a, b) => b.y - a.y)
      .find((walker) => artX >= walker.x + 4 && artX <= walker.x + CREATURE_SIZE - 4 && artY >= walker.y + 4 && artY <= walker.y + CREATURE_SIZE);
    if (!hit) return;
    hit.cheerUntil = performance.now() + CHEER_MS;
    hit.restUntil = hit.cheerUntil;
    this.events.onTap(hit.friend);
    if (!this.running) this.draw(performance.now());
  }

  /** Of a few random spots, the one farthest from everyone else, so friends don't pile up. */
  private roomyTarget(walker: Walker): [number, number] {
    let best: [number, number] = [walker.x, walker.y];
    let bestRoom = -1;
    for (let attempt = 0; attempt < 12; attempt += 1) {
      const { left, right, top, bottom } = this.bounds;
      const x = Math.round(left + this.random() * (right - left));
      const y = Math.round(top + this.random() * (bottom - top));
      if (onStump(x, y)) continue;
      const room = Math.min(
        Infinity,
        ...this.walkers
          .filter((other) => other !== walker)
          .flatMap((other) => [Math.hypot(other.targetX - x, (other.targetY - y) * 1.6), Math.hypot(other.x - x, (other.y - y) * 1.6)])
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
    if (!reducedMotion() && !this.arranging && now - this.lastStep > STEP_MS) {
      this.lastStep = now;
      this.step(now);
    }
    this.draw(now);
    requestAnimationFrame((time) => this.frame(time));
  }

  private draw(now: number): void {
    const { ctx, scale } = this;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
    if (this.ground) ctx.drawImage(this.ground, 0, 0);
    // Everything else is placed in yard art pixels from the yard's corner.
    ctx.translate(this.offsetX, this.offsetY);
    const still = reducedMotion();
    // Friends and keepsakes share one depth order: whatever stands lower is in front.
    const scenery = [
      ...this.keepsakes.map((keepsake) => ({ bottom: keepsake.y + rows(keepsake.grid), keepsake })),
      ...this.walkers.map((walker) => ({ bottom: walker.y + CREATURE_SIZE, walker })),
    ].sort((a, b) => a.bottom - b.bottom);
    for (const item of scenery) {
      if ('keepsake' in item) {
        this.drawKeepsake(item.keepsake, now, still);
        continue;
      }
      const { walker } = item;
      const cheering = now < walker.cheerUntil;
      const moving = now >= walker.restUntil && (walker.x !== walker.targetX || walker.y !== walker.targetY);
      // Friends are always a little alive: a quick step while walking, a slow
      // breath while resting. Keepsakes never move.
      const bob = still
        ? 0
        : cheering
          ? -Math.abs(Math.round(Math.sin(now / 90) * 3))
          : moving
            ? Math.floor(now / 260 + walker.phase * 4) % 2
              ? -1
              : 0
            : Math.floor(now / 700 + walker.phase * 5) % 2
              ? -1
              : 0;
      const blink = !cheering && Math.floor(now / 3000 + walker.phase * 7) % 7 === 0 && now % 3000 < 160;
      const expression: Expression = cheering ? 'loves' : blink ? 'blink' : 'idle';
      const image = this.sprite(walker.friend, expression, walker.facingLeft);
      // A soft shadow keeps friends grounded.
      ctx.fillStyle = 'rgb(0 0 0 / 0.24)';
      ctx.beginPath();
      ctx.ellipse((walker.x + CREATURE_SIZE / 2) * scale, (walker.y + CREATURE_SIZE - 2) * scale, 11 * scale, 3 * scale, 0, 0, Math.PI * 2);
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

  private drawKeepsake(keepsake: Keepsake, now: number, still: boolean): void {
    const { ctx, scale } = this;
    const width = cols(keepsake.grid);
    const height = rows(keepsake.grid);
    // Dropping in: it falls from above, lands, bounces once and puffs a little dust.
    const drop = this.dropping?.seed === keepsake.seed ? (now - this.dropping.start) / DROP_MS : 1;
    if (drop >= 1 && this.dropping?.seed === keepsake.seed) this.dropping = undefined;
    const fall = drop < 0.55 ? -Math.round(36 * (1 - (drop / 0.55) ** 2)) : drop < 1 ? -Math.round(Math.sin(((drop - 0.55) / 0.45) * Math.PI) * 4) : 0;
    // A just-picked gift drops in with a little hop.
    const welcome = drop >= 1 && keepsake.isNew && now < this.welcomeUntil && !still ? Math.round(Math.abs(Math.sin(((this.welcomeUntil - now) / WELCOME_MS) * Math.PI * 3)) * -4) : 0;
    // Lifted while dragged: it rises and its shadow stays on the ground, smaller.
    const held = this.drag?.keepsake === keepsake;
    const lifted = held ? -4 : 0;
    // Set down: a quick squash, wide and low, then back.
    const settle = this.settling?.seed === keepsake.seed ? (now - this.settling.start) / SETTLE_MS : 1;
    if (settle >= 1 && this.settling?.seed === keepsake.seed) this.settling = undefined;
    const squash = settle < 0.5 ? 0.14 : settle < 1 ? 0.06 : 0;
    const shadow = fall < -8 || held ? 0.6 : 1;
    ctx.fillStyle = `rgb(0 0 0 / ${held ? 0.1 : 0.16})`;
    ctx.beginPath();
    ctx.ellipse((keepsake.x + width / 2) * scale, (keepsake.y + height - 1.5) * scale, (width / 2 - 1) * shadow * scale, 2 * scale, 0, 0, Math.PI * 2);
    ctx.fill();
    const sprite = this.keepsakeSprite(keepsake);
    const drawWidth = Math.round(sprite.width * (1 + squash));
    const drawHeight = Math.round(sprite.height * (1 - squash));
    const left = Math.round(keepsake.x * scale - (drawWidth - sprite.width) / 2);
    const top = Math.round((keepsake.y + welcome + lifted + fall) * scale + (sprite.height - drawHeight));
    ctx.drawImage(sprite, left, top, drawWidth, drawHeight);
    // Dust on landing and on setting down.
    const dust = drop >= 0.55 && drop < 1 ? (drop - 0.55) / 0.45 : settle < 1 ? settle : -1;
    if (dust >= 0) {
      ctx.globalAlpha = 1 - dust;
      ctx.fillStyle = DUST;
      const baseY = keepsake.y + height - 2;
      for (const side of [-1, 1]) {
        for (let puff = 0; puff < 3; puff += 1) {
          const x = keepsake.x + width / 2 + side * (width / 2 + Math.round(dust * 6) + puff * 2);
          const y = baseY - puff - Math.round(dust * 2);
          ctx.fillRect(Math.round(x * scale), Math.round(y * scale), Math.ceil(scale * (puff === 0 ? 2 : 1)), Math.ceil(scale * (puff === 0 ? 2 : 1)));
        }
      }
      ctx.globalAlpha = 1;
    }
    if (!this.arranging) return;
    // Arranging: the picked keepsake gets a solid frame; others stay quiet
    // (a dashed frame only under the pointer or while dragged).
    const picked = keepsake === this.selected;
    if (keepsake.seed === this.highlighted && !held) {
      // The guide's keepsake: a warm ring that breathes in pixel steps.
      const pulse = still ? 2 : [1, 2, 3, 2][Math.floor(now / 220) % 4] ?? 2;
      ctx.save();
      ctx.strokeStyle = '#e8443a';
      ctx.lineWidth = Math.max(3, Math.round(scale * 1.5));
      ctx.strokeRect(
        Math.round((keepsake.x - 1 - pulse) * scale),
        Math.round((keepsake.y - 1 - pulse + lifted + fall) * scale),
        Math.round((width + 2 + pulse * 2) * scale),
        Math.round((height + 2 + pulse * 2) * scale)
      );
      // And a red arrow bobbing just above it, so it is found at a glance.
      const bob = still ? 0 : [0, 1, 2, 1][Math.floor(now / 180) % 4] ?? 0;
      const ax = Math.round(keepsake.x + width / 2);
      // Small yards (phones) draw it twice as big so it still reads.
      const k = scale < 3 ? 2 : 1;
      const ay = keepsake.y + lifted + fall - 4 - pulse - bob;
      const px = (x: number, y: number) => ctx.fillRect(Math.round((ax + x * k) * scale), Math.round((ay + y * k) * scale), Math.ceil(scale * k), Math.ceil(scale * k));
      ctx.fillStyle = '#1d1a24';
      for (const [x, y] of ARROW_OUTLINE) px(x, y);
      ctx.fillStyle = '#e8443a';
      for (const [x, y] of ARROW_FILL) px(x, y);
      ctx.restore();
    }
    if (!picked && this.hovered !== keepsake && !held) return;
    ctx.save();
    ctx.strokeStyle = picked ? '#fffaf0' : '#1d1a24';
    ctx.lineWidth = Math.max(1, Math.round(scale / 2));
    ctx.setLineDash(picked ? [] : [scale * 2, scale * 2]);
    if (picked) {
      // The picked one: ink first, light on top, so it reads on any ground.
      ctx.strokeStyle = '#1d1a24';
      ctx.lineWidth = Math.max(2, Math.round(scale));
      ctx.strokeRect(Math.round((keepsake.x - 1) * scale), Math.round((keepsake.y - 1 + lifted + fall) * scale), Math.round((width + 2) * scale), Math.round((height + 2) * scale));
      ctx.strokeStyle = '#fffaf0';
      ctx.lineWidth = Math.max(1, Math.round(scale / 2));
    }
    ctx.strokeRect(Math.round((keepsake.x - 1) * scale) + 0.5, Math.round((keepsake.y - 1 + lifted + fall) * scale) + 0.5, Math.round((width + 2) * scale), Math.round((height + 2) * scale));
    ctx.restore();
  }
}

/** A small down arrow, 7 wide and 6 tall, its tip at (0, 0); ink outline, red fill. */
const ARROW_FILL: readonly (readonly [number, number])[] = [
  [-2, -5], [-1, -5], [0, -5], [1, -5], [2, -5],
  [-1, -4], [0, -4], [1, -4],
  [-1, -3], [0, -3], [1, -3],
  [0, -2],
];
const ARROW_OUTLINE: readonly (readonly [number, number])[] = [
  [-3, -6], [-2, -6], [-1, -6], [0, -6], [1, -6], [2, -6], [3, -6],
  [-3, -5], [3, -5],
  [-2, -4], [2, -4],
  [-2, -3], [2, -3],
  [-1, -2], [1, -2],
  [0, -1],
];

/** A keepsake's size in art pixels (its grid may be drawn finer). */
function cols(grid: Grid): number {
  return artWidth(grid);
}

function rows(grid: Grid): number {
  return artHeight(grid);
}
