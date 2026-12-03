# 0011. One responsive layout for Reddit on phones and desktop

- Status: Accepted (game layout superseded by 0012)
- Date: 2026-12-02

## Context

Reddit shows a game post inline in the feed (phone or desktop width, up to 512 px tall), then opens it full screen on mobile apps and as a large modal on desktop web. The game was built phone-first; on desktop it was a narrow column with empty space, and the feed card's bar was pushed out of view at desktop widths. Reddit's docs also require no scrolling inside inline posts, a user action to expand, under 1 s initial load, and responsive design.

## Decision

- Feed card: fill the given height exactly, crop the scene around the hideout, never scroll; hide secondary lines on short cards.
- Game: one column below 860 px (800 px in landscape); above it, two columns with the scene window sticky on the left and tabs and panels on the right.
- Desktop extras: keyboard shortcuts (1-6, Backspace, Enter), keyboard-activatable tiles, and a working close button (`exitExpandedMode`).
- `requestExpandedMode` in try/catch with a toast fallback, never an inline game.

## Consequences

- One codebase, CSS-only layout changes; no device sniffing.
- The scene is always visible while choosing lures on desktop.
- The expanded modal size on desktop isn't documented, so the layout is checked across widths (360 to 1280 px) rather than tuned to one size.
