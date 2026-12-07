# 0035. Today's nookling guides the rest of the day

- Status: Accepted
- Date: 2026-12-07

## Context

After the game, the result offered a gift slip, a "Join the sub" counter ("2 of 3 done"), folds, and a "Next: …" link on Home. Each piece worked, but nothing led from one to the next, the gift landed in a random spot, and the day ended without an end: players weren't sure they were done.

## Decision

Today's nookling becomes the guide for the rest of the day, one step at a time, teaching by doing.

- **Steps.** A win: open the gift, place it, name it, pick tomorrow's place, leave a tip. A miss: see your home, then the same last three. Practice posts have no place vote. The order and rules live in `shared/guide.ts` and are tested; most steps read as done from the game's own state, and placing the gift, seeing Home, skips and the finale are kept per post on the device.
- **The guide.** A small card: leaf pips for progress (no "Step 2 of 5" text; screen readers get it), the nookling, one line in its voice, a plain button when the step is somewhere else, and a quiet Later. On phones it docks above the thumb; on the two-window layout it stands beside the target with a tail. Code: `client/buddy.ts`.
- **Point, don't tell.** The target gets a ring that breathes in pixel steps, and the rest dims for a moment. After 5 seconds without a tap, a paw bobs over the target. Nothing blocks a tap.
- **Every step pays.** The gift is a wrapped box that wiggles until tapped: the lid pops and the two keepsakes fan out. A keepsake drops into the yard with a bounce and dust, already picked up in Arrange; it lifts while dragged and squashes when set down; Done finishes the step. A name flips onto the nookling as a tag. A place pick gets a stamped check. Each finished step fills its pip with a pop and a few sparkles, and the nookling hops.
- **The finale.** The pips gather, and a card rises: the nookling bouncing in a burst of leaves ("You're all done!"), or peeking after a miss ("That's it for today!"); a recap of the day's steps, with any left for later faint and a tap away; a live countdown to the next nookling; Explore your home or Close. A first friend or a 3- or 7-day streak adds confetti and one line. Later visits that day show "All done for today" and the countdown, and the guide stays away.
- **Removed:** the gift slip, the "N of M done" counter, the closing line under the folds, and Home's "Next: …" link. The folds stay, so everything is still reachable without the guide.

## Consequences

- The day has a clear path and a clear end, and nothing is forced: every step can wait.
- Progress lives in local storage per post, so a second device starts the guide again (steps already done still show as done).
- Motion is pixel-stepped and short (150 to 400 ms). With reduced motion it fades instead, and countdowns tick once a minute.
