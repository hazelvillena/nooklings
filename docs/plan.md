# Plan

**Goal:** win Best Daily Game in Reddit's Game of the Day Hackathon. Submit by **Tue Dec 8, 2026, 5 PM ET** (deadline 6 PM PT / 9 PM ET).

## Judging criteria (equal weight) and how we hit them

| Criterion | Our answer |
| --- | --- |
| Delightful UX | The nookling's reactions are the feedback; it peeks out more with every heart and hops out when befriended. Learnable on the first offer. |
| Polish | Small finished scope, hand-tuned pixel art, a design system, fast feed card (no engine, under 100 KB). |
| Reddit-y | Growing hedge from everyone's misses, field notes for the next player, scores as replies under one pinned comment, crowd-named species, streaks. |
| Daily content | A new generated nookling and place every day, a weekly twist, a Sunday recap, gifts that grow your Home. |

## Milestones

| Date | Milestone | Status |
| --- | --- | --- |
| Wed Dec 2 | Prototype: puzzle, reactions, hedge, notes, journal, result, tests, preview; private preview link | Done |
| Thu Dec 3 | Devvit login + test subreddit (Hazel); first playtest on Reddit | Done |
| Fri Dec 4 | Hazel's art direction into places and parts; sound | Done |
| Sat Dec 5 | Crowd naming, streak flair, Sunday recap, gifts, layout and onboarding polish | Done |
| Sun Dec 6 | Phone playtests with 5 people; tune to ~70% befriend rate | |
| Mon Dec 7 | Polish and speed only; seed demo sub with a week of posts | |
| Tue Dec 8 | README, video under 1 min, survey, submit by 5 PM ET | |

## Submission checklist

Full list with the description draft: [submission.md](submission.md). Reddit login and test subreddit: [reddit-setup.md](reddit-setup.md).


- [x] App listing on developers.reddit.com (uploaded, not published)
- [ ] Public demo post in r/nooklings (installed; post link to add)
- [x] README.md in repo root
- [ ] Text description for Devpost
- [ ] Demo video under 1 minute (optional, recommended)
- [ ] Developer feedback survey (eligible for a $200 Feedback award)
- [x] Answer key moved out of the code into the secret app setting `answerSalt` (ADR 0029)

## Risks

| Risk | Mitigation |
| --- | --- |
| Can't playtest Reddit from the cloud | Local preview (`npm run preview`) with fake data; playtests on r/nooklings_game_dev2 |
| Puzzle too hard or easy | 336 possible answers (8 lures), 5 offers; every answer simulated in the unit tests |
| Notes spoil the answer | Notes unlock after 3 offers; fixed phrases only |
