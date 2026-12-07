# 0040. The tray keeps the nookling in view

- Status: Accepted
- Date: 2026-12-07

## Context

On a phone, after two or three offers the page scrolled and the scene left the screen, so you chose lures without seeing how the nookling reacted. Hazel compared layouts on a canvas (peek strip, split screen, one-screen board, tray, marks under the nookling) and picked the tray, then tried it on more days and sizes.

## Decision

While you play (Play tab, round not finished), the screen fits the window.

- **The tray.** The board becomes a tray along the bottom: tabs, clue, lures, dish and Offer. The scene takes the room the tray leaves, at least 30% of the height. Everything you need to play is on screen at once: scene, offers, status, field note, every lure, dish and Offer. Only the tips fold may sit below; the tray scrolls for it and the dish row stays pinned at its bottom.
- **Short phones (700px tall or less).** If it doesn't fit, in this order: the scene shrinks (still centred on the nook), the legend hides while you play, the spacing tightens. Lure tiles stay at least 44px tall and the text keeps its size. The field note and lure rows never hide, and nothing scrolls the tray for you: the coach points at the tips without moving it.
- **Wide windows.** The scene runs across the window and the tray docks under it, lures on the left and the clue and dish on the right, at most about half the window.
- **Your offers.** (Superseded by ADR 0043: every offer now shows, nothing folds.) The history moved into the scene's top-left corner as a small box. It is placed by measurement, never by guess: the scene reports where the nook is (`Scene.nookRect`: the hole, its rim, the nookling fully out and its reaction bubble), the box drops below the badge if they would touch, and the oldest rows fold into one "N earlier offers" line until the box clears the nook. The newest row always shows. If even one row would cover the nook (every phone today, since the scene zooms in on the nook), the badge and the newest row sit in a slim bar under the scene instead, with "+N" for the earlier rows; tapping it opens them all in the bar ("Less" folds them). On a tablet or desktop, opened rows stop above the nook and scroll. The bar stays on one line: if the badge doesn't fit, it shows the offers left as "N left", then drops the twist tag. Showing the bar shrinks the scene, so the badge is checked again against where the nook ends up. Before the first offer a hidden stand-in row asks the same question, so the badge doesn't move after the first offer.
- **A small jump.** Each new row hops in and the box rings once (`--duration-ring`), so the eye goes there. Reduced motion turns both off.
- **Before and after.** The result, Home and the finale keep the earlier layout: phones stack, wide windows put the two side by side. The win's hop plays in the scene, then the tray steps aside for the reward card.

## Consequences

The nookling and your marks stay on screen for the whole round on every size we checked (320×568 to 1440×900, Reddit's short expanded post at 390×620, tablet portrait). The first-visit coach and the tips nudge ring the same elements in their new places. Each size was rendered mid-round, with and without the coach and on each kind of day, and measured: no box over the nook, the badge or the screen edge, nothing needed below the fold.
