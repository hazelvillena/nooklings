# 0033. A cast of fifty hand-designed nooklings

- Status: Accepted
- Date: 2026-12-06

## Context

Nooklings were assembled from randomly rolled parts. The combinations were technically unique, but in play they looked alike: one face layout, one size, the same dot eyes and v mouth on almost everyone, and parts that only varied the silhouette. Hazel asked for 50 distinct nooklings with different traits, expressions and sizes, creative and a bit strange.

## Decision

A fixed cast of 50 hand-designed nooklings in `src/shared/roster.ts`. Each has its own name, body, crown, pattern, eyes, mouth, face extras, tail, colors, drawn scale, field-guide size, rarity and nature. The renderer grew the parts to make them distinct (egg, loaf and ghost bodies; antlers, shell, crystal, beanie, flame and plume crowns; 9 new eye styles; 11 mouths; whiskers, brows, snout, mustache, sweat and bandaid; per-nookling scale on a shared ground line; glowing eyes on dark bodies). Daily posts walk the cast in order from Dimple on 2026-12-07; practice seeds pick by hash, and `cast:Name` picks one by name for the welcome yard.

## Consequences

- Every day's visitor is designed, not rolled, and the cast can be shown as a lineup.
- The cast repeats every 50 days instead of field names never repeating for a year. A returning nookling is a returning character; the sub's name for each post still sticks to that post.
- The seed's random stream still takes the same draws, so earlier days keep their place and hiding spot; their nookling now comes from the cast.
- A nookling's own colors give way to the most visible body color when they'd blend into a place's hedge (about 7% of pairings), so the reveal always reads.
- Adding a nookling means appending to the roster and keeping the neighbour rule (no shared body or crown with the one before or after); the tests check it.

Later: the first nookling, once Pipkin, is now Dimple, so no name sits close to an existing character. `cast:Pipkin` still finds it, since yards key gifts by seed.
