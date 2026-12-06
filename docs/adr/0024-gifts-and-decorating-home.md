# 0024. Gifts from friends and decorating your Home

- Status: Accepted
- Date: 2026-12-06

## Context

A win added a friend to Home, and that was the whole lasting reward. Home looked the same for every player apart from who wandered in it, so there was little reason to open it again or to show it off. Playtesting also showed the Home tab's "+1" was easy to miss after a win.

## Decision

Every befriended nookling brings a gift. In Home you pick one of two keepsakes: one from the place you met it (a pond from Riverbank, a snowman from Pine ridge), and one the friend picked itself, often drawn in its own colors. The gift lands in your yard, and **Arrange** lets you drag any keepsake anywhere (arrow keys and Enter work too); **Done** saves the layout. Missed days bring nothing.

- The choice is shown in Home, not on the result card, so the end screen stays calm. After a win, the result's link to Home becomes a button that says a gift is waiting.
- Choices are seeded from the day (`giftChoices` in `src/shared/gifts.ts`), so everyone who befriends the same nookling sees the same two gifts. A pick is for keeps.
- On wide screens the big stage shows your yard while Home is open, so it is large enough to decorate; on phones the yard stays at the top of Home.
- The server checks that the friend is in your journal as befriended and that the gift is one of its two (`POST /api/gift`), and clamps every position into the yard (`POST /api/yard`). Stored in `nk:yard:{user}`, one field per friend.
- 16 keepsakes, drawn as string art in `src/client/decor.ts`, like the lures. Six take the nookling's palette.

## Consequences

- Every win now leaves a visible, personal mark, and every yard looks different, which is worth sharing.
- Players who befriended nooklings before this change find a gift waiting for each, one at a time.
- No inventory, currency or shop: the yard holds one gift per friend. If yards get crowded, a later change can let players put keepsakes away.
- The place keepsakes from ADR 0010 stay fixed around the edges; only gifts move.
