# 0043. Every offer stays in view

- Status: Accepted (wide windows and offers changed by 0044)
- Date: 2026-12-07

## Context

With the tray (ADR 0040) a phone showed only the newest offer, with "+N" for the rest. Players lost track of where they had already tried a lure, most of all on Whisper days, when every miss looks the same. Showing more rows had to keep clear of the nookling and keep the round on one screen. Hazel compared summaries (marks on the lure tiles, hints in the dish) with full histories, and picked a grid of every offer, read left to right like the dish.

## Decision

- **Rows.** Each offer is a row: its number, then one 22 px cell per spot. A cell wears its mark's color (loves, curious, ignores) with the mark tiny in its corner, so color is never the only clue. On a Whisper day "not a heart" is a plain cell with a dashed edge, and the lure stays at full strength. The newest row keeps an accent outline and still hops in.
- **Nothing folds.** Every row shows; "+N" and "N earlier offers" are gone.
- **Where they go.** Measured against `Scene.nookRect`, as before. On a scene 600 px wide or more they sit in a corner box: top left (under the badge if they would touch), then top right, in 1 and then 2 columns, until it clears the nook and stays inside the scene. Otherwise they wrap in the bar under the scene, as many rows to a line as fit. A stand-in row keeps one line from the start.
- **The badge.** In the bar it takes the free slots at the end of the first line (dots, then "N left", then without the tag). If there is no free slot, or the offers sit in the corner and the badge can't stay in the scene, it sits at the end of the status line, so it never adds a line of its own.
- **Room.** On short phones and the smallest desktop post the scene can give way down to 26% of the height. On that post (about 720 × 560) the status keeps to one line and the legend steps out while you play, so the dock, tips included, fits. On 4-spot days each spot keeps a 44 px tap: the spots sit closer and Offer gives up padding.

## Consequences

Every offer and every mark is on screen for the whole round at every size we checked (320 × 568 to 1440 × 900, Reddit's app and desktop posts, tablet), on a regular day, a Whisper day after 6 misses and a 4-spot day, with nothing over the nook and taps of at least 44 px. Only the tips fold may sit below on the smallest phone, as before. ADR 0040's folding and "+N" are replaced by this.
