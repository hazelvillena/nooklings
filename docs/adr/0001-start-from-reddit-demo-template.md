# 0001. Start from Reddit's daily game demo template

- Status: Accepted
- Date: 2026-12-02

## Context

Five days to ship. Reddit published a BSD-3 [daily game demo](https://github.com/sir-axolotl-alot/devvit-daily-game-demo) that already handles the scheduler, a pinned score comment, Redis progress and Devvit Journeys.

## Decision

Copy the template into this repo, keep its plumbing (server entry, Journeys, menus, triggers, build), and replace the word game with Nooklings. Keep its LICENSE; its original README is in `docs/TEMPLATE-README.md`.

## Consequences

Plumbing follows Reddit's own recommended patterns, which helps Polish and Devvit Rules compliance. We changed one thing on purpose: score replies go under a pinned comment on the game post itself rather than a separate score post, so conversation stays with the game (see 0006).
