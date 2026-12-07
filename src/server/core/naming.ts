import { context, reddit, redis } from '@devvit/web/server';
import { bylineUser, parseTip, quoteText, rankNames, tallyPlaces, type FriendReply, type NameCount, type Nickname, type ThreadQuote } from '../../shared/nooklings';
import { getPostSeed, getRootCommentId } from './post';
import { getPlaceChoices, keys } from './store';

/**
 * Community names. Suggestions are replies to the pinned comment; Reddit's
 * own upvotes and moderation decide. While the day is open the leader is
 * cached for two minutes; when the next nookling arrives the leader is
 * locked in for good (see finalizeName in the daily post).
 */
const FINAL = 'nk:names';
const live = (postId: string) => `nk:name-live:${postId}`;
const CACHE_MS = 2 * 60 * 1000;
/** Top comments shown on the result screen. */
const QUOTES = 3;

function isPostId(id: string): id is `t3_${string}` {
  return id.startsWith('t3_');
}

function isCommentId(id: string): id is `t1_${string}` {
  return id.startsWith('t1_');
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function parseNickname(raw: string | undefined, final: boolean): Nickname | null {
  if (!raw) return null;
  const value: unknown = JSON.parse(raw);
  if (!isRecord(value) || typeof value.name !== 'string' || typeof value.by !== 'string' || typeof value.votes !== 'number') return null;
  return { name: value.name, by: value.by, votes: value.votes, final };
}

type Running = { leader: Omit<Nickname, 'final'> | undefined; top: NameCount[]; ranked?: ReturnType<typeof rankNames>; friends?: FriendReply[]; tips?: Record<string, number>; places?: NameCount[]; quotes?: ThreadQuote[] };

/** Count today's suggestions under the pinned comment. */
async function countSuggestions(postId: string): Promise<Running> {
  const rootId = await getRootCommentId(postId);
  if (!rootId || !isCommentId(rootId) || !isPostId(postId)) return { leader: undefined, top: [], ranked: [] };
  const comments = await reddit.getComments({ postId, commentId: rootId, depth: 1, limit: 500, pageSize: 100, sort: 'old' }).all();
  const replies = comments.filter((comment) => comment.parentId === rootId && !comment.removed);
  // Replies the game posted from the app's account credit the player named in their byline.
  const appUser = (await reddit.getAppUser().catch(() => undefined))?.username;
  const authorOf = (comment: { authorName: string; body?: string | undefined }): string =>
    (appUser && comment.authorName === appUser ? bylineUser(comment.body ?? '') : undefined) ?? comment.authorName;
  // Names an earlier nookling already has can't win, so they don't lead either.
  const used = new Set(Object.values(await finalNames()).map((nickname) => nickname.name.toLowerCase()));
  // Players who back a name from the game count like an upvote on it.
  const backs = await redis.hGetAll(keys.nameBacks(postId));
  const ranked = rankNames(replies.map((comment) => ({ body: comment.body ?? '', author: authorOf(comment), score: comment.score })))
    .filter((entry) => !used.has(entry.name.toLowerCase()))
    .map((entry) => ({ ...entry, votes: entry.votes + Number(backs[entry.name] ?? 0) }))
    .sort((a, b) => b.votes - a.votes || a.order - b.order);
  // Shared results read "Befriended a tumble in 3/5" (older ones "Befriended Tumble in 3/5"): the newest few name real players.
  const friends: FriendReply[] = [];
  for (const comment of [...replies].reverse()) {
    const match = /Befriended (?:an? )?\S+ in (\d)\/\d/.exec(comment.body ?? '');
    if (match && comment.authorName && friends.length < 3) friends.push({ user: authorOf(comment), tries: Number(match[1]) });
  }
  // Tips are spoiler-tagged replies; their upvotes rank them in the Tips tab.
  const tips: Record<string, number> = {};
  for (const comment of replies) {
    const tip = parseTip(comment.body ?? '');
    if (tip) tips[tip] = (tips[tip] ?? 0) + Math.max(0, comment.score - 1);
  }
  // "Place: X" replies vote for where tomorrow's nookling hides.
  const placeBacks = await redis.hGetAll(keys.placeBacks(postId));
  const places = tallyPlaces(
    replies.map((comment) => ({ body: comment.body ?? '', author: authorOf(comment), score: comment.score })),
    await getPlaceChoices(postId)
  ).map((entry) => ({ ...entry, votes: entry.votes + Number(placeBacks[entry.name] ?? 0) }));
  // The thread's best comments, for the result screen: replies under the
  // pinned comment and top-level comments alike, most upvoted first.
  const topLevel = await reddit
    .getComments({ postId, depth: 1, limit: 100, pageSize: 100, sort: 'top' })
    .all()
    .catch(() => []);
  const quotes: ThreadQuote[] = [...replies, ...topLevel.filter((comment) => comment.parentId === postId && comment.id !== rootId && !comment.removed && !comment.stickied)]
    .filter((comment) => comment.authorName && (comment.body ?? '').trim())
    .sort((a, b) => b.score - a.score)
    .slice(0, QUOTES)
    .map((comment) => ({ user: authorOf(comment), text: quoteText(comment.body ?? ''), score: comment.score, url: comment.url }));
  const best = ranked[0];
  return {
    quotes,
    leader: best ? { name: best.name, by: best.by, votes: best.votes } : undefined,
    top: ranked.slice(0, 3).map(({ name, votes }) => ({ name, votes })),
    ranked,
    friends,
    tips,
    places,
  };
}

function parseRunning(raw: string): Running {
  const value: unknown = JSON.parse(raw);
  if (!isRecord(value) || !Array.isArray(value.top)) return { leader: undefined, top: [], friends: [], tips: {}, places: [] };
  const leader = typeof value.leader === 'string' ? parseNickname(value.leader, false) : null;
  const top = value.top.filter(
    (item): item is NameCount => isRecord(item) && typeof item.name === 'string' && typeof item.votes === 'number'
  );
  const friends = Array.isArray(value.friends)
    ? value.friends.filter((item): item is FriendReply => isRecord(item) && typeof item.user === 'string' && typeof item.tries === 'number')
    : [];
  const isCount = (item: unknown): item is NameCount => isRecord(item) && typeof item.name === 'string' && typeof item.votes === 'number';
  const places = Array.isArray(value.places) ? value.places.filter(isCount) : [];
  const quotes = Array.isArray(value.quotes)
    ? value.quotes.filter(
        (item): item is ThreadQuote =>
          isRecord(item) && typeof item.user === 'string' && typeof item.text === 'string' && typeof item.score === 'number' && typeof item.url === 'string'
      )
    : [];
  const tips: Record<string, number> = {};
  if (isRecord(value.tips)) for (const [text, votes] of Object.entries(value.tips)) if (typeof votes === 'number') tips[text] = votes;
  return { leader: leader ? { name: leader.name, by: leader.by, votes: leader.votes } : undefined, top, friends, tips, places, quotes };
}

/**
 * The locked-in name for a seed, or today's leader and top three while
 * voting is open.
 */
export async function namesFor(
  postId: string,
  seed: string
): Promise<{ nickname: Nickname | null; top: NameCount[]; friends: FriendReply[]; tips: Record<string, number>; places: NameCount[]; quotes: ThreadQuote[] }> {
  const final = parseNickname(await redis.hGet(FINAL, seed), true);
  if (final) return { nickname: final, top: [], friends: [], tips: {}, places: [], quotes: [] };
  try {
    const cached = await redis.get(live(postId));
    const running = cached ? parseRunning(cached) : await countSuggestions(postId);
    if (!cached) {
      const stored = { leader: running.leader ? JSON.stringify(running.leader) : null, top: running.top, friends: running.friends ?? [], tips: running.tips ?? {}, places: running.places ?? [], quotes: running.quotes ?? [] };
      await redis.set(live(postId), JSON.stringify(stored), { expiration: new Date(Date.now() + CACHE_MS) });
    }
    return {
      nickname: running.leader ? { ...running.leader, final: false } : null,
      top: running.top,
      friends: running.friends ?? [],
      tips: running.tips ?? {},
      places: running.places ?? [],
      quotes: running.quotes ?? [],
    };
  } catch (error) {
    console.warn('Could not read name suggestions:', error);
    return { nickname: null, top: [], friends: [], tips: {}, places: [], quotes: [] };
  }
}

/** Forget the cached count, so a new suggestion shows up right away. */
export async function refreshNames(postId: string): Promise<void> {
  await redis.del(live(postId));
}

/** Every locked-in name, by seed, for the journal. */
export async function finalNames(): Promise<Record<string, Nickname>> {
  const hash = await redis.hGetAll(FINAL);
  const names: Record<string, Nickname> = {};
  for (const [seed, raw] of Object.entries(hash)) {
    const nickname = parseNickname(raw, true);
    if (nickname) names[seed] = nickname;
  }
  return names;
}

/** Lock in the winning name when the day ends and say so on the pinned comment. */
export async function finalizeName(postId: string): Promise<Nickname | null> {
  const seed = await getPostSeed(postId);
  const existing = parseNickname(await redis.hGet(FINAL, seed), true);
  if (existing) return existing;
  // Every locked-in name is unique: skip names an earlier nookling already has.
  const used = new Set(Object.values(await finalNames()).map((nickname) => nickname.name.toLowerCase()));
  const { ranked = [] } = await countSuggestions(postId);
  const best = ranked.find((entry) => !used.has(entry.name.toLowerCase()));
  const leader = best ? { name: best.name, by: best.by, votes: best.votes } : undefined;
  if (!leader) return null;
  await redis.hSet(FINAL, { [seed]: JSON.stringify(leader) });
  await redis.del(live(postId));
  return { ...leader, final: true };
}

/** Link to the pinned comment, where names are suggested and voted on. */
export async function namingUrl(postId: string): Promise<string> {
  const rootId = await getRootCommentId(postId);
  const sub = context.subredditName ?? '';
  if (!rootId || !sub) return '';
  return `https://www.reddit.com/r/${sub}/comments/${postId.replace(/^t3_/, '')}/comment/${rootId.replace(/^t1_/, '')}/`;
}

/** Final count of the vote for the day after this post. */
export async function countPlaceVotes(postId: string): Promise<NameCount[]> {
  return (await countSuggestions(postId)).places ?? [];
}

export const TALLY_MARK = '\n\n---\n\n**Live tally**';
const tallyLock = (postId: string) => `nk:tally-lock:${postId}`;
const TALLY_EVERY_MS = 60 * 1000;

/** "Pebble 12 (3 from the game) · Moss 8 · Fig 3", or "no votes yet". */
function tallyLine(counts: readonly NameCount[], fromGame: Record<string, string> = {}): string {
  const shown = counts.filter((entry) => entry.votes > 0).slice(0, 4);
  return shown.length
    ? shown
        .map((entry) => {
          const inGame = Number(fromGame[entry.name] ?? 0);
          return `${entry.name} ${entry.votes}${inGame > 0 ? ` (${inGame} from the game)` : ''}`;
        })
        .join(' · ')
    : 'no votes yet';
}

/**
 * Keep a running tally at the foot of the pinned comment, so names and place
 * picks made in the game show on Reddit too, not only in Redis. At most once
 * a minute; best effort, it never blocks a vote.
 */
export async function updateTally(postId: string): Promise<void> {
  try {
    if (await redis.get(tallyLock(postId))) return;
    await redis.set(tallyLock(postId), '1', { expiration: new Date(Date.now() + TALLY_EVERY_MS) });
    const rootId = await getRootCommentId(postId);
    if (!rootId || !isCommentId(rootId)) return;
    await refreshNames(postId);
    const running = await countSuggestions(postId);
    const root = await reddit.getCommentById(rootId);
    const base = (root.body ?? '').split(TALLY_MARK)[0] ?? '';
    const places = running.places ?? [];
    const [nameBacks, placeBacks] = await Promise.all([redis.hGetAll(keys.nameBacks(postId)), redis.hGetAll(keys.placeBacks(postId))]);
    const time = new Date().toISOString().slice(11, 16);
    const tally =
      `${TALLY_MARK} (${time} UTC)\n\n` +
      `Names: ${tallyLine(running.ranked?.map(({ name, votes }) => ({ name, votes })) ?? running.top, nameBacks)}` +
      (places.length ? `\n\nTomorrow's place: ${tallyLine([...places].sort((a, b) => b.votes - a.votes), placeBacks)}` : '');
    await root.edit({ text: `${base}${tally}` });
  } catch (error) {
    console.warn('Could not update the live tally:', error);
  }
}
