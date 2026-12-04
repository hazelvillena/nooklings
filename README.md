# Nooklings

**A cozy daily creature puzzle for Reddit.** Every day a new nookling hides somewhere new: a hedge, a stump, a log, mossy rocks or tree roots, in one of 7 places. Offer it 3 lures in the right order, read its reactions, and befriend it within 5 tries. Lures from missed offers stay in the hedge for everyone, and you can leave a note for the next visitor.

Built on Devvit Web for Reddit's Game of the Day Hackathon 2026.

## How to play

1. Pick 3 of 7 lures: berry, acorn, bell, feather, honey, lamp, ribbon.
2. Press **Offer**. For each lure the nookling shows:
   - ♥ loves it in that spot
   - ? wants it, but in another spot
   - z isn't interested
3. Every heart brings it further out and fills your Trust meter. Get all three right within 5 offers to befriend it.
4. Get its card (name, rarity, field facts) for your journal. Missed it? It's still logged as *spotted*.
5. Friends move into your Home and wander about. Every place you visit leaves a keepsake there and a postcard to earn: find all 3 nooks in a place.
6. Share your result to the comments, leave a tip, and suggest a name: the top-voted one becomes the nookling's name for everyone. A new nookling arrives at 00:00 UTC.
7. Some days change a rule: Sunday Stumper (4 offers), Wednesday Whisper (only hearts show, 6 offers), Four-spot Friday (4 lures in 4 spots), and Wild Saturday, the hard one (a pinecone makes 8 lures, and no field note).

## Why it's fun together

- **The growing hedge:** lures from everyone's missed offers pile up in the scene, bare at midnight, full by evening.
- **Field notes:** one note per finisher, from fixed phrases. Unlocks for others after 3 offers; likes rank them.
- **One pinned comment:** results are posted as your reply, and the thread names each day's species.
- **Home and streaks:** a new friend moves in every day you win.

## Run it

Node 24 (see `.nvmrc`).

```bash
npm install
npm run build:preview   # static preview with fake data in dist/web-preview
npm run preview         # local preview at http://localhost:5178/game.html
npm run dev             # playtest on Reddit (needs `npm run login`; see docs/reddit-setup.md)
npm test                # unit tests
```

## Docs

Plan, game design, UX audit, architecture, design system and decision records live in [`docs/`](docs/README.md). Started from Reddit's [daily game demo](https://github.com/sir-axolotl-alot/devvit-daily-game-demo) (BSD-3-Clause, see `LICENSE`).
