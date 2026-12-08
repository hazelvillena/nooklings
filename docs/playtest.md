# Playtest and stress test

Run it yourself: `npm run build && npm run preview`, then `node tools/preview/playtest.cjs /tmp/playtest`.
It plays every path on a phone (390 x 844) and a desktop window (1280 x 800), stresses the edges, and saves a screenshot per step plus `report.txt`.

## Last run: 2026-12-03

| Area | What was tested | Result |
| --- | --- | --- |
| Win path | Intro, pick, undo a pick, 3 offers, Tips mid-game, reward card, Home, Places, result, share, tip, join | Works on phone and desktop. No console or page errors |
| Miss path | 5 offers without the answer, "Spotted" card, result | Works. Summary window leads with Share; no Home dot (no gift on a miss) |
| Return visit | Reload after finishing; feed card after finishing | Lands on the result; feed card says "Visit your friend" |
| Screens | 320 x 568, 360 x 640, 430 x 932, 768 x 1024, 1024 x 768, 1280 x 640, 1920 x 1080, 2560 x 1080 | No sideways scrolling, no buttons off screen. Every screen is full with no empty space under the toolbar. Only the 320 px phone scrolls, by about 70 px (seven lures wrap to two rows) |
| Feed card | Short, regular and tall heights at each width | Never scrolls |
| Keyboard | 1-6 to pick, Enter to offer, Tab in the reward card | Wins with keys only; focus lands on "Help name it" |
| Rapid input | 30 fast taps; 5 clicks on Offer at once | Never more than 3 spots; only 1 offer recorded |
| Reduced motion | Win with `prefers-reduced-motion` | Reward card in 1.2 s, no bobbing |
| Server errors | 500 from puzzle, offer, journal, notes; offline | Message in the status line or panel, game keeps working. Offline reads "The woods are out of reach..." |
| Slow network | 400 ms latency, 1.6 Mbps | Feed card first paint 1.06 s (75 KB); game 1.19 s (112 KB). Unthrottled first paint is about 0.85 s |

### Fixed during this run

- Past offers fell below the fold on desktop and tall phones. The world now gives up one row of height per offer, so the log stays in view.
- Tips and Home opened below a full-screen world. Off the Play tab, and once today is done, the world becomes a banner.
- Tall phones left empty space under the toolbar. The world now grows into all spare height on every screen (no estimated sizes), with even padding.
- Close squares were 14 px targets. They keep their look but now have a 36 px hit area (`--tap-target`).
- "Feather" was clipped on 320 px phones; the legend broke "not wanted" across lines.
- Offline errors showed the browser's wording.
- The preview's streak didn't go up after a win (preview only).

## Against the judging criteria

A stricter second read, out of 5, before real players: **Delightful UX 3.5, Polish 4, Reddit-y 3, Daily content 4.**

### Path to 5

| # | Item | Criterion | Status |
| --- | --- | --- | --- |
| 1 | Community naming: the top-voted `Name:` reply becomes the nookling's name (ADR 0014). The pinned comment already promised it | Reddit-y | Done |
| 2 | Play it inside Reddit: iOS app, Android app, desktop web modal | Polish | Needs Hazel: upload, then about an hour |
| 3 | Seventh lure so scores spread over offers 3 to 5 (ADR 0013) | Delightful UX | Done |
| 4 | One-time coaching line after the first offer, using the player's own result | Delightful UX | Done |
| 5 | Soft sounds (pick, reactions, befriend) with a mute toggle | Delightful UX | To do |
| 6 | Feed card reacts to a tap on the hideout | Delightful UX | To do |
| 7 | Identical tips merge into one, with a like from each player | Polish | Done |
| 8 | Devpost video and screenshots | Polish | Hazel records; storyboard to do |
| 9 | 320 px phones fit without scrolling | Polish | Better: basket wraps 4 + 3; still scrolls about 70 px at 320 x 568 |
| 10 | Credit the first player to befriend each day | Reddit-y | To do |
| 11 | Daily community goal with a shared reward | Reddit-y | To do |
| 12 | Yesterday's visitor, its community name and a link back, on today's result | Daily content | To do |
| 13 | Postcards for Meadow, Pine ridge, Autumn lane, Mossy ruins | Daily content | Needs Hazel's sketches |
| 14 | Weekly rhythm, such as rarer nooklings on Sundays | Daily content | To do |

### Difficulty simulation (all 120 or 210 answers)

| Lures | Careful player (best guess) | Careful player (any guess that fits) | Ignores "?" |
| --- | --- | --- | --- |
| 6 | wins 100%: 77% on offer 3, never needs offer 5 | wins 100%: 60% on 3, 20% on 4 | wins 85% |
| 7 | wins 100%: 58% on 3, 36% on 4 | wins 100%: 44% on 3, 35% on 4, 9% on 5 | wins 82% |

## Outside judging rounds (Dec 3)

Each round used a fresh reviewer who hadn't seen our notes or earlier scores, played the preview on a phone and a desktop viewport, and scored the four criteria strictly (5 = among the best entries).

| Round | UX | Polish | Reddit-y | Daily | Total | Fixed after it |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | 3.5 | 3.5 | 4 | 3 | 14 | Answer after a miss, fair hedge, result leads with the outcome, retry on errors |
| 2 | 3.5 | 3.5 | 3.5 | 4 | 14.5 | Name it in the game, nookling hops/wiggles/ducks per lure, countdown, Home and Places fixes |
| 3 | 4 | 4 | 3.5 | 4.5 | 16 | Offers play twice as fast with tap to skip, nothing covers the nook, feed card shows the name race |
| 4 | 4 | 4.5 | 3.5 | 4.5 | 16.5 | Sub goal with gold cards (ADR 0016), Share first, unique names, sorted places |
| 5 | 4 | 4 | 4 | 4 | 16 | One clear HUD (Trust removed), weekly place rotation with no repeats, two-column desktop result |
| 6 | 4 | 4.5 | 4 | 4.5 | 17 | Caption never covers the nookling, touch hover, failed-load screen, practice label |

What every reviewer still named, and what it would take:

- **The puzzle is the same every day** (UX, Daily): a weekly twist, e.g. a 4-lure Sunday or a "picky" nookling that hides one mark. Changes the rules, so it's Hazel's call.
- **The solve is single-player; tips use in-game hearts** (Reddit-y): post tips as spoiler-tagged comments ranked by upvotes.
- **Two postcards are in a different art style** (Polish): Riverbank and Paddy at dusk need redrawing to match.
- **No sound** (UX): soft sounds for a heart and a befriend, with a mute.
- **Unverified on a real device:** everything above was judged on the preview with a mock backend.
