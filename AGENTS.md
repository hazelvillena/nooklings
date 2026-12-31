You are working on **Nooklings**, a Devvit Web daily game that runs on Reddit.com. The same game is also a standalone iPhone and Android app in `mobile/`.

## Read first

- `README.md` for what the game is.
- `docs/` for plan, game design, architecture, design system and ADRs.

## Keep docs current

- Update the matching page in `docs/` in the same change.
- Add an ADR in `docs/adr/` (copy `0000-template.md`) for any decision someone may later ask "why?" about, and list it in `docs/adr/README.md`.

## Tech

- Client: plain TypeScript + canvas, built by Vite (`src/client`). No React, no Phaser.
- Server: Hono on Devvit's serverless Node runtime, Redis via `@devvit/web/server` (`src/server`).
- Shared pure code: `src/shared` (import from `src/shared/nooklings.ts`).
- App: Capacitor in `mobile/`, offline, with its own engine (`mobile/src/local-game.ts`) in place of the server. See `docs/app/release.md`.

## Rules

- Never send the answer to the client. It is computed only in `src/server/core/puzzle.ts`.
- Styles: raw colors, sizes and durations only in `src/client/design/tokens.css`. Components in `components.css`. Screens do layout only.
- Build dynamic DOM with `h()` from `src/client/design/dom.ts`. Animation timings come from `design/motion.ts`.
- Use `navigateTo`, `showToast`, `showForm` from `@devvit/web/client` instead of `window.location` or `alert`.
- The game reaches Reddit only through `src/client/host.ts`; the app swaps that file for `mobile/src/host.ts`. Copy about the sub, votes or comments needs a `solo` twin (`src/client/solo.ts`, or beside the line in `game.ts`).
- No inline scripts in HTML. Keep the feed card (`splash.*`) light.
- New menu endpoints must be registered in `devvit.json`.
- Prefer type aliases, named exports, and no type casts.
- Do not use `@devvit/public-api` or blocks code; this is Devvit Web only.

## Commands

- `npm run type-check`, `npm run lint`, `npm test`
- `npm run build` then `npm run preview` for a local preview with fake data
- In `mobile/`: `npm run type-check`, `npm test`, and `npm run build && npm run play` after any change to the game's screens
- `npm run dev` to playtest on Reddit (needs `devvit login`)
- After any art change, redraw the art library: `node tools/library/render.mjs` with the preview running (see `docs/library.md`)

Docs: https://developers.reddit.com/docs/llms.txt
