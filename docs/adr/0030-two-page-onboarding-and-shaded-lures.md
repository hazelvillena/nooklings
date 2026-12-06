# 0030. Two-page onboarding, and shaded lures

- Status: Accepted
- Date: 2026-12-06

## Context

The first-visit card taught the puzzle but none of what makes Nooklings social: tips from earlier visitors, naming the nookling, the sub goal, gifts in Home and tomorrow's arrival. Players found these late or not at all. In the card itself, each row sized its own picture, so pictures and text started on different edges. The 12x10 lure sprites were flat next to the scenes and creatures.

## Decision

- **Two short pages.** *How to play* keeps the day's twist on top and three rules (a nookling is hiding; offer 3 lures, in order; read how it reacts). *Play together* has one line each, with a small pixel icon, for tips (which open with 2 offers left, named for the day), naming, the sub goal, Home and gifts, and the arrival time on the player's clock. One main button reads Next, then Let's go, with Back and two page dots. The **?** button reopens it on page one.
- **One picture column.** The rules share one grid column (CSS subgrid), so every picture is the same width and every line of text starts on the same edge, centered on its picture.
- **Shaded lures.** Each lure is a 10x10 drawing in a 12x12 grid: three tones lit from the top left, a glint, and one detail of its own (cherries with a leaf, a textured acorn cap, a bow on the bell, a gingham honey lid, a lit lantern).

## Consequences

- New players meet the community features before they play, in five short lines instead of a wall of text.
- Lure canvases are 2 art pixels taller, so lure buttons grew a little; the layout checks still pass at every size.
- Onboarding copy changes in one place, `#intro` in `game.html`, plus `showIntro()` for the day-specific parts.
