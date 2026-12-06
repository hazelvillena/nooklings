# 0031. A morning arrival, a guided way into the sub, and a calmer result

- Status: Accepted
- Date: 2026-12-06

## Context

The first live play on r/nooklings showed several problems:

- The nookling arrived at 00:00 UTC, which is 7 PM in New York. A daily puzzle fits the morning better.
- A first-time player couldn't find where to name the nookling. The steps with the sub sat behind closed folds, with nothing pointing to them after the gift.
- On iOS, tapping a lure scrolled the page up. Each tap rebuilt the basket buttons, so the button under the finger lost focus, and iOS web views scroll when that happens.
- Reddit's expanded post on a phone is about 393x620. There, Play ran about 110px past the screen when the tips were folded.
- On the result, the "It wanted" chips didn't line up with anything. The share preview floated beside the button.
- Shares and name suggestions from the game posted from the app's account. `runAs: 'USER'` acts for every player only once Reddit approves the app's user actions. Until then, replies come from the app's account, except when the app owner takes the action.

## Decision

- **7 AM in New York.** The puzzle day turns over at 12:00 UTC (`ARRIVAL_UTC_HOUR`). `getUtcDate()` returned the UTC date 12 hours ahead, and the scheduler runs at `0 12 * * *`. (Superseded in part by ADR 0034: the date is now 12 hours behind, so it matches the local day.)
- **Join the sub, as steps.**
  - The result's last group is now *Join the sub*: "N of 3 done", one line saying it's optional, then the steps *Name it*, *Tomorrow's place* and *Leave a tip*.
  - Each step has a box that fills with a check once it's done. With all of them done, one line closes the day and gives the next arrival time.
  - On the first visit to the result, the first step not yet done opens.
  - After a gift is picked, Home's link back reads "Next: Name X with the sub". It opens that step on Play.
- **Basket and dish buttons are kept and updated in place**, never rebuilt on a pick.
- **Short phones (height up to 700px).**
  - The scene's minimum height drops to `clamp(150px, 26dvh, 420px)`.
  - The field note's label sits inline, and the tiles, legend and tips are a little tighter.
  - Play now fits 393x620, 360x640 and 412x700 without scrolling.
- **Result layout.**
  - "It wanted, in this order" is a full-width row with one card per spot, each numbered.
  - Share stacks the preview of your comment, then the full-width button, then the link to your reply, centered.
- **Player byline.** When a reply posted "as the player" comes back from the app's account, the server edits it to add `^(from u/name via the game)`. The tallies read that byline back, so names, places, shares and quotes still credit the player. Once the app is approved, replies come from the player and get no byline.

## Consequences

- People can play with their morning coffee in the Americas.
- The social side has a clear end state, and each step can still be skipped.
- Until Reddit approves user actions for the published app, replies show the app's account with the player named under them.
