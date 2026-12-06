import { TINTED_GIFTS, type Creature, type Gift, type Place } from '../shared/nooklings';
import { emptyGrid, outline, set, type Grid } from './pixels';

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
};

/** The place-colored greens for bushes. */
function placeColors(place: Place): Record<string, string> {
  return { h: place.hedge, H: place.hedgeShade };
}

/** One keepsake as a grid, outlined like the rest of the art. */
export function giftGrid(gift: Gift, creature: Creature, place: Place): Grid {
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
  return outline(grid);
}

/** The art size of a gift, in art pixels, outline included. */
export function giftSize(gift: Gift): { width: number; height: number } {
  const art = ART[gift];
  return { width: Math.max(...art.map((line) => line.length)) + 2, height: art.length + 2 };
}
