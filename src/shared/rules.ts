/**
 * Core puzzle rules: the lures, how a nookling reacts to an offer, and the
 * fixed phrases players can leave as field notes. Pure code, shared by the
 * browser and the server.
 */

export const LURES = ['berry', 'acorn', 'bell', 'feather', 'honey', 'lamp', 'ribbon'] as const;
export type Lure = (typeof LURES)[number];

export const LURE_LABELS: Record<Lure, string> = {
  berry: 'Berry',
  acorn: 'Acorn',
  bell: 'Bell',
  feather: 'Feather',
  honey: 'Honey',
  lamp: 'Lamp',
  ribbon: 'Ribbon',
};

export const SLOTS = 3;
export const MAX_TRIES = 5;

/** How a nookling reacts to one lure in one slot of the dish. */
export type Reaction = 'loves' | 'curious' | 'ignores';

export type OfferResult = { offer: Lure[]; reactions: Reaction[]; befriended: boolean };

export function isLure(value: unknown): value is Lure {
  return typeof value === 'string' && LURES.some((lure) => lure === value);
}

export function isReaction(value: unknown): value is Reaction {
  return value === 'loves' || value === 'curious' || value === 'ignores';
}

/** A valid offer is SLOTS different lures. */
export function isValidOffer(value: unknown): value is Lure[] {
  return (
    Array.isArray(value) &&
    value.length === SLOTS &&
    value.every(isLure) &&
    new Set(value).size === SLOTS
  );
}

/**
 * Score an offer. Lures are unique on both sides, so there are no duplicate
 * edge cases: a lure is loved in the right slot, curious elsewhere, or ignored.
 */
export function evaluateOffer(offer: Lure[], answer: Lure[]): OfferResult {
  const reactions = offer.map((lure, index): Reaction => {
    if (answer[index] === lure) return 'loves';
    if (answer.includes(lure)) return 'curious';
    return 'ignores';
  });
  return { offer, reactions, befriended: reactions.every((reaction) => reaction === 'loves') };
}

export const NOTE_TEMPLATES = [
  'It perked up at the {lure}.',
  "Don't bother with the {lure}.",
  'The {lure} goes {slot}.',
  'It sniffed the {lure}, but not there.',
  'Be patient. It is shy.',
  'Start with something sweet.',
  'It loves shiny things.',
] as const;

export const NOTE_SLOTS = ['first', 'in the middle', 'last'] as const;

export type NoteDraft = { template: number; lure?: Lure; slot?: number };

export function templateNeedsLure(template: number): boolean {
  return (NOTE_TEMPLATES[template] ?? '').includes('{lure}');
}

export function templateNeedsSlot(template: number): boolean {
  return (NOTE_TEMPLATES[template] ?? '').includes('{slot}');
}

export function isValidNote(value: unknown): value is NoteDraft {
  if (typeof value !== 'object' || value === null) return false;
  const template: unknown = Reflect.get(value, 'template');
  const lure: unknown = Reflect.get(value, 'lure');
  const slot: unknown = Reflect.get(value, 'slot');
  if (typeof template !== 'number' || !Number.isInteger(template)) return false;
  if (template < 0 || template >= NOTE_TEMPLATES.length) return false;
  if (templateNeedsLure(template) ? !isLure(lure) : lure !== undefined) return false;
  if (templateNeedsSlot(template)) {
    if (typeof slot !== 'number' || !Number.isInteger(slot) || slot < 0 || slot >= SLOTS) return false;
  } else if (slot !== undefined) {
    return false;
  }
  return true;
}

export function renderNote(note: NoteDraft): string {
  const template = NOTE_TEMPLATES[note.template] ?? '';
  return template
    .replace('{lure}', note.lure ? LURE_LABELS[note.lure].toLowerCase() : '')
    .replace('{slot}', note.slot === undefined ? '' : (NOTE_SLOTS[note.slot] ?? ''));
}
