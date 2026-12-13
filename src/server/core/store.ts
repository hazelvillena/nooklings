import { redis } from '@devvit/web/server';
import {
  clampSpot,
  emptyHedge,
  giftChoices,
  isGift,
  isReaction,
  isValidOffer,
  LURES,
  MAX_TRIES,
  nextGoal,
  type DayStats,
  type Hedge,
  type JournalEntry,
  type OfferResult,
  type PlayerGame,
  type SubGoal,
  type Yard,
} from '../../shared/nooklings';

/**
 * Every Redis key the game uses, in one place. Keys are per post (one post
 * is one day's puzzle) and per user where they hold personal progress.
 */
export const keys = {
  game: (postId: string, userId: string) => `nk:game:${postId}:${userId}`,
  stats: (postId: string) => `nk:stats:${postId}`,
  goal: (postId: string) => `nk:goal:${postId}`,
  goldDays: 'nk:gold-days',
  hedge: (postId: string) => `nk:hedge:${postId}`,
  notes: (postId: string) => `nk:notes:${postId}`,
  noteBodies: (postId: string) => `nk:note-bodies:${postId}`,
  noteByText: (postId: string) => `nk:note-by-text:${postId}`,
  noteLikes: (postId: string, noteId: string) => `nk:note-likes:${postId}:${noteId}`,
  noteLeft: (postId: string, userId: string) => `nk:note-left:${postId}:${userId}`,
  shared: (postId: string, userId: string) => `nk:shared:${postId}:${userId}`,
  named: (postId: string, userId: string) => `nk:named:${postId}:${userId}`,
  /** Set while the player's name pick is a backing (movable), not their own comment. */
  nameBacked: (postId: string, userId: string) => `nk:name-backed:${postId}:${userId}`,
  /** Places the sub may pick for the day after this post (JSON list of names). */
  placeChoices: (postId: string) => `nk:place-choices:${postId}`,
  placed: (postId: string, userId: string) => `nk:placed:${postId}:${userId}`,
  /** Today's guide after the game: steps done or skipped, finale seen (JSON GuideMemory). */
  guide: (postId: string, userId: string) => `nk:guide:${postId}:${userId}`,
  /** In-game backings per name, added to the name's upvotes (no duplicate comments). */
  nameBacks: (postId: string) => `nk:name-backs:${postId}`,
  /** Place picks made in the game, added to "Place:" reply upvotes. */
  placeBacks: (postId: string) => `nk:place-backs:${postId}`,
  journal: (userId: string) => `nk:journal:${userId}`,
  /** Your yard: the gift each friend brought and where it stands, by friend seed. */
  yard: (userId: string) => `nk:yard:${userId}`,
  /** Set while the player wears their field rank as user flair. */
  flair: (userId: string) => `nk:flair:${userId}`,
  streak: (userId: string) => `nk:streak:${userId}`,
  joined: (subreddit: string, userId: string) => `nk:joined:${subreddit}:${userId}`,
};

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function isOfferResult(value: unknown): value is OfferResult {
  return (
    isRecord(value) &&
    (isValidOffer(value.offer) || isValidOffer(value.offer, 4)) &&
    Array.isArray(value.reactions) &&
    value.reactions.every(isReaction) &&
    typeof value.befriended === 'boolean'
  );
}

export async function getGame(postId: string, userId: string): Promise<PlayerGame> {
  const raw = await redis.get(keys.game(postId, userId));
  if (!raw) return { rows: [], finished: false, befriended: false };
  const parsed: unknown = JSON.parse(raw);
  if (
    !isRecord(parsed) ||
    !Array.isArray(parsed.rows) ||
    !parsed.rows.every(isOfferResult) ||
    typeof parsed.finished !== 'boolean' ||
    typeof parsed.befriended !== 'boolean'
  ) {
    throw new Error('Saved game is invalid.');
  }
  return { rows: parsed.rows, finished: parsed.finished, befriended: parsed.befriended };
}

export async function saveGame(postId: string, userId: string, game: PlayerGame): Promise<void> {
  await redis.set(keys.game(postId, userId), JSON.stringify(game));
}

/** Stats live in one hash: players, befriended, and t1..t5 for tries used. */
export async function getStats(postId: string, tries = MAX_TRIES): Promise<DayStats> {
  const hash = await redis.hGetAll(keys.stats(postId));
  const count = (field: string) => Number(hash[field] ?? 0) || 0;
  return {
    players: count('players'),
    befriended: count('befriended'),
    distribution: Array.from({ length: tries }, (_, index) => count(`t${index + 1}`)),
  };
}

/**
 * Count a finished game. Returns true for the one befriend that reaches the
 * sub's goal for the day (that day turns gold for everyone who visited).
 */
export async function recordFinish(postId: string, seed: string, befriended: boolean, tries: number): Promise<boolean> {
  await redis.hIncrBy(keys.stats(postId), 'players', 1);
  if (!befriended) return false;
  const friends = await redis.hIncrBy(keys.stats(postId), 'befriended', 1);
  await redis.hIncrBy(keys.stats(postId), `t${tries}`, 1);
  const { target } = await getGoal(postId, seed);
  if (friends !== target) return false;
  await redis.hSet(keys.goldDays, { [seed]: '1' });
  return true;
}

/** Today's shared goal. Posts made before goals existed get the starter goal. */
export async function getGoal(postId: string, seed: string): Promise<SubGoal> {
  const [stored, gold] = await Promise.all([redis.get(keys.goal(postId)), redis.hGet(keys.goldDays, seed)]);
  return { target: Number(stored) || nextGoal(0), met: gold === '1' };
}

export async function goldDays(): Promise<Record<string, string>> {
  return redis.hGetAll(keys.goldDays);
}

export async function getHedge(postId: string): Promise<Hedge> {
  const hash = await redis.hGetAll(keys.hedge(postId));
  const hedge = emptyHedge();
  for (const lure of LURES) hedge[lure] = Number(hash[lure] ?? 0) || 0;
  return hedge;
}

/**
 * Every lure offered stays in the hedge for everyone to see: a trace of the
 * day's visitors. All of them, not only the ignored ones, so by evening the
 * hedge doesn't reveal which lures are wrong.
 */
export async function dropIntoHedge(postId: string, result: OfferResult): Promise<void> {
  if (result.befriended) return;
  for (const lure of result.offer) await redis.hIncrBy(keys.hedge(postId), lure, 1);
}

/* Journal and streaks --------------------------------------------- */

export async function addToJournal(userId: string, entry: JournalEntry): Promise<void> {
  await redis.hSet(keys.journal(userId), { [entry.seed]: JSON.stringify(entry) });
}

export async function getJournal(userId: string): Promise<JournalEntry[]> {
  const hash = await redis.hGetAll(keys.journal(userId));
  const entries: JournalEntry[] = [];
  for (const raw of Object.values(hash)) {
    const parsed: unknown = JSON.parse(raw);
    if (
      isRecord(parsed) &&
      typeof parsed.seed === 'string' &&
      typeof parsed.date === 'string' &&
      typeof parsed.tries === 'number'
    ) {
      const befriended = typeof parsed.befriended === 'boolean' ? parsed.befriended : true;
      entries.push({ seed: parsed.seed, date: parsed.date, tries: parsed.tries, befriended });
    }
  }
  return entries.sort((a, b) => b.date.localeCompare(a.date));
}

function previousDate(date: string): string {
  const day = new Date(`${date}T00:00:00Z`);
  day.setUTCDate(day.getUTCDate() - 1);
  return day.toISOString().slice(0, 10);
}

/**
 * A streak counts consecutive daily puzzles befriended. Demo posts do not
 * touch it. Missing a day resets to 1 on the next befriend, never to zero
 * mid-day, so the game stays gentle.
 */
export async function bumpStreak(userId: string, date: string): Promise<number> {
  const hash = await redis.hGetAll(keys.streak(userId));
  const last = hash.last;
  const count = Number(hash.count ?? 0) || 0;
  if (last === date) return count;
  const next = last === previousDate(date) ? count + 1 : 1;
  await redis.hSet(keys.streak(userId), { last: date, count: String(next) });
  return next;
}

export async function getStreak(userId: string, today: string): Promise<number> {
  const hash = await redis.hGetAll(keys.streak(userId));
  const last = hash.last;
  if (last !== today && last !== previousDate(today)) return 0;
  return Number(hash.count ?? 0) || 0;
}

/* Field notes --------------------------------------------------------- */

/**
 * Notes are ranked in a sorted set by likes. The text is rendered from fixed
 * phrases on write, so the stored body is already safe to show.
 */
export async function addNote(postId: string, userId: string, text: string): Promise<{ id: string; merged: boolean }> {
  // Tips are fixed phrases, so many players write the same one. The same
  // text becomes one tip with a like from each of them, not a pile of copies.
  const existing = await redis.hGet(keys.noteByText(postId), text);
  if (existing && (await redis.zScore(keys.notes(postId), existing)) !== undefined) {
    await likeNote(postId, userId, existing);
    await redis.set(keys.noteLeft(postId, userId), existing);
    return { id: existing, merged: true };
  }
  const noteId = `${Date.now().toString(36)}-${userId.slice(-6)}`;
  await redis.hSet(keys.noteBodies(postId), { [noteId]: text });
  await redis.hSet(keys.noteByText(postId), { [text]: noteId });
  await redis.zAdd(keys.notes(postId), { member: noteId, score: 0 });
  await redis.set(keys.noteLeft(postId, userId), noteId);
  return { id: noteId, merged: false };
}

/** The text of the tip this player left today, if any. */
export async function myNoteText(postId: string, userId: string): Promise<string | undefined> {
  const noteId = await redis.get(keys.noteLeft(postId, userId));
  return noteId ? await redis.hGet(keys.noteBodies(postId), noteId) : undefined;
}

export async function hasLeftNote(postId: string, userId: string): Promise<boolean> {
  return Boolean(await redis.get(keys.noteLeft(postId, userId)));
}

export async function getTopNotes(
  postId: string,
  userId: string,
  limit = 3
): Promise<{ id: string; text: string; likes: number; likedByMe: boolean }[]> {
  const ranked = await redis.zRange(keys.notes(postId), 0, limit - 1, { by: 'rank', reverse: true });
  const bodies = await redis.hGetAll(keys.noteBodies(postId));
  const notes = [];
  for (const { member, score } of ranked) {
    const text = bodies[member];
    if (!text) continue;
    const likedByMe = Boolean(await redis.hGet(keys.noteLikes(postId, member), userId));
    notes.push({ id: member, text, likes: score, likedByMe });
  }
  return notes;
}

/** One like per player per note. Returns the new like count. */
export async function likeNote(postId: string, userId: string, noteId: string): Promise<number | undefined> {
  const exists = await redis.zScore(keys.notes(postId), noteId);
  if (exists === undefined) return undefined;
  if (await redis.hGet(keys.noteLikes(postId, noteId), userId)) return exists;
  await redis.hSet(keys.noteLikes(postId, noteId), { [userId]: '1' });
  return redis.zIncrBy(keys.notes(postId), noteId, 1);
}

/** Take back a like. Returns the new count, or undefined if the note is gone. */
export async function unlikeNote(postId: string, userId: string, noteId: string): Promise<number | undefined> {
  const exists = await redis.zScore(keys.notes(postId), noteId);
  if (exists === undefined) return undefined;
  if (!(await redis.hGet(keys.noteLikes(postId, noteId), userId))) return exists;
  await redis.hDel(keys.noteLikes(postId, noteId), [userId]);
  return redis.zIncrBy(keys.notes(postId), noteId, -1);
}

/** The places on offer for tomorrow's vote; empty for posts without one. */
export async function getPlaceChoices(postId: string): Promise<string[]> {
  const raw = await redis.get(keys.placeChoices(postId));
  if (!raw) return [];
  const value: unknown = JSON.parse(raw);
  return Array.isArray(value) ? value.filter((item): item is string => typeof item === 'string') : [];
}

/* Home yard ------------------------------------------------------------ */

export async function getYard(userId: string): Promise<Yard> {
  const hash = await redis.hGetAll(keys.yard(userId));
  const yard: Yard = {};
  for (const [seed, raw] of Object.entries(hash)) {
    try {
      const parsed: unknown = JSON.parse(raw);
      if (isRecord(parsed) && isGift(parsed.gift) && typeof parsed.x === 'number' && typeof parsed.y === 'number') {
        yard[seed] = { gift: parsed.gift, ...clampSpot(parsed.x, parsed.y) };
      }
    } catch {
      // A broken entry just leaves that friend's gift unpicked.
    }
  }
  return yard;
}

/**
 * Keep the gift a friend brought. Only friends you befriended bring one, only
 * one of their two gifts, and the choice is for keeps. Returns the saved spot,
 * or a reason it was refused.
 */
export async function chooseGift(userId: string, seed: string, gift: unknown, x: unknown, y: unknown): Promise<{ spot: Yard[string] } | { error: string; status: 400 | 404 | 409 }> {
  if (!isGift(gift) || !giftChoices(seed).includes(gift)) return { error: 'That gift is not one this friend brought.', status: 400 };
  const raw = await redis.hGet(keys.journal(userId), seed);
  const entry: unknown = raw ? JSON.parse(raw) : undefined;
  if (!isRecord(entry) || entry.befriended === false) return { error: 'Only friends bring gifts.', status: 404 };
  if (await redis.hGet(keys.yard(userId), seed)) return { error: 'You already picked this friend’s gift.', status: 409 };
  const spot = { gift, ...clampSpot(Number(x), Number(y)) };
  await redis.hSet(keys.yard(userId), { [seed]: JSON.stringify(spot) });
  return { spot };
}

/** Move gifts already in the yard. Unknown friends are ignored. */
/** extra: gifts not stored yet (the welcome yard) that may be moved too. */
export async function moveGifts(userId: string, moves: Record<string, { x: number; y: number }>, extra: Yard = {}): Promise<Yard> {
  const yard = { ...extra, ...(await getYard(userId)) };
  const changed: Record<string, string> = {};
  for (const [seed, move] of Object.entries(moves)) {
    const current = yard[seed];
    if (!current) continue;
    const next = { gift: current.gift, ...clampSpot(move.x, move.y) };
    yard[seed] = next;
    changed[seed] = JSON.stringify(next);
  }
  if (Object.keys(changed).length) await redis.hSet(keys.yard(userId), changed);
  return yard;
}
