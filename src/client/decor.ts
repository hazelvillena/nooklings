import { nextUpgrade, TINTED_GIFTS, type Creature, type Gift, type Place, type StumpUpgrade, type Wearable } from '../shared/nooklings';
import { creatureGrid, emptyGrid, outline, refine, set, type Expression, type Grid } from './pixels';

/**
 * Keepsakes a befriended nookling brings home, drawn as string art like the
 * lures. Letters are colors; tinted gifts take the nookling's own palette
 * (b base, l light, s shade, a accent), so the same lantern looks different
 * for every friend. The rest use fixed garden colors or the place's.
 */

const FIXED: Record<string, string> = {
  w: '#fffaf0',
  c: '#f3efe2',
  y: '#ffd23f',
  o: '#f0a830',
  O: '#c97a1e',
  r: '#e0552e',
  R: '#a82a2e',
  g: '#5aa63f',
  G: '#2f6b2c',
  e: '#8fd16a',
  d: '#8a5a34',
  D: '#5c3a22',
  L: '#c08a55',
  t: '#a29d90',
  T: '#d3cebf',
  u: '#5fb8d6',
  U: '#bfeaf2',
  k: '#3a3340',
  p: '#ff8fa8',
};

const ART: Record<Gift, readonly string[]> = {
  lantern: [
    '.DDDDDDD...',
    '.D.....D...',
    '.D....lll..',
    '.D...lbbbl.',
    '.D...bbybb.',
    '.D...bbybb.',
    '.D...bbybb.',
    '.D...sbbbs.',
    '.D....sss..',
    '.D.........',
    '.D.........',
    '.D.........',
    '.D.........',
    'DDD........',
  ],
  flowerpot: [
    '..a.....a...',
    '.aya...aya..',
    '..a..a..a...',
    '..g.aya.g...',
    '..gg.a.gg...',
    '...gg.gg....',
    '....ggg.....',
    '.llllllllll.',
    '.bbbbbbbbbb.',
    '..bbbbbbbb..',
    '..bbbbbbbs..',
    '...bbbbbs...',
    '...ssssss...',
  ],
  birdhouse: [
    '.....ss.....',
    '....sbbs....',
    '...sbbbbs...',
    '..sbbbbbbs..',
    '.sbbbbbbbbs.',
    '..LLLLLLLL..',
    '..LLLkkLLL..',
    '..LLkkkkLL..',
    '..LLLkkLLL..',
    '..LLLLLLLL..',
    '..LLLDLLLL..',
    '..dddddddd..',
    '.....DD.....',
    '.....DD.....',
    '.....DD.....',
    '....DDDD....',
  ],
  bunting: [
    'D...............D',
    'DDccccccccccccccD',
    'D.bbb.aaa.bbb.aaD',
    'D..b...a...b...aD',
    'D...............D',
    'D...............D',
    'D...............D',
    'D...............D',
    'D...............D',
    'D...............D',
    'DD.............DD',
  ],
  toadstool: [
    '....bbbbbb....',
    '..bbwwbbbbbb..',
    '.bbbwwbbbwwbb.',
    'bbbbbbbbbwwbbb',
    'bwwbbbbbbbbbbb',
    'ssssssssssssss',
    '.....cccc.....',
    '.....cwcc.....',
    '.....cwcc.....',
    '.....cccc.....',
    '....cccccc....',
  ],
  crystals: [
    '......l.......',
    '.....lal......',
    '.l...lal......',
    'lal..aaa...l..',
    'lal..aaa..lal.',
    'aaa..aaa..aal.',
    'aaa.laaa..aaa.',
    'aaa.laaa..aaa.',
    'tttttttttttttt',
    '.tTTTTTTTTTTt.',
  ],
  honeypot: [
    '....DDDD....',
    '...LLLLLL...',
    '..cccccccc..',
    '..oooooooo..',
    '.ooyoooooOo.',
    '.oyyooooooO.',
    '.oyoooooooO.',
    '.ooooooooOO.',
    '..ooooooOO..',
    '...OOOOOO...',
  ],
  bellpost: [
    '.DDDDDDD...',
    '.D.....D...',
    '.D....yyy..',
    '.D...yyyyy.',
    '.D...ywyyy.',
    '.D...yyyyO.',
    '.D..yyyyyyO',
    '.D.....O...',
    '.D.........',
    '.D.........',
    '.D.........',
    'DDD........',
  ],
  berrybush: [
    '....hhhhhh....',
    '..hhrhhhhhhh..',
    '.hhhhhhhrhhhh.',
    'hhrhhhhhhhhhrh',
    'hhhhhrhhhhhhhh',
    'hrhhhhhhhrhhhh',
    'hhhhhhrhhhhhrh',
    '.HHHHHHHHHHHH.',
  ],
  pond: [
    '....tTTt.tT.......',
    '..tTuuuuuuuuuTt...',
    '.tuuUUuuuuuuuuut..',
    'tuuuuuuuuuuUUuuut.',
    'tuuuuuuuuuuuuuuuut',
    '.tuuuUUuuuuuuuuut.',
    '..ttuuuuuuuuuutt..',
    '....tttttttttt....',
  ],
  bench: [
    'LLLLLLLLLLLLLLLL',
    'dddddddddddddddd',
    '................',
    'LLLLLLLLLLLLLLLL',
    'dddddddddddddddd',
    '.D............D.',
    '.D............D.',
    '.D............D.',
  ],
  snowman: [
    '...kkk...',
    '..kkkkk..',
    '..wwwww..',
    '.wkwwwkw.',
    '.wwwowww.',
    '..wwwww..',
    '.aaaaaaa.',
    'wwwwwaaww',
    'wwwwwwaww',
    'wwwwkwwww',
    'wwwwwwwww',
    '.wwwkwww.',
    '..wwwww..',
  ],
  pumpkin: [
    '.....gG......',
    '.....G.......',
    '..ooooOoooo..',
    '.ooOoooOoOoo.',
    'oOooOoooOooOo',
    'oOooOoooOooOo',
    'oOooOoooOooOo',
    '.oOoOoooOoOo.',
    '..ooooooooo..',
  ],
  shells: [
    '..ppppp.......',
    '.pwpwpwp......',
    'pwpwpwpwp..yy.',
    'pwpwpwpwp.yooy',
    '.ppwwwpp..yoyy',
    '...ppp...yyyy.',
    '.........yy...',
  ],
  cactus: [
    '.....g.....',
    '..g..gg....',
    '..gg.gg.g..',
    '..gg.gggg..',
    '..gggggg...',
    '....ggg....',
    '....gge....',
    '.rrrrrrrrr.',
    '..RrrrrrR..',
    '..RrrrrrR..',
    '...RRRRR...',
  ],
  pinecones: [
    '..d.......d....',
    '.dLd.....dLd...',
    'dLdLd...dLdLd..',
    'dLdLd...dLdLd..',
    '.dLd.....dLd...',
    '.dLd..d..dLd...',
    '..d..dLd..d....',
    '.....dLd.......',
    '......d........',
  ],
  // Shown as the next step's own art (see upgradeArt); this is a fallback.
  upgrade: ['..DDDDD..', '.DyyoyyD.', 'DyyyoyyyD', 'DoooooooD', 'DyyyoyyyD', '.DyyoyyD.', '..DDDDD..'],
  bow: ['RR...RR', 'RrR.RrR', 'RrrRrrR', 'RrR.RrR', 'RR...RR'],
  halo: ['..yyyyy..', '.y.....y.', '..yyyyy..'],
  crown: ['.p.y.p.y.p.', 'gpgygpgygpg'],
  leafhat: ['....G..', '..ggg..', '.ggegg.', 'ggegggg'],
};

/** The place-colored greens for bushes. */
function placeColors(place: Place): Record<string, string> {
  return { h: place.hedge, H: place.hedgeShade };
}

/** One keepsake as a grid, outlined like the rest of the art. */
export function giftGrid(gift: Gift, creature: Creature, place: Place, level = 0): Grid {
  if (gift === 'upgrade') return upgradeGrid(nextUpgrade(level) ?? 'sign');
  const art = ART[gift];
  const tint = TINTED_GIFTS.includes(gift);
  const colors: Record<string, string> = {
    ...FIXED,
    ...placeColors(place),
    ...(tint ? { b: creature.palette.base, l: creature.palette.light, s: creature.palette.shade, a: creature.palette.accent } : {}),
  };
  // Untinted gifts with tint letters fall back to warm garden colors.
  if (!tint) Object.assign(colors, { b: colors.r, l: colors.p, s: colors.R, a: colors.y });
  const width = Math.max(...art.map((line) => line.length)) + 2;
  const grid = emptyGrid(width, art.length + 2);
  art.forEach((line, y) => {
    for (let x = 0; x < line.length; x += 1) {
      const color = colors[line[x] ?? '.'];
      if (color) set(grid, x + 1, y + 1, color);
    }
  });
  // Drawn at the fine detail, like the places it stands in.
  return outline(refine(grid));
}

/** The art size of a gift, in art pixels, outline included. */
export function giftSize(gift: Gift): { width: number; height: number } {
  const art = ART[gift];
  return { width: Math.max(...art.map((line) => line.length)) + 2, height: art.length + 2 };
}

/* Stump upgrades ---------------------------------------------------- */

const MOSS_WIDTH = 58;

/** Each step's art; the moss roof is built to the stump's width. */
function upgradeArt(step: StumpUpgrade): readonly string[] {
  switch (step) {
    case 'window':
      return ['..DDDDD..', '.DyyoyyD.', 'DyyyoyyyD', 'DoooooooD', 'DyyyoyyyD', '.DyyoyyD.', '..DDDDD..'];
    case 'moss': {
      const top = Array.from({ length: MOSS_WIDTH }, (_, x) => (x < 3 || x > MOSS_WIDTH - 4 ? '.' : x % 7 === 2 ? 'e' : 'g')).join('');
      const body = Array.from({ length: MOSS_WIDTH }, (_, x) => (x % 9 === 4 ? 'e' : 'g')).join('');
      const drips = Array.from({ length: MOSS_WIDTH }, (_, x) => (x % 6 === 1 || x % 11 === 7 ? 'G' : '.')).join('');
      const tips = Array.from({ length: MOSS_WIDTH }, (_, x) => (x % 11 === 7 ? 'G' : '.')).join('');
      return [top, body, body, drips, tips];
    }
    case 'lantern':
      return ['D....', 'DDD..', '..D..', '.ooo.', 'oyyyo', 'oyyyo', '.ooo.'];
    case 'flowerbox':
      return ['.p.y..p.r.y.p.', 'gpgygggpgrgygg', 'dddddddddddddd', 'dLLLLLLLLLLLLd', 'dddddddddddddd'];
    case 'chimney':
      return ['..T....', '.T.T...', '..T....', '.RRRRR.', '.rrrrr.', '.rRrRr.', '.rrrrr.', '.rRrRr.', '.rrrrr.'];
    case 'mat':
      return ['rrrrrrrrrrrrrrrrrr', 'ryryryryryryryryry', 'rrrrrrrrrrrrrrrrrr'];
    case 'sign':
      return ['LLLLLLLLLL', 'LwwwwwwwwL', 'LwkkwkwkwL', 'LwwwwwwwwL', 'LLLLLLLLLL', '....dd....', '....dd....', '....dd....'];
  }
}

/** String art with a one-pixel margin, outlined; `fine` redraws it at the fine detail. */
function artGrid(art: readonly string[], colors: Record<string, string>, fine = false): Grid {
  const width = Math.max(...art.map((line) => line.length)) + 2;
  const grid = emptyGrid(width, art.length + 2);
  art.forEach((line, y) => {
    for (let x = 0; x < line.length; x += 1) {
      const color = colors[line[x] ?? '.'];
      if (color) set(grid, x + 1, y + 1, color);
    }
  });
  return outline(fine ? refine(grid) : grid);
}

/** One stump upgrade, outlined, at the fine detail of the yard. */
export function upgradeGrid(step: StumpUpgrade): Grid {
  return artGrid(upgradeArt(step), FIXED, true);
}

/** Where each upgrade sits on the home stump (top-left, art pixels of the 200 x 128 yard). */
export const UPGRADE_SPOTS: Record<StumpUpgrade, readonly [number, number]> = {
  window: [71, 47],
  moss: [70, 31],
  lantern: [124, 45],
  flowerbox: [58, 80],
  chimney: [115, 19],
  mat: [90, 76],
  sign: [140, 69],
};

/* Accessories --------------------------------------------------------- */

/** A friend in its accessory: drawn onto the head, above any ears or sprouts' base. */
export function dressedGrid(creature: Creature, expression: Expression, wear: Wearable | undefined): Grid {
  const grid = creatureGrid(creature, expression);
  if (!wear) return grid;
  // The head: the first row with a solid run at least 8 pixels wide (past
  // ear tips, antennae and sprouts), and the middle of that run.
  const run = (row: readonly (string | null)[]): [number, number] => {
    let best: [number, number] = [0, 0];
    let start = -1;
    row.forEach((color, x) => {
      if (color && start < 0) start = x;
      if ((!color || x === row.length - 1) && start >= 0) {
        const end = color ? x : x - 1;
        if (end - start > best[1] - best[0]) best = [start, end];
        start = -1;
      }
    });
    return best;
  };
  let head = grid.findIndex((row) => {
    const [from, to] = run(row);
    return to - from + 1 >= 8;
  });
  if (head < 0) head = 8;
  const [from, to] = run(grid[head] ?? []);
  const center = Math.round((from + to) / 2);
  const art = artGrid(ART[wear], FIXED);
  const width = art[0]?.length ?? 0;
  const at: Record<Wearable, [number, number]> = {
    halo: [center - Math.floor(width / 2), head - 6],
    bow: [center + 2, head - 3],
    crown: [center - Math.floor(width / 2), head - 3],
    leafhat: [center - Math.floor(width / 2), head - 5],
  };
  const [dx, dy] = at[wear];
  const top = Math.max(0, dy);
  art.forEach((line, y) =>
    line.forEach((color, x) => {
      if (color) set(grid, x + dx, y + top, color);
    })
  );
  return grid;
}
