/**
 * Video thumbnails (1280x720), drawn by the game's own code. Bundled and opened
 * by tools/library/thumbnail.mjs, which saves each <section> as a PNG.
 */
import { generateDay, PLACES } from '../../src/shared/nooklings';
import { CAST } from '../../src/shared/roster';
import { creatureGrid, gridCanvas, lureGrid, silhouette, type Expression } from '../../src/client/pixels';
import { Scene } from '../../src/client/scene';
import { HomeScene, type Friend } from '../../src/client/home';
import { STUMP_UPGRADES, LURES } from '../../src/shared/nooklings';

function el<K extends keyof HTMLElementTagNameMap>(tag: K, className = '', text = ''): HTMLElementTagNameMap[K] {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text) node.textContent = text;
  return node;
}

const cast = new Map(CAST.map((member) => [member.name, generateDay(`cast:${member.name}`)]));
const day = (name: string) => cast.get(name) ?? generateDay(`cast:${name}`);

/** A nookling sprite, scaled up, placed absolutely. */
function sprite(name: string, scale: number, x: number, y: number, expression: Expression = 'loves', shadow = ''): HTMLCanvasElement {
  let grid = creatureGrid(day(name).creature, expression);
  if (shadow) grid = silhouette(grid, shadow);
  const canvas = gridCanvas(grid, scale, name);
  canvas.className = shadow ? 'th-sprite th-shadow' : 'th-sprite';
  canvas.style.left = `${x}px`;
  canvas.style.top = `${y}px`;
  return canvas;
}

function lure(index: number, scale: number, x: number, y: number, rotate = 0): HTMLCanvasElement {
  const canvas = gridCanvas(lureGrid(LURES[index % LURES.length]!), scale, 'lure');
  canvas.className = 'th-sprite';
  canvas.style.left = `${x}px`;
  canvas.style.top = `${y}px`;
  canvas.style.transform = `rotate(${rotate}deg)`;
  return canvas;
}

function frame(id: string): HTMLElement {
  const section = el('section', 'th');
  section.id = id;
  document.body.append(section);
  return section;
}

function friends(names: string[]): Friend[] {
  return names.map((name) => ({ seed: `cast:${name}`, creature: day(name).creature, name, met: '2026-12-07', place: day(name).place.name, isNew: false }));
}

function yard(section: HTMLElement, names: string[]): void {
  const view = el('canvas', 'th-bg');
  section.append(view);
  requestAnimationFrame(() => {
    const home = new HomeScene(view, { onTap: () => {}, onMove: () => {}, onSelect: () => {} });
    home.set(friends(names), [], STUMP_UPGRADES.length);
    home.setKeepsakes([]);
    home.start();
  });
}

function title(section: HTMLElement, text: string, x: number, y: number, size: number): HTMLElement {
  const node = el('h1', 'th-title', text);
  node.style.left = `${x}px`;
  node.style.top = `${y}px`;
  node.style.fontSize = `${size}px`;
  section.append(node);
  return node;
}

function tag(section: HTMLElement, text: string, x: number, y: number, rotate: number, kind = ''): HTMLElement {
  const node = el('p', `th-tag ${kind}`, text);
  node.style.left = `${x}px`;
  node.style.top = `${y}px`;
  node.style.transform = `rotate(${rotate}deg)`;
  section.append(node);
  return node;
}

function heart(section: HTMLElement, x: number, y: number, size: number): void {
  const node = el('span', 'th-heart', '♥');
  node.style.left = `${x}px`;
  node.style.top = `${y}px`;
  node.style.fontSize = `${size}px`;
  section.append(node);
}

// A. The yard: friends crowd the camera in front of the stump.
{
  const section = frame('thumb-yard');
  yard(section, ['Bramble', 'Dewlet', 'Mossmop', 'Fennick', 'Mallow']);
  section.append(el('div', 'th-vignette'));
  title(section, 'Nooklings', 52, 26, 168);
  tag(section, 'lure a shy friend out', 66, 236, -3, 'th-sticky');
  section.append(sprite('Grizzle', 11, 740, 250), sprite('Pipkin', 10, 500, 380), sprite('Wispet', 9, 1000, 400));
  heart(section, 1040, 230, 70);
  heart(section, 690, 330, 52);
}

// B. Who's hiding? A shadow in the nook, and the friend it turns out to be.
{
  const section = frame('thumb-peek');
  const place = PLACES.find((item) => item.name === 'Lantern hollow') ?? PLACES[0]!;
  const view = el('canvas', 'th-bg');
  section.append(view);
  const hiding = { ...day('Grizzle'), place, hideout: place.hideouts[0]! };
  requestAnimationFrame(() => new Scene(view, 'thumb:peek', hiding).setReveal(0, true));
  section.append(el('div', 'th-vignette th-dark'));
  title(section, 'Who is hiding?', 0, 36, 132).classList.add('th-center');
  section.append(sprite('Grizzle', 13, 40, 250, 'idle', '#191424'));
  section.append(el('div', 'th-arrow'));
  section.append(sprite('Grizzle', 13, 820, 250, 'loves'));
  heart(section, 1150, 230, 80);
  section.append(lure(1, 7, 530, 530, -10), lure(4, 7, 640, 560, 8));
  tag(section, 'Nooklings', 470, 196, -3, 'th-brand');
}

// C. The trio on warm paper: simple, bold, readable at any size.
{
  const section = frame('thumb-paper');
  section.append(el('div', 'th-burst'));
  title(section, 'Nooklings', 0, 40, 176).classList.add('th-center');
  tag(section, 'a cozy daily game on Reddit', 380, 238, -2, 'th-sticky');
  section.append(sprite('Pipkin', 11, 150, 330), sprite('Grizzle', 13, 470, 270), sprite('Wispet', 11, 860, 330));
  heart(section, 790, 340, 64);
  heart(section, 360, 380, 44);
  section.append(lure(0, 6, 90, 600, -12), lure(2, 6, 1110, 590, 10));
}

document.body.dataset.ready = '1';
