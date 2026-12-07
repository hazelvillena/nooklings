import { Hono } from 'hono';
import { createDailyPost, ensureEvergreenPost, freshEditionOnce } from '../core/post';

export const triggers = new Hono();

/**
 * Scheduler target configured by the daily-nookling-post task in devvit.json.
 * It runs at 12:00 UTC (ARRIVAL_UTC_HOUR), when the puzzle day turns over.
 * The trigger has no request body: date and answer selection come from the
 * server clock through getUtcDate().
 */
triggers.post('/daily-post', async (c) => {
  try {
    const post = await createDailyPost();
    return c.json({ status: 'success', postId: post.id });
  } catch (error) {
    console.error('Daily post creation failed:', error);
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
