import { redis, reddit } from '@devvit/web/server';
import { generateDay, getUtcDate, TWISTS, twistFor } from '../../shared/nooklings';
import { finalizeName } from './naming';
import { getStats, keys } from './store';
import { nextGoal } from '../../shared/nooklings';

/**
 * One Reddit post = one day's nookling. The post remembers its seed (the
 * date for daily posts, a random string for demo posts) and the pinned
 * comment that collects score replies and name suggestions.
 */
const SEED_KEY = (postId: string) => `nk:seed:${postId}`;
const DATE_KEY = (postId: string) => `nk:date:${postId}`;
const ROOT_COMMENT_KEY = (postId: string) => `nk:root-comment:${postId}`;
const DAILY_POST_KEY = (date: string) => `nk:daily-post:${date}`;
const CURRENT_DAILY_POST = 'nk:current-daily-post';

type CreateOptions = { demo?: boolean };

function isPostId(id: string): id is `t3_${string}` {
  return id.startsWith('t3_');
}

function isCommentId(id: string): id is `t1_${string}` {
  return id.startsWith('t1_');
}

/**
 * Lock in the name for the post that is ending, announce it on that post's
 * pinned comment, and return a line for today's pinned comment.
 */
async function closeNaming(): Promise<string> {
  const previous = await redis.get(CURRENT_DAILY_POST);
  if (!previous || !isPostId(previous)) return '';
  try {
    const nickname = await finalizeName(previous);
    if (!nickname) return '';
    const species = generateDay(await getPostSeed(previous)).creature.name;
    const rootId = await getRootCommentId(previous);
    if (rootId && isCommentId(rootId)) {
      const root = await reddit.getCommentById(rootId);
      await root.edit({
        text: `${root.body}\n\n---\n\n**Named!** ${species} is now **${nickname.name}**, suggested by u/${nickname.by} (${nickname.votes} votes).`,
      });
    }
    return `\n\n*Yesterday's ${species} is now called **${nickname.name}**, named by u/${nickname.by}.*`;
  } catch (error) {
    console.warn('Could not close the naming vote:', error);
    return '';
  }
}

/**
 * Create today's post (idempotent per date) or an extra demo post.
 * The scheduler, install trigger and moderator menu all call this.
 */
export async function createDailyPost(date = getUtcDate(), options: CreateOptions = {}): Promise<{ id: string }> {
  if (!options.demo) {
    const existing = await redis.get(DAILY_POST_KEY(date));
    if (existing) return { id: existing };
  }

  const seed = options.demo ? `demo-${Date.now().toString(36)}` : date;
  const { creature, place } = generateDay(seed);
  const twist = twistFor(seed);
  const twistTitle = twist === 'none' ? '' : ` (${TWISTS[twist].name})`;
  const twistNote = twist === 'none' ? '' : `**Today is ${TWISTS[twist].name}.** ${TWISTS[twist].rule}\n\n`;

  // Close yesterday's naming vote before today's post goes up, and set
  // today's sub goal a little above yesterday's friends.
  const previous = options.demo ? undefined : await redis.get(CURRENT_DAILY_POST);
  const goal = nextGoal(previous ? (await getStats(previous)).befriended : 0);
  const yesterday = options.demo ? '' : await closeNaming();

  const post = await reddit.submitCustomPost({
    title: options.demo
      ? `Nooklings practice: something is rustling in the ${place.name.toLowerCase()}`
      : `Nooklings ${date}: something is rustling in the ${place.name.toLowerCase()}${twistTitle}`,
    textFallback: { text: 'A new nookling is hiding in the hedge. Open the post to coax it out.' },
  });

  // One pinned comment per post. Scores are posted as replies to it, and it
  // doubles as the place where the sub suggests a name for today's species.
  const root = await reddit.submitComment({
    id: post.id,
    text:
      twistNote +
      `**Share your result as a reply to this comment.**\n\n` +
      `**Name today's visitor.** Field researchers call it *${creature.name}* for now. ` +
      `Reply with \`Name: Something\` (one word) and upvote the names you like. ` +
      `When the next nookling arrives, the top name becomes its name in everyone's Home.\n\n` +
      `**Sub goal:** make ${goal} friends with it today, together, and its card turns gold for everyone who visited.` +
      yesterday,
  });
  await root.distinguish(true);

  if (!options.demo) {
    const previous = await redis.get(CURRENT_DAILY_POST);
    if (previous && isPostId(previous)) {
      try {
        await (await reddit.getPostById(previous)).unsticky();
      } catch (error) {
        console.warn('Could not unpin the previous Nooklings post:', error);
      }
    }
    try {
      await post.sticky(1);
    } catch (error) {
      console.warn('Could not pin the new Nooklings post:', error);
    }
  }

  await Promise.all([
    redis.set(SEED_KEY(post.id), seed),
    redis.set(DATE_KEY(post.id), date),
    redis.set(ROOT_COMMENT_KEY(post.id), root.id),
    redis.set(keys.goal(post.id), String(goal)),
    ...(options.demo ? [] : [redis.set(DAILY_POST_KEY(date), post.id), redis.set(CURRENT_DAILY_POST, post.id)]),
  ]);

  return { id: post.id };
}

/** The post's seed. Posts without one (should not happen) fall back to the date. */
export async function getPostSeed(postId: string): Promise<string> {
  return (await redis.get(SEED_KEY(postId))) ?? (await getPostDate(postId));
}

export async function getPostDate(postId: string): Promise<string> {
  return (await redis.get(DATE_KEY(postId))) ?? getUtcDate();
}

export async function isDemoPost(postId: string): Promise<boolean> {
  return (await getPostSeed(postId)).startsWith('demo-');
}

export async function getRootCommentId(postId: string): Promise<string | undefined> {
  return redis.get(ROOT_COMMENT_KEY(postId));
}

/** Moderator debug: clear only this player's run on this post. */
export async function resetPlayerProgress(postId: string, userId: string): Promise<void> {
  await Promise.all([
    redis.del(keys.game(postId, userId)),
    redis.del(keys.shared(postId, userId)),
    redis.del(keys.noteLeft(postId, userId)),
  ]);
}
