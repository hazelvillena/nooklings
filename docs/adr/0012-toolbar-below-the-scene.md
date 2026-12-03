# 0012. Scene on top, toolbar below, on every screen

- Status: Accepted
- Date: 2026-12-03
- Supersedes: the two-column game layout in [0011](0011-responsive-desktop-and-mobile.md)

## Context

ADR 0011 put the scene on the left and the tabs and panels on the right in wide windows. Playtesting on a large desktop window showed the eye had to jump sideways between the world and the controls, the layout differed from the phone version people may already know, and it read like a dashboard rather than a game. Games usually keep the world on top and the tools in a bar underneath.

## Decision

- Every screen uses one column: scene, tabs, panel.
- In wide windows (860 px and up) the world is the screen: it spans the window's width and takes all the height the toolbar leaves. The 200 x 128 art keeps its proportions and stays centered; the place carries on to the left and right (`buildSide` in `world.ts`: grass, river, paddies, wires and props, never a hideout or path), so there are no bars or empty margins.
- The status line and the trust and offers meters share one row under the world, to give the world more height.
- On the Play tab in wide windows the controls become one toolbar row: the lures on the left, then the three spots and the Offer button, with the legend underneath. It reads left to right in the order you act.

- Phones use the same idea: the world grows into spare height, cropping a little off each side (`--scene-fit: cover`), never the hideout.
- The big world is for playing. Each past offer takes one row of height back from it, and on Tips, Home or the finished result it steps back to a banner, so what you opened is in view.

## Consequences

- Phone and desktop share the same mental model; only spacing changes.
- No sticky columns, so fewer layout edge cases in Reddit's desktop modal.
- The scene canvas fills its frame on wide screens and draws the world at an offset; anything drawn in world coordinates must go through that offset (the frame loop sets it once).
- The world's frame is a flex item that grows into whatever height is left (the shell is at least the window's height), so offers, the coaching line and any screen size are handled without estimated numbers. Only 320 px phones scroll, by about 70 px.
- `buildBackdrop` in `world.ts` paints more of the place on any side of the world, so frames of any shape look like one place.
- Long Home and Places lists scroll below the scene, as on phones.

## Amendment (Dec 3, after an outside review)

- Status and meters are paper labels floating on the world, not rows above or below it, so the world keeps the height and the first-offer coaching line no longer shifts the tabs.
- On phones the world fills its frame and crops at most to 112 of 200 art pixels; on desktop it is shown whole. The game's width on desktop is capped at about 1.9 : 1 (world plus tools), so wide windows get one centered game instead of a stretched one. No screen size scrolls while you play.
