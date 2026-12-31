# 0049. A hundred and fifty worlds, each with its own nookling

- Status: Accepted
- Date: 2026-12-31

## Context

The thirteen places share one layout and five hiding spots in different colors, so days looked alike. Hazel asked for a vast library of very different environments and nooklings: cute, inspired by nature and small animals, in the game's pattern. The plan was 365; after seeing them grow, Hazel settled on 150.

## Decision

150 worlds, each drawn by itself, with its own camera, hiding spot and animal nookling who lives there: twelve for each of twelve kinds of world, a paper boat puddle, and five that belong to one day (New Year, Valentine's, Easter, midsummer, Halloween). From **2027-01-26** (`WORLDS_START`), the day after the last of the cast of fifty has had its visit, daily posts walk this list.

- **The past stays put.** Every seed dated before `WORLDS_START` gives the same nookling, place and gifts as before. Practice rounds, visitors and welcome friends still come from the cast of fifty.
- **A world is a pair.** The sub's vote for tomorrow's place brings that place's nookling too. It offers worlds 40 to 110 days ahead in line, so nobody comes back too soon. There is no vote on the eve of a day with its own world.
- **The pictures are baked.** The scenes are still drawn in code (`tools/worlds`, as in ADR 0004), but some take half a second to draw on a fast computer. `node tools/worlds/bake.mjs` turns them into small PNG files (about 10 KB each, 1.4 MB for all) in `public/worlds`, and the game loads the one it needs. The nook's rim sits in a strip under each picture, so the nookling still peeks from behind it.
- **The nooklings are not baked.** They use the same body, face and expressions as the cast, plus a few painters each for ears, wings and shells (`src/client/worlds`). The feed card fetches those only on a day that needs them.

## Consequences

- The first 145 days each bring a new world, and in that stretch no kind of world comes two days running. After that the rotation starts again. The winter holidays pick worlds from the rotation (snow globe, igloos, northern lights), so those can come back sooner, and around a special day the same kind can land twice in a row.
- `src/shared/worldList.ts` is written by the bake. Change the drawing or the animal, then bake again; never edit it by hand.
- If a picture can't load, the scene shows a plain nook in the place's color and the round plays the same.
- A world has one nook, so visiting it earns its postcard at once. The Places page counts worlds visited, keeps the old places a player has been to, and hints at the next six.
- On frames taller than the picture the camera moves closer; on wider ones the picture's edges are mirrored outward.
- To move the start, change `WORLDS_START` before that day comes. Moving it after would change days people have already played.
