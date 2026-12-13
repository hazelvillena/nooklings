# 0044. A clue strip under the nookling, green for right, side by side on desktop

- Status: Accepted
- Date: 2026-12-12
- Changes: [0040](0040-the-tray-keeps-the-nookling-in-view.md) (wide windows) and [0043](0043-every-offer-in-view.md) (where the offers go, cell size)

## Context

Playing the evergreen post in Reddit's desktop modal (about 765 x 645), Hazel found the scene a short strip above the tray, and the offers box in its corner (22 px cells) too small to read. A right lure on a red cell read as "wrong", and the dish and Offer were easy to miss in the board. She compared three side-by-side layouts (offers on the board, in a strip under the scene, in a big corner box) and picked the strip.

Guess games teach the same colors: right letter in the right spot is green, in the wrong spot yellow, not in the word grey (Wordle). Red is the near-universal "error" color in interface guidelines, so it should never mark a right answer. Color must never be the only cue (WCAG 1.4.1), so every cell keeps its mark.

## Decision

- **Side by side while you play on wide windows.** Stage on the left, board on the right, as for Home and the result. The tray (ADR 0040) stays for phones.
- **The clue strip.** Every offer sits in a strip right under the nookling, on every screen. Nothing sits on the scene any more, so cells can be big: up to 44 px on wide windows and 30 px on phones. The size is picked once per day for its fullest strip (every offer but the last): the fewest lines the strip can take at the smallest size (32 px wide, 24 px phones), then the biggest cells that still need only that many lines. Tiles never shrink mid-round, and a 4-spot Friday in the modal takes 2 lines, not 4. The corner box and its measuring are gone.
- **Clue colors.** Right spot is green (`--color-right`) with its heart, wrong spot yellow with ?, not wanted grey with the lure faded and z. The newest offer is outlined in ink, not the red accent. Hearts elsewhere (trust, badges) keep their coral.
- **Your offer is a card.** A "Your offer" tab on the orange-red accent (yellow got lost in the board), spots labelled 1st, 2nd, 3rd (4th), the next spot with a thick dashed ink edge. Offer is a dashed cream outline until the dish is full, then solid cream, the brightest thing on the card.

## Consequences

Checked at 390 x 844, 375 x 667 and 360 x 640 (phones), 765 x 645 (the modal), 1280 x 720 and 1440 x 900, on a Wild Saturday, a Whisper day with 4 misses and a 4-spot Friday: no page scroll, nothing over the nook, dish and Offer on screen. The shared comment still uses ❤️ 💛 🤍.
