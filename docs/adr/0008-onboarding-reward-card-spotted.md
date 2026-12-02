# 0008. Brief onboarding, a reward card, and "spotted" entries for misses

- Status: Accepted
- Date: 2026-12-02

## Context

First-time players met the puzzle with no explanation, wins ended in a paragraph, and a miss gave nothing. Daily and cozy game research (see [ux-audit.md](../ux-audit.md)) points to one clear finishing moment, something to keep, and no punishing fail state.

## Decision

- Show a three-line onboarding card on the first visit only, stored in `localStorage` (`nooklings:intro-seen`), and reopen it from a **?** button.
- End every game with a reward card in a `<dialog>`: the creature, its rarity (rolled from the seed: 55% common, 30% uncommon, 12% rare, 3% legendary), and field facts.
- Record a miss as a journal entry with `befriended: false`, shown as a greyed "spotted" card. Only befriends count toward the streak.

## Consequences

- Players always leave with something, which supports the daily return.
- Rarity gives a reason to talk about the day in comments ("a legendary today!").
- `JournalEntry` gained `befriended`; older entries without it read as befriended.
- Onboarding state is per device, so a player on a new device sees it once more. That's acceptable.
