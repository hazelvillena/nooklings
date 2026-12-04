# 0021. Wild Saturday: one harder day a week

- Status: Accepted
- Date: 2026-12-04

## Context

Every fresh judge round named the same gap in daily content: most days take 2 to 4 offers and are solved the same way. Hazel chose between one harder day a week and keeping every day cozy, and picked the harder day.

## Decision

Saturday is **Wild Saturday**, the hard one. A pinecone joins the basket, so the answer is 3 of 8 lures instead of 3 of 7 (336 possible answers instead of 210), and there is no field note: the note box says it was torn out. Offers stay at 5.

- `LURES` now holds 8; `BASKET` is the everyday 7 and `luresFor(seed)` gives today's. `getAnswer` shuffles today's basket, so answers on other days are unchanged, and the pinecone is only ever wanted on Saturdays (unit test over a year). The server refuses an offer with a lure outside today's basket (`inBasket`).
- `getClue` returns nothing on Saturdays.
- A minimax solver wins about 95% of Saturdays in 5 offers, most in 4 (unit test), against 100% on a normal day. People will lose more often, which is the point; the answer still shows after a miss.
- Phones show the 8 lures as 4 + 4; the desktop toolbar keeps one row with slightly smaller labels. Keys 1 to 8 pick lures. The how-to, the feed card line and the twist badge ("Wild") say what's different. Winning earns a "Tamed a Wild Saturday ★" ribbon.

## Consequences

- Four of seven days now change a rule; Monday, Tuesday and Thursday stay the plain cozy game.
- Saturday is the day to brag about, so the shared grid matters more there.
- Hedges count 8 lures; the pinecone stays 0 on other days.

## Addendum: judge 18 follow-ups

- **Tap fix on short phones.** Picking a lure no longer removes the coach line under the world (it goes with the next offer), so nothing shifts under a finger that is still down. A spot ignores a click that arrives within 600 ms of a basket press, so a release that lands on a spot can't take a kept heart out.
- **Short screens after an offer** scroll just enough to show the dish and Offer once the reactions and caption are done. The field note is slimmer there.
- **Stats bars** use a mid ink fill, so the biggest bar reads at a glance.
- **Every twist day's feed card** leads with its twist ("Sunday Stumper: one offer fewer today.").
- **Phones show the thread's top 2 comments** on the result, not 3.

## Addendum: judge 19 follow-ups

- A refused name says why (`nameRefusal`): not one word, a field-guide name for another nookling, or a word that can't be used.
- "Winter Eve visitor" reads "a winter eve visitor" mid-sentence.
- Friday's how-to reads "Today it wants 4 secret lures".
