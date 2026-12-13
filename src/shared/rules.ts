import { createRandom, hashString, shuffled } from './random';

/**
 * Core puzzle rules: the lures, how a nookling reacts to an offer, and the
 * fixed phrases players can leave as field notes. Pure code, shared by the
 * browser and the server.
*/

/** Every lure in the game: all eight are in the basket every day. */
export const LURES = ['berry', 'acorn', 'bell', 'feather', 'honey', 'lamp', 'ribbon', 'pinecone'] as const;
export type Lure = (typeof LURES)[number];
/** The everyday basket: all 8 lures. */
export const BASKET: readonly Lure[] = LURES;

export const LURE_LABELS: Record<Lure, string> = {
  berry: 'Berry',
  acorn: 'Acorn',
  bell: 'Bell',
  feather: 'Feather',
  honey: 'Honey',
  lamp: 'Lamp',
  ribbon: 'Ribbon',
  pinecone: 'Pinecone',
};

export const SLOTS = 3;
/** Offers on a normal day. Twist days change it: see triesFor. */
export const MAX_TRIES = 5;
/** The most offers any day can have, for stats that cover every day. */
export const MOST_TRIES = 7;

/**
 * How a nookling reacts to one lure in one slot of the dish. "hush" only
 * happens on Wednesday Whisper days, when it shows hearts and nothing else.
 */
export type Reaction = 'loves' | 'curious' | 'ignores' | 'hush';

/**
 * The weekly rhythm. Most days play the same; two days a week change one
 * rule, so the puzzle isn't solved the same way every day. All simulated
 * with 8 lures and a careful solver (ADR 0025):
 *   Plain days: 5 offers and a field note (96% win, 3.4 offers on average).
 *   Sunday Stumper: 4 offers instead of 5 (84%).
 *   Wednesday Whisper: only hearts show, so 7 offers (98%; with 6 it was 84%).
 *   Four-spot Friday: it wants 4 lures in 4 spots, 5 offers. A careful
 *   solver still wins every time, but there is more to keep track of.
 *   Wild Saturday, the hard one: no field note, 5 offers (95%, 3.7 offers).
 */
export type Twist = 'none' | 'stumper' | 'whisper' | 'four' | 'wild';

/** `rule` is the full explanation (intro, pinned comment); `short` fits the status line. */
export const TWISTS: Record<Exclude<Twist, 'none'>, { name: string; tag: string; rule: string; tip?: string; short: string; tries: number }> = {
  stumper: { name: 'Sunday Stumper', tag: 'Stumper', rule: 'You get 4 offers instead of 5, so make each one count.', short: 'Only 4 offers today.', tries: 4 },
  whisper: {
    name: 'Wednesday Whisper',
    tag: 'Whisper',
    rule: 'Only hearts show. Any other lure just gets a quiet dot, so you get 7 offers instead of 5.',
    tip: 'Keep hearts in place, change one lure at a time.',
    short: 'Only hearts show. 7 offers.',
    tries: 7,
  },
  four: { name: 'Four-spot Friday', tag: '4 spots', rule: 'It wants 4 lures in 4 spots, so only 3 lures in the basket are wrong. Still 5 offers.', short: '4 spots today.', tries: 5 },
  wild: { name: 'Wild Saturday', tag: 'Wild', rule: 'The hard one: no hint today. Its field note, the clue about what it likes, is missing, so the marks are all you have. Still 5 offers.', short: 'No hint today.', tries: 5 },
};

/** Daily posts (YYYY-MM-DD seeds) get the weekday's twist; practice posts never do. */
export function twistFor(seed: string): Twist {
  // Visitors bring a twist of their own: the first Four-spot, the second Whisper.
  const visitor = visitorNumber(seed);
  if (visitor) return visitor === 1 ? 'four' : 'whisper';
  const date = /^(\d{4}-\d{2}-\d{2})(@[a-z-]+)?(~[2-9])?$/.exec(seed)?.[1];
  if (!date) return 'none';
  const weekday = new Date(`${date}T12:00:00Z`).getUTCDay();
  return weekday === 0 ? 'stumper' : weekday === 3 ? 'whisper' : weekday === 5 ? 'four' : weekday === 6 ? 'wild' : 'none';
}

/**
 * Visitors: two passing nooklings a day, met after today's round, just for
 * fun (ADR 0038). Their seeds are `visitor-<date>-<n>`.
 */
export const VISITORS_PER_DAY = 2;

export function visitorSeed(date: string, visitor: number): string {
  return `visitor-${date}-${visitor}`;
}

/** 1 or 2 for a visitor's seed, else undefined. */
export function visitorNumber(seed: string): number | undefined {
  const match = /^visitor-\d{4}-\d{2}-\d{2}-([12])$/.exec(seed);
  return match ? Number(match[1]) : undefined;
}

/** The date a visitor's seed belongs to. */
export function visitorDate(seed: string): string | undefined {
  return /^visitor-(\d{4}-\d{2}-\d{2})-[12]$/.exec(seed)?.[1];
}

/**
 * Today's basket: the same 8 lures every day, in a new order each day, so
 * the basket is read fresh instead of tapped from memory. The order is the
 * same for everyone and stays put all day (keys 1-8 follow it).
 */
export function luresFor(seed: string): readonly Lure[] {
  return shuffled(createRandom(hashString(`basket:${seed}`)), BASKET);
}

/** True when every lure in the offer is in today's basket. */
export function inBasket(offer: readonly Lure[], seed: string): boolean {
  const basket = luresFor(seed);
  return offer.every((lure) => basket.includes(lure));
}

/** How many spots the dish has today: 4 on Four-spot Friday, else 3. */
export function slotsFor(seed: string): number {
  return twistFor(seed) === 'four' ? 4 : SLOTS;
}

/** Tips unlock this many offers in, leaving 2 offers to use them (after the 2nd on Sundays, the 5th on Whisper days). */
export function tipsUnlockAfter(seed: string): number {
  return triesFor(seed) - 2;
}

/** How many offers this day allows. */
export function triesFor(seed: string): number {
  const twist = twistFor(seed);
  return twist === 'none' ? MAX_TRIES : TWISTS[twist].tries;
}

export type OfferResult = { offer: Lure[]; reactions: Reaction[]; befriended: boolean };

export function isLure(value: unknown): value is Lure {
  return typeof value === 'string' && LURES.some((lure) => lure === value);
}

export function isReaction(value: unknown): value is Reaction {
  return value === 'loves' || value === 'curious' || value === 'ignores' || value === 'hush';
}

/** A valid offer is that day's number of different lures (3, or 4 on Fridays). */
export function isValidOffer(value: unknown, slots = SLOTS): value is Lure[] {
  return (
    Array.isArray(value) &&
    value.length === slots &&
    value.every(isLure) &&
    new Set(value).size === slots
  );
}

/**
 * Score an offer. Lures are unique on both sides, so there are no duplicate
 * edge cases: a lure is loved in the right slot, curious elsewhere, or ignored.
 */
export function evaluateOffer(offer: Lure[], answer: Lure[], twist: Twist = 'none'): OfferResult {
  const reactions = offer.map((lure, index): Reaction => {
    if (answer[index] === lure) return 'loves';
    // On Whisper days the server never says more than "not a heart".
    if (twist === 'whisper') return 'hush';
    if (answer.includes(lure)) return 'curious';
    return 'ignores';
  });
  return { offer, reactions, befriended: reactions.every((reaction) => reaction === 'loves') };
}

/**
 * Tips nudge, never solve: wanted lures are named only by their kind
 * ("something sweet"), and no tip names a spot. Templates keep their index,
 * since drafts store it; {kind} still needs a lure, which backs the tip.
 */
export const NOTE_TEMPLATES = [
  'It likes {kind} things.',
  "It didn't care for the {lure}.",
  'It really loves {kind} things.',
  'Something {kind} caught its eye.',
  'Be patient. It is shy.',
  'Read the field note first.',
  'Watch how it reacts to each lure.',
] as const;

export const NOTE_SLOTS = ['first', 'in the middle', 'last'] as const;
const NOTE_SLOTS_FOUR = ['first', 'second', 'third', 'last'] as const;

/** Spot names for tips: "in the middle" stops making sense with 4 spots. */
export function noteSlots(slots = SLOTS): readonly string[] {
  return slots === 4 ? NOTE_SLOTS_FOUR : NOTE_SLOTS;
}

export type NoteDraft = { template: number; lure?: Lure; slot?: number };

export function templateNeedsLure(template: number): boolean {
  const text: string = NOTE_TEMPLATES[template] ?? '';
  return text.includes('{lure}') || text.includes('{kind}');
}

export function templateNeedsSlot(template: number): boolean {
  return (NOTE_TEMPLATES[template] ?? '').includes('{slot}');
}

/**
 * A tip must match what its writer actually saw today, so nobody can post a
 * made-up hint or copy the answer they were shown after a miss. Whisper days'
 * quiet dots back nothing but a heart.
 */
export function noteIsBacked(draft: NoteDraft, rows: readonly OfferResult[]): boolean {
  const saw = (test: (lure: Lure, slot: number, reaction: Reaction | undefined) => boolean) =>
    rows.some((row) => row.offer.some((lure, slot) => lure === draft.lure && test(lure, slot, row.reactions[slot])));
  switch (draft.template) {
    case 0:
      return saw((_, __, reaction) => reaction === 'loves' || reaction === 'curious');
    case 1:
      return saw((_, __, reaction) => reaction === 'ignores');
    case 2:
      return saw((_, __, reaction) => reaction === 'loves');
    case 3:
      return saw((_, __, reaction) => reaction === 'curious');
    default:
      return true;
  }
}

/**
 * Ready-made tips for one tap: the most useful honest things this player can
 * say, from their own offers. Sure bets first, then wanted-but-moved lures,
 * then lures it ignored, one of each before any repeats so the wording
 * varies; one tip per lure, newest evidence first, at most three. A player with nothing specific to share gets the gentle fallback.
 */
export function tipSuggestions(rows: readonly OfferResult[], slots = SLOTS, limit = 3): NoteDraft[] {
  const found: NoteDraft[] = [];
  const used = new Set<Lure>();
  const newest = [...rows].reverse();
  const add = (draft: NoteDraft) => {
    if (draft.lure && used.has(draft.lure)) return;
    if (!noteIsBacked(draft, rows) || !isValidNote(draft, slots)) return;
    if (draft.lure) used.add(draft.lure);
    found.push(draft);
  };
  const each = (reaction: Reaction, make: (lure: Lure, slot: number) => NoteDraft) => {
    for (const row of newest) row.offer.forEach((lure, slot) => row.reactions[slot] === reaction && add(make(lure, slot)));
  };
  each('loves', (lure) => ({ template: 2, lure }));
  each('curious', (lure) => ({ template: 3, lure }));
  each('ignores', (lure) => ({ template: 1, lure }));
  if (!found.length) add({ template: 4 });
  // Vary the wording: one of each kind first (loves, caught its eye, didn't
  // care), then the rest; a second heart says "It likes" instead of "It really loves".
  const firsts = found.filter((draft, index) => found.findIndex((other) => other.template === draft.template) === index);
  const ordered = [...firsts, ...found.filter((draft) => !firsts.includes(draft))];
  let hearts = 0;
  const worded = ordered.map((draft) => (draft.template === 2 && hearts++ % 2 === 1 ? { ...draft, template: 0 } : draft));
  // Two lures of one kind would read the same: keep the first.
  const said = new Set<string>();
  return worded
    .filter((draft) => {
      const text = renderNote(draft, slots);
      if (said.has(text)) return false;
      said.add(text);
      return true;
    })
    .slice(0, limit);
}

export function isValidNote(value: unknown, slots = SLOTS): value is NoteDraft {
  if (typeof value !== 'object' || value === null) return false;
  const template: unknown = Reflect.get(value, 'template');
  const lure: unknown = Reflect.get(value, 'lure');
  const slot: unknown = Reflect.get(value, 'slot');
  if (typeof template !== 'number' || !Number.isInteger(template)) return false;
  if (template < 0 || template >= NOTE_TEMPLATES.length) return false;
  if (templateNeedsLure(template) ? !isLure(lure) : lure !== undefined) return false;
  if (templateNeedsSlot(template)) {
    if (typeof slot !== 'number' || !Number.isInteger(slot) || slot < 0 || slot >= slots) return false;
  } else if (slot !== undefined) {
    return false;
  }
  return true;
}

export function renderNote(note: NoteDraft, slots = SLOTS): string {
  const template: string = NOTE_TEMPLATES[note.template] ?? '';
  return template
    .replace('{kind}', note.lure ? KIND_WORDS[kindOfLure(note.lure)] : '')
    .replace('{lure}', note.lure ? LURE_LABELS[note.lure].toLowerCase() : '')
    .replace('{slot}', note.slot === undefined ? '' : (noteSlots(slots)[note.slot] ?? ''));
}

/**
 * Field notes: every nookling has a nature that says one true thing about
 * what it wants, so you read the creature, not just the marks. Lures come in
 * four kinds; the server picks a note that holds for today's secret answer.
 */
export const LURE_KINDS = {
  sweet: ['berry', 'honey'],
  shiny: ['bell', 'lamp'],
  soft: ['feather', 'ribbon'],
  nutty: ['acorn'],
} as const satisfies Record<string, readonly Lure[]>;

export type LureKind = keyof typeof LURE_KINDS;

/** Which kind a lure belongs to; the few without one read as "tasty". */
function kindOfLure(lure: Lure): LureKind | 'other' {
  for (const [kind, lures] of Object.entries(LURE_KINDS) as [LureKind, readonly Lure[]][]) if (lures.includes(lure)) return kind;
  return 'other';
}
export type Clue = { type: 'fond' | 'never' | 'first' | 'last'; kind: LureKind };

const KIND_WORDS: Record<LureKind | 'other', string> = { sweet: 'sweet', shiny: 'shiny', soft: 'soft', nutty: 'nutty', other: 'woodsy' };

export function clueHolds(clue: Clue, answer: readonly Lure[]): boolean {
  const kinds: readonly Lure[] = LURE_KINDS[clue.kind];
  switch (clue.type) {
    case 'fond':
      return answer.some((lure) => kinds.includes(lure));
    case 'never':
      return !answer.some((lure) => kinds.includes(lure));
    case 'first':
      return kinds.includes(answer[0] as Lure);
    case 'last':
      return kinds.includes(answer[answer.length - 1] as Lure);
  }
}

/** Every true field note for an answer, most telling first. */
export function cluesFor(answer: readonly Lure[]): Clue[] {
  const all: Clue[] = [];
  for (const type of ['first', 'last', 'never', 'fond'] as const) {
    for (const kind of Object.keys(LURE_KINDS) as LureKind[]) {
      const clue = { type, kind };
      // "Fond of nutty things" would name the acorn outright; keep notes gentle.
      if (kind === 'nutty' && type !== 'never') continue;
      if (clueHolds(clue, answer)) all.push(clue);
    }
  }
  return all;
}

/**
 * The same clue in a few words, for a field note that keeps to one line on
 * a phone (ADR 0045). Reads the sentence clueText wrote, so it needs no new
 * field from the server; anything else comes back as it was.
 */
export function clueShort(text: string): string {
  const forms: [RegExp, (kind: string, names: string) => string][] = [
    [/^It's fond of (\w+) things \((.+)\)\.$/, (kind, names) => `Likes ${kind}: ${names}`],
    [/^It never touches anything (\w+) \((.+)\)\.$/, (kind, names) => `Never ${kind}: ${names}`],
    [/^It always starts with something (\w+) \((.+)\)\.$/, (kind, names) => `Starts with ${kind}: ${names}`],
    [/^It saves something (\w+) for last \((.+)\)\.$/, (kind, names) => `Ends with ${kind}: ${names}`],
  ];
  for (const [pattern, short] of forms) {
    const match = pattern.exec(text);
    if (match?.[1] && match[2]) return short(match[1], match[2]);
  }
  return text;
}

export function clueText(clue: Clue): string {
  const kind = KIND_WORDS[clue.kind];
  const names = LURE_KINDS[clue.kind].map((lure) => LURE_LABELS[lure].toLowerCase()).join(' or ');
  switch (clue.type) {
    case 'fond':
      return `It's fond of ${kind} things (${names}).`;
    case 'never':
      return `It never touches anything ${kind} (${names}).`;
    case 'first':
      return `It always starts with something ${kind} (${names}).`;
    case 'last':
      return `It saves something ${kind} for last (${names}).`;
  }
}

