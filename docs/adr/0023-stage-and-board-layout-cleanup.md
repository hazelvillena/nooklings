# 0023. Stage and board: a calmer layout, a closer camera, richer places

- Status: Accepted
- Date: 2026-12-05

## Context

Playing on Reddit (desktop fullscreen and phone), Hazel found the screens visually overwhelming: the result and Home ran three to four screens tall, the nookling was small in a wide strip of scenery, Home stacked every collection in one scroll with a green flair pill and repeated counts, a whole Tips tab sat empty most of the time, and emoji and stars crept into the UI. Places were one flat ground color with props sprinkled evenly.

## Decision

- **Two windows on every screen.** The *stage* (title bar, the scene, one status line under it) and the *board* (tabs and what you do). Phones stack them; wide windows put them side by side, fit the window, and only the board scrolls.
- **Two tabs: Play and Home.** Tips fold under your offers in Play and load when opened.
- **Play:** the field note is one quiet line; the offers log follows the dish.
- **The end screen:** a compact reward card (creature beside its name, rarity and ribbons, then field facts), the outcome, Share with a preview drawn in the game's own marks, the sub goal as one line and a bar, and "Help the sub" as three short rows. Today's numbers and the thread's comments fold into "How everyone did today".
- **Home:** the yard, then Friends, Guide and Places as three views. The rank is a plain line with a "Wear it as flair" link. Friend cards lose the FRIEND stamp; only spotted ones are marked.
- **No emoji or stars** in the UI or the flair text. The comment itself keeps Reddit's colored squares.
- **A closer camera:** `--scene-zoom` frames the nook, so the nookling is the biggest thing on screen.
- **Richer places:** soft ground tones from seeded noise (sunlit patches, shaded hollows, a clearing of light around the nook, darker edges), flower clusters in the light, shadows under props, and one small living detail per place: butterflies, fireflies, falling leaves or drifting motes.

## Consequences

- Desktop never scrolls the page; the stage always shows the place and the nookling.
- Phones 667 px tall and shorter (and Reddit's Mobile preview, about 412 x 645) scroll the Play tab a little rather than shrink the world below its minimum; the world never overlaps the board (checked by `tools/preview/screens.cjs`).
- The world and its backdrop share the same noise in world coordinates, so they meet without a seam.
