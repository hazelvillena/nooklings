# 0028. Gifts that friends wear, and a stump that grows

- Status: Accepted
- Date: 2026-12-06
- Extends: ADR 0024 (gifts and decorating Home)

## Context

Playtesters liked picking keepsakes but asked for gifts that change Home itself, and for little accessories their nooklings could wear. Home is also where a returning player sees their progress. The more it looks like theirs, the stronger the pull to come back.

## Decision

- Each friend still offers one of two gifts. The first is always a keepsake from the place you met it. The second is the friend's own pick, about a third each of:
  - a **keepsake** (as before),
  - an **accessory** the friend wears from then on: ribbon bow, little halo, flower crown or leaf hat,
  - a **stump upgrade**.
- Stump upgrades come in a fixed order, one step per upgrade picked: round window, moss roof, porch lantern, flower box, chimney, welcome mat, name sign. The choice shows the next step by name ("A round window", "For your stump").
- Accessories are drawn on the head: the first solid row at least 8 pixels wide, past ear tips and antennae. They show in Home, on the friend's journal card and in its detail view. The choice shows the friend already wearing it.
- Only keepsakes stand in the yard and can be arranged. The stored yard entry is the same for every kind (`{ gift, x, y }`), so the server and storage are unchanged.
- In Home, friends get a stronger shadow and a slow breathing bob even at rest. Keepsakes are drawn slightly desaturated and never move, so friends read first.
- On phones the yard is a tall frame (about half the screen height) and comes a little closer to the stump, but never so close that a keepsake is cut off.

## Consequences

- Home changes visibly over a week of play, even for players who never arrange keepsakes.
- After the seventh upgrade, an upgrade gift adds nothing new. The name sign is the final step, and it would take many weeks to reach.
