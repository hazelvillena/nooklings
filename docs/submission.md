# Submission

Rules: [redditgameofday2026.devpost.com/rules](https://redditgameofday2026.devpost.com/rules). Deadline **Tue Dec 8, 2026, 6 PM PT (9 PM ET)**. We aim for 5 PM ET.

## Required

| Item | Status | Notes |
| --- | --- | --- |
| Devvit Web game using Interactive Posts | Built | Runs in preview; needs a Reddit playtest |
| Text description of features | Draft below | Paste into Devpost |
| README.md in the repo root | Done | |
| App listing link `developers.reddit.com/apps/{app}` | Waiting on login | The first `npx devvit upload` creates it; see [setup](reddit-setup.md) |
| Demo post in the test subreddit | Waiting on login | The private test subreddit the CLI creates is fine (organizers confirmed); also install devvit-dev-bot there. Judges score from this link, so it must explain itself |

## Optional

| Item | Status | Notes |
| --- | --- | --- |
| Demo video under 1 minute, public on YouTube or Vimeo | Not started | Must show it running on Reddit, on a phone |
| Public code repo | Ready once the salt changes | Change `ANSWER_SALT` in `src/server/core/puzzle.ts` before making the repo public |
| Developer feedback survey | Hazel | Eligible for a $200 Feedback award |

## Judges' tips, and how we meet them

| Tip | Where |
| --- | --- |
| Intuitive onboarding, contextual hints, no walls of text | Three-line first-visit card; legend always on screen; tips unlock after 2 offers |
| Visual craft: identity, contrast, legible text, uncluttered controls, responsive feedback | One pixel font, ink on cream, coral/yellow/grey feedback; every tap reacts |
| Calibrated daily content, fair and solvable | 120 answers, 5 offers, Wordle-style feedback; tune to ~70% befriend rate in playtests |
| Minimal start screen: name, description, date, attribution, stats | Feed card: date and place, name, one-line description, visitors and % befriended |
| One clear end state with a meaningful next step | Reward card, then result with share, tip, and **Join r/…** |
| No AI slop, fits the viewport, accessible | Hand-tuned pixel art in code plus Hazel's postcards; reduced motion honored; ARIA labels |
| Reddit-y through community, not Reddit theming | Growing hedge, tips for the next visitor, scores under one pinned comment, crowd naming, join prompt |
| Daily content | New nookling, place and nook each day; two collections; streaks |

## Rules to keep in mind

- Everything in the entry and video must be ours or licensed. Hazel's sketches with third-party marks (the delivery truck, the A-Train screenshot) stay out.
- The app must stay free and playable for judges until Dec 16.
- Don't publish the app during the hackathon.

## Description draft (for Devpost)

**Nooklings** is a cozy daily creature puzzle that lives in a Reddit post.

Every day a new nookling hides somewhere new: in a hedge, a stump, a fallen log, mossy rocks or tree roots, in one of seven hand-drawn places. Offer it three lures in the right order. It answers each one: ♥ right spot, ? wrong spot, z not interested. Win its trust in five offers and it hops out to join your journal, with a rarity from common to legendary. Miss it, and it's still logged as spotted.

Every friend moves into your **home**, a little meadow where they wander about; tap one to say hi. Each place you visit leaves a keepsake there, and finding every nook in a place earns its hand-drawn postcard.

It gets better with more people. Lures a nookling ignores stay in the scene, so the hedge fills up through the day. Finishers leave a one-line tip for the next visitor, and the most-liked rise to the top. Scores go under one pinned comment, where the community also names each day's species. A streak and a Join button bring you back tomorrow.

Built with Devvit Web: a plain TypeScript client with pixel art drawn in code, a Hono server, and Redis. No game engine and no image files except the postcards; the feed card loads in about 50 KB.
