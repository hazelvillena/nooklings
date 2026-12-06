# Nooklings

**A cozy daily creature puzzle that lives in a Reddit post.** Every day a new nookling hides somewhere new. Offer it three lures in the right order, read how it reacts, and win its trust within five offers. Every friend you make moves into your Home, and the whole subreddit names each day's nookling together.

Built with Devvit Web for Reddit's [Game of the Day Hackathon 2026](https://redditgameofday2026.devpost.com/).

![Nooklings on a phone: the feed card, an offer, a new friend, Home and the result](docs/images/phone-tour.png)

## Play it

- **Test subreddit:** [r/nooklings_game_dev2](https://www.reddit.com/r/nooklings_game_dev2)
- **Demo post:** _link added at submission_
- **App listing:** [developers.reddit.com/apps/nooklings-game](https://developers.reddit.com/apps/nooklings-game)

Open the post and tap **Coax it out**. On a phone the game opens full screen; on desktop it opens in a window over the feed. A new nookling arrives every day at 00:00 UTC (7 PM in New York).

## How to play

1. **Look at today's scene.** The feed card shows the date, today's place (one of 13, from a mushroom grove to cactus flats) and two glowing eyes in a hiding spot: a hedge, a tree stump, a fallen log, mossy rocks or the roots of a big tree.
2. **Pick 3 lures in order** from the basket of 8: berry, acorn, bell, feather, honey, lamp, ribbon and pinecone. Each pick fills the next spot in the dish (1, 2, 3). Tap a spot to take its lure back out.
3. **Press Offer.** Each lure floats to the nook and the nookling reacts to it:

   | Mark | Meaning | The nookling |
   | --- | --- | --- |
   | ♥ | Right lure, right spot | hops |
   | ? | It wants this lure, but in another spot | wiggles |
   | z | Not interested at all | ducks |

4. **Deduce and try again.** You have 5 offers. Hearts stay in place for your next offer, the basket remembers what you learned (lures it didn't want fade out), and the nookling leans further out of its nook the closer you get. A daily **field note** gives one true hint, such as "It saves something sweet for last". The answer is never sent to your device until you've finished.
5. **Befriend it.** Get all three right and it hops out to join you. Its card shows its name, rarity (common, uncommon, rare or legendary), size, nature and where you found it. If you run out of offers you see what it wanted, and it's still logged as **spotted**.
6. **Share and help the sub.** Share your result as a reply under the post's pinned comment (no spoilers: just the colored marks), suggest or back a name, vote on tomorrow's place, and leave a tip for the next visitor.

The **?** button reopens the how-to card at any time, and the ♪ button mutes the sound.

### The week has a rhythm

| Day | Twist |
| --- | --- |
| Monday, Tuesday, Thursday | The classic: 8 lures, 3 spots, 5 offers |
| Wednesday Whisper | Only hearts show; everything else is a quiet ·. You get 7 offers |
| Four-spot Friday | 4 lures in 4 spots, 5 offers |
| Wild Saturday | The hard one: no field note, only the marks |
| Sunday Stumper | Only 4 offers, and the app posts the week's recap |

Every daily puzzle is solvable by careful deduction. The unit tests simulate every possible answer: a careful player always wins on normal days and on Friday, about 95% of the time on Wild Saturday, and about 9 times in 10 on Sunday and Wednesday.

## Better together

Nooklings is a single puzzle that the whole subreddit plays at once, so each visitor makes it better for the next.

- **The growing hedge.** Lures from everyone's offers stay in the scene. The nook is bare at midnight and piled with lures by evening.
- **Tips for the next visitor.** Finishers leave a short tip from fixed phrases ("The honey goes first"). A tip can only say what its writer actually saw, it stays blurred like a spoiler until you tap it, and identical tips merge into one with a like from each player.
- **One pinned comment.** Every result posts as a reply under it, so the thread reads like a conversation, and it carries a live tally of today's name and place votes.
- **The sub names it.** Reply `Name: Something` or back a favorite in the game. When the next nookling arrives, the top-voted name is locked in for everyone, credited to whoever suggested it, and shown in each player's Home.
- **The sub picks tomorrow's place** from the places not seen in the last three days.
- **A shared goal.** Each day the sub has a target number of friends. Reach it and that day's card turns gold in everyone's Home.
- **Field rank flair.** Opt in to wear your rank as user flair, from Seedling to Old Oak, and it grows with your friends.
- **Weekly recap.** Every Sunday the app posts the week's nooklings, their names, who named them and the gold days.

## Your Home and collections

- **Home** is a little meadow around a big old stump where every friend you've made wanders about. Tap one to say hi. Each place you visit leaves a keepsake there.
- **Gifts.** Every friend brings you a gift: pick one of two. It can be a keepsake for the yard (tap **Arrange** to drag it anywhere), an accessory the friend wears (a bow, halo, flower crown or leaf hat), or the next upgrade for your stump (a round window, a moss roof, a lantern...). No two homes look alike.
- **Friends:** every nookling is built from parts (8 bodies, 17 crowns, 10 patterns, 5 eye styles, 5 tails, 8 color families), so no two look alike. Legendary ones sparkle.
- **Places:** 13 places with 3 nooks each. Find all three in a place to earn its hand-drawn postcard.
- **The sub's field guide** lists every nookling the sub has named, newest first.
- **Streaks** grow with every day you befriend one and quietly restart if you miss a day.
- **Special days:** holidays bring a legendary visitor in a striped scarf, and snow falls in late December.

## Controls and accessibility

- Touch or mouse everywhere. On desktop, keys **1 to 7** (1 to 8 on Saturday) pick lures, **Backspace** takes the last one back and **Enter** offers.
- Text and marks pair shape with color (♥ ? z), so color isn't needed to play.
- `prefers-reduced-motion` is honored, sound only plays after you interact and can be muted, and every control has an accessible label.
- The layout fits phones from 320 px wide up to ultrawide desktops, and the feed card never scrolls.

![Nooklings on desktop](docs/images/desktop-play.png)

## For moderators

Install the app in your subreddit and a post appears every day at 00:00 UTC. The subreddit's **...** menu also has:

- **Nooklings: open today's post** creates or opens today's post and its pinned comment.
- **Nooklings: new practice post** makes an extra post with a random nookling that never touches streaks.
- **Nooklings: post the week's recap** posts the recap now (Sundays do it on their own).
- **Nooklings: reset my progress** (on a post) clears your own run, for testing.

## How it's built

- **Client:** plain TypeScript and canvas, built with Vite. All pixel art is drawn in code (no game engine and no image files except the postcards). The feed card loads in under 100 KB.
- **Server:** Hono on Devvit's serverless Node runtime, with Redis for state. The day's answer is computed only on the server from a seeded generator and is never sent to the client before a game ends.
- **Reddit APIs:** interactive posts with an inline feed card and an expanded game view, scheduled daily posts, comments posted as the user, user flair, subreddit menu actions and an install trigger.

## Run it locally

Node 24 (see `.nvmrc`).

```bash
npm install
npm run build:preview   # static preview with fake data in dist/web-preview
npm run preview         # local preview at http://localhost:5178/game.html
npm test                # unit tests
npm run dev             # playtest on Reddit (needs `npm run login`; see docs/reddit-setup.md)
```

## Docs

The plan, game design, architecture, design system and decision records are in [`docs/`](docs/README.md). Started from Reddit's [daily game demo](https://github.com/sir-axolotl-alot/devvit-daily-game-demo) (BSD-3-Clause, see `LICENSE`).
