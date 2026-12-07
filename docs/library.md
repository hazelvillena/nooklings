# Art library

Every piece of Nooklings' pixel art, drawn by the game's own code. Use these sheets for the website, the pitch and anywhere else the game needs to be shown. They render at 2x on the game's paper.

**Keep them fresh.** After any art change, redraw them all:

```bash
npm run build && npm run preview   # in another terminal
node tools/library/render.mjs      # writes docs/images/library/*.png
```

The sheets are laid out in `tools/library/sheets.ts`.

## The cast

All 50 nooklings, resting and delighted, with rarity, size and nature. See ADR 0033.

![The cast](images/library/cast.png)

## Parts kit

Every body, crown, pattern, eyes, mouth, face extra and tail, one at a time on a plain nookling.

![Parts kit](images/library/parts.png)

## Palettes

Each body color: light, base and shade, plus an accent.

![Palettes](images/library/palettes.png)

## Lures

![Lures](images/library/lures.png)

## Places

All 13 places, each at its hiding spots, with the day's nookling peeking out.

![Places](images/library/places.png)

## Postcards

Finding all three nooks in a place turns it into a painted postcard.

| Riverbank | Mushroom grove | Paddy at dusk |
| --- | --- | --- |
| ![Riverbank](../src/client/assets/postcards/riverbank.webp) | ![Mushroom grove](../src/client/assets/postcards/mushroom-grove.webp) | ![Paddy at dusk](../src/client/assets/postcards/paddy-at-dusk.webp) |

## Home

Gifts friends bring: keepsakes for the yard, things they wear, and upgrades for the stump.

![Home gifts](images/library/gifts.png)

The yard as the stump grows, one upgrade at a time.

![The yard](images/library/yard.png)

## Icons

![Icons](images/library/icons.png)

## Video thumbnails

Three 1280x720 thumbnails for the demo video, drawn from the same art: the yard, "Who is hiding?", and the trio on paper. Laid out in `tools/library/thumbnail.ts`.

```bash
node tools/library/thumbnail.mjs            # writes docs/images/thumbnails/*.png
SCALE=2 node tools/library/thumbnail.mjs    # 2560x1440 copies
```

![The yard](images/thumbnails/thumb-yard.png)
