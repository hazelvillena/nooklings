# 0037. Guests play logged out, and signing in keeps the round

- Status: Accepted
- Date: 2026-12-06

## Context

Every API route needed a signed-in user, so a logged-out visitor (an incognito window, a shared link, a Devpost visitor) saw "Sign in and open Nooklings from its post to play" and a try-again screen. Reddit's guide for Devvit games asks for the opposite: don't gate the core experience behind a login wall, and prompt for sign-in at a natural stopping point, saving the round across it (developers.reddit.com/docs/guides/logged-out-users).

## Decision

A logged-out visitor plays today's whole round as a guest.

- The client makes a random guest id on the device (`nooklings:guest` in localStorage, or memory in private mode) and sends it as `?g=` on every API call. A signed-in visit forgets it.
- `requirePlayer()` serves `/puzzle`, `/offer` and `GET /notes` to a guest under the user id `guest:<id>`. Without an id, `/puzzle` still answers with a fresh round, so the feed card shows the day. Guest games expire after 3 days.
- A guest's offers touch nothing shared: no hedge, stats, sub goal, journal, streak or flair. The response says `guest: true`.
- Everything else (gift, Home, naming, place vote, tips, likes, Join, Share) stays signed-in only. On a guest's result, Share is replaced by one button, "Sign in to keep Dimple", which opens Reddit's login prompt (`showLoginPrompt`). The finish window's main button says the same, the Home tab and tip hearts ask to sign in, and the day's guide waits.
- After signing in, the next `/puzzle` carries the old guest id: if the account hasn't played this post, the guest round moves to it (`claimGuestGame`), its offers go into the hedge, and a finished round counts as if played signed in (stats, goal, journal, streak, flair). Then the guide picks up the rest of the day.

## Consequences

Anyone with the link can play. The sub's numbers stay honest, since only signed-in rounds count. A guest can replay by clearing storage, which only affects their own unscored round. Preview with `GUEST=1 npm run preview`.
