# 0017. A weekly twist, soft sounds, and tips that live in the comments

- Status: Accepted
- Date: 2026-12-03

## Context

Six rounds of outside judging agreed on three gaps. The puzzle plays the same way every day, so a regular stops finding anything new by week two. The game is silent. And tips for the next visitor stayed inside the game, where the subreddit never saw them.

## Decision

- **Weekly twist.** Daily posts get one rule change on two weekdays (`twistFor`, `triesFor`, `TWISTS` in `shared/rules.ts`):
  - Sunday Stumper: 4 offers instead of 5.
  - Wednesday Whisper: the nookling only shows hearts; anything else is a quiet "·" (`hush`). 6 offers to make up for it.
  - Practice posts never get a twist.
- **Winnable, by simulation.** A careful player (each offer is a still-possible answer that splits the rest most evenly) wins about 93 % of Stumper days and 91 % of Whisper days. A unit test keeps both at 85 % or more and normal days at 95 % or more.
- The twist shows in the post title, the pinned comment, the feed card's date line, a HUD badge, a note on the How to play card, the opening status line, and the legend (Whisper).
- **Sound.** A small WebAudio synth (`client/design/sound.ts`): tap, one note per reaction, a chime on befriend. One mute button, remembered per device. No audio files.
- **Tips as comments.** A tip left in the game is also posted under the player's name as `Tip for the next visitor: >!text!<`. Spoiler tags keep it from ruining the puzzle for people reading the thread. The Tips tab shows the best ones from both places.

## Consequences

- Two days a week feel different, and the post title says so, which gives the sub something to talk about.
- Stats and share grids handle 4 to 6 rows (`MOST_TRIES`).
- Whisper share grids use ▫️ for hushed spots.
- Stumper streaks are harder to keep. That is the point, and the simulation keeps it fair.
