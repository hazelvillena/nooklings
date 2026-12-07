# 0034. The puzzle date matches the local day

- Status: Accepted
- Date: 2026-12-06

## Context

ADR 0031 moved the arrival to 12:00 UTC (7 AM in New York) by making the puzzle day the UTC date 12 hours ahead. That never repeated a day, but it put every date a day ahead in the Americas and Europe: the post that went up on Sunday morning said "Mon, Dec 7", Wild Saturday ran on Friday, and holiday visitors came a day early.

## Decision

The puzzle day is the UTC date 12 hours behind: a day starts at 12:00 UTC on its own date and runs to the next arrival. `getUtcDate()` changes; the scheduler, `nextArrival()` and seeds stay as they are.

## Consequences

- A post's date, its weekday twist and any holiday visitor match the local day from New York to Berlin. In Asia and Oceania the nookling still arrives in the evening of the date before.
- Moving the day back repeats one date, once: the Dec 7 post (Dimple) went up on Dec 6 and stays the current puzzle until 7 AM New York time on Tuesday, Dec 8. No new post on Monday, Dec 7.
- ADR 0031's "no player sees the same day twice" no longer holds for that one transition.

## Update, Dec 7 2026: a fresh second edition

The switch made Dec 7 last two days with one nookling. On the first upload on Dec 7, `freshEditionOnce()` (from the app-upgrade trigger) posts a second edition of Dec 7: seed `2026-12-07~2`, a fresh nookling, place and answer, titled "A fresh nookling is rustling in ...". It becomes today's post, so the evergreen post plays it, and Dec 8 follows at 12:00 UTC as usual. `seedEdition()` reads the `~2`; edition seeds skip 13 ahead in the cast and 6 ahead in the places. It only runs on Dec 7 while today's post is still the first edition.
