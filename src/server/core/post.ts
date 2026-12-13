import { context, redis, reddit } from '@devvit/web/server';
import { aKind, generateDay, getUtcDate, kindName, seedDate, seedEdition, PLACES, placeChoices, seedWithPlace, TWISTS, twistFor, winningPlace } from '../../shared/nooklings';
import { countPlaceVotes, finalizeName, finalNames } from './naming';
import { getStats, goldDays, keys } from './store';
import { nextGoal, triesFor, weeklyRecap, type RecapDay } from '../../shared/nooklings';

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
const RECAP_KEY = (date: string) => `nk:recap:${date}`;
const EVERGREEN_POST = 'nk:evergreen-post';
const EVERGREEN_FLAG = (postId: string) => `nk:evergreen:${postId}`;
/** The evergreen post's title: it never names a day, since it always opens today's. */
export const EVERGREEN_TITLE = 'Nooklings · A new shy friend hides here every day';

type CreateOptions = { demo?: boolean; edition?: number };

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
    const species = kindName(generateDay(await getPostSeed(previous)).creature);
    const rootId = await getRootCommentId(previous);
    if (rootId && isCommentId(rootId)) {
      const root = await reddit.getCommentById(rootId);
      await root.edit({
        text: `${root.body}\n\n---\n\n**Named!** This ${species} is now called **${nickname.name}**, suggested by u/${nickname.by} (${nickname.votes} votes).`,
      });
    }
    return `\n\n*Yesterday's ${species} is now called **${nickname.name}**, named by u/${nickname.by}.*`;
  } catch (error) {
    console.warn('Could not close the naming vote:', error);
    return '';
  }
}

/** The two days before this date, YYYY-MM-DD. */
function daysBefore(date: string, count: number): string[] {
  const time = Date.parse(`${date}T00:00:00Z`);
  return Array.from({ length: count }, (_, index) => getUtcDate(new Date(time - (index + 1) * 86_400_000)));
}

/** Seeds of the daily posts from the two days before this date. */
async function recentSeeds(date: string): Promise<string[]> {
  const seeds: string[] = [];
  for (const day of daysBefore(date, 2)) {
    const postId = await redis.get(DAILY_POST_KEY(day));
    seeds.push(postId ? await getPostSeed(postId) : day);
  }
  return seeds;
}

/**
 * The place yesterday's comments picked for today, if anyone voted. With no
 * votes the usual rotation decides, unless it would repeat yesterday's place
 * (possible after a pick); then the first choice on offer stands in.
 */
async function closePlaceVote(date: string): Promise<(typeof PLACES)[number] | undefined> {
  const previous = await redis.get(CURRENT_DAILY_POST);
  if (!previous || !isPostId(previous)) return undefined;
  try {
    const tally = await countPlaceVotes(previous);
    const name = winningPlace(tally);
    if (name) return PLACES.find((place) => place.name === name);
    const yesterday = generateDay(await getPostSeed(previous)).place.name;
    if (generateDay(date).place.name !== yesterday) return undefined;
    return PLACES.find((place) => place.name === tally[0]?.name);
  } catch (error) {
    console.warn('Could not count the place vote:', error);
    return undefined;
  }
}

/**
 * Create today's post (idempotent per date) or an extra demo post.
 * The scheduler, install trigger and moderator menu all call this.
 */
export async function createDailyPost(date = getUtcDate(), options: CreateOptions = {}): Promise<{ id: string }> {
  if (!options.demo && !options.edition) {
    // Never go back in time: if the current post is for this date or a later
    // one (the Dec 7 post went up a day early before ADR 0034), keep it. This
    // comes first, so an older post for this date (a Dec 6 one) never returns.
    const current = await redis.get(CURRENT_DAILY_POST);
    const currentDate = current ? await redis.get(DATE_KEY(current)) : undefined;
    if (current && currentDate && currentDate >= date) return { id: current };
    const existing = await redis.get(DAILY_POST_KEY(date));
    if (existing) return { id: existing };
  }

  // Yesterday's pinned comment ran a vote for today's place.
  const picked = options.demo || options.edition ? undefined : await closePlaceVote(date);
  const seed = options.demo
    ? `demo-${Date.now().toString(36)}`
    : options.edition
      ? `${date}~${options.edition}`
      : picked
        ? seedWithPlace(date, picked)
        : date;
  const { creature, place } = generateDay(seed);
  // Tomorrow's choices: places not seen today or the two days before.
  const choices = options.demo ? [] : placeChoices([seed, ...(await recentSeeds(date))]).map((option) => option.name);
  const twist = twistFor(seed);
  const twistTitle = twist === 'none' ? '' : ` · ${TWISTS[twist].name}`;
  // "Mon, Dec 7": the day as players say it, from the post's date.
  const dayLabel = new Date(`${date}T12:00:00Z`).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric', timeZone: 'UTC' });
  const twistNote = twist === 'none' ? '' : `**Today is ${TWISTS[twist].name}.** ${TWISTS[twist].rule}\n\n`;

  // Close yesterday's naming vote before today's post goes up, and set
  // today's sub goal a little above yesterday's friends.
  const previous = options.demo ? undefined : await redis.get(CURRENT_DAILY_POST);
  const goal = nextGoal(previous ? (await getStats(previous)).befriended : 0);
  const yesterday = options.demo ? '' : await closeNaming();
  // Sundays open with a recap of the week that just ended (names lock first).
  const recap = !options.demo && new Date(`${date}T12:00:00Z`).getUTCDay() === 0 ? await postWeeklyRecap(date) : '';

  const post = await reddit.submitCustomPost({
    title: options.demo
      ? `Nooklings · practice · Something is rustling in the ${place.name.toLowerCase()}`
      : options.edition
        ? `Nooklings · ${dayLabel} · A fresh nookling is rustling in the ${place.name.toLowerCase()}${twistTitle}`
        : `Nooklings · ${dayLabel} · Something is rustling in the ${place.name.toLowerCase()}${twistTitle}`,
    textFallback: { text: 'A shy new nookling is hiding today. Open the post to make a friend.' },
    // The feed card's own copy of the day, for when the game's server can't answer.
    postData: { date, seed },
  });

  // One pinned comment per post. Scores are posted as replies to it, and it
  // doubles as the place where the sub suggests a name for today's species.
  const root = await reddit.submitComment({
    id: post.id,
    text:
      twistNote +
      `**Share your result as a reply to this comment.**\n\n` +
      `**Name today's nookling.** It's ${aKind(creature)}, a kind of nookling, and it has no name yet. ` +
      `Reply with \`Name: Something\` (one word) and upvote the names you like. ` +
      `When the next nookling arrives, the top name becomes its name in everyone's Home.\n\n` +
      `**Sub goal:** make ${goal} friends with it today, together, and its card turns gold for everyone who visited.` +
      (choices.length
        ? `\n\n**Pick tomorrow's place.** Reply \`Place: ${choices[0]}\` (or ${choices.slice(1).join(', ')}). The pick with the most upvotes when the next nookling arrives (12:00 UTC, 7 AM in New York) is where it hides.`
        : '') +
      (picked ? `\n\n*The sub picked today's place: ${picked.name}.*` : '') +
      yesterday +
      (recap ? `\n\n*Last week in the field, with every name and who gave it: [the weekly recap](${recap}).*` : ''),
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
    ...(choices.length ? [redis.set(keys.placeChoices(post.id), JSON.stringify(choices))] : []),
    ...(options.demo ? [] : [redis.set(DAILY_POST_KEY(date), post.id), redis.set(CURRENT_DAILY_POST, post.id)]),
  ]);

  return { id: post.id };
}

/**
 * Post the recap of the seven days before this Sunday: each visitor, the name
 * the sub gave it and by whom, friends made, gold days, and the namers' hall
 * of fame. Once per Sunday. Returns the recap's link, or '' if there was
 * nothing to recap or posting failed (the daily post still goes up).
 */
export async function postWeeklyRecap(date: string): Promise<string> {
  try {
    const done = await redis.get(RECAP_KEY(date));
    if (done) return done;
    const [names, gold] = await Promise.all([finalNames(), goldDays()]);
    const days: RecapDay[] = [];
    for (const day of daysBefore(date, 7).reverse()) {
      const postId = await redis.get(DAILY_POST_KEY(day));
      if (!postId || !isPostId(postId)) continue;
      const seed = await getPostSeed(postId);
      const stats = await getStats(postId, triesFor(seed));
      let url: string | undefined;
      try {
        url = (await reddit.getPostById(postId)).url;
      } catch {
        url = undefined;
      }
      days.push({
        date: day,
        species: generateDay(seed).creature.name,
        ...(names[seed] ? { name: names[seed] } : {}),
        gold: gold[seed] === '1',
        players: stats.players,
        befriended: stats.befriended,
        ...(url ? { url } : {}),
      });
    }
    if (!days.length) return '';
    const { title, text } = weeklyRecap(days, Object.values(names));
    const sub = context.subredditName;
    if (!sub) return '';
    const post = await reddit.submitPost({ subredditName: sub, title, text });
    await redis.set(RECAP_KEY(date), post.url);
    return post.url;
  } catch (error) {
    console.warn('Could not post the weekly recap:', error);
    return '';
  }
}

/** Yesterday's daily seed, if a post went up that day. */
export async function previousDailySeed(date: string): Promise<string | undefined> {
  const [yesterday] = daysBefore(date, 1);
  const postId = yesterday ? await redis.get(DAILY_POST_KEY(yesterday)) : undefined;
  return postId ? getPostSeed(postId) : undefined;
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

/**
 * The evergreen post (ADR 0036): one permanent post that always plays today's
 * nookling. It owns no day of its own; every request on it is served as the
 * current daily post, so plays, stats, names and tips all land on today.
 */
export async function isEvergreenPost(postId: string): Promise<boolean> {
  return (await redis.get(EVERGREEN_FLAG(postId))) === '1';
}

/**
 * Once, on Dec 7 2026: the clock change (ADR 0034) had already posted Dec 7
 * the evening before, so Dec 7 would have run two days with one nookling.
 * The first upload that day posts a second edition (a fresh nookling, place
 * and answer) and points today, and the evergreen post, at it. Idempotent:
 * it only runs while today's post is still the first edition of Dec 7.
 */
export async function freshEditionOnce(): Promise<void> {
  const date = getUtcDate();
  if (date !== '2026-12-07') return;
  const current = await redis.get(CURRENT_DAILY_POST);
  const seed = current ? await redis.get(SEED_KEY(current)) : undefined;
  if (!seed || seedDate(seed) !== date || seedEdition(seed) > 1) return;
  await createDailyPost(date, { edition: 2 });
}

/** The post whose day a request plays: the current daily post for the evergreen post, else the post itself. */
export async function playablePostId(postId: string): Promise<string> {
  if (!(await isEvergreenPost(postId))) return postId;
  return (await redis.get(CURRENT_DAILY_POST)) ?? postId;
}

/**
 * Create the evergreen post once, or return the one that exists. It is not
 * pinned: Reddit shows pinned posts as bare link cards in Community highlights,
 * and a feed post shows the full, playable card.
 */
export async function ensureEvergreenPost(): Promise<{ id: string; created: boolean }> {
  const existing = await redis.get(EVERGREEN_POST);
  if (existing && isPostId(existing)) {
    const post = await reddit.getPostById(existing).catch(() => undefined);
    const gone = !post || post.isRemoved() || post.isSpam() || post.authorName === '[deleted]';
    if (!gone) {
      // A pinned game post shows as a bare row under Community highlights; keep it in the feed.
      if (post.isStickied()) await post.unsticky().catch((error: unknown) => console.warn('Could not unpin the evergreen post:', error));
      return { id: existing, created: false };
    }
    await redis.del(EVERGREEN_FLAG(existing));
  }
  const post = await reddit.submitCustomPost({
    title: EVERGREEN_TITLE,
    textFallback: { text: 'A new shy nookling hides here every day. Open the post to make a friend.' },
    postData: { evergreen: true },
  });
  await Promise.all([redis.set(EVERGREEN_POST, post.id), redis.set(EVERGREEN_FLAG(post.id), '1')]);
  return { id: post.id, created: true };
}

export async function getRootCommentId(postId: string): Promise<string | undefined> {
  return redis.get(ROOT_COMMENT_KEY(postId));
}

/** Moderator debug: clear only this player's run on this post. */
/**
 * When this player last reset, so their device forgets what it remembered
 * too (seen welcome, guide steps, tips). `all` after Start over; otherwise
 * just the one post's day.
 */
const RESET_AT = (userId: string) => `nk:reset:${userId}`;

export async function lastReset(userId: string): Promise<{ at: number; all: boolean; postId?: string } | undefined> {
  const raw = await redis.get(RESET_AT(userId));
  if (!raw) return undefined;
  try {
    const parsed: unknown = JSON.parse(raw);
    if (typeof parsed !== 'object' || parsed === null) return undefined;
    const at = Number(Reflect.get(parsed, 'at'));
    const all = Reflect.get(parsed, 'all') === true;
    const post = Reflect.get(parsed, 'postId');
    return Number.isFinite(at) ? { at, all, ...(typeof post === 'string' ? { postId: post } : {}) } : undefined;
  } catch {
    return undefined;
  }
}

export async function resetPlayerProgress(postId: string, userId: string, all = false): Promise<void> {
  await redis.set(RESET_AT(userId), JSON.stringify({ at: Date.now(), all, postId }));
  await Promise.all([
    redis.del(keys.game(postId, userId)),
    redis.del(keys.shared(postId, userId)),
    redis.del(keys.noteLeft(postId, userId)),
    redis.del(keys.guide(postId, userId)),
  ]);
}

/**
 * Moderator debug: start over as a brand-new player, to see the game as a
 * judge does (the welcome yard included). Clears only the caller's own Home:
 * journal, yard (gifts, accessories, upgrades), streak and flair setting, plus
 * today's run on this post. Sub-wide data (tallies, goal, stats, other
 * players) is never touched.
 */
export async function startOverAsNewPlayer(postId: string, userId: string): Promise<void> {
  await Promise.all([
    resetPlayerProgress(postId, userId, true),
    redis.del(keys.journal(userId)),
    redis.del(keys.yard(userId)),
    redis.del(keys.streak(userId)),
    redis.del(keys.flair(userId)),
  ]);
}
