import {
  aKind,
  capitalize,
  kindName,
  theNookling,
  atlasProgress,
  discoveriesFor,
  FIELD_RANKS,
  fieldRank,
  generateDay,
  hasWorlds,
  hidingSpot,
  getUtcDate,
  nextArrival,
  HIDEOUT_LABELS,
  isReaction,
  isValidOffer,
  shareGrid,
  LURE_LABELS,
  LURES,
  luresFor,
  triesFor,
  twistFor,
  TWISTS,
  VISITORS_PER_DAY,
  arrivalLabel,
  seedDate,
  specialDay,
  specialPhrase,
  NOOK_NAMES,
  noteSlots,
  noteIsBacked,
  tipSuggestions,
  NOTE_TEMPLATES,
  RARITY_LABELS,
  renderNote,
  slotsFor,
  tipsUnlockAfter,
  templateNeedsLure,
  templateNeedsSlot,
  type Creature,
  type PlaceProgress,
  type Rarity,
  type Day,
  type DayStats,
  type Hedge,
  type GuideEntry,
  type JournalEntry,
  type Lure,
  type NoteDraft,
  type OfferResult,
  type PlayerGame,
  type PublicNote,
  type NameCount,
  type SubGoal,
  type Nickname,
  type PuzzleResponse,
  type Reaction,
  clampSpot,
  defaultSpot,
  PLACES,
  giftChoices,
  isGift,
  GIFT_LABELS,
  TINTED_GIFTS,
  STUMP_UPGRADES,
  UPGRADE_LABELS,
  isPlaceable,
  isWearable,
  nextUpgrade,
  stumpLevel,
  type Gift,
  type Wearable,
  type Yard,
  clueShort,
} from '../shared/nooklings';
import { closeGame, dayFinished, openLink, reminder, request, shareText, signInPrompt, solo } from './host';
import { soloWords } from './solo';
import { creatureGrid, gridCanvas, lureGrid, setAnimalParts, silhouette, type Grid } from './pixels';
import { partsFor } from './worlds';
import { Scene, type PeekStyle, type RoundMood } from './scene';
import { atlasSummary, placePicture, renderAtlas } from './atlas';
import { HomeScene, type Friend, type Keepsake } from './home';
import { dressedGrid, giftGrid } from './decor';
import { iconGrid, type FactIcon } from './icons';
import { buddyShown, cheer, hideBuddy, nameTag, onBuddy, pointAt, renderPips, setBuddy, showStep, stopPointing, type BuddyView } from './buddy';
import {
  currentStep,
  emptyGuideMemory,
  guidePlan,
  markDone,
  readGuideMemory,
  skipStep,
  unskipStep,
  mergeGuideMemory,
  type GuideId,
  type GuideMemory,
  type GuideStatus,
  type GuideStep,
} from '../shared/guide';
import { COACH_BEATS, coachBeat, coachDone, twistLine, type CoachBeat, type CoachFacts } from '../shared/coach';
import { journeys } from './journeys';
import { h, query, replay } from './design/dom';
import { haptic, motion, wait } from './design/motion';
import { isMuted, setMuted, sound } from './design/sound';
import { applyTheme } from './design/theme';

/**
 * Expanded game controller. The server is the source of truth for the
 * answer, progress and community state; this file renders it, gathers the
 * player's picks, and choreographs the feedback and reward moments.
 */

// Home and the journal draw every friend you have made, so the game always has the animals.
setAnimalParts(partsFor);

const $ = query;

const els = {
  scene: $<HTMLCanvasElement>('#scene'),
  placeName: $<HTMLSpanElement>('#place-name'),
  status: $<HTMLParagraphElement>('#status'),
  offersLeft: $<HTMLSpanElement>('#offers-left'),
  basket: $<HTMLDivElement>('#basket'),
  dish: $<HTMLDivElement>('#dish'),
  offerButton: $<HTMLButtonElement>('#offer-button'),
  playArea: $<HTMLDivElement>('#play-area'),
  legend: $<HTMLParagraphElement>('#legend'),
  history: $<HTMLOListElement>('#history'),
  result: $<HTMLDivElement>('#result'),
  resultTitle: $<HTMLHeadingElement>('#result-title'),
  resultCopy: $<HTMLParagraphElement>('#result-copy'),
  bars: $<HTMLDivElement>('#bars'),
  answerLine: $<HTMLParagraphElement>('#answer-line'),
  sharePreview: $<HTMLParagraphElement>('#share-preview'),
  shareButton: $<HTMLButtonElement>('#share-button'),
  noteButton: $<HTMLButtonElement>('#note-button'),
  noteForm: $<HTMLFormElement>('#note-form'),
  noteTemplate: $<HTMLSelectElement>('#note-template'),
  noteLure: $<HTMLSelectElement>('#note-lure'),
  noteSlot: $<HTMLSelectElement>('#note-slot'),
  notePreview: $<HTMLParagraphElement>('#note-preview'),
  notes: $<HTMLUListElement>('#notes'),
  notesIntro: $<HTMLParagraphElement>('#notes-intro'),
  notesBadge: $<HTMLSpanElement>('#notes-badge'),
  journal: $<HTMLDivElement>('#journal'),
  journalIntro: $<HTMLParagraphElement>('#journal-intro'),
  journalBadge: $<HTMLSpanElement>('#journal-badge'),
  intro: $<HTMLDialogElement>('#intro'),
  introCreature: $<HTMLSpanElement>('#intro-creature'),
  introLures: $<HTMLSpanElement>('#intro-lures'),
  reveal: $<HTMLElement>('#reveal'),
  revealKicker: $<HTMLHeadingElement>('#reveal-kicker'),
  revealArt: $<HTMLDivElement>('#reveal-art'),
  revealTitle: $<HTMLHeadingElement>('#reveal-title'),
  revealRarity: $<HTMLParagraphElement>('#reveal-rarity'),
  revealFacts: $<HTMLElement>('#reveal-facts'),
  revealNote: $<HTMLParagraphElement>('#reveal-note'),
  finish: $<HTMLDialogElement>('#finish'),
  revealStamp: $<HTMLSpanElement>('#reveal-stamp'),
  revealRibbons: $<HTMLUListElement>('#reveal-ribbons'),
  tomorrow: $<HTMLParagraphElement>('#tomorrow'),
  joinButton: $<HTMLButtonElement>('#join-button'),
  home: $<HTMLCanvasElement>('#home'),
  homeCaption: $<HTMLParagraphElement>('#home-caption'),
  homeButton: $<HTMLButtonElement>('#home-button'),
  finale: $<HTMLDialogElement>('#finale'),
  again: $<HTMLDialogElement>('#again'),
  giftOffer: $<HTMLElement>('#gift-offer'),
  giftTitle: $<HTMLHeadingElement>('#gift-title'),
  giftChoices: $<HTMLDivElement>('#gift-choices'),
  giftMore: $<HTMLParagraphElement>('#gift-more'),
  giftError: $<HTMLParagraphElement>('#gift-error'),
  arrangeButton: $<HTMLButtonElement>('#arrange-button'),
  yard: $<HTMLDivElement>('#yard'),
  homeStage: $<HTMLDivElement>('#home-stage'),
  namingCopy: $<HTMLParagraphElement>('#naming-copy'),
  nameButton: $<HTMLButtonElement>('#name-button'),
  naming: $<HTMLElement>('#naming'),
  nameChips: $<HTMLDivElement>('#name-chips'),
  placeVote: $<HTMLDetailsElement>('#place-vote'),
  placeCopy: $<HTMLParagraphElement>('#place-copy'),
  placeChips: $<HTMLDivElement>('#place-chips'),
  placeError: $<HTMLParagraphElement>('#place-error'),
  nameForm: $<HTMLFormElement>('#name-form'),
  nameInput: $<HTMLInputElement>('#name-input'),
  nameError: $<HTMLParagraphElement>('#name-error'),
  subGoal: $<HTMLDivElement>('#sub-goal'),
  subGoalCopy: $<HTMLParagraphElement>('#sub-goal-copy'),
  subGoalFill: $<HTMLDivElement>('#sub-goal-fill'),
  friendsToday: $<HTMLParagraphElement>('#friends-today'),
  threadQuotes: $<HTMLElement>('#thread-quotes'),
  quotes: $<HTMLUListElement>('#quotes'),
  countNooklings: $<HTMLSpanElement>('#count-nooklings'),
  countPlaces: $<HTMLSpanElement>('#count-places'),
  countGuide: $<HTMLSpanElement>('#count-guide'),
  rank: $<HTMLDivElement>('#rank'),
  rankFlair: $<HTMLSpanElement>('#rank-flair'),
  rankNext: $<HTMLSpanElement>('#rank-next'),
  flairToggle: $<HTMLButtonElement>('#flair-toggle'),
  guide: $<HTMLOListElement>('#guide'),
  guideIntro: $<HTMLParagraphElement>('#guide-intro'),
  atlas: $<HTMLDivElement>('#atlas'),
  atlasIntro: $<HTMLParagraphElement>('#atlas-intro'),
};

const INTRO_SEEN_KEY = 'nooklings:intro-seen';
const INTRO_LURES: readonly Lure[] = ['berry', 'bell', 'honey'];

let puzzle: PuzzleResponse;
let game: PlayerGame;
let today: Day;
let scene: Scene;
/** Your dish, spot by spot: null is an empty spot. Removing a lure never moves the others. */
let picks: (Lure | null)[] = [];
/** Spots whose lure got a heart last offer, carried over so you don't have to re-place them. */
let kept = new Set<number>();
let busy = false;

/* ------------------------------------------------------------------ */
/* Network                                                             */
/* ------------------------------------------------------------------ */

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

/**
 * Logged-out visitors play as a guest: an id made on this device rides along
 * as ?g=, and signing in keeps the round (ADR 0037). A signed-in visit drops it.
 */
const GUEST_KEY = 'nooklings:guest';
let guestMemory = '';

function guestId(): string {
  try {
    const stored = window.localStorage.getItem(GUEST_KEY);
    if (stored && /^[a-z0-9]{12,40}$/.test(stored)) return stored;
  } catch {
    // Private mode: keep it for this visit.
  }
  if (!guestMemory) {
    const bytes = new Uint8Array(12);
    crypto.getRandomValues(bytes);
    guestMemory = Array.from(bytes, (byte) => byte.toString(36).padStart(2, '0')).join('').slice(0, 24);
    try {
      window.localStorage.setItem(GUEST_KEY, guestMemory);
    } catch {
      // Private mode: this visit only.
    }
  }
  return guestMemory;
}

function forgetGuest(): void {
  try {
    window.localStorage.removeItem(GUEST_KEY);
  } catch {
    // Nothing kept.
  }
}

/**
 * After Reset progress or Start over in the mod menu, the device forgets what
 * it remembered, once: this day's guide and twist (Reset), or everything,
 * so the welcome and coach show again (Start over).
 */
function forgetAfterReset(reset: { at: number; all: boolean } | undefined, seed: string): void {
  if (!reset) return;
  try {
    const handled = Number(window.localStorage.getItem('nooklings:reset-at') ?? 0);
    if (reset.at <= handled) return;
    const forget: string[] = [];
    for (let index = 0; index < window.localStorage.length; index += 1) {
      const key = window.localStorage.key(index) ?? '';
      if (!key.startsWith('nooklings:') || key === GUEST_KEY || key === 'nooklings:reset-at') continue;
      if (reset.all || key.endsWith(`:${seed}`)) forget.push(key);
    }
    for (const key of forget) window.localStorage.removeItem(key);
    window.localStorage.setItem('nooklings:reset-at', String(reset.at));
  } catch {
    // Private mode: nothing was remembered.
  }
}

/* Visitors ----------------------------------------------------------- */

/**
 * Visitors: two passing nooklings a day, met after today's round, just for
 * fun (ADR 0038). Which one you're with survives the reload that opens it.
 */
const VISITOR_KEY = 'nooklings:visitor';

function readVisitor(): number {
  let raw = new URLSearchParams(window.location.hash.slice(1)).get('visitor') ?? '';
  try {
    // Read once: a later reload or reopening the post lands on today again.
    raw ||= window.sessionStorage.getItem(VISITOR_KEY) ?? '';
    window.sessionStorage.removeItem(VISITOR_KEY);
  } catch {
    // The hash still has it.
  }
  const visitor = Number(raw);
  return visitor === 1 || visitor === 2 ? visitor : 0;
}

let visitorRound = readVisitor();

/** Open a visitor (1 or 2), or today's nookling again (0): a soft fade, then a fresh load. */
function goVisitor(visitor: number): void {
  try {
    if (visitor) window.sessionStorage.setItem(VISITOR_KEY, String(visitor));
    else window.sessionStorage.removeItem(VISITOR_KEY);
  } catch {
    // The hash carries it.
  }
  const hash = visitor ? `#visitor=${visitor}` : '';
  document.body.classList.add('is-leaving');
  window.setTimeout(() => {
    if (window.location.hash !== hash) window.history.replaceState(null, '', `${window.location.pathname}${window.location.search}${hash}`);
    window.location.reload();
  }, reducedMotion() ? 0 : 220);
}

function isVisitor(): boolean {
  return Boolean(puzzle.visitor);
}

/** Visitor words over the result and the end window: they wave goodbye and count toward nothing. */
/** Visitors already met today on this device, so the invite moves on to the next one. */
function visitorsMet(): number {
  try {
    return Number(window.localStorage.getItem(`nooklings:visitors-met:${puzzle.date}`) ?? 0) || 0;
  } catch {
    return 0;
  }
}

/** The next visitor to meet today (1 or 2), or 0 once both have come by. */
function nextVisitor(): number {
  const met = visitorsMet();
  return met < VISITORS_PER_DAY ? met + 1 : 0;
}

function renderVisitorResult(): void {
  const invite = $('#visitor-invite');
  const go = $<HTMLButtonElement>('#visitor-go');
  const back = $<HTMLButtonElement>('#visitor-back');
  if (!isVisitor()) {
    // Today's round is done: invite the first visitor not yet met. While
    // today's guide still has steps (the gift, a name), it waits, so only
    // one thing asks at a time; the finale offers visitors too.
    const upcoming = nextVisitor();
    invite.hidden = !game.finished || !upcoming || (!isGuest() && guideRunning());
    const copy =
      upcoming === 2
        ? "Want one more? Another visitor is around for a practice round, just for fun."
        : "Want to play again? Two visitors are around for practice rounds, just for fun.";
    const label = upcoming === 2 ? 'Play another practice round' : 'Play a practice round';
    $('#visitor-copy').textContent = copy;
    go.textContent = label;
    $('#home-visitor').hidden = invite.hidden;
    $('#home-visitor-copy').textContent = copy;
    $('#home-visitor-go').textContent = label;
    $('#finale-visitor').textContent = label;
    back.hidden = true;
    $('#finale-visitor').hidden = !upcoming;
    return;
  }
  if (game.finished) {
    try {
      const key = `nooklings:visitors-met:${puzzle.date}`;
      window.localStorage.setItem(key, String(Math.max(visitorsMet(), puzzle.visitor ?? 0)));
    } catch {
      // Private mode: the invite starts from the first visitor again.
    }
  }
  const next = (puzzle.visitor ?? 0) < 2;
  invite.hidden = false;
  $('#visitor-copy').textContent = next ? 'One more visitor is around for a practice round.' : "That's both practice rounds for today. A new nookling arrives at " + arrivalLabel() + '.';
  go.hidden = !next;
  go.textContent = 'Meet the next visitor';
  back.hidden = false;
  $('.share-box').hidden = true;
  $('#naming').hidden = true;
  $('#guest-keep').hidden = true;
  els.resultTitle.textContent = game.befriended ? `${TodayName()} waves hello!` : `${TodayName()} wandered off`;
  els.resultCopy.textContent = game.befriended ? "Visitors don't stay, but you made its day." : "Visitors don't stay. Tomorrow's nookling arrives at " + arrivalLabel() + '.';
  els.revealKicker.textContent = 'VISITOR';
  els.revealStamp.textContent = game.befriended ? 'HELLO' : 'BYE';
  els.revealRibbons.hidden = true;
}

function renderVisitorFinish(): void {
  if (!isVisitor()) return;
  const next = (puzzle.visitor ?? 0) < 2;
  $('#finish-kicker').textContent = 'VISITOR';
  $('#finish-title').textContent = game.befriended ? `${TodayName()} waves hello!` : `${TodayName()} wandered off`;
  $('#finish-stats').hidden = true;
  $('#finish-goal').hidden = true;
  $('#finish-share').hidden = true;
  const gift = $<HTMLButtonElement>('#finish-gift');
  gift.hidden = false;
  gift.textContent = next ? 'Meet the next visitor' : "Back to today's nookling";
  gift.dataset.visitor = next ? '2' : '0';
}

/** Playing logged out: the round plays, and the rest of the day asks to sign in. */
function isGuest(): boolean {
  return puzzle.guest === true;
}

/** Reddit's sign-in; the page comes back signed in and the round is kept. */
function signIn(): void {
  journeys.signInAsked();
  signInPrompt();
}

async function api(path: string, init?: RequestInit): Promise<unknown> {
  let response: Response;
  const withGuest = `${path}${path.includes('?') ? '&' : '?'}g=${guestId()}${visitorRound ? `&visitor=${visitorRound}` : ''}`;
  try {
    response = await request(withGuest, {
      ...init,
      headers: { 'content-type': 'application/json', ...(init?.headers ?? {}) },
    });
  } catch {
    // Offline or a dropped connection: say so in the game's voice, not the browser's.
    throw new Error('The woods are out of reach. Check your connection and try again.');
  }
  const text = await response.text();
  let body: unknown;
  try {
    body = JSON.parse(text);
  } catch {
    body = { error: `The woods are quiet right now. Try again in a moment.` };
  }
  if (!response.ok) {
    const raw = isRecord(body) && typeof body.error === 'string' ? body.error.trim() : '';
    const message = raw ? (/[.!?…]$/.test(raw) ? raw : `${raw}.`) : 'Something went wrong.';
    throw new Error(message);
  }
  return body;
}

/** An offer of 3 lures, or 4 on Four-spot Friday. */
function isAnyOffer(value: unknown): value is Lure[] {
  return isValidOffer(value) || isValidOffer(value, 4);
}

function isOfferResult(value: unknown): value is OfferResult {
  return (
    isRecord(value) &&
    isAnyOffer(value.offer) &&
    Array.isArray(value.reactions) &&
    value.reactions.every(isReaction) &&
    typeof value.befriended === 'boolean' &&
    (value.gold === undefined || typeof value.gold === 'boolean')
  );
}

function isPlayerGame(value: unknown): value is PlayerGame {
  return (
    isRecord(value) &&
    Array.isArray(value.rows) &&
    value.rows.every(isOfferResult) &&
    typeof value.finished === 'boolean' &&
    typeof value.befriended === 'boolean'
  );
}

function isStats(value: unknown): value is DayStats {
  return (
    isRecord(value) &&
    typeof value.players === 'number' &&
    typeof value.befriended === 'number' &&
    Array.isArray(value.distribution) &&
    value.distribution.every((n) => typeof n === 'number')
  );
}

function isHedge(value: unknown): value is Hedge {
  return isRecord(value) && LURES.every((lure) => typeof value[lure] === 'number');
}

function isPuzzle(value: unknown): value is PuzzleResponse {
  return (
    isRecord(value) &&
    typeof value.date === 'string' &&
    typeof value.seed === 'string' &&
    isPlayerGame(value.game) &&
    isStats(value.stats) &&
    isHedge(value.hedge) &&
    typeof value.streak === 'number' &&
    typeof value.noteLeft === 'boolean' &&
    typeof value.subreddit === 'string' &&
    typeof value.joined === 'boolean' &&
    (value.nickname === null || isNickname(value.nickname)) &&
    typeof value.namingUrl === 'string' &&
    Array.isArray(value.topNames) &&
    value.topNames.every(isNameCount) &&
    (value.myName === null || typeof value.myName === 'string') &&
    typeof value.shared === 'boolean' &&
    (value.answer === undefined || isAnyOffer(value.answer)) &&
    isSubGoal(value.goal) &&
    Array.isArray(value.friendsToday) &&
    value.friendsToday.every((item) => isRecord(item) && typeof item.user === 'string' && typeof item.tries === 'number') &&
    (value.placeVote === null ||
      (isRecord(value.placeVote) &&
        Array.isArray(value.placeVote.choices) &&
        value.placeVote.choices.every(isNameCount) &&
        (value.placeVote.mine === null || typeof value.placeVote.mine === 'string')))
  );
}

function isSubGoal(value: unknown): value is SubGoal {
  return isRecord(value) && typeof value.target === 'number' && typeof value.met === 'boolean';
}

function isNameCount(value: unknown): value is NameCount {
  return isRecord(value) && typeof value.name === 'string' && typeof value.votes === 'number';
}

function isNickname(value: unknown): value is Nickname {
  return (
    isRecord(value) &&
    typeof value.name === 'string' &&
    typeof value.by === 'string' &&
    typeof value.votes === 'number' &&
    typeof value.final === 'boolean'
  );
}

/**
 * Today's nookling mid-sentence: the community's name once the vote is
 * closed, else "the thimble". The field name is its kind, not its name, so
 * nothing is ever renamed. (The field name also seeds its art.)
 */
function todayName(): string {
  return theNookling(today.creature, finalName());
}

/** Today's nookling at the start of a sentence. */
function TodayName(): string {
  return capitalize(todayName());
}

function finalName(): string | undefined {
  return puzzle.nickname?.final ? puzzle.nickname.name : undefined;
}

/** "A thimble was befriended!" until the sub names it, then "Pip was befriended!" */
function metLine(befriended: boolean): string {
  return befriended ? `${finalName() ?? capitalize(aKind(today.creature))} was befriended!` : `${TodayName()} slipped away`;
}

function isNote(value: unknown): value is PublicNote {
  return (
    isRecord(value) &&
    typeof value.id === 'string' &&
    typeof value.text === 'string' &&
    typeof value.likes === 'number' &&
    typeof value.likedByMe === 'boolean'
  );
}

function isJournalEntry(value: unknown): value is JournalEntry {
  return (
    isRecord(value) &&
    typeof value.seed === 'string' &&
    typeof value.date === 'string' &&
    typeof value.tries === 'number' &&
    typeof value.befriended === 'boolean'
  );
}

/* ------------------------------------------------------------------ */
/* Small renders                                                       */
/* ------------------------------------------------------------------ */

/** Today's twist on the HUD, in the intro, and in the legend. */
function renderTwist(): void {
  const twist = twistFor(puzzle.seed);
  const badge = $<HTMLSpanElement>('#twist-badge');
  const note = $<HTMLElement>('#intro-twist');
  const tip = $<HTMLParagraphElement>('#intro-twist-tip');
  $<HTMLSpanElement>('#intro-tries').textContent = String(maxTries());
  const special = specialDay(puzzle.seed);
  if (twist === 'none') {
    badge.hidden = !special;
    badge.textContent = special ?? '';
    badge.title = special ? 'A holiday nookling: always legendary.' : '';
    // A holiday visitor gets the same spot at the top of How to play.
    note.hidden = !special;
    tip.hidden = true;
    if (special) {
      $('#intro-twist-name').textContent = special;
      $('#intro-twist-rule').textContent = 'A holiday nookling, always legendary.';
    }
    return;
  }
  const { name, rule, short, tag, tip: twistTip } = TWISTS[twist];
  badge.hidden = false;
  // Narrow phones show the short tag; the full name and rule are a tap on ? away.
  // A visitor's twist isn't the weekday's, so it goes by its plain tag.
  badge.replaceChildren(h('span', { className: 'twist-full', text: puzzle.visitor ? tag : name }), h('span', { className: 'twist-tag', text: tag }));
  badge.title = rule;
  note.hidden = false;
  $('#intro-twist-name').textContent = name;
  // A holiday on a twist day: both rules, so the legendary one isn't a surprise.
  $('#intro-twist-rule').textContent = special ? `${short} And ${/^[AEIOU]/.test(specialPhrase(puzzle.seed) ?? '') ? 'an' : 'a'} ${specialPhrase(puzzle.seed) ?? 'holiday nookling'}, always legendary.` : short;
  tip.hidden = !twistTip;
  tip.textContent = twistTip ? `Tip: ${twistTip}` : '';
  if (twist === 'four') {
    $('#intro-order-title').textContent = 'Offer 4 lures, in order.';
  }
  if (twist === 'wild') $<HTMLSpanElement>('#intro-hiding').textContent = "Today there's no field note (the hint about what it likes).";
  if (twist === 'whisper') {
    els.legend.replaceChildren(
      h('span', { className: 'legend-item' }, [h('span', { className: 'mark mark-loves', text: '♥' }), ' right spot']),
      h('span', { className: 'legend-item' }, [h('span', { className: 'mark mark-hush', text: '·' }), ' miss']),
    );
  }
}

/** The nookling's nature, as a field note: one true thing about what it wants. */
function renderFieldNote(): void {
  const note = $<HTMLParagraphElement>('#field-note');
  const clue = typeof puzzle.clue === 'string' ? puzzle.clue : '';
  // Wild Saturday tears the note out; saying so is part of the challenge.
  const wild = twistFor(puzzle.seed) === 'wild';
  // Wild Saturday has no note at all: the coach and the badge already say so,
  // and an empty card would only confuse (ADR 0046).
  note.hidden = !clue;
  note.classList.toggle('is-torn', wild && !clue);
  // Phones show the short form, so the note is always one line (ADR 0045).
  const full = clue || 'No hint today. Only the marks can guide you.';
  const short = clue ? clueShort(clue) : 'No hint today: read the marks';
  note.replaceChildren(
    h('span', { className: 'field-note-label' }, [h('span', { className: 'field-note-full', text: 'Field note' }), h('span', { className: 'field-note-short', text: 'Note', attrs: { 'aria-hidden': 'true' } })]),
    ' ',
    h('span', { className: 'field-note-full', text: full }),
    h('span', { className: 'field-note-short', text: short, attrs: { 'aria-hidden': 'true' } }),
  );
}

/** Offers allowed today (4 on Sunday Stumper, 6 on Wednesday Whisper, else 5). */
/** Spots in today's dish: 4 on Four-spot Friday, otherwise 3. */
function slots(): number {
  return slotsFor(puzzle.seed);
}

function maxTries(): number {
  return triesFor(puzzle.seed);
}

function setStatus(text: string): void {
  els.status.textContent = text;
  replay(els.status, 'is-new');
}

/** Warmth of one offer: a heart per right spot, half a heart per wrong spot. */
function warmth(reactions: readonly Reaction[]): number {
  return reactions.reduce((sum, reaction) => sum + (reaction === 'loves' ? 1 : reaction === 'curious' ? 0.5 : 0), 0);
}

/** 0 to 3, however many spots today has, so it peeks out at the same pace. */
function trustLevel(rows: OfferResult[] = game.rows): number {
  return (rows.reduce((best, row) => Math.max(best, warmth(row.reactions)), 0) * 3) / slots();
}

/**
 * The HUD is one thing: offers left (5 pips). How close you are shows in the
 * offer marks and in how far the nookling leans out (warmth, below).
 */
function renderHud(): void {
  const left = maxTries() - game.rows.length;
  els.offersLeft.replaceChildren(
    ...Array.from({ length: maxTries() }, (_, index) => h('span', { className: `pip pip-dot${index < left ? ' is-on' : ''}` }))
  );
  els.offersLeft.setAttribute('aria-label', `${left} of ${maxTries()} offers left`);
  // The short form, for a narrow bar under the scene (the pips read it aloud).
  $('#offers-count').textContent = `${left} left`;
}

const REACTION_TEXT: Record<Reaction, { symbol: string; label: string }> = {
  loves: { symbol: '♥', label: 'right spot' },
  curious: { symbol: '?', label: 'wrong spot' },
  ignores: { symbol: 'z', label: 'not wanted' },
  hush: { symbol: '·', label: 'miss' },
};

function reactionMark(reaction: Reaction): HTMLSpanElement {
  const { symbol, label } = REACTION_TEXT[reaction];
  return h('span', { className: `mark mark-${reaction}`, text: symbol, attrs: { 'aria-label': label } });
}

/** What the player has learned about a lure from their own offers so far. */
function lureKnowledge(lure: Lure): Exclude<Reaction, 'hush'> | undefined {
  const seen = new Set(game.rows.flatMap((row) => row.offer.flatMap((offered, slot) => (offered === lure ? [row.reactions[slot]] : []))));
  return seen.has('loves') ? 'loves' : seen.has('curious') ? 'curious' : seen.has('ignores') ? 'ignores' : undefined;
}

const KNOWN_LABEL = { loves: 'got a heart before', curious: 'wanted, in another spot', ignores: 'not wanted' } as const;

/** When a basket tile was last pressed, so its release can't count as a spot tap. */
let lastTilePress = 0;

function basketTile(lure: Lure): HTMLButtonElement {
  const button = h(
    'button',
    {
      className: 'tile',
      attrs: { type: 'button', 'data-lure': lure },
      on: {
        // Pointer picks on press for speed; keyboard (Enter/Space) arrives as a click with detail 0.
        pointerdown: () => {
          lastTilePress = performance.now();
          toggleLure(lure);
        },
        click: (event) => {
          if (event instanceof MouseEvent && event.detail === 0) toggleLure(lure);
        },
      },
    },
    [gridCanvas(lureGrid(lure), 4, LURE_LABELS[lure]), h('span', { text: LURE_LABELS[lure] })]
  );
  return button;
}

function updateTile(button: HTMLButtonElement, lure: Lure): void {
  const order = picks.indexOf(lure);
  const known = lureKnowledge(lure);
  button.classList.toggle('is-out', known === 'ignores');
  button.setAttribute('aria-pressed', String(order >= 0));
  button.setAttribute('aria-label', `${LURE_LABELS[lure]}${known ? `, ${KNOWN_LABEL[known]}` : ''}`);
  button.querySelector('.tile-order')?.remove();
  button.querySelector('.tile-known')?.remove();
  if (order >= 0) button.append(h('span', { className: 'tile-order', text: String(order + 1) }));
  // Your notes so far, on the tile itself: ♥ somewhere it belongs, ? wanted elsewhere, z not wanted.
  if (known) button.append(h('span', { className: `tile-known mark mark-${known}`, text: REACTION_TEXT[known].symbol, attrs: { 'aria-hidden': 'true' } }));
  button.disabled = game.finished || busy;
}

/** Empty spots say their place in the order, so "order matters" reads at a glance. */
const SPOT_NAMES = ['1st', '2nd', '3rd', '4th'];

function dishSlot(index: number): HTMLButtonElement {
  return h('button', {
    className: 'slot',
    attrs: { type: 'button' },
    on: {
      click: () => {
        const lure = picks[index];
        if (!lure) return;
        // A basket pick lands on press; if anything moved, its release can
        // fall on a spot. Only a fresh tap on a spot takes a lure out.
        if (performance.now() - lastTilePress < 600) return;
        toggleLure(lure, true);
      },
    },
  });
}

function updateSlot(slot: HTMLButtonElement, index: number): void {
  const lure = picks[index] ?? null;
  const isKept = Boolean(lure) && kept.has(index);
  slot.className = `slot${lure ? ' is-filled' : ''}${isKept ? ' is-kept' : ''}${!lure && index === nextSpot() ? ' is-next' : ''}`;
  slot.setAttribute('aria-label', lure ? `${LURE_LABELS[lure]}, tap to remove` : `Spot ${index + 1}`);
  // Redraw the contents only when the lure in this spot changed.
  const shown = `${lure ?? ''}${isKept ? ':kept' : ''}`;
  if (slot.dataset.shown !== shown || !slot.firstChild) {
    slot.dataset.shown = shown;
    slot.replaceChildren(lure ? gridCanvas(lureGrid(lure), 3, LURE_LABELS[lure]) : SPOT_NAMES[index] ?? String(index + 1));
    if (isKept) slot.append(h('span', { className: 'slot-kept mark mark-loves', text: '♥', attrs: { 'aria-hidden': 'true' } }));
  }
  slot.disabled = !lure || busy;
}

/**
 * The basket and dish keep their buttons between picks and only update
 * them. Replacing the button under a finger drops its focus, and iOS
 * web views answer that by scrolling the page back up.
 */
function renderBasket(): void {
  const lures = luresFor(puzzle.seed);
  const tiles = [...els.basket.children] as HTMLButtonElement[];
  if (tiles.length !== lures.length || tiles.some((tile, index) => tile.dataset.lure !== lures[index])) {
    els.basket.replaceChildren(...lures.map(basketTile));
  }
  lures.forEach((lure, index) => updateTile(els.basket.children[index] as HTMLButtonElement, lure));

  const spots = slots();
  if (els.dish.children.length !== spots) {
    els.dish.replaceChildren(...Array.from({ length: spots }, (_, index) => dishSlot(index)));
  }
  for (let index = 0; index < spots; index += 1) updateSlot(els.dish.children[index] as HTMLButtonElement, index);

  const dish = fullDish();
  const repeat = dish ? alreadyTried(dish) : false;
  const ready = Boolean(dish) && !busy && !game.finished && !repeat;
  if (ready && els.offerButton.disabled) replay(els.offerButton, 'is-ready');
  els.offerButton.disabled = !ready;
  // While an offer is out the label is "...": hold the button's width so it
  // doesn't shrink to a sliver on 4-spot days and shuffle the dish.
  if (busy && !els.offerButton.style.minWidth) els.offerButton.style.minWidth = `${els.offerButton.offsetWidth}px`;
  if (!busy) els.offerButton.style.removeProperty('min-width');
  els.offerButton.textContent = busy ? '...' : repeat ? 'Already tried' : ready ? 'Offer!' : `Pick ${slots() - filledCount()}`;
  els.offerButton.title = repeat ? 'You already offered exactly this. Change one lure or its spot.' : '';
}

function historyRow(row: OfferResult, rowIndex: number, pending = false): HTMLLIElement {
  const cells = row.offer.map((lure, index) => {
    const reaction = row.reactions[index];
    const mark = reaction ? reactionMark(reaction) : h('span', { className: 'mark' });
    if (pending) mark.classList.add('is-pending');
    return h('span', { className: 'cell' }, [gridCanvas(lureGrid(lure), 2, LURE_LABELS[lure]), mark]);
  });
  return h('li', {}, [h('span', { className: 'try', text: `${rowIndex + 1}` }), ...cells]);
}

function renderHistory(): void {
  els.history.replaceChildren(...game.rows.map((row, index) => historyRow(row, index)));
  fitOffers();
}

/* The offers box --------------------------------------------------------- */

const offersBox = $<HTMLDivElement>('#offers-box');
const sceneFrame = $<HTMLDivElement>('.scene-frame');
const sceneBar = $<HTMLDivElement>('#scene-bar');
const hud = $<HTMLDivElement>('.stage .hud');
/** Breathing room between the box and the nook, the badge or the scene's edge. */
const OFFERS_ROOM = 8;

type Box = { left: number; top: number; right: number; bottom: number };
const apart = (a: Box, b: Box, room: number): boolean =>
  a.right + room <= b.left || a.bottom + room <= b.top || a.left >= b.right + room || a.top >= b.bottom + room;

/** Where the nook is on screen, or nothing while the scene isn't laid out. */
function nookOnScreen(): Box | undefined {
  if (!scene) return undefined;
  scene.resize();
  const canvas = els.scene.getBoundingClientRect();
  if (!canvas.height) return undefined;
  const area = scene.nookRect();
  return { left: canvas.left + area.left, top: canvas.top + area.top, right: canvas.left + area.right, bottom: canvas.top + area.bottom };
}

/**
 * Every offer stays in view, each a row read left to right like the dish,
 * in a strip right under the nookling (ADR 0044): never on top of the
 * scene, so its cells can be big. Offers left stays in the scene's corner
 * (only its pips if the full badge would touch the nook). Before the first
 * offer there is no strip and no key at all (ADR 0046). Runs on every new
 * row and
 * whenever the scene changes size.
 */
/** Rows in the bar and the box sit this far apart (px). */
const ROW_GAP = 8;

/** One cell's size (px): set by sizeCells, from the CSS's --cell (the biggest) and --cell-min. */
const cellSize = (): number => parseFloat(getComputedStyle(offersBox).getPropertyValue('--cell')) || 22;

/**
 * Pick the day's cell size once for its fullest strip (every offer but the
 * last), so the tiles never shrink mid-round: the fewest lines the strip
 * can take (at --cell-min), then the biggest cells that still need only
 * that many lines.
 */
function sizeCells(): void {
  offersBox.style.removeProperty('--cell');
  offersBox.style.removeProperty('--mark');
  sceneBar.style.removeProperty('--cell');
  const style = getComputedStyle(offersBox);
  const biggest = parseFloat(style.getPropertyValue('--cell')) || 22;
  const smallest = Math.min(biggest, parseFloat(style.getPropertyValue('--cell-min')) || biggest);
  const bar = getComputedStyle(sceneBar);
  const inner = sceneFrame.clientWidth - (parseFloat(bar.paddingLeft) || 0) - (parseFloat(bar.paddingRight) || 0);
  const gap = parseFloat(bar.columnGap) || ROW_GAP;
  // The key under the rows spans the strip's full width, past its last column.
  sceneBar.style.setProperty('--bar-w', `${Math.floor(inner)}px`);
  const rows = Math.max(1, maxTries() - 1);
  const spots = slots();
  const lines = (cell: number): number => {
    const rowW = Math.round(cell / 2) + spots * cell + (spots - 1) * 2;
    return Math.ceil(rows / Math.max(1, Math.floor((inner + gap) / (rowW + gap))));
  };
  const fewest = lines(smallest);
  let cell = smallest;
  for (let size = biggest; size > smallest; size -= 2) {
    if (lines(size) <= fewest) {
      cell = size;
      break;
    }
  }
  offersBox.style.setProperty('--cell', `${cell}px`);
  sceneBar.style.setProperty('--cell', `${cell}px`);
  offersBox.style.setProperty('--mark', `${Math.max(8, Math.round(cell * 0.4))}px`);
}
/** One row's width: the number, then a cell per spot, 2 px apart. */
const rowWidth = (spots: number): number => {
  const cell = cellSize();
  return Math.round(cell / 2) + spots * cell + (spots - 1) * 2;
};

function fitOffers(): void {
  const rows = [...els.history.children].filter((row): row is HTMLElement => row instanceof HTMLElement);
  const room = OFFERS_ROOM;
  hud.classList.remove('is-count', 'is-untagged', 'is-by-status');
  hud.style.removeProperty('top');
  hud.style.removeProperty('grid-column');
  els.status.style.removeProperty('padding-right');
  sceneBar.hidden = true;
  sceneBar.classList.remove('has-offers');
  if (hud.parentElement !== sceneFrame) sceneFrame.prepend(hud);
  if (offersBox.parentElement !== sceneFrame) sceneFrame.append(offersBox);
  offersBox.hidden = rows.length === 0;
  let frame = sceneFrame.getBoundingClientRect();
  let nook = nookOnScreen();
  // Nothing to place until the day (and so its number of spots) has loaded.
  if (!frame.height || !nook) return;
  sizeCells();
  const width = `${rowWidth(slots())}px`;
  sceneBar.style.setProperty('--row-w', width);
  offersBox.style.setProperty('--row-w', width);
  // Showing the bar shrinks the frame and moves the nook: measure again after.
  const showBar = (): void => {
    sceneBar.hidden = false;
    frame = sceneFrame.getBoundingClientRect();
    nook = nookOnScreen() ?? nook;
  };
  const clearOf = (box: DOMRect | Box): boolean => Boolean(nook) && apart(box, nook!, room) && box.bottom + room <= frame.bottom;

  // Before the first offer there is nothing to read: no strip and no key,
  // so the nookling gets the whole scene (ADR 0046). The key waits in the
  // hidden strip, out of the board too.
  if (!rows.length) {
    if (els.legend.parentElement !== sceneBar) sceneBar.append(els.legend);
    const badge = hud.getBoundingClientRect();
    if (badge.width && !clearOf(badge)) hud.classList.add('is-untagged');
    return;
  }

  // The strip: every row, wrapped.
  sceneBar.classList.add('has-offers');
  sceneBar.prepend(offersBox);
  // The key to the marks sits right under them, so a miss is read in place.
  if (els.legend.parentElement !== sceneBar) sceneBar.append(els.legend);
  showBar();
  // Offers left always stays in the scene's top-left corner (ADR 0045). If
  // the full badge would touch the nook, the twist's tag steps out and only
  // the pips stay (the status and the strip already show the twist).
  const badge = hud.getBoundingClientRect();
  if (badge.width && !clearOf(badge)) hud.classList.add('is-untagged');
}

new ResizeObserver(() => fitOffers()).observe(sceneFrame);

/**
 * On a phone the page itself scrolls: while more is below, a soft shade sits
 * on the bottom edge, with a small "more below" tab until the first scroll.
 */
function watchPageScroll(): void {
  const cue = $('#page-more');
  const update = (): void => {
    const root = document.scrollingElement ?? document.documentElement;
    const more = root.scrollHeight - (window.scrollY + window.innerHeight) > 24;
    cue.classList.toggle('is-on', more && !document.querySelector('dialog[open]'));
  };
  window.addEventListener(
    'scroll',
    () => {
      if (window.scrollY > 40) cue.classList.add('is-seen');
      update();
    },
    { passive: true }
  );
  window.addEventListener('resize', update);
  new ResizeObserver(update).observe(document.body);
  new MutationObserver(update).observe(document.body, { attributes: true, subtree: true, attributeFilter: ['open', 'hidden'] });
  update();
}

/** What it wanted: one numbered card per spot, sharing the full width. */
function answerCards(line: HTMLElement, answer: readonly Lure[], scale: number): void {
  line.classList.add('answer-line');
  line.style.setProperty('--spots', String(answer.length));
  line.replaceChildren(
    h('span', { className: 'answer-label', text: 'It wanted, in this order' }),
    ...answer.map((lure, index) =>
      h('span', { className: 'answer-chip' }, [
        h('span', { className: 'answer-spot', text: String(index + 1) }),
        gridCanvas(lureGrid(lure), scale, LURE_LABELS[lure]),
        h('span', { text: LURE_LABELS[lure] }),
      ])
    )
  );
}

function renderShare(): void {
  els.shareButton.disabled = puzzle.shared;
  els.shareButton.textContent = solo ? 'Share' : puzzle.shared ? 'Shared!' : 'Share to comments';
  const link = $<HTMLButtonElement>('#share-link');
  link.hidden = !puzzle.shared || !puzzle.sharedUrl;
  // The reply itself uses Reddit's familiar colored squares; in the game the
  // same rows are drawn with the game's own marks.
  els.sharePreview.replaceChildren(
    h('span', { className: 'share-label', text: puzzle.shared ? 'Your reply' : 'No spoilers' }),
    ...game.rows.map((row) => h('span', { className: 'share-row' }, row.reactions.map((reaction) => reactionMark(reaction))))
  );
}

function renderResult(celebrate = false): void {
  els.result.hidden = !game.finished;
  els.playArea.hidden = game.finished;
  if (!game.finished) return;
  renderReward(celebrate);
  els.notesBadge.hidden = true; // Tips were for getting there; once done they're no longer news.

  const answer = puzzle.answer;
  els.answerLine.hidden = game.befriended || !answer;
  if (!game.befriended && answer) answerCards(els.answerLine, answer, 3);
  renderShare();
  renderGuestKeep();
  const stats = puzzle.stats;
  const streak = puzzle.streak > 1 ? ` ${puzzle.streak}-day streak!` : '';
  if (game.befriended) {
    els.resultTitle.textContent = metLine(true);
    els.resultCopy.textContent = `In ${game.rows.length} of ${maxTries()} offers.${streak}`;
  } else {
    els.resultTitle.textContent = metLine(false);
    els.resultCopy.textContent = isGuest() ? 'Tomorrow brings a new one.' : 'Saved in Home as spotted. Tomorrow brings a new one.';
  }
  renderVisitorResult();

  // One row per offer count, then X for players it never trusted.
  const missed = Math.max(0, stats.players - stats.befriended);
  const rows = [...stats.distribution, missed];
  const mine = game.befriended ? game.rows.length - 1 : rows.length - 1;
  const max = Math.max(1, ...rows);
  // Open on desktop, where there's room; one tap away on phones.
  const everyone = $<HTMLDetailsElement>('#everyone');
  if (!everyone.dataset.set) {
    everyone.open = false;
    everyone.dataset.set = '1';
  }
  els.bars.replaceChildren(
    ...rows.map((count, index) =>
      h('div', { className: `meter${index === mine ? ' is-mine' : ''}` }, [
        h('span', { text: index === rows.length - 1 ? 'X' : String(index + 1) }),
        h('div', { className: 'meter-track' }, [
          h('div', {
            className: 'meter-fill',
            style: { '--value': `${Math.round((count / max) * 100)}%`, 'animation-delay': `${index * motion.stagger}ms` },
          }),
        ]),
        h('span', { text: String(count) }),
      ])
    )
  );
  els.noteButton.disabled = puzzle.noteLeft;
  if (puzzle.noteLeft) els.noteButton.textContent = myTip ? `Your tip: “${myTip}”` : 'Tip posted';
  renderTipChips();
  renderNaming();
  renderSubGoal();
  renderFriendsToday();
  renderQuotes();
  renderNextStep();
  void syncTodayGift();
  $('#tip-state').textContent = puzzle.noteLeft ? 'Posted, thank you' : 'For the next player';
  renderGuide();
  const friends = shareOf(stats.befriended, stats.players);
  $('#everyone-state').textContent = !stats.players ? '' : solo ? `${stats.befriended} of ${stats.players} befriended` : `${friends}% made friends`;
}

/** Logged out: one clear way to keep today's friend, in place of sharing. */
function renderGuestKeep(): void {
  const guest = isGuest();
  $('#guest-keep').hidden = !guest;
  $('.share-box').hidden = guest;
  if (!guest) return;
  $('#guest-copy').textContent = game.befriended
    ? `Sign in to keep ${todayName()}, open its gift, give it a name and leave a tip. Your round comes with you.`
    : 'Sign in to save today in your Home and start a streak tomorrow. Your round comes with you.';
  $('#guest-sign-in').textContent = game.befriended ? `Sign in to keep ${todayName()}` : 'Sign in to save today';
}

/** Real players who shared a win today, from their replies under the pinned comment. */
function renderFriendsToday(): void {
  const friends = puzzle.friendsToday;
  els.friendsToday.hidden = friends.length === 0;
  els.friendsToday.replaceChildren(
    h('span', { className: 'friends-label', text: 'Befriended today: ' }),
    ...friends.flatMap((friend, index) => [
      ...(index ? [' · '] : []),
      h('strong', { text: `u/${friend.user}` }),
      ` in ${friend.tries}`,
    ])
  );
}

/** The thread's top comments, so players read each other, each a tap from Reddit. */
function renderQuotes(): void {
  const quotes = (puzzle.quotes ?? []).filter(
    (quote) => isRecord(quote) && typeof quote.user === 'string' && typeof quote.text === 'string' && typeof quote.url === 'string' && typeof quote.score === 'number'
  );
  els.threadQuotes.hidden = quotes.length === 0;
  els.quotes.replaceChildren(
    ...quotes.map((quote) =>
      h('li', {}, [
        h(
          'button',
          { className: 'quote', attrs: { type: 'button', title: 'Open this comment on Reddit' }, on: { click: () => openLink(quote.url) } },
          [
            h('span', { className: 'quote-text', text: quote.text }),
            h('span', { className: 'quote-meta', text: `u/${quote.user} · ${quote.score} ${quote.score === 1 ? 'point' : 'points'} · reply ↗` }),
          ]
        ),
      ])
    )
  );
}

/* Today's guide ------------------------------------------------------ */

/**
 * After the game, today's nookling walks you through the rest of the day,
 * one step at a time: the gift (or Home, after a miss), then naming,
 * tomorrow's place and a tip. The steps live in shared/guide.ts; this wires
 * each one to where it happens. Progress is kept per post on this device.
 */
const guideKey = () => `nooklings:guide:${puzzle.seed}`;
let guideMemory: GuideMemory = emptyGuideMemory();
let guideSeed = '';
/** Statuses at the last render, to celebrate steps that just finished. */
let guideBefore: GuideStep[] = [];
let guideCurrent: GuideId | undefined;
/** Set by a real action after the game, so the finale follows play this visit, never a reload. */
let guideMoved = false;
/** Today's keepsake was dragged since Arrange opened: the next line asks for Done. */
let keepsakeDropped = false;
let guideTimer: number | undefined;

const GUIDE_TEXT: Record<GuideId, { line: string; label: string; action: string; icon: FactIcon }> = {
  gift: { line: 'I brought you something!', label: 'open your gift', action: 'Open gift', icon: 'gift' },
  place: { line: 'Find a nice spot for my gift!', label: 'place your keepsake', action: 'Place it', icon: 'gift' },
  home: { line: 'Your friends are waiting!', label: 'see your home', action: 'Go home', icon: 'home' },
  name: { line: 'What should we call me?', label: 'name it', action: 'Name it', icon: 'name' },
  vote: { line: 'Where should the next one hide?', label: "pick tomorrow's place", action: 'Pick a place', icon: 'found' },
  tip: { line: 'Leave a tip for the next player.', label: 'leave a tip', action: 'Leave a tip', icon: 'tip' },
};
const CHEERS = ['Yay!', 'Perfect!', 'I love it!', 'Thank you!'];

function loadGuide(): void {
  if (guideSeed === puzzle.seed) return;
  guideSeed = puzzle.seed;
  guideBefore = [];
  guideCurrent = undefined;
  try {
    guideMemory = readGuideMemory(JSON.parse(window.localStorage.getItem(guideKey()) ?? 'null'));
  } catch {
    guideMemory = emptyGuideMemory();
  }
  // The server's copy too: the feed card's "Visit your friend" and the expanded
  // view may not share this device's storage, so a step done there stays done.
  const server = puzzle.guide === undefined ? emptyGuideMemory() : readGuideMemory(puzzle.guide);
  const merged = mergeGuideMemory(guideMemory, server);
  // This view knows more than the server (progress from before it kept a copy): share it.
  if (game.finished && JSON.stringify(merged) !== JSON.stringify(server)) queueMicrotask(() => syncGuide(merged));
  guideMemory = merged;
}

let guideSync: Promise<void> = Promise.resolve();
/** Keep the server's copy in step, in order, quietly: this device's copy still works offline. */
function syncGuide(memory: GuideMemory, reopened: readonly GuideId[] = []): void {
  if (isGuest() || isVisitor()) return;
  guideSync = guideSync
    .then(() => api('/guide', { method: 'POST', body: JSON.stringify({ memory, reopened }) }))
    .then(() => undefined)
    .catch(() => undefined);
}

function saveGuide(memory: GuideMemory, reopened: readonly GuideId[] = []): void {
  const changed = JSON.stringify(memory) !== JSON.stringify(guideMemory) || reopened.length > 0;
  guideMemory = memory;
  if (changed) syncGuide(memory, reopened);
  try {
    window.localStorage.setItem(guideKey(), JSON.stringify(memory));
  } catch {
    // Still remembered for this visit.
  }
  // The guide's last step done or left for later: visitors may come by now.
  if (memory.finale && (game as PlayerGame | undefined)?.finished) renderVisitorResult();
}

function todayPlan(): GuideStep[] {
  loadGuide();
  const gift = yard[puzzle.seed];
  return guidePlan(
    {
      befriended: game.befriended,
      ...(gift ? { gift: { placeable: isPlaceable(gift.gift) } } : {}),
      named: Boolean(puzzle.myName) || Boolean(puzzle.nickname?.final),
      voted: puzzle.placeVote ? Boolean(puzzle.placeVote.mine) : null,
      tipped: solo ? null : puzzle.noteLeft,
    },
    guideMemory
  );
}

const onTab = (name: TabName): boolean => !$(`#panel-${name}`).hidden;
const foldFor: Partial<Record<GuideId, string>> = { name: '#fold-name', vote: '#place-vote', tip: '#more-help' };

/** Today's keepsake in plain words ("crystal cluster"), for the guide's lines. */
function todayGiftWord(): string {
  const gift = yard[puzzle.seed]?.gift;
  return gift ? GIFT_LABELS[gift].toLowerCase() : 'new keepsake';
}

/** Where a step happens, from wherever you are now. */
function stepView(id: GuideId): BuddyView {
  const text = GUIDE_TEXT[id];
  const base = { line: text.line, label: text.label };
  const tab = (name: TabName) => $<HTMLButtonElement>(`#tab-${name}`);
  if (id === 'gift' || id === 'home') {
    // On the end screen the gift card is right there: point at it, not the tab.
    const card = $<HTMLButtonElement>('#result-gift');
    if (id === 'gift' && onTab('play') && !card.hidden) return { ...base, action: text.action, target: card, prefer: 'below' };
    if (!onTab('journal')) return { ...base, action: text.action, target: tab('journal'), prefer: 'below' };
    const box = els.giftChoices.querySelector<HTMLElement>('.gift-box, .gift-choice') ?? undefined;
    if (els.giftOffer.hidden) return { ...base, target: els.yard };
    return { ...base, target: els.giftOffer, ...(box ? { focus: box } : {}) };
  }
  if (id === 'place') {
    if (!onTab('journal')) return { ...base, action: text.action, target: tab('journal'), prefer: 'below' };
    if (!arranging) return { ...base, action: text.action, target: els.arrangeButton, anchor: els.yard };
    // Keep focus on the yard so arrow keys keep nudging; Done is in the bubble.
    // The paw points at today's keepsake, not the whole yard.
    const point = (): DOMRect | undefined => homeScene?.keepsakeRect(puzzle.seed);
    if (keepsakeDropped) return { ...base, line: 'Looks great! Tap Done.', action: 'Done', target: els.yard, focus: els.home, point, pointNow: true };
    return { ...base, line: `Drag the ${todayGiftWord()} anywhere, then tap Done.`, action: 'Done', target: els.yard, focus: els.home, point, pointNow: true };
  }
  const fold = $<HTMLDetailsElement>(foldFor[id] ?? '#fold-name');
  if (!onTab('play')) return { ...base, action: text.action, target: tab('play'), prefer: 'below' };
  if (!fold.open) return { ...base, action: text.action, target: fold.querySelector('summary') ?? fold };
  return { ...base, target: fold, anchor: fold.querySelector('summary') ?? fold };
}

/**
 * Draw the guide from today's state. Steps that just finished get a cheer;
 * the next one is shown a moment later. `fresh` brings the step into view.
 */
function renderGuide(fresh = false): void {
  // Guests keep their round by signing in; the day's steps wait until then.
  // Visitors have no steps: they wave goodbye.
  if (isGuest() || isVisitor()) {
    if (game.finished) hideBuddy();
    return;
  }
  const plan = todayPlan();
  for (const step of plan) {
    const selector = foldFor[step.id];
    if (selector) $(selector).classList.toggle('is-done', step.status === 'done');
  }
  setBuddy(`${puzzle.seed}:loves`, creatureGrid(today.creature, 'loves'));
  const next = currentStep(plan);
  // While the guide speaks on the place step, the yard caption would only repeat it.
  els.homeCaption.classList.toggle('is-quiet', game.finished && !guideMemory.finale && next?.id === 'place' && arranging);
  const blocked = !game.finished || guideMemory.finale || els.finish.open || els.intro.open;
  if (blocked) {
    guideBefore = plan;
    guideCurrent = next?.id;
    if (game.finished && !next && !guideMemory.finale) saveGuide({ ...guideMemory, finale: true });
    // While you play, the bubble belongs to the first round's coach.
    if (game.finished) hideBuddy();
    return;
  }
  const finished = plan.filter((step, index) => step.status === 'done' && guideBefore[index]?.status === 'todo' && guideBefore.length === plan.length);
  renderPips(
    plan.map((step) => step.status),
    next ? GUIDE_TEXT[next.id].label : ''
  );
  guideBefore = plan;
  const moved = next?.id !== guideCurrent;
  guideCurrent = next?.id;
  window.clearTimeout(guideTimer);
  if (finished.length) {
    guideMoved = true;
    for (const step of finished) celebrateStep(step.id);
    cheer(CHEERS[plan.indexOf(finished[0]!) % CHEERS.length] ?? 'Yay!');
    // A finished step's fold folds away, so only the current step is open.
    const done = finished.flatMap((step) => (foldFor[step.id] ? [$<HTMLDetailsElement>(foldFor[step.id]!)] : []));
    guideTimer = window.setTimeout(() => {
      for (const fold of done) fold.open = false;
      presentGuide(true);
    }, reducedMotion() ? 0 : 900);
    return;
  }
  presentGuide(fresh || moved);
}

/** Folds the guide opened by itself, once each, so closing one sticks. */
const autoOpened = new Set<GuideId>();

function presentGuide(fresh: boolean): void {
  const plan = todayPlan();
  const next = currentStep(plan);
  if (!next) {
    if (!guideMemory.finale) {
      saveGuide({ ...guideMemory, finale: true });
      hideBuddy();
      if (guideMoved) showFinale();
    } else hideBuddy();
    renderNextStep();
    return;
  }
  if (next.id === 'home' && onTab('journal')) {
    saveGuide(markDone(guideMemory, 'home'));
    guideMoved = true;
    homeScene?.wave();
    renderGuide();
    return;
  }
  // The next fold is already on screen: open it in place, no detour button.
  const selector = foldFor[next.id];
  if (selector && onTab('play') && !autoOpened.has(next.id)) {
    const fold = $<HTMLDetailsElement>(selector);
    const summary = fold.querySelector('summary') ?? fold;
    const box = summary.getBoundingClientRect();
    if (!fold.open && box.height > 0 && box.top >= 0 && box.bottom <= innerHeight) {
      autoOpened.add(next.id);
      fold.open = true;
      fresh = true;
    }
  }
  const view = stepView(next.id);
  const index = plan.indexOf(next);
  // The gift banner, with its ring, is the call to action: no bubble beside it.
  if (next.id === 'gift' && onTab('journal') && !els.giftOffer.hidden) {
    hideBuddy();
    pointAt(view, fresh);
    return;
  }
  // Two or more extras left: a quiet way past them all, straight to the wrap-up.
  const extras = plan.filter((step) => step.status === 'todo' && SKIPPABLE.includes(step.id)).length;
  showStep({ ...view, skipAll: SKIPPABLE.includes(next.id) && extras >= 2 }, fresh, `Step ${index + 1} of ${plan.length}: ${GUIDE_TEXT[next.id].label}. ${view.line}`);
}

const reducedMotion = (): boolean => matchMedia('(prefers-reduced-motion: reduce)').matches;

/** A finished step's own small reward, where it happened. */
function celebrateStep(id: GuideId): void {
  sound.tap();
  haptic(12);
  if (id === 'name') nameTag();
}

/** The button in the bubble: go where the step happens. */
function goGuide(): void {
  const id = currentStep(todayPlan())?.id;
  if (!id) return;
  guideMoved = true;
  if (id === 'gift') openGift();
  else if (id === 'home') {
    showTab('journal');
    window.scrollTo({ top: 0, behavior: 'instant' });
  } else if (id === 'place') {
    if (arranging) setArranging(false);
    else placeTodayGift();
  } else openFold($<HTMLDetailsElement>(foldFor[id] ?? '#fold-name'));
}

function laterGuide(): void {
  const id = currentStep(todayPlan())?.id;
  if (!id) return;
  guideMoved = true;
  saveGuide(skipStep(guideMemory, id));
  if (id === 'place') setArranging(false);
  renderGuide(true);
}

/** The steps "Skip to the end" leaves for later: the extras after the gift. */
const SKIPPABLE: readonly GuideId[] = ['home', 'name', 'vote', 'tip'];

/** Leave every extra step (name, tomorrow's place, tip) for later and go straight to the wrap-up. */
function skipToEnd(): void {
  let memory = guideMemory;
  for (const step of todayPlan()) if (step.status === 'todo' && SKIPPABLE.includes(step.id)) memory = skipStep(memory, step.id);
  guideMoved = true;
  saveGuide(memory);
  for (const selector of Object.values(foldFor)) $<HTMLDetailsElement>(selector).open = false;
  renderGuide(true);
}

/** Take the player to a step's fold and open it. */
function openFold(fold: HTMLDetailsElement): void {
  closeFinish();
  showTab('play');
  fold.open = true;
  renderGuide(true);
}

/** Home, with Arrange on and today's keepsake picked up, ready to drag. */
function placeTodayGift(dropIn = false): void {
  if (!onTab('journal')) showTab('journal');
  void journalReady.then(() => {
    if (!yard[puzzle.seed]) return;
    keepsakeDropped = false;
    setArranging(true);
    homeScene?.select(puzzle.seed);
    homeScene?.highlight(puzzle.seed);
    if (dropIn) homeScene?.dropIn(puzzle.seed);
    els.homeCaption.textContent = 'Drag it anywhere, then tap Done.';
    renderGuide(true);
  });
}

/* The first round -------------------------------------------------------- */

/**
 * A first visit reads the two-card welcome, then learns by playing: the
 * hidden nookling coaches one round (pick, offer, read the marks).
 * Returning players never see it; How to play stays behind "?".
 */
let coachFirst = false;
let coachSkipped = false;
/** The first offer's marks are up, until the next lure tap. */
let coachReading = false;
let coachShown = false;
/** A first visit's welcome card is open; the coach starts when it closes. */
let coachAfterIntro = false;
const TIPS_NUDGED_KEY = 'nooklings:tips-nudged';
let tipsNudge = false;

function coachFacts(): CoachFacts {
  return {
    firstVisit: coachFirst,
    skipped: coachSkipped,
    finished: game.finished,
    offers: game.rows.length,
    picked: filledCount(),
    slots: slots(),
    reading: coachReading,
  };
}

/** The coach or the tips nudge has the bubble; the day's guide waits for the result. */
function coaching(): boolean {
  return coachBeat(coachFacts()) !== undefined || tipsNudge;
}

/** What to do with this offer's marks, naming only the marks that happened. */
function markAdvice(reactions: readonly Reaction[]): string {
  const has = (reaction: Reaction) => reactions.includes(reaction);
  const hearts = reactions.filter((reaction) => reaction === 'loves').length;
  const parts = [
    ...(hearts ? [hearts === 1 ? 'keep the {loves}' : 'keep each {loves}'] : []),
    ...(has('curious') ? ['move the {curious}'] : []),
    ...(has('ignores') ? ['swap the {ignores}'] : []),
    ...(has('hush') ? [hearts ? 'change the rest' : 'try other lures or spots'] : []),
  ];
  const line = parts.length > 1 ? `${parts.slice(0, -1).join(', ')} and ${parts[parts.length - 1]}` : (parts[0] ?? 'try again');
  return `${line.charAt(0).toUpperCase()}${line.slice(1)}.`;
}

const COACH_LABEL: Record<CoachBeat, string> = { pick: 'pick lures', offer: 'offer them', read: 'read the marks' };

function coachView(beat: CoachBeat): BuddyView {
  const twist = twistFor(puzzle.seed);
  const note = $<HTMLElement>('#field-note');
  const playing = { label: COACH_LABEL[beat] };
  if (beat === 'pick') {
    const lead = twistLine(twist);
    const ask = note.hidden || twist === 'wild' ? `Tap ${slots()} lures in order.` : `Read my clue, then tap ${slots()} lures in order.`;
    // One ring at a time: the lures. The clue is named in the line instead.
    return { ...playing, line: lead ? `${lead} ${ask}` : ask, target: els.basket };
  }
  if (beat === 'offer') {
    const keys = wideLayout.matches ? ' Keys: 1-8 pick, Enter offers.' : '';
    return { ...playing, line: `Offer them!${keys}`, target: els.offerButton, focus: els.offerButton };
  }
  // Read: what to do with the marks that just showed (the paw points at them).
  // Offers left is on the scene already; the line is just the advice (ADR 0045).
  const advice = markAdvice(game.rows[0]?.reactions ?? []);
  return { ...playing, line: advice, target: els.history };
}

/** Draw the coach for where the first round is; ends it (and How to play counts as seen) once it's over. */
function renderCoach(fresh = false): void {
  const facts = coachFacts();
  if (coachDone(facts)) {
    coachFirst = false;
    markIntroSeen();
  }
  document.body.classList.toggle('is-coaching', coachBeat(coachFacts()) === 'pick');
  if (tipsNudge) {
    showTipsNudge();
    return;
  }
  const beat = coachBeat(coachFacts());
  if (!beat) {
    if (coachShown) hideCoach();
    coachShown = false;
    return;
  }
  const at = COACH_BEATS.indexOf(beat);
  const view = coachView(beat);
  coachInline(view, COACH_BEATS.map((_, index) => (index < at ? 'done' : 'todo')), `Step ${at + 1} of ${COACH_BEATS.length}: ${COACH_LABEL[beat]}`, fresh);
}

/**
 * The coach speaks from the scene's status bar, in the same footprint, so
 * the hideout and the nookling stay in full view: small pips, the hidden
 * nookling, one line, and Later on the same row.
 */
function coachInline(view: BuddyView, statuses: readonly GuideStatus[], label: string, fresh: boolean): void {
  coachShown = true;
  const host = $('#status-coach');
  els.status.hidden = true;
  host.hidden = false;
  // A line that explains the marks is the key while it shows: the legend
  // under the strip steps out, so the same thing is never said twice.
  host.classList.toggle('has-marks', /\{(loves|curious|ignores|hush)\}/.test(view.line));
  host.replaceChildren(
    ...(statuses.length
      ? [
          h(
            'span',
            { className: 'coach-pips', attrs: { role: 'img', 'aria-label': label } },
            statuses.map((status) => h('span', { className: `coach-pip is-${status}` }, [gridCanvas(iconGrid('leaf'), 1, '')]))
          ),
        ]
      : []),
    h('span', { className: 'coach-face', attrs: { 'aria-hidden': 'true' } }, [
      gridCanvas(silhouette(creatureGrid(today.creature, 'idle'), today.place.hedgeShade), 1, ''),
    ]),
    // One line only, with the same marks the offers show ({loves} draws the heart).
    h('span', { className: 'coach-text' }, withMarks(view.line)),
    h('button', { className: 'coach-close', text: '×', attrs: { type: 'button', 'aria-label': 'Close the tips', title: 'Close the tips' }, on: { click: endCoach } })
  );
  replay(host, 'is-new');
  // While you play the whole round fits on screen: point, never scroll the tray.
  pointAt({ ...view, stay: true }, fresh);
}

/** A coach line with {loves}, {curious}, {ignores} or {hush} drawn as the game's own marks. */
function withMarks(line: string): (string | HTMLElement)[] {
  return line.split(/\{(loves|curious|ignores|hush)\}/).map((part, index) => (index % 2 ? reactionMark(part as Reaction) : part)).filter((part) => part !== '');
}

function hideCoach(): void {
  $('#status-coach').hidden = true;
  $('#status-coach').classList.remove('has-marks');
  els.status.hidden = false;
  stopPointing();
}

function endCoach(): void {
  coachSkipped = true;
  coachReading = false;
  tipsNudge = false;
  markIntroSeen();
  document.body.classList.remove('is-coaching');
  coachShown = false;
  hideCoach();
}

/** Tips open after a few offers: say so once, beside them. */
function nudgeTips(): void {
  if (isVisitor()) return;
  try {
    if (window.localStorage.getItem(TIPS_NUDGED_KEY) === '1') return;
    window.localStorage.setItem(TIPS_NUDGED_KEY, '1');
  } catch {
    return;
  }
  tipsNudge = true;
  renderCoach(true);
}

function showTipsNudge(): void {
  const tips = $<HTMLDetailsElement>('#tips');
  const summary = tips.querySelector<HTMLElement>('summary') ?? tips;
  replay(tips, 'is-pulse');
  coachInline({ line: `Stuck? ${solo ? 'Hints' : 'Tips'} just opened below.`, label: solo ? 'hints' : 'tips', target: summary }, [], '', true);
}

function markIntroSeen(): void {
  try {
    window.localStorage.setItem(INTRO_SEEN_KEY, '1');
  } catch {
    // Private mode: a first visit is coached again next time, which is fine.
  }
}

/* The finale ------------------------------------------------------------ */

let finaleTimer: number | undefined;

/** Every step done or left for later: a happy nookling, a recap, and when to come back. */
function showFinale(): void {
  if (els.finale.open) return;
  closeFinish();
  const win = game.befriended;
  els.finale.classList.toggle('is-miss', !win);
  $('#finale-art').replaceChildren(gridCanvas(creatureGrid(today.creature, win ? 'loves' : 'idle'), 3, win ? `${TodayName()}, delighted` : `${TodayName()}, peeking`));
  // A gift still wrapped means the day isn't quite done: say so, and lead there.
  const giftWaiting = win && !$('#result-gift').hidden;
  $('#finale-title').textContent = giftWaiting ? 'Almost done!' : win ? "You're all done!" : "That's it for today!";
  $('#finale-home').textContent = giftWaiting ? `Open ${todayName()}'s gift` : 'Explore your home';
  $('#finale-window-title').textContent = giftWaiting ? 'ONE MORE THING' : 'ALL DONE';
  // Milestones only: a first friend, or a 3- or 7-day streak.
  const friendsEver = journalCache.filter((entry) => entry.befriended && !entry.welcome).length;
  const milestone = !win ? '' : friendsEver === 1 ? 'Your first friend!' : puzzle.streak === 3 || puzzle.streak === 7 ? `${puzzle.streak} days in a row!` : '';
  const milestoneLine = $('#finale-milestone');
  milestoneLine.hidden = !milestone;
  milestoneLine.textContent = milestone;
  burst($('#finale-burst'), win, Boolean(milestone));
  // The day at a glance: each step, faint if it was left for later (tap to finish it).
  $('#finale-recap').replaceChildren(
    ...todayPlan()
      .filter((step) => step.id !== 'place')
      .map((step) => {
        const text = GUIDE_TEXT[step.id];
        const later = step.status !== 'done';
        return h('li', {}, [
          h(
            'button',
            {
              className: `finale-step${later ? ' is-later' : ''}`,
              attrs: { type: 'button', 'aria-label': later ? `Not done: ${text.label}. Do it now` : `Done: ${text.label}`, ...(later ? {} : { 'aria-disabled': 'true' }) },
              on: { click: () => later && resumeStep(step.id) },
            },
            [gridCanvas(iconGrid(text.icon), 3, '')]
          ),
        ]);
      })
  );
  const paint = () => {
    $('#finale-next').replaceChildren('Next nookling in ', h('strong', { text: untilNext() }), h('span', { className: 'finale-at', text: ` · ${arrivalLabel()}` }));
  };
  paint();
  window.clearInterval(finaleTimer);
  finaleTimer = window.setInterval(paint, reducedMotion() ? 60_000 : 30_000);
  sound.befriend();
  haptic([10, 40, 10, 40, 10]);
  els.finale.showModal();
  $<HTMLButtonElement>('#finale-home').focus();
}

function closeFinale(): void {
  window.clearInterval(finaleTimer);
  if (els.finale.open) els.finale.close();
}

/**
 * Back on a finished day with nothing left to do (say, from the feed card's
 * "Visit your friend"): a moment with your friend in the scene, then one
 * simple offer of a practice round. Not now goes to Home. Once per visit.
 */
function offerPracticeOnReturn(): void {
  if (isGuest() || isVisitor() || !game.finished || guideRunning() || !nextVisitor()) return;
  const key = `nooklings:again:${puzzle.seed}`;
  try {
    if (window.sessionStorage.getItem(key)) return;
    window.sessionStorage.setItem(key, '1');
  } catch {
    // Private mode: offered on every load, still one tap away.
  }
  window.setTimeout(() => {
    // Something else asked first (a gift, the intro, a step): leave it be.
    if (document.querySelector('dialog[open]') || buddyShown()) return;
    $('#again-title').textContent = game.befriended ? `${TodayName()} is happy you're back!` : `${TodayName()} is still around.`;
    $('#again-copy').textContent =
      nextVisitor() === 2 ? 'One more visitor is around for a practice round, just for fun.' : 'Two visitors are around for practice rounds, just for fun.';
    els.again.showModal();
  }, motion.winHold);
}

/** From the recap: back to a step left for later. */
function resumeStep(id: GuideId): void {
  closeFinale();
  let memory = unskipStep(guideMemory, id);
  if (id === 'gift') memory = unskipStep(memory, 'place');
  saveGuide({ ...memory, finale: false }, id === 'gift' ? [id, 'place'] : [id]);
  guideCurrent = undefined;
  renderGuide(true);
}

/** Leaves fly out around the nookling; a milestone adds confetti. */
function burst(stage: HTMLElement, win: boolean, confetti: boolean): void {
  stage.replaceChildren();
  if (reducedMotion() || !win) return;
  for (let index = 0; index < 8; index += 1) {
    const angle = (index / 8) * Math.PI * 2;
    stage.append(
      h('span', { className: 'finale-leaf', style: { '--dx': `${Math.round(Math.cos(angle) * 90)}px`, '--dy': `${Math.round(Math.sin(angle) * 60)}px` } }, [gridCanvas(iconGrid('leaf'), 2, '')])
    );
  }
  if (!confetti) return;
  const colors = ['#ffd23f', '#e0552e', '#7fc8f8', '#ff8fa8', '#5aa05a'];
  for (let index = 0; index < 24; index += 1) {
    stage.append(
      h('span', {
        className: 'finale-confetti',
        style: { left: `${(index * 37) % 100}%`, background: colors[index % colors.length] ?? '#ffd23f', 'animation-delay': `${(index % 6) * 90}ms` },
      })
    );
  }
}

/** The sub's shared goal: friends made today, together, toward a gold card for all. */
function renderSubGoal(): void {
  const { target, met } = puzzle.goal;
  const friends = puzzle.stats.befriended;
  const sub = puzzle.subreddit ? `r/${puzzle.subreddit}` : 'The sub';
  els.subGoal.hidden = solo;
  els.subGoal.classList.toggle('is-met', met);
  els.subGoalFill.style.setProperty('--value', `${Math.min(100, Math.round((friends / Math.max(1, target)) * 100))}%`);
  els.subGoalCopy.replaceChildren(
    goldChip(),
    ...(met
      ? [h('strong', { text: 'Sub goal reached!' }), ` Gold card for all of ${sub}.`]
      : [h('strong', { text: `Sub goal ${friends}/${target}` }), ` friends today · gold card for all`])
  );
  els.reveal.classList.toggle('is-gold', met);
}

/** A tiny gold card: the mark for days the sub reached its goal together. */
function goldChip(): HTMLElement {
  return h('span', { className: 'gold-chip', attrs: { 'aria-hidden': 'true' } });
}

/** The one next step after a game: join the subreddit so tomorrow shows up. */
/** The community names today's nookling in the comments; show the vote. */
const votes = (count: number) => `${count} ${count === 1 ? 'vote' : 'votes'}`;

/**
 * Name it: back one of the sub's favorites with a tap, or suggest your own.
 * Either posts "Name: X" as the player's reply under the pinned comment, so
 * Reddit's upvotes and mods decide. The top name at the rollover sticks.
 */
function renderNaming(): void {
  const nickname = puzzle.nickname;
  const species = kindName(today.creature);
  const open = !nickname?.final;
  const mine = puzzle.myName;
  // A backing can move until the day ends; your own suggestion is your comment and stays.
  const locked = Boolean(mine) && !puzzle.myNameBacked;
  if (solo) {
    els.namingCopy.replaceChildren(
      ...(mine
        ? [`You named this ${species} `, h('strong', { text: mine }), `. You can change it until ${arrivalLabel()}.`]
        : [`It's ${aKind(today.creature)}, a kind of nookling, with no name yet. What will you call it?`])
    );
  } else if (nickname?.final) {
    els.namingCopy.replaceChildren(`The sub named this ${species} `, h('strong', { text: nickname.name }), `, suggested by u/${nickname.by}.`);
  } else if (mine && !locked) {
    els.namingCopy.replaceChildren(
      `You're backing `,
      h('strong', { text: mine }),
      `. Switch any time before ${arrivalLabel()}.`
    );
  } else if (mine) {
    els.namingCopy.replaceChildren(
      `You suggested `,
      h('strong', { text: mine }),
      `. Upvotes decide at ${arrivalLabel()}.`
    );
  } else {
    els.namingCopy.replaceChildren(
      `It's ${aKind(today.creature)}, a kind of nookling, with no name yet. ${puzzle.topNames.length ? 'Back a name or suggest one.' : 'Suggest the first one.'}`,
      h('span', { className: 'help-soft help-line', text: `Most votes at ${arrivalLabel()} wins.` })
    );
  }
  // Your own suggestion always shows, even before it climbs into the top three.
  const chips = mine && !puzzle.topNames.some((entry) => entry.name === mine) ? [...puzzle.topNames, { name: mine, votes: 1 }] : puzzle.topNames;
  els.nameChips.replaceChildren(
    ...(open || solo ? chips : []).map((entry, index) =>
      h(
        'button',
        {
          className: `name-chip${entry.name === mine ? ' is-mine' : ''}${index === 0 && entry.votes > 0 && !solo ? ' is-lead' : ''}`,
          attrs: { type: 'button', 'aria-label': solo ? `Name it ${entry.name}` : `Back ${entry.name}, ${votes(entry.votes)}`, 'aria-pressed': String(entry.name === mine), ...(locked ? { disabled: '' } : {}) },
          on: { click: () => void suggestName(entry.name) },
        },
        [
          ...(solo ? [] : [h('span', { className: 'name-rank', text: `#${index + 1}` })]),
          h('strong', { text: entry.name }),
          h('span', { className: 'name-votes', text: entry.name === mine ? '✓ Your pick' : solo ? 'An idea' : votes(entry.votes) }),
        ]
      )
    )
  );
  els.nameForm.hidden = solo ? false : !open || locked;
  const top = puzzle.topNames[0];
  $('#name-state').textContent = solo
    ? (mine ?? 'Up to you')
    : nickname?.final
    ? `Named ${nickname.name}`
    : mine
      ? `You back ${mine}`
      : top
        ? `${top.name} leads`
        : 'Be the first';
  renderPlaceVote();
  renderGuide();
  els.nameButton.hidden = puzzle.namingUrl === '';
  els.nameButton.textContent = nickname?.final ? 'See the naming thread' : 'All suggestions in the comments';
}

/** The sub picks where tomorrow's nookling hides, with "Place: X" replies. */
function renderPlaceVote(): void {
  const vote = puzzle.placeVote;
  els.placeVote.hidden = !vote;
  if (!vote) return;
  const mine = vote.mine;
  const leader = [...vote.choices].sort((a, b) => b.votes - a.votes)[0];
  $('#place-state').textContent = mine ? `You picked ${mine}` : !solo && leader && leader.votes ? `${leader.name} leads` : 'Pick one';
  els.placeCopy.replaceChildren(
    ...(solo
      ? mine
        ? ["Tomorrow's nookling hides in ", h('strong', { text: mine }), `. Change it until ${arrivalLabel()}.`]
        : ["Pick where tomorrow's nookling hides. It's up to you."]
      : mine
      ? ['You picked ', h('strong', { text: mine }), `. Changed your mind? Tap another until ${arrivalLabel()}, when the most votes win.`]
      : [`Pick where tomorrow's nookling hides. Most votes by ${arrivalLabel()} wins.`])
  );
  els.placeChips.classList.toggle('has-pick', Boolean(mine));
  els.placeChips.replaceChildren(
    ...vote.choices.map((entry) =>
      h(
        'button',
        {
          className: `name-chip${entry.name === mine ? ' is-mine' : ''}`,
          attrs: { type: 'button', 'aria-label': solo ? `Pick ${entry.name}` : `Pick ${entry.name}, ${votes(entry.votes)}`, 'aria-pressed': String(entry.name === mine) },
          on: { click: () => void pickPlace(entry.name) },
        },
        [h('strong', { text: entry.name }), h('span', { className: 'name-votes', text: entry.name === mine ? '✓ Your pick' : solo ? 'Go here' : votes(entry.votes) })]
      )
    )
  );
}

async function pickPlace(place: string): Promise<void> {
  const vote = puzzle.placeVote;
  if (!vote || vote.mine === place) return;
  const before = vote.mine;
  els.placeError.hidden = true;
  els.naming.setAttribute('aria-busy', 'true');
  try {
    const reply = await api('/place', { method: 'POST', body: JSON.stringify({ place }) });
    const chosen = isRecord(reply) && typeof reply.place === 'string' ? reply.place : place;
    vote.mine = chosen;
    const entry = vote.choices.find((choice) => choice.name === chosen);
    if (entry && chosen !== before) entry.votes += 1;
    const old = vote.choices.find((choice) => choice.name === before);
    if (old && chosen !== before) old.votes = Math.max(0, old.votes - 1);
    renderPlaceVote();
    // The chosen card gets a stamped check; the others step back.
    const stamped = [...els.placeChips.querySelectorAll<HTMLElement>('.name-chip')].find((chip) => chip.classList.contains('is-mine'));
    if (stamped) replay(stamped, 'is-stamped');
    renderGuide();
    haptic([10, 30, 10]);
    sound.tap();
    setStatus(solo ? `Tomorrow's nookling will hide in ${chosen}.` : `You picked ${chosen} for tomorrow. Most votes by ${arrivalLabel()} wins.`);
  } catch (error) {
    els.placeError.hidden = false;
    els.placeError.textContent = error instanceof Error ? error.message : 'Could not pick a place right now.';
  } finally {
    els.naming.removeAttribute('aria-busy');
  }
}

async function suggestName(raw: string): Promise<void> {
  const name = raw.trim();
  const problem = !name
    ? 'Type a name first.'
    : /\s/.test(name)
      ? 'Just one word, please.'
      : !/^[A-Za-z]+$/.test(name)
        ? 'Letters only, please.'
        : name.length < 2 || name.length > 14
          ? 'Between 2 and 14 letters.'
          : '';
  els.nameError.hidden = !problem;
  els.nameError.textContent = problem;
  if (problem) {
    els.nameInput.focus();
    return;
  }
  els.naming.setAttribute('aria-busy', 'true');
  try {
    const reply = await api('/name', { method: 'POST', body: JSON.stringify({ name }) });
    const chosen = isRecord(reply) && typeof reply.name === 'string' ? reply.name : name;
    const before = puzzle.myName;
    if (before === chosen) return;
    puzzle.myName = chosen;
    puzzle.myNameBacked = isRecord(reply) && reply.backed === true;
    // Your backing moved: take it off the old name.
    const old = puzzle.topNames.find((entry) => entry.name === before);
    if (old) old.votes = Math.max(0, old.votes - 1);
    const existing = puzzle.topNames.find((entry) => entry.name.toLowerCase() === chosen.toLowerCase());
    if (existing) existing.votes += 1;
    else puzzle.topNames = [...puzzle.topNames, { name: chosen, votes: 1 }];
    puzzle.topNames.sort((a, b) => b.votes - a.votes);
    // Alone on the phone, your name sticks at once, everywhere it shows.
    if (solo) {
      puzzle.nickname = { name: chosen, by: '', votes: 1, final: true };
      els.nameInput.value = '';
      renderAll();
      haptic([10, 30, 10]);
      setStatus(`${chosen} it is! It likes that.`);
      return;
    }
    renderNaming();
    haptic([10, 30, 10]);
    setStatus(
      existing
        ? `You're backing ${chosen}. Tap another name to switch until ${arrivalLabel()}.`
        : `You suggested ${chosen}. It's your reply in the comments; upvotes there decide at ${arrivalLabel()}.`
    );
  } catch (error) {
    els.nameError.hidden = false;
    els.nameError.textContent = error instanceof Error ? error.message : 'Could not suggest a name right now.';
  } finally {
    els.naming.removeAttribute('aria-busy');
  }
}

/** Time until the next nookling (the daily post), e.g. "3h 12m". */
function untilNext(now = new Date()): string {
  const next = nextArrival(now).getTime();
  const minutes = Math.max(1, Math.ceil((next - now.getTime()) / 60_000));
  const hours = Math.floor(minutes / 60);
  return hours ? `${hours}h ${minutes % 60}m` : `${minutes}m`;
}

let countdownTimer: number | undefined;

/** A small "Meet a visitor" link for today's finished round (ADR 0038). */
function visitorLink(): Array<string | HTMLElement> {
  const upcoming = nextVisitor();
  if (isVisitor() || !game.finished || !upcoming) return [];
  const link = h('button', { className: 'link-button', text: upcoming === 2 ? 'Play another' : 'Play one', attrs: { type: 'button' } });
  link.addEventListener('click', () => goVisitor(upcoming));
  return [' · ', link];
}

function renderNextStep(): void {
  const canJoin = puzzle.subreddit !== '' && !puzzle.joined && !isGuest();
  els.joinButton.hidden = solo ? reminder.isOn() : !canJoin;
  els.joinButton.textContent = solo ? 'Remind me tomorrow' : `Join r/${puzzle.subreddit}`;
  const paint = () => {
    // After the guide's finale, the day is simply done until the next one.
    loadGuide();
    els.tomorrow.classList.toggle('is-all-done', guideMemory.finale);
    els.tomorrow.replaceChildren(
      ...(guideMemory.finale
        ? [h('span', { className: 'all-done-leaf' }, [gridCanvas(iconGrid('leaf'), 2, '')]), h('strong', { text: 'All done for today' }), ` · next nookling in ${untilNext()}`]
        : ['Next nookling at ', h('strong', { className: 'countdown', text: arrivalLabel() }), ` · in ${untilNext()}`])
    );
  };
  paint();
  window.clearInterval(countdownTimer);
  countdownTimer = window.setInterval(paint, reducedMotion() ? 60_000 : 30_000);
}

async function join(): Promise<void> {
  els.joinButton.disabled = true;
  try {
    if (solo) {
      const on = await reminder.turnOn();
      renderNextStep();
      setStatus(on ? 'Done. A quiet nudge when a new nookling is hiding.' : 'Reminders are off for Nooklings in your phone’s settings.');
      return;
    }
    await api('/subscribe', { method: 'POST' });
    puzzle.joined = true;
    journeys.joined();
    renderNextStep();
    setStatus(`You joined r/${puzzle.subreddit}. Tomorrow's nookling will be in your feed.`);
  } catch (error) {
    setStatus(error instanceof Error ? error.message : 'Could not join right now.');
  } finally {
    els.joinButton.disabled = false;
  }
}

function renderAll(): void {
  renderHud();
  renderBasket();
  renderHistory();
  renderResult();
}

/* ------------------------------------------------------------------ */
/* Onboarding                                                          */
/* ------------------------------------------------------------------ */

function hasSeenIntro(): boolean {
  try {
    return window.localStorage.getItem(INTRO_SEEN_KEY) === '1';
  } catch {
    return false;
  }
}

function showIntro(): void {
  els.introCreature.replaceChildren(
    gridCanvas(silhouette(creatureGrid(today.creature, 'idle'), today.place.hedgeShade), 2, 'A hidden nookling')
  );
  // Step 2 numbers the spots; step 3 shows one offer with a reaction under each spot.
  const column = (lure: Lure, label: HTMLElement) =>
    h('span', { className: 'step-lure' }, [gridCanvas(lureGrid(lure), 2, LURE_LABELS[lure]), label]);
  // Twist days teach their own dish: 4 spots on Fridays, hearts only on Whisper days.
  const twist = twistFor(puzzle.seed);
  const lures: readonly Lure[] = twist === 'four' ? [...INTRO_LURES, 'feather'] : INTRO_LURES;
  els.introLures.replaceChildren(
    ...lures.map((lure, index) => column(lure, h('span', { className: 'step-spot', text: String(index + 1) })))
  );
  const example: Reaction[] =
    twist === 'whisper' ? ['loves', 'hush', 'hush'] : twist === 'four' ? ['loves', 'curious', 'ignores', 'loves'] : ['loves', 'curious', 'ignores'];
  $<HTMLSpanElement>('#intro-example').replaceChildren(
    ...lures.map((lure, index) => column(lure, reactionMark(example[index] ?? 'ignores')))
  );
  if (twist === 'whisper') {
    $<HTMLSpanElement>('.intro-key').replaceChildren(
      h('span', {}, [reactionMark('loves'), ' right lure, right spot']),
      h('span', {}, [reactionMark('hush'), ' anything else, today']),
    );
  }
  // Page 2: how the sub plays together, each line with its own small icon.
  for (const slot of document.querySelectorAll<HTMLElement>('#intro-page-2 [data-icon]')) {
    slot.replaceChildren(gridCanvas(iconGrid(slot.dataset.icon as FactIcon), 3, ''));
  }
  $<HTMLSpanElement>('#intro-arrival').textContent = arrivalLabel();
  const after = tipsUnlockAfter(puzzle.seed);
  if (!solo) $<HTMLSpanElement>('#intro-tips-after').textContent = `${after}${after === 1 ? 'st' : after === 2 ? 'nd' : after === 3 ? 'rd' : 'th'}`;
  introPage(1);
  els.intro.showModal();
}

/** Show one page of How to play; the main button reads Next, then Let's go. */
function introPage(page: 1 | 2): void {
  $('#intro-page-1').hidden = page !== 1;
  $('#intro-page-2').hidden = page !== 2;
  $('#intro-back').hidden = page !== 2;
  $('#intro-title').textContent = page === 1 ? 'HOW TO PLAY' : solo ? 'EVERY DAY' : 'PLAY TOGETHER';
  $('#intro-start').textContent = page === 1 ? 'Next' : "Let's go";
  $('#intro-start').dataset.page = String(page);
  document.querySelectorAll('.intro-dots > span').forEach((dot, index) => dot.classList.toggle('is-on', index === page - 1));
}

function advanceIntro(): void {
  if ($('#intro-start').dataset.page === '1') introPage(2);
  else closeIntro();
}

function closeIntro(): void {
  if (els.intro.open) els.intro.close();
  // The welcome on a first visit hands over to the coached round. The coach
  // marks How to play as seen once that round is over (or on Later).
  if (coachAfterIntro) {
    coachAfterIntro = false;
    if (coachFirst && !game.finished && game.rows.length === 0) {
      renderCoach(true);
      return;
    }
  }
  if (coachFirst) return;
  try {
    window.localStorage.setItem(INTRO_SEEN_KEY, '1');
  } catch {
    // Private mode: the intro will show again next time, which is fine.
  }
}

/* ------------------------------------------------------------------ */
/* Play                                                                */
/* ------------------------------------------------------------------ */

function toggleLure(lure: Lure, fromSpot = false): void {
  if (game.finished || busy) return;
  const at = picks.indexOf(lure);
  // A carried heart is already in its spot: picking it again keeps it there.
  // Tap the spot itself to take it out.
  if (at >= 0 && kept.has(at) && !fromSpot) {
    replay(els.dish.children[at] as HTMLElement, 'is-nudge');
    return;
  }
  if (at >= 0) {
    // Removing empties only that spot, so lures already in place stay put.
    picks[at] = null;
    kept.delete(at);
  } else {
    const spot = nextSpot();
    if (spot < 0) return;
    picks[spot] = lure;
  }
  picks = [...picks];
  // The coach line stays until the next offer: removing it here would shrink
  // the status and shift the page under a finger that is still down.
  haptic(6);
  sound.tap();
  renderBasket();
  // A lure tap moves the coach on: past the marks, or to Offer once the dish is full.
  coachReading = false;
  tipsNudge = false;
  if (coachShown || coachFirst) renderCoach();
}

/** The first empty spot, or -1 when the dish is full. */
function nextSpot(): number {
  for (let index = 0; index < slots(); index += 1) if (!picks[index]) return index;
  return -1;
}

function filledCount(): number {
  return picks.filter(Boolean).length;
}

/** The dish as an offer, once every spot is filled. */
function fullDish(): Lure[] | undefined {
  const dish = Array.from({ length: slots() }, (_, index) => picks[index] ?? null);
  return dish.every((lure): lure is Lure => lure !== null) ? dish : undefined;
}

/** True when this exact offer was already made today: it would only waste a try. */
function alreadyTried(lures: readonly Lure[]): boolean {
  return lures.length === slots() && game.rows.some((row) => row.offer.every((lure, index) => lure === lures[index]));
}

/**
 * How the nookling peeks (ADR 0046): c, the peekaboo reveal with a mood and a
 * line after each offer. In preview, ?peek=a|b picks the other prototypes and
 * ?peek=off the old reveal, to compare.
 */
const PEEK_PARAM = new URLSearchParams(window.location.search).get('peek');
const PEEK: PeekStyle | undefined = PEEK_PARAM === 'off' ? undefined : PEEK_PARAM === 'a' || PEEK_PARAM === 'b' ? PEEK_PARAM : 'c';

/** How a whole offer went, next to the best one before it. */
function moodOf(reactions: readonly Reaction[], before: readonly OfferResult[]): RoundMood {
  const hearts = (list: readonly Reaction[]) => list.filter((r) => r === 'loves').length;
  const loved = hearts(reactions);
  const best = Math.max(0, ...before.map((row) => hearts(row.reactions)));
  if (loved && loved === slots() - 1 && loved > best) return 'close';
  if (loved > best) return 'warmer';
  if (loved && loved < best) return 'worse';
  if (loved) return 'same';
  if (reactions.includes('curious')) return best ? 'worse' : 'mixed';
  return best ? 'worse' : 'cold';
}

/** Style c: what the nookling says after an offer, two ways each. */
const PEEK_LINES: Record<RoundMood, [string, string]> = {
  close: ['So close! Just one more...', 'Ooh! Almost, almost!'],
  warmer: ['Ooh, warmer!', 'Mm! More like {heart}!'],
  same: ['Hmm... same as before.', 'Hm. Not better, not worse.'],
  mixed: ['Nice treats... wrong spots.', 'I like some of those. Not there, though.'],
  worse: ['The one before was nicer...', 'Hmm. I liked last time better.'],
  cold: ['Hmph. Not those.', 'Nope. None of those.'],
};

let sayTimer = 0;
/** Style c: a speech bubble beside the nookling, for a moment. */
function say(mood: RoundMood, result: OfferResult): void {
  const heart = result.offer.find((_, index) => result.reactions[index] === 'loves');
  const lines = PEEK_LINES[mood];
  const pick = (heart || mood !== 'warmer' ? lines[game.rows.length % 2] : undefined) ?? lines[0];
  const text = pick.replace('{heart}', heart ? `the ${LURE_LABELS[heart].toLowerCase()}` : 'that');
  let bubble = sceneFrame.querySelector<HTMLParagraphElement>('.peek-say');
  if (!bubble) {
    bubble = h('p', { className: 'peek-say', attrs: { 'aria-hidden': 'true' } });
    sceneFrame.append(bubble);
  }
  bubble.textContent = text;
  bubble.hidden = false;
  const nook = nookOnScreen();
  const frame = sceneFrame.getBoundingClientRect();
  if (nook) {
    // Up beside its head, on a side clear of the offers-left badge; the tail points at it.
    const width = nook.right - nook.left;
    const top = Math.max(8, nook.top - frame.top + width * 0.1 - bubble.offsetHeight);
    const badge = hud.getBoundingClientRect();
    const place = (onRight: boolean): boolean => {
      bubble.classList.toggle('is-left', !onRight);
      bubble.style.top = `${top}px`;
      bubble.style.left = onRight ? `${nook.right - frame.left - width * 0.3}px` : '';
      bubble.style.right = onRight ? '' : `${frame.right - nook.left - width * 0.3}px`;
      const box = bubble.getBoundingClientRect();
      return box.left >= frame.left && box.right <= frame.right && (!badge.width || apart(box, badge, 4));
    };
    if (!place(true)) place(false);
  }
  replay(bubble, 'is-new');
  bubble.hidden = false;
  window.clearTimeout(sayTimer);
  // Up long enough to read, by its length: players glance down to the lures and back.
  sayTimer = window.setTimeout(hideSay, motion.readHold(text));
}

/** The next offer starts: the last line makes way for the new reactions. */
function hideSay(): void {
  window.clearTimeout(sayTimer);
  const bubble = sceneFrame.querySelector<HTMLParagraphElement>('.peek-say');
  if (bubble) bubble.hidden = true;
}

async function offer(): Promise<void> {
  const offered = fullDish();
  if (!offered || busy || alreadyTried(offered)) return;
  busy = true;
  hideSay();
  renderBasket();
  setStatus('You hold out your offering...');
  // While the nookling reacts, the coach steps back and nothing is ringed;
  // it returns to read the marks with you once they land.
  if (coachShown) hideCoach();
  try {
    const reply = await api('/offer', { method: 'POST', body: JSON.stringify({ offer: offered }) });
    if (!isRecord(reply) || !isOfferResult(reply.result) || !isPlayerGame(reply.game) || !isStats(reply.stats) || !isHedge(reply.hedge)) {
      throw new Error('The woods answered in riddles. Try again.');
    }
    const result = reply.result;

    // The new row appears with hidden marks; each flips as the nookling reacts.
    const row = historyRow(result, game.rows.length, true);
    els.history.append(row);
    // The new row hops in and the box rings once, so the eye goes there.
    fitOffers();
    replay(row, 'is-new');
    replay(offersBox, 'is-ringing');
    picks = [];
    kept = new Set();
    renderBasket();
    let liveWarmth = trustLevel();
    await scene.playOffer(result.offer, result.reactions, (index) => {
      const mark = row.querySelectorAll<HTMLElement>('.mark')[index];
      if (mark) {
        mark.classList.remove('is-pending');
        replay(mark, 'is-flipping');
      }
      const reaction = result.reactions[index];
      if (reaction) sound[reaction]();
      // The nookling leans out as soon as this offer beats the best so far.
      const soFar = (warmth(result.reactions.slice(0, index + 1)) * 3) / slots();
      if (soFar > liveWarmth) {
        liveWarmth = soFar;
        scene.setReveal(liveWarmth);
      }
    });

    const roundMood = moodOf(result.reactions, game.rows);
    game = reply.game;
    puzzle.game = game;
    // Hearts stay in their spots for the next offer; the rest of the dish clears.
    if (!game.finished) {
      picks = result.offer.map((lure, index) => (result.reactions[index] === 'loves' ? lure : null));
      kept = new Set(picks.flatMap((lure, index) => (lure ? [index] : [])));
    }
    puzzle.stats = reply.stats;
    if (isSubGoal(reply.goal)) puzzle.goal = reply.goal;
    puzzle.hedge = reply.hedge;
    if (typeof reply.streak === 'number') puzzle.streak = reply.streak;
    if (isAnyOffer(reply.answer)) puzzle.answer = reply.answer;
    if (Array.isArray(reply.quotes)) puzzle.quotes = reply.quotes;
    scene.setReveal(trustLevel());
    if (!game.befriended) {
      scene.peek(roundMood);
      if (PEEK === 'c') say(roundMood, result);
    }
    journeys.offerCommitted(game.rows.length);

    if (game.befriended) {
      scene.setBefriended(true);
      sound.befriend();
      setStatus(`${TodayName()} hops out and sniffs your hand!`);
      journeys.finish(true, game.rows.length);
      await winMoment();
      finishDay(true);
    } else if (game.finished) {
      scene.setReveal(3);
      sound.spotted();
      setStatus(`${TodayName()} takes one long look at you, then slips back inside.`);
      journeys.finish(false, game.rows.length);
      await wait(900);
      finishDay(false);
    } else {
      const left = maxTries() - game.rows.length;
      const hearts = (row: OfferResult) => row.reactions.filter((r) => r === 'loves').length;
      const loved = hearts(result);
      // Compare with the best offer so far, so the line never says "closer" after a worse one.
      const before = Math.max(0, ...game.rows.slice(0, -1).map(hearts));
      const mood =
        loved === slots() - 1 && before < loved
          ? 'So close! One lure to go.'
          : loved > before
            ? 'It edges closer.'
            : loved && loved === before
              ? 'It stays put.'
              : loved < before
                ? 'It shrinks back. An earlier offer was warmer.'
                : result.reactions.every((r) => r === 'curious')
                  ? 'Right lures, wrong spots. Move them.'
                  : result.reactions.filter((r) => r === 'curious').length === 1
                    ? 'One lure is right, in the wrong spot. Move it.'
                    : result.reactions.includes('curious')
                      ? 'Some are wanted, just in other spots.'
                      : result.reactions.includes('hush')
                        ? 'No hearts. Try other lures or spots.'
                        : 'None of those. Try other lures.';
      // The meter shows offers left; the line only speaks up for the last one.
      setStatus(`${mood}${kept.size ? ` ${kept.size === 1 ? 'Your heart stays' : 'Hearts stay'} in place.` : ''}${left === 1 ? ' Last offer!' : ''}`);
      // First visit: the coach reads this offer's marks with you.
      if (game.rows.length === 1 && coachFirst) coachReading = true;
      if (game.rows.length === tipsUnlockAfter(puzzle.seed)) {
        void loadNotes(true);
        nudgeTips();
      }
      renderCoach(true);
      // Short screens: the reactions have played and the caption may have grown,
      // so bring the dish and Offer up just enough to see them.
      if (window.innerHeight < 700) {
        requestAnimationFrame(() => {
          const below = els.offerButton.getBoundingClientRect().bottom - window.innerHeight;
          const behavior: ScrollBehavior = matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth';
          if (below > 0) window.scrollBy({ top: below + 12, behavior });
        });
      }
    }
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Could not offer that.';
    setStatus(fullDish() ? `${message} Your lures are still picked; tap Offer to try again.` : message);
  } finally {
    busy = false;
    renderAll();
  }
}

/* ------------------------------------------------------------------ */
/* Reward card                                                         */
/* ------------------------------------------------------------------ */

/** Ribbons for what today added to the collections. */
async function renderRibbons(): Promise<void> {
  els.revealRibbons.replaceChildren();
  // A guest's collection starts when they sign in; visitors don't join it.
  if (isGuest() || isVisitor()) return;
  const entries = await fetchJournal().catch(() => []);
  const found = discoveriesFor(
    puzzle.seed,
    entries.map((entry) => entry.seed)
  );
  const ribbons: [string, string][] = [];
  if (found.newPlace) ribbons.push(['ribbon-place', `New place: ${today.place.name}`]);
  else if (found.newNook) ribbons.push(['ribbon-nook', `New nook! ${found.nooksFound} of ${found.nooksTotal} found in ${today.place.name}`]);
  if (found.explored) ribbons.push(['ribbon-postcard', 'Postcard unlocked!']);
  // A new field rank: the flair you can wear in the sub just grew.
  const friends = entries.filter((entry) => entry.befriended).length;
  const rank = game.befriended ? FIELD_RANKS.find((step) => step.at === friends) : undefined;
  if (rank) ribbons.push(['ribbon-rank', `New field rank: ${rank.title}`]);
  // A fast read earns its own moment.
  // The hard day earns its own ribbon.
  if (game.befriended && twistFor(puzzle.seed) === 'wild') ribbons.unshift(['ribbon-sharp', 'Tamed a Wild Saturday']);
  if (game.befriended && game.rows.length <= 2) ribbons.unshift(['ribbon-sharp', game.rows.length === 1 ? 'First try! Sharp eye' : 'Sharp eye: 2 offers']);
  els.revealRibbons.replaceChildren(
    ...ribbons.map(([kind, text], index) =>
      h('li', { className: `ribbon ${kind}`, text, style: { 'animation-delay': `${motion.base * 2 + index * motion.stagger}ms` } })
    )
  );
  els.revealRibbons.hidden = ribbons.length === 0;
}

/**
 * The reward card leads the result: the one end screen. `celebrate` is the
 * moment of a fresh finish (hop-in, stamp, collection ribbons); a return
 * visit shows the same card, quietly.
 */
function renderReward(celebrate: boolean): void {
  const befriended = game.befriended;
  const { creature, place, hideout } = today;
  if (celebrate) void renderRibbons();
  else {
    els.revealRibbons.replaceChildren();
    els.revealRibbons.hidden = true;
  }
  els.reveal.classList.toggle('is-spotted', !befriended);
  els.reveal.classList.toggle('is-new', celebrate);
  els.reveal.dataset.rarity = creature.rarity;
  els.revealKicker.textContent = befriended ? 'NEW FRIEND!' : 'SPOTTED!';
  els.revealStamp.textContent = befriended ? 'FRIEND' : 'SPOTTED';
  els.revealArt.replaceChildren(gridCanvas(creatureGrid(creature, befriended ? 'loves' : 'idle'), 3, creature.name));
  els.revealTitle.textContent = finalName() ?? capitalize(aKind(today.creature));
  els.revealRarity.textContent = RARITY_LABELS[creature.rarity];
  // A field card: three facts with little icons, then the day's note taped on.
  const facts: [FactIcon, string, string][] = [
    ['found', place.world ? 'Found' : 'Found in', place.world ? capitalize(hidingSpot(today)) : `${place.name}, ${HIDEOUT_LABELS[hideout].replace(/^an? /, '')}`],
    ['size', 'Size', `${creature.size} cm`],
    ['nature', creature.animal ? capitalize(creature.animal) : 'Nature', creature.temperament],
  ];
  els.revealFacts.replaceChildren(
    ...facts.map(([icon, term, value]) =>
      h('div', { className: `field-fact field-fact-${icon}` }, [
        gridCanvas(iconGrid(icon), 2, ''),
        h('dt', { text: term }),
        h('dd', { text: value }),
      ])
    )
  );
  els.revealNote.hidden = !puzzle.clue;
  els.revealNote.replaceChildren(h('span', { className: 'field-note-label', text: 'Field note' }), h('span', { text: puzzle.clue ?? '' }));
}

/** A share of today's players, as a whole percent. */
function shareOf(count: number, players: number): number {
  return players ? Math.round((Math.max(0, count) / players) * 100) : 0;
}

/**
 * The end of the day, once: who it was, how you did, and how that compares
 * with everyone else today. Closing it leaves you on your card.
 */
function showFinish(befriended: boolean): void {
  // The round is over: the first round's coach steps aside for good.
  if (coachShown) {
    coachShown = false;
    document.body.classList.remove('is-coaching');
    hideCoach();
  }
  const { creature } = today;
  const { players, befriended: friends, distribution } = puzzle.stats;
  const tries = game.rows.length;
  $('#finish-kicker').textContent = befriended ? 'NEW FRIEND' : 'SPOTTED';
  els.finish.classList.toggle('is-spotted', !befriended);
  els.finish.dataset.rarity = creature.rarity;
  // A friend shines: a few pixel sparkles twinkle around it, more for the rarer ones.
  const sparkles = befriended ? { common: 3, uncommon: 4, rare: 5, legendary: 7 }[creature.rarity] : 0;
  $('#finish-art').replaceChildren(
    gridCanvas(creatureGrid(creature, befriended ? 'loves' : 'idle'), 3, creature.name),
    ...Array.from({ length: sparkles }, () => h('span', { className: 'finish-sparkle', attrs: { 'aria-hidden': 'true' } }))
  );
  $('#finish-title').textContent = metLine(befriended);
  const sub = $('#finish-sub');
  sub.classList.remove('answer-line');
  sub.style.removeProperty('--spots');
  if (befriended) {
    sub.textContent = `In ${tries} ${tries === 1 ? 'offer' : 'offers'}.${puzzle.streak > 1 ? ` ${puzzle.streak}-day streak!` : ''}`;
  } else if (puzzle.answer) {
    answerCards(sub, puzzle.answer, 2);
  } else {
    sub.textContent = 'Out of offers for today.';
  }
  const same = befriended ? (distribution[tries - 1] ?? 0) : players - friends;
  const tile = (value: string, label: string, mine: boolean): HTMLElement =>
    h('div', { className: `finish-stat${mine ? ' is-mine' : ''}` }, [h('dt', { text: value }), h('dd', { text: label })]);
  // Two small tiles side by side: a number, then a few words.
  const stat = (value: number, label: string, mine: boolean): HTMLElement =>
    tile(`${value}%`, label, mine);
  // Alone on the phone, the numbers are your own.
  if (solo) {
    $('#finish-stats').replaceChildren(
      tile(String(friends), friends === 1 ? 'friend made' : 'friends made', befriended),
      tile(String(players), players === 1 ? 'day played' : 'days played', !befriended)
    );
  } else $('#finish-stats').replaceChildren(
    stat(shareOf(friends, players), `of ${players} ${players === 1 ? 'player' : 'players'} made friends`, false),
    befriended
      ? stat(shareOf(same, players), same <= 1 ? `did it in ${tries}: you're first!` : `did it in ${tries}, like you`, true)
      : stat(shareOf(same, players), same <= 1 ? 'missed it: only you so far' : 'missed it too, like you', true)
  );
  // Your part in the sub's goal, and the gold card it unlocks for everyone.
  const goal = puzzle.goal;
  const goalLine = $('#finish-goal');
  goalLine.hidden = solo ? !goal.met : !befriended && !goal.met;
  goalLine.replaceChildren(
    goldChip(),
    solo
      ? 'A sharp eye! This one gets a gold card.'
      : goal.met
      ? `Sub goal reached: gold card for all!`
      : `+1 for the sub goal: ${friends}/${goal.target} today`
  );
  // One main next step: a friend's gift (it lives in Home), else Share.
  const gift = $<HTMLButtonElement>('#finish-gift');
  const share = $<HTMLButtonElement>('#finish-share');
  const giftWaiting = befriended && !yard[puzzle.seed];
  gift.hidden = !giftWaiting && !isGuest();
  gift.textContent = isGuest() ? (befriended ? `Sign in to keep ${todayName()}` : 'Sign in to save today') : `Open ${todayName()}'s gift`;
  share.hidden = puzzle.shared || isGuest();
  if (isGuest()) goalLine.hidden = !goal.met;
  share.classList.toggle('button-primary', !giftWaiting);
  // The guide waits until this window closes.
  hideBuddy();
  renderVisitorFinish();
  if (!els.finish.open) els.finish.showModal();
  (giftWaiting || isGuest() ? gift : puzzle.shared ? $<HTMLButtonElement>('#finish-close') : share).focus();
}

/** Go to Home with today's gift choice open and in view. */
function openGift(): void {
  closeFinish();
  showTab('journal');
  window.scrollTo({ top: 0, behavior: 'instant' });
  const reveal = (): void => {
    if (els.giftOffer.hidden) return;
    els.giftOffer.scrollIntoView({ block: 'nearest', behavior: 'instant' });
    els.giftChoices.querySelector('button')?.focus({ preventScroll: true });
  };
  // The choice renders once the journal loads.
  window.setTimeout(reveal, 250);
}

/**
 * Today's friend brought a gift: until it's picked, the Home tab carries a
 * small dot (never a fill, so the tabs still show where you are), and the
 * guide leads there.
 */
let yardLoaded = false;
let journalLoading: Promise<unknown> | undefined;
async function syncTodayGift(): Promise<void> {
  if (isGuest() || isVisitor()) return;
  if (game.befriended && !yardLoaded) {
    journalLoading ??= fetchJournal().catch(() => []);
    await journalLoading;
  }
  setHomeDot(game.befriended && !yard[puzzle.seed]);
  renderGuide();
}

function setHomeDot(on: boolean): void {
  els.journalBadge.hidden = !on;
  els.journalBadge.classList.add('is-dot', 'is-gift');
  els.journalBadge.replaceChildren(gridCanvas(iconGrid('gift'), 2, ''), h('span', { className: 'sr-only', text: '(a gift is waiting)' }));
  showResultGift(on);
}

/**
 * The gift, where your eyes already are: the first thing on the end screen,
 * a wrapped box in the primary color, until it's opened. The Home tab badge
 * and the guide still point the way, but neither has to be noticed.
 */
function showResultGift(on: boolean): void {
  const card = $<HTMLButtonElement>('#result-gift');
  const waiting = on && !isGuest() && !isVisitor();
  if (waiting && card.hidden) {
    $('#result-gift-art').replaceChildren(
      h('span', { className: 'gift-lid' }, [gridCanvas(iconGrid('lid'), 3, '')]),
      h('span', { className: 'gift-body' }, [gridCanvas(iconGrid('box'), 3, '')])
    );
  }
  $('#result-gift-title').textContent = `From ${finalName() ?? `your ${kindName(today.creature)}`}. Tap to open`;
  card.setAttribute('aria-label', `Open ${todayName()}'s gift`);
  card.hidden = !waiting;
}

function closeFinish(): void {
  if (els.finish.open) els.finish.close();
}

/**
 * The win's own moment (ADR 0045): the clue strip steps aside so the whole
 * scene shows the nookling out on the path with its hearts, and it holds
 * before the reward card. A tap or a key moves on sooner.
 */
async function winMoment(): Promise<void> {
  const shell = $('.shell');
  shell.classList.add('is-cheering');
  await new Promise<void>((resolve) => {
    const done = (): void => {
      window.clearTimeout(timer);
      document.removeEventListener('pointerdown', done);
      document.removeEventListener('keydown', done);
      resolve();
    };
    const timer = window.setTimeout(done, motion.hop + motion.winHold);
    // Taps that land in the first moment are leftovers from Offer, not "skip".
    window.setTimeout(() => {
      document.addEventListener('pointerdown', done);
      document.addEventListener('keydown', done);
    }, motion.hop);
  });
  shell.classList.remove('is-cheering');
}

/** A fresh finish: the result opens on the reward card, and the friend is already home. */
function finishDay(befriended: boolean): void {
  dayFinished();
  // A visitor doesn't move in: no gift, no Home dot.
  if (!isVisitor()) newFriendSeed = puzzle.seed;
  setStatus(
    isVisitor()
      ? befriended
        ? `${TodayName()} waves hello! Visitors don't stay.`
        : `${TodayName()} wandered off.`
      : isGuest()
      ? befriended
        ? `${TodayName()} trusts you! Sign in to keep it.`
        : `${TodayName()} slipped away. Tomorrow brings a new one.`
      : befriended
        ? `${finalName() ?? `Your ${kindName(today.creature)}`} moved in, with a gift for you.`
        : `${TodayName()} slipped away. It's saved as spotted.`
  );
  if (befriended && !isVisitor()) {
    setHomeDot(true);
    replay(els.journalBadge, 'is-new');
  }
  showTab('play');
  renderResult(true);
  // Offer is gone; the next step is sharing, so keyboard focus lands there.
  els.shareButton.focus({ preventScroll: true });
  // The summary waits a beat, so the nookling's hop and hearts are seen first.
  window.setTimeout(() => showFinish(befriended), matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 900);
  haptic(befriended ? [20, 40, 20, 40, 60] : 15);
  // Open on the card, and keep Share on screen too, even in a short window.
  // The page settles over a few frames (stage resize, reward art), so align
  // again whenever it changes size during the first second.
  const align = (): void => {
    els.result.scrollIntoView({ block: 'start', behavior: 'instant' });
    // A waiting gift leads the screen: it stays in view rather than Share.
    if (!$('#result-gift').hidden) return;
    const share = els.shareButton.getBoundingClientRect();
    const panel = els.result.closest('.panel')?.getBoundingClientRect();
    const fold = Math.min(window.innerHeight, panel?.bottom ?? Infinity);
    if (share.bottom > fold) els.shareButton.scrollIntoView({ block: 'end', behavior: 'instant' });
  };
  const settle = new ResizeObserver(() => align());
  settle.observe(els.result);
  settle.observe(document.body);
  const stop = (): void => {
    settle.disconnect();
    window.removeEventListener('pointerdown', stop);
    window.removeEventListener('wheel', stop);
  };
  // Never fight the player: the first touch or wheel ends the auto-align.
  window.addEventListener('pointerdown', stop, { once: true });
  window.addEventListener('wheel', stop, { once: true, passive: true });
  window.setTimeout(stop, 1000);
}

/* ------------------------------------------------------------------ */
/* Tips, home, sharing                                                 */
/* ------------------------------------------------------------------ */

async function loadNotes(badgeOnly = false): Promise<void> {
  if (!badgeOnly) {
    els.notes.replaceChildren();
    els.notesIntro.textContent = 'Reading the tips...';
  }
  try {
    const reply = await api('/notes');
    if (!isRecord(reply) || !Array.isArray(reply.notes)) throw new Error('Could not read the tips.');
    const notes = reply.notes.filter(isNote);
    if (badgeOnly) {
      if (reply.locked !== true && notes.length) {
        els.notesBadge.textContent = String(notes.length);
        els.notesBadge.hidden = false;
        replay(els.notesBadge, 'is-new');
        setStatus(`${els.status.textContent ?? ''} Stuck? ${solo ? 'Hints' : notes.length === 1 ? 'A tip' : 'Tips'} just opened below.`);
      }
      return;
    }
    els.notesBadge.hidden = true;
    if (reply.locked === true) {
      const after = tipsUnlockAfter(puzzle.seed);
      els.notesIntro.textContent = `${solo ? 'Hints' : 'Tips'} unlock after your ${after === 2 ? '2nd' : after === 3 ? '3rd' : `${after}th`} offer, with 2 to go. Have a go first!`;
      return;
    }
    els.notesIntro.textContent = notes.length
      ? solo ? 'Two things the woods let slip. Tap to read.' : 'Left by earlier players, also as spoiler-tagged replies in the comments. Tap ♥ or upvote there so the helpful ones rise.'
      : 'No tips yet. Finish today and leave the first one.';
    notes.forEach((note, index) => els.notes.append(noteItem(note, index)));
  } catch (error) {
    if (!badgeOnly) els.notesIntro.textContent = error instanceof Error ? error.message : 'Could not read the tips.';
  }
}

function noteItem(note: PublicNote, index: number): HTMLLIElement {
  const like = h('button', {
    className: 'chip-toggle',
    text: `♥ ${note.likes}`,
    attrs: { type: 'button', 'aria-pressed': String(note.likedByMe), 'aria-label': `Helpful, ${note.likes} likes` },
  });
  // A second tap takes the heart back.
  like.addEventListener('click', async () => {
    if (isGuest()) {
      signIn();
      return;
    }
    const liked = like.getAttribute('aria-pressed') === 'true';
    try {
      const reply = await api(`/notes/${encodeURIComponent(note.id)}/like`, { method: liked ? 'DELETE' : 'POST' });
      if (isRecord(reply) && typeof reply.likes === 'number') {
        like.textContent = `♥ ${reply.likes}`;
        like.setAttribute('aria-pressed', String(!liked));
        like.setAttribute('aria-label', `Helpful, ${reply.likes} likes`);
        haptic(8);
      }
    } catch {
      // Liking is a nicety; leave the button as it was.
    }
  });
  return h(
    'li',
    {
      className: 'sticky',
      style: { '--tilt': `${index % 2 ? 0.7 : -0.6}deg`, 'animation-delay': `${index * motion.stagger}ms` },
    },
    solo ? [hiddenTip(note.text)] : [hiddenTip(note.text), like]
  );
}

/** Tips you uncovered today, so they stay uncovered when you come back to the tab. */
const revealedTips = new Set<string>();
const revealedKey = () => `nooklings:tips-seen:${puzzle.seed}`;

function loadRevealedTips(): void {
  revealedTips.clear();
  try {
    const raw = window.localStorage.getItem(revealedKey());
    const list: unknown = raw ? JSON.parse(raw) : [];
    if (Array.isArray(list)) for (const text of list) if (typeof text === 'string') revealedTips.add(text);
  } catch {
    // Storage is a nicety; tips simply start covered.
  }
}

function rememberTip(text: string): void {
  revealedTips.add(text);
  try {
    window.localStorage.setItem(revealedKey(), JSON.stringify([...revealedTips]));
  } catch {
    // Still remembered for this visit.
  }
}

/** Mid-game, a tip stays blurred until tapped, like a spoiler tag. Once tapped it stays open. */
function hiddenTip(text: string): HTMLElement {
  if (game.finished || revealedTips.has(text)) return h('span', { className: 'sticky-text', text });
  const tip = h('button', {
    className: 'sticky-text is-hidden',
    attrs: { type: 'button', 'aria-label': 'Hidden tip. Tap to read it.' },
    on: {
      click: () => {
        tip.classList.remove('is-hidden');
        tip.removeAttribute('aria-label');
        tip.setAttribute('disabled', '');
        rememberTip(text);
        sound.tap();
      },
    },
  }, [h('span', { className: 'tip-words', text }), h('span', { className: 'tip-cover', text: 'Tap to read' })]);
  return tip;
}

/** The tip you left this visit, shown back to you on the result. */
let myTip = '';

/** The sub's field guide, sent along with your journal. */
let subGuide: GuideEntry[] = [];

function isGuideEntry(value: unknown): value is GuideEntry {
  return isRecord(value) && typeof value.seed === 'string' && typeof value.name === 'string' && typeof value.by === 'string' && typeof value.votes === 'number';
}

/** True while the player wears their field rank as flair in this sub. */
let wearingFlair = false;

/** Three numbers for your collection: friends, spotted, and the day streak. */
function renderHomeStats(friends: number, spotted: number): void {
  const stats = $('#home-stats');
  stats.hidden = friends + spotted === 0;
  const streak = Math.max(0, puzzle.streak);
  const tile = (icon: FactIcon, value: number, label: string): HTMLElement =>
    h('div', { className: `home-stat home-stat-${icon}` }, [
      gridCanvas(iconGrid(icon), 2, ''),
      h('dd', { text: String(value) }),
      h('dt', { text: label }),
    ]);
  stats.replaceChildren(
    tile('nature', friends, friends === 1 ? 'friend' : 'friends'),
    tile('spotted', spotted, 'spotted'),
    tile('streak', streak, 'day streak')
  );
}

/** Your field rank from friends made, and the opt-in to wear it as flair. */
let rankFriends = 0;

function renderRank(friends: number): void {
  rankFriends = friends;
  const rank = fieldRank(friends);
  els.rank.hidden = !rank;
  if (!rank) return;
  els.rankFlair.textContent = rank.title;
  $('#rank-badge').replaceChildren(gridCanvas(iconGrid('rank'), 3, ''));
  // Progress from this rank to the next one.
  const start = FIELD_RANKS.find((step) => step.title === rank.title)?.at ?? 0;
  const progress = rank.next ? (friends - start) / Math.max(1, rank.next.at - start) : 1;
  $('#rank-fill').style.setProperty('--value', `${Math.round(Math.min(1, Math.max(0, progress)) * 100)}%`);
  els.rankNext.textContent = rank.next
    ? `${rank.next.at - friends} more ${rank.next.at - friends === 1 ? 'nookling' : 'nooklings'} to ${rank.next.title}`
    : 'The highest rank in the woods';
  els.flairToggle.hidden = solo;
  els.flairToggle.setAttribute('aria-pressed', String(wearingFlair));
  els.flairToggle.textContent = wearingFlair ? 'Remove flair' : 'Wear as flair';
  els.flairToggle.title = wearingFlair ? 'Shown next to your name in this sub. Tap to take it off.' : 'Show your rank next to your name in this sub';
}

async function toggleFlair(): Promise<void> {
  els.flairToggle.disabled = true;
  let message: string;
  try {
    const reply = await api('/flair', { method: 'POST', body: JSON.stringify({ on: !wearingFlair }) });
    wearingFlair = isRecord(reply) && reply.flair === true;
    message = wearingFlair ? 'It shows next to your name in this sub now, and grows with every friend.' : 'Taken off. You can wear it again any time.';
  } catch (error) {
    message = error instanceof Error ? error.message : 'Could not change your flair.';
  } finally {
    els.flairToggle.disabled = false;
    renderRank(rankFriends);
  }
  els.homeCaption.textContent = message;
}

/** Your yard: the gift each friend brought and where it stands. */
let yard: Yard = {};

function readYard(value: unknown): Yard {
  const result: Yard = {};
  if (!isRecord(value)) return result;
  for (const [seed, spot] of Object.entries(value)) {
    if (isRecord(spot) && isGift(spot.gift) && typeof spot.x === 'number' && typeof spot.y === 'number') {
      result[seed] = { gift: spot.gift, x: spot.x, y: spot.y };
    }
  }
  return result;
}

async function fetchJournal(): Promise<JournalEntry[]> {
  const reply = await api('/journal');
  wearingFlair = isRecord(reply) && reply.flair === true;
  yard = readYard(isRecord(reply) ? reply.yard : undefined);
  yardLoaded = true;
  subGuide = isRecord(reply) && Array.isArray(reply.guide) ? reply.guide.filter(isGuideEntry) : [];
  welcomeEntries = isRecord(reply) && Array.isArray(reply.welcome) ? reply.welcome.filter(isJournalEntry).map((entry) => ({ ...entry, welcome: true })) : [];
  return isRecord(reply) && Array.isArray(reply.entries) ? reply.entries.filter(isJournalEntry) : [];
}

/**
 * Every nookling the sub has named, newest first, with who named it. Ones
 * you met open their journal card; gold marks days the sub hit its goal.
 */
function renderFieldGuide(entries: readonly JournalEntry[]): void {
  els.countGuide.textContent = subGuide.length ? String(subGuide.length) : '';
  // Naming is status: the sub's most prolific namers lead the guide.
  const namers = new Map<string, number>();
  if (!solo) for (const page of subGuide) if (!page.starter) namers.set(page.by, (namers.get(page.by) ?? 0) + 1);
  const leaders = [...namers.entries()].filter(([, count]) => count > 1).sort((a, b) => b[1] - a[1]).slice(0, 3);
  const starters = subGuide.some((page) => page.starter);
  if (solo) els.guideIntro.textContent = subGuide.length ? 'Every nookling you have named.' : 'Name today’s nookling and it goes in this book.';
  else els.guideIntro.replaceChildren(
    h('strong', { className: 'guide-head', text: starters ? 'Names' : 'Names the sub picked' }),
    starters ? 'Suggest a name for today’s nookling. The top one lands here tomorrow.' : 'Suggested in the comments each day. The top vote sticks.'
  );
  $('#guide-namers').hidden = leaders.length === 0;
  $('#guide-namers').replaceChildren(
    h('span', { className: 'guide-namers-label', text: 'Top namers' }),
    ...leaders.map(([user, count]) => h('span', { className: 'guide-namer', text: `u/${user} · ${count}` }))
  );
  const SHOWN = 5;
  els.guide.replaceChildren(
    ...subGuide.map((page, index) => {
      const { creature, place } = generateDay(page.seed);
      const mine = entries.find((entry) => entry.seed === page.seed);
      const body = [
        gridCanvas(creatureGrid(creature, mine?.befriended ? 'loves' : 'idle'), 2, page.name),
        h('span', { className: 'guide-text' }, [
          h('span', { className: 'guide-name', text: page.name }),
          h('span', { className: 'guide-meta', text: `${shortDate(seedDate(page.seed) ?? page.seed)} · ${place.name}` }),
          page.starter
            ? h('span', { className: 'guide-by', text: 'Starter name' })
            : solo
              ? h('span', { className: 'guide-by', text: capitalize(aKind(creature)) })
              : h('span', { className: 'guide-by', text: `by u/${page.by}` }),
        ]),
        ...(mine ? [h('span', { className: 'guide-mine', text: mine.befriended ? 'Friend' : 'Spotted' })] : []),
      ];
      return h('li', { attrs: index >= SHOWN ? { hidden: '' } : {} }, [
        mine
          ? h('button', { className: `guide-row${page.gold ? ' is-gold' : ''}`, attrs: { type: 'button' }, on: { click: () => aboutCard(mine, creature, place.name) } }, body)
          : h('div', { className: `guide-row${page.gold ? ' is-gold' : ''}` }, body),
      ]);
    })
  );
  if (subGuide.length > SHOWN) {
    const more = h('button', { className: 'button guide-more', text: `Show all ${subGuide.length}`, attrs: { type: 'button' } });
    more.addEventListener('click', () => {
      for (const item of els.guide.querySelectorAll('li[hidden]')) item.removeAttribute('hidden');
      more.parentElement?.remove();
    });
    els.guide.append(h('li', {}, [more]));
  }
}

let homeScene: HomeScene | undefined;
/** Seed of a friend who just moved in, so the home can welcome it once. */
let newFriendSeed: string | undefined;

function friendLine(friend: Friend): string {
  if (welcomeEntries.some((entry) => entry.seed === friend.seed)) return `${capitalize(aKind(friend.creature))}, a welcome friend. It makes room when yours move in.`;
  const met = new Date(`${friend.met}T12:00:00Z`).toLocaleDateString('en-US', { month: 'short', day: 'numeric', timeZone: 'UTC' });
  const who = friend.name === friend.creature.name ? `Your ${kindName(friend.creature)}` : `${friend.name} the ${kindName(friend.creature)}`;
  return `${who} says hi! Met ${met} in ${friend.place}. Nature: ${friend.creature.temperament}.`;
}

/** Your home: every befriended nookling lives here, keepsakes from places you've visited. */
function renderHome(given: readonly JournalEntry[]): void {
  // Welcome friends live here too until real friends take their places.
  const real = given.filter((entry) => !entry.welcome);
  const entries = [...real, ...welcomeEntries];
  const friends: Friend[] = entries
    .filter((entry) => entry.befriended)
    .map((entry) => {
      const day = generateDay(entry.seed);
      const wear = wornBy(entry.seed);
      return {
        seed: entry.seed,
        creature: day.creature,
        name: entry.nickname ?? day.creature.name,
        met: entry.date,
        place: day.place.name,
        isNew: entry.seed === newFriendSeed,
        ...(wear ? { wear } : {}),
      };
    });
  const visited = atlasProgress(real.map((entry) => entry.seed))
    .filter((progress) => progress.visits > 0)
    .map((progress) => progress.place);
  homeScene ??= new HomeScene(els.home, {
    onTap: (friend) => {
      els.homeCaption.textContent = friendLine(friend);
      sound.loves();
      haptic(8);
    },
    onMove: (keepsake) => {
      const spot = yard[keepsake.seed];
      if (!spot) return;
      yard[keepsake.seed] = { ...spot, x: keepsake.x, y: keepsake.y };
      movedKeepsakes.add(keepsake.seed);
      if (keepsake.seed === puzzle.seed && !keepsakeDropped) {
        keepsakeDropped = true;
        renderGuide();
      }
    },
    onSelect: (keepsake) => {
      els.homeCaption.textContent = keepsakeLine(keepsake);
      sound.tap();
    },
  });
  homeScene.set(friends, visited, stumpLevel(yard));
  homeScene.setKeepsakes(keepsakesFor(entries));
  homeScene.start();
  renderGiftOffer(entries);
  els.arrangeButton.hidden = !Object.values(yard).some((spot) => isPlaceable(spot.gift));
  const arrived = friends.find((friend) => friend.isNew);
  const sighted = !arrived && newFriendSeed ? entries.find((entry) => entry.seed === newFriendSeed && !entry.befriended) : undefined;
  if (arrived) els.homeCaption.textContent = `${arrived.name === arrived.creature.name ? `Your ${kindName(arrived.creature)}` : arrived.name} moved in! Tap a friend to say hi.`;
  else if (sighted) els.homeCaption.textContent = 'Its card is in Friends. A new one comes tomorrow.';
  else if (friends.length === 0) els.homeCaption.textContent = 'Befriend today’s nookling and it moves in here.';
  else if (!real.some((entry) => entry.befriended)) els.homeCaption.textContent = 'Welcome friends keep it warm until yours move in.';
  else {
    const mine = real.filter((entry) => entry.befriended).length;
    els.homeCaption.textContent = `${mine} ${mine === 1 ? 'friend lives' : 'friends live'} here. Tap one to say hi.`;
  }
  if (newGiftSeed) {
    const keepsake = keepsakesFor(entries).find((item) => item.seed === newGiftSeed);
    const gift = yard[newGiftSeed]?.gift;
    const giver = entries.find((entry) => entry.seed === newGiftSeed);
    const name = giver ? friendName(giver) : 'your friend';
    if (keepsake) els.homeCaption.textContent = keepsakeLine(keepsake);
    else if (gift === 'upgrade') els.homeCaption.textContent = `${UPGRADE_LABELS[STUMP_UPGRADES[stumpLevel(yard) - 1] ?? 'sign']} for the stump, from ${name}!`;
    else if (gift && isWearable(gift)) els.homeCaption.textContent = `${capitalize(name)} is wearing its ${GIFT_LABELS[gift].toLowerCase()}. Tap it to say hi.`;
  }
  newFriendSeed = undefined;
  newGiftSeed = undefined;
}

/* Gifts and arranging ------------------------------------------------- */

/** Seed of the friend whose gift was just picked, so it hops in once. */
let newGiftSeed: string | undefined;
/** Keepsakes moved while arranging, saved when you press Done. */
const movedKeepsakes = new Set<string>();
let arranging = false;

/** A friend mid-sentence: the sub's name, or "your thimble" until it has one. */
function friendName(entry: Pick<JournalEntry, 'seed' | 'nickname'>): string {
  return entry.nickname ?? `your ${kindName(generateDay(entry.seed).creature)}`;
}

function keepsakeLine(keepsake: Keepsake): string {
  const entry = journalCache.find((item) => item.seed === keepsake.seed);
  const name = entry ? friendName(entry) : 'a friend';
  return `${GIFT_LABELS[keepsake.gift]}, a gift from ${name}.`;
}

let journalCache: readonly JournalEntry[] = [];

/** The game's welcome friends, sent with your journal while you have few of your own. */
let welcomeEntries: JournalEntry[] = [];

/** The accessory a friend wears, if the gift it brought was one. */
function wornBy(seed: string): Wearable | undefined {
  const gift = yard[seed]?.gift;
  return gift && isWearable(gift) ? gift : undefined;
}

function keepsakesFor(entries: readonly JournalEntry[]): Keepsake[] {
  return entries
    .filter((entry) => entry.befriended && yard[entry.seed] && isPlaceable(yard[entry.seed]!.gift))
    .flatMap((entry) => {
      const spot = yard[entry.seed];
      if (!spot) return [];
      const { creature, place } = generateDay(entry.seed);
      return [{ seed: entry.seed, gift: spot.gift, grid: giftGrid(spot.gift, creature, place), x: spot.x, y: spot.y, isNew: entry.seed === newGiftSeed }];
    });
}

/** Friends whose gift is still waiting to be picked, newest first. */
function waitingGifts(entries: readonly JournalEntry[]): JournalEntry[] {
  const waiting = entries.filter((entry) => entry.befriended && !yard[entry.seed]);
  // While today's guide runs, only today's gift is offered; earlier friends' gifts wait for after the finale.
  return guideRunning() ? waiting.filter((entry) => entry.seed === puzzle.seed) : waiting;
}

/** Today's guide has steps left (it isn't finished or skipped through yet). */
function guideRunning(): boolean {
  loadGuide();
  return game.finished && !guideMemory.finale;
}

function renderGiftOffer(entries: readonly JournalEntry[]): void {
  journalCache = entries;
  const waiting = waitingGifts(entries);
  const next = waiting[0];
  els.giftOffer.hidden = !next;
  els.giftError.hidden = true;
  if (!next) return;
  const { place } = generateDay(next.seed);
  const name = friendName(next);
  // Wrapped first: the box wiggles now and then until you tap it.
  if (!openedGifts.has(next.seed)) {
    els.giftTitle.textContent = `${capitalize(name)} brought you a gift!`;
    els.giftChoices.classList.remove('is-fanning');
    els.giftChoices.replaceChildren(
      h(
        'button',
        { className: 'gift-box', attrs: { type: 'button', 'aria-label': `Open ${name}'s gift` }, on: { click: () => unwrapGift(next.seed) } },
        [
          h('span', { className: 'gift-box-art' }, [
            h('span', { className: 'gift-lid' }, [gridCanvas(iconGrid('lid'), 4, '')]),
            h('span', { className: 'gift-body' }, [gridCanvas(iconGrid('box'), 4, '')]),
          ]),
          h('span', { className: 'gift-box-label', text: 'Tap to open' }),
        ]
      )
    );
    els.giftMore.hidden = true;
    return;
  }
  els.giftTitle.textContent = `${capitalize(name)} brought you a gift. Pick one:`;
  els.giftChoices.replaceChildren(
    ...giftChoices(next.seed).map((gift, index) =>
      h(
        'button',
        {
          className: 'gift-choice',
          attrs: { type: 'button', 'aria-label': `Pick: ${giftLabel(gift)}, ${giftOrigin(gift, index, name, place.name)}` },
          on: { click: () => void pickGift(next, gift) },
        },
        [
          h('span', { className: 'gift-art' }, [gridCanvas(giftArt(gift, next.seed), 2, giftLabel(gift))]),
          h('span', { className: 'gift-text' }, [
            h('span', { className: 'gift-name', text: giftLabel(gift) }),
            h('span', { className: 'gift-from', text: giftOrigin(gift, index, name, place.name) }),
          ]),
        ]
      )
    )
  );
  const more = waiting.length - 1;
  els.giftMore.hidden = more === 0;
  els.giftMore.textContent = more === 1 ? 'One more gift is waiting after this one.' : `${more} more gifts are waiting after this one.`;
}

/** Gifts unwrapped this visit; the next render shows the choices. */
const openedGifts = new Set<string>();

/** The lid pops, a few sparkles burst, and the keepsakes fan out. */
function unwrapGift(seed: string): void {
  const box = els.giftChoices.querySelector<HTMLButtonElement>('.gift-box');
  openedGifts.add(seed);
  guideMoved = true;
  sound.loves();
  haptic([8, 20, 8]);
  const reveal = (): void => {
    renderGiftOffer(journalCache);
    replay(els.giftChoices, 'is-fanning');
    els.giftChoices.querySelector<HTMLButtonElement>('.gift-choice')?.focus({ preventScroll: true });
    renderGuide();
  };
  if (!box || reducedMotion()) {
    reveal();
    return;
  }
  box.disabled = true;
  box.classList.add('is-open');
  const art = box.querySelector('.gift-box-art');
  for (let index = 0; index < 8; index += 1) {
    const angle = (index / 8) * Math.PI * 2 - Math.PI / 2;
    art?.append(h('span', { className: 'gift-spark', style: { '--dx': `${Math.round(Math.cos(angle) * 44)}px`, '--dy': `${Math.round(Math.sin(angle) * 34)}px` } }));
  }
  window.setTimeout(reveal, 420);
}

/** The first gift comes from where you met; the second is the friend's own pick. */
function giftOrigin(gift: Gift, index: number, name: string, place: string): string {
  if (index === 0) return `From ${place}`;
  if (gift === 'upgrade') return 'For your stump';
  if (isWearable(gift)) return `For ${name} to wear`;
  return TINTED_GIFTS.includes(gift) ? `In ${name}'s colors` : `${capitalize(name)}'s favorite`;
}

/** What a gift is called on the choice: an upgrade says which step it adds. */
function giftLabel(gift: Gift): string {
  if (gift !== 'upgrade') return GIFT_LABELS[gift];
  const step = nextUpgrade(stumpLevel(yard));
  return step ? UPGRADE_LABELS[step] : 'A name sign';
}

/** A gift's picture on the choice: an accessory is shown on the friend wearing it. */
function giftArt(gift: Gift, seed: string): Grid {
  const { creature, place } = generateDay(seed);
  if (isWearable(gift)) return dressedGrid(creature, 'loves', gift);
  return giftGrid(gift, creature, place, stumpLevel(yard));
}

/** A line for a gift that just arrived. */
function giftLabelAfter(gift: Gift): string {
  if (gift === 'upgrade') return `${UPGRADE_LABELS[STUMP_UPGRADES[stumpLevel(yard) - 1] ?? 'sign']} for the stump!`;
  if (isWearable(gift)) return `A ${GIFT_LABELS[gift].toLowerCase()} to wear!`;
  return `The ${GIFT_LABELS[gift].toLowerCase()} is in your yard.`;
}

async function pickGift(entry: JournalEntry, gift: Gift): Promise<void> {
  // Today's keepsake lands in plain sight, just beside the stump; older gifts go round the edges.
  const spot = entry.seed === puzzle.seed && guideRunning() ? clampSpot(144, 50) : defaultSpot(Object.keys(yard).length);
  els.giftOffer.setAttribute('aria-busy', 'true');
  for (const button of els.giftChoices.querySelectorAll('button')) button.disabled = true;
  try {
    const reply = await api('/gift', { method: 'POST', body: JSON.stringify({ seed: entry.seed, gift, ...spot }) });
    const saved = isRecord(reply) && isRecord(reply.spot) ? readYard({ [entry.seed]: reply.spot })[entry.seed] : undefined;
    yard[entry.seed] = saved ?? { gift, ...spot };
    newGiftSeed = entry.seed;
    const todays = entry.seed === puzzle.seed;
    if (todays) setStatus(`${giftLabelAfter(gift)} Thank you, ${entry.nickname ?? 'friend'}!`);
    sound.befriend();
    haptic([10, 30, 10]);
    renderHome(journalCache);
    if (todays) {
      setHomeDot(false);
      guideMoved = true;
      // A keepsake drops into the yard, picked up and ready to place; things to wear and upgrades are simply there.
      if (isPlaceable(gift)) placeTodayGift(true);
      else renderGuide(true);
    }
    // Bring the yard into view so the new keepsake is seen landing.
    els.yard.scrollIntoView({ block: 'nearest', behavior: reducedMotion() ? 'auto' : 'smooth' });
  } catch (error) {
    els.giftError.hidden = false;
    els.giftError.textContent = error instanceof Error ? error.message : 'Could not keep that gift right now.';
    for (const button of els.giftChoices.querySelectorAll('button')) button.disabled = false;
  } finally {
    els.giftOffer.removeAttribute('aria-busy');
  }
}

/** Arrange: drag keepsakes around; Done saves where they stand. */
function setArranging(on: boolean): void {
  if (arranging === on) return;
  arranging = on;
  els.arrangeButton.textContent = on ? 'Done' : 'Arrange';
  els.arrangeButton.setAttribute('aria-pressed', String(on));
  els.yard.classList.toggle('is-arranging', on);
  // Everything else stays exactly where it is: the gift waits, dimmed.
  els.giftOffer.inert = on;
  els.giftOffer.classList.toggle('is-resting', on);
  homeScene?.setArranging(on);
  if (!on) homeScene?.highlight(undefined);
  els.homeCaption.textContent = on ? 'Drag a keepsake, then tap Done.' : 'Saved.';
  if (on) els.home.focus({ preventScroll: true });
  else {
    void saveYard();
    // Done after placing today's keepsake finishes that step of the guide.
    if (currentStep(todayPlan())?.id === 'place') saveGuide(markDone(guideMemory, 'place'));
  }
  renderGuide();
}

async function saveYard(): Promise<void> {
  if (movedKeepsakes.size === 0) return;
  const moves = Object.fromEntries([...movedKeepsakes].flatMap((seed) => (yard[seed] ? [[seed, { x: yard[seed].x, y: yard[seed].y }]] : [])));
  movedKeepsakes.clear();
  try {
    await api('/yard', { method: 'POST', body: JSON.stringify({ moves }) });
  } catch {
    els.homeCaption.textContent = 'Not saved. Tap Arrange, then Done, to retry.';
    for (const seed of Object.keys(moves)) movedKeepsakes.add(seed);
  }
}

/** A closer look at one journal card: big art, rarity and the day you met. */
function aboutCard(entry: JournalEntry, creature: Creature, place: string): void {
  const name = entry.nickname ?? capitalize(aKind(creature));
  const facts: [string, string][] = [
    [entry.befriended ? 'Befriended' : 'Spotted', `${shortDate(entry.date)}, ${place}`],
    ['Offers', entry.befriended ? `${entry.tries}/${triesFor(entry.seed)}` : `stayed hidden (${entry.tries}/${triesFor(entry.seed)})`],
    ['Nature', creature.temperament],
    ['Size', `${creature.size} cm`],
  ];
  facts.unshift(['Kind', creature.animal ? `${kindName(creature)}, ${/^[aeiou]/.test(creature.animal) ? 'an' : 'a'} ${creature.animal}` : kindName(creature)]);
  if (!entry.nickname) facts.splice(1, 0, ['Name', entry.seed === puzzle.seed ? `none yet, picked at ${arrivalLabel()}` : 'none stuck that day']);
  if (entry.gold) facts.push(['Sub goal', 'reached together that day']);
  openDetail({
    kicker: entry.befriended ? 'FRIEND' : 'SPOTTED',
    title: name,
    rarity: creature.rarity,
    art: gridCanvas(dressedGrid(creature, entry.befriended ? 'loves' : 'idle', wornBy(entry.seed)), 5, name),
    ground: generateDay(entry.seed).place.ground,
    facts,
    lore: entry.befriended ? 'Lives in your home now. Tap it there to say hi.' : 'It peeked out, then slipped back inside. Maybe next time.',
  });
}

/** A closer look at one place: its picture, lore, nooks and who you met there. */
function openPlace(progress: PlaceProgress, entries: readonly JournalEntry[]): void {
  const met = entries.filter((entry) => generateDay(entry.seed).place.name === progress.place.name);
  const friends = met.filter((entry) => entry.befriended).map((entry) => entry.nickname ?? generateDay(entry.seed).creature.name);
  const facts: [string, string][] = [
    ['Visits', String(progress.visits)],
    ...(progress.place.world ? [] : [['Nooks', `${progress.nooks.length} of ${progress.place.hideouts.length}: ${progress.place.hideouts.filter((nook) => progress.nooks.includes(nook)).map((nook) => NOOK_NAMES[nook]).join(', ') || 'none yet'}`] satisfies [string, string]]),
    ['Friends', friends.length ? friends.join(', ') : 'none yet'],
  ];
  openDetail({
    kicker: progress.explored && !progress.place.world ? 'EXPLORED' : 'PLACE',
    title: progress.place.name,
    art: placePicture(progress, entries, 2),
    ground: progress.place.ground,
    facts,
    lore: progress.explored ? progress.place.lore : `${progress.place.lore} Find every nook here to earn its painted postcard.`,
  });
}

type Detail = { kicker: string; title: string; rarity?: Rarity; art: HTMLElement; ground: string; facts: [string, string][]; lore: string };

function openDetail(detail: Detail): void {
  const dialog = $<HTMLDialogElement>('#detail');
  $('#detail-kicker').textContent = detail.kicker;
  $('#detail-title').textContent = detail.title;
  const rarity = $<HTMLParagraphElement>('#detail-rarity');
  rarity.hidden = !detail.rarity;
  if (detail.rarity) {
    rarity.textContent = RARITY_LABELS[detail.rarity];
    dialog.dataset.rarity = detail.rarity;
  } else delete dialog.dataset.rarity;
  const art = $<HTMLDivElement>('#detail-art');
  art.style.setProperty('--place-ground', detail.ground);
  art.classList.toggle('is-place', !detail.rarity);
  art.replaceChildren(detail.art);
  const lore = $<HTMLParagraphElement>('#detail-lore');
  lore.hidden = !detail.lore;
  lore.textContent = detail.lore;
  $('#detail-facts').replaceChildren(...detail.facts.flatMap(([term, value]) => [h('dt', { text: term }), h('dd', { text: value })]));
  haptic(8);
  sound.tap();
  dialog.showModal();
}

/** Dark grounds (dusk paddies, deep woods) need light text on their cards. */
function isDarkColor(hex: string): boolean {
  const [r = 0, g = 0, b = 0] = [1, 3, 5].map((index) => parseInt(hex.slice(index, index + 2), 16) || 0);
  return 0.2126 * r + 0.7152 * g + 0.0722 * b < 120;
}

/** "2026-12-03" -> "Dec 3". */
function shortDate(date: string): string {
  const [, month = 1, day = 1] = date.split('-').map(Number);
  const name = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'][month - 1];
  return name && day ? `${name} ${day}` : date;
}

/** What Home last drew, so a visit that changed nothing redraws nothing. */
let journalDrawn = '';

/**
 * Home stays on screen while it refreshes: the last drawing stays put and
 * the cards change only if the journal did. The very first visit shows a
 * soft skeleton (three dashed cards) until the journal arrives.
 */
async function loadJournal(): Promise<void> {
  els.journalBadge.hidden = true;
  if (!journalDrawn && !els.journal.querySelector('.card-skeleton')) {
    els.journal.replaceChildren(...[0, 1, 2].map(() => h('div', { className: 'card card-empty card-skeleton', attrs: { 'aria-hidden': 'true' } })));
  }
  if (journalDrawn) homeScene?.start();
  try {
    const entries = await fetchJournal();
    const drawn = JSON.stringify([entries, welcomeEntries, yard, subGuide.length, arrivalLabel()]);
    const fresh = drawn !== journalDrawn;
    const first = !journalDrawn;
    journalDrawn = drawn;
    const cards = document.createDocumentFragment();
    const friends = entries.filter((entry) => entry.befriended).length;
    // Welcome friends bring their places along, so a new atlas isn't empty.
    const placed = [...entries, ...welcomeEntries.filter((entry) => !entries.some((own) => own.seed === entry.seed))];
    const worldsOpen = hasWorlds(seedDate(puzzle.seed) ?? getUtcDate());
    const atlas = atlasSummary(placed, worldsOpen);
    els.countPlaces.textContent = `${atlas.visited}/${atlas.total}`;
    els.countNooklings.textContent = friends ? String(friends) : '';
    renderRank(friends);
    renderHome(entries);
    els.atlasIntro.textContent = atlas.visited
      ? worldsOpen
        ? `${atlas.visited} of ${atlas.total} places visited. Each new day brings another postcard.`
        : `${atlas.visited} of ${atlas.total} places visited, ${atlas.explored} explored. Find all 3 nooks in a place to turn it into a postcard.`
      : 'Each place you visit gets a postcard here.';
    renderAtlas(els.atlas, placed, (place) => openPlace(place, placed), worldsOpen);
    renderHomeStats(friends, entries.length - friends);
    const gold = entries.some((entry) => entry.gold);
    els.journalIntro.hidden = entries.length > 0 && !gold;
    els.journalIntro.classList.toggle('gold-legend', entries.length > 0);
    els.journalIntro.replaceChildren(
      ...(entries.length ? [goldChip(), solo ? 'Gold: befriended in 2 offers or fewer' : 'Gold: the sub reached its goal together that day'] : ['Meet today’s nookling to add your first card.'])
    );
    entries.forEach((entry, index) => {
      const { creature, place } = generateDay(entry.seed);
      cards.append(
        h(
          'button',
          {
            className: `card${entry.befriended ? '' : ' card-spotted'}${entry.gold ? ' card-gold' : ''}${entry.befriended && isDarkColor(place.ground) ? ' card-dark' : ''} card-${creature.rarity}`,
            style: { '--card-ground': place.ground, 'animation-delay': `${Math.min(index, 8) * motion.stagger}ms` },
            attrs: { type: 'button', 'data-rarity': creature.rarity },
            on: { click: () => aboutCard(entry, creature, place.name) },
          },
          [
            gridCanvas(dressedGrid(creature, 'idle', wornBy(entry.seed)), 2, entry.nickname ?? creature.name),
            h('span', { className: 'card-name', text: entry.nickname ?? capitalize(aKind(creature)) }),
            h('span', { className: 'card-meta' }, [
              h('span', { className: 'card-rarity', text: RARITY_LABELS[creature.rarity] }),
              h('span', { className: 'card-date', text: shortDate(entry.date) }),
            ]),
            // Friends need no label; only a spotted card says so.
            ...(entry.befriended
              ? []
              : [h('span', { className: 'stamp', text: 'SPOTTED', style: { 'animation-delay': `${Math.min(index, 8) * motion.stagger + motion.base}ms` } })]),
          ]
        )
      );
    });
    // Welcome friends follow your own cards, stamped so they never pass for yours.
    for (const entry of welcomeEntries) {
      const { creature, place } = generateDay(entry.seed);
      cards.append(
        h('div', { className: `card card-welcome card-${creature.rarity}`, style: { '--card-ground': place.ground }, attrs: { 'data-rarity': creature.rarity } }, [
          gridCanvas(dressedGrid(creature, 'idle', wornBy(entry.seed)), 2, creature.name),
          h('span', { className: 'card-name', text: capitalize(aKind(creature)) }),
          h('span', { className: 'card-meta' }, [h('span', { className: 'card-date', text: 'Welcome friend' })]),
          h('span', { className: 'stamp', text: 'WELCOME' }),
        ])
      );
    }
    renderFieldGuide(entries);
    // One open slot says when the next card can arrive.
    cards.append(
      h('div', { className: 'card card-empty' }, [
        h('span', { className: 'card-name', text: '?' }),
        h('span', { className: 'card-meta', text: `Next nookling at ${arrivalLabel().replace(' ', '\u00a0')}` }),
      ])
    );
    if (fresh) {
      // Only the first drawing sticks its cards on one by one; a refresh swaps them quietly.
      els.journal.classList.toggle('is-refresh', !first);
      els.journal.replaceChildren(cards);
    }
  } catch (error) {
    journalDrawn = '';
    els.journal.replaceChildren();
    renderHome([]);
    els.homeCaption.textContent = 'Your friends are safe. Tap Home again to call them back.';
    els.journalIntro.textContent = `${error instanceof Error ? error.message : 'Could not open your home.'} Tap Home again to retry.`;
  }
}

function setupNoteForm(): void {
  NOTE_TEMPLATES.forEach((template, index) => {
    const option = document.createElement('option');
    option.value = String(index);
    option.textContent = template.replace('{lure}', '…').replace('{slot}', '…').replace('….', '…');
    els.noteTemplate.append(option);
  });
  for (const lure of LURES) {
    const option = document.createElement('option');
    option.value = lure;
    option.textContent = LURE_LABELS[lure];
    els.noteLure.append(option);
  }
  noteSlots(slots()).forEach((slot, index) => {
    const option = document.createElement('option');
    option.value = String(index);
    option.textContent = slot;
    els.noteSlot.append(option);
  });
  [els.noteTemplate, els.noteLure, els.noteSlot].forEach((select) => select.addEventListener('change', updateNoteForm));
  updateNoteForm();
  $<HTMLButtonElement>('#note-cancel').addEventListener('click', () => toggleNoteForm(false));
  els.flairToggle.addEventListener('click', () => void toggleFlair());

  els.noteForm.addEventListener('submit', (event) => {
    event.preventDefault();
    void postNote(readNoteDraft());
  });
  $<HTMLButtonElement>('#note-own').addEventListener('click', () => toggleNoteForm(true));
}

/** Post a tip (a one-tap suggestion or the builder's draft) for the next visitor. */
async function postNote(draft: NoteDraft, chip?: HTMLButtonElement): Promise<void> {
  const chips = [...document.querySelectorAll<HTMLButtonElement>('#tip-chips button')];
  chips.forEach((button) => (button.disabled = true));
  chip?.classList.add('is-mine');
  try {
    const reply = await api('/notes', { method: 'POST', body: JSON.stringify(draft) });
    puzzle.noteLeft = true;
    myTip = renderNote(draft, slots());
    toggleNoteForm(false);
    // The step's own box takes the stamp, not a badge on the fold's corner.
    replay($('#more-help .fold-check'), 'is-stamped');
    setStatus(
      isRecord(reply) && reply.merged === true
        ? 'Someone already left that tip, so you gave it a ♥. It rises for the next player.'
        : isRecord(reply) && reply.inReply === true
          ? 'Your tip is up for the next player. It also rides along, behind a spoiler, when you share your result.'
          : 'Your tip is up for the next player.'
    );
    renderResult();
  } catch (error) {
    chips.forEach((button) => (button.disabled = false));
    chip?.classList.remove('is-mine');
    setStatus(error instanceof Error ? error.message : 'Could not pin that note.');
  }
}

/**
 * Leave a tip in one tap: up to three honest tips from this player's own
 * offers (tipSuggestions). "Write your own" opens the full builder.
 */
function renderTipChips(): void {
  const building = !els.noteForm.hidden;
  const tips = puzzle.noteLeft ? [] : tipSuggestions(game.rows, slots());
  const offer = !puzzle.noteLeft && !building && tips.length > 0;
  $('#tip-copy').hidden = !offer;
  $('#tip-chips').hidden = !offer;
  $('#note-own').hidden = !offer;
  els.noteButton.hidden = building || offer;
  if (!offer) return;
  $('#tip-chips').replaceChildren(
    ...tips.map((tip) => {
      const text = renderNote(tip, slots());
      const chip = h(
        'button',
        { className: 'name-chip tip-chip', attrs: { type: 'button', 'aria-label': `Post tip: ${text}` } },
        [
          ...(tip.lure ? [h('span', { className: 'tip-chip-icon', attrs: { 'aria-hidden': 'true' } }, [gridCanvas(lureGrid(tip.lure), 2, '')])] : []),
          h('strong', { text }),
        ]
      );
      chip.addEventListener('click', () => void postNote(tip, chip));
      return chip;
    })
  );
}

/**
 * Tips only offer what this player saw: a lure shows up for a template only
 * if one of their own offers backs it (see noteIsBacked).
 */
function updateNoteForm(): void {
  const rows = game.rows;
  const firstEnabled = (select: HTMLSelectElement) => [...select.options].find((option) => !option.disabled);
  const fix = (select: HTMLSelectElement) => {
    if (select.selectedOptions[0]?.disabled) select.value = firstEnabled(select)?.value ?? select.value;
  };
  // Whisper days show only hearts, so "?" and "z" tips can never be backed: hide them.
  const whisper = twistFor(puzzle.seed) === 'whisper';
  for (const option of els.noteTemplate.options) {
    const template = Number(option.value);
    option.hidden = whisper && (template === 1 || template === 3);
    option.disabled =
      option.hidden ||
      templateNeedsLure(template) &&
      !LURES.some((lure) => noteSlots(slots()).some((_, slot) => noteIsBacked({ template, lure, slot }, rows)));
  }
  fix(els.noteTemplate);
  const template = Number(els.noteTemplate.value) || 0;
  for (const option of els.noteLure.options) {
    const lure = LURES.find((item) => item === option.value);
    option.hidden = !lure || !luresFor(puzzle.seed).includes(lure);
    option.disabled = option.hidden || !lure || !noteSlots(slots()).some((_, slot) => noteIsBacked({ template, lure, slot }, rows));
  }
  fix(els.noteLure);
  const lure = LURES.find((item) => item === els.noteLure.value);
  for (const option of els.noteSlot.options) option.disabled = !noteIsBacked({ template, ...(lure ? { lure } : {}), slot: Number(option.value) }, rows);
  fix(els.noteSlot);
  const draft = readNoteDraft();
  els.noteLure.hidden = !templateNeedsLure(draft.template);
  els.noteSlot.hidden = !templateNeedsSlot(draft.template);
  els.notePreview.textContent = `"${renderNote(draft, slots())}"`;
  $<HTMLParagraphElement>('.note-hint').hidden = !templateNeedsLure(draft.template);
  $<HTMLButtonElement>('#note-submit').disabled = !noteIsBacked(draft, rows);
}

function toggleNoteForm(open: boolean): void {
  els.noteForm.hidden = !open;
  els.noteButton.hidden = open;
  renderTipChips();
  if (open) {
    updateNoteForm();
    // Start on the most useful tip this player can honestly give.
    const best = [2, 0, 3, 1].find((template) => !els.noteTemplate.options[template]?.disabled);
    if (best !== undefined) {
      els.noteTemplate.value = String(best);
      updateNoteForm();
    }
    els.noteTemplate.focus();
  }
}

function readNoteDraft(): NoteDraft {
  const template = Number(els.noteTemplate.value) || 0;
  const draft: NoteDraft = { template };
  if (templateNeedsLure(template)) {
    const lure = LURES.find((item) => item === els.noteLure.value);
    if (lure) draft.lure = lure;
  }
  if (templateNeedsSlot(template)) draft.slot = Number(els.noteSlot.value) || 0;
  return draft;
}
/** The result as spoiler-free text, for the phone's share sheet. */
function resultText(): string {
  const day = shortDate(puzzle.date);
  const score = game.befriended ? `befriended in ${game.rows.length}/${maxTries()}` : `it slipped away, X/${maxTries()}`;
  return `Nooklings, ${day}: ${score}\n${shareGrid(game.rows)}`;
}

async function share(): Promise<void> {
  if (solo) {
    const sent = await shareText(resultText()).catch(() => false);
    if (sent) setStatus('Shared, with no spoilers.');
    return;
  }
  els.shareButton.disabled = true;
  try {
    const reply = await api('/share-score', { method: 'POST' });
    els.shareButton.textContent = 'Shared!';
    puzzle.shared = true;
    if (isRecord(reply) && typeof reply.url === 'string') puzzle.sharedUrl = reply.url;
    renderShare();
    setStatus(
      isRecord(reply) && reply.alreadyShared === true
        ? 'Already shared under the pinned comment.'
        : 'Shared under the pinned comment.'
    );
  } catch (error) {
    els.shareButton.disabled = false;
    setStatus(error instanceof Error ? error.message : 'Could not share.');
  }
}

/* ------------------------------------------------------------------ */
/* Tabs and startup                                                    */
/* ------------------------------------------------------------------ */

type TabName = 'play' | 'journal';
const TABS: readonly TabName[] = ['play', 'journal'];
type ViewName = 'friends' | 'guide' | 'places';
const VIEWS: readonly ViewName[] = ['friends', 'guide', 'places'];

/** Home's three collections, one at a time. */
function showView(name: ViewName): void {
  for (const view of VIEWS) {
    $(`#seg-${view}`).setAttribute('aria-selected', String(view === name));
    $(`#view-${view}`).hidden = view !== name;
  }
}

/** Same test as the side-by-side layout in game.css. */
const wideLayout = window.matchMedia('(min-width: 640px) and (min-aspect-ratio: 1/1)');
/** Where the yard sits in the Home panel, so it can go back there. */
const homeStageSpot = document.createComment('home stage');

/**
 * Side by side, the big stage shows your home while Home is open, so the
 * yard is large enough to decorate. Stacked, the yard stays in the panel.
 */
function placeHomeStage(): void {
  const inStage = wideLayout.matches && !$('#panel-journal').hidden;
  if (!homeStageSpot.parentNode) els.homeStage.before(homeStageSpot);
  const stage = $('.stage');
  if (inStage && els.homeStage.parentElement !== stage) $('#status').before(els.homeStage);
  if (!inStage && els.homeStage.parentElement === stage) homeStageSpot.after(els.homeStage);
  stage.classList.toggle('is-home', inStage);
  // The meadow's own green fills the window around the yard.
  stage.style.setProperty('--home-ground', PLACES[0]?.ground ?? 'transparent');
  els.placeName.textContent = inStage ? 'Your home' : placeLabel;
}

let placeLabel = '';

function showTab(name: TabName): void {
  // Home is yours once you sign in.
  if (name === 'journal' && isGuest()) {
    signIn();
    return;
  }
  for (const tab of TABS) {
    $(`#tab-${tab}`).setAttribute('aria-selected', String(tab === name));
    $(`#panel-${tab}`).hidden = tab !== name;
  }
  placeHomeStage();
  if (name === 'journal') journalReady = loadJournal();
  else {
    setArranging(false);
    homeScene?.stop();
  }
  renderGuide(true);
  if (name === 'journal') void journalReady.then(() => renderGuide());
}

/** Resolves once Home has drawn, so the guide can point into it. */
let journalReady: Promise<void> = Promise.resolve();

/** Desktop shortcuts: 1-8 pick lures, Backspace takes the last one back, Enter offers. */
function onKey(event: KeyboardEvent): void {
  if (event.metaKey || event.ctrlKey || event.altKey) return;
  if (els.intro.open || $('#panel-play').hidden) return;
  if (event.target instanceof HTMLSelectElement || event.target instanceof HTMLInputElement) return;
  const index = Number(event.key) - 1;
  const lure = luresFor(puzzle.seed)[index];
  if (lure && Number.isInteger(index)) {
    event.preventDefault();
    toggleLure(lure);
  } else if (event.key === 'Backspace') {
    const last = [...picks].reverse().find((lure): lure is Lure => Boolean(lure));
    if (last) {
      event.preventDefault();
      toggleLure(last, true);
    }
  } else if (event.key === 'Enter' && fullDish()) {
    // Enter offers a full dish, even with a lure tile or spot focused; other
    // buttons (tabs, links) keep their own Enter.
    const target = event.target;
    const inDish = target instanceof HTMLElement && Boolean(target.closest('#basket, #dish, #offer-button'));
    if (target instanceof HTMLButtonElement && !inDish) return;
    event.preventDefault();
    void offer();
  }
}

function bindControls(): void {
  document.addEventListener('keydown', onKey);
  // The red square on each window is a real close button.
  $('#exit-button').addEventListener('click', (event) => {
    try {
      closeGame(event);
    } catch {
      // Not in an expanded Reddit view (e.g. the preview); nothing to close.
    }
  });
  watchPageScroll();
  $('#intro-close').addEventListener('click', closeIntro);
  $('#finish-x').addEventListener('click', closeFinish);
  $('#finish-close').addEventListener('click', closeFinish);
  $('#result-gift').addEventListener('click', () => openGift());
  $('#finish-gift').addEventListener('click', (event) => {
    const button = event.currentTarget as HTMLButtonElement;
    if (isVisitor()) goVisitor(Number(button.dataset.visitor ?? 0));
    else if (isGuest()) signIn();
    else openGift();
  });
  $('#visitor-go').addEventListener('click', () => goVisitor(isVisitor() ? 2 : nextVisitor() || 1));
  $('#home-visitor-go').addEventListener('click', () => goVisitor(nextVisitor() || 1));
  for (const id of ['#visitor-back', '#visitor-leave']) $(id).addEventListener('click', () => goVisitor(0));
  $('#guest-sign-in').addEventListener('click', signIn);
  // One bubble, two guides: the first round's coach while you play, the day's guide after.
  onBuddy({
    go: () => {
      if (!coaching()) goGuide();
    },
    later: () => (coaching() ? endCoach() : laterGuide()),
    skipAll: () => {
      if (!coaching()) skipToEnd();
    },
  });
  for (const id of ['#finale-x', '#finale-close']) $(id).addEventListener('click', closeFinale);
  $('#again-go').addEventListener('click', () => {
    els.again.close();
    goVisitor(nextVisitor() || 1);
  });
  $('#again-home').addEventListener('click', () => {
    els.again.close();
    showTab('journal');
    window.scrollTo({ top: 0, behavior: 'instant' });
  });
  $('#again-x').addEventListener('click', () => els.again.close());
  $('#finale-visitor').addEventListener('click', () => {
    closeFinale();
    goVisitor(nextVisitor() || 1);
  });
  $('#finale-home').addEventListener('click', () => {
    closeFinale();
    if (!$('#result-gift').hidden) {
      openGift();
      return;
    }
    showTab('journal');
    window.scrollTo({ top: 0, behavior: 'instant' });
  });
  els.finale.addEventListener('click', (event) => {
    if (event.target === els.finale) closeFinale();
  });
  // The guide waits behind the end-of-day window, and starts when it closes.
  els.finish.addEventListener('close', () => renderGuide(true));
  // Opening or closing a step's fold changes what the guide points at.
  for (const id of ['#fold-name', '#place-vote', '#more-help']) $(id).addEventListener('toggle', () => renderGuide());
  $('#finish-share').addEventListener('click', () => {
    closeFinish();
    void share();
  });
  // Tap outside the window to close it, like the other dialogs.
  els.finish.addEventListener('click', (event) => {
    if (event.target === els.finish) closeFinish();
  });
  const detail = $<HTMLDialogElement>('#detail');
  for (const id of ['#detail-x', '#detail-close']) $(id).addEventListener('click', () => detail.close());
  // A tap on the dimmed backdrop closes it too.
  detail.addEventListener('click', (event) => {
    if (event.target === detail) detail.close();
  });
  // Pause the home's animation when the game is hidden (tab switch, app in background).
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) homeScene?.stop();
    else if (!$('#panel-journal').hidden) homeScene?.start();
  });
  els.offerButton.addEventListener('click', () => void offer());
  const soundButton = $<HTMLButtonElement>('#sound-button');
  const paintSound = () => {
    soundButton.setAttribute('aria-pressed', String(!isMuted()));
    soundButton.title = isMuted() ? 'Sound off' : 'Sound on';
  };
  paintSound();
  soundButton.addEventListener('click', () => {
    setMuted(!isMuted());
    paintSound();
    sound.tap();
  });
  // Tapping the scene does nothing by itself; say once where to start.
  let sceneHintShown = false;
  els.scene.addEventListener('click', () => {
    if (busy || game.finished || sceneHintShown || game.rows.length) return;
    sceneHintShown = true;
    setStatus(`Pick ${slots()} lures below, then tap Offer.`);
  });
  // Impatient? A tap anywhere while the nookling reacts shows the rest at once.
  document.addEventListener('pointerdown', () => {
    if (busy) scene.skip();
  });
  els.shareButton.addEventListener('click', () => void share());
  els.joinButton.addEventListener('click', () => void join());
  $('#share-link').addEventListener('click', () => {
    if (puzzle.sharedUrl) openLink(puzzle.sharedUrl);
  });
  els.nameButton.addEventListener('click', () => {
    if (puzzle.namingUrl) openLink(puzzle.namingUrl);
  });
  els.nameForm.addEventListener('submit', (event) => {
    event.preventDefault();
    void suggestName(els.nameInput.value);
  });
  els.arrangeButton.addEventListener('click', () => setArranging(!arranging));
  wideLayout.addEventListener('change', placeHomeStage);
  els.homeButton.addEventListener('click', () => {
    showTab('journal');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });
  els.noteButton.addEventListener('click', () => toggleNoteForm(true));
  $('#help-button').addEventListener('click', () => {
    journeys.helpOpened();
    showIntro();
  });
  $('#intro-start').addEventListener('click', advanceIntro);
  $('#intro-back').addEventListener('click', () => introPage(1));
  els.intro.addEventListener('cancel', closeIntro);
  for (const tab of TABS) $(`#tab-${tab}`).addEventListener('click', () => showTab(tab));
  for (const view of VIEWS) $(`#seg-${view}`).addEventListener('click', () => showView(view));
  // Tips load when you open them, so a stuck player asks for help, not the other way round.
  $<HTMLDetailsElement>('#tips').addEventListener('toggle', (event) => {
    if (event.target instanceof HTMLDetailsElement && event.target.open) void loadNotes();
  });
  setupNoteForm();
}

async function start(): Promise<void> {
  try {
    const reply = await api('/puzzle');
    if (!isPuzzle(reply)) throw new Error('The woods answered in riddles. Reload to try again.');
    puzzle = reply;
    game = reply.game;
    if (solo) soloWords();
    document.body.classList.toggle('is-guest', isGuest());
    document.body.classList.toggle('is-visitor', isVisitor());
    if (!isGuest()) forgetGuest();
    forgetAfterReset(reply.reset, reply.seed);
    today = generateDay(puzzle.seed);
    const { creature, place } = today;
    applyTheme(place, creature);
    placeLabel = seedDate(puzzle.seed) || puzzle.visitor ? place.name : `Practice · ${place.name}`;
    els.placeName.textContent = placeLabel;
    if (puzzle.visitor) {
      $('#visitor-bar').hidden = false;
      $('#visitor-label').textContent = `Practice ${puzzle.visitor} of ${VISITORS_PER_DAY} · just for fun`;
      $('#tips').hidden = true;
    }
    els.scene.setAttribute('aria-label', place.world ? `A nookling hiding ${hidingSpot(today)}` : `A nookling hiding ${hidingSpot(today)}, ${place.name}`);
    scene = new Scene(els.scene, puzzle.seed, today);
    scene.setPeekStyle(PEEK);
    scene.setReveal(game.finished ? 3 : trustLevel(), true);
    if (game.befriended) scene.setBefriended(true);
    bindControls();
    loadRevealedTips();
    renderFieldNote();
    renderTwist();
    renderAll();

    const twist = twistFor(puzzle.seed);
    if (puzzle.visitor && !game.finished) {
      // A visitor skips the welcome and the coach: one plain line says what it is.
      const rule = twist !== 'none' ? ` ${TWISTS[twist].short}` : '';
      setStatus(game.rows.length ? `${TodayName()} is still peeking at you.` : `Practice round!${rule} Pick ${slots()} lures.`);
    } else if (puzzle.visitor) {
      setStatus(game.befriended ? `${TodayName()} waves hello! Visitors don't stay.` : `${TodayName()} wandered off.`);
    } else if (game.finished) {
      // A finished day says what's next in the one line always on screen, visitors included.
      const done = game.befriended ? `${TodayName()} is your friend.` : `${TodayName()} is hiding again.`;
      if ((!isGuest() && guideRunning()) || !nextVisitor()) setStatus(`${done} A new one arrives at ${arrivalLabel()}.`);
      else {
        setStatus(`${done} Want to play again? ${nextVisitor() === 2 ? 'One more practice round is' : 'Two practice rounds are'} waiting.`);
        els.status.append(' ', ...visitorLink().slice(1));
      }
    }
    else if (game.rows.length) setStatus(`${TodayName()} is still watching you.`);
    else {
      // One short line, so the scene keeps its room: what's there, then what
      // to do. The sub's pick, visitors and yesterday's name live on the feed
      // card and in the result instead.
      const opener = specialDay(puzzle.seed)
        ? `A legendary ${specialPhrase(puzzle.seed) ?? 'nookling'} is hiding!`
        : twist !== 'none'
          ? `${TWISTS[twist].name}: ${TWISTS[twist].short}`
          : `Something is hiding ${hidingSpot(today)}.`;
      setStatus(`${opener} Pick ${slots()} lures.`);
    }

    // Twist days reopen the how-to once, so the changed rule is never a surprise.
    const twistKey = `nooklings:twist-seen:${puzzle.seed}`;
    let twistSeen = true;
    try {
      twistSeen = twist === 'none' || window.localStorage.getItem(twistKey) === '1';
      if (!twistSeen) window.localStorage.setItem(twistKey, '1');
    } catch {
      // Private mode: the badge and status still say it.
    }
    // A first visit opens with the two-card welcome, then the nookling coaches
    // one round by playing. Returning players get How to play once on twist
    // days, so the changed rule is never a surprise.
    coachFirst = !puzzle.visitor && !hasSeenIntro() && !game.finished && game.rows.length === 0;
    if (puzzle.visitor) twistSeen = true;
    if (coachFirst) {
      coachAfterIntro = true;
      showIntro();
    } else if (!twistSeen && !game.finished) showIntro();
    journeys.appReady();
    if (!game.finished) journeys.start();
    else offerPracticeOnReturn();
  } catch (error) {
    // A visitor that can't come (today's round isn't done, or the day turned):
    // quietly go back to today's nookling instead.
    if (visitorRound) {
      visitorRound = 0;
      goVisitor(0);
      return;
    }
    // Still show today's place behind one clear retry, not an empty game.
    document.body.classList.add('is-offline');
    try {
      const fallback = generateDay(getUtcDate());
      applyTheme(fallback.place, fallback.creature);
      placeLabel = fallback.place.name;
      els.placeName.textContent = placeLabel;
      scene = new Scene(els.scene, getUtcDate(), fallback);
    } catch {
      // The retry below is enough.
    }
    setStatus(error instanceof Error ? error.message : 'Could not load today’s nookling.');
    const retry = h('button', { className: 'button button-primary', text: 'Try again', attrs: { type: 'button' } });
    retry.addEventListener('click', () => window.location.reload());
    els.status.append(' ', retry);
  }
}

void start();
