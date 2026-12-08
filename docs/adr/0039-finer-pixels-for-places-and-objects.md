# 0039. Finer pixels for places and objects

- Status: Accepted
- Date: 2026-12-07

## Context

The places, the yard and the objects in them (lures, gifts, stump upgrades) were drawn on the same grid as the nooklings, so a tree, a lantern and a nookling all had the same chunky pixel and the same thick outline. We wanted the world to show more craft, without redrawing or shrinking the cast of fifty or changing the game's look.

## Decision

Scenery and objects are drawn on a grid twice as fine (`DETAIL = 2` in `pixels.ts`); nooklings and UI icons stay on the art grid. A fine grid carries a `detail` field that `drawGrid` and `gridCanvas` read, so every position, hit test and layout stays in art pixels. Procedural scenery is painted fine directly (`world.ts`), with fine texture: bark grain, leaf marks, stone speckles, petals, raked paths and rippled water. String art keeps its art-pixel strings and is redrawn by `refine()` (Scale2x smoothing, a fine rim light and shade, a fine outline), so lures and gifts stay easy to edit.

## Consequences

- Outlines on the world are half as thick as on the nooklings, so the characters read first and the places read richer.
- Same palettes, same layouts, same sizes on screen. Props are placed with the same seeded rules, but the scatter changed once with this redraw.
- Four times as many cells per scene. Runs of one color are drawn as one rectangle and the noise is a cheap integer hash, so a day's world and its backdrop build as fast as before.
- Small canvases of fine art (lures, gifts) render at the screen's resolution and are sized in CSS (`.pixel.is-fine`), so a fine pixel never lands on half a device pixel.
