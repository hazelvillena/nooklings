# 0005. Design tokens, component CSS and a per-day theme

- Status: Accepted
- Date: 2026-12-02

## Context

Polish is a judging criterion, and the UI must stay consistent while every day has a different place and creature color.

## Decision

Three CSS layers: `tokens.css` (all raw values), `components.css` (reusable classes using tokens only) and screen files (layout only). `theme.ts` sets per-day tokens from the place and nookling. Code-driven motion uses `motion.ts`, which mirrors the CSS motion tokens and honors reduced motion. Documented in `docs/design-system.md`.

## Consequences

New places re-skin everything with no CSS. Contributors must not write raw colors or durations outside `tokens.css`.

## Update (2026-12-07)

The accent no longer follows the nookling: a creature's soft pink or peach made buttons and banner text hard to read. `--accent` is one fixed orange-red, with `--accent-text` for text on paper (4.5:1). Only the place colors are themed per day.
