import { emptyGrid, outline, set, type Grid } from './pixels';

/**
 * Small pixel icons for the field card: where it was found, its size, its
 * nature. String art like the lures; each letter is a color.
 */
export type FactIcon = 'found' | 'size' | 'nature' | 'spotted' | 'streak' | 'rank' | 'tip' | 'name' | 'goal' | 'gift' | 'moon' | 'home' | 'leaf' | 'paw' | 'lid' | 'box';

const COLORS: Record<string, string> = {
  r: '#e0552e',
  R: '#a82a2e',
  w: '#fffaf0',
  y: '#ffd23f',
  o: '#c97a1e',
  p: '#ff8fa8',
  P: '#e8577a',
  k: '#2b2a33',
  b: '#7fc8f8',
  g: '#5aa05a',
  G: '#3d7a3d',
};

const ART: Record<FactIcon, readonly string[]> = {
  // A map pin.
  found: ['..rrr..', '.rrrrr.', 'rrwwwrr', 'rrwwwrr', '.rrrrr.', '..rrr..', '..rRr..', '...R...'],
  // A little ruler.
  size: ['yyyyyyyyy', 'yoyoyoyoy', 'yoy.yoy.y', 'yyyyyyyyy'],
  // A heart.
  nature: ['.pp.pp.', 'ppppppp', 'pwppppp', 'ppppppP', '.pppPP.', '..pPP..', '...P...'],
  // An eye: seen, not yet a friend.
  spotted: ['..wwwww..', '.wwbbbww.', 'wwbbkbbww', 'wwbkkkbww', 'wwbbkbbww', '.wwbbbww.', '..wwwww..'],
  // A little flame for the day streak.
  streak: ['...r...', '..rr...', '..rrr..', '.rryrr.', '.ryyyr.', 'rryyyrr', 'rryyyrr', '.rrrrr.'],
  // A rosette with a leaf: your field rank.
  rank: ['..yyy..', '.yyyyy.', 'yyggGyy', 'yygGGyy', '.yyyyy.', '..yyy..', '.r...r.', 'rr...rr'],
  // A speech bubble: a tip from another visitor.
  tip: ['.wwwwwww.', 'wwkkkkkww', 'wwwwwwwww', 'wwkkkwwww', '.wwwwwww.', '..ww.....', '.w.......'],
  // A name tag on a string.
  name: ['...yyyyyy', '..yyyyyyy', '.yykyyyyy', 'r.yyyyyyy', '.r.yyyyyy'],
  // A gold star: the sub's goal.
  goal: ['...y...', '..yyy..', 'yyyyyyy', '.yyyyo.', '.yyoyo.', 'yo...oy'],
  // A wrapped gift.
  gift: ['.r...r.', '..r.r..', 'rrrrrrr', 'pppPppp', 'pppPppp', 'pppPppp', 'pppPppp'],
  // A little stump house: your home.
  home: ['...ggg...', '..gGgGg..', '.ooooooo.', '.oRRoRRo.', '.oRkkkRo.', '.ooRkRoo.', 'ooooooooo'],
  // A leaf: a step of today's guide.
  leaf: ['....GG', '..GggG', '.GgggG', 'GggGg.', 'GgGg..', '.G....'],
  // A paw pointing down at what to tap.
  paw: ['..wwwww..', '.wwwwwww.', '.wwwwwww.', '..wwwww..', 'ww.www.ww', 'ww.....ww', '..ww.ww..', '..ww.ww..'],
  // Today's gift box, lid and box apart so the lid can pop off.
  lid: ['....yy..yy....', '.....yyyy.....', 'rrrrrryyrrrrrr', 'RRRRRRyyRRRRRR'],
  box: ['rrrrryyrrrrr', 'rrrrryyrrrrr', 'rwrrryyrrrrr', 'rrrrryyrrrrr', 'rrrrryyrrrrr', 'RRRRRyyRRRRR'],
  // A crescent moon: tomorrow's nookling.
  moon: ['..yyy..', '.yyo...', 'yyo....', 'yyo....', 'yyo....', '.yyo...', '..yyy..'],
};

export function iconGrid(icon: FactIcon): Grid {
  const art = ART[icon];
  const width = Math.max(...art.map((line) => line.length)) + 2;
  const grid = emptyGrid(width, art.length + 2);
  art.forEach((line, y) => {
    for (let x = 0; x < line.length; x += 1) {
      const color = COLORS[line[x] ?? '.'];
      if (color) set(grid, x + 1, y + 1, color);
    }
  });
  return outline(grid);
}
