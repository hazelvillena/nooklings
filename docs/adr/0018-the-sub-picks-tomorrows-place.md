# 0018. The sub picks tomorrow's place in the comments

- Status: Accepted
- Date: 2026-12-03

## Context

Judges kept asking for more ways the subreddit shapes the game itself, not only talks about it. Naming changes a label; a place vote changes what everyone plays tomorrow.

## Decision

- Each daily post's pinned comment offers the places not seen today or the two days before (`placeChoices` in `shared/day.ts`), stored as `nk:place-choices:{post}`. Four of them are offered, seeded by the day, so the vote stays a quick pick.
- Players vote with `Place: X` replies; upvotes count, at least 1 each (`tallyPlaces`, `winningPlace` in `shared/naming.ts`). Finished players can also pick from the result screen, which posts the reply under their name (`POST /api/place`, once a day, `nk:placed:{post}:{user}`).
- When the next post is created, the winner goes into that day's seed: `YYYY-MM-DD@mossy-ruins`. The seed still derives everything, so the journal, atlas and Home need no changes. The pick changes the place only; the nookling, answer rotation and twist still come from the date.
- No votes: the usual rotation decides, unless it would repeat yesterday's place; then the first choice on offer stands in.
- The post title ("where the sub sent us"), the pinned comment, the feed card ("the sub's pick") and the opening line ("The sub sent you to the mossy ruins") say so.

## Consequences

- The sub steers the week. Picks can't loop one place, since the last three days are excluded.
- The 7-day rotation is no longer guaranteed once the sub picks; the three-day rule keeps variety instead.
- Practice posts have no vote.
