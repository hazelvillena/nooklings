# 0010. A home where befriended nooklings live, in one simple tab

- Status: Accepted
- Date: 2026-12-02

## Context

Hazel suggested a space where all your friends live, while keeping the game easy to come back to and understand. The journal had grown a three-way toggle (Home / Nooklings / Places), which added a control to learn.

## Decision

Rename the Journal tab to **Home** and stack it as one scroll: the home scene (a meadow around a big stump where every befriended nookling wanders; tap one to say hi), then Friends cards, then Places postcards. No toggles. "Take it home" on the reward card opens it, and the new friend walks out of the stump. Each visited place leaves a keepsake prop in the home (`keepsake` on `Place`). The home is derived from the journal; no new storage.

## Consequences

- One emotional place to return to, which shows both collections at a glance.
- Up to 12 friends wander at once (`HOME_CAPACITY`); everyone stays in the Friends cards.
- The home animates only while its tab is open, and stays still with reduced motion.
- After a befriend, the result (share, tip, join) is one tap away under Play; the status line says so.
