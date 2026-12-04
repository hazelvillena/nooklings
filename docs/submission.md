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
| Intuitive onboarding, contextual hints, no walls of text | Three-line first-visit card; legend always on screen; tips unlock after 3 offers |
| Visual craft: identity, contrast, legible text, uncluttered controls, responsive feedback | One pixel font, ink on cream, coral/yellow/grey feedback; every tap reacts |
| Calibrated daily content, fair and solvable | 210 answers (7 lures), 5 offers, Wordle-style feedback; simulated: careful players always win, scores spread over offers 3 to 5. Wild Saturday is the weekly peak: 336 answers (8 lures), no field note, about 95% for careful players |
| Minimal start screen: name, description, date, attribution, stats | Feed card: date and place, name, one-line description, visitors and % befriended |
| One clear end state with a meaningful next step | Reward card, then result with share, tip, and **Join r/…** |
| No AI slop, fits the viewport, accessible | Hand-tuned pixel art in code plus Hazel's postcards; reduced motion honored; ARIA labels |
| Reddit-y through community, not Reddit theming | Growing hedge, tips for the next visitor, scores under one pinned comment, crowd naming, join prompt |
| Daily content | New nookling, place and nook each day; two collections; streaks |

## Reddit's rules for game posts, and how we comply

From Reddit's developer docs ([view modes](https://github.com/reddit/devvit-docs/blob/main/docs/capabilities/server/launch_screen_and_entry_points/view_modes_entry_points.md), [launch screen](https://github.com/reddit/devvit-docs/blob/main/docs/capabilities/server/launch_screen_and_entry_points/launch_screen_customization.md), [launch guide](https://github.com/reddit/devvit-docs/blob/main/docs/guides/launch/launch-guide.md)).

| Rule | How Nooklings complies |
| --- | --- |
| Inline (in the feed): taps and clicks only, stay inside the post, no scrolling inside the post | Feed card is one scene and one button; it never scrolls and fits short, regular and tall heights on phone and desktop |
| Expanded: only after a clear user action | Only the **Coax it out** button opens the game; nothing auto-opens or auto-closes |
| Expanded is a modal on desktop web and full screen on mobile | Layout adapts: scene on top and tools below everywhere; in wide modals the column is sized to the window and the Play controls become one toolbar row |
| Call `requestExpandedMode` from a trusted click, wrapped in try/catch, with a fallback | Done; if it fails we show a toast instead of scrolling the game inline |
| Give an exit control | The red square on the game window closes it (`exitExpandedMode`) |
| No scroll traps, zoom or pan interference; users can scroll past the post | No touch or wheel handlers that block scrolling anywhere |
| Load initial content in under 1 second | Feed card: first paint 0.85 s and loaded 0.87 s on throttled mobile (slow 4G, 4x CPU), 94 KB |
| Works across platforms with responsive design | Checked at 360, 390, 768, 820, 1000 and 1280 px wide |
| Custom launch screen; immediately understandable | Feed card with date, name, one-line description, stats; three-line onboarding |
| Audio only after interaction, with mute | No audio |
| Test as developer, moderator and regular user | To do during the Reddit playtest |

## How to submit (Hazel does this; I won't submit)

1. **Reddit setup**, once: follow [reddit-setup.md](reddit-setup.md). The first `npx devvit upload` gives the **app listing link** and the **private test subreddit**.
2. **Demo post:** in the test subreddit, install [devvit-dev-bot](https://developers.reddit.com/apps/devvit-dev-bot), create today's post from the subreddit menu, and play it once. Keep a few days of posts so judges see it's daily. Copy the post's link.
3. **Final build:** run `npx devvit upload` once more on Monday with the final code. Don't run `devvit publish`.
4. **Video (optional, recommended):** record under 1 minute on a phone playing on Reddit: feed card, one game, the reward card, Home. Upload to YouTube as **Public**.
5. **Repo (optional):** after I change `ANSWER_SALT`, make the GitHub repo public.
6. **Devpost:** on the [hackathon page](https://redditgameofday2026.devpost.com/), join if you haven't, then start a submission. Fill in the name and tagline, paste the description below, add screenshots, and give the app listing link, the demo post link, the video link and the repo link where the form asks for them. Save a draft early; it can't be edited after the deadline.
7. **Survey (optional):** fill in the developer feedback survey linked from the hackathon page for a chance at a $200 award.
8. Submit before **Tue Dec 8, 6 PM PT (9 PM ET)**.

## Rules to keep in mind

- Everything in the entry and video must be ours or licensed. Hazel's sketches with third-party marks (the delivery truck, the A-Train screenshot) stay out.
- The app must stay free and playable for judges until Dec 16.
- Don't publish the app during the hackathon.

## Description draft (for Devpost)

**Nooklings** is a cozy daily creature puzzle that lives in a Reddit post.

Every day a new nookling hides somewhere new: in a hedge, a stump, a fallen log, mossy rocks or tree roots, in one of seven hand-drawn places. Offer it three lures in the right order. It answers each one: ♥ right spot, ? wrong spot, z not interested. Win its trust in five offers and it hops out to join your journal, with a rarity from common to legendary. Miss it, and you see what it wanted, and it's still logged as spotted.

Every friend moves into your **home**, a little meadow where they wander about; tap one to say hi. Each place you visit leaves a keepsake there, and finding every nook in a place earns its hand-drawn postcard.

It gets better with more people. Lures from missed offers stay in the scene, so the hedge fills up through the day. Finishers leave a one-line tip for the next visitor, and the most-liked rise to the top. Scores go under one pinned comment, where the community also names each day's nookling: the top-voted name is locked in when the next one arrives and replaces its field name in everyone's Home. A streak and a Join button bring you back tomorrow.

Built with Devvit Web: a plain TypeScript client with pixel art drawn in code, a Hono server, and Redis. No game engine and no image files except the postcards; the feed card loads in about 50 KB.
