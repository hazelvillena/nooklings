# 0019. Field notes, one reply per player, and a "Help the sub" card

- Status: Accepted
- Date: 2026-12-03

## Context

Four fresh judges in a row landed at 16.5 to 17.5 out of 20 and named the same gaps: the puzzle reads as plain Mastermind with nothing tied to the creature; one player could post up to four replies under the pinned comment; the result screen was a stack of equal-weight asks; and the sub's voice (names, who named them) only showed after you finished.

## Decision

- **Field notes.** Each day the server picks one true statement about the secret answer, in terms of lure kinds (sweet: berry, honey; shiny: bell, lamp; soft: feather, ribbon; nutty: acorn): "It's fond of shiny things", "It never touches anything sweet", "It always starts with something soft", "It saves something sweet for last" (`cluesFor`, `clueHolds`, `clueText` in `shared/rules.ts`; `getClue` in `server/core/puzzle.ts`). It shows above the basket and on the reward card. A test checks 400 days of notes are all true.
- **One reply per player.** Your share reply is your one comment. A tip left before sharing rides along in it behind a spoiler tag. Place picks and name backings from the game count as votes in Redis (`nk:place-backs:{post}`, `nk:name-backs:{post}`) on top of Reddit upvotes, without new comments. A brand-new name is still its own `Name: X` reply, since upvotes on it decide.
- **Help the sub.** The result's right side is one card with three numbered steps: name it, pick tomorrow's place, leave a tip. Share stays the big button on the left. The tip form uses pixel-styled pickers.
- **The sub's voice up front.** The puzzle response carries yesterday's nookling and the name the sub gave it (`yesterday`), shown on the feed card and in the opening line.

## Consequences

- The game is easier by one clue; normal days stay cozy (Hazel chose 5 offers), and the twists still bite.
- Threads stay readable in a busy sub: at most two replies per player (share, and a new name).
