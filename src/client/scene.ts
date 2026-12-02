import { createRandom, hashString, LURES, type Creature, type Hedge, type Lure, type Place, type Reaction } from '../shared/nooklings';
import { CREATURE_SIZE, creatureGrid, drawGrid, emptyGrid, INK, lureGrid, outline, silhouette, type Expression, type Grid } from './pixels';
import { haptic, motion, wait } from './design/motion';

/**
 * The pixel scene at the top of the game: today's place, the hedge, the lures
 * other players dropped, and the nookling peeking out. It is drawn at a small
 * logical size and scaled up in whole steps so pixels stay square.
 */
export const SCENE_WIDTH = 160;
export const SCENE_HEIGHT = 112;

/** The nook: a dark hollow in the hedge where the nookling hides. */
const NOOK = { x: SCENE_WIDTH / 2, y: 50, rx: 19, ry: 15 };
const CLIP_LINE = NOOK.y + NOOK.ry - 1;
const CENTER_X = SCENE_WIDTH / 2;
const MAX_DROPPED_LURES = 12;

type Clump = { x: number; y: number; r: number };
type Bubble = { reaction: Reaction; until: number };
type Flying = { lure: Lure; start: number; duration: number };

const BUBBLES: Record<Reaction, { art: string[]; color: string }> = {
  loves: { color: '#ff5d8f', art: ['.xx.xx.', 'xxxxxxx', 'xxxxxxx', '.xxxxx.', '..xxx..', '...x...'] },
  curious: { color: '#ffd23f', art: ['.xxx.', 'x...x', '...x.', '..x..', '.....', '..x..'] },
  ignores: { color: '#f3efe2', art: ['xxxx.....', '..x......', '.x..xxx..', 'xxxx..x..', '.....x...', '....xxx..'] },
};

function artGrid(art: string[], color: string): Grid {
  const grid = emptyGrid((art[0] ?? '').length + 2, art.length + 2);
  art.forEach((line, y) => {
    for (let x = 0; x < line.length; x += 1) if (line[x] === 'x') (grid[y + 1] ?? [])[x + 1] = color;
  });
  return outline(grid);
}

export class Scene {
  private readonly ctx: CanvasRenderingContext2D;
  private readonly clumps: Clump[];
  private readonly nook: Grid;
  private readonly rim: Grid;
  private readonly hedgeGrid: Grid;
  private readonly groundGrid: Grid;
  private readonly random: () => number;
  private hedge: Hedge;
  private reveal = 0;
  private targetReveal = 0;
  private befriended = false;
  private hopStart = 0;
  private expression: Expression = 'idle';
  private bubble: Bubble | undefined;
  private flying: Flying | undefined;
  private readonly creatureCache = new Map<Expression, Grid>();
  private readonly silhouetteCache = new Map<Expression, Grid>();

  constructor(
    canvas: HTMLCanvasElement,
    private readonly seed: string,
    private readonly creature: Creature,
    private readonly place: Place,
    hedge: Hedge
  ) {
    canvas.width = SCENE_WIDTH;
    canvas.height = SCENE_HEIGHT;
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('Canvas is not available.');
    this.ctx = ctx;
    this.hedge = hedge;
    this.random = createRandom(hashString(`scene:${seed}`));
    this.clumps = this.makeClumps();
    this.hedgeGrid = this.makeHedge();
    [this.nook, this.rim] = this.makeNook();
    this.groundGrid = this.makeGround();
    requestAnimationFrame((time) => this.frame(time));
  }

  setHedge(hedge: Hedge): void {
    this.hedge = hedge;
  }

  /** 0 = only eyes in the leaves, 3 = fully peeking out. */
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
  async playOffer(offer: Lure[], reactions: Reaction[]): Promise<void> {
    for (let index = 0; index < offer.length; index += 1) {
      const lure = offer[index];
      const reaction = reactions[index];
      if (!lure || !reaction) continue;
      this.flying = { lure, start: performance.now(), duration: motion.lureFlight };
      await wait(motion.lureFlight + 20);
      this.flying = undefined;
      this.expression = reaction;
      this.bubble = { reaction, until: performance.now() + Math.max(motion.reactionHold, 400) };
      if (reaction === 'loves') haptic([10, 40, 10]);
      await wait(motion.reactionHold + 50);
    }
    this.expression = 'idle';
  }

  private makeClumps(): Clump[] {
    const clumps: Clump[] = [];
    for (let index = 0; index < 26; index += 1) {
      clumps.push({
        x: 10 + this.random() * (SCENE_WIDTH - 20),
        y: 40 + this.random() * 30,
        r: 9 + this.random() * 8,
      });
    }
    return clumps.sort((a, b) => a.y - b.y);
  }

  private ellipseInto(grid: Grid, cx: number, cy: number, r: number, color: string): void {
    for (let y = Math.floor(cy - r); y <= Math.ceil(cy + r); y += 1) {
      for (let x = Math.floor(cx - r); x <= Math.ceil(cx + r); x += 1) {
        const row = grid[y];
        if (!row || x < 0 || x >= row.length) continue;
        const dx = x + 0.5 - cx;
        const dy = (y + 0.5 - cy) * 1.15;
        if (dx * dx + dy * dy <= r * r) row[x] = color;
      }
    }
  }

  /** The hedge: overlapping leafy clumps with light tops and shaded bottoms. */
  private makeHedge(): Grid {
    const grid = emptyGrid(SCENE_WIDTH, SCENE_HEIGHT);
    const { hedge, hedgeLight, hedgeShade } = this.place;
    for (const clump of this.clumps) {
      this.ellipseInto(grid, clump.x, clump.y, clump.r, hedgeShade);
      this.ellipseInto(grid, clump.x - 1, clump.y - 1.5, clump.r - 1.5, hedge);
      this.ellipseInto(grid, clump.x - 3, clump.y - 4, clump.r * 0.45, hedgeLight);
    }
    // Leaf texture: little v marks scattered over the hedge.
    for (let index = 0; index < 160; index += 1) {
      const x = Math.floor(this.random() * SCENE_WIDTH);
      const y = Math.floor(this.random() * SCENE_HEIGHT);
      const row = grid[y];
      if (!row?.[x] || !row[x + 2] || !grid[y + 1]?.[x + 1]) continue;
      const mark = row[x] === hedgeLight ? hedge : hedgeShade;
      row[x] = mark;
      row[x + 2] = mark;
      const below = grid[y + 1];
      if (below) below[x + 1] = mark;
    }
    return outline(grid, this.place.outline);
  }

  /**
   * The nook: a dark hollow in the middle of the hedge, and a rim of leaves
   * along its lower edge that the nookling peeks over.
   */
  private makeNook(): [Grid, Grid] {
    const hollow = emptyGrid(SCENE_WIDTH, SCENE_HEIGHT);
    this.ellipseInto(hollow, NOOK.x, NOOK.y, NOOK.rx, this.place.hedgeShade);
    this.ellipseInto(hollow, NOOK.x, NOOK.y + 1, NOOK.rx - 2, this.place.outline);
    const rim = emptyGrid(SCENE_WIDTH, SCENE_HEIGHT);
    for (let step = 0; step <= 10; step += 1) {
      const angle = (step / 10) * Math.PI;
      const x = NOOK.x + Math.cos(angle) * (NOOK.rx - 1);
      const y = NOOK.y + Math.sin(angle) * (NOOK.ry - 1) + 2;
      this.ellipseInto(rim, x, y, 4.2, this.place.hedge);
      this.ellipseInto(rim, x - 1, y - 1.5, 1.8, this.place.hedgeLight);
    }
    return [outline(hollow, this.place.outline), outline(rim, this.place.outline)];
  }

  /** Ground: dotted texture, a winding path and a few flowers. */
  private makeGround(): Grid {
    const grid = emptyGrid(SCENE_WIDTH, SCENE_HEIGHT);
    const { ground, groundDots, path, flower, flowerCenter } = this.place;
    for (let y = 0; y < SCENE_HEIGHT; y += 1) {
      const row = grid[y] ?? [];
      for (let x = 0; x < SCENE_WIDTH; x += 1) row[x] = (x * 7 + y * 13) % 23 === 0 ? groundDots : ground;
    }
    // A path that wanders from the bottom edge up to the hedge.
    for (let y = 60; y < SCENE_HEIGHT; y += 1) {
      const wobble = Math.sin(y / 9) * 10;
      const half = 9 + (y - 60) / 6;
      const row = grid[y] ?? [];
      for (let x = Math.floor(CENTER_X + wobble - half); x <= CENTER_X + wobble + half; x += 1) {
        if (x >= 0 && x < SCENE_WIDTH) row[x] = (x + y) % 11 === 0 ? groundDots : path;
      }
    }
    for (let index = 0; index < 14; index += 1) {
      const x = Math.floor(4 + this.random() * (SCENE_WIDTH - 8));
      const y = Math.floor(8 + this.random() * 22) + (this.random() > 0.5 ? 72 : 0);
      const cells: [number, number, string][] = [
        [0, -1, flower],
        [-1, 0, flower],
        [1, 0, flower],
        [0, 1, flower],
        [0, 0, flowerCenter],
      ];
      for (const [dx, dy, color] of cells) {
        const row = grid[y + dy];
        if (row && x + dx >= 0 && x + dx < SCENE_WIDTH) row[x + dx] = color;
      }
    }
    return grid;
  }

  private creatureFor(expression: Expression): Grid {
    let grid = this.creatureCache.get(expression);
    if (!grid) {
      grid = creatureGrid(this.creature, expression);
      this.creatureCache.set(expression, grid);
    }
    return grid;
  }

  private silhouetteFor(expression: Expression): Grid {
    const key: Expression = expression === 'blink' ? 'blink' : 'idle';
    let grid = this.silhouetteCache.get(key);
    if (!grid) {
      grid = silhouette(this.creatureFor(key), this.place.hedge);
      this.silhouetteCache.set(key, grid);
    }
    return grid;
  }

  /** Dropped lures: the more players miss, the fuller the hedge gets. */
  private drawDroppedLures(): void {
    const total = LURES.reduce((sum, lure) => sum + this.hedge[lure], 0);
    if (total === 0) return;
    const shown = Math.min(total, MAX_DROPPED_LURES);
    let drawn = 0;
    for (const lure of LURES) {
      const share = Math.round((this.hedge[lure] / total) * shown);
      for (let index = 0; index < share && drawn < shown; index += 1) {
        const random = createRandom(hashString(`${this.seed}:${lure}:${index}`));
        const onHedge = random() > 0.35;
        let x = Math.floor(6 + random() * (SCENE_WIDTH - 24));
        const y = onHedge ? Math.floor(30 + random() * 34) : Math.floor(80 + random() * 20);
        // Keep the nook clear so the nookling is never covered.
        if (onHedge && Math.abs(x + 6 - CENTER_X) < NOOK.rx + 10) x = x + 6 < CENTER_X ? x - 30 : x + 30;
        drawGrid(this.ctx, lureGrid(lure), Math.max(2, Math.min(SCENE_WIDTH - 14, x)), y);
        drawn += 1;
      }
    }
  }

  private frame(time: number): void {
    const ctx = this.ctx;
    this.reveal += (this.targetReveal - this.reveal) * motion.follow;
    const bob = motion.reduced ? 0 : Math.floor(time / motion.bobFrame) % 2;
    const blinking = time % 3800 < 140;

    ctx.clearRect(0, 0, SCENE_WIDTH, SCENE_HEIGHT);
    drawGrid(ctx, this.groundGrid, 0, 0);
    drawGrid(ctx, this.hedgeGrid, 0, 0);
    this.drawDroppedLures();

    const expression: Expression = this.expression === 'idle' && blinking ? 'blink' : this.expression;
    const sprite = this.creatureFor(expression);
    const left = CENTER_X - CREATURE_SIZE / 2;

    let headTop: number;
    if (this.befriended) {
      // Hop out of the hedge and land on the path.
      const t = motion.hop ? Math.min(1, (time - this.hopStart) / motion.hop) : 1;
      const arc = Math.sin(t * Math.PI) * 14;
      const landY = 70;
      const startY = CLIP_LINE - 26;
      const y = Math.round(startY + (landY - startY) * t - arc) + (t >= 1 ? bob : 0);
      this.drawShadow(left + 6, landY + 30, 20);
      drawGrid(ctx, sprite, left, y);
      headTop = y;
    } else {
      // Peek: at first only a shadow with shining eyes; each heart brings it
      // up and into the light.
      drawGrid(ctx, this.nook, 0, 0);
      const visible = 22 + this.reveal * 3.4;
      const top = Math.round(CLIP_LINE - visible) + bob;
      const shown = this.reveal < 0.5 ? this.silhouetteFor(expression) : sprite;
      drawGrid(ctx, shown, left, top, { clipBottom: CLIP_LINE + 1 });
      drawGrid(ctx, this.rim, 0, 0);
      headTop = top;
    }

    if (this.flying) {
      const t = Math.min(1, (time - this.flying.start) / this.flying.duration);
      const y = Math.round(SCENE_HEIGHT - 8 - (SCENE_HEIGHT - 8 - (headTop + 14)) * t - Math.sin(t * Math.PI) * 10);
      drawGrid(ctx, lureGrid(this.flying.lure), CENTER_X - 6 + Math.round((1 - t) * 18), y);
    }

    if (this.bubble && time < this.bubble.until) {
      const { art, color } = BUBBLES[this.bubble.reaction];
      const lift = Math.floor((this.bubble.until - time) / 120) % 2;
      drawGrid(ctx, artGrid(art, color), CENTER_X + 10, headTop - 6 - lift);
    } else {
      this.bubble = undefined;
    }

    if (this.befriended) {
      for (let index = 0; index < 4; index += 1) {
        const phase = ((time / 1400 + index / 4) % 1 + 1) % 1;
        const x = CENTER_X - 22 + index * 14 + Math.round(Math.sin(phase * 6 + index) * 2);
        const y = Math.round(headTop + 4 - phase * 20);
        drawGrid(ctx, artGrid(BUBBLES.loves.art, BUBBLES.loves.color), x, y);
      }
    }

    requestAnimationFrame((next) => this.frame(next));
  }

  private drawShadow(x: number, y: number, width: number): void {
    this.ctx.fillStyle = `${INK}33`;
    this.ctx.fillRect(x, y, width, 2);
    this.ctx.fillRect(x + 2, y + 2, width - 4, 1);
  }
}
