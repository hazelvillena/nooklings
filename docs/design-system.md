# Design system

**Direction:** cozy top-down pixel art (Hazel's references) inside cream, 90s-PC-style windows. Flat fills, 1px ink outlines, hard offset shadows, one pixel font. Springy but short motion. Every day re-skins itself from the day's place.

## Where things live

| Layer | File | Rule |
| --- | --- | --- |
| Tokens | `src/client/design/tokens.css` | The only place raw colors, sizes and durations are written |
| Components | `src/client/design/components.css` | Reusable classes, styled only with tokens |
| Screens | `src/client/game.css`, `splash.css` | Layout only; never colors or effects |
| Per-day theme | `src/client/design/theme.ts` | Sets `--place-*` from the day; the accent is fixed |
| Motion (code) | `src/client/design/motion.ts` | Canvas and sequencing timings; mirrors CSS tokens |
| DOM helper | `src/client/design/dom.ts` | `h()` builds every dynamic element |
| Pixel art | `src/client/pixels.ts`, `scene.ts` | Grids, outlines, sprites, the scene |
| Design data | `src/shared/palettes.ts` | Places, creature palettes and parts |

## Tokens

| Group | Tokens |
| --- | --- |
| Color | `--color-ink`, `--color-paper`, `--color-paper-deep`, `--color-paper-line`, `--color-highlight`, `--color-sticky`, `--color-ink-soft` |
| Feedback | `--color-right` (green ♥, right spot), `--color-curious` (yellow ?, wrong spot), `--color-ignores` (grey z, not wanted). The only clue colors; `--color-loves` (coral) is for hearts and badges, never a clue (ADR 0044). |
| Per day | `--place-ground`, `--place-ground-dots`, `--place-hedge`, `--place-hedge-light` (the accent, `--accent-ink` and `--accent-text` are fixed) |
| Rarity | `--color-rarity-common` (stone), `-uncommon` (green), `-rare` (blue), `-legendary` (gold) |
| Overlay | `--color-scrim` (dialog backdrop), `--color-sheen` (legendary card shine) |
| Type | `--font-display` (Pixelify Sans, OFL) for titles, tabs, buttons, names and numbers; `--font-body` (the device's rounded sans) for everything you read: status, hints, facts, tips. Sizes `--text-2xs` 13 to `--text-2xl` 26 (nothing smaller than 13 px, ADR 0022), `--weight-regular`, `--weight-bold` |
| Space | `--space-1` 2px to `--space-6` 16px, on a 2px pixel grid |
| Corners | `--radius` 0: square everywhere, no exceptions (also resets iOS rounded buttons and selects) |
| Border, shadow | `--border` 2px ink; `--shadow-sm/md/lg` 2/3/4px hard offsets, never blurred |
| Motion | `--duration-instant` 80, `fast` 140, `base` 240, `slow` 420 ms; `--stagger` 90 ms; `--ease-out`, `--ease-pop` (overshoot) |

## Components

| Class | Use |
| --- | --- |
| `.ground` | Dotted page backdrop in the day's ground color |
| `.window`, `.window-titlebar`, `.window-title`, `.window-meta`, `.window-close` | Cream retro-PC panel; the red square is a real close button |
| `.tabs`, `.tab`, `.tab-end` | Folder tabs above a window; `aria-selected` drives the look |
| `.button`, `.button-primary`, `.is-ready` | Chunky button that presses into its shadow; `is-ready` nudges once |
| `.tile` | Pickable square (lure); `aria-pressed` = picked |
| `.field-note.is-torn` | Wild Saturday's empty field note: muted, with a ragged bottom edge |
| `.slot`, `.is-filled` | Empty place for a tile; content drops in |
| `.mark`, `.mark-loves/-curious/-ignores` | Reaction chip; flips in inside `.is-revealing` |
| `.meter`, `.meter-track`, `.meter-fill`, `.is-mine` | Bar with label; width via `--value` |
| `.sticky`, `.sticky-text` | Player note; tilt via `--tilt` |
| `.chip-toggle` | Small toggle (like); `aria-pressed` |
| `.card`, `.card-name`, `.card-empty`, `.stamp` | Journal entry; background via `--card-ground` |
| `.select` | Pixel-styled select |
| `.icon-button` | Small square button in a titlebar (help **?**) |
| `.hud`, `.hud-group`, `.hud-label` | Always-visible meters under the scene |
| `.pips`, `.pip`, `.pip-heart`, `.pip-dot`, `.is-on`, `.is-new` | Count display; `is-new` pops a pip when it fills |
| `.badge`, `.is-new`, `.is-dot` | Count on a tab ("3", "+1"); bounces when it appears. `.is-dot` is a small still dot (Home while a gift waits), so the tabs always show where you are; the way there is a button |
| `.legend-line` | Inline ♥ ? z legend that stays on screen |
| `.button-big` | The one main action on a screen |
| `.tile-order` | 1-2-3 badge on a picked tile |
| `.slot.is-next` | The slot the next pick lands in; breathes |
| `.mark.is-pending`, `.is-flipping` | A mark waits hidden until its reaction plays, then flips in |
| `.modal`, `.modal-cta` | `<dialog>` window with a scrim and one full-width action |
| `.steps`, `.step-icon`, `.step-marks` | Onboarding lines with an icon each; stagger in. In How to play all icons share one column, so text starts on one edge |
| `.intro-page`, `.intro-footer`, `.intro-dots` | The two pages of How to play (the rules, then Play together), page dots, Back and one main button (Next, then Let's go) |
| `.yard-arrange` | Arrange: a small tag in the yard's top-right corner; the yard's caption sits muted and centered below |
| `.reveal`, `.reveal-art`, `.reveal-name`, `.is-spotted` | Reward card; `is-spotted` greys it for a miss |
| `.rarity`, `[data-rarity]` | Rarity tag; color via `--rarity-color` set by `data-rarity` |
| `.facts` | Two-column field record (`<dl>`) |
| `.stamp-big` | Large stamp on the reward card; thumps in after a beat |
| `.card-meta`, `.card-spotted`, `.card-rare`, `.card-legendary` | Journal card variants: greyed miss, blue or gold border, gold sheen |
| `[hidden]` | Always hides, whatever the component's `display` |
| `.eyebrow`, `.muted` | Small uppercase label above a title; secondary text |
| `.key`, `.keys-hint` | A keyboard key; the shortcut hint, shown only with a precise pointer |
| `.section-title`, `.count` | A heading inside a panel with a small count chip |
| `.caption` | One centered line under a picture |
| `.frame` | Border and shadow around a pixel canvas inside a panel (home) |
| `.postcard`, `.postcard-art`, `.postcard-img`, `.postcard-name`, `.postcard-lore`, `.is-locked`, `.is-explored`, `.stamp-explored` | A place in the atlas: dashed when locked, gold edge and stamp when explored |
| `.nooks`, `.nook`, `.is-found` | A place's hiding spots as small chips; found ones are inked |
| `.ribbons`, `.ribbon`, `.ribbon-place/-nook/-postcard/-sharp/-rank` | What today added to the collections, on the reward card (`-rank` uses the flair green) |
| `.rank`, `.rank-flair`, `.rank-next` | Home's field rank: a pill previewing the user flair (moss green #46632f, cream text), how far the next rank is, and the "Wear it as flair" `.chip-toggle` |
| `.guide`, `.guide-row`, `.guide-name`, `.guide-meta`, `.guide-mine`, `.is-gold`, `.guide-more` | The sub's field guide in Home: one slim row per named nookling; a button when it's one you met, sticky yellow on gold days |
| `.thread-quotes`, `.quotes`, `.quote`, `.quote-text`, `.quote-meta` | "From the comments" on the result: top replies as tappable quotes that open Reddit |
| `.field-note`, `.field-note-label` | Today's field note above the basket; one slim line across the top on desktop |

## Layout across screens

The screen is always full. The shell is at least the window's height; while you play, the world's frame takes every pixel the controls and your offers don't need, so there's never empty space under the toolbar, and nothing is sized from guessed numbers. Padding is even on all sides: `--space-6` on phones (`--space-5` under 390 px), `--space-7` on desktop.

Hierarchy, top to bottom: the world (largest, the thing you look at), then the tools. Meters float on the world as a small paper label (top right). The status floats bottom left on desktop; on phones (600 px and under) it docks under the world as a full-width strip, so it never covers the nook or the path. Once today is done, the outcome leads the panel (title, line, the answer after a miss, the crowd's offer counts, Share), and your offer log follows below it. Counts and offer numbers use the body face with tabular figures; the pixel face's 5 reads as an S.

| Where | Size | Layout |
| --- | --- | --- |
| Feed card (inline) | Phone or desktop width; 320 to 512 px tall | Scene fills the space and crops around the hideout; the bar keeps its size. Under 360 px tall the description lines hide |
| Game on phones | Full screen, 320 px and up | While you play the screen fits the window: titlebar, world, a bar with the badge and your newest offer, the status, then the tray (tabs, clue, lures, dish). The world takes the room the tray leaves, never under `clamp(180px, 34dvh, 420px)` (140 px on short screens); the tray scrolls inside itself if it must, with the dish and Offer pinned at its bottom (ADR 0040). The lure legend hides once your first marks are in. The world fills its frame and crops off the sides (never narrower than 120 of its 200 art pixels, so every hideout shows whole). The 8 lures sit in two rows of four |
| Game in a desktop modal or wide window | 860 px and up | One centered game, never stretched: its width is capped so world plus tools keep a calm shape of about 1.9 : 1 on any window (`--tools-height` is what the tools need). The world is shown whole and the place carries on around it (more grass, river, paddies, sparser props, never a hideout). The Play tab is one toolbar row under the world, the same width: the 8 lures, then the 3 spots (4 on Four-spot Friday) and Offer, legend below. While you play, the world runs across the window and the tray docks under it (lures left, clue and dish right), never more than about half the window; your offers sit in the world's top-left corner (ADR 0040) |
| On Home, or once today is done | Every size | The world steps back to a banner and the open panel fills the rest of the screen. Tips is short, so the world stays big there |
| Desktop keyboards | Any width | `1`-`8` pick, `Backspace` undo, `Enter` offer; the hint shows only with a precise pointer |

## Motion principles

1. **Creatures move in steps, UI moves in springs.** Sprites bob on a 520 ms two-frame cycle; UI uses `--ease-pop`.
2. **Sequence, don't swarm.** Reactions play one lure at a time (flight 300 ms, hold 480 ms, hop 700 ms); each mark flips in only when its lure's reaction plays; onboarding lines and cards stagger by 90 ms.
3. **One payoff per game.** The reward card waits for the hop to finish, the creature hops in, then the stamp thumps a beat later.
4. **Every action answers.** Picking a lure reacts on pointer-down with a number badge, the next slot breathes, the offer button nudges when ready, trust hearts pop, tab badges bounce, likes pop.
5. **Reduced motion is honored.** CSS durations and `motion.ts` timings drop to 0, and the bob stops.
6. **Haptics are decoration.** A short tap on pick and on a heart where supported; never required.

## Pixel art rules

- Draw at 1 unit = 1 pixel. Small sprites (lures, cards) scale by whole numbers with `image-rendering: pixelated`.
- Two pixel sizes (ADR 0039). Nooklings and UI icons are drawn on the art grid. Places, the yard, props, lures, gifts and stump upgrades are drawn `DETAIL` (2) times finer: half-thick outlines, bark grain, single leaves, pebbles and flower petals, so the world shows more craft and the nooklings stay the boldest thing on screen. A fine grid carries `detail`; `drawGrid` and `gridCanvas` read it, so positions and sizes everywhere else stay in art pixels (`artWidth`, `artHeight`).
- Scenery is drawn fine with the helpers in `world.ts` (`rect`, `oval`, `stamp` take art pixels). String art (lures, gifts, upgrades, pumpkins) is kept at art pixels and redrawn fine by `refine()`: Scale2x smoothing, a one-fine-pixel rim of light on top and shade below, then a fine outline.
- The scene draws at device resolution: the canvas backing store is `devicePixelRatio` x its CSS size, the art grid is scaled by a fractional factor, and every art pixel's edges are rounded to whole device pixels, so it stays sharp with no seams. Static layers (ground, rim) are cached offscreen.
- Every shape gets one `outline()` pass in the place's outline color, so parts read as one drawing.
- Light from the top left: `light` on the upper-left edge, `shade` on the lower-right.
- In art pixels: nooklings are 32x32, lures 12x12 (a 10x10 drawing with three tones and a glint, plus the outline; 24x24 fine), the scene 200x128 (400x256 fine), props 28x34 (56x68 fine).
- Every hideout fits in 100 art pixels across, so the nook shows whole and centered at the closest phone zoom. Props only land on open ground: every pixel clear of the hideout, the path, water and other props, so nothing overlaps. The hideout casts a soft contact shadow, and the shared boulder pile takes each place's own accents (crystals, snow, ivy, rice shoots) in `rockAccents()`.
- A nookling's body color must stand out from its hedge (enforced in `generateDay`, tested).
- Pixel font only at 14 px and up (titles, buttons, tabs, names). Smaller labels use the body face: the pixel B, C and 5 read as G, O and S.
- No AI-generated art. Postcards are painted from each place's own scene (`buildPostcard` in `world.ts`). Never use art with third-party logos or screenshots of other games.
- A hidden nookling is its silhouette in the hedge's shade with two glowing eyes (`#ffe27a`). Holiday visitors wear a 2-color striped scarf (`drawScarf` in `pixels.ts`).

## Adding things

- **A world:** draw a scene in `tools/worlds/scenes*.ts`, its animal in `src/client/worlds/animals*.ts`, add its line to `tools/worlds/catalog.ts` and its card color to `tints.json`, then run `node tools/worlds/bake.mjs` (ADR 0049).
- **A place:** add an entry to `PLACES` in `src/shared/palettes.ts` with its water, props, hideouts and lore. Scene, theme and UI pick it up.
- **A hiding spot or prop:** add it to `HIDEOUTS` or `PROPS` in `palettes.ts`, then draw it in `hideoutGrid()` or `propGrid()` in `src/client/world.ts`.
- **A creature palette or part:** add to `CREATURE_PALETTES` or the part lists, then draw the part in `creatureGrid()`.
- **A component:** add it to `components.css` using tokens only, then list it here.
