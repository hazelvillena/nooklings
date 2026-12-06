import { emptyGrid, outline, set, type Grid } from './pixels';

/**
 * Small pixel icons for the field card: where it was found, its size, its
 * nature. String art like the lures; each letter is a color.
 */
export type FactIcon = 'found' | 'size' | 'nature';

const COLORS: Record<string, string> = {
  r: '#e0552e',
  R: '#a82a2e',
  w: '#fffaf0',
  y: '#ffd23f',
  o: '#c97a1e',
  p: '#ff8fa8',
  P: '#e8577a',
};

const ART: Record<FactIcon, readonly string[]> = {
  // A map pin.
  found: ['..rrr..', '.rrrrr.', 'rrwwwrr', 'rrwwwrr', '.rrrrr.', '..rrr..', '..rRr..', '...R...'],
  // A little ruler.
  size: ['yyyyyyyyy', 'yoyoyoyoy', 'yoy.yoy.y', 'yyyyyyyyy'],
  // A heart.
  nature: ['.pp.pp.', 'ppppppp', 'pwppppp', 'ppppppP', '.pppPP.', '..pPP..', '...P...'],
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
