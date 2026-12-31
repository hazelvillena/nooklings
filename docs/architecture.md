# Architecture

Devvit Web app: a plain TypeScript client in Reddit's iframe and a Hono server in Devvit's serverless runtime, with Redis for state. No game engine, no image files: all art is drawn in code.

The iPhone and Android app in `mobile/` is this same client with an offline engine in place of the server ([ADR 0050](adr/0050-a-standalone-app-from-the-same-game.md)).

## Code map

```text
src/
  shared/              Pure code used by client and server
    nooklings.ts       Barrel: import shared code from here
    rules.ts           Lures, reactions, offer scoring, note phrases
    day.ts             Daily content engine: seed -> nookling + place + hiding spot
    palettes.ts        Creature parts, body colors, places, hiding spots, props
    random.ts          Seeded randomness (FNV-1a + mulberry32)
    api.ts             Request/response types, share grid
    worlds.ts          The 150 worlds: lineup, special days, start date (ADR 0049)
    worldList.ts       Their names, lore, colors and nooklings (written by the bake)
    atlas.ts           Places collection: visits, nooks found, discoveries
  server/
    index.ts           Hono app: /api, /internal (menus, triggers)
    core/puzzle.ts     The secret answer: seed + the answerSalt secret setting
    core/secret.ts     Loads answerSalt once; the game answers 503 until it is set
    core/post.ts       Creating daily/practice posts and the pinned comment
    core/naming.ts     Crowd names, place votes and the pinned-comment tally
    core/store.ts      Every Redis key and read/write
    routes/api.ts      Game API
    routes/menu.ts     Moderator menu actions
    routes/triggers.ts Scheduler and install triggers
    routes/journeys.ts Devvit Journeys transport
  client/
    splash.*           Feed card (inline view)
    game.*             Expanded game
    world.ts           Paints a day's world: ground, water, props, hiding spot
    home.ts            Home scene: befriended nooklings wander, tap to say hi
    atlas.ts           Renders the places atlas (postcards)
    worlds/            The animal nooklings' painters, and loading world pictures
    postcards.ts       Hazel's postcard art, inlined into a lazy chunk
    assets/postcards/  Postcard WebP files
    scene.ts           Animated pixel scene at device resolution (world, creature, reactions)
    pixels.ts          Pixel grids: nooklings, lures (12x12), outlines
    decor.ts           Gifts: keepsakes, accessories and stump upgrades
    host.ts            Everything the game asks of Reddit; the app swaps this file
    solo.ts            The app's own words where Reddit's don't apply
    icons.ts           Small pixel icons (facts, rank, onboarding)
    journeys.ts        Analytics events
    design/            Design system: tokens, components, theme, motion, dom, sound
tools/preview/         Local preview server + headless screenshot driver
mobile/                The iPhone and Android app (docs/app/release.md)
  src/local-game.ts    The offline engine: puzzle, save, home, names, places
  src/host.ts          The phone's share sheet, reminders and links, in place of src/client/host.ts
  android/, ios/       Native projects (Capacitor)
  art/                 Draws icons, splash screens and store pictures
```

## Data flow

1. The scheduler (`0 12 * * *` UTC; the puzzle day turns over at 12:00 UTC, see `getUtcDate` and ADR 0031) calls `/internal/triggers/daily-post`, which creates the post with seed = date and a pinned, distinguished comment. On Sundays it first posts a text recap of the past week (`postWeeklyRecap`) and links it from the pinned comment.
2. The client fetches `GET /api/puzzle` and draws the day from the seed (`generateDay`).
3. `POST /api/offer` scores against `getAnswer(seed)` on the server. Only reactions go back.
4. Lures from missed offers increment the hedge; a lost game gets the answer back; finishing updates stats, journal and streak.

## API

| Method | Path | Purpose |
| --- | --- | --- |
| GET | /api/puzzle | Seed, date, my game, stats, hedge, streak, subreddit, joined |
| POST | /api/name | `{ name }` -> posts `Name: X` as the player's reply under the pinned comment, once a day |
| POST | /api/place | `{ place }` -> counts as a vote for that place (no comment), once a day |
| POST | /api/offer | `{ offer: Lure[3] }` -> reactions, game, stats, hedge |
| GET | /api/notes | Top tips (locked until 2 offers are left): in-game likes plus upvoted tip comments |
| POST | /api/notes | Leave a tip `{ template, lure?, slot? }` (after finishing); also posted as a spoiler comment |
| POST | /api/notes/:id/like | Like a note once |
| DELETE | /api/notes/:id/like | Take back a like on a tip |
| GET | /api/journal | My journal: every day played, befriended or spotted (the atlas is derived from it), plus `guide`: every nookling the sub has named, `flair` (whether you wear your field rank) and `yard` (the gift each friend brought and where it stands) |
| POST | /api/gift | `{seed, gift, x, y}`: keep one of the two gifts a befriended friend brought (once per friend) |
| POST | /api/yard | `{moves: {seed: {x, y}}}`: save where keepsakes stand after arranging |
| POST | /api/flair | `{on}`: wear or take off your field rank as user flair in this sub (set by the app; refreshed after each new friend) |
| POST | /api/share-score | Post my result as a reply to the pinned comment |
| POST | /api/subscribe | Join the subreddit (as the user, after a button press) |

## Redis keys

All in `src/server/core/store.ts` (`keys`) and `core/post.ts`: `nk:game:{post}:{user}`, `nk:stats:{post}`, `nk:hedge:{post}`, `nk:notes:{post}` (sorted set by likes), `nk:note-bodies:{post}`, `nk:note-likes:{post}:{note}`, `nk:journal:{user}`, `nk:streak:{user}`, `nk:joined:{subreddit}:{user}`, `nk:seed:{post}`, `nk:date:{post}`, `nk:root-comment:{post}`, `nk:daily-post:{date}`, `nk:named:{post}:{user}`, `nk:goal:{post}`, `nk:place-choices:{post}`, `nk:placed:{post}:{user}`, `nk:gold-days` (seeds that reached the sub goal), `nk:names` (locked names by seed), `nk:name-live:{post}` (2-minute cache), `nk:tally-lock:{post}` (one pinned-comment tally edit a minute), `nk:recap:{date}` (the Sunday recap's link), `nk:flair:{user}` (set while you wear your field rank), `nk:yard:{user}` (gift and position per friend).

## Commands

| Command | What it does |
| --- | --- |
| `npm run dev` | Devvit playtest in the subreddit set in devvit.json |
| `npm run build` | Build client and server |
| `npm run preview` | Local preview with fake data at http://localhost:5178/game.html |
| `node tools/preview/drive.mjs /tmp/shots` | Headless playthrough screenshots at 2x (preview must be running) |
| `node tools/preview/drive.mjs /tmp/places --places` | One scene screenshot per place |
| `node tools/preview/in-reddit/shoot.cjs /tmp/in-reddit` | Storyboard of the game in a schematic Reddit feed, phone and desktop |
| `node tools/worlds/bake.mjs` | Redraw the 150 worlds into `public/worlds` and rewrite `src/shared/worldList.ts` |
| `npm test` | Unit tests |
| `npm run type-check` / `npm run lint` | Types and lint |

## Previews outside Reddit

`tools/preview/mock-api.ts` is a fake, in-memory API shared by two previews:

- `npm run preview`: Node server serving `dist/client` at http://localhost:5178.
- `npm run build:preview`: a static build in `dist/web-preview` where `preview-mock.js` answers `/api/*` inside the page, with a small toolbar (Next day, Replay, Feed card). The day is set with the URL hash, e.g. `#2026-12-05`.

The preview's answer is NOT the real one (the real answer is salted on the server).
