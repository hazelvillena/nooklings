# 0020. Four-spot Friday, the sub's field guide, and a live tally

- Status: Accepted
- Date: 2026-12-03

## Context

Judge 11 scored 16.5 of 20 and named the gaps: the core loop is the same every day but two; names the sub picks only show in each player's own journal; picks made in the game count in Redis but are invisible on Reddit; the feed card shows an empty hole; on phones the caption covers the scene and wide hideouts are cropped; holidays are snow on a summer meadow; tips unlock early enough to give a slot away.

## Decision

- **Four-spot Friday.** Fridays the nookling wants 4 different lures in 4 spots, with the usual 5 offers (`twistFor` returns `four`; `slotsFor(seed)` gives 3 or 4). Offers, tips ("second", "third") and the dish follow the day's spot count. A careful solver still wins every game in 5 (unit test); people have more to keep track of.
- **The sub's field guide.** `/api/journal` also returns `guide`: every nookling the sub has named (`nk:names`), newest first, who named it, and gold days. Home lists it under the journal; ones you met open their card.
- **Live tally.** After a name or place vote from the game, the pinned comment's foot is rewritten with the running name and place counts, at most once a minute (`updateTally`, lock `nk:tally-lock:{post}`). The sub-goal line is kept above it.
- **Eyes in the dark.** Before anyone has offered, the silhouette in the hole has two glowing eyes (the pixels that change when it blinks; sleepy eyes light their lids). The silhouette sits a little higher so the eyes clear every rim.
- **Phones.** The caption docks under the world as a strip. The log and rocks hideouts were trimmed and the crop widened to 120 art pixels, so every hideout sits whole in a phone frame.
- **Holidays.** On Dec 24, 25, 31 and Jan 1 the place itself is snowed in (pale ground, holly, icy water). Every holiday visitor wears a striped scarf in the day's colors.
- **Tips** unlock after 3 offers instead of 2. After you leave one, the result shows your tip's words.
- **Judge 12 follow-ups.** Small labels (place name, date line, counts, keys, name chips) use the body face, since the pixel font's B, C and 5 read as G, O and S under about 14 px. Journal cards on dark grounds use light ink, and card meta text is full ink. No creature's nature names a lure kind, so it can't contradict the field note. The feed card says "Offer 4 lures" on Fridays. Twists get a short status line (`TWISTS[...].short`); the full rule stays in the how-to. Short phones get a shorter world so the basket and Offer start on screen, and the reward card's buttons stick to its bottom. The opening line says the faded lures are what other visitors tried.

## Consequences

- One more weekday plays differently; three of seven days now change a rule.
- The pinned comment changes during the day; its first part never does.
- The tally can lag a vote by up to a minute.

## Addendum: the thread in the game

- **From the comments.** Once you've finished, the result shows the thread's top 3 comments right now (replies under the pinned comment and top-level comments), most upvoted first, each a tap back to the comment on Reddit. Spoilers stay hidden (`quoteText`); comments never show mid-game, since they can name the answer.
- **The goal's clincher.** The pinned comment's "Sub goal reached!" line names the player whose friend got the sub there.
- **Change your place pick** until the day ends; your vote moves with you.
- **Twist days teach their own dish** in the how-to: 4 spots on Fridays, hearts and dots on Whisper days.
- **The reward card leads to the sub.** Its second button is "Help name it": it lands on Play's Help the sub card, and Home gets a +1 badge (the friend has already moved in and is welcomed when you visit). Judge 13 found "Take it home" sent most players past naming and the place vote.
- **Small details.** Narrow phones keep the twist as a short tag ("4 spots"); a loss is shared as "stayed hidden in an old tree stump", not "the hedge"; saying hi in Home floats a heart with a soft chime; the field guide names the sub's top namers.
- **Your dish keeps its places.** Removing a lure empties only its spot; the next pick fills the first empty one. After an offer, lures that got a heart stay in their spots for the next one (a small ♥ marks them); picking one again from the basket leaves it there, and tapping its spot takes it out. Judge 14 found removals shifted lures you had placed, in a game where position is the puzzle.
- **Desktop tidy-up.** Tile badges sit inside the tile's corners; tips lie flat on wide screens; the reward card fades into its buttons so short screens show it scrolls.
- **Judge 15 follow-ups.** Tip likes toggle (`DELETE /api/notes/:id/like`). The opening line always says what's special today, when the sub voted the place, and what the faded lures are. The pinned comment's tally credits votes cast in the game ("Meadow 7 (3 from the game)"). Halloween scatters pumpkins and bats over whatever place it is.
- **Judge 16 follow-ups.** Tips unlock with 2 offers to go (`tipsUnlockAfter`: 2 on Sundays, 3 on normal days and Fridays, 4 on Whisper days). Enter offers a full dish even when a lure tile has focus. Picked lures land at once. Short screens keep the scene and dish in view after an offer instead of scrolling to the new row, and the how-to fades at its bottom so it reads as scrollable. Solving in 1 or 2 offers earns a "Sharp eye ★" ribbon on the reward card.

## Addendum: the Sunday recap

- **A weekly post.** When Sunday's nookling goes up (00:00 UTC), the app first posts a recap of the seven days before: each visitor (linked to its post), the name the sub gave it and who gave it, friends made out of visitors, and gold days, then the week's namers and an all-time hall of fame of names that stuck (`weeklyRecap`, `topNamers`; `postWeeklyRecap` in `core/post.ts`, once per Sunday via `nk:recap:{date}`). Sunday's pinned comment links it. Names lock before the recap is written, so Saturday's name is in it.
- **Why.** Judges kept asking for a reason to come back beyond today's post and a place where namers get credit. A plain text post is the most Reddit-native shape for that: it gathers its own comments, shows in the feed between dailies, and needs no extra UI.
- **Failure is quiet.** If the recap can't be posted, the daily post still goes up without the link.

## Addendum: field rank flair

- **Ranks.** Friends made earn a field rank (`FIELD_RANKS`, `fieldRank`): Seedling 1, Forager 3, Tracker 7, Naturalist 15, Nook Keeper 30, Old Oak 60. Home shows it as a flair pill and how far the next rank is; reaching one adds a "New field rank" ribbon to the reward card.
- **Opt-in flair.** "Wear it as flair" sets the player's user flair in the sub to `flairText` ("🌿 Nooklings Tracker · 9 friends"), moss green with light text, through the app account (`POST /api/flair`, `nk:flair:{user}`). Each new friend refreshes it. Tapping again removes it. It is opt-in because it replaces whatever flair the player had.
- **Why.** Judges asked for something that shows up in the rest of the sub: flair puts the game next to the player's name in every thread, which is how Reddit communities show belonging.
- **If Reddit refuses** (a sub that turned user flair off, or an app without flair rights), the player sees a plain line saying so and nothing else changes.

## Addendum: judge 17 follow-ups

- **Your name vote can move.** Backing a name from the game can switch to another name, or to your own suggestion, until the day ends; the old name loses the back (`nk:name-backed:{post}:{user}`, `myNameBacked`). A name you suggested yourself is your comment in the thread and stays.
- **One promise for the place vote.** Before and after you pick, it says your pick counts with the Place: replies and the most votes at rollover win.
- **Actions before reading on phones.** The result goes share, sub goal, Help the sub, then who befriended it, the thread's comments and the day's numbers.
- **Short phones.** Offers left shrinks to its pips at the bottom corner of the world, clear of the nook. Under 340 px the wordmark tightens so the place name shows whole.
- **Snow sits on leaves.** On snow days tree crowns, grass and moss get a lumpy white cap.
- **Whisper-day tips** hide the "?" and "z" templates, which nobody can back that day.
- Place names keep their capitals in card facts and Home captions.
