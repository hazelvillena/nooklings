# 0027. A calmer Home, a yard that fills any window, and the sub goal along the way

- Status: Accepted
- Date: 2026-12-06

## Context

Playtesting Home on a phone and in a tall window showed four problems:

- The gift choice was a big yellow panel with large art. It competed with everything else and still didn't read as "new".
- The stats under the tabs (friends, spotted, streak) were boxed and large. The rank line jumped around when you toggled flair.
- In the big window the yard was drawn at a fixed 200 x 128 and centered, so a tall window showed bands of empty grass above and below it.
- "Gold cards are days the sub hit its goal together" was a rule you read about later in Home, cut off from the moment you helped. The Guide tab's name and copy didn't say what it held. On Places, the "Greetings from..." label covered the postcard, and the Hedge / Stump / Rocks tags were the names of hiding spots that players never use.

## Decision

- **Gift alert.** The gift choice is a slim alert: the day's accent outline (like the special-day note), a pinging dot, "A gift for your yard", and two compact choices with small art. It nudges twice when it appears, then waits. Reduced motion turns both off.
- **Quiet stats.** Friends, spotted and day streak sit in one thin strip with tiny icons. The rank row has a small rosette, the title, a bar to the next rank and "N more to X". Flair messages go to the yard caption, so the row never changes shape.
- **Adaptive yard.** With `--home-fit: fill`, the yard canvas fills its frame at any shape. The whole yard stays visible at the largest scale that fits, and the meadow carries on around it with the day-scene backdrop (more grass, props, the path winding on). Friends wander out into the extra space. Keepsakes stay inside the yard's own area, where they are saved.
- **The sub goal along the way.** One mark, a tiny gold card, wherever the goal comes up. The feed card says "gold card for all". The end summary shows your part ("+1 for the sub: 30/60 friends today"). The result shows the bar, and today's reward card turns gold once the goal is met. Home keeps a one-line legend instead of a paragraph.
- **A quiet yard.** Arrange is a small tag in the yard's top-right corner, not a panel or a row of controls, and "N friends live here" is one muted, centered line below the yard.
- **Names, not Guide.** The tab is called Names. One line explains it ("Each day, players name the nookling in the comments. The top-voted name sticks and lands here."), and the top namers are small chips.
- **Places.** No label over the postcard: the gold frame and the Explored stamp are enough. Three small squares show the nooks found ("1 of 3 nooks"), and the hiding-spot names appear only on hover. A place you haven't visited shows a faded preview behind a question mark. Cards sit slightly askew, like postcards pinned to a board.

## Consequences

- Home reads in order: the gift, if there is one, then the yard, then your collection.
- The yard looks the same on every screen shape, with no fixed sizes in CSS.
- The goal is something you watch your win move, which ties the daily loop to the sub.
