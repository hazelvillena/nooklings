# 0045. The win gets its moment, the key sits under the strip, the field note keeps to one line

- Status: Accepted
- Date: 2026-12-12

## Context

On the live game, Hazel found three things. On a win, the nookling hopped out onto the path right behind the clue strip, so the strip covered it, and the reward card came up about a second later, before the win could sink in. On phones the key to the marks was hidden once you had offered, so a miss had to be decoded from memory. The field note took two or three lines on phones.

## Decision

- **The win moment.** On a befriend the shell gets `is-cheering`: the clue strip and its key step aside, so the scene grows and the nookling is in full view, out on the path with its hearts, while the board dims. It holds for `motion.hop + motion.winHold` (about 3.3 s; 2.1 s with reduced motion, as a pause, not a move), then the result and the reward card follow. A tap or a key after the hop moves on sooner. The peek and hop animations themselves are unchanged.
- **The key under the strip.** The legend (♥ right spot, ? wrong spot, z not wanted; ♥ right spot and · miss on a Whisper day) sits on a line of its own under the offers in the strip, on every screen, so a miss is read in place.
- **The key is one line**, on every size (measured at 320 to 1280 px). When a first-visit coach line explains the marks (it draws them), it is the key and the legend steps out until the coach closes; any other coach line leaves the legend, and the coach no longer repeats "N offers left".
- **Offers left stays in the scene's top-left corner**, always. If the full badge would touch the nook, the twist's tag steps out and only the pips stay; it never moves into the strip or the status line.
- **Room for Whisper's 6 offers** on the narrowest phones: cells may go to 22 px and the strip's columns sit closer, so 6 rows keep to 2 lines of 3, and on phones about 568 px tall the scene can give way to 20% of the height, so the lures are never under the dish.
- **One-line field note on phones.** Phones show "Note" and a short form of the clue (`clueShort` in `shared/rules.ts`: "Likes shiny: bell or lamp", "Never nutty: acorn", "Starts with soft: feather or ribbon", "Ends with sweet: berry or honey"; Wild Saturday: "Torn out: only the marks today"), a size smaller under 340 px. Every note was measured to fit one line at 320, 360, 375 and 390 px, so nothing is cut and there is no "more". Wide windows show the full sentence.

## Consequences

Checked at 390 x 844, 375 x 667, 360 x 640, Reddit's app post (390 x 620), the desktop modal (765 x 645) and 1280 x 720, on a plain day, Wild Saturday, a Whisper day after 6 offers and a 4-spot Friday: no page scroll, and the nookling fully in view through the win's hold. 
