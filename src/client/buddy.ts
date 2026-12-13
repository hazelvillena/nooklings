import type { GuideStatus } from '../shared/guide';
import { gridCanvas, type Grid } from './pixels';
import { iconGrid } from './icons';
import { h, query, replay } from './design/dom';

/**
 * Today's nookling as a guide, for the first round (the coach) and for the
 * rest of the day (the journey): a small card with leaf pips, the nookling,
 * one line in its voice, a plain button and a quiet Later. On phones it
 * docks at the bottom, above the thumb (or at the top, over the scene, while
 * you play); on wide screens it stands beside the thing to tap, with a tail.
 * It points (a soft outline, a small arrow when you seem stuck) and never covers a tap.
 */
export type BuddyView = {
  /** One short line in the nookling's voice. */
  line: string;
  /** What the step is, for screen readers ("place your keepsake"). */
  label: string;
  /** A plain button label, shown when the target is somewhere else (another tab, a closed fold). */
  action?: string;
  /** What to tap or do: it gets the outline and the arrow. */
  target?: HTMLElement;
  /** What the card stands beside, if not the target itself. */
  anchor?: HTMLElement;
  /** Where keyboard focus goes, if not the target's first control. */
  focus?: HTMLElement;
  /** A side to try first on wide screens, e.g. below a tab so the title bar's buttons stay clear. */
  prefer?: 'right' | 'left' | 'below' | 'above';
  /** More to light up with the target, e.g. the field note with the lures. */
  also?: HTMLElement[];
  /** Wide screens: stand outside this box (e.g. the whole panel), level with the target. */
  beside?: HTMLElement;
  /** A spot inside the target to point the arrow at, e.g. one keepsake in the yard. */
  point?: () => DOMRect | undefined;
  /** Point without scrolling anything: the play screen already fits, so the tray stays put. */
  stay?: boolean;
  /** Show the arrow at once instead of after a pause (a small target in a big one). */
  pointNow?: boolean;
  /** Phones: dock at the top (over the scene) instead of the bottom. */
  dock?: 'top' | 'bottom';
  /** Offer a quiet "Skip to the end": leave the rest of today's steps for later. */
  skipAll?: boolean;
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
const skipAll = query<HTMLButtonElement>('#buddy-skip');
const live = query<HTMLParagraphElement>('#buddy-live');
const paw = query<HTMLElement>('#buddy-paw');

let view: BuddyView | undefined;
/** Pointing without the card (pointAt). */
let pointing = false;
let spotlit: HTMLElement[] = [];
let idleTimer: number | undefined;
let dimTimer: number | undefined;
let frame = 0;
let movingTimer: number | undefined;
/** A new step was shown while the card was stepping aside. */
let moved = false;
let artSeed = '';

paw.replaceChildren(gridCanvas(iconGrid('arrow'), 2, ''));

/** The nookling in the card: hidden as a silhouette while you play, delighted after. */
export function setBuddy(key: string, grid: Grid): void {
  if (artSeed === key) return;
  artSeed = key;
  art.replaceChildren(gridCanvas(grid, 2, ''));
}

export function onBuddy(handlers: { go: () => void; later: () => void; skipAll: () => void }): void {
  go.addEventListener('click', () => {
    // The step moves somewhere else: step aside until the next spot is known,
    // so the card never lingers over the new target (back after 1.5 s at most).
    card.classList.add('is-moving');
    window.clearTimeout(movingTimer);
    movingTimer = window.setTimeout(() => card.classList.remove('is-moving'), 1500);
    handlers.go();
  });
  later.addEventListener('click', handlers.later);
  skipAll.addEventListener('click', handlers.skipAll);
  // Any tap or key means you're not stuck: the arrow waits again.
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
export function renderPips(
  statuses: readonly GuideStatus[],
  label: string
): void {
  const plan = statuses.map((status) => ({ status }));
  pips.hidden = plan.length === 0;
  const now = plan.findIndex((step) => step.status === 'todo');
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
  pointing = false;
  root.hidden = false;
  document.body.classList.add('has-buddy');
  root.dataset.dock = next.dock ?? 'bottom';
  say.textContent = next.line;
  go.hidden = !next.action;
  go.textContent = next.action ?? '';
  skipAll.hidden = !next.skipAll;
  spot([...(next.target ? [next.target] : []), ...(next.also ?? [])], fresh);
  if (changed) {
    replay(card, 'is-hop');
    live.textContent = announce;
  }
  bringIn(next, fresh, card.offsetHeight);
  armIdle();
  if (next.pointNow) {
    paw.hidden = false;
    placePaw();
  }
  if (card.classList.contains('is-moving')) moved = true;
  schedulePlace();
}

/**
 * Point without the card: the outline, the arrow when idle, focus. For a guide
 * that speaks from somewhere else on screen (the first round's coach, which
 * lives in the scene's status bar).
 */
export function pointAt(next: BuddyView, fresh: boolean): void {
  if (view?.target !== next.target && next.target) fresh = true;
  view = next;
  pointing = true;
  spot([...(next.target ? [next.target] : []), ...(next.also ?? [])], fresh);
  bringIn(next, fresh, 0);
  armIdle();
}

/** Ends pointing without the card; a card step that took over is left alone. */
export function stopPointing(): void {
  if (!pointing) return;
  pointing = false;
  paw.hidden = true;
  spot([], false);
  view = undefined;
  window.clearTimeout(idleTimer);
}

/** Phones: bring the target into view. Wide screens: keyboard focus moves there too. */
function bringIn(next: BuddyView, fresh: boolean, cover: number): void {
  if (!fresh || !next.target) return;
  const target = next.target;
  const visible = target.getBoundingClientRect();
  if (!next.stay && (visible.top < 0 || visible.bottom > window.innerHeight - cover)) {
    target.scrollIntoView({
      block: 'center',
      behavior: still() ? 'instant' : 'smooth',
    });
  }
  if (window.matchMedia(WIDE).matches)
    (next.focus ?? focusable(target))?.focus({ preventScroll: true });
}

/** A cheer in the bubble, and a hop. */
export function cheer(line: string): void {
  say.textContent = line;
  go.hidden = true;
  replay(art, 'is-cheer');
  spot([], false);
  paw.hidden = true;
}

/** The nookling spins for its new name (the name itself shows on the card, not here). */
export function nameTag(): void {
  replay(art, 'is-spin');
}

export function hideBuddy(): void {
  root.hidden = true;
  paw.hidden = true;
  document.body.classList.remove('has-buddy');
  spot([], false);
  view = undefined;
  window.clearTimeout(idleTimer);
}


function spot(targets: HTMLElement[], fresh: boolean): void {
  for (const old of spotlit) {
    if (!targets.includes(old))
      old.classList.remove('is-spotlit', 'is-dimming');
  }
  spotlit = targets;
  for (const target of targets) target.classList.add('is-spotlit');
  const [first] = targets;
  if (fresh && first) {
    // The rest dims a little for a moment, then the outline alone keeps pointing.
    first.classList.add('is-dimming');
    window.clearTimeout(dimTimer);
    dimTimer = window.setTimeout(
      () => first.classList.remove('is-dimming'),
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
  const active = () => (!root.hidden || pointing) && Boolean(view?.target);
  if (!active()) return;
  idleTimer = window.setTimeout(() => {
    if (!active()) return;
    paw.hidden = false;
    placePaw();
    if (!root.hidden) replay(card, 'is-wiggle');
  }, IDLE_MS);
}

function schedulePlace(): void {
  if (frame) return;
  frame = requestAnimationFrame(() => {
    frame = 0;
    place();
    if (!paw.hidden) placePaw();
    // Placed for the new step: show again.
    if (moved) {
      moved = false;
      window.clearTimeout(movingTimer);
      // A frame later, so the jump to the new spot happens out of sight.
      requestAnimationFrame(() => card.classList.remove('is-moving'));
    }
  });
}

/** Wide and docked: sit just above the status line, so the line you read stays clear. */
function dockAboveStatus(vh: number): void {
  const line = document.querySelector('#status')?.getBoundingClientRect();
  if (line && line.height > 0) {
    root.style.setProperty('--dock-bottom', `${Math.round(vh - line.top + 12)}px`);
    root.style.setProperty('--dock-left', `${Math.round(line.left + 12)}px`);
  } else {
    root.style.removeProperty('--dock-bottom');
    root.style.removeProperty('--dock-left');
  }
}

/** Beside the target on wide screens, docked at the bottom on phones or when the target is out of view. */
function place(): void {
  if (root.hidden) return;
  document.body.classList.toggle('has-buddy', root.dataset.dock !== 'top');
  document.body.style.setProperty(
    '--buddy-room',
    `${card.offsetHeight + 16}px`
  );
  // Docked at the top: just under the game window's title bar, so its buttons stay free.
  const bar = document
    .querySelector('.window-titlebar')
    ?.getBoundingClientRect();
  root.style.setProperty(
    '--top-room',
    `${Math.max(0, Math.round(bar ? bar.bottom : 0))}px`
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
  if (!window.matchMedia(WIDE).matches) {
    // Phones: dock at whichever edge keeps the bubble near, but never over, what to tap.
    const spotRect = view?.point?.() ?? rect;
    const covered = spotRect && inView && spotRect.bottom > vh - height - 16 && spotRect.top > height + 64;
    const dock = covered ? 'top' : (view?.dock ?? 'bottom');
    if (root.dataset.dock !== dock) {
      root.dataset.dock = dock;
      document.body.classList.toggle('has-buddy', dock !== 'top');
    }
  }
  if (!window.matchMedia(WIDE).matches || !rect || !inView) {
    root.dataset.side = 'dock';
    dockAboveStatus(vh);
    card.style.removeProperty('--x');
    card.style.removeProperty('--y');
    return;
  }
  const gap = 16;
  const clampY = (y: number) => Math.min(Math.max(8, y), vh - height - 8);
  const clampX = (x: number) => Math.min(Math.max(8, x), vw - width - 8);
  const beside = view?.beside?.getBoundingClientRect();
  const middle = clampY(rect.top + rect.height / 2 - height / 2);
  const options: [string, number, number][] = [
    ...(beside
      ? ([
          ['left', beside.left - gap - width, middle],
          ['right', beside.right + gap, middle],
        ] as [string, number, number][])
      : []),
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
  // Never over what it points at: the target (and the spot pointed at)
  // plus a margin stays clear, as do cards to read; else the next side is tried.
  // A pointed spot (a keepsake in the yard) only needs itself kept clear.
  // Cards you read stay clear too: the reward card after a round.
  const cards = [...document.querySelectorAll<HTMLElement>('.reward')].map((card) => card.getBoundingClientRect());
  const keepClear = [view?.point ? undefined : view?.target?.getBoundingClientRect(), rect, ...cards].filter(
    (box): box is DOMRect => Boolean(box && box.width)
  );
  const covers = (x: number, y: number) =>
    keepClear.some(
      (box) =>
        x < box.right + 8 &&
        x + width > box.left - 8 &&
        y < box.bottom + 8 &&
        y + height > box.top - 8
    );
  const fits = ([, x, y]: [string, number, number]) =>
    x >= 8 &&
    y >= 8 &&
    x + width <= vw - 8 &&
    y + height <= vh - 8 &&
    !covers(x, y);
  const preferred = view?.prefer;
  if (preferred)
    options.sort(
      (a, b) => Number(b[0] === preferred) - Number(a[0] === preferred)
    );
  const [side, x, y] = options.find(fits) ?? ['dock', 0, 0];
  root.dataset.side = side;
  if (side === 'dock') {
    dockAboveStatus(vh);
    return;
  }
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

type PawSide = 'right' | 'left' | 'below' | 'above';

/**
 * The paw sits at the target's corner, never on words: beside it when there
 * is room, else straddling its bottom (or top) edge, sliding along until no
 * text is under it.
 */
function placePaw(): void {
  const rect = view?.point?.() ?? view?.target?.getBoundingClientRect();
  if (!rect) return;
  const size = paw.offsetWidth || 33;
  const vw = window.innerWidth;
  const small = rect.height < size * 1.5;
  const sideTop = small ? rect.top + rect.height / 2 - size / 2 : rect.bottom - size;
  const words = textNear(rect, size);
  const free = (left: number, top: number): boolean =>
    left >= 2 &&
    left + size <= vw - 2 &&
    top >= 0 &&
    !words.some((word) => word.left < left + size && word.right > left && word.top < top + size && word.bottom > top);
  const candidates: [number, number, PawSide][] = [
    [rect.right + 4, sideTop, 'right'],
    [rect.left - 4 - size, sideTop, 'left'],
  ];
  // Along the bottom edge, then the top edge, from the right corner inward.
  for (const [top, side] of [
    [rect.bottom + 2, 'below'],
    [rect.top - size - 2, 'above'],
  ] as const) {
    for (let left = rect.right - size - 8; left >= rect.left; left -= size / 2) candidates.push([left, top, side]);
  }
  const [left, top, side] = candidates.find(([x, y]) => free(x, y)) ?? [rect.right - size - 8, rect.bottom + 2, 'below'];
  paw.dataset.side = side;
  paw.style.left = `${Math.round(left)}px`;
  paw.style.top = `${Math.round(top)}px`;
}

/** Visible words around a target (its own included), as line boxes. */
function textNear(rect: DOMRect, pad: number): DOMRect[] {
  const area = { left: rect.left - pad - 8, right: rect.right + pad + 8, top: rect.top - pad - 8, bottom: rect.bottom + pad + 8 };
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  const range = document.createRange();
  const boxes: DOMRect[] = [];
  for (let node = walker.nextNode(); node; node = walker.nextNode()) {
    if (!node.textContent?.trim() || paw.contains(node)) continue;
    const parent = node.parentElement;
    if (!parent || parent.closest('[hidden], .sr-only, .visually-hidden')) continue;
    range.selectNodeContents(node);
    for (const box of range.getClientRects()) {
      if (box.width && box.right > area.left && box.left < area.right && box.bottom > area.top && box.top < area.bottom) boxes.push(box);
    }
  }
  return boxes;
}

