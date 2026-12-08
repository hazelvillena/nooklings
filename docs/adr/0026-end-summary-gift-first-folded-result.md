# 0026. An end summary that leads to the gift, and a result in clear groups

- Status: Accepted
- Date: 2026-12-06
- Revises: ADR 0022 (one end screen) and ADR 0024 (how Home calls for a gift)

## Context

Playtesters found the result busy: a lot of copy after the card, and no clear order of what to look at. They also asked for a moment at the end showing how they did against everyone ("x% did it today, x% at your number of offers"). And the Home tab, filled with the day's color and hopping to call for the gift, read as the selected tab while you were still on Play.

What other games do at the end of a round:

- Daily puzzles (Wordle, Connections) show one summary window with your numbers and one main button. Close it and you are back on the board.
- Cozy collectors (Animal Crossing, Neko Atsume) hand you a gift in the moment, where it lives, instead of leaving it for you to find in another tab.
- Celebration-screen guidance: name the achievement, keep one main next step, never let extras block "done", and keep the earned item somewhere you can find it later. When an action and a reward come together, show the action first, then the reward.
- Navigation guidance: the selected tab is the tinted one; a badge is a small, quiet "something new here", not a second selected state.

## Decision

- **End summary window**, once, about a second after the hop-in: kicker (NEW FRIEND / SPOTTED), the nookling, one line (offers and streak, or what it wanted), and two numbers with bars: the share of today's visitors who befriended it, and the share who did it in your number of offers (or who missed it too). This brings back a window at the finish, but as a summary that closes onto the card, not a second end screen to work through.
- **One main button.** A new friend: "Open {name}'s gift", which goes straight to Home with the gift choice open and focused. Share sits under it as a plain button, then "See your card". A miss has no gift, so Share is the main button.
- **The Home tab only gets a small dot** while a gift waits. No fill, no hop: the tabs always show where you are, and the buttons do the guiding.
- **After the gift lands**, Home shows "Back to today's card", which returns to Play on the card. The status line thanks the friend.
- **The result reads in groups**, each with one text style: (1) the field card, with icons for where it was found, its size and nature, and the day's note taped on; (2) your day: title, one short line, Share; (3) a gift slip while today's gift is unpicked; (4) "With the sub": the sub goal, then one stack of folded rows (Name it, Tomorrow's place, Leave a tip, How everyone did), each showing where it stands ("Quince leads", "72% made friends") so nothing has to be open; (5) a footer: next nookling time, Join, Visit your home.

## Consequences

- The finish is a short sequence with one main step at each beat: see it, see how you did, open the gift.
- Naming is one tap further away than before (it was open by default). Its row shows the leading name, which keeps it inviting.
- A player who closes the window still finds the gift twice: the slip under Share and the dot on Home.
