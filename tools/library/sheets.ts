/**
 * The art library: every piece of the game's pixel art laid out on sheets,
 * drawn by the game's own code. Bundled and opened by tools/library/render.mjs,
 * which saves each <section> as a PNG in docs/images/library/.
 */
import {
  BODIES,
  CROWNS,
  EYES,
  FEATURES,
  GIFTS,
  GIFT_LABELS,
  HIDEOUT_LABELS,
  LURES,
  LURE_LABELS,
  MOUTHS,
  PATTERNS,
  PLACES,
  STUMP_UPGRADES,
  TAILS,
  UPGRADE_LABELS,
  WEARABLES,
  generateDay,
  isPlaceable,
  type Creature,
} from '../../src/shared/nooklings';
import { CAST, TONES } from '../../src/shared/roster';
import { creatureGrid, gridCanvas, lureGrid, type Grid } from '../../src/client/pixels';
import { dressedGrid, giftGrid, upgradeGrid } from '../../src/client/decor';
import { iconGrid, type FactIcon } from '../../src/client/icons';
import { Scene } from '../../src/client/scene';
import { HomeScene, type Friend } from '../../src/client/home';

const ICONS: readonly FactIcon[] = ['found', 'size', 'nature', 'spotted', 'streak', 'rank', 'tip', 'name', 'goal', 'gift', 'moon'];

function el<K extends keyof HTMLElementTagNameMap>(tag: K, className = '', text = ''): HTMLElementTagNameMap[K] {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text) node.textContent = text;
  return node;
}

function sheet(id: string, title: string, line: string): HTMLElement {
  const section = el('section', 'lib-sheet');
  section.id = id;
  section.append(el('h2', '', title), el('p', 'lib-lede', line));
  document.body.append(section);
  return section;
}

/** A tile: art on a square of ground, with up to three lines under it. */
function tile(art: HTMLElement | HTMLElement[], lines: string[], ground = ''): HTMLElement {
  const box = el('figure', 'lib-tile');
  const frame = el('div', 'lib-art');
  if (ground) frame.style.background = ground;
  frame.append(...(Array.isArray(art) ? art : [art]));
  box.append(frame);
  lines.forEach((text, index) => box.append(el(index === 0 ? 'figcaption' : 'small', '', text)));
  return box;
}

const canvas = (grid: Grid, scale: number, label: string) => gridCanvas(grid, scale, label);
const grid = (section: HTMLElement, columns: number) => {
  const wrap = el('div', 'lib-grid');
  wrap.style.gridTemplateColumns = `repeat(${columns}, minmax(0, 1fr))`;
  section.append(wrap);
  return wrap;
};

const cast = CAST.map((member) => ({ member, day: generateDay(`cast:${member.name}`) }));
const base: Creature = cast[0]!.day.creature;
/** A plain nookling to try one part on at a time. */
const neutral: Creature = { ...base, body: 'round', crown: 'none', pattern: 'plain', eyes: 'dot', mouth: 'smile', features: [], tail: 'none', palette: TONES.sky, scale: 1 };

// 1. The cast: resting face and "loves" face, with what the journal says.
{
  const section = sheet('cast', 'The cast', `All ${CAST.length} nooklings, resting and delighted.`);
  const wrap = grid(section, 5);
  for (const { member, day } of cast) {
    wrap.append(
      tile([canvas(creatureGrid(day.creature, 'idle'), 3, member.name), canvas(creatureGrid(day.creature, 'loves'), 3, `${member.name} delighted`)], [member.name, `${member.rarity} · ${member.size} cm`, member.nature], day.place.ground)
    );
  }
}

// 2. The parts kit: each part on the same plain nookling.
{
  const section = sheet('parts', 'Parts kit', 'Every part, one at a time, on a plain nookling.');
  const kit = <T extends string>(name: string, values: readonly T[], make: (value: T) => Creature): void => {
    section.append(el('h3', '', name));
    const wrap = grid(section, 8);
    for (const value of values) wrap.append(tile(canvas(creatureGrid(make(value), 'idle'), 3, value), [value]));
  };
  kit('Bodies', BODIES, (body) => ({ ...neutral, body }));
  kit('Crowns', CROWNS, (crown) => ({ ...neutral, crown }));
  kit('Patterns', PATTERNS, (pattern) => ({ ...neutral, pattern }));
  kit('Eyes', EYES, (eyes) => ({ ...neutral, eyes }));
  kit('Mouths', MOUTHS, (mouth) => ({ ...neutral, mouth }));
  kit('Face extras', FEATURES, (feature) => ({ ...neutral, features: [feature] }));
  kit('Tails', TAILS, (tail) => ({ ...neutral, tail }));
}

// 3. Palettes: light, base, shade and accent of every body color.
{
  const section = sheet('palettes', 'Palettes', 'Body colors: light, base, shade, and an accent.');
  const wrap = grid(section, 6);
  for (const [name, tone] of Object.entries(TONES)) {
    const swatches = el('div', 'lib-swatches');
    for (const color of [tone.light, tone.base, tone.shade, tone.accent]) {
      const swatch = el('span', 'lib-swatch');
      swatch.style.background = color;
      swatch.title = color;
      swatches.append(swatch);
    }
    wrap.append(tile(swatches, [name, [tone.light, tone.base, tone.shade, tone.accent].join(' ')]));
  }
}

// 4. Lures.
{
  const section = sheet('lures', 'Lures', 'The basket: eight lures, offered three at a time.');
  const wrap = grid(section, 8);
  for (const lure of LURES) wrap.append(tile(canvas(lureGrid(lure), 6, LURE_LABELS[lure]), [LURE_LABELS[lure]]));
}

// 5. Places: every world at each of its hideouts, with the nookling peeking.
{
  const section = sheet('places', 'Places', `${PLACES.length} places, each with its hiding spots.`);
  for (const place of PLACES) {
    section.append(el('h3', '', place.name));
    const wrap = grid(section, place.hideouts.length);
    place.hideouts.forEach((hideout, index) => {
      const view = el('canvas', 'lib-world');
      const figure = tile(view, [HIDEOUT_LABELS[hideout]]);
      wrap.append(figure);
      const seed = `library:${place.name}:${hideout}`;
      const day = { ...generateDay(`cast:${CAST[(index * 7 + place.name.length) % CAST.length]!.name}`), place, hideout };
      requestAnimationFrame(() => new Scene(view, seed, day).setReveal(1, true));
    });
  }
}

// 6. Home: keepsakes, accessories, stump upgrades, and the yard as it grows.
{
  const section = sheet('gifts', 'Home', 'Gifts friends bring: keepsakes, things to wear, and the stump.');
  const friend = cast.find(({ member }) => member.name === 'Mopsy') ?? cast[0]!;
  section.append(el('h3', '', 'Keepsakes'));
  const keep = grid(section, 8);
  for (const gift of GIFTS.filter((item) => isPlaceable(item))) {
    keep.append(tile(canvas(giftGrid(gift, friend.day.creature, friend.day.place), 3, GIFT_LABELS[gift]), [GIFT_LABELS[gift]]));
  }
  section.append(el('h3', '', 'Things to wear'));
  const wear = grid(section, 8);
  for (const item of WEARABLES) wear.append(tile(canvas(dressedGrid(friend.day.creature, 'idle', item), 3, GIFT_LABELS[item]), [GIFT_LABELS[item]], friend.day.place.ground));
  section.append(el('h3', '', 'Stump upgrades'));
  const up = grid(section, 7);
  for (const step of STUMP_UPGRADES) up.append(tile(canvas(upgradeGrid(step), 3, UPGRADE_LABELS[step]), [UPGRADE_LABELS[step]]));
}
{
  const section = sheet('yard', 'The yard', 'Home as the stump grows, one upgrade at a time.');
  const wrap = grid(section, 4);
  const friends: Friend[] = cast.slice(0, 6).map(({ member, day }) => ({ seed: `cast:${member.name}`, creature: day.creature, name: member.name, met: '2026-12-07', place: day.place.name, isNew: false }));
  for (let level = 0; level <= STUMP_UPGRADES.length; level += 1) {
    const view = el('canvas', 'lib-yard');
    wrap.append(tile(view, [level ? `${level} · ${UPGRADE_LABELS[STUMP_UPGRADES[level - 1]!]}` : 'A bare stump']));
    requestAnimationFrame(() => {
      const home = new HomeScene(view, { onTap: () => {}, onMove: () => {}, onSelect: () => {} });
      home.set(friends.slice(0, Math.min(friends.length, level + 1)), [], level);
      home.setKeepsakes([]);
      home.start();
    });
  }
}

// 7. Icons.
{
  const section = sheet('icons', 'Icons', 'Small marks for facts, steps and the How to play.');
  const wrap = grid(section, 11);
  for (const icon of ICONS) wrap.append(tile(canvas(iconGrid(icon), 4, icon), [icon]));
}

document.body.dataset.ready = '1';
