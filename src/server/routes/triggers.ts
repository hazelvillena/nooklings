import { Hono } from 'hono';
import { scheduler } from '@devvit/web/server';
import { createDailyPost, ensureEvergreenPost, freshEditionOnce } from '../core/post';

export const triggers = new Hono();

/** Scheduler retries after a failed daily post, 10 minutes apart. */
const DAILY_POST_RETRIES = 6;

/**
 * Scheduler target configured by the daily-nookling-post task in devvit.json.
 * It runs at 12:00 UTC (ARRIVAL_UTC_HOUR), when the puzzle day turns over.
 * The trigger has no request body: date and answer selection come from the
 * server clock through getUtcDate().
 */
triggers.post('/daily-post', async (c) => {
  // Retries arrive here too, with the attempt number in the job's data.
  const body: unknown = await c.req.json().catch(() => undefined);
  const data = typeof body === 'object' && body !== null && 'data' in body ? (body as { data?: { retry?: unknown } }).data : undefined;
  const retry = typeof data?.retry === 'number' ? data.retry : 0;
  try {
    const post = await createDailyPost();
    return c.json({ status: 'success', postId: post.id });
  } catch (error) {
    console.error(`Daily post creation failed (attempt ${retry + 1}):`, error);
    // Reddit sometimes times out (Dec 13 2026: SubmitCustomPost DEADLINE_EXCEEDED).
    // Try again in 10 minutes, up to 6 more times, instead of waiting a whole day.
    // createDailyPost is idempotent per date, so a retry never makes a second post
    // once one is saved.
    if (retry < DAILY_POST_RETRIES) {
      await scheduler
        .runJob({ name: 'daily-nookling-post', runAt: new Date(Date.now() + 10 * 60_000), data: { retry: retry + 1 } })
        .catch((scheduleError: unknown) => console.error('Could not schedule a daily post retry:', scheduleError));
    }
    return c.json({ status: 'error', message: 'Daily post creation failed.' }, 500);
  }
});

/**
 * App-install target so the subreddit gets a playable puzzle immediately.
 * It uses the same idempotent creator as the scheduler, preventing install and
 * schedule runs on the same day from making duplicate canonical puzzles.
 */
triggers.post('/on-app-install', async (c) => {
  try {
    const post = await createDailyPost();
    await ensureEvergreenPost();
    return c.json({ status: 'success', postId: post.id });
  } catch (error) {
    console.error('Initial daily post creation failed:', error);
    return c.json({ status: 'error', message: 'Initial post creation failed.' }, 500);
  }
});

/**
 * App-upgrade target: subreddits that installed Nooklings before the evergreen
 * post existed get theirs on the next upload. Idempotent.
 */
triggers.post('/on-app-upgrade', async (c) => {
  try {
    // Dec 7 2026 only: a fresh nookling for the day the clock change repeated.
    await freshEditionOnce().catch((error: unknown) => console.error('Fresh Dec 7 edition failed:', error));
    const post = await ensureEvergreenPost();
    return c.json({ status: 'success', postId: post.id });
  } catch (error) {
    console.error('Evergreen post creation failed:', error);
    return c.json({ status: 'error', message: 'Evergreen post creation failed.' }, 500);
  }
});
