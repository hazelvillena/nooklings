# UX audit, December 2026

What daily and cozy games teach, where the first prototype fell short, and what changed. Screens are captured with `node tools/preview/drive.mjs`.

## What the research says

| Finding | Source | What it means for us |
| --- | --- | --- |
| A daily game succeeds when it's one short session a day, one shared puzzle, and a result you can share without spoilers. Scarcity is the hook; never ask for more time. | Josh Wardle on Wordle, [GDC 2022](https://gamedeveloper.com/gdc2022/josh-wardle-reflects-on-the-the-unconventional-road-to-wordle-s-success) | Keep one creature a day and 5 offers. Don't add modes. |
| NYT Games design for "the feeling of finishing": every game ends with a clear, satisfying moment and a ritual the player returns to. Simple visual language, one color system for feedback. | Jonathan Knight, [Creative Review](https://www.creativereview.co.uk/new-york-times-games-wordle-crossplay-design-jonathan-knight/) | The end needs a moment of its own, not a paragraph. Feedback colors stay three. |
| Cozy games work through safety, abundance and softness: no fail state that feels punishing, low pressure, small kind rewards. Their audience is broad, not one gender. | [The quest for cosy](https://www.gamedeveloper.com/design/the-quest-for-cosy-a-deep-dive-into-cosy-gaming) | A miss still gives you something. Use a warm, earthy palette with variety, not one pastel. |
| The reward moment is the product: anticipation, then a reveal, then a thing you keep. Delay the reveal by a beat; show progress toward it. | [The reward moment is the product](https://dev.to/patilrb/the-reward-moment-is-the-product-43h6) | Reveal each reaction one by one, in sync with the creature. Give a card to keep. |

## What fell short in the prototype

1. **Rules lived in a separate tab.** New players couldn't see what ♥ ? z meant while playing.
2. **No sense of progress.** You couldn't see how close you were, or how many tries were left, without counting rows.
3. **Picking was ambiguous.** Nothing showed which slot a lure would land in, or the order of picks.
4. **Reactions arrived all at once**, before the creature reacted, which spoiled the moment.
5. **The win was a paragraph.** No card, no rarity, nothing to keep beyond a stamp in the journal.
6. **A miss gave nothing**, which breaks the cozy promise and the streak of collecting.
7. **The world was thin:** one hedge in every place, flat backgrounds, soft at high DPI.
8. **Pink-leaning palette** (pink hearts, pink stamps) skewed the look.
9. **No onboarding.** The first screen asked you to act before you knew the goal.

## What changed

| Problem | Change |
| --- | --- |
| Rules hidden | A one-line legend sits under the dish all game. The **?** button reopens the onboarding. |
| No progress | A HUD under the scene: **Trust** (3 hearts, the best offer so far) and **Offers left** (5 pips). The trust heart pops when it rises. |
| Picking | Tiles answer on pointer-down, show a 1-2-3 badge, and the next empty slot breathes. The button says **Pick 2**, **Pick 1**, then **Offer!** |
| Reactions spoiled | Each history mark stays hidden until that lure lands and the creature reacts, then flips in. Faster timings (flight 300 ms, hold 480 ms). |
| Flat win | A **reward card**: the creature hops in, its name, a **rarity** tag (common, uncommon, rare, legendary), and field facts (where it was found, size, nature, % of today's players who befriended it). A stamp thumps on. **Add to journal** adds a +1 badge to the Journal tab. |
| Misses empty | A miss gives a **Spotted** card and a greyed journal entry. The journal still grows; befriending stays the goal. |
| Thin world | 7 places (meadow, pine ridge, riverbank, mushroom grove, autumn lane, mossy ruins, paddy at dusk), each with its own water, props and lore. 5 hiding spots: hedge, tree stump, fallen log, mossy rocks, roots of a big tree. The scene renders at device pixel ratio with cached layers, so it's sharp on phones. |
| Pink skew | Hearts are coral red. Rarity uses green, blue and gold. Creatures got horns, spikes and leaf crests, and bolder names and natures ("a fearless explorer", "grumpy until fed"). |
| No onboarding | First visit shows one card with three lines and one button: *A nookling is hiding. Offer 3 lures in order. Read its reaction.* Seen once, stored on the device. |

## Kept simple on purpose

- Still one creature a day, 6 lures, 3 slots, 5 offers. Nothing to unlock before playing.
- The onboarding is three lines, not a tutorial level.
- No timers, no lives to buy, no penalty for missing a day beyond the streak resetting.

## Next checks

- Playtest on Reddit (mobile app and web) with 5 first-time players: can they win without reading anything except the onboarding?
- Watch Journeys for drop-off between the intro and the first offer.

## Second pass: clear, not overwhelming (Dec 2)

Reviewed as a UI designer against "analog look, clear UI".

| Problem | Change |
| --- | --- |
| Pixel font everywhere made long text hard to read at small sizes | Pixel font only for display (titles, tabs, buttons, names, numbers); a clean rounded sans for everything you read. Smallest text 12 px |
| Dotted texture on the page, the dish, the slots and the card art competed with the scene | Texture lives only in the pixel art; page and frames are flat |
| A dashed tray around dashed and dotted slots | No tray; empty slots are flat paper, the next one is dashed and breathes, filled ones are white with an ink border |
| The disabled Offer button looked like a faded error | Disabled buttons are neutral paper with grey text and no shadow |
| A keyboard hint row on every screen | Moved into the how-to card, shown only where there's a keyboard |
| "Moth-lamp" wrapped onto two lines | Renamed to "Lamp" |
| Mixed corner styles | Square everywhere (`--radius: 0`) |
