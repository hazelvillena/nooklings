# 0032. Starter names, a welcome yard, a steady Home, and shorter lines

- Status: Accepted
- Date: 2026-12-06

## Context

Judges meet the game on a new sub, in one visit. There, Names was empty and Home was a bare stump, so none of the rewards showed. Tapping Arrange hid the gift card, which made the whole of Home jump. And many lines in play said the same thing twice: the offers left were in the meter and in the caption.

## Decision

- **Starter names.** While a sub has fewer than 4 names of its own, the server adds the game's own names for the 5 days before today (`starterNames`). They read "Starter name", never a username, and drop out of Top namers. Real names replace them as the sub names its own.
- **A welcome yard.** A player with no friends finds three welcome nooklings at home (`welcome.ts`): Mopsy wears a bow, Puddle brought a lantern to arrange, Crumpet gave the stump its window (three looks and three places, never today's nookling; Thistle stands in). Their places fill the atlas until real friends take over. Their cards are dashed and stamped WELCOME, and they never count toward friends, rank or streak. Each real friend takes one's place.
- **A steady Home.** Arrange dims the gift card in place instead of hiding it, and the caption under the yard keeps two lines of room, so nothing moves.
- **One line, one job.** Captions drop what the screen already shows (offers left, "below"). Twist lines are a few words. The intro keeps each rule under ten words.
- **Motion that points.** A picked lure lifts out of the basket, the next step with the sub nudges once, and the phone's scroll cue is a fade with a small arrow instead of a tag over the text. All honor reduced motion.
- **Name votes as a list.** One even row per name, votes on the right, the leader highlighted.
- **Gifts stack on phones,** one per row, so names stay on one line.

## Consequences

A brand-new sub reads as alive without pretending to have players. `NEW_SUB=1 npm run preview` shows a sub on its first day.
