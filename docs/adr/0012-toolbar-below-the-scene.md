# 0012. Scene on top, toolbar below, on every screen

- Status: Accepted
- Date: 2026-12-03
- Supersedes: the two-column game layout in [0011](0011-responsive-desktop-and-mobile.md)

## Context

ADR 0011 put the scene on the left and the tabs and panels on the right in wide windows. Playtesting on a large desktop window showed the eye had to jump sideways between the world and the controls, the layout differed from the phone version people may already know, and it read like a dashboard rather than a game. Games usually keep the world on top and the tools in a bar underneath.

## Decision

- Every screen uses one column: scene, tabs, panel.
- In wide windows (860 px and up) the column is centered and its width is clamped by the window height, so the scene and the tools fit without scrolling.
- On the Play tab in wide windows the controls become one toolbar row: the lures on the left, then the three spots and the Offer button, with the legend underneath. It reads left to right in the order you act.

## Consequences

- Phone and desktop share the same mental model; only spacing changes.
- No sticky columns, so fewer layout edge cases in Reddit's desktop modal.
- Long Home and Places lists scroll below the scene, as on phones.
