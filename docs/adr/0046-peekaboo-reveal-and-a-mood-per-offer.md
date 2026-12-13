# 0046. A peekaboo reveal, and a mood after every offer

- Status: Accepted
- Date: 2026-12-12

## Context

Hazel found the nookling turned from a dark shape into full color at the first good mark, and barely moved after that: there was no sense of coaxing it out. She compared three slower reveals and picked "both": peeks from different spots while its colors come up step by step.

## Decision

- **Peekaboo.** Each step of trust (the best offer so far, 0 to 3 in half steps) brings it up somewhere new: glowing eyes in the middle, an ear from the left, a peek from the right, then up in the middle, a little higher each step. It ducks out of sight between spots. The hole's edge cuts it off, so a side peek shows only part of it. Trust never drops, so it never goes back.
- **Out of the shadows.** It is dark in the hole: from the first heart, colors creep down from its crown, a fifth of its body per step, with a dithered edge; the rest stays a shadow with glowing eyes. Paws on the rim stay in shadow. Full color only on a win.
- **A mood per offer.** After each offer, one beat of body language for how it went next to the best before: nothing wanted, it ducks away ("…") and only its eyes come back; wrong spots, it looks around; the same, a tilt; worse, a droop and a sweat drop; warmer, a bounce with hearts; one to go, it pops up trembling with "!". It plays while you pick, so the game is not slower.
- **A line in its voice** in a speech bubble beside its head, clear of the offers-left badge, long enough to read after a glance down to the lures: 4.5 seconds plus 70 ms a letter (about 6 to 7.5 seconds, at most 8), and it makes way as soon as the next offer is sent (amended 2026-12-13, Hazel: players switch between the scene and the controls). Never over the nookling.
- Code: `client/scene.ts` (`peek`, `spotFor`, `litFor`), `game.ts` (`moodOf`, `say`). In preview, `?peek=off` shows the old reveal and `?peek=a|b` the other prototypes.

## Consequences

With reduced motion it does not duck or bounce; the face and marks still show the mood.
