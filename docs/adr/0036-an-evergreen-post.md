# 0036. An evergreen post that always plays today

- Status: Accepted
- Date: 2026-12-06

## Context

Every Nooklings post runs the latest uploaded code, but each daily post is fixed to its own day, and Reddit never lets a title change. A link shared outside Reddit (the Devpost submission, a tweet, the app page) goes stale: someone opening the Dec 7 post next week plays Dec 7, under that day's title.

## Decision

One permanent post per subreddit, titled "Nooklings · A new shy friend hides here every day", not pinned: Reddit shows pinned posts as bare link cards under Community highlights, while a post in the feed shows the full, playable card. It owns no day. The server serves every request on it as the current daily post: `requireIds()` maps its post id through `playablePostId()`, so plays, stats, streaks, names, place votes, tips and shared scores all land on today's post. Its post data is `{ evergreen: true }`, with no date, so the feed card shows today's day from the server and never a fixed one.

It is created once and remembered in Redis (`nk:evergreen-post`): on install, on the next app upgrade for subreddits that already had Nooklings, or from the moderator menu "Nooklings: open the evergreen post".

## Consequences

- One link that always opens today's nookling on the latest build; this is the link for the hackathon submission.
- Scores shared from it are posted under today's daily post, where the day's conversation is.
- The moderator "reset" and "start over" menu items on it act on today's run.
- If the evergreen post is deleted or removed, the next upgrade or the menu item makes a new one; if someone pins it, the next check unpins it.
