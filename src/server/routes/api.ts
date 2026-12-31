import { Hono, type Context } from 'hono';
import { context, reddit } from '@devvit/web/server';
import { redis } from '@devvit/web/server';
import {
  aKind,
  capitalize,
  evaluateOffer,
  generateDay,
  isValidNote,
  isValidOffer,
  seedDate,
  noteIsBacked,
  triesFor,
  twistFor,
  renderNote,
  hidingSpot,
  slotsFor,
  tipsUnlockAfter,
  parseNameSuggestion,
  tipComment,
  shareGrid,
  type PlayerGame,
  type PuzzleResponse,
  flairText,
  inBasket,
  nameRefusal,
  starterNames,
  getUtcDate,
  type GuideEntry,
  visitorSeed,
  VISITORS_PER_DAY,
  LURES,
  type DayStats,
  type Hedge,
} from '../../shared/nooklings';
import { getAnswer, getClue } from '../core/puzzle';
import { welcomeFor } from '../../shared/welcome';
import { loadAnswerSalt } from '../core/secret';
import { readPostData } from '../../shared/postData';
import { gameByline } from '../../shared/nooklings';
import { emptyGuideMemory, mergeGuideMemory, readGuideMemory, type GuideMemory } from '../../shared/guide';
import { getPostDate, getPostSeed, getRootCommentId, isDemoPost, lastReset, playablePostId, previousDailySeed } from '../core/post';
import { finalNames, namesFor, namingUrl, refreshNames, TALLY_MARK, updateTally } from '../core/naming';
import {
  addNote,
  addToJournal,
  chooseGift,
  getYard,
  moveGifts,
  bumpStreak,
  dropIntoHedge,
  getGame,
  getGoal,
  getHedge,
  getPlaceChoices,
  myNoteText,
  goldDays,
  getJournal,
  getStats,
  getStreak,
  getTopNotes,
  hasLeftNote,
  keys,
  likeNote,
  unlikeNote,
  recordFinish,
  saveGame,
} from '../core/store';

/**
 * Game API used by the expanded view. Devvit supplies postId and userId from
 * the request context. The answer never leaves this server: responses only
 * carry reactions.
 */
export const api = new Hono();


/** Who is asking, and which post's day they play (the evergreen post plays today's daily post). */
async function requireIds(): Promise<{ postId: string; userId: string } | undefined> {
  const { postId, userId } = context;
  if (!postId || !userId) return undefined;
  return { postId: await playablePostId(postId), userId };
}

/** A logged-out visitor's own id, made on their device and sent as ?g= (ADR 0037). */
function guestIdFrom(c: Context): string | undefined {
  const raw = c.req.query('g') ?? '';
  return /^[a-z0-9]{12,40}$/.test(raw) ? raw : undefined;
}

/**
 * Who plays today's round: a signed-in player, or a logged-out guest. Guests
 * play the whole round, but nothing they do touches the sub's shared stats,
 * hedge, goal or comments; signing in keeps their round (see claimGuestGame).
 * Without a guest id, a logged-out visitor can still look (the feed card).
 */
async function requirePlayer(
  c: Context,
  needsId: boolean
): Promise<{ postId: string; userId: string; guest: boolean; guestId?: string } | undefined> {
  const { postId, userId } = context;
  if (!postId) return undefined;
  const playable = await playablePostId(postId);
  const guestId = guestIdFrom(c);
  if (userId) return { postId: playable, userId, guest: false, ...(guestId ? { guestId } : {}) };
  if (!guestId) return needsId ? undefined : { postId: playable, userId: 'guest:none', guest: true };
  return { postId: playable, userId: `guest:${guestId}`, guest: true, guestId };
}

/** Which visitor (1 or 2) a request is for, from ?visitor=, else 0: today's nookling. */
function visitorFrom(c: Context): number {
  const raw = Number(c.req.query('visitor'));
  return Number.isInteger(raw) && raw >= 1 && raw <= VISITORS_PER_DAY ? raw : 0;
}

/** A visitor's round lives beside today's, never in it. */
const visitorPost = (postId: string, visitor: number) => `${postId}:visitor${visitor}`;

const EMPTY_STATS = (tries: number): DayStats => ({ players: 0, befriended: 0, distribution: Array.from({ length: tries }, () => 0) });
const EMPTY_HEDGE = (): Hedge => Object.fromEntries(LURES.map((lure) => [lure, 0])) as Hedge;

/**
 * A visitor's round (ADR 0038): opens once today's round is done, plays with
 * its twist, and counts toward nothing: no stats, hedge, goal, journal,
 * streak, tips or names. Kept 2 days.
 */
async function visitorPuzzle(c: Context, ids: { postId: string; userId: string; guest: boolean }, visitor: number) {
  const date = await getPostDate(ids.postId);
  const today = await getGame(ids.postId, ids.userId);
  if (!today.finished) return c.json({ error: "Visitors come by once you've met today's nookling." }, 409);
  const seed = visitorSeed(date, visitor);
  const game = await getGame(visitorPost(ids.postId, visitor), ids.userId);
  const streak = ids.guest ? 0 : await getStreak(ids.userId, date);
  const response: PuzzleResponse = {
    date,
    seed,
    game,
    stats: EMPTY_STATS(triesFor(seed)),
    hedge: EMPTY_HEDGE(),
    streak,
    noteLeft: true,
    subreddit: context.subredditName ?? '',
    joined: true,
    nickname: null,
    namingUrl: '',
    topNames: [],
    myName: null,
    goal: { target: 0, met: false },
    friendsToday: [],
    clue: getClue(seed),
    placeVote: null,
    shared: true,
    ...(game.finished && !game.befriended ? { answer: getAnswer(seed) } : {}),
    ...(ids.guest ? { guest: true } : {}),
    visitor,
  };
  return c.json(response);
}

async function visitorOffer(c: Context, ids: { postId: string; userId: string }, visitor: number, offer: unknown) {
  const date = await getPostDate(ids.postId);
  const seed = visitorSeed(date, visitor);
  const key = visitorPost(ids.postId, visitor);
  const game = await getGame(key, ids.userId);
  if (!isValidOffer(offer, slotsFor(seed))) return c.json({ error: `Offer ${slotsFor(seed)} different lures.` }, 400);
  if (!inBasket(offer, seed)) return c.json({ error: 'That lure isn’t in the basket.' }, 400);
  if (game.finished) return c.json({ error: 'This visitor already said goodbye.' }, 409);
  if (game.rows.some((row) => row.offer.every((lure, index) => lure === offer[index]))) {
    return c.json({ error: 'You already tried exactly that. Change one lure or its spot.' }, 409);
  }
  const result = evaluateOffer(offer, getAnswer(seed), twistFor(seed));
  const tries = game.rows.length + 1;
  const updated: PlayerGame = { rows: [...game.rows, result], befriended: result.befriended, finished: result.befriended || tries >= triesFor(seed) };
  await saveGame(key, ids.userId, updated);
  await redis.expire(keys.game(key, ids.userId), 2 * 24 * 60 * 60);
  const answer = updated.finished && !updated.befriended ? getAnswer(seed) : undefined;
  return c.json({ result, game: updated, stats: EMPTY_STATS(triesFor(seed)), hedge: EMPTY_HEDGE(), streak: 0, goal: { target: 0, met: false }, ...(answer ? { answer } : {}) });
}

/** Guest games are kept a few days, long enough to sign in and keep the round. */
const GUEST_GAME_TTL_SECONDS = 3 * 24 * 60 * 60;

/** A finished round counts for the player: the sub's stats, the goal, their journal, streak and flair. */
async function settleFinish(postId: string, seed: string, date: string, userId: string, game: PlayerGame): Promise<number> {
  const tries = game.rows.length;
  const reachedGoal = await recordFinish(postId, seed, game.befriended, tries);
  if (reachedGoal) await announceGoal(postId, await reddit.getCurrentUsername().catch(() => undefined));
  // Misses still go in the journal as "spotted", so every day adds a page.
  await addToJournal(userId, { seed, date, tries, befriended: game.befriended });
  let streak = await getStreak(userId, date);
  if (game.befriended && !(await isDemoPost(postId))) streak = await bumpStreak(userId, date);
  if (game.befriended) await refreshFlair(userId);
  return streak;
}

/**
 * Just signed in after playing as a guest: the round moves to the account,
 * unless the account already played this post. A finished round then counts
 * as if it had been played signed in.
 */
async function claimGuestGame(postId: string, userId: string, guestId: string, date: string, seed: string): Promise<void> {
  const [mine, theirs] = await Promise.all([getGame(postId, userId), getGame(postId, `guest:${guestId}`)]);
  if (mine.rows.length > 0 || theirs.rows.length === 0) return;
  await saveGame(postId, userId, theirs);
  await redis.del(keys.game(postId, `guest:${guestId}`));
  for (const row of theirs.rows) await dropIntoHedge(postId, row);
  if (theirs.finished) await settleFinish(postId, seed, date, userId, theirs);
}

function isDailySeed(seed: string): boolean {
  return seedDate(seed) !== undefined;
}

/** Link straight to one comment in this post. */
function commentUrl(postId: string, commentId: string, subreddit: string): string {
  if (!subreddit) return '';
  return `https://www.reddit.com/r/${subreddit}/comments/${postId.replace(/^t3_/, '')}/comment/${commentId.replace(/^t1_/, '')}/`;
}

function isCommentId(id: string): id is `t1_${string}` {
  return id.startsWith('t1_');
}

/** Give an older post its date and seed, so its feed card can always show the right day. */
async function backfillPostData(postId: string, date: string, seed: string): Promise<void> {
  try {
    const post = await reddit.getPostById(postId as `t3_${string}`);
    await post.setPostData({ date, seed });
  } catch (error) {
    console.warn('Could not save post data:', error);
  }
}

api.get('/puzzle', async (c) => {
  const ids = await requirePlayer(c, false);
  if (!ids) return c.json({ error: 'Open Nooklings from its post to play.' }, 401);
  if (!(await loadAnswerSalt())) return c.json({ error: 'Nooklings is still being set up here. Try again in a few minutes.' }, 503);
  const { postId, userId, guest } = ids;
  const visitor = visitorFrom(c);
  if (visitor) return visitorPuzzle(c, ids, visitor);

  const seed = await getPostSeed(postId);
  const date = await getPostDate(postId);
  if (!guest && ids.guestId) await claimGuestGame(postId, userId, ids.guestId, date, seed);
  const [game, stats, hedge, noteLeft] = await Promise.all([
    getGame(postId, userId),
    getStats(postId, triesFor(seed)),
    getHedge(postId),
    hasLeftNote(postId, userId),
  ]);
  const goal = await getGoal(postId, seed);
  // A reset from the mod menu: the device forgets this post's day, or everything.
  const lastRun = guest ? undefined : await lastReset(userId);
  const reset = lastRun && (lastRun.all || lastRun.postId === postId) ? lastRun : undefined;
  // Posts made before post data existed get theirs on the first visit.
  if (postId === context.postId && !readPostData(context.postData)) void backfillPostData(postId, date, seed);
  const subreddit = context.subredditName ?? '';
  const [streak, joined, names, url, shared, myName, myPlace, myNameBacked, guide] = await Promise.all([
    getStreak(userId, date),
    redis.get(keys.joined(subreddit, userId)),
    namesFor(postId, seed),
    namingUrl(postId),
    redis.get(keys.shared(postId, userId)),
    redis.get(keys.named(postId, userId)),
    redis.get(keys.placed(postId, userId)),
    redis.get(keys.nameBacked(postId, userId)),
    guest ? undefined : redis.get(keys.guide(postId, userId)),
  ]);
  // The sub's voice up front: yesterday's nookling and who named it.
  const previous = isDailySeed(seed) ? await previousDailySeed(date) : undefined;
  const named = previous ? (await finalNames())[previous] : undefined;
  const yesterday = previous && named ? { species: generateDay(previous).creature.name, name: named.name, by: named.by } : undefined;
  const response: PuzzleResponse = {
    ...(yesterday ? { yesterday } : {}),
    date,
    seed,
    game,
    stats,
    hedge,
    streak,
    noteLeft,
    subreddit,
    joined: Boolean(joined),
    nickname: names.nickname,
    namingUrl: url,
    topNames: names.top,
    myName: myName ?? null,
    ...(myName && myNameBacked ? { myNameBacked: true } : {}),
    goal,
    friendsToday: names.friends,
    clue: getClue(seed),
    placeVote: names.places.length ? { choices: names.places, mine: myPlace ?? null } : null,
    // Comments can name the answer, so they show only once you're done.
    ...(game.finished && names.quotes.length ? { quotes: names.quotes } : {}),
    shared: Boolean(shared),
    sharedUrl: shared && shared.startsWith('t1_') ? commentUrl(postId, shared, subreddit) : '',
    ...(game.finished && !game.befriended ? { answer: getAnswer(seed) } : {}),
    ...(guest ? { guest: true } : {}),
    ...(reset ? { reset: { at: reset.at, all: reset.all } } : {}),
    ...(guide ? { guide: parseGuide(guide) } : {}),
  };
  return c.json(response);
});

api.post('/offer', async (c) => {
  const ids = await requirePlayer(c, true);
  if (!ids) return c.json({ error: 'Open Nooklings from its post to play.' }, 401);
  if (!(await loadAnswerSalt())) return c.json({ error: 'Nooklings is still being set up here. Try again in a few minutes.' }, 503);
  const { postId, userId, guest } = ids;

  const body: unknown = await c.req.json();
  const offer: unknown = typeof body === 'object' && body !== null ? Reflect.get(body, 'offer') : undefined;
  const visitor = visitorFrom(c);
  if (visitor) return visitorOffer(c, ids, visitor, offer);
  const [seed, date, game] = await Promise.all([getPostSeed(postId), getPostDate(postId), getGame(postId, userId)]);
  if (!isValidOffer(offer, slotsFor(seed))) return c.json({ error: `Offer ${slotsFor(seed)} different lures.` }, 400);
  if (!inBasket(offer, seed)) return c.json({ error: 'That lure isn’t in today’s basket.' }, 400);
  if (game.finished) return c.json({ error: 'You already finished today.' }, 409);
  if (game.rows.some((row) => row.offer.every((lure, index) => lure === offer[index]))) {
    return c.json({ error: 'You already tried exactly that. Change one lure or its spot.' }, 409);
  }

  const result = evaluateOffer(offer, getAnswer(seed), twistFor(seed));
  const tries = game.rows.length + 1;
  const updated: PlayerGame = {
    rows: [...game.rows, result],
    befriended: result.befriended,
    finished: result.befriended || tries >= triesFor(seed),
  };
  await saveGame(postId, userId, updated);
  // A guest's round is theirs alone until they sign in and keep it.
  if (guest) {
    await redis.expire(keys.game(postId, userId), GUEST_GAME_TTL_SECONDS);
  } else {
    await dropIntoHedge(postId, result);
  }

  let streak = guest ? 0 : await getStreak(userId, date);
  if (updated.finished && !guest) streak = await settleFinish(postId, seed, date, userId, updated);

  const [stats, hedge, goal] = await Promise.all([getStats(postId, triesFor(seed)), getHedge(postId), getGoal(postId, seed)]);
  // Once it's over without a friend, say what it wanted: no sour ending.
  const answer = updated.finished && !updated.befriended ? getAnswer(seed) : undefined;
  // Done: the thread's top comments join the result (they may name the answer).
  const quotes = updated.finished ? (await namesFor(postId, seed)).quotes : [];
  return c.json({ result, game: updated, stats, hedge, streak, goal, ...(answer ? { answer } : {}), ...(quotes.length ? { quotes } : {}) });
});

api.get('/notes', async (c) => {
  const ids = await requirePlayer(c, false);
  if (!ids) return c.json({ error: 'Open Nooklings from its post to read tips.' }, 401);
  // Visitors come without tips.
  if (visitorFrom(c)) return c.json({ locked: false, notes: [] });
  const game = await getGame(ids.postId, ids.userId);
  // Tips help the stuck, not the fresh: they unlock with 2 offers to go.
  const seed = await getPostSeed(ids.postId);
  if (!game.finished && game.rows.length < tipsUnlockAfter(seed)) {
    return c.json({ locked: true, notes: [], unlockAfter: tipsUnlockAfter(seed) });
  }
  // In-game hearts plus Reddit upvotes on the tip's spoiler-tagged reply.
  const [notes, { tips }] = await Promise.all([getTopNotes(ids.postId, ids.userId, 10), namesFor(ids.postId, seed)]);
  const ranked = notes
    .map((note) => ({ ...note, likes: note.likes + (tips[note.text] ?? 0) }))
    .sort((a, b) => b.likes - a.likes)
    .slice(0, 3);
  return c.json({ locked: false, notes: ranked });
});

api.post('/notes', async (c) => {
  const ids = await requireIds();
  if (!ids) return c.json({ error: 'Sign in to leave a note.' }, 401);
  const game = await getGame(ids.postId, ids.userId);
  if (!game.finished) return c.json({ error: 'Finish today first, then leave a note.' }, 400);
  if (await hasLeftNote(ids.postId, ids.userId)) return c.json({ error: 'You already left a note today.' }, 409);

  const draft: unknown = await c.req.json();
  const seed = await getPostSeed(ids.postId);
  if (!isValidNote(draft, slotsFor(seed))) return c.json({ error: 'That note is not valid.' }, 400);
  if (!noteIsBacked(draft, game.rows)) return c.json({ error: 'Tips have to match what you saw today.' }, 400);
  const text = renderNote(draft, slotsFor(seed));
  const { id, merged } = await addNote(ids.postId, ids.userId, text);
  // One reply per player: a tip left before sharing rides along in the share
  // reply (behind a spoiler tag) instead of posting a comment of its own.
  const shared = Boolean(await redis.get(keys.shared(ids.postId, ids.userId)));
  return c.json({ ok: true, id, merged, inReply: !shared });
});

api.post('/notes/:id/like', async (c) => {
  const ids = await requireIds();
  if (!ids) return c.json({ error: 'Sign in to like notes.' }, 401);
  const likes = await likeNote(ids.postId, ids.userId, c.req.param('id'));
  if (likes === undefined) return c.json({ error: 'That note is gone.' }, 404);
  return c.json({ likes });
});

api.delete('/notes/:id/like', async (c) => {
  const ids = await requireIds();
  if (!ids) return c.json({ error: 'Sign in to like notes.' }, 401);
  const likes = await unlikeNote(ids.postId, ids.userId, c.req.param('id'));
  if (likes === undefined) return c.json({ error: 'That note is gone.' }, 404);
  return c.json({ likes });
});

/** Subscribe the player to this subreddit. Only ever called after an explicit button press. */
api.post('/subscribe', async (c) => {
  const userId = context.userId;
  const subreddit = context.subredditName;
  if (!userId || !subreddit) return c.json({ error: 'Sign in to join.' }, 401);
  await reddit.subscribeToCurrentSubreddit();
  await redis.set(keys.joined(subreddit, userId), '1');
  return c.json({ ok: true });
});

/** Friends in this player's journal. */
async function friendCount(userId: string): Promise<number> {
  return (await getJournal(userId)).filter((entry) => entry.befriended).length;
}

/** Rewrite the player's flair with their new friend count, if they wear it. Best effort. */
async function refreshFlair(userId: string): Promise<void> {
  const subredditName = context.subredditName;
  if (!subredditName || !(await redis.get(keys.flair(userId)))) return;
  try {
    const username = await reddit.getCurrentUsername();
    if (!username) return;
    await reddit.setUserFlair({ subredditName, username, text: flairText(await friendCount(userId)), backgroundColor: FLAIR_GREEN, textColor: 'light' });
  } catch (error) {
    console.warn('Could not refresh flair:', error);
  }
}

const FLAIR_GREEN = '#46632f';

/** Wear (or take off) your field rank as user flair in this sub. Opt-in only. */
api.post('/flair', async (c) => {
  const userId = context.userId;
  const subredditName = context.subredditName;
  if (!userId || !subredditName) return c.json({ error: 'Sign in to wear flair.' }, 401);
  const body: unknown = await c.req.json().catch(() => ({}));
  const on = typeof body === 'object' && body !== null && (body as { on?: unknown }).on === true;
  const username = await reddit.getCurrentUsername();
  if (!username) return c.json({ error: 'Sign in to wear flair.' }, 401);
  const friends = await friendCount(userId);
  if (on && friends < 1) return c.json({ error: 'Make your first friend to earn a field rank.' }, 409);
  try {
    if (on) {
      const text = flairText(friends);
      await reddit.setUserFlair({ subredditName, username, text, backgroundColor: FLAIR_GREEN, textColor: 'light' });
      await redis.set(keys.flair(userId), '1');
      return c.json({ flair: true, text });
    }
    await reddit.removeUserFlair(subredditName, username);
    await redis.del(keys.flair(userId));
    return c.json({ flair: false });
  } catch (error) {
    console.warn('Could not change flair:', error);
    return c.json({ error: 'Reddit would not change your flair here. A moderator may have turned user flair off.' }, 502);
  }
});

/** Field guide pages sent with the journal; older names stay in Redis. */
const GUIDE_LIMIT = 60;

/**
 * The sub's field guide: every nookling the community has named, newest
 * first. A young sub's guide also shows the game's own starter names.
 */
function fieldGuide(names: Record<string, { name: string; by: string; votes: number }>, gold: Record<string, unknown>): GuideEntry[] {
  const picked: GuideEntry[] = Object.entries(names).map(([seed, nickname]) => ({
    seed,
    name: nickname.name,
    by: nickname.by,
    votes: nickname.votes,
    ...(gold[seed] ? { gold: true } : {}),
  }));
  const starters: GuideEntry[] = starterNames(getUtcDate(), Object.keys(names)).map((page) => ({ ...page, by: '', votes: 0, starter: true }));
  return [...picked, ...starters].sort((a, b) => b.seed.localeCompare(a.seed)).slice(0, GUIDE_LIMIT);
}

api.get('/journal', async (c) => {
  const userId = context.userId;
  if (!userId) return c.json({ error: 'Sign in to see your journal.' }, 401);
  const [entries, names, gold, flair, yard] = await Promise.all([
    getJournal(userId),
    finalNames(),
    goldDays(),
    redis.get(keys.flair(userId)),
    getYard(userId),
  ]);
  // A player with few friends finds welcome friends at home (welcome.ts).
  // Where they were arranged to is kept in the yard; the rest come from here.
  const welcome = welcomeFor(entries.filter((entry) => entry.befriended).length, getUtcDate());
  // Keepsakes of welcome friends who left (or were swapped out) leave with them.
  const kept = Object.fromEntries(Object.entries(yard).filter(([seed]) => !seed.startsWith('cast:') || seed in welcome.yard));
  return c.json({
    flair: Boolean(flair),
    yard: { ...welcome.yard, ...kept },
    welcome: welcome.entries,
    entries: entries.map((entry) => {
      const nickname = names[entry.seed];
      return {
        ...entry,
        ...(nickname ? { nickname: nickname.name, nicknameBy: nickname.by } : {}),
        ...(gold[entry.seed] ? { gold: true } : {}),
      };
    }),
    guide: fieldGuide(names, gold),
  });
});

function field(body: unknown, name: string): unknown {
  return typeof body === 'object' && body !== null ? Reflect.get(body, name) : undefined;
}

function parseGuide(raw: string): GuideMemory {
  try {
    return readGuideMemory(JSON.parse(raw));
  } catch {
    return emptyGuideMemory();
  }
}

/**
 * Save today's guide (steps done or skipped, finale seen), merged with what
 * is stored, so the inline post, the expanded view and other devices agree.
 */
api.post('/guide', async (c) => {
  const ids = await requirePlayer(c, false);
  if (!ids || ids.guest || visitorFrom(c)) return c.json({ error: 'Sign in to keep your progress.' }, 401);
  const { postId, userId } = ids;
  const body: unknown = await c.req.json().catch(() => ({}));
  const incoming = readGuideMemory(field(body, 'memory'));
  const stored = await redis.get(keys.guide(postId, userId));
  const memory = mergeGuideMemory(stored ? parseGuide(stored) : emptyGuideMemory(), incoming);
  // A step reopened from the recap (unskipped) wins over the stored skip.
  const reopened = Array.isArray(field(body, 'reopened')) ? (field(body, 'reopened') as unknown[]) : [];
  const saved: GuideMemory = { ...memory, skipped: memory.skipped.filter((id) => !reopened.includes(id)), finale: reopened.length ? incoming.finale : memory.finale };
  await redis.set(keys.guide(postId, userId), JSON.stringify(saved));
  return c.json({ guide: saved });
});

/** Keep one of the two gifts a new friend brought, at a spot in your yard. */
api.post('/gift', async (c) => {
  const userId = context.userId;
  if (!userId) return c.json({ error: 'Sign in to keep a gift.' }, 401);
  const body: unknown = await c.req.json().catch(() => ({}));
  const seed = field(body, 'seed');
  if (typeof seed !== 'string' || seed.length > 64) return c.json({ error: 'Which friend?' }, 400);
  const result = await chooseGift(userId, seed, field(body, 'gift'), field(body, 'x'), field(body, 'y'));
  if ('error' in result) return c.json({ error: result.error }, result.status);
  return c.json({ spot: result.spot });
});

/** Save where your keepsakes stand after arranging the yard. */
api.post('/yard', async (c) => {
  const userId = context.userId;
  if (!userId) return c.json({ error: 'Sign in to arrange your yard.' }, 401);
  const body: unknown = await c.req.json().catch(() => ({}));
  const raw = field(body, 'moves');
  if (typeof raw !== 'object' || raw === null || Array.isArray(raw)) return c.json({ error: 'Nothing to move.' }, 400);
  const moves: Record<string, { x: number; y: number }> = {};
  for (const [seed, move] of Object.entries(raw).slice(0, 200)) {
    const x = Number(field(move, 'x'));
    const y = Number(field(move, 'y'));
    if (Number.isFinite(x) && Number.isFinite(y)) moves[seed] = { x, y };
  }
  // Welcome friends' keepsakes can be arranged too, while they're home.
  const journal = await getJournal(userId);
  const welcome = welcomeFor(journal.filter((entry) => entry.befriended).length, getUtcDate());
  return c.json({ yard: await moveGifts(userId, moves, welcome.yard) });
});

/** Say so on the pinned comment when the sub reaches today's goal. Best effort. */
async function announceGoal(postId: string, username: string | undefined): Promise<void> {
  try {
    const rootId = await getRootCommentId(postId);
    if (!rootId || !isCommentId(rootId)) return;
    const root = await reddit.getCommentById(rootId);
    // The goal line goes above the live tally, which is rewritten as votes come in.
    const clincher = username ? ` u/${username} made the friend that got us there.` : '';
    const goal = `\n\n---\n\n**Sub goal reached!**${clincher} Today's card turns gold in everyone's Home. Thank you all.`;
    const body = root.body ?? '';
    await root.edit({ text: body.includes(TALLY_MARK) ? body.replace(TALLY_MARK, `${goal}${TALLY_MARK}`) : `${body}${goal}` });
  } catch (error) {
    console.warn('Could not announce the sub goal:', error);
  }
}

/**
 * Suggest a name for today's nookling, or back one already suggested: posts
 * "Name: X" as the player's own reply under the pinned comment, where
 * upvotes decide. One per player per day, only after an explicit tap.
 */
api.post('/name', async (c) => {
  const ids = await requireIds();
  if (!ids) return c.json({ error: 'Sign in to suggest a name.' }, 401);
  const { postId, userId } = ids;
  const body: unknown = await c.req.json().catch(() => null);
  const raw = typeof body === 'object' && body !== null && 'name' in body && typeof body.name === 'string' ? body.name : '';
  const name = parseNameSuggestion(`Name: ${raw.trim()}`);
  if (!name || name.toLowerCase() !== raw.trim().toLowerCase()) {
    return c.json({ error: nameRefusal(raw) }, 400);
  }
  const game = await getGame(postId, userId);
  if (!game.finished) return c.json({ error: 'Meet today’s nookling first.' }, 400);
  const taken = Object.values(await finalNames()).some((nickname) => nickname.name.toLowerCase() === name.toLowerCase());
  if (taken) return c.json({ error: `An earlier nookling is already called ${name}. Try another.` }, 400);
  // A name you suggested yourself is your comment and stands. A backing can
  // move to another name (or to your own suggestion) until the day ends.
  const [already, wasBacking] = await Promise.all([redis.get(keys.named(postId, userId)), redis.get(keys.nameBacked(postId, userId))]);
  if (already && (!wasBacking || already.toLowerCase() === name.toLowerCase())) {
    return c.json({ ok: true, name: already, backed: Boolean(wasBacking) });
  }

  const rootId = await getRootCommentId(postId);
  if (!rootId || !isCommentId(rootId)) return c.json({ error: 'The pinned comment is missing.' }, 404);
  // Backing an existing name says so, so the thread reads as votes, not copies.
  const seed = await getPostSeed(postId);
  const { top } = await namesFor(postId, seed);
  // Backing a name already in the running counts as a vote, not another
  // comment, so the pinned thread doesn't fill with copies.
  const backing = top.some((entry) => entry.name === name);
  if (backing) await redis.hIncrBy(keys.nameBacks(postId), name, 1);
  else await replyAsPlayer(rootId, `Name: ${name}`);
  // Moving a backing takes it off the old name.
  if (already && wasBacking && (await redis.hIncrBy(keys.nameBacks(postId), already, -1)) < 0) {
    await redis.hSet(keys.nameBacks(postId), { [already]: '0' });
  }
  await redis.set(keys.named(postId, userId), name);
  if (backing) await redis.set(keys.nameBacked(postId, userId), '1');
  else await redis.del(keys.nameBacked(postId, userId));
  await refreshNames(postId);
  await updateTally(postId);
  return c.json({ ok: true, name, backed: backing });
});

/** Vote for tomorrow's place: posts "Place: X" as the player's reply, once a day. */
api.post('/place', async (c) => {
  const ids = await requireIds();
  if (!ids) return c.json({ error: 'Sign in to pick a place.' }, 401);
  const { postId, userId } = ids;
  const body: unknown = await c.req.json().catch(() => null);
  const raw = typeof body === 'object' && body !== null && 'place' in body && typeof body.place === 'string' ? body.place : '';
  const choices = await getPlaceChoices(postId);
  const place = choices.find((choice) => choice === raw);
  if (!place) return c.json({ error: 'That place isn’t on the list today.' }, 400);
  const game = await getGame(postId, userId);
  if (!game.finished) return c.json({ error: 'Meet today’s nookling first.' }, 400);
  // You can change your pick until the day ends: your vote moves with you.
  const already = await redis.get(keys.placed(postId, userId));
  if (already === place) return c.json({ ok: true, place });

  const rootId = await getRootCommentId(postId);
  if (!rootId || !isCommentId(rootId)) return c.json({ error: 'The pinned comment is missing.' }, 404);
  // A pick from the game counts like an upvote on that place, without a
  // reply of its own, so the thread stays readable.
  if (already) await redis.hIncrBy(keys.placeBacks(postId), already, -1);
  await redis.hIncrBy(keys.placeBacks(postId), place, 1);
  await redis.set(keys.placed(postId, userId), place);
  await refreshNames(postId);
  await updateTally(postId);
  return c.json({ ok: true, place });
});

/**
 * Reply under the pinned comment as the player. Until Reddit approves the
 * app's user actions, the reply comes from the app's account, so it gets a
 * small byline naming the player (the tallies read it back).
 */
async function replyAsPlayer(id: Parameters<typeof reddit.submitComment>[0]['id'], text: string) {
  const comment = await reddit.submitComment({ id, text, runAs: 'USER' });
  const username = await reddit.getCurrentUsername().catch(() => undefined);
  if (username && comment.authorName !== username) {
    try {
      await comment.edit({ text: `${text}\n\n${gameByline(username)}` });
    } catch (error) {
      console.error('Could not add the player byline:', error);
    }
  }
  return comment;
}

/**
 * Post the player's spoiler-free result as THEIR reply under the pinned
 * comment. Only ever called after an explicit button press.
 */
api.post('/share-score', async (c) => {
  const ids = await requireIds();
  if (!ids) return c.json({ error: 'Sign in to share.' }, 401);
  const { postId, userId } = ids;

  const game = await getGame(postId, userId);
  if (!game.finished) return c.json({ error: 'Finish today first.' }, 400);
  const sharedBefore = await redis.get(keys.shared(postId, userId));
  if (sharedBefore) return c.json({ ok: true, alreadyShared: true, url: sharedBefore.startsWith('t1_') ? commentUrl(postId, sharedBefore, context.subredditName ?? '') : '' });

  const rootId = await getRootCommentId(postId);
  if (!rootId || !isCommentId(rootId)) return c.json({ error: 'The pinned comment is missing.' }, 404);

  const [seed, date] = await Promise.all([getPostSeed(postId), getPostDate(postId)]);
  const { creature, place, hideout } = generateDay(seed);
  const headline = game.befriended
    ? `Befriended ${aKind(creature)} in ${game.rows.length}/${triesFor(seed)}`
    : `${capitalize(aKind(creature))} stayed hidden ${hidingSpot({ place, hideout })} (X/${triesFor(seed)})`;

  const tip = await myNoteText(postId, userId);
  const comment = await replyAsPlayer(
    rootId,
    `Nooklings ${date}: ${headline}\n\n${shareGrid(game.rows).split('\n').join('  \n')}${tip ? `\n\n${tipComment(tip)}` : ''}`
  );
  await redis.set(keys.shared(postId, userId), comment.id);
  return c.json({ ok: true, alreadyShared: false, url: commentUrl(postId, comment.id, context.subredditName ?? '') });
});
