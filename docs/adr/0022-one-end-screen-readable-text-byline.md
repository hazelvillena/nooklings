# 0022. One end screen, readable small text, and a byline

- Status: Accepted
- Date: 2026-12-05

## Context

The hackathon's judging tips ask for "a clear result card that offers a meaningful next step" and warn "don't overwhelm players with multiple end screens". A finish showed two: a reward card in a modal, then the result screen behind it. The tips also ask for legible text, and our smallest text was 11 px. And they list attribution among the essentials of a start screen, which the feed card lacked.

## Decision

- The reward card is no longer a modal. It leads the result, in the page: the same card (kicker, art, name, rarity, collection ribbons, facts, stamp), then the outcome line, Share, the sub goal and Help the sub. A fresh finish scrolls to it and plays the hop-in, stamp and ribbons; a return visit shows the same card quietly. Keyboard focus lands on Share.
- The smallest sizes go up: `--text-2xs` 11 to 13 px, `--text-xs` 12 to 13 px, `--text-sm` 13 to 14 px.
- The feed card credits the maker beside the title ("by u/…").

## Consequences

- One end screen instead of two, and nothing to dismiss before the next step.
- On a phone, Share sits below the card, one scroll down, so the creature gets the first look.
- The 320 x 568 phone scrolls about 100 px on the Play tab instead of 70.
