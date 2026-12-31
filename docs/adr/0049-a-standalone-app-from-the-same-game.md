# 0049. A standalone app from the same game

- Status: Accepted
- Date: 2026-12-31

## Context

Nooklings should also be an iPhone and Android app, with no Reddit in it. The game's screens are plain TypeScript and canvas and already fit a phone. What ties them to Reddit is small: the server that keeps the answer and the save, a few Devvit calls, and the community features (votes, tips from others, comments, flair).

## Decision

- **One game, two hosts.** `src/client/host.ts` holds everything the game asks of its surroundings. The app's build swaps it for `mobile/src/host.ts`, and `src/client/game.html` is used by both. A `solo` flag picks the app's words where Reddit's don't apply. Reddit's behavior does not change.
- **Capacitor 9** wraps the web build in native projects. A rewrite in Swift, Kotlin or a game engine would redo finished work and split the game in three.
- **Offline, no server.** `mobile/src/local-game.ts` answers the same requests as the Reddit server, from the shared rules, and saves on the phone. No accounts, analytics or ads, so there is no data to protect and nothing to host.
- **Its own answer key.** An app's code can be read by anyone, so its answers can. It uses its own fixed key and never Reddit's secret one, so reading the app tells nobody Reddit's answer.
- **Community features become personal.** You name the nookling, you pick tomorrow's place, and hints come from the puzzle itself.
- **The day starts at 6 AM on the phone's clock.** Reddit's stays at 12:00 UTC, one moment for everyone.
- **iPhone only on iOS, portrait.** iPads run it scaled up. A real iPad layout can come later.

## Consequences

- A change to the game reaches both versions. Anything new that talks to Reddit must go through `host.ts`, and anything that says "the sub" needs a `solo` twin. `npm run play` fails if Reddit's words show up in the app.
- Moving the phone's clock gives early access to a day. With no leaderboard that only spoils your own surprise.
- New content ships as an app update.
- Saves don't move between phones by themselves, beyond the phone's own backup.
