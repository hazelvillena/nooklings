# 0025. Eight lures every day, and no ghost lures in the scene

- Status: Accepted (replaces the 7-lure basket of ADR 0013 and the dropped lures of ADR 0015)
- Date: 2026-12-06

## Context

Playtesters found plain days a little easy. With 7 lures the basket also left an empty cell in its 4-wide grid. The faded "ghost" lures other visitors had tried lay around the hideout; they competed with the nookling in the scene we had just made richer, few players knew what they meant, and they could read as a hint.

## Decision

- All 8 lures (the pinecone included) are in the basket every day, in a new order each day (the same for everyone, steady all day): 336 possible answers instead of 210. Phones show them in one row of 8, small phones and the desktop board in two rows of 4.
- Wednesday Whisper goes from 6 to 7 offers, because hearts alone give little to go on with 8 lures.
- Wild Saturday keeps being the hard day through its missing field note; it no longer adds a lure.
- The scene no longer draws other visitors' lures. The status line says how many have visited instead.

Simulated with a careful solver: plain days 96% (3.4 offers on average), Sunday Stumper 84%, Wednesday Whisper 98%, Wild Saturday 95% (3.7 offers), Four-spot Friday 100%.

## Consequences

- Plain days need one more round of thinking; Sunday Stumper becomes noticeably harder, which fits its name.
- The server still counts offered lures per day (`nk:hedge:{post}`); nothing draws them now.
- Answers for every date changed when this shipped, so a game in progress that day on the test subreddit may not match its earlier marks.
