# Grid strip prototype

The mockups for "every offer at once". Nothing here runs in the game.

- `setup.cjs` plays a regular day (2026-12-03, 3 offers), a Whisper day (2026-11-04, 6 offers, no heart) and a 4-spot day (2026-11-06, 4 offers) against the preview server on localhost:5178.
- `grid.cjs` injects the design into the page and measures it. The `CSS` string holds the cells (mark-colored, glyph in the corner, dashed Whisper cells, outlined newest row with a hop), the strip under the scene (auto-fill grid, badge in the first line's last slot) and the corner box (1 then 2 columns). `inject()` holds the placement rules: corner box on screens 700px and wider, left then right, 1 then 2 columns, kept clear of the nook and inside the scene, else the strip; in the strip the badge joins the status line when it would add a line; the scene floor is 26%. `measure()` holds the fit checks.

The measurements need the nook's box on `window.__nook`. Add this line just above `function nookOnScreen()` in `src/client/game.ts` for a throwaway build only:

    (window as unknown as { __nook: () => Box | undefined }).__nook = () => nookOnScreen();

Run: `npm run build`, `node dist/preview/server.mjs`, then `node tools/proto-grid-strip/grid.cjs` with Playwright available. Set `SIZES` and `KINDS` to narrow it. Runs must be one at a time: they share the preview's player.
