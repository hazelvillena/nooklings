import type { Creature } from '../shared/nooklings';
import type { GuideStep } from '../shared/guide';
import { creatureGrid, gridCanvas } from './pixels';
import { iconGrid } from './icons';
import { h, query, replay } from './design/dom';

/**
 * Today's nookling as the guide: a small card with leaf pips, the nookling,
 * one line in its voice, a plain button and a quiet Later. On phones it sits
 * at the bottom, above the thumb; on wide screens it stands beside the thing
 * to tap, with a tail. It points (a soft outline, a paw when you seem stuck)
 * and never covers a tap.
 */
export type BuddyView = {
  /** One short line in the nookling's voice. */
  line: string;
  /** What the step is, for screen readers ("place your keepsake"). */
  label: string;
  /** A plain button label, shown when the target is somewhere else (another tab, a closed fold). */
  action?: string;
  /** What to tap or do: it gets the outline and the paw. */
  target?: HTMLElement;
  /** What the card stands beside, if not the target itself. */
  anchor?: HTMLElement;
  /** Where keyboard focus goes, if not the target's first control. */
  focus?: HTMLElement;
  /** A side to try first on wide screens, e.g. below a tab so the title bar's buttons stay clear. */
  prefer?: 'right' | 'left' | 'below' | 'above';
};

const IDLE_MS = 5000;
/** The two-window layout (game.css): the card stands beside its target there. */
const WIDE = '(min-width: 640px) and (min-aspect-ratio: 1/1)';
const still = (): boolean =>
  window.matchMedia('(prefers-reduced-motion: reduce)').matches;

const root = query<HTMLElement>('#buddy');
const card = query<HTMLElement>('#buddy-card');
const pips = query<HTMLOListElement>('#buddy-pips');
const art = query<HTMLElement>('#buddy-art');
const say = query<HTMLParagraphElement>('#buddy-say');
const go = query<HTMLButtonElement>('#buddy-go');
const later = query<HTMLButtonElement>('#buddy-later');
const live = query<HTMLParagraphElement>('#buddy-live');
const paw = query<HTMLElement>('#buddy-paw');

let view: BuddyView | undefined;
let spotlit: HTMLElement | undefined;
let idleTimer: number | undefined;
let dimTimer: number | undefined;
let frame = 0;
let artSeed = '';

paw.replaceChildren(gridCanvas(iconGrid('paw'), 3, ''));

/** Today's nookling, drawn once a day. */
export function setBuddy(seed: string, creature: Creature): void {
  if (artSeed === seed) return;
  artSeed = seed;
  art.replaceChildren(gridCanvas(creatureGrid(creature, 'loves'), 2, ''));
}

export function onBuddy(handlers: { go: () => void; later: () => void }): void {
  go.addEventListener('click', handlers.go);
  later.addEventListener('click', handlers.later);
  // Any tap or key means you're not stuck: the paw waits again.
  const awake = (): void => {
    paw.hidden = true;
    armIdle();
  };
  document.addEventListener('pointerdown', awake, { capture: true });
  document.addEventListener('keydown', awake, { capture: true });
  // Stay beside the target while things scroll or resize.
  document.addEventListener('scroll', schedulePlace, {
    capture: true,
    passive: true,
  });
  window.addEventListener('resize', schedulePlace);
}

export function buddyShown(): boolean {
  return !root.hidden;
}

/** Leaf pips: filled for done, empty for left for later, ringed for now. */
export function renderPips(plan: readonly GuideStep[], label: string): void {
  const now = plan.findIndex((step) => step.status === 'todo');
  const before = [...pips.children].map((pip) =>
    pip.className.includes('is-done')
  );
  pips.replaceChildren(
    ...plan.map((step, index) =>
      h(
        'li',
        {
          className: `buddy-pip is-${step.status}${index === now ? ' is-now' : ''}`,
        },
        [gridCanvas(iconGrid('leaf'), 2, '')]
      )
    )
  );
  // A pip that just filled pops, with a little sparkle rising from it.
  [...pips.children].forEach((pip, index) => {
    if (
      plan[index]?.status === 'done' &&
      before.length === plan.length &&
      !before[index]
    ) {
      replay(pip as HTMLElement, 'is-pop');
      sparkle(pip as HTMLElement);
    }
  });
  pips.setAttribute(
    'aria-label',
    now >= 0
      ? `Step ${now + 1} of ${plan.length}: ${label}`
      : "Today's steps are finished"
  );
}

/** Show a step: the line, the button, the outline; `fresh` also brings it into view and focus. */
export function showStep(
  next: BuddyView,
  fresh: boolean,
  announce: string
): void {
  const changed = view?.line !== next.line || view?.target !== next.target;
  // A new place to point at is a fresh start: into view, and focus there.
  if (view?.target !== next.target && next.target) fresh = true;
  view = next;
  root.hidden = false;
  document.body.classList.add('has-buddy');
  say.textContent = next.line;
  go.hidden = !next.action;
  go.textContent = next.action ?? '';
  spot(next.target, fresh);
  if (changed) {
    replay(card, 'is-hop');
    live.textContent = announce;
  }
  if (fresh && next.target) {
    const target = next.target;
    // Phones: bring it into view. Wide screens: keyboard focus moves there too.
    const visible = target.getBoundingClientRect();
    if (
      visible.top < 0 ||
      visible.bottom > window.innerHeight - card.offsetHeight
    ) {
      target.scrollIntoView({
        block: 'center',
        behavior: still() ? 'instant' : 'smooth',
      });
    }
    if (window.matchMedia(WIDE).matches)
      (next.focus ?? focusable(target))?.focus({ preventScroll: true });
  }
  armIdle();
  schedulePlace();
}

/** A cheer in the bubble, and a hop. */
export function cheer(line: string): void {
  say.textContent = line;
  go.hidden = true;
  replay(art, 'is-cheer');
  spot(undefined, false);
  paw.hidden = true;
}

/** The name the player gave it flips onto the nookling, which spins. */
export function nameTag(name: string): void {
  const tag = h('span', { className: 'buddy-tag', text: name });
  art.querySelector('.buddy-tag')?.remove();
  art.append(tag);
  replay(art, 'is-spin');
}

export function hideBuddy(): void {
  root.hidden = true;
  paw.hidden = true;
  document.body.classList.remove('has-buddy');
  spot(undefined, false);
  view = undefined;
  window.clearTimeout(idleTimer);
}

/** The last pip filled: the pips fly together into one leaf, then the card goes. */
export function gatherPips(): Promise<void> {
  const box = pips.getBoundingClientRect();
  for (const pip of pips.children) {
    const rect = pip.getBoundingClientRect();
    (pip as HTMLElement).style.setProperty(
      '--to',
      `${box.left + box.width / 2 - (rect.left + rect.width / 2)}px`
    );
  }
  replay(pips, 'is-gathering');
  return new Promise((resolve) =>
    window.setTimeout(resolve, still() ? 0 : 520)
  );
}

function spot(target: HTMLElement | undefined, fresh: boolean): void {
  if (spotlit !== target) {
    spotlit?.classList.remove('is-spotlit', 'is-dimming');
    spotlit = target;
  }
  if (!target) return;
  target.classList.add('is-spotlit');
  if (fresh) {
    // The rest dims a little for a moment, then the outline alone keeps pointing.
    target.classList.add('is-dimming');
    window.clearTimeout(dimTimer);
    dimTimer = window.setTimeout(
      () => target.classList.remove('is-dimming'),
      1600
    );
  }
}

function focusable(target: HTMLElement): HTMLElement | undefined {
  if (target.matches('button, summary, [tabindex], a, input')) return target;
  return (
    target.querySelector<HTMLElement>(
      'summary, button:not([disabled]):not([hidden]), [tabindex="0"]'
    ) ?? undefined
  );
}

/** Stuck for a few seconds: a paw bobs over the target and the bubble wiggles once. */
function armIdle(): void {
  window.clearTimeout(idleTimer);
  if (root.hidden || !view?.target) return;
  idleTimer = window.setTimeout(() => {
    if (root.hidden || !view?.target) return;
    paw.hidden = false;
    placePaw();
    replay(card, 'is-wiggle');
  }, IDLE_MS);
}

function schedulePlace(): void {
  if (frame) return;
  frame = requestAnimationFrame(() => {
    frame = 0;
    place();
    if (!paw.hidden) placePaw();
  });
}

/** Beside the target on wide screens, docked at the bottom on phones or when the target is out of view. */
function place(): void {
  if (root.hidden) return;
  document.body.style.setProperty(
    '--buddy-room',
    `${card.offsetHeight + 16}px`
  );
  const anchor = view?.anchor ?? view?.target;
  const rect = anchor?.getBoundingClientRect();
  const width = card.offsetWidth;
  const height = card.offsetHeight;
  const vw = window.innerWidth;
  const vh = window.innerHeight;
  const inView =
    rect &&
    rect.width > 0 &&
    rect.bottom > 0 &&
    rect.top < vh &&
    rect.right > 0 &&
    rect.left < vw;
  if (!window.matchMedia(WIDE).matches || !rect || !inView) {
    root.dataset.side = 'dock';
    card.style.removeProperty('--x');
    card.style.removeProperty('--y');
    return;
  }
  const gap = 16;
  const clampY = (y: number) => Math.min(Math.max(8, y), vh - height - 8);
  const clampX = (x: number) => Math.min(Math.max(8, x), vw - width - 8);
  const options: [string, number, number][] = [
    [
      'right',
      rect.right + gap,
      clampY(rect.top + rect.height / 2 - height / 2),
    ],
    [
      'left',
      rect.left - gap - width,
      clampY(rect.top + rect.height / 2 - height / 2),
    ],
    [
      'below',
      clampX(rect.left + rect.width / 2 - width / 2),
      rect.bottom + gap,
    ],
    [
      'above',
      clampX(rect.left + rect.width / 2 - width / 2),
      rect.top - gap - height,
    ],
  ];
  const fits = ([, x, y]: [string, number, number]) =>
    x >= 8 && y >= 8 && x + width <= vw - 8 && y + height <= vh - 8;
  const preferred = view?.prefer;
  if (preferred)
    options.sort(
      (a, b) => Number(b[0] === preferred) - Number(a[0] === preferred)
    );
  const [side, x, y] = options.find(fits) ?? ['dock', 0, 0];
  root.dataset.side = side;
  if (side === 'dock') return;
  card.style.setProperty('--x', `${Math.round(x)}px`);
  card.style.setProperty('--y', `${Math.round(y)}px`);
  // The tail points at the middle of the target.
  const tail =
    side === 'right' || side === 'left'
      ? rect.top + rect.height / 2 - y
      : rect.left + rect.width / 2 - x;
  card.style.setProperty(
    '--tail',
    `${Math.round(Math.min(Math.max(14, tail), (side === 'right' || side === 'left' ? height : width) - 14))}px`
  );
}

function placePaw(): void {
  const rect = view?.target?.getBoundingClientRect();
  if (!rect) return;
  const size = paw.offsetWidth || 33;
  const below = rect.top - size < 4;
  paw.classList.toggle('is-below', below);
  paw.style.left = `${Math.round(rect.left + Math.min(rect.width / 2, 120) - size / 2)}px`;
  paw.style.top = `${Math.round(below ? rect.bottom + 2 : rect.top - size - 2)}px`;
}

/** A few pixels rise from a filled pip. */
function sparkle(from: HTMLElement): void {
  if (still()) return;
  for (let index = 0; index < 5; index += 1) {
    const bit = h('span', {
      className: 'buddy-spark',
      style: {
        '--dx': `${(index - 2) * 6}px`,
        'animation-delay': `${index * 30}ms`,
      },
    });
    from.append(bit);
    window.setTimeout(() => bit.remove(), 700);
  }
}
