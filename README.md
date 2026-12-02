# Nooklings

A cozy daily game for Reddit, built on Devvit Web for Reddit's Game of the Day Hackathon 2026.

Every day a brand-new nookling hides in the hedge. Coax it out by offering three lures in the right order. It reacts to each one: it perks up (right lure, right spot), tilts its head (right lure, wrong spot), or ignores you. Befriend it within five tries and it is ink-stamped into your Field Journal.

## How to play

1. Open today's post. Something is rustling in the hedge.
2. Pick 3 of the 6 lures (berry, acorn, bell, feather, honey, moth-lamp) and place them in the offering dish.
3. Press **Offer** and watch how the nookling reacts to each lure. More of it peeks out with every hit.
4. Befriend it within 5 tries to add it to your journal. Come back tomorrow for a new one.

## The community part

- **One nookling a day for everyone.** The whole subreddit is coaxing the same creature, and the result card shows how many people befriended it.
- **Field notes.** After you finish, leave a short note built from word tiles for the next visitor. Notes only appear once a player is stuck, and helpful ones rise to the top.
- **The growing hedge.** Lures that miss drop as seeds and stay in the hedge. It starts bare at midnight and fills up as the day goes on.
- **Crowd naming.** Early finders suggest a name for each new species under the pinned comment. The top reply at reset becomes its name on everyone's card.
- **Scores as replies.** Your spoiler-free result is shared as a reply to the post's pinned comment.
- **Streaks.** Tracked with Devvit Journeys, with flair tiers for long streaks.

## Look

A hand-printed field guide: cream paper with grain, 3 to 4 risograph-style ink colors, wobbly hand-drawn outlines, and rubber-stamp marks. Nooklings are assembled in code from an SVG parts kit (bodies, ears, tails, patterns, palettes), so every creature is original.

## Development

Requires Node 24 (see `.nvmrc`).

```bash
npm install
npm run login   # devvit login
npm run dev     # devvit playtest in the subreddit set in devvit.json
```

Set `dev.subreddit` in `devvit.json` to your own test subreddit (under 200 members for the hackathon demo).

## Status

This repo starts from Reddit's [daily game demo](https://github.com/sir-axolotl-alot/devvit-daily-game-demo) (BSD-3-Clause, see `LICENSE`), which already handles the daily scheduler, pinned score comments, Redis progress and Journeys. The template's original README is in [`docs/TEMPLATE-README.md`](docs/TEMPLATE-README.md). The word-guessing logic is being replaced with the Nooklings lure puzzle.

## Build plan (Dec 3 to Dec 8, 2026)

1. **Thu:** daily seed and lure puzzle logic; the offer-and-react loop with placeholder shapes.
2. **Fri:** SVG parts kit and creature assembler; reaction animations; paper texture and palette.
3. **Sat:** journal, result card, solve stats, pinned comment and score replies, daily post.
4. **Sun:** field notes, growing hedge, crowd naming, streaks and flair; first phone playtest.
5. **Mon:** polish only: load time, one-screen onboarding, sound, bugs; seed the demo sub.
6. **Tue:** README, under-1-minute video, developer survey; submit by 5 PM ET (deadline 6 PM PT).
