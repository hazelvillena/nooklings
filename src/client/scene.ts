import { createRandom, hashString, LURES, type Day, type Hedge, type Lure, type Reaction } from '../shared/nooklings';
import { CREATURE_SIZE, creatureGrid, drawGrid, emptyGrid, INK, lureGrid, outline, silhouette, type Expression, type Grid } from './pixels';
import { buildBackdrop, buildWorld, HOLE, HOLE_BOTTOM, WORLD_HEIGHT, WORLD_WIDTH, type World } from './world';
import { haptic, motion, wait } from './design/motion';

/**
 * The animated scene: today's place, the hideout, lures other players
 * dropped, and the nookling peeking out of its hole.
 *
 * Art is WORLD_WIDTH x WORLD_HEIGHT art pixels. The canvas is sized in real
 * device pixels and each art pixel is drawn with rounded edges, so the scene
 * fills any width and stays sharp on high-density screens. Static layers are
 * cached in offscreen canvases; only the nookling and effects redraw per frame.
 */
const MAX_DROPPED_LURES = 9;
/** Narrowest slice of the world a cropped (phone) scene may show, in art pixels. */
const MIN_COLS = 120;
/** How long the nookling's hop, wiggle or duck lasts after each reaction. */
const JOLT_MS = 420;
/** Half-width around the hole that dropped lures keep clear of, in art pixels. */
const NOOK_CLEAR = 28;
/** Warm glow for eyes watching from a dark hole. */
const EYE_GLINT = '#ffe27a';
/** The row a nookling's eyes sit on, in its 32x32 sprite (see drawFace). */
const EYE_ROW = 18;

type Bubble = { reaction: Reaction; until: number };
type Flying = { lure: Lure; start: number; duration: number };
type Sparkle = { x: number; y: number; phase: number };
/** Small living details that make a place feel inhabited. */
type Critter = 'butterfly' | 'firefly' | 'leaf' | 'mote';
type Ambient = { kind: Critter; x: number; y: number; phase: number; speed: number; color: string };

const AMBIENT_BY_PLACE: Record<string, Critter> = {
  Meadow: 'butterfly',
  'Berry thicket': 'butterfly',
  Riverbank: 'butterfly',
  'Mushroom grove': 'firefly',
  'Paddy at dusk': 'firefly',
  'Lantern hollow': 'firefly',
  'Crystal hollow': 'firefly',
  'Mossy ruins': 'firefly',
  'Autumn lane': 'leaf',
  'Birch wood': 'leaf',
};
const BUTTERFLY_COLORS = ['#fffaf0', '#ffd23f', '#ff9db2', '#a9d8ff'];
const LEAF_COLORS = ['#e8843a', '#d65a2c', '#f0b43c'];

const BUBBLES: Record<Reaction, { art: string[]; color: string }> = {
  loves: { color: '#ff5a5f', art: ['.xx.xx.', 'xxxxxxx', 'xxxxxxx', '.xxxxx.', '..xxx..', '...x...'] },
  curious: { color: '#ffd23f', art: ['.xxx.', 'x...x', '...x.', '..x..', '.....', '..x..'] },
  ignores: { color: '#f3efe2', art: ['xxxx.....', '..x......', '.x..xxx..', 'xxxx..x..', '.....x...', '....xxx..'] },
  hush: { color: '#f3efe2', art: ['...', '.x.', '...'] },
};

function artGrid(art: string[], color: string): Grid {
  const grid = emptyGrid((art[0] ?? '').length + 2, art.length + 2);
  art.forEach((line, y) => {
    for (let x = 0; x < line.length; x += 1) if (line[x] === 'x') (grid[y + 1] ?? [])[x + 1] = color;
  });
  return outline(grid);
}

const HEART = artGrid(BUBBLES.loves.art, BUBBLES.loves.color);
const BUBBLE_GRIDS: Record<Reaction, Grid> = {
  loves: HEART,
  curious: artGrid(BUBBLES.curious.art, BUBBLES.curious.color),
  ignores: artGrid(BUBBLES.ignores.art, BUBBLES.ignores.color),
  hush: artGrid(BUBBLES.hush.art, BUBBLES.hush.color),
};

function layer(width: number, height: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas is not available.');
  return [canvas, ctx];
}

export class Scene {
  private readonly ctx: CanvasRenderingContext2D;
  private readonly world: World;
  private scale = 1;
  /** Where the world's art starts on the canvas, in device pixels (wide screens). */
  private offsetX = 0;
  private offsetY = 0;
  private groundLayer: HTMLCanvasElement | undefined;
  private rimLayer: HTMLCanvasElement | undefined;
  private backdrop: { key: string; grid: Grid; left: number; top: number } | undefined;
  private hedge: Hedge;
  private reveal = 0;
  private skipping = false;
  /** A short body reaction to the last lure: hop, wiggle or duck. */
  private jolt: { reaction: Reaction; start: number } | undefined;
  private targetReveal = 0;
  private befriended = false;
  private hopStart = 0;
  private expression: Expression = 'idle';
  private bubble: Bubble | undefined;
  private flying: Flying | undefined;
  private readonly sparkles: Sparkle[] = [];
  private readonly ambient: Ambient[] = [];
  private readonly creatureCache = new Map<Expression, Grid>();
  private readonly silhouetteCache = new Map<Expression, Grid>();

  constructor(
    private readonly canvas: HTMLCanvasElement,
    private readonly seed: string,
    private readonly day: Day,
    hedge: Hedge
  ) {
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('Canvas is not available.');
    this.ctx = ctx;
    this.hedge = hedge;
    this.world = buildWorld(seed, day.place, day.hideout);
    const rare = day.creature.rarity === 'rare' || day.creature.rarity === 'legendary';
    const random = createRandom(hashString(`sparkle:${seed}`));
    for (let index = 0; index < (rare ? 7 : 0); index += 1) {
      this.sparkles.push({ x: random() * 40 - 4, y: random() * 30 - 6, phase: random() });
    }
    const kind = AMBIENT_BY_PLACE[day.place.name] ?? 'mote';
    const life = createRandom(hashString(`ambient:${seed}`));
    const count = kind === 'firefly' ? 9 : kind === 'mote' ? 7 : 4;
    for (let index = 0; index < count; index += 1) {
      const palette = kind === 'butterfly' ? BUTTERFLY_COLORS : kind === 'leaf' ? LEAF_COLORS : ['#fff3a8'];
      this.ambient.push({
        kind,
        x: life(),
        y: life(),
        phase: life(),
        speed: 0.6 + life() * 0.8,
        color: palette[Math.floor(life() * palette.length)] ?? '#fffaf0',
      });
    }
    this.resize();
    new ResizeObserver(() => this.resize()).observe(canvas);
    requestAnimationFrame((time) => this.frame(time));
  }

  /**
   * Match the canvas to its on-screen size in device pixels. When the frame
   * sets `--scene-fit`, the canvas fills the frame: `contain` fits the world's
   * height and continues the place to the sides; `cover` crops the sides.
   */
  resize(): void {
    const ratio = window.devicePixelRatio || 1;
    const cssWidth = this.canvas.clientWidth || WORLD_WIDTH * 2;
    // `--scene-fit` comes from CSS: `contain` (wide screens: the whole world,
    // the place continues around it) or `cover` (phones: crop the sides a
    // little to fill a tall frame).
    const fit = getComputedStyle(this.canvas).getPropertyValue('--scene-fit').trim();
    const fill = (fit === 'contain' || fit === 'cover') && this.canvas.clientHeight > 0;
    const width = Math.round(cssWidth * ratio);
    let height: number;
    if (fill) {
      height = Math.round(this.canvas.clientHeight * ratio);
      const contain = Math.min(width / WORLD_WIDTH, height / WORLD_HEIGHT);
      // Cover crops the sides to fill a tall frame, but never below MIN_COLS
      // across; any height left over shows more of the place above and below.
      const cover = Math.min(Math.max(width / WORLD_WIDTH, height / WORLD_HEIGHT), width / MIN_COLS);
      // `--scene-zoom` brings the camera closer to the nook, so the nookling
      // is the biggest thing on screen; it never shows fewer than
      // MIN_COLS / zoom art pixels across.
      const zoom = Math.max(1, Number.parseFloat(getComputedStyle(this.canvas).getPropertyValue('--scene-zoom')) || 1);
      this.scale = fit === 'cover' ? Math.min(Math.max(contain, cover) * zoom, (width * zoom) / MIN_COLS) : contain;
    } else {
      this.scale = width / WORLD_WIDTH;
      height = Math.round(WORLD_HEIGHT * this.scale);
    }
    this.offsetX = Math.round((width - WORLD_WIDTH * this.scale) / 2);
    this.offsetY = Math.round((height - WORLD_HEIGHT * this.scale) / 2);
    if (this.canvas.width === width && this.canvas.height === height && this.groundLayer) return;
    this.canvas.width = width;
    this.canvas.height = height;
    this.paintStatic();
  }

  setHedge(hedge: Hedge): void {
    this.hedge = hedge;
    this.paintStatic();
  }

  /** 0 = a shadow with shining eyes, 3 = almost fully out. */
  setReveal(level: number, instant = false): void {
    this.targetReveal = level;
    if (instant) this.reveal = level;
  }

  setBefriended(value: boolean): void {
    if (value && !this.befriended) this.hopStart = performance.now();
    this.befriended = value;
    if (value) this.expression = 'loves';
  }

  /** Animate one offer: each lure floats up, then the nookling reacts. */
  async playOffer(offer: Lure[], reactions: Reaction[], onReaction?: (index: number) => void): Promise<void> {
    this.skipping = false;
    for (let index = 0; index < offer.length; index += 1) {
      const lure = offer[index];
      const reaction = reactions[index];
      if (!lure || !reaction) continue;
      if (!this.skipping) this.flying = { lure, start: performance.now(), duration: motion.lureFlight };
      await this.pause(motion.lureFlight);
      this.flying = undefined;
      // A hush gives nothing away: the nookling just keeps watching.
      this.expression = reaction === 'hush' ? 'idle' : reaction;
      this.bubble = { reaction, until: performance.now() + Math.max(motion.reactionHold, 350) };
      if (!motion.reduced) this.jolt = { reaction, start: performance.now() };
      haptic(reaction === 'loves' ? [10, 30, 10] : 6);
      onReaction?.(index);
      await this.pause(motion.reactionHold);
    }
    this.expression = 'idle';
  }

  /** A tap during an offer plays the rest of it at once. */
  skip(): void {
    this.skipping = true;
    this.flying = undefined;
  }

  private async pause(ms: number): Promise<void> {
    const end = performance.now() + ms;
    while (!this.skipping && performance.now() < end) await wait(Math.min(40, end - performance.now()));
  }

  /* Static layers ----------------------------------------------------- */

  private paintStatic(): void {
    const [ground, groundCtx] = layer(this.canvas.width, this.canvas.height);
    this.paintSides(groundCtx);
    groundCtx.translate(this.offsetX, this.offsetY);
    drawGrid(groundCtx, this.world.ground, 0, 0, { scale: this.scale });
    this.paintDroppedLures(groundCtx);
    const [rim, rimCtx] = layer(this.canvas.width, this.canvas.height);
    rimCtx.translate(this.offsetX, this.offsetY);
    drawGrid(rimCtx, this.world.rim, 0, 0, { scale: this.scale });
    this.groundLayer = ground;
    this.rimLayer = rim;
  }

  /** Screens bigger than the world: more of today's place all around it. */
  private paintSides(ctx: CanvasRenderingContext2D): void {
    if (this.offsetX <= 0 && this.offsetY <= 0) return;
    const left = -Math.ceil(Math.max(0, this.offsetX) / this.scale) - 1;
    const top = -Math.ceil(Math.max(0, this.offsetY) / this.scale) - 1;
    const cols = WORLD_WIDTH - 2 * left;
    const rows = WORLD_HEIGHT - 2 * top;
    const key = `${left}:${top}`;
    if (this.backdrop?.key !== key) {
      this.backdrop = { key, left, top, grid: buildBackdrop(this.seed, this.day.place, left, top, cols, rows) };
    }
    ctx.save();
    ctx.translate(this.offsetX, this.offsetY);
    drawGrid(ctx, this.backdrop.grid, left, top, { scale: this.scale });
    ctx.restore();
  }

  /** The more players miss, the more lures lie around the hideout. */
  private paintDroppedLures(ctx: CanvasRenderingContext2D): void {
    const total = LURES.reduce((sum, lure) => sum + this.hedge[lure], 0);
    if (total === 0) return;
    const shown = Math.min(total, MAX_DROPPED_LURES);
    let drawn = 0;
    // Faded, so they read as what earlier visitors left behind, not as buttons.
    ctx.save();
    ctx.globalAlpha = 0.45;
    for (const lure of LURES) {
      const share = Math.round((this.hedge[lure] / total) * shown);
      for (let index = 0; index < share && drawn < shown; index += 1) {
        const random = createRandom(hashString(`${this.seed}:${lure}:${index}`));
        const angle = random() * Math.PI * 2;
        const distance = 34 + random() * 26;
        let x = Math.round(HOLE.x + Math.cos(angle) * distance * 1.5 - 6);
        const y = Math.round(HOLE.y + 8 + Math.sin(angle) * distance * 0.6);
        // Never over the nook or the nookling's head: slide out to the side.
        const overNook = x + 12 > HOLE.x - NOOK_CLEAR && x < HOLE.x + NOOK_CLEAR && y + 12 > HOLE.y - 36 && y < HOLE_BOTTOM + 6;
        if (overNook) x = x + 6 < HOLE.x ? HOLE.x - NOOK_CLEAR - 12 : HOLE.x + NOOK_CLEAR;
        drawGrid(ctx, lureGrid(lure), Math.max(2, Math.min(WORLD_WIDTH - 14, x)), Math.max(14, Math.min(WORLD_HEIGHT - 12, y)), {
          scale: this.scale,
        });
        drawn += 1;
      }
    }
    ctx.restore();
  }

  /* Sprites ----------------------------------------------------------- */

  private creatureFor(expression: Expression): Grid {
    let grid = this.creatureCache.get(expression);
    if (!grid) {
      grid = creatureGrid(this.day.creature, expression);
      this.creatureCache.set(expression, grid);
    }
    return grid;
  }

  private silhouetteFor(expression: Expression): Grid {
    const key: Expression = expression === 'blink' ? 'blink' : 'idle';
    let grid = this.silhouetteCache.get(key);
    if (!grid) {
      grid = silhouette(this.creatureFor(key), this.day.place.hedgeShade);
      if (key === 'idle') {
        // Two eyes shine out of the dark: the pixels that change when it blinks.
        const open = this.creatureFor('idle');
        const shut = this.creatureFor('blink');
        const blinks = (x: number, y: number) => open[y]?.[x] !== shut[y]?.[x] && Boolean(open[y]?.[x]);
        // Sleepy eyes never change when it blinks: light their closed lids instead.
        const sleepy = !open.some((row, y) => row.some((_, x) => blinks(x, y)));
        const lid = (x: number, y: number) => sleepy && y === EYE_ROW && x >= 10 && x <= 22 && open[y]?.[x] === INK;
        grid = grid.map((row, y) => row.map((color, x) => (blinks(x, y) || lid(x, y) ? EYE_GLINT : color)));
      }
      this.silhouetteCache.set(key, grid);
    }
    return grid;
  }

  /* Frame ------------------------------------------------------------- */

  private frame(time: number): void {
    const ctx = this.ctx;
    const s = this.scale;
    this.reveal += (this.targetReveal - this.reveal) * motion.follow;
    const bob = motion.reduced ? 0 : Math.floor(time / motion.bobFrame) % 2;
    const blinking = time % 3800 < 140;

    ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
    if (this.groundLayer) ctx.drawImage(this.groundLayer, 0, 0);
    // Sprites are placed in world art pixels; the layers already include the offset.
    ctx.setTransform(1, 0, 0, 1, this.offsetX, this.offsetY);
    const rimAt = [-this.offsetX, -this.offsetY] as const;

    const expression: Expression = this.expression === 'idle' && blinking ? 'blink' : this.expression;
    const sprite = this.creatureFor(expression);
    const left = HOLE.x - CREATURE_SIZE / 2;

    let headTop: number;
    if (this.befriended) {
      const t = motion.hop ? Math.min(1, (time - this.hopStart) / motion.hop) : 1;
      const arc = Math.sin(t * Math.PI) * 16;
      const landY = HOLE_BOTTOM + 8;
      const startY = HOLE_BOTTOM - 28;
      const y = Math.round(startY + (landY - startY) * t - arc) + (t >= 1 ? bob : 0);
      if (this.rimLayer) ctx.drawImage(this.rimLayer, ...rimAt);
      this.drawShadow(left + 6, landY + 31, 20);
      drawGrid(ctx, sprite, left, y, { scale: s });
      headTop = y;
    } else {
      const visible = 26 + this.reveal * 2;
      const [joltX, joltY] = this.joltOffset(time);
      const top = Math.round(HOLE_BOTTOM - visible) + bob + joltY;
      const shown = this.reveal < 0.5 ? this.silhouetteFor(expression) : sprite;
      drawGrid(ctx, shown, left + joltX, top, { clipBottom: HOLE_BOTTOM + 1, scale: s });
      if (this.rimLayer) ctx.drawImage(this.rimLayer, ...rimAt);
      headTop = top;
    }

    this.paintAmbient(time);

    // Rare nooklings twinkle once you can see their colors.
    if (this.sparkles.length && (this.befriended || this.reveal >= 0.5)) {
      ctx.fillStyle = this.day.creature.rarity === 'legendary' ? '#ffd23f' : '#fffaf0';
      for (const sparkle of this.sparkles) {
        if ((time / 900 + sparkle.phase) % 1 >= 0.5) continue;
        const x = Math.round(left + sparkle.x);
        const y = Math.round(headTop + sparkle.y);
        for (const [dx, dy] of [[0, 0], [-1, 0], [1, 0], [0, -1], [0, 1]]) {
          ctx.fillRect(Math.round((x + (dx ?? 0)) * s), Math.round((y + (dy ?? 0)) * s), Math.ceil(s), Math.ceil(s));
        }
      }
    }

    if (this.flying) {
      const t = Math.min(1, (time - this.flying.start) / Math.max(1, this.flying.duration));
      const fromY = WORLD_HEIGHT - 10;
      const toY = headTop + 12;
      const y = Math.round(fromY + (toY - fromY) * t - Math.sin(t * Math.PI) * 12);
      drawGrid(ctx, lureGrid(this.flying.lure), HOLE.x - 6 + Math.round((1 - t) * 22), y, { scale: s });
    }

    if (this.bubble && time < this.bubble.until) {
      const lift = Math.floor((this.bubble.until - time) / 120) % 2;
      drawGrid(ctx, BUBBLE_GRIDS[this.bubble.reaction], HOLE.x + 11, headTop - 7 - lift, { scale: s });
    } else {
      this.bubble = undefined;
    }

    if (this.befriended) {
      for (let index = 0; index < 5; index += 1) {
        const phase = (((time / 1500 + index / 5) % 1) + 1) % 1;
        const x = HOLE.x - 30 + index * 14 + Math.round(Math.sin(phase * 6 + index) * 2);
        const y = Math.round(headTop + 6 - phase * 24);
        drawGrid(ctx, HEART, x, y, { scale: s });
      }
    }

    ctx.setTransform(1, 0, 0, 1, 0, 0);
    requestAnimationFrame((next) => this.frame(next));
  }

  /**
   * Butterflies, fireflies, falling leaves or drifting motes, in the part
   * of the place that is on screen, kept clear of the nook.
   */
  private paintAmbient(time: number): void {
    if (motion.reduced || !this.ambient.length) return;
    const ctx = this.ctx;
    const s = this.scale;
    const x0 = -this.offsetX / s;
    const y0 = -this.offsetY / s;
    const w = this.canvas.width / s;
    const h = this.canvas.height / s;
    const px = (x: number, y: number) => ctx.fillRect(Math.round(x) * s, Math.round(y) * s, Math.ceil(s), Math.ceil(s));
    for (const critter of this.ambient) {
      const t = time / 1000;
      let x: number;
      let y: number;
      if (critter.kind === 'leaf') {
        const fall = (t * 0.06 * critter.speed + critter.phase) % 1;
        x = x0 + critter.x * w + Math.sin(t * 1.3 + critter.phase * 9) * 6;
        y = y0 - 4 + fall * (h + 8);
      } else {
        const drift = critter.kind === 'mote' ? 0.02 : 0.035;
        x = x0 + (((critter.x + t * drift * critter.speed) % 1) + 1) % 1 * w;
        y = y0 + critter.y * h * 0.9 + Math.sin(t * (critter.kind === 'butterfly' ? 2.2 : 0.9) * critter.speed + critter.phase * 7) * 6;
      }
      // Never over the nook, where the nookling's reactions play.
      if (Math.abs(x - HOLE.x) < 30 && y > HOLE.y - 40 && y < HOLE_BOTTOM + 10) continue;
      if (critter.kind === 'firefly') {
        const glow = (Math.sin(t * 2 * critter.speed + critter.phase * 6) + 1) / 2;
        if (glow < 0.35) continue;
        ctx.globalAlpha = glow;
        ctx.fillStyle = critter.color;
        px(x, y);
        ctx.globalAlpha = glow * 0.35;
        for (const [dx, dy] of [[-1, 0], [1, 0], [0, -1], [0, 1]] as const) px(x + dx, y + dy);
        ctx.globalAlpha = 1;
      } else if (critter.kind === 'butterfly') {
        const open = Math.floor(time / 140 + critter.phase * 10) % 2 === 0;
        ctx.fillStyle = INK;
        px(x, y);
        ctx.fillStyle = critter.color;
        if (open) {
          px(x - 1, y - 1);
          px(x + 1, y - 1);
          px(x - 1, y);
          px(x + 1, y);
        } else {
          px(x - 1, y - 1);
          px(x + 1, y - 1);
        }
      } else if (critter.kind === 'leaf') {
        ctx.fillStyle = critter.color;
        px(x, y);
        px(x + 1, y);
        px(x + (Math.floor(time / 300 + critter.phase * 5) % 2), y + 1);
      } else {
        ctx.globalAlpha = 0.55;
        ctx.fillStyle = critter.color;
        px(x, y);
        ctx.globalAlpha = 1;
      }
    }
  }

  /** Hop up for a heart, wiggle for a wrong spot, duck down for not wanted. */
  private joltOffset(time: number): [number, number] {
    if (!this.jolt) return [0, 0];
    const t = (time - this.jolt.start) / JOLT_MS;
    if (t >= 1) {
      this.jolt = undefined;
      return [0, 0];
    }
    const arc = Math.sin(t * Math.PI);
    if (this.jolt.reaction === 'loves') return [0, -Math.round(arc * 5)];
    if (this.jolt.reaction === 'curious') return [Math.round(Math.sin(t * Math.PI * 4) * 2), 0];
    return [0, Math.round(arc * 7)];
  }

  private drawShadow(x: number, y: number, width: number): void {
    const s = this.scale;
    this.ctx.fillStyle = `${INK}33`;
    this.ctx.fillRect(Math.round(x * s), Math.round(y * s), Math.round(width * s), Math.round(2 * s));
  }
}
