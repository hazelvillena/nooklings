# 0015. Show the answer after a miss, and keep the hedge from leaking it

- Status: Accepted
- Date: 2026-12-03

## Context

An outside review found two fairness gaps. A player who missed all five offers never learned the answer, so a miss felt like a dead end. And the hedge only collected lures a nookling ignored, so by evening it showed which lures were wrong: a free hint for late players.

## Decision

- Once a player's own game is lost, `/api/offer` and `/api/puzzle` return `answer` for that player only. The result shows it as lure chips ("It wanted Honey → Berry → Bell") and the reveal card adds a "Wanted" row. Players who are still playing or who won never get it.
- The hedge collects every lure from a missed offer, not only the ignored ones. A winning offer adds nothing, so the hedge can't spell out the answer either.

## Consequences

- A miss teaches the rule, which makes the next day easier to learn.
- The hedge is now a trace of the crowd (busier on hard days) rather than a clue.
- A player who lost could post the answer in comments. Reddit already has spoiler tags, and the share text never contains lures.
