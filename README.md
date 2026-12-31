# Nooklings

**A cozy daily creature puzzle that lives in a Reddit post.**

Every day a shy new nookling hides somewhere new. Offer it three lures in the right order, read how it reacts, and win its trust within five offers. Every friend moves into your Home and brings a gift, and the whole subreddit names each day's nookling together.

Built with Devvit Web for Reddit's [Game of the Day Hackathon 2026](https://redditgameofday2026.devpost.com/).

![Nooklings on a phone: the feed card, an offer, a new friend, Home with a gift, and the Places collection](docs/images/phone-tour.png)

## Play it

| | |
| --- | --- |
| **Subreddit** | [r/nooklings](https://www.reddit.com/r/nooklings) |
| **Play** | [Nooklings · A new shy friend hides here every day](https://www.reddit.com/r/nooklings/s/FYjXADSCPV): one post that always opens today's nookling, signed in or not |
| **App listing** | [developers.reddit.com/apps/nooklings-game](https://developers.reddit.com/apps/nooklings-game) |

Tap **Make a friend** on the post. On a phone the game opens full screen; on desktop it opens in a window over the feed. A new nookling arrives every morning at 12:00 UTC (7 AM in New York), shown in each player's own time.

## How to play

1. **A nookling is hiding** in one of 13 places, from a mushroom grove to cactus flats, behind a hedge, a stump, a fallen log, mossy rocks or tree roots. Its **field note** gives one true hint.
2. **Offer 3 lures, in order,** from a basket of 8: berry, acorn, bell, feather, honey, lamp, ribbon and pinecone.
3. **Read how it reacts** to each lure:

   | Mark | Meaning | The nookling |
   | :---: | --- | --- |
   | ♥ | Right lure, right spot | hops |
   | ? | Right lure, wrong spot | wiggles |
   | z | Not wanted | ducks |

4. **Try again.** You have 5 offers. Hearts stay in place, the basket remembers what you learned, and the nookling leans further out as you get closer.
5. **Befriend it.** It hops out and you get its card: name, rarity, size, nature and where you met. Run out of offers and you see what it wanted; it's still logged as **spotted**.

First-time players learn by playing: the hidden nookling coaches one round from a small bubble (pick, offer, read the marks). The two-page **How to play** sits behind the **?** button, and **♪** mutes the sound.

### A week with a rhythm

| Day | Twist |
| --- | --- |
| Mon, Tue, Thu | The classic: 3 spots, 5 offers |
| Wednesday Whisper | Only hearts show; everything else is a quiet ·. 7 offers |
| Four-spot Friday | 4 lures in 4 spots, 5 offers |
| Wild Saturday | The hard one: no field note |
| Sunday Stumper | Only 4 offers, and the app posts the week's recap |

Every puzzle is fair. The unit tests play every possible answer: a careful player always wins on normal days and on Friday, about 95% of the time on Saturday, and about 9 in 10 on Sunday and Wednesday.

## Better together

One puzzle, the whole sub at once, and each visitor makes it better for the next.

- **The growing hedge.** Lures from everyone's offers stay in the scene: bare when it arrives, piled high by the end of the day.
- **Tips for the next visitor.** Finishers leave a short tip from fixed phrases ("It likes shiny things"). A tip can only claim what its writer saw, it stays blurred like a spoiler, and tips open once you have 2 offers left.
- **One pinned comment.** Results post as replies under it as spoiler-free colored marks, with a live tally of today's votes.
- **The sub names it.** Suggest a name or back one. When the next nookling arrives, the favorite is locked in for everyone and credited to whoever suggested it.
- **The sub picks tomorrow's place** from those not seen in the last three days.
- **A shared goal.** Every friend counts toward the sub's daily goal. Reach it and that day's card turns gold in everyone's Home.
- **Field rank flair.** Wear your rank as user flair, from Seedling to Old Oak.

## A cast of fifty

Fifty hand-designed nooklings, one a day: a tiny sprout who naps in teacups, a one-eyed ghost with a cold blue flame, a horned loaf with glowing eyes, a snail who carries its house, a legendary star. Each has its own face, size and nature.

## 150 worlds to come

From January 26, 2027, each day opens a world of its own: a kelp forest, a snow globe town, the inside of a tulip, each with an animal nookling who lives there. See them all in the [art library](docs/library.md).

## Home

- **Your yard.** A meadow around a big old stump where every friend wanders about. Tap one to say hi. New players find three welcome nooklings there, each with a gift out, who make room as real friends move in.
- **Gifts.** Each friend brings a gift: pick one of two. A keepsake for the yard, an accessory it wears (a bow, halo, flower crown or leaf hat), or the next upgrade for your stump (a round window, a moss roof, a lantern...). The small **Arrange** tag in the yard's corner lets you drag keepsakes anywhere.
- **Friends, Names and Places.** Your friend cards; every nookling the sub has named; and 13 places with 3 nooks each, where finding all three earns the place's painted postcard.
- **Streaks** grow with every friend and quietly restart after a missed day.
- **Special days** bring a legendary visitor in a striped scarf, and snow falls in late December.

![Nooklings on desktop](docs/images/desktop-play.png)

## Controls and accessibility

- Touch or mouse everywhere. On a keyboard, **1** to **8** pick lures, **Backspace** takes the last one back and **Enter** offers.
- Marks pair shape with color (♥ ? z), so color is never needed to play.
- Reduced motion is honored, sound only plays after you interact, and every control has a label.
- Fits phones from 320 px wide to ultrawide desktops; the feed card never scrolls.

## For moderators

Install the app and a post appears every day at 12:00 UTC (and one right away). The subreddit's **...** menu adds:

- **Nooklings: open today's post** creates or opens today's post and its pinned comment.
- **Nooklings: new practice post** makes an extra post with a random nookling that never touches streaks.
- **Nooklings: post the week's recap** posts the recap now (Sundays do it on their own).
- **Nooklings: reset my progress** (on a post) clears your own run, for testing.
- **Nooklings: start over as a new player** (on a post) also clears your own Home, so you see the game as a first-time player does.

## How it's built

- **Client:** plain TypeScript and canvas, built with Vite. Every creature, place, lure and icon is pixel art drawn in code; the only image files are the postcards. No game engine, and the feed card loads in under 100 KB.
- **Server:** Hono on Devvit's serverless Node runtime, with Redis for state.
- **A secret answer.** Each day's answer comes from the date and a secret app setting (`answerSalt`), only on the server, and is sent to a player only once their game is over.
- **Reddit:** interactive posts with an inline feed card and an expanded game, scheduled daily posts, game replies under one pinned comment (posted by the app with a "from u/player via the game" byline), user flair, menu actions and an install trigger.

## Run it locally

Node 24 (see `.nvmrc`).

```bash
npm install
npm run build && npm run preview   # local preview with fake data at http://localhost:5178/game.html
NEW_SUB=1 npm run preview          # the same, as a brand-new sub sees it
npm test                           # unit tests
npm run dev                        # playtest on Reddit (see docs/reddit-setup.md)
```

On a new install, set the answer key once with `npx devvit settings set answerSalt` and a long random value. Until then the game answers 503.

## Docs

Game design, architecture, the design system, the [art library](docs/library.md) and every decision record live in [`docs/`](docs/README.md). Started from Reddit's [daily game demo](https://github.com/sir-axolotl-alot/devvit-daily-game-demo) (BSD-3-Clause, see `LICENSE`).
