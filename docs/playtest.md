# Playtest and stress test

Run it yourself: `npm run build && npm run preview`, then `node tools/preview/playtest.cjs /tmp/playtest`.
It plays every path on a phone (390 x 844) and a desktop window (1280 x 800), stresses the edges, and saves a screenshot per step plus `report.txt`.

## Last run: 2026-12-03

| Area | What was tested | Result |
| --- | --- | --- |
| Win path | Intro, pick, undo a pick, 3 offers, Tips mid-game, reward card, Home, Places, result, share, tip, join | Works on phone and desktop. No console or page errors |
| Miss path | 5 offers without the answer, "Spotted" card, result | Works. Home tab gets the +1 badge |
| Return visit | Reload after finishing; feed card after finishing | Lands on the result; feed card says "Visit home" |
| Screens | 320 x 568, 360 x 640, 430 x 932, 768 x 1024, 1024 x 768, 1280 x 640, 1920 x 1080, 2560 x 1080 | No sideways scrolling, no buttons off screen. Only the 320 px phone scrolls, by 22 px |
| Feed card | Short, regular and tall heights at each width | Never scrolls |
| Keyboard | 1-6 to pick, Enter to offer, Tab in the reward card | Wins with keys only; focus lands on "Take it home" |
| Rapid input | 30 fast taps; 5 clicks on Offer at once | Never more than 3 spots; only 1 offer recorded |
| Reduced motion | Win with `prefers-reduced-motion` | Reward card in 1.2 s, no bobbing |
| Server errors | 500 from puzzle, offer, journal, notes; offline | Message in the status line or panel, game keeps working. Offline reads "The woods are out of reach..." |
| Slow network | 400 ms latency, 1.6 Mbps | Feed card first paint 1.06 s (75 KB); game 1.19 s (112 KB). Unthrottled first paint is about 0.85 s |

### Fixed during this run

- Past offers fell below the fold on desktop and tall phones. The world now gives up one row of height per offer, so the log stays in view.
- Tips and Home opened below a full-screen world. Off the Play tab, and once today is done, the world becomes a banner.
- Close squares were 14 px targets. They keep their look but now have a 36 px hit area (`--tap-target`).
- "Feather" was clipped on 320 px phones; the legend broke "not wanted" across lines.
- Offline errors showed the browser's wording.
- The preview's streak didn't go up after a win (preview only).

## Against the judging criteria

Scores are our own honest read, out of 5, before real players.

| Criterion | Score | Why | What would raise it |
| --- | --- | --- | --- |
| Delightful UX | 4 | One tap per lure, instant number badges, reactions that play one by one, a reward card, friends that move into your home. Three-line onboarding | Sound (a soft pop per reaction, off by default), and watching first-time players: is 5 offers the right difficulty? |
| Polish | 4.5 | One design system, square corners everywhere, the world fills any screen, no errors on any path, keyboard and reduced motion work, friendly error copy | Real-device check inside the Reddit app (iOS and Android) and the desktop modal |
| Reddit-y | 4 | Tips from earlier visitors with likes, shared results under one pinned comment, the hedge shows everyone's misses, today's stats, Join for tomorrow | Bring the comments back into the game, such as the top-voted name suggestion becoming the nookling's nickname the next day |
| Daily content | 4.5 | A new nookling every day at 7 PM ET (scheduler), 7 places x 3 hideouts, rarities, streaks, a home and a places atlas to fill | More postcards from Hazel's sketches for the 4 places without art |
