# 0014. The community names each nookling in the comments

- Status: Accepted
- Date: 2026-12-03

## Context

The pinned comment already promised "the top-voted name goes in the journal", but nothing read it. Naming is also the most Reddit-native thing the game can do: it uses comments, upvotes and moderators, not a custom vote UI.

## Decision

- Players reply to the pinned comment with `Name: Something` (one word, letters, 2 to 14 long, small blocklist). The same name from several people adds up their upvotes; ties go to the earliest.
- While the day is open, `/api/puzzle` returns the current leader (cached 2 minutes) and the result screen shows it with a **Suggest a name** button that opens the pinned comment.
- When the next daily post is created, the leader is locked in (`nk:names` by seed), announced by editing yesterday's pinned comment, and credited in today's pinned comment.
- The locked name replaces the field name in text (cards, Home, result). The field name still seeds the art, so the creature never changes shape.

## Consequences

- No free text is ever stored or shown from our own input; names come only from Reddit comments that survived Reddit and moderator removal, and pass our filter.
- Reading comments costs a Reddit API call at most every 2 minutes per post.
- Demo posts never lock in a name (no next day), but still show the live leader.

## Amendment (Dec 3): name it without leaving the game

An outside review said few players would leave the game to type a formatted comment. The result now has a **Name it** card: the top three names with votes, tap one to back it, or type your own. `POST /api/name` posts `Name: X` as the player's own reply under the pinned comment (`runAs: 'USER'`, the same permission as sharing), once per player per day, and clears the 2-minute cache so it shows up right away. Backing a name is a reply, not an upvote, because apps can't vote as the user; the tally already adds up same-name replies.
