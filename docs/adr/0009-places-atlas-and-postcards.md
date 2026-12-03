# 0009. A second collection: the places atlas, with postcards

- Status: Accepted
- Date: 2026-12-02

## Context

Hazel asked to treat the reward loop as a whole: collecting nooklings, but also the worlds you enter. With 7 places and 5 hiding spots ([0007](0007-worldbuilding-and-hd-rendering.md)), each day already happens somewhere specific, but nothing kept track of it. Places are easy to remember and recognise, which makes them a good thing to collect.

## Decision

Add **Places** next to the nooklings in the journal (now the Home tab, see [0010](0010-home-for-friends.md)). Each place has a card: locked until visited, then a code-drawn view, then a postcard once every nook (hiding spot) there has been found. Progress is derived from the journal's seeds in `src/shared/atlas.ts`, so the server stores nothing new. The reward card shows ribbons for a new place, a new nook, or an unlocked postcard. Postcard art comes from Hazel's own sketches as WebP files in `src/client/assets/postcards/`, inlined into a lazy chunk that loads only when the atlas opens. Places without art yet show a code-drawn postcard.

## Consequences

- Two collections at different speeds: a nookling every day, a postcard every few weeks. That gives both a short-term and a long-term reason to come back.
- No migration or new Redis keys; old journals light up the atlas right away.
- Postcard art adds about 150 KB to a chunk loaded on demand; the feed card and first game load are unchanged.
- Hazel can finish the set by adding art for Meadow, Pine ridge, Autumn lane and Mossy ruins.

## Amendment (2026-12-03): postcards drawn from the scenes

Hazel chose to drop the two hand-painted postcards, since judges read them as a different style. An explored place's postcard is now drawn in code (`buildPostcard` in `client/world.ts`): that place's world with the friends you made there standing in front of the nook, plus a "Greetings from" label. Every place, including new ones, gets one automatically, and the 150 KB art chunk is gone. The source images stay in `src/client/assets/postcards/` but nothing loads them. Tapping a place card (or a journal card) in Home opens a detail window.
