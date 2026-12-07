# Submission

Rules: [redditgameofday2026.devpost.com/rules](https://redditgameofday2026.devpost.com/rules). Deadline **Tue Dec 8, 2026, 6 PM PT (9 PM ET)**. We aim for 5 PM ET.

## Required

| Item | Status | Notes |
| --- | --- | --- |
| Devvit Web game using Interactive Posts | Built | Installed on r/nooklings |
| Text description of features | Draft below | Paste into Devpost |
| README.md in the repo root | Done | Links point at r/nooklings |
| App listing link | Done | [developers.reddit.com/apps/nooklings-game](https://developers.reddit.com/apps/nooklings-game) |
| Demo post | Live | The one link: https://www.reddit.com/r/nooklings/s/FYjXADSCPV, the evergreen post "Nooklings · A new shy friend hides here every day" (ADR 0036). It always plays today's nookling and works logged out (ADR 0037). Use it everywhere; practice posts are for testing only. Also install devvit-dev-bot there |

## Optional

| Item | Status | Notes |
| --- | --- | --- |
| Demo video under 1 minute, public on YouTube or Vimeo | Script ready: [demo-video.md](demo-video.md) | Must show it running on Reddit, on a phone |
| Public code repo | Ready once the secret is set | The answer key now lives in the app's secret setting `answerSalt` (ADR 0029), not in the code. The old key in git history no longer matches any answer once a new secret is set, so the repo can be shared |
| Developer feedback survey | Hazel | Eligible for a $200 Feedback award |

## Judges' tips, and how we meet them

| Tip | Where |
| --- | --- |
| Intuitive onboarding, contextual hints, no walls of text | Two short pages on the first visit (the rules, then how the sub plays together); legend always on screen; a one-time hint after the first offer; tips unlock with 2 offers left |
| Visual craft: identity, contrast, legible text, uncluttered controls, responsive feedback | One pixel font, ink on cream, coral/yellow/grey feedback; every tap reacts |
| Calibrated daily content, fair and solvable | 336 answers (8 lures), 5 offers and a daily field note, Wordle-style feedback; simulated: careful players win 96% of days, most in 3 or 4 offers. Wild Saturday is the weekly peak: no field note, about 95% for careful players |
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
| Expanded: only after a clear user action | Only the **Make a friend** button opens the game; nothing auto-opens or auto-closes |
| Expanded is a modal on desktop web and full screen on mobile | Layout adapts: scene on top and tools below everywhere; in wide modals the column is sized to the window and the Play controls become one toolbar row |
| Call `requestExpandedMode` from a trusted click, wrapped in try/catch, with a fallback | Done; if it fails we show a toast instead of scrolling the game inline |
| Give an exit control | The red square on the game window closes it (`exitExpandedMode`) |
| No scroll traps, zoom or pan interference; users can scroll past the post | No touch or wheel handlers that block scrolling anywhere |
| Load initial content in under 1 second | Feed card: first paint 0.85 s and loaded 0.87 s on throttled mobile (slow 4G, 4x CPU), 94 KB |
| Works across platforms with responsive design | Checked at 360, 390, 768, 820, 1000 and 1280 px wide |
| Custom launch screen; immediately understandable | Feed card with date, name, one-line description, stats; two-page onboarding |
| Audio only after interaction, with mute | Soft synth sounds start only after a tap; the ♪ button mutes |
| Test as developer, moderator and regular user | To do during the Reddit playtest |

## How to submit (Hazel does this; I won't submit)

1. **Reddit setup**, once: follow [reddit-setup.md](reddit-setup.md). The first `npx devvit upload` gives the **app listing link** and the **private test subreddit**.
2. **Demo post:** in r/nooklings (public), install [devvit-dev-bot](https://developers.reddit.com/apps/devvit-dev-bot), create today's post from the subreddit menu, and play it once. Keep a few days of posts so judges see it's daily. Copy the post's link.
3. **Final build:** run `npx devvit upload` once more on Monday with the final code. Don't run `devvit publish`.
4. **Video (optional, recommended):** record under 1 minute on a phone playing on Reddit: feed card, one game, the reward card, Home. Upload to YouTube as **Public**.
5. **Repo (optional):** the answer key is a Devvit secret setting (`npx devvit settings set answerSalt`), so the public repo doesn't reveal answers. Share the link once the secret is set.
6. **Devpost:** on the [hackathon page](https://redditgameofday2026.devpost.com/), join if you haven't, then start a submission. Fill in the name and tagline, paste the description below, add screenshots, and give the app listing link, the demo post link, the video link and the repo link where the form asks for them. Save a draft early; it can't be edited after the deadline.
7. **Survey (optional):** fill in the developer feedback survey linked from the hackathon page for a chance at a $200 award.
8. Submit before **Tue Dec 8, 6 PM PT (9 PM ET)**.

## Rules to keep in mind

- Everything in the entry and video must be ours or licensed. Hazel's sketches with third-party marks (the delivery truck, the A-Train screenshot) stay out.
- The app must stay free and playable for judges until Dec 16.
- Don't publish the app during the hackathon.

## Devpost form, ready to paste

**Name:** Nooklings

**Tagline (elevator pitch):** A cozy daily creature puzzle: offer 3 lures in the right order, read the reactions, and befriend today's nookling. Then the whole sub names it.

**Built with:** devvit, devvit-web, typescript, canvas, vite, hono, redis, node.js

**Try it out links:** the demo post, the app listing, and the GitHub repo if it's public.

### About the project

#### Inspiration

We wanted a daily puzzle that feels like a small, kind ritual instead of a test: a quiet minute with a shy creature that only trusts you if you pay attention. And we wanted the subreddit to feel like a village that shares the same creature every day, not a list of strangers comparing scores.

#### What it does

Every day a new nookling hides somewhere new: a hedge, a stump, a fallen log, mossy rocks or tree roots, in one of 13 hand-drawn places. You offer it three of eight lures (berry, acorn, bell, feather, honey, lamp, ribbon, pinecone) in order, and it reacts to each one: ♥ right lure in the right spot, ? right lure in the wrong spot, z not interested. It hops, wiggles or ducks with each reaction and leans further out of its nook as you get closer. Win its trust within five offers and it joins your journal with a name, a rarity from common to legendary, and field facts. Miss it, and you see what it wanted, and it's still logged as spotted.

Every friend moves into your **Home**, a little meadow where they wander about. Each place you visit leaves a keepsake there, and finding all three nooks in a place earns its postcard.

The week has a rhythm: Wednesday Whisper shows only hearts, Four-spot Friday asks for four lures, Wild Saturday takes away the hint, and Sunday Stumper gives only four offers.

**It gets better with more people.**
- Lures from everyone's offers stay in the scene, so the hedge fills up through the day.
- Finishers leave honest tips for the next visitor (a tip can only claim what its writer saw), blurred like a spoiler until tapped.
- Results go under one pinned comment as spoiler-free colored marks.
- The sub names each day's nookling: the top-voted `Name:` reply is locked in when the next one arrives and credited to whoever suggested it.
- The sub votes on where tomorrow's nookling hides, shares a daily friends goal that turns everyone's card gold, and can wear a field rank as user flair. Every Sunday the app posts a recap of the week's names and namers.

#### How we built it

Devvit Web, with an inline feed card and an expanded game view. The client is plain TypeScript and canvas built with Vite, and every creature, place and lure is pixel art drawn in code: no game engine, and no image files except the postcards. The feed card loads in under 100 KB. The server is Hono on Devvit's Node runtime with Redis. Each day's answer comes from a seeded generator on the server and is never sent to the client until that player's game is over. A scheduler posts each day's nookling at 12:00 UTC (7 AM in New York), and menu actions let moderators create posts and recaps.

#### Challenges we ran into

Making a Mastermind-style puzzle feel fair and cozy. We simulated every possible answer to tune the number of lures and offers, so a careful player always wins on a normal day and scores spread across offers 3 to 5. Fitting a full game in a Reddit feed card, a desktop modal and a 320 px phone without any scrolling inside the post took a lot of layout passes.

#### Accomplishments that we're proud of

The nookling itself: it reacts to every lure, and you can see yourself getting closer. And the social loop: the hedge, tips and naming mean today's nookling belongs to the sub, not just to you.

#### What we learned

Small rule twists (fewer offers, hidden marks, a fourth spot) keep a daily puzzle fresh more than new content does. Community features work best when they live in Reddit's own comments and votes.

#### What's next for Nooklings

Postcards for every place, rarer visitors on special days, and more ways for a sub to shape its own field guide.
