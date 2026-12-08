# 0042. A field name is a kind of nookling, not its name

- Status: Accepted
- Date: 2026-12-07

## Context

Each daily nookling comes from the cast with a field name ("Thimble"). The game used that word as a proper name ("Thimble is your friend!") and then asked players to name it. Naming something that already has a name read like renaming it, which felt odd.

## Decision

The field name is the creature's kind, written like an animal: "A thimble was befriended!", "Open the thimble's gift", "It's a thimble, a kind of nookling, with no name yet." The only name a nookling gets is the one the sub votes in. Until then it is "the thimble" in sentences, "A thimble" on cards, and "your thimble" in Home. Shared results read "Befriended a thimble in 3/5"; the friends-today parser accepts both the old and new forms. Helpers live in `src/shared/day.ts`: `kindName`, `aKind`, `theNookling`, `capitalize`.

## Consequences

- The naming step reads as giving a name, not replacing one, and the journal card shows Kind and Name as separate facts.
- Cast names that sound like given names (Barnaby, Juniper) now read as kinds; the field name still seeds the art and the cast order, so nothing about the creature changes.
- A field name still can't be suggested as a name: it is refused as "a kind of nookling, not a name".
