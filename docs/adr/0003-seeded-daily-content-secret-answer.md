# 0003. Generate each day from a seed; keep the answer server-side

- Status: Accepted
- Date: 2026-12-02

## Context

We need fresh content every day without hand-authoring it, identical for every player, and the answer must not leak to the browser.

## Decision

A post stores a seed (the UTC date for daily posts, random for practice posts). `generateDay(seed)` in shared code builds the nookling and place deterministically. `getAnswer(seed)` lives only in `src/server/core/puzzle.ts` and mixes in a server-only salt.

## Consequences

Infinite daily content and a journal that can redraw any past nookling from its seed. The client can never compute the answer. The salt must be changed before the repo is made public, because the code would otherwise reveal it.
