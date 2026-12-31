import {
  clampSpot,
  emptyHedge,
  evaluateOffer,
  generateDay,
  getUtcDate,
  giftChoices,
  inBasket,
  isGift,
  isReaction,
  isValidOffer,
  LURE_LABELS,
  luresFor,
  MOST_TRIES,
  nameRefusal,
  parseNameSuggestion,
  placeChoices,
  PLACES,
  seedDate,
  seedWithPlace,
  shuffled,
  createRandom,
  hashString,
  slotsFor,
  starterNames,
  tipsUnlockAfter,
  triesFor,
  twistFor,
  visitorSeed,
  VISITORS_PER_DAY,
  type DayStats,
  type Gift,
  type GuideEntry,
  type JournalEntry,
  type Lure,
  type PlayerGame,
  type PublicNote,
  type PuzzleResponse,
  type Yard,
} from '../../src/shared/nooklings';
import { getAnswer, getClue, useAnswerSalt } from '../../src/server/core/puzzle';
import { emptyGuideMemory, mergeGuideMemory, readGuideMemory, type GuideMemory } from '../../src/shared/guide';
import { welcomeFor } from '../../src/shared/welcome';

/**
 * The whole game on the phone. It answers the same requests as the Reddit
 * server (src/server/routes/api.ts) with the same rules, for one player, and
 * keeps everything in one save. No network, no account.
 *
 * The answer key is the app's own, not Reddit's: anyone can unpack an app, so
 * nothing in here may tell what today's nookling wants on Reddit (ADR 0049).
 */
const APP_ANSWER_KEY = 'nooklings-on-your-phone';

/** Befriending in this many offers or fewer turns the card gold. */
export const GOLD_WITHIN = 2;

export type SavedDay = { seed: string; date: string; tries: number; befriended: boolean; name?: string };
export type Save = {
  version: 1;
  /** Rounds by seed; only recent ones are kept, the journal has the rest. */
  games: Record<string, PlayerGame>;
  journal: Record<string, SavedDay>;
  yard: Yard;
  streak: { last: string; count: number };
  /** Where each day's nookling hides, when you picked it the day before. */
  places: Record<string, string>;
  /** How far you got through each recent day's guide, by seed. */
  guides: Record<string, GuideMemory>;
};

export type Store = { read: () => Promise<string | null>; write: (text: string) => Promise<void>; keepBroken: (text: string) => Promise<void> };
export type Reply = { status: number; body: unknown };

export const emptySave = (): Save => ({ version: 1, games: {}, journal: {}, yard: {}, streak: { last: '', count: 0 }, places: {}, guides: {} });

const ok = (body: unknown): Reply => ({ status: 200, body });
const fail = (status: number, error: string): Reply => ({ status, body: { error } });

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function isGame(value: unknown): value is PlayerGame {
  return (
    isRecord(value) &&
    typeof value.finished === 'boolean' &&
    typeof value.befriended === 'boolean' &&
    Array.isArray(value.rows) &&
    value.rows.every(
      (row) =>
        isRecord(row) &&
        (isValidOffer(row.offer) || isValidOffer(row.offer, 4)) &&
        Array.isArray(row.reactions) &&
        row.reactions.every(isReaction) &&
        typeof row.befriended === 'boolean'
    )
  );
}

/** Read a save, keeping every part that makes sense: one bad entry never costs the rest. */
export function readSave(text: string): Save {
  const raw: unknown = JSON.parse(text);
  if (!isRecord(raw)) throw new Error('Not a save.');
  const save = emptySave();
  const entries = (value: unknown) => (isRecord(value) ? Object.entries(value) : []);
  for (const [seed, game] of entries(raw.games)) if (isGame(game)) save.games[seed] = game;
  for (const [seed, day] of entries(raw.journal)) {
    if (!isRecord(day) || typeof day.date !== 'string' || typeof day.tries !== 'number' || typeof day.befriended !== 'boolean') continue;
    save.journal[seed] = { seed, date: day.date, tries: day.tries, befriended: day.befriended, ...(typeof day.name === 'string' ? { name: day.name } : {}) };
  }
  for (const [seed, spot] of entries(raw.yard)) {
    if (isRecord(spot) && isGift(spot.gift)) save.yard[seed] = { gift: spot.gift, ...clampSpot(Number(spot.x), Number(spot.y)) };
  }
  for (const [date, place] of entries(raw.places)) if (typeof place === 'string') save.places[date] = place;
  for (const [seed, guide] of entries(raw.guides)) save.guides[seed] = readGuideMemory(guide);
  if (isRecord(raw.streak) && typeof raw.streak.last === 'string' && typeof raw.streak.count === 'number') {
    save.streak = { last: raw.streak.last, count: raw.streak.count };
  }
  return save;
}

export function addDays(date: string, days: number): string {
  return new Date(Date.parse(`${date}T12:00:00Z`) + days * 86_400_000).toISOString().slice(0, 10);
}

const field = (body: unknown, name: string): unknown => (isRecord(body) ? body[name] : undefined);

export function createLocalGame(store: Store, now: () => Date = () => new Date()) {
  let save = emptySave();
  useAnswerSalt(APP_ANSWER_KEY);

  const ready = store.read().then(async (text) => {
    if (!text) return;
    try {
      save = readSave(text);
    } catch {
      // Never write over a save we can't read: set it aside, then start fresh.
      await store.keepBroken(text);
    }
  });
  const persist = (): Promise<void> => store.write(JSON.stringify(save));

  const today = (): string => getUtcDate(now());
  function seedFor(date: string): string {
    const place = PLACES.find((item) => item.name === save.places[date]);
    return place ? seedWithPlace(date, place) : date;
  }
  const gameFor = (seed: string): PlayerGame => save.games[seed] ?? { rows: [], finished: false, befriended: false };
  const days = (): SavedDay[] => Object.values(save.journal).sort((a, b) => b.date.localeCompare(a.date));
  const friends = (): number => days().filter((day) => day.befriended).length;
  const isGold = (day: SavedDay): boolean => day.befriended && day.tries <= GOLD_WITHIN;

  /** Your own record, in the shape the sub's stats have on Reddit. */
  function record(): DayStats {
    const distribution = Array.from({ length: MOST_TRIES }, () => 0);
    for (const day of days()) if (day.befriended) distribution[day.tries - 1] = (distribution[day.tries - 1] ?? 0) + 1;
    return { players: days().length, befriended: friends(), distribution };
  }

  /** Days in a row. A phone that flew west may already hold "tomorrow": that still counts. */
  function streak(date: string): number {
    return save.streak.last >= addDays(date, -1) ? save.streak.count : 0;
  }

  function goal(seed: string): PuzzleResponse['goal'] {
    const day = save.journal[seed];
    return { target: 0, met: day ? isGold(day) : false };
  }

  function choices(date: string): string[] {
    return placeChoices([seedFor(date), seedFor(addDays(date, -1)), seedFor(addDays(date, -2))]).map((place) => place.name);
  }

  /** A few names to borrow, for a player who can't think of one. */
  function ideas(date: string): string[] {
    const used = new Set(days().flatMap((day) => (day.name ? [day.name] : [])));
    return starterNames(date, [], 5).map((page) => page.name).filter((name) => !used.has(name)).slice(0, 3);
  }

  function puzzle(visitor: number): Reply {
    const date = today();
    const seed = visitor ? visitorSeed(date, visitor) : seedFor(date);
    if (visitor && !gameFor(seedFor(date)).finished) return fail(409, "Visitors come by once you've met today's nookling.");
    const game = gameFor(seed);
    const name = save.journal[seed]?.name;
    const response: PuzzleResponse = {
      date,
      seed,
      game,
      stats: record(),
      hedge: emptyHedge(),
      streak: streak(date),
      noteLeft: false,
      subreddit: '',
      joined: true,
      nickname: name ? { name, by: '', votes: 1, final: true } : null,
      namingUrl: '',
      topNames: visitor ? [] : ideas(date).map((idea) => ({ name: idea, votes: 0 })),
      myName: name ?? null,
      myNameBacked: true,
      shared: false,
      goal: goal(seed),
      friendsToday: [],
      clue: getClue(seed),
      placeVote: visitor ? null : { choices: choices(date).map((place) => ({ name: place, votes: 0 })), mine: save.places[addDays(date, 1)] ?? null },
      ...(game.finished && !game.befriended ? { answer: getAnswer(seed) } : {}),
      ...(save.guides[seed] ? { guide: save.guides[seed] } : {}),
      ...(visitor ? { visitor } : {}),
    };
    return ok(response);
  }

  async function offer(visitor: number, value: unknown): Promise<Reply> {
    const date = today();
    const seed = visitor ? visitorSeed(date, visitor) : seedFor(date);
    const game = gameFor(seed);
    if (!isValidOffer(value, slotsFor(seed))) return fail(400, `Offer ${slotsFor(seed)} different lures.`);
    if (!inBasket(value, seed)) return fail(400, 'That lure isn’t in today’s basket.');
    if (game.finished) return fail(409, visitor ? 'This visitor already said goodbye.' : 'You already finished today.');
    if (game.rows.some((row) => row.offer.every((lure, index) => lure === value[index]))) {
      return fail(409, 'You already tried exactly that. Change one lure or its spot.');
    }
    const result = evaluateOffer(value, getAnswer(seed), twistFor(seed));
    const tries = game.rows.length + 1;
    const updated: PlayerGame = { rows: [...game.rows, result], befriended: result.befriended, finished: result.befriended || tries >= triesFor(seed) };
    save.games[seed] = updated;
    if (updated.finished && !visitor) {
      save.journal[seed] = { seed, date, tries, befriended: updated.befriended };
      if (updated.befriended && save.streak.last < date) {
        save.streak = { last: date, count: save.streak.last === addDays(date, -1) ? save.streak.count + 1 : 1 };
      }
      tidy(date);
    }
    await persist();
    return ok({
      result,
      game: updated,
      stats: record(),
      hedge: emptyHedge(),
      streak: streak(date),
      goal: goal(seed),
      ...(updated.finished && !updated.befriended ? { answer: getAnswer(seed) } : {}),
    });
  }

  /** Old rounds and old picks are never read again; the journal keeps what matters. */
  function tidy(date: string): void {
    const oldest = addDays(date, -3);
    for (const recent of [save.games, save.guides]) {
      for (const seed of Object.keys(recent)) {
        const day = seedDate(seed) ?? /\d{4}-\d{2}-\d{2}/.exec(seed)?.[0] ?? '';
        if (day < oldest) delete recent[seed];
      }
    }
    for (const day of Object.keys(save.places)) if (day < oldest) delete save.places[day];
  }

  /**
   * Hints stand in for other players' tips: one lure to leave out and one it
   * wants, the least you'd still call news. True, but never the spot.
   */
  function hints(): Reply {
    const seed = seedFor(today());
    const game = gameFor(seed);
    if (!game.finished && game.rows.length < tipsUnlockAfter(seed)) return ok({ locked: true, notes: [], unlockAfter: tipsUnlockAfter(seed) });
    const answer = getAnswer(seed);
    const known = (reactions: readonly string[]) =>
      new Set(game.rows.flatMap((row) => row.offer.filter((_, index) => reactions.includes(row.reactions[index] ?? ''))));
    const pickOne = (lures: readonly Lure[], seen: ReadonlySet<Lure>): Lure | undefined => {
      const order = shuffled(createRandom(hashString(`hint:${seed}`)), lures);
      return order.find((lure) => !seen.has(lure)) ?? order[0];
    };
    const wanted = pickOne(answer, known(['loves', 'curious']));
    const unwanted = pickOne(luresFor(seed).filter((lure) => !answer.includes(lure)), known(['ignores']));
    const notes: PublicNote[] = [
      ...(unwanted ? [{ id: 'leave', text: `Don't bother with the ${LURE_LABELS[unwanted].toLowerCase()}.`, likes: 0, likedByMe: false }] : []),
      ...(wanted ? [{ id: 'want', text: `The ${LURE_LABELS[wanted].toLowerCase()} is one it wants.`, likes: 0, likedByMe: false }] : []),
    ];
    return ok({ locked: false, notes });
  }

  function journal(): Reply {
    const all = days();
    const welcome = welcomeFor(friends(), seedFor(today()));
    // Keepsakes of welcome friends who left leave with them.
    const kept = Object.fromEntries(Object.entries(save.yard).filter(([seed]) => !seed.startsWith('cast:') || seed in welcome.yard));
    const entries: JournalEntry[] = all.map((day) => ({
      seed: day.seed,
      date: day.date,
      tries: day.tries,
      befriended: day.befriended,
      ...(day.name ? { nickname: day.name, nicknameBy: '' } : {}),
      ...(isGold(day) ? { gold: true } : {}),
    }));
    const guide: GuideEntry[] = all.flatMap((day) => (day.name ? [{ seed: day.seed, name: day.name, by: '', votes: 1, ...(isGold(day) ? { gold: true } : {}) }] : []));
    return ok({ flair: false, yard: { ...welcome.yard, ...kept }, welcome: welcome.entries, entries, guide });
  }

  async function keepGift(body: unknown): Promise<Reply> {
    const seed = field(body, 'seed');
    const gift = field(body, 'gift');
    if (typeof seed !== 'string') return fail(400, 'Which friend?');
    if (!isGift(gift) || !giftChoices(seed).includes(gift)) return fail(400, 'That gift is not one this friend brought.');
    if (!save.journal[seed]?.befriended) return fail(404, 'Only friends bring gifts.');
    if (save.yard[seed]) return fail(409, 'You already picked this friend’s gift.');
    const spot: { gift: Gift; x: number; y: number } = { gift, ...clampSpot(Number(field(body, 'x')), Number(field(body, 'y'))) };
    save.yard[seed] = spot;
    await persist();
    return ok({ spot });
  }

  async function arrange(body: unknown): Promise<Reply> {
    const moves = field(body, 'moves');
    if (!isRecord(moves)) return fail(400, 'Nothing to move.');
    const welcome = welcomeFor(friends(), seedFor(today())).yard;
    for (const [seed, move] of Object.entries(moves)) {
      const current = save.yard[seed] ?? welcome[seed];
      if (current && isRecord(move)) save.yard[seed] = { gift: current.gift, ...clampSpot(Number(move.x), Number(move.y)) };
    }
    await persist();
    return ok({ yard: { ...welcome, ...save.yard } });
  }

  async function rename(body: unknown): Promise<Reply> {
    const raw = field(body, 'name');
    const text = typeof raw === 'string' ? raw.trim() : '';
    const name = /^[A-Za-z]+$/.test(text) ? parseNameSuggestion(`Name: ${text}`) : undefined;
    if (!name) return fail(400, nameRefusal(text));
    const day = save.journal[seedFor(today())];
    if (!day) return fail(400, 'Meet today’s nookling first.');
    if (days().some((other) => other !== day && other.name === name)) return fail(400, `You already have a ${name}. Try another.`);
    day.name = name;
    await persist();
    return ok({ ok: true, name, backed: true });
  }

  async function pickPlace(body: unknown): Promise<Reply> {
    const date = today();
    const place = field(body, 'place');
    if (typeof place !== 'string' || !choices(date).includes(place)) return fail(400, 'That place isn’t on the list today.');
    if (!gameFor(seedFor(date)).finished) return fail(400, 'Meet today’s nookling first.');
    const tomorrow = addDays(date, 1);
    // A phone that flew west has already played "tomorrow": its place is settled.
    if (Object.keys(save.games).some((seed) => seedDate(seed) === tomorrow)) return fail(409, 'Tomorrow’s nookling has already settled in.');
    save.places[tomorrow] = place;
    await persist();
    return ok({ ok: true, place });
  }

  async function keepGuide(body: unknown): Promise<Reply> {
    const seed = seedFor(today());
    const incoming = readGuideMemory(field(body, 'memory'));
    const memory = mergeGuideMemory(save.guides[seed] ?? emptyGuideMemory(), incoming);
    // A step reopened from the recap wins over the saved skip, as on the server.
    const raw = field(body, 'reopened');
    const reopened: unknown[] = Array.isArray(raw) ? raw : [];
    const guide = { ...memory, skipped: memory.skipped.filter((id) => !reopened.includes(id)), finale: reopened.length ? incoming.finale : memory.finale };
    save.guides[seed] = guide;
    await persist();
    return ok({ guide });
  }

  return {
    ready,
    /** Today's date on this phone, and whether its round is done. */
    today: () => ({ date: today(), finished: gameFor(seedFor(today())).finished }),
    /** The place a coming day's nookling hides in, for the reminder. */
    placeOn: (date: string): string => generateDay(seedFor(date)).place.name,
    async erase(): Promise<void> {
      save = emptySave();
      await persist();
    },
    /** Answer one request, by the same paths the Reddit server has. */
    async handle(method: string, path: string, body: unknown): Promise<Reply> {
      await ready;
      const url = new URL(path, 'app://game');
      const asked = Number(url.searchParams.get('visitor'));
      const visitor = Number.isInteger(asked) && asked >= 1 && asked <= VISITORS_PER_DAY ? asked : 0;
      switch (`${method} ${url.pathname}`) {
        case 'GET /puzzle':
          return puzzle(visitor);
        case 'POST /offer':
          return offer(visitor, field(body, 'offer'));
        case 'GET /notes':
          return visitor ? ok({ locked: false, notes: [] }) : hints();
        case 'GET /journal':
          return journal();
        case 'POST /gift':
          return keepGift(body);
        case 'POST /yard':
          return arrange(body);
        case 'POST /name':
          return rename(body);
        case 'POST /guide':
          return visitor ? fail(400, 'Visitors have no guide.') : keepGuide(body);
        case 'POST /place':
          return pickPlace(body);
        default:
          return fail(404, 'Not found.');
      }
    },
  };
}

export type LocalGame = ReturnType<typeof createLocalGame>;
