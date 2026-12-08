# 0035. Today's nookling guides the first round and the rest of the day

- Status: Accepted
- Date: 2026-12-07

## Context

After the game, the result offered a gift slip, a "Join the sub" counter ("2 of 3 done"), folds, and a "Next: …" link on Home. Each piece worked, but nothing led from one to the next, the gift landed in a random spot, and the day ended without an end: players weren't sure they were done.

## Decision

Today's nookling becomes the guide for the rest of the day, one step at a time, teaching by doing.

- **Steps.** A win: open the gift, place it, name it, pick tomorrow's place, leave a tip. A miss: see your home, then the same last three. Practice posts have no place vote. The order and rules live in `shared/guide.ts` and are tested; most steps read as done from the game's own state, and placing the gift, seeing Home, skips and the finale are kept per post on the device.
- **The guide.** A slim card: the nookling, one line in its voice, a plain button when the step is somewhere else, and a quiet × to skip for now. The step count is for screen readers only. On the gift step there is no card: the gift banner, ringed, is the call to action. On phones it docks above the thumb; on the two-window layout it stands beside the target with a tail. Code: `client/buddy.ts`.
- **Point, don't tell.** The target gets a ring that breathes in pixel steps, and the rest dims for a moment. After 5 seconds without a tap, a paw bobs at the target's corner, never on its words. Nothing blocks a tap. While the guide runs, only today's gift waits; others appear after the finale. A fold already on screen opens in place, with no go button.
- **Every step pays.** The gift is a wrapped box that wiggles until tapped: the lid pops and the two keepsakes fan out. Today's keepsake drops in near the stump with a bounce and dust, already picked up in Arrange, with the breathing ring and the paw on it (other keepsakes stay quiet, framed only on hover or drag); it lifts while dragged and squashes when set down; Done, in the bubble or the yard, finishes the step. The nookling spins for its new name. A picked name or place turns soft green with a stamped "✓ Your pick". Each finished step gets a cheer, and the nookling hops.
- **The finale.** A card rises: the nookling bouncing in a burst of leaves ("You're all done!"), or peeking after a miss ("That's it for today!"); a recap of the day's steps, with any left for later faint and a tap away; a live countdown to the next nookling; Explore your home or Close. A first friend or a 3- or 7-day streak adds confetti and one line. Later visits that day show "All done for today" and the countdown, and the guide stays away.
- **Removed:** the gift slip, the "N of M done" counter, the closing line under the folds, and Home's "Next: …" link. The folds stay, so everything is still reachable without the guide.

### The first visit

A first visit opens with the two-card welcome (How to play, then Play together: a new nookling every day, tips, the sub goal), because players said it was the easiest way in. When it closes, the scene's status bar becomes the coach, in the same footprint, so the hideout and nookling stay in view: small pips, the nookling as a silhouette (it is still hiding), one line and Later in one row. The spotlight and paw coach one round by doing:

1. **Pick:** "Read my clue, then tap 3 lures in order." The field note and lures are lit; the empty spots call out 1, 2, 3 as you pick. A twist day leads with its rule in one line ("Today only: 4 spots.").
2. **Offer:** "Offer them!" on the Offer button (wide screens add the keys: 1-8 pick, Enter offers).
3. **Read:** the paw points at the offer's marks, and the line names only the marks that happened ("Keep the hearts, swap the z.") and offers left. The next lure tap ends it, and How to play counts as seen.

The coach line draws the marks it names (♥, ?, z) as the same marks the offers show, and an × closes it. The × skips all of it. Returning players never see it (twist days still reopen How to play once for them). When tips unlock, a bubble says so once, beside the tips row. Naming, Home, the sub goal and the arrival time are taught where they happen, and the welcome is reachable again behind **?**. The rules are in `shared/coach.ts`, tested.

## Consequences

- The day has a clear path and a clear end, and nothing is forced: every step can wait.
- Progress lives in local storage per post, so a second device starts the guide again (steps already done still show as done).
- Motion is pixel-stepped and short (150 to 400 ms). With reduced motion it fades instead, and countdowns tick once a minute.
