# 0013. Seven lures instead of six

- Status: Accepted
- Date: 2026-12-03

## Context

With 6 lures (120 possible answers) and 5 offers, we simulated every answer. A player who uses all the clues always wins by offer 4, and 77% of optimal games end on offer 3; the 5th offer is never needed. Most shared results would look the same, and the daily stats bar would be one tall column. Players who ignore the "?" mark still won 85% of the time.

## Decision

Add a seventh lure, **Ribbon** (a purple bow; a color no other lure uses). 210 possible answers, still 3 slots and 5 offers.

## Consequences

- Simulated careful play now spreads across offers 3, 4 and 5 (44%, 35%, 9% for a player guessing any answer that fits the clues), and still almost always wins; careless play wins about 82%.
- Seven tiles fit in one row from 390 px up. Narrower phones wrap the basket to 4 + 3, and the world may crop a little off its top and bottom so the toolbar still fits.
- Keyboard shortcuts are 1-7.
- Answers change for every date, which is fine before launch but must not happen again after it.
