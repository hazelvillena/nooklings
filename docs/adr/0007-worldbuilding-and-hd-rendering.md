# 0007. Places with their own hiding spots, rendered at device resolution

- Status: Accepted
- Date: 2026-12-02

## Context

Every day used the same hedge on a flat ground, so days blurred together and the world felt thin. On high-DPI phones the canvas was scaled by CSS and looked soft. The audit (see [ux-audit.md](../ux-audit.md)) asked for more worldbuilding and more places to hide, while staying pixel art.

## Decision

Each `Place` in `src/shared/palettes.ts` now carries lore, water (river, pond, paddies or none), a list of props and the hideouts it allows. `generateDay` picks one of 5 hideouts (hedge, stump, log, rocks, roots). `src/client/world.ts` paints the ground, props and hideout from the seed into a 200x128 art grid. The scene draws at `devicePixelRatio` with a fractional scale, snapping each art pixel to whole device pixels, and caches the static ground and rim as offscreen layers.

## Consequences

- 7 places x 5 hideouts x seeded props gives visibly different days without image files.
- New places or hideouts are data plus one painter function.
- The canvas no longer depends on CSS scaling, so it stays crisp at any width.
- The art grid is larger, so world painting runs once per day load and is cached; per-frame cost stays small.
