# 0038. Two visitors after today's round, just for fun

- Status: Accepted
- Date: 2026-12-07

## Context

A daily game shows one round and then asks you to wait a day. That keeps today's nookling special and brings people back, but a first-time player (or a judge) sees only one round. The depth (twists, 3 or 4 spots, new places, new rarities) shows on the second and third. Hazel asked for two practice rounds, seen as "ephemeral visitors", plainly explained and with no friction.

## Decision

Once today's nookling is met (befriended or slipped away), two visitors come by.

- **Where they start.** Today's result shows a calm line, "Two passing nooklings are around today. Just for fun, they don't stay.", and one button, "Meet a visitor". A visitor's finish window and result offer "Meet the next visitor", then "Back to today's nookling". Since the result card sits below the fold in the feed, the scene's status line (always on screen) also says "Two visitors are around, just for fun. Meet a visitor" on a finished day, and the end-of-day window has "Meet a visitor, just for fun" under Explore your home.
- **What a visitor is.** Its own seed (`visitor-YYYY-MM-DD-n`), cast member (never today's nookling or the other visitor), place, answer and twist. Visitor 1 wants 4 lures (`four`), visitor 2 only shows hearts (`whisper`), so each plays differently from an ordinary day.
- **Plain words.** A small bar on top of the round says "Visitor 1 of 2 · just for fun", with "Back to today's nookling". The status says "Practice round!" and the twist in one line. The finish says "Sorrel waves hello!" or "Sorrel wandered off", with "Visitors don't stay".
- **No friction.** No welcome cards, no coach, no tips, no guide bubble or gift banner. The switch is a short fade (`body.is-leaving`) and a fresh load with `#visitor=n` in the hash, so a reload stays in the visitor and reopening the post later lands on today again.
- **Nothing counts.** `?visitor=n` on `/puzzle` and `/offer` is served by `visitorPuzzle` / `visitorOffer`: 409 unless today's round is finished, then a game kept for 2 days under `${postId}:visitorN`. No stats, hedge, goal, streak, journal, flair, tips, names or votes. Guests can meet visitors too.

## Update: practice rounds, findable from Home

Players reached the end-of-day window and tapped Explore your home, and the visitors were lost. Visitors are now named for what they are: practice rounds. The result, the finale and a new card in Home (under the yard) say "Want to play again? Two visitors are around for practice rounds, just for fun." with "Play a practice round". The round's tag reads "Practice 1 of 2 · just for fun", with "Back to today". The device remembers who you met, so the invite moves on to the next one and then steps aside. It also waits while today's guide still has steps, so only one thing asks at a time.

## Consequences

A new player gets three rounds on their first day, each a different rule, and today's real nookling stays the only one that moves into Home. The cap of two keeps the daily rhythm. Preview: finish today's round in `npm run preview`, then tap "Meet a visitor".

Later the same day Hazel found "doesn't count" harsh, so the words are warmer: "Practice 1 of 2 · just for fun" and "…around for practice rounds, just for fun."
