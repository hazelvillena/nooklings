# 0016. A sub-wide daily goal that turns the day's card gold

- Status: Accepted
- Date: 2026-12-03

## Context

Outside reviews kept scoring "Reddit-y" lowest: the puzzle is solo, and the community parts (naming, score replies) sit beside it. A goal the whole subreddit works toward together ties every player's game to everyone else's, using what only a subreddit has: a shared crowd on one post.

## Decision

- Each daily post gets a goal: friends made today, together. It is a little above yesterday's friends, rounded to 5, between 10 and 1000 (`nextGoal` in `shared/api.ts`, tested), stored as `nk:goal:{post}` and stated in the pinned comment.
- The befriend that reaches it marks the day gold (`nk:gold-days` by seed) and edits the pinned comment: "Sub goal reached!".
- The result shows the shared bar; the feed card shows progress; Home shows that day's card gold with a ★ for everyone who visited, friend or spotted.

## Consequences

- One more reason to share: more visitors means the goal fills.
- Goals grow with the sub but can't run away: 10 % above yesterday.
- Practice posts have no goal from yesterday and get the starter goal (10).
