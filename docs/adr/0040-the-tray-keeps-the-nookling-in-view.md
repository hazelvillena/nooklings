# 0040. The tray keeps the nookling in view

- Status: Accepted
- Date: 2026-12-07

## Context

On a phone, after two or three offers the page scrolled and the scene left the screen, so you chose lures without seeing how the nookling reacted. Hazel compared layouts on a canvas (peek strip, split screen, one-screen board, tray, marks under the nookling) and picked the tray, then tried it on more days and sizes.

## Decision

While you play (Play tab, round not finished), the screen fits the window.

- **The tray.** The board becomes a tray along the bottom: tabs, clue, lures, dish and Offer. The scene takes the room the tray leaves, with a minimum height. If the tray has more than fits (tips open on a short screen), it scrolls inside itself and the dish row stays pinned at its bottom, so Offer is always on screen.
- **Wide windows.** The scene runs across the window and the tray docks under it, lures on the left and the clue and dish on the right, at most about half the window.
- **Your offers.** The history moved into the scene's top-left corner as a small box. It is placed by measurement, never by guess: the scene reports where the nook is (`Scene.nookRect`: the hole, its rim, the nookling fully out and its reaction bubble), the box drops below the badge if they would touch, and the oldest rows fold into one "N earlier offers" line until the box clears the nook. The newest row always shows. If even one row would cover the nook (every phone today, since the scene zooms in on the nook), the badge and the newest row sit in a slim bar under the scene instead, with "+N" for the earlier rows. Before the first offer a hidden stand-in row asks the same question, so the badge doesn't move after the first offer.
- **A small jump.** Each new row hops in and the box rings once, so the eye goes there. Reduced motion turns both off.
- **Before and after.** The result, Home and the finale keep the earlier layout: phones stack, wide windows put the two side by side. The win's hop plays in the scene, then the tray steps aside for the reward card.

## Consequences

The nookling and your marks stay on screen for the whole round on every size we checked (320×568 to 1440×900, Reddit's short expanded post at 390×620, tablet portrait). The first-visit coach and the tips nudge ring the same elements in their new places. Each size was rendered mid-round and measured: no box over the nook, the badge or the screen edge.
