import { Hono } from 'hono';
import type { UiResponse } from '@devvit/web/shared';
import { context } from '@devvit/web/server';
import { createDailyPost, ensureEvergreenPost, getRootCommentId, playablePostId, postWeeklyRecap, resetPlayerProgress, startOverAsNewPlayer } from '../core/post';
import { getUtcDate } from '../../shared/nooklings';

export const menu = new Hono();

/** Open (or create) today's daily post. Idempotent per UTC date. */
menu.post('/post-create', async (c) => {
  try {
    const post = await createDailyPost();
    return c.json<UiResponse>({ navigateTo: `https://reddit.com/r/${context.subredditName}/comments/${post.id}` });
  } catch (error) {
    console.error('Open daily post failed:', error);
    return c.json<UiResponse>({ showToast: 'Could not open today’s Nooklings post.' }, 400);
  }
});

/** Open (or create, once) the evergreen post that always plays today's nookling. */
menu.post('/evergreen-post', async (c) => {
  try {
    const post = await ensureEvergreenPost();
    return c.json<UiResponse>({ navigateTo: `https://reddit.com/r/${context.subredditName}/comments/${post.id}` });
  } catch (error) {
    console.error('Open evergreen post failed:', error);
    return c.json<UiResponse>({ showToast: 'Could not open the evergreen Nooklings post.' }, 400);
  }
});

/** Create an extra practice post with a random nookling, for demos and testing. */
menu.post('/demo-post', async (c) => {
  try {
    const post = await createDailyPost(undefined, { demo: true });
    return c.json<UiResponse>({ navigateTo: `https://reddit.com/r/${context.subredditName}/comments/${post.id}` });
  } catch (error) {
    console.error('Create practice post failed:', error);
    return c.json<UiResponse>({ showToast: 'Could not create a practice post.' }, 400);
  }
});

/** Post the recap of the last seven days now (Sundays do this on their own). */
menu.post('/weekly-recap', async (c) => {
  const url = await postWeeklyRecap(getUtcDate());
  if (!url) return c.json<UiResponse>({ showToast: 'No daily posts in the last week to recap yet.' }, 400);
  return c.json<UiResponse>({ navigateTo: url });
});

/** Moderator debug: clear your own run on this post. */
menu.post('/reset-progress', async (c) => {
  const { userId } = context;
  const postId = context.postId ? await playablePostId(context.postId) : undefined;
  if (!postId || !userId) return c.json<UiResponse>({ showToast: 'Open a Nooklings post while signed in.' }, 400);
  if (!(await getRootCommentId(postId))) {
    return c.json<UiResponse>({ showToast: 'This only works on a Nooklings post.' }, 400);
  }
  await resetPlayerProgress(postId, userId);
  return c.json<UiResponse>({ showToast: 'Your progress on this post was reset. Reopen the game to play again.' });
});

/** Moderator debug: start over as a new player (your own Home and journal only). */
menu.post('/start-over', async (c) => {
  const { userId } = context;
  const postId = context.postId ? await playablePostId(context.postId) : undefined;
  if (!postId || !userId) return c.json<UiResponse>({ showToast: 'Open a Nooklings post while signed in.' }, 400);
  if (!(await getRootCommentId(postId))) {
    return c.json<UiResponse>({ showToast: 'This only works on a Nooklings post.' }, 400);
  }
  await startOverAsNewPlayer(postId, userId);
  return c.json<UiResponse>({ showToast: 'You are a new player again. Reopen the game to start fresh.' });
});
