import { createRandom, hashString, worldByKey, type Day, type Lure, type Reaction } from '../shared/nooklings';
import { CREATURE_SIZE, creatureGrid, drawGrid, emptyGrid, INK, lureGrid, outline, silhouette, type Expression, type Grid } from './pixels';
import { drawWorldGround, drawWorldRim, drawWorldSides, loadWorldArt } from './worlds/art';
import { buildBackdrop, buildWorld, HOLE, HOLE_BOTTOM, WORLD_HEIGHT, WORLD_WIDTH, type World } from './world';
import { haptic, motion, wait } from './design/motion';

/**
 * The animated scene: today's place, the hideout, and the nookling peeking
 * out of its hole.
 *
 * Art is WORLD_WIDTH x WORLD_HEIGHT art pixels. The canvas is sized in real
 * device pixels and each art pixel is drawn with rounded edges, so the scene
 * fills any width and stays sharp on high-density screens. Static layers are
 * cached in offscreen canvases; only the nookling and effects redraw per frame.
 */
/** Narrowest slice of the world a cropped (phone) scene may show, in art pixels. */
const MIN_COLS = 120;
/** The same for one of the 150 worlds: the nook, its collar and a little around it. */
const WORLD_MIN_COLS = 90;
/** How long the nookling's hop, wiggle or duck lasts after each reaction. */
const JOLT_MS = 420;
/** Warm glow for eyes watching from a dark hole. */
const EYE_GLINT = '#ffe27a';
/** The row a nookling's eyes sit on, in its 32x32 sprite (see drawFace). */
const EYE_ROW = 18;

type Bubble = { reaction: Reaction; until: number };
/**
 * How a whole offer went, next to the best one before it (prototype,
 * ?peek=a|b|c in preview). cold: nothing wanted. mixed: no hearts, some
 * wanted in other spots. worse / same / warmer: fewer, as many or more
 * hearts than the best so far. close: one lure to go.
 */
export type RoundMood = 'cold' | 'mixed' | 'worse' | 'same' | 'warmer' | 'close';
/** a: body language. b: it takes the lures. c: body language and a line in its voice. */
export type PeekStyle = 'a' | 'b' | 'c';
type Beat = { mood: RoundMood; start: number; duration: number };
/** Style b: an offered lure resting on the rim, and what happens to it. */
type RimLure = { lure: Lure; slot: number; spots: number; state: 'land' | 'rest' | 'eat' | 'sniff' | 'flick' | 'roll'; start: number };
type Burst = { kind: 'heart' | 'spark'; x: number; y: number; start: number; drift: number };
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

const MINI_HEART = artGrid(['x.x', 'xxx', '.x.'], '#ff5a5f');
const SPARK = artGrid(['.x.', 'xxx', '.x.'], '#ffd23f');
const DOTS = artGrid(['x.x.x'], '#f3efe2');
const BANG = artGrid(['x', 'x', 'x', '.', 'x'], '#ffd23f');
const QUERY = artGrid(['xx.', '..x', '.x.', '...', '.x.'], '#ffd23f');
const SWEAT = artGrid(['.x.', 'xxx', 'xxx', '.x.'], '#8fd0ff');
/** Where it peeks from at each step of trust (0 to 3 in half steps). */
function spotFor(level: number): { dx: number; low: number } {
  if (level < 0.5) return { dx: 0, low: 0 };
  if (level < 1) return { dx: -10, low: 2 };
  if (level < 1.5) return { dx: 8, low: 0 };
  return { dx: 0, low: 0 };
}

/** Ducking out of view and coming up in a new spot. */
const MOVE_MS = 700;
/** How long the whole-offer beat lasts, by mood. */
const BEAT_MS: Record<RoundMood, number> = { cold: 1500, mixed: 1100, worse: 1200, same: 900, warmer: 1100, close: 1400 };

function layer(width: number, height: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas is not available.');
  return [canvas, ctx];
}

/** The nook in world pixels: the hole and its rim of stones, the nookling fully revealed (32 px tall above HOLE_BOTTOM) and its bubble beside the head. */
const NOOK_AREA = { left: HOLE.x - HOLE.rx - 5, top: HOLE_BOTTOM - 32 - 9, right: HOLE.x + 26, bottom: HOLE_BOTTOM + 2 };

/**
 * What the camera always keeps in frame, in world pixels: the nook while it
 * hides (with room for a peek from either side and its bubble), and once
 * befriended, also the path where it lands, its feet and shadow. A short
 * frame slides the view, and only zooms out if that is not enough.
 */
const IN_VIEW = { left: HOLE.x - 36, right: HOLE.x + 36, top: NOOK_AREA.top - 2, bottom: NOOK_AREA.bottom + 4 };
const IN_VIEW_OUT = { ...IN_VIEW, bottom: HOLE_BOTTOM + 8 + CREATURE_SIZE + 4 };

export class Scene {
  private readonly ctx: CanvasRenderingContext2D;
  private readonly world: World;
  /** Today's picture, when the place is one of the 150 worlds and it has loaded. */
  private art: HTMLImageElement | undefined;
  private scale = 1;
  /** Where the world's art starts on the canvas, in device pixels (wide screens). */
  private offsetX = 0;
  private offsetY = 0;
  /** The last scale and offsets painted, so a camera move repaints the layers. */
  private camera = '';
  private groundLayer: HTMLCanvasElement | undefined;
  private rimLayer: HTMLCanvasElement | undefined;
  private backdrop: { key: string; grid: Grid; left: number; top: number } | undefined;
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
  /** Prototype: livelier peeks after each offer. Unset keeps today's look. */
  private peekStyle: PeekStyle | undefined;
  private beat: Beat | undefined;
  private rimLures: RimLure[] = [];
  private bursts: Burst[] = [];
  /** Style b: the nookling leans toward a lure on the rim. */
  private lean: { dx: number; start: number; until: number } | undefined;
  private pawGrid: Grid | undefined;
  /** Where in the hole it peeks from this round: across (art px) and how low. */
  private spot = { dx: 0, low: 0 };
  /** Ducking out of view to come up somewhere else. */
  private move: { from: { dx: number; low: number }; to: { dx: number; low: number }; start: number } | undefined;
  private readonly litCache = new Map<string, Grid>();

  constructor(
    private readonly canvas: HTMLCanvasElement,
    private readonly seed: string,
    private readonly day: Day
  ) {
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('Canvas is not available.');
    this.ctx = ctx;
    this.world = buildWorld(seed, day.place, day.hideout);
    const rare = day.creature.rarity === 'rare' || day.creature.rarity === 'legendary';
    const random = createRandom(hashString(`sparkle:${seed}`));
    for (let index = 0; index < (rare ? 7 : 0); index += 1) {
      this.sparkles.push({ x: random() * 40 - 4, y: random() * 30 - 6, phase: random() });
    }
    if (day.place.world) {
      loadWorldArt(day.place.world).then(
        (art) => {
          this.art = art;
          this.paintStatic();
        },
        // Offline: the plain nook stays, and the round plays the same.
        () => undefined
      );
    }
    const kind = AMBIENT_BY_PLACE[day.place.name] ?? worldByKey(day.place.world)?.air ?? 'mote';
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
    // Never crop the nookling: zoom out just enough for the nook (and, once
    // befriended, where it stands) to fit, then slide the view to show it.
    const keep = this.befriended ? IN_VIEW_OUT : IN_VIEW;
    this.scale = Math.min(this.scale, height / (keep.bottom - keep.top), width / (keep.right - keep.left));
    // A world is one picture with a top and a bottom, so in a tall frame the
    // camera moves in to fill the height before anything is mirrored.
    if (this.day.place.world && height > WORLD_HEIGHT * this.scale) this.scale = Math.max(this.scale, Math.min(height / WORLD_HEIGHT, width / WORLD_MIN_COLS));
    const centerY = (height - WORLD_HEIGHT * this.scale) / 2;
    this.offsetX = Math.round((width - WORLD_WIDTH * this.scale) / 2);
    this.offsetY = Math.round(Math.min(height - keep.bottom * this.scale, Math.max(-keep.top * this.scale, centerY)));
    const camera = `${this.scale}:${this.offsetX}:${this.offsetY}`;
    if (this.canvas.width === width && this.canvas.height === height && this.groundLayer && camera === this.camera) return;
    this.camera = camera;
    this.canvas.width = width;
    this.canvas.height = height;
    this.paintStatic();
  }

  /**
   * Where the nook and the hiding nookling are, in CSS pixels from the
   * canvas's top left: the hole, the nookling at its most revealed, and its
   * reaction bubble. Boxes laid over the scene keep out of it.
   */
  nookRect(): { left: number; top: number; right: number; bottom: number } {
    const ratio = this.canvas.clientWidth ? this.canvas.width / this.canvas.clientWidth : 1;
    const at = (x: number, y: number): [number, number] => [(this.offsetX + x * this.scale) / ratio, (this.offsetY + y * this.scale) / ratio];
    const [left, top] = at(NOOK_AREA.left, NOOK_AREA.top);
    const [right, bottom] = at(NOOK_AREA.right, NOOK_AREA.bottom);
    return { left, top, right, bottom };
  }

  /** 0 = a shadow with shining eyes, 3 = almost fully out. */
  setReveal(level: number, instant = false): void {
    this.targetReveal = level;
    if (instant) {
      this.reveal = level;
      this.spot = spotFor(level);
    }
  }

  /** Prototype: pick a peek style (?peek=a|b|c in preview). */
  setPeekStyle(style: PeekStyle | undefined): void {
    this.peekStyle = style;
  }

  /**
   * After an offer: one beat of body language for how the whole offer went.
   * It plays while the player picks again, so it never slows the game.
   */
  peek(mood: RoundMood): void {
    if (!this.peekStyle) return;
    let now = performance.now();
    // Peekaboo: each new step of trust brings it up somewhere new (eyes in
    // the middle, an ear from the left, a peek from the right, then up in
    // the middle). A step back never happens: trust is the best offer so far.
    const to = spotFor(this.targetReveal);
    if (to.dx !== this.spot.dx || to.low !== this.spot.low) {
      if (!motion.reduced) {
        this.move = { from: this.spot, to, start: now };
        now += MOVE_MS;
      }
      this.spot = to;
    }
    this.beat = { mood, start: now, duration: BEAT_MS[mood] };
    this.lean = undefined;
    // Style b: any lure it was unsure of rolls back to you.
    for (const rim of this.rimLures) if (rim.state === 'sniff') Object.assign(rim, { state: 'roll', start: now + 250 });
    const head = HOLE_BOTTOM - 26 - this.reveal * 2;
    if (mood === 'warmer' || mood === 'close') {
      const count = mood === 'close' ? 6 : 4;
      for (let index = 0; index < count; index += 1) {
        this.bursts.push({ kind: mood === 'close' && index % 2 ? 'spark' : 'heart', x: HOLE.x - 16 + (index * 32) / (count - 1), y: head + 2, start: now + 120 + index * 70, drift: index % 2 ? 1 : -1 });
      }
    }
    haptic(mood === 'close' ? [8, 40, 8, 40, 8] : mood === 'warmer' ? [10, 30, 10] : 6);
  }

  setBefriended(value: boolean): void {
    if (value && !this.befriended) this.hopStart = performance.now();
    const changed = value !== this.befriended;
    this.befriended = value;
    // Where it lands must be in frame too.
    if (changed) this.resize();
    if (value) this.expression = 'loves';
  }

  /** Animate one offer: each lure floats up, then the nookling reacts. */
  async playOffer(offer: Lure[], reactions: Reaction[], onReaction?: (index: number) => void): Promise<void> {
    this.skipping = false;
    for (let index = 0; index < offer.length; index += 1) {
      const lure = offer[index];
      const reaction = reactions[index];
      if (!lure || !reaction) continue;
      if (this.peekStyle === 'b') {
        if (index === 0) this.rimLures = [];
        const rim: RimLure = { lure, slot: index, spots: offer.length, state: 'land', start: performance.now() };
        this.rimLures.push(rim);
        await this.pause(motion.lureFlight);
        const now = performance.now();
        const at = this.rimSpot(index, offer.length);
        if (reaction === 'loves') Object.assign(rim, { state: 'eat', start: now });
        else if (reaction === 'ignores') Object.assign(rim, { state: 'flick', start: now });
        else Object.assign(rim, { state: reaction === 'curious' ? 'sniff' : 'rest', start: now });
        if (reaction !== 'hush' && !motion.reduced) this.lean = { dx: Math.max(-4, Math.min(4, Math.round((at.x + 6 - HOLE.x) / 4))), start: now, until: now + motion.reactionHold + 200 };
        if (reaction === 'loves') this.bursts.push({ kind: 'heart', x: HOLE.x - 1, y: HOLE_BOTTOM - 30, start: now + 200, drift: index % 2 ? 1 : -1 });
      } else {
        if (!this.skipping) this.flying = { lure, start: performance.now(), duration: motion.lureFlight };
        await this.pause(motion.lureFlight);
        this.flying = undefined;
      }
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

  /** Style b: where an offered lure rests on the rim (its top left). */
  private rimSpot(slot: number, spots: number): { x: number; y: number } {
    const gap = spots > 3 ? 11 : 14;
    const x = Math.round(HOLE.x - 6 - ((spots - 1) * gap) / 2 + slot * gap);
    return { x, y: HOLE_BOTTOM - 9 };
  }

  /** The beat's pose: a nudge in art pixels and a face, or nothing. */
  private beatPose(time: number): { dx: number; dy: number; face?: Expression; t: number } | undefined {
    if (!this.beat) return undefined;
    const t = (time - this.beat.start) / this.beat.duration;
    if (t < 0) return undefined;
    if (t >= 1) {
      this.beat = undefined;
      return undefined;
    }
    if (motion.reduced) {
      const face: Record<RoundMood, Expression> = { cold: 'ignores', mixed: 'curious', worse: 'ignores', same: 'idle', warmer: 'loves', close: 'loves' };
      return { dx: 0, dy: 0, face: face[this.beat.mood], t };
    }
    const step = (value: number) => Math.round(value);
    const ease = (from: number, to: number, a: number, b: number) => (t <= a ? from : t >= b ? to : from + (to - from) * ((t - a) / (b - a)));
    switch (this.beat.mood) {
      case 'close': {
        // Pops right up, trembles with excitement, then settles high.
        const rise = t < 0.15 ? ease(0, -10, 0, 0.15) : t < 0.75 ? -10 : ease(-10, 0, 0.75, 1);
        const shake = t > 0.15 && t < 0.75 ? (Math.floor(time / 50) % 2 ? 1 : -1) : 0;
        return { dx: shake, dy: step(rise), face: 'loves', t };
      }
      case 'warmer': {
        // A happy double bounce, ending higher than before.
        const hop = Math.abs(Math.sin(Math.min(1, t / 0.7) * Math.PI * 2)) * (t < 0.35 ? 8 : 4);
        return { dx: 0, dy: -step(hop), face: 'loves', t };
      }
      case 'same': {
        // A slow tilt one way, then the other: hm.
        const sway = t < 0.8 ? Math.round(Math.sin(t * Math.PI * 2.5) * 2) : 0;
        return { dx: sway, dy: 0, face: 'curious', t };
      }
      case 'mixed': {
        // Looks left, looks right, leaning out to see better.
        const look = t < 0.25 ? -3 : t < 0.55 ? 3 : t < 0.8 ? -1 : 0;
        return { dx: look, dy: step(ease(0, -3, 0, 0.2) - ease(0, -3, 0.8, 1)), face: 'curious', t };
      }
      case 'worse': {
        // Droops down, then slowly comes back up.
        const sink = t < 0.25 ? ease(0, 7, 0, 0.25) : t < 0.6 ? 7 : ease(7, 0, 0.6, 1);
        return { dx: 0, dy: step(sink), face: 'ignores', t };
      }
      case 'cold': {
        // Ducks all the way down, then just the eyes creep back.
        const duck = t < 0.12 ? ease(0, 22, 0, 0.12) : t < 0.55 ? 22 : ease(22, 0, 0.55, 1);
        return { dx: 0, dy: step(duck), face: t < 0.55 ? 'ignores' : 'idle', t };
      }
    }
  }

  /** The first row of the sprite with anything in it: crown or ear tips. */
  private headRow(): number {
    const index = this.creatureFor('idle').findIndex((row) => row.some(Boolean));
    return index < 0 ? 0 : index;
  }

  /** Where it peeks from right now, ducking out of view between spots. */
  private spotNow(time: number): { dx: number; dy: number } {
    if (this.move) {
      const t = (time - this.move.start) / MOVE_MS;
      if (t >= 1) this.move = undefined;
      else {
        const at = t < 0.45 ? this.move.from : this.move.to;
        // Down out of sight, then up in the new spot.
        const dip = t < 0.45 ? t / 0.45 : t < 0.55 ? 1 : 1 - (t - 0.55) / 0.45;
        return { dx: at.dx, dy: at.low + Math.round(dip * 16) };
      }
    }
    return { dx: this.spot.dx, dy: this.spot.low };
  }

  /**
   * It is dark in the hole: only the part of the nookling that leans into
   * the light shows its colors, from the top of its head down to `row`;
   * the rest stays a shadow with shining eyes. A dithered band between.
   */
  private litFor(expression: Expression, row: number): Grid {
    const key = `${expression}:${row}`;
    let grid = this.litCache.get(key);
    if (!grid) {
      const lit = this.creatureFor(expression);
      const dark = this.silhouetteFor(expression);
      grid = lit.map((line, y) => line.map((color, x) => (y < row - 1 || (y < row + 1 && (x + y) % 2 === 0) ? color : (dark[y]?.[x] ?? null))));
      this.litCache.set(key, grid);
    }
    return grid;
  }

  /** The nookling's paws, curled over the rim when it leans out. */
  private paws(): Grid {
    // Still in shadow, like the rest of it, so they give nothing away.
    if (!this.pawGrid) this.pawGrid = artGrid(['xxx', 'xxx'], this.day.place.hedgeShade);
    return this.pawGrid;
  }

  /** Style b: the offered lures on the rim. */
  private paintRimLures(time: number, headTop: number): void {
    const s = this.scale;
    const keep: RimLure[] = [];
    for (const rim of this.rimLures) {
      const at = this.rimSpot(rim.slot, rim.spots);
      const t = time - rim.start;
      let x = at.x;
      let y = at.y;
      let gone = false;
      if (rim.state === 'land') {
        const k = Math.min(1, t / Math.max(1, motion.lureFlight));
        y = Math.round(WORLD_HEIGHT - 6 + (at.y - (WORLD_HEIGHT - 6)) * k - Math.sin(k * Math.PI) * 10);
      } else if (rim.state === 'eat') {
        // Snatched into the hole, toward its mouth.
        const k = Math.min(1, t / 260);
        x = Math.round(at.x + (HOLE.x - 6 - at.x) * k);
        y = Math.round(at.y + (headTop + 14 - at.y) * k);
        gone = k >= 1;
      } else if (rim.state === 'sniff') {
        // Wobbles while it sniffs.
        x += t >= 0 && t < 500 && !motion.reduced ? Math.floor(time / 80) % 2 : 0;
      } else if (rim.state === 'flick') {
        // Flicked away, off to the side and out of view.
        const k = Math.min(1, t / 620);
        const away = at.x + 6 < HOLE.x ? -1 : at.x + 6 > HOLE.x ? 1 : rim.slot % 2 ? 1 : -1;
        x = Math.round(at.x + away * k * 60);
        y = Math.round(at.y - Math.sin(k * Math.PI) * 18 + k * k * 40);
        gone = k >= 1;
      } else if (rim.state === 'roll') {
        // Rolls back down to you.
        if (t > 0) {
          const k = Math.min(1, t / 520);
          y = Math.round(at.y + k * k * 70);
          gone = k >= 1;
        }
      }
      if (gone) continue;
      keep.push(rim);
      drawGrid(this.ctx, lureGrid(rim.lure), x, y, { scale: s });
    }
    this.rimLures = keep;
  }

  private paintBursts(time: number): void {
    const s = this.scale;
    this.bursts = this.bursts.filter((burst) => time - burst.start < 900);
    for (const burst of this.bursts) {
      const t = (time - burst.start) / 900;
      if (t < 0) continue;
      const x = Math.round(burst.x + burst.drift * t * 6);
      const y = Math.round(burst.y - t * 18);
      if (t > 0.75 && Math.floor(time / 60) % 2) continue;
      drawGrid(this.ctx, burst.kind === 'heart' ? MINI_HEART : SPARK, x, y, { scale: s });
    }
  }

  /* Static layers ----------------------------------------------------- */

  private paintStatic(): void {
    const [ground, groundCtx] = layer(this.canvas.width, this.canvas.height);
    this.paintSides(groundCtx);
    groundCtx.translate(this.offsetX, this.offsetY);
    if (this.art) drawWorldGround(groundCtx, this.art, this.scale);
    else drawGrid(groundCtx, this.world.ground, 0, 0, { scale: this.scale });
    const [rim, rimCtx] = layer(this.canvas.width, this.canvas.height);
    rimCtx.translate(this.offsetX, this.offsetY);
    if (this.art) drawWorldRim(rimCtx, this.art, this.scale);
    else drawGrid(rimCtx, this.world.rim, 0, 0, { scale: this.scale });
    this.groundLayer = ground;
    this.rimLayer = rim;
  }

  /** Screens bigger than the world: more of today's place all around it. */
  private paintSides(ctx: CanvasRenderingContext2D): void {
    if (this.offsetX <= 0 && this.offsetY <= 0) return;
    if (this.art) {
      ctx.save();
      ctx.translate(this.offsetX, this.offsetY);
      drawWorldSides(ctx, this.art, this.scale, { x: this.offsetX / this.scale, y: Math.max(this.offsetY, this.canvas.height - this.offsetY - WORLD_HEIGHT * this.scale) / this.scale }, this.day.place.ground);
      ctx.restore();
      return;
    }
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
      const visible = 26 + this.reveal * (this.peekStyle ? 2.4 : 2);
      const [joltX, joltY] = this.joltOffset(time);
      const pose = this.beatPose(time);
      const leanX = this.lean && time < this.lean.until ? this.lean.dx : 0;
      const top = Math.round(HOLE_BOTTOM - visible) + bob + joltY + (pose?.dy ?? 0);
      const face = pose?.face && !this.bubble ? (pose.face === 'idle' && blinking ? 'blink' : pose.face) : expression;
      const shown = this.reveal < 0.5 ? this.silhouetteFor(face) : this.creatureFor(face);
      let x = left + joltX + (pose?.dx ?? 0) + leanX;
      let spotDy = 0;
      if (this.peekStyle) {
        // Mystery: it peeks from a different spot each round, cut off by the
        // hole's edge, and only what leans into the light has colors.
        const at = this.spotNow(time);
        x += at.dx;
        spotDy = at.dy;
        // Light creeps down its body: a fifth of it at one heart, four fifths at two hearts and a ?.
        const head = this.headRow();
        const lightRow = this.reveal < 0.9 ? 0 : Math.round(head + 1 + ((this.reveal - 0.5) / 2.5) * (28 - head));
        const mystery = lightRow ? this.litFor(face, lightRow) : this.silhouetteFor(face);
        ctx.save();
        ctx.beginPath();
        ctx.ellipse(HOLE.x * s, HOLE.y * s, (HOLE.rx - 0.5) * s, (HOLE.ry - 0.5) * s, 0, 0, Math.PI * 2);
        // Straight up out of the middle, it may lean past the top of the hole.
        ctx.rect((HOLE.x - 9) * s, 0, 18 * s, HOLE.y * s);
        ctx.clip();
        drawGrid(ctx, mystery, x, top + spotDy, { clipBottom: HOLE_BOTTOM + 1, scale: s });
        ctx.restore();
      } else {
        drawGrid(ctx, shown, x, top, { clipBottom: HOLE_BOTTOM + 1, scale: s });
      }
      if (this.rimLayer) ctx.drawImage(this.rimLayer, ...rimAt);
      // Once it trusts you, its paws rest on the rim (not while it hops or ducks).
      if (this.peekStyle && this.reveal >= 1.8 && !this.move && this.spot.low === 0 && Math.abs(top - bob - Math.round(HOLE_BOTTOM - visible)) <= 2) {
        const pawY = HOLE_BOTTOM - 3;
        drawGrid(ctx, this.paws(), x + 9, pawY, { scale: s });
        drawGrid(ctx, this.paws(), x + 18, pawY, { scale: s });
      }
      headTop = top + spotDy;
      if (this.peekStyle === 'b') this.paintRimLures(time, headTop);
      if (pose) this.paintBeatMarks(pose.t, time, headTop, x);
    }
    if (this.peekStyle) this.paintBursts(time);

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
      drawGrid(ctx, BUBBLE_GRIDS[this.bubble.reaction], HOLE.x + 11 + (this.peekStyle ? this.spot.dx : 0), headTop - 7 - lift, { scale: s });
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

  /** The beat's marks beside its head: !, ?, ..., a sweat drop. */
  private paintBeatMarks(t: number, time: number, headTop: number, x: number): void {
    if (!this.beat || this.bubble) return;
    const s = this.scale;
    const blinkOff = t > 0.85 && Math.floor(time / 70) % 2 === 1;
    if (blinkOff) return;
    const lift = motion.reduced ? 0 : Math.floor(time / 160) % 2;
    const side = x + 27;
    switch (this.beat.mood) {
      case 'close':
        drawGrid(this.ctx, BANG, side, headTop - 4 - lift, { scale: s });
        break;
      case 'mixed':
      case 'same':
        drawGrid(this.ctx, this.beat.mood === 'same' ? DOTS : QUERY, side, headTop + (this.beat.mood === 'same' ? 2 : -2) - lift, { scale: s });
        break;
      case 'worse':
        if (t > 0.15) drawGrid(this.ctx, SWEAT, x + 24, headTop + 6 + Math.min(4, Math.floor(t * 8)), { scale: s });
        break;
      case 'cold':
        if (t > 0.1 && t < 0.7) drawGrid(this.ctx, DOTS, HOLE.x - 3, HOLE.y - 2 - lift, { scale: s });
        break;
      default:
        break;
    }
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
