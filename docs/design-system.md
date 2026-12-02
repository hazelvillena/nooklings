# Design system

**Direction:** cozy top-down pixel art (Hazel's references) inside cream, 90s-PC-style windows. Flat fills, 1px ink outlines, hard offset shadows, one pixel font. Springy but short motion. Every day re-skins itself from the day's place.

## Where things live

| Layer | File | Rule |
| --- | --- | --- |
| Tokens | `src/client/design/tokens.css` | The only place raw colors, sizes and durations are written |
| Components | `src/client/design/components.css` | Reusable classes, styled only with tokens |
| Screens | `src/client/game.css`, `splash.css` | Layout only; never colors or effects |
| Per-day theme | `src/client/design/theme.ts` | Sets `--place-*` and `--accent` from the day |
| Motion (code) | `src/client/design/motion.ts` | Canvas and sequencing timings; mirrors CSS tokens |
| DOM helper | `src/client/design/dom.ts` | `h()` builds every dynamic element |
| Pixel art | `src/client/pixels.ts`, `scene.ts` | Grids, outlines, sprites, the scene |
| Design data | `src/shared/palettes.ts` | Places, creature palettes and parts |

## Tokens

| Group | Tokens |
| --- | --- |
| Color | `--color-ink`, `--color-paper`, `--color-paper-deep`, `--color-paper-line`, `--color-highlight`, `--color-sticky`, `--color-ink-soft` |
| Feedback | `--color-loves` (pink ♥), `--color-curious` (yellow ?), `--color-ignores` (grey z). The only feedback colors. |
| Per day | `--place-ground`, `--place-ground-dots`, `--place-hedge`, `--place-hedge-light`, `--accent`, `--accent-ink` |
| Type | `--font-family` (Pixelify Sans, OFL), `--text-xs` 11 to `--text-xl` 21, `--weight-regular`, `--weight-bold` |
| Space | `--space-1` 2px to `--space-6` 16px, on a 2px pixel grid |
| Border, shadow | `--border` 2px ink; `--shadow-sm/md/lg` 2/3/4px hard offsets, never blurred |
| Motion | `--duration-instant` 80, `fast` 140, `base` 240, `slow` 420 ms; `--stagger` 90 ms; `--ease-out`, `--ease-pop` (overshoot) |

## Components

| Class | Use |
| --- | --- |
| `.ground` | Dotted page backdrop in the day's ground color |
| `.window`, `.window-titlebar`, `.window-title`, `.window-meta`, `.window-close` | Cream retro-PC panel |
| `.tabs`, `.tab`, `.tab-end` | Folder tabs above a window; `aria-selected` drives the look |
| `.button`, `.button-primary`, `.is-ready` | Chunky button that presses into its shadow; `is-ready` nudges once |
| `.tile` | Pickable square (lure); `aria-pressed` = picked |
| `.slot`, `.is-filled` | Empty place for a tile; content drops in |
| `.mark`, `.mark-loves/-curious/-ignores` | Reaction chip; flips in inside `.is-revealing` |
| `.meter`, `.meter-track`, `.meter-fill`, `.is-mine` | Bar with label; width via `--value` |
| `.sticky`, `.sticky-text` | Player note; tilt via `--tilt` |
| `.chip-toggle` | Small toggle (like); `aria-pressed` |
| `.card`, `.card-name`, `.card-empty`, `.stamp` | Journal entry; background via `--card-ground` |
| `.select` | Pixel-styled select |

## Motion principles

1. **Creatures move in steps, UI moves in springs.** Sprites bob on a 520 ms two-frame cycle; UI uses `--ease-pop`.
2. **Sequence, don't swarm.** Reactions play one lure at a time (flight 380 ms, hold 650 ms); marks and cards stagger by 90 ms.
3. **Every action answers.** Picking a lure presses the tile, the offer button nudges when ready, likes pop, stamps thump.
4. **Reduced motion is honored.** CSS durations and `motion.ts` timings drop to 0, and the bob stops.
5. **Haptics are decoration.** A short tap on pick and on a heart where supported; never required.

## Pixel art rules

- Draw at 1 unit = 1 pixel; scale by whole numbers only; `image-rendering: pixelated`.
- Every shape gets one `outline()` pass in the place's outline color, so parts read as one drawing.
- Light from the top left: `light` on the upper-left edge, `shade` on the lower-right.
- Nooklings are 32x32, lures 12x10, the scene 160x112.
- A nookling's body color must stand out from its hedge (enforced in `generateDay`, tested).
- No image files and no AI-generated art. Hand-drawn assets from Hazel may replace code-drawn parts later; keep the same sizes.

## Adding things

- **A place:** add an entry to `PLACES` in `src/shared/palettes.ts`. Scene, theme and UI pick it up.
- **A creature palette or part:** add to `CREATURE_PALETTES` or the part lists, then draw the part in `creatureGrid()`.
- **A component:** add it to `components.css` using tokens only, then list it here.
