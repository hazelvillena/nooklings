# Game design

## The daily loop

1. **Feed card:** today's scene with a nookling's shadow in its hiding spot. Under it, a small line with the date, the place and the day's twist as one accent chip; the hook as the headline ("Who's hiding in an old tree stump?", or how your day went once you've played); one plain line on how to play; and the sub goal in plain words ("r/nooklings made 29 of 60 friends today", or "Goal reached! Every card is gold today."). One button: *Make a friend* (*Visit your friend* or *See what it wanted* once you've played). Phones get the short version of each line; very short cards keep the headline, goal and button.
2. **First visit only:** the two-card welcome (*How to play*, then *Play together*) opens first. When it closes, the scene's status bar becomes the hidden nookling's coach for one round: read the clue and tap 3 lures (the spots call out 1, 2, 3), *Offer them!*, then what to do with the marks that showed. A twist day leads with its one-line rule, and the marks it names are drawn as the marks themselves. Its × skips it; returning players never see it. When tips unlock, a bubble says so once. The welcome stays behind **?** (ADR 0035).
3. **Offer:** tap 3 of 8 lures (berry, acorn, bell, feather, honey, lamp, ribbon, pinecone) in order. Picks show 1-2-3 badges and the next slot breathes; the button counts down *Pick 3, Pick 2, Pick 1, Offer!*
4. **React:** each lure floats up, the nookling reacts, and only then does that lure's mark flip in: ♥ right spot, ? wrong spot, z not wanted. The legend stays on screen. After your very first offer, a one-time line explains a mark you just got, using your own lure ("? on the Bell: it wants it, just in another spot").
5. **Warmth:** the HUD shows only Offers left (5 pips). How close you are shows in the marks and in the nookling itself: it leans further out as your best offer warms up (a ♥ counts 1, a ? counts half), out of shadow from the first half. (Outside reviewers found a separate Trust meter confusing next to Offers left, so it was removed.) With each reaction it hops (♥), wiggles (?) or ducks (z). An offer plays in about 1.5 s, and a tap anywhere shows the rest at once.
6. **Befriend** within 5 offers: it hops out with hearts, and the result opens on its **reward card**: name, rarity, field facts and any new-place or rank ribbons. A short **summary window** shows how you did against everyone today (the share who befriended it, and the share who did it in your number of offers), with one main button: **Open {name}'s gift**, which takes you to Home to pick it. A miss gives a **Spotted** card instead, saved under Home, and its summary leads with Share. Closing the window hands over to **today's nookling as your guide**: one step at a time, a ring and (if you seem stuck) a small arrow on what to tap. A win: open the wrapped gift, place the keepsake as it drops into the yard, name it, pick tomorrow's place, leave a tip. A miss: see your home, then the last three. Every step can wait (×). When all are done or left for later, a **finale** shows the nookling bouncing, a recap and the countdown to the next one, with Explore your home; later that day the result just says "All done for today" (ADR 0035).
7. **Result**, under the card: offers used, % of today's visitors who befriended it, streak, everyone's tries; share to comments, leave a tip. The next step is **Join r/…** so tomorrow's nookling shows up in your feed.
7. **Logged out:** a guest plays the whole round. Their result swaps Share for one button, *Sign in to keep {name}*; signing in brings the round along and the guide picks up the rest of the day. Only signed-in rounds count toward the sub's numbers (ADR 0037).
7. **Visitors:** once today's nookling is met, two passing nooklings come by, just for fun. *Meet a visitor* on the result; each has its own place and rule (4 spots, then hearts only), a small bar says *Visitor 1 of 2 · just for fun*, and nothing they do counts: no Home, streak, stats, tips or names. Then *Back to today's nookling* (ADR 0038).
7. **Tomorrow:** a new nookling in a new place at 12:00 UTC (7 AM ET), so people can play in the morning.

## Keep it simple

Two tabs: **Play** (the puzzle, tips from other players folded under your offers, then your result) and **Home** (your friends wandering about, then Friends, Names and Places as three views). Every button says what it does. See ADR 0023 and ADR 0027.

## The reward loop

| Timescale | Reward |
| --- | --- |
| Seconds | Each reaction mark, a trust heart popping, the creature edging out |
| Today | The reward card: a new nookling (or a spotted one), its rarity, and ribbons for a new place or nook |
| Home | Every befriended nookling moves into your **home**, a meadow around a big old stump, and wanders about. Tap one to say hi. Each place you visit leaves a keepsake there (a pine, a mushroom, reeds...), so the home grows with you. Every friend also brings a **gift**: pick one of two. One is a keepsake from where you met; the other is the friend's own pick: a keepsake, an **accessory** it wears (bow, halo, flower crown, leaf hat) or the next **stump upgrade** (window, moss roof, lantern...). **Arrange**, a small tag in the yard's corner, drags keepsakes anywhere in the yard (ADR 0024, ADR 0028) |
| Weeks | Two collections: **Friends** you've befriended, and **Places**: 13 places with 3 nooks each. Find all 3 in a place to earn its postcard, drawn from that place with the friends you made there |
| Together | The hedge fills with everyone's misses, tips help the next visitor, scores and names gather under one pinned comment, and **Join r/…** brings tomorrow's nookling to your feed |

## Why it's rewarding

| Hook | Mechanic |
| --- | --- |
| Anticipation | A shadow with shining eyes: who is it today? |
| Variable reward | Fifty hand-designed nooklings, each with its own look, face, size, nature and rarity (29 common, 12 uncommon, 7 rare, 2 legendary) |
| A world to discover | 13 places (meadow, pine ridge, riverbank, mushroom grove, autumn lane, mossy ruins, paddy at dusk, sandy cove, lantern hollow, crystal hollow, berry thicket, birch wood, cactus flats), each with its own water, props and lore, and 5 hiding spots: hedge, tree stump, fallen log, mossy rocks, roots of a big tree |
| A moment to finish on | The reward card: the creature hops in, rarity tag, stamp thump |
| No empty-handed days | A miss becomes a greyed *Spotted* journal entry |
| Progress you can see | It climbs out of the nook as you get closer |
| Collection | Friends cards in rows of 7 with empty slots to fill, and 7 place postcards |
| Social proof | "71% of today's 42 visitors befriended it" and the tries chart |
| Gentle streaks | Missing a day restarts at 1, never punishes mid-day. Only befriends extend it. |
| For everyone | Warm, earthy palettes; coral hearts; green, blue and gold rarity; crowns include horns, spikes and leaf crests |

## Network effects (each player makes it better for the next)

- **Growing hedge:** every lure from a missed offer falls into the hedge and stays for everyone. Bare when it arrives, full by the end of the day. All of them, not only the ignored ones, so the hedge is a trace of the crowd and never a free hint.
- **Field notes (tips):** after finishing, leave one note from fixed phrases ("It likes sweet things."). They fold under your offers in Play and unlock once you have 2 offers left (after the 3rd offer on a normal day); likes rank them.
- **Score replies:** results post as the player's reply under the post's one pinned comment, so the thread is a conversation, not spam.
- **Crowd naming:** players reply to the pinned comment with `Name: Something`. The field name is the nookling's kind ("a thimble"), never its name, so the result screen has a **Give it a name** row (folded, showing the leading name): the sub's top three with their votes (tap one to back it) and a one-word field to suggest your own. Suggesting posts `Name: X` as your own reply under the pinned comment, so upvotes and mods there decide; backing adds a vote to that name without another comment, and can move to a different name until the day ends. When the next nookling arrives, the top-voted name is locked in: it becomes the nookling's name in Home and on cards, is announced on that post's pinned comment, and is credited in the next day's post. Suggestions are one word, letters only, with a small blocklist; Reddit's own moderation removes the rest.
- **Sub goal:** every day the sub has a shared target of friends made (a little above yesterday's). The result and the feed card show the bar; when it's reached, the pinned comment says so and that day's card turns gold in everyone's Home.
- **Unique names:** a kind ("Bramble") can't be suggested as a name, and a name already locked in for an earlier nookling is skipped for the next one.
- **Tips merge:** tips are fixed phrases, so the same tip from a second player becomes a ♥ on the first instead of a copy.

## Rules

- Answer: 3 different lures in order out of 8 (336 possibilities). Same for everyone that day. See ADR 0025 (8 lures replaced the 7 of ADR 0013).
- 5 offers. Each offer is 3 different lures. Twist days change one rule (see Weekly twist).
- Reactions per spot: right lure right spot = loves; wanted lure wrong spot = curious; not wanted = ignores.
- Demo ("practice") posts use a random seed and never touch streaks.

## Planned

- Streak flair tiers.

## After a miss

When the fifth offer misses, the result shows the answer as three lure chips ("It wanted Honey → Berry → Bell"), and the reveal card adds a "Wanted" row. A miss should teach, not just end. The answer is only sent once that player's game is lost, never before.

## Feed card

The inline card shows today's place and the nookling's eyes, the live hook (visitors, % who made friends) and, once the sub has started naming it, the current favorite ("The sub is calling it Fig"), so the comments feel alive before anyone taps.

## Daily rotation

Daily posts rotate place, body and crown: every run of 13 days visits all 13 places once in a shuffled order, and no place, body or crown repeats two days running, even across runs (`rotation` in `shared/day.ts`, tested over 700 days). Practice posts still roll freely. The sub can override the place for tomorrow (see below).

## Weekly twist

Sunday Stumper gives 4 offers. Wednesday Whisper shows only hearts (anything else is a quiet ·) and gives 7. Four-spot Friday wants 4 lures in 4 spots, with the usual 5 offers. Wild Saturday is the hard one: no field note, with 5 offers. A careful player still wins about 9 days in 10 on Sunday and Wednesday, every time on Friday, and about 95% on Saturday, mostly in 4 offers (simulated in the unit tests). See ADR 0017, ADR 0020 and ADR 0021.

## Sound and tips

Soft synth sounds for taps, reactions and befriending, with one mute button. Tips left in the game are also posted as spoiler-tagged comments, so the thread shows them too. See ADR 0017.

## The sub picks tomorrow's place

The pinned comment and the result screen offer the places not seen in the last three days. `Place: X` replies with the most upvotes at 7 AM ET decide where the next nookling hides; the feed card, post title and opening line credit the sub. See ADR 0018.

## Honest tips

Tips nudge, never solve: wanted lures are named only by kind and no tip names a spot. A tip can only claim what its writer saw: "It really loves sweet things" needs a heart on a sweet lure in their own offers, "It didn't care for the acorn" needs a z for it, and so on (`noteIsBacked` in `shared/rules.ts`, checked on the server too). The form only offers lures that qualify. Mid-game, tips stay blurred until tapped, like a spoiler tag.

## Arrival time

The daily post goes up at 12:00 UTC. One evergreen post always plays the current daily post's nookling, so a link shared outside Reddit never goes stale (ADR 0036). Every in-game time is shown on the player's own clock (7 AM in New York in winter, 8 AM in summer), never a fixed "7 AM ET".

## The basket remembers

Each lure tile carries what you've learned from your own offers: ♥ (got a heart somewhere), ? (wanted, in another spot) or z (not wanted, and the tile fades). The deduction stays yours; the bookkeeping doesn't.

## Critter lineup

A cast of **50 hand-designed nooklings** (`src/shared/roster.ts`), each with its own name, look, size, face and nature: Dimple the tiny sprout who naps in teacups, Bramble the grumpy horned loaf with glowing eyes, Wispet the one-eyed ghost with a cold blue flame, Mopsy who can't see past its fringe, Wickle with spectacles and a mustache, Starling the legendary star that falls from the sky. They are drawn from 11 bodies (including egg, loaf and ghost), 24 crowns (antlers, a snail shell, a crystal cluster, a knitted beanie, a flame...), 13 patterns, 14 eye styles (button, wink, star, sly, spectacles, one big eye, three eyes, a fringe...), 11 mouths (cat, fang, tongue, beak, tusks, buck teeth...), extras like whiskers, brows, a snout, a mustache, a sweat drop or a bandaid, 7 tails and 29 color families. Sizes run from Pebble (5 cm, drawn at 0.74 scale) to Grizzle (34 cm); everyone stands on the same ground line, and ghosts float. Dark nooklings have glowing eyes. Reactions share one face language on every nookling (^ ^ loves, eyes shut ignores, an o when curious), so the puzzle always reads the same. 29 common, 12 uncommon, 7 rare, 2 legendary; legendary nooklings carry sparkles wherever they go. A contact sheet of all 50 is in the project files.

## Names, repeats and special days

- Daily posts walk the cast in order, one a day from Dimple on 2026-12-07, so all fifty visit before anyone returns, and no two neighbours share a body or a crown. A nookling keeps its own colors unless they'd blend into the place's hedge (about 7% of pairings), when it borrows the body color that stands out most.
- An offer you already made is blocked ("Already tried"); the server refuses it too, so a slip never costs a try.
- Backing a name from the game counts as a vote on it instead of posting another comment.
- Special dates (New Year, Valentine's, April 1, Halloween, Dec 24, 25 and 31) bring a holiday nookling: always legendary, named on the feed card and in the game.
- The reward card can share to the comments right away, next to "Help name it".

## Winter holidays

On Dec 24, 25, 31 and Jan 1 snow has fallen on whatever place the nookling hides in: the ground turns pale, flowers become holly, water ices over, and flakes and drifts settle on open ground. Every holiday visitor (those four days, Feb 14, Apr 1 and Oct 31) wears a striped scarf in the day's colors, and the feed card leads with it.

Snow also caps tree crowns, grass and moss.

## The sub's field guide

Home lists every nookling the sub has named, newest first, with who named it and a ★ for gold days. Ones you met open their journal card. A sub with fewer than 4 names also shows the game's own **starter names** for the days just before, tagged as such, so a new player sees what the list becomes (ADR 0032). The pinned comment carries a live tally of today's name and place votes, refreshed at most once a minute. See ADR 0020.

Every Sunday the app posts a recap of the week: each visitor and the name the sub gave it, who named it, friends made, gold days, the week's namers and an all-time hall of fame. Sunday's pinned comment links it.

## Field rank flair

Friends earn a field rank: Seedling (1), Forager (3), Tracker (7), Naturalist (15), Nook Keeper (30), Old Oak (60). Home shows it as a flair pill, with how many friends the next rank takes. One tap wears it as user flair in the sub ("🌿 Nooklings Tracker · 9 friends"), and it updates itself after each new friend. It is opt-in, since it replaces any flair you had; tapping again takes it off. Reaching a rank adds a ribbon to the reward card.

## Eyes in the dark

Before your first offer, two glowing eyes watch from the hole, on the feed card too. As you get closer it leans out and its colors show.


## The 150 worlds

From 2027-01-26 each day is one of **150 worlds** (`src/shared/worlds.ts`, ADR 0049): a kelp forest, the inside of a hive, a rowing boat among lilies, a pumpkin with the lights on. Each has its own picture, hiding spot and animal nookling, from Ollopod the sea otter to Batrick the vampire bat.

- Daily posts walk the list in order. Twelve kinds of world take turns, so neighbours look different, and the round of 145 repeats after about five months. December 24, 25 and 31 borrow the snow globe, igloos and northern lights.
- Five worlds belong to their day and are always legendary: New Year (January 1), Valentine's (February 14), Easter, midsummer (June 21) and Halloween (October 31).
- The vote for tomorrow's place offers four worlds from further along the list; the winner brings its own nookling.
- The cast of fifty keeps every day before that date, and still turns up as visitors, welcome friends and practice rounds.

## The dish keeps its places

Removing a lure empties only its own spot. After each offer, lures that got a heart stay put in the next dish (marked ♥), so you only move the rest. Tap a spot to take its lure out.
