import { context, reddit, redis } from '@devvit/web/server';
import { rankNames, type NameCount, type Nickname } from '../../shared/nooklings';
import { getPostSeed, getRootCommentId } from './post';

/**
 * Community names. Suggestions are replies to the pinned comment; Reddit's
 * own upvotes and moderation decide. While the day is open the leader is
 * cached for two minutes; when the next nookling arrives the leader is
 * locked in for good (see finalizeName in the daily post).
 */
const FINAL = 'nk:names';
const live = (postId: string) => `nk:name-live:${postId}`;
const CACHE_MS = 2 * 60 * 1000;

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

type Running = { leader: Omit<Nickname, 'final'> | undefined; top: NameCount[]; ranked?: ReturnType<typeof rankNames> };

/** Count today's suggestions under the pinned comment. */
async function countSuggestions(postId: string): Promise<Running> {
  const rootId = await getRootCommentId(postId);
  if (!rootId || !isCommentId(rootId) || !isPostId(postId)) return { leader: undefined, top: [], ranked: [] };
  const comments = await reddit.getComments({ postId, commentId: rootId, depth: 1, limit: 500, pageSize: 100, sort: 'old' }).all();
  const ranked = rankNames(
    comments
      .filter((comment) => comment.parentId === rootId && !comment.removed)
      .map((comment) => ({ body: comment.body ?? '', author: comment.authorName, score: comment.score }))
  );
  const best = ranked[0];
  return {
    leader: best ? { name: best.name, by: best.by, votes: best.votes } : undefined,
    top: ranked.slice(0, 3).map(({ name, votes }) => ({ name, votes })),
    ranked,
  };
}

function parseRunning(raw: string): Running {
  const value: unknown = JSON.parse(raw);
  if (!isRecord(value) || !Array.isArray(value.top)) return { leader: undefined, top: [] };
  const leader = typeof value.leader === 'string' ? parseNickname(value.leader, false) : null;
  const top = value.top.filter(
    (item): item is NameCount => isRecord(item) && typeof item.name === 'string' && typeof item.votes === 'number'
  );
  return { leader: leader ? { name: leader.name, by: leader.by, votes: leader.votes } : undefined, top };
}

/**
 * The locked-in name for a seed, or today's leader and top three while
 * voting is open.
 */
export async function namesFor(postId: string, seed: string): Promise<{ nickname: Nickname | null; top: NameCount[] }> {
  const final = parseNickname(await redis.hGet(FINAL, seed), true);
  if (final) return { nickname: final, top: [] };
  try {
    const cached = await redis.get(live(postId));
    const running = cached ? parseRunning(cached) : await countSuggestions(postId);
    if (!cached) {
      const stored = { leader: running.leader ? JSON.stringify(running.leader) : null, top: running.top };
      await redis.set(live(postId), JSON.stringify(stored), { expiration: new Date(Date.now() + CACHE_MS) });
    }
    return { nickname: running.leader ? { ...running.leader, final: false } : null, top: running.top };
  } catch (error) {
    console.warn('Could not read name suggestions:', error);
    return { nickname: null, top: [] };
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
