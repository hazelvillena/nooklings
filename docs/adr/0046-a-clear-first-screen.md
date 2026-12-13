# 0046. A clear first screen: nothing to read before the first offer, and no note on Wild Saturday

- Status: Accepted
- Date: 2026-12-12

## Context

On the live post (Wild Saturday, v0.0.46) Hazel found the first screen crowded: an empty strip with a dashed line and the key under the nookling before any offer, and a "Note: Torn out" card right after the coach had said there was no field note. "No field note" also assumed players know what a field note is.

## Decision

- **Before the first offer there is no strip and no key.** The scene keeps all its height; the strip and its key arrive with the first row (the scene gives up that height then). The hidden stand-in row of ADR 0043/0044 is gone. The key has no dashed rule above it.
- **No note card on Wild Saturday.** The coach and the Wild badge already say there's no clue, so the card is hidden, not "torn out".
- **Say what it is.** Wild Saturday copy names the field note as the hint: the twist is "No hint today", the rule "Its field note, the clue about what it likes, is missing", the welcome "Today there's no field note (the hint about what it likes)", the coach "Today only: no hint (field note)", the feed card "Wild Saturday · no hint".
- **The next spot on the accent card** breathes between cream tones (`breathe-card`), so it never fades to an orange hole.

## Consequences

The first screen is the nookling, the lures and Your offer. The scene shrinks once, on the first offer, as the strip arrives. Checked at 390 x 720, 360 x 640, the modal and 1280 x 720, Wild Saturday and a plain day: no page scroll.
