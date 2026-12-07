# 0041. Gifts you can't miss, and keepsakes that are easy to grab

- Status: Accepted
- Date: 2026-12-07

## Context

In playtests, a player closed the win window and never saw today's gift. On the end screen the only cues were an 8 px dot on the Home tab and the guide's bottom card, which is easy to dismiss. Dismissing it skipped the step, and the last window then said "You're all done!" while the gift was still wrapped. Players also found keepsakes hard to grab in Home: on a phone a keepsake is about 24 x 18 CSS px, its hit area was exactly its art box, and the Arrange button was 46 x 26 px.

## Decision

- **The gift sits where your eyes already are.** While today's gift is wrapped, a gift card leads the end screen. It's the only card there in the primary color, with a bold ink-and-accent double outline and a wrapped box that wiggles (off with reduced motion), and the whole card is one big button. The guide points at it instead of the tab. The Home tab carries a small wrapped-box badge instead of a dot. The last window says "Almost done!" and leads with "Open {name}'s gift" until it's opened.
- **Forgiving grabs.** A press on the art itself still wins. Otherwise each keepsake answers to a target at least 44 CSS px square around its middle under a finger (24 for a mouse), as WCAG 2.5.5 and 2.5.8 recommend, and where targets overlap the nearer middle wins, so a near miss still picks what you aimed at. Once a finger moves 6 px, the keepsake rides 18 px above the fingertip so the finger doesn't hide it, as in Vogel and Baudisch's "Shift". A tap without moving leaves it in place. Arrange keeps its small look but gets a 44 px hit area.

## Consequences

The gift can't be skipped by accident, but there's one more card above the reward on the end screen until it's opened; the end screen keeps that card in view rather than Share. Nearby keepsakes can't steal a direct hit, but in a crowded corner a near miss picks the closest one.
