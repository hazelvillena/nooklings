# Plan

**Goal:** win Best Daily Game in Reddit's Game of the Day Hackathon. Submit by **Tue Dec 8, 2026, 5 PM ET** (deadline 6 PM PT / 9 PM ET).

## Judging criteria (equal weight) and how we hit them

| Criterion | Our answer |
| --- | --- |
| Delightful UX | The nookling's reactions are the feedback; it peeks out more with every heart and hops out when befriended. Learnable on the first offer. |
| Polish | Small finished scope, hand-tuned pixel art, a design system, fast feed card (no engine, about 50 KB). |
| Reddit-y | Growing hedge from everyone's misses, field notes for the next player, scores as replies under one pinned comment, crowd-named species, streaks. |
| Daily content | A new generated nookling and place every day, a weekly journal page, a harder Sunday visitor (planned). |

## Milestones

| Date | Milestone | Status |
| --- | --- | --- |
| Wed Dec 2 | Prototype: puzzle, reactions, hedge, notes, journal, result, tests, preview; private preview link | Done |
| Thu Dec 3 | Devvit login + test subreddit (Hazel); first playtest on Reddit | |
| Fri Dec 4 | Hazel's art direction into places and parts; sound | |
| Sat Dec 5 | Crowd naming, streak flair, Sunday visitor, weekly page | |
| Sun Dec 6 | Phone playtests with 5 people; tune to ~70% befriend rate | |
| Mon Dec 7 | Polish and speed only; seed demo sub with a week of posts | |
| Tue Dec 8 | README, video under 1 min, survey, submit by 5 PM ET | |

## Submission checklist

Full list with the description draft: [submission.md](submission.md). Reddit login and test subreddit: [reddit-setup.md](reddit-setup.md).


- [ ] App listing on developers.reddit.com (uploaded, not published)
- [ ] Public demo post in a subreddit under 200 members
- [ ] README.md in repo root
- [ ] Text description for Devpost
- [ ] Demo video under 1 minute (optional, recommended)
- [ ] Developer feedback survey (eligible for a $200 Feedback award)
- [ ] Change `ANSWER_SALT` in `src/server/core/puzzle.ts` before the repo goes public

## Risks

| Risk | Mitigation |
| --- | --- |
| Can't playtest Reddit from the cloud | Local preview (`npm run preview`) with fake data; Reddit playtest Thursday |
| Puzzle too hard or easy | 120 possible answers, 5 offers; tune after playtests |
| Notes spoil the answer | Notes unlock after 2 offers; fixed phrases only |
