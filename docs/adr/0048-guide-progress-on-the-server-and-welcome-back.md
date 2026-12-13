# 0048. Today's guide is kept on the server, and a simple welcome back

- Status: Accepted
- Date: 2026-12-13

## Context

Hazel placed her gift, then tapped "Visit your friend" on the feed card and was asked to place the gift again. The guide's memory of steps that only it knows (placing the gift, seeing Home, steps skipped, the finale) lived in one view's localStorage. Reddit's expanded view (and another device) may not share that storage, so the step came back. She also wanted coming back to a finished day to be simple: see your friend, then one clean offer of a practice round, with "not now" going Home.

## Decision

- **The server keeps a copy of today's guide memory** per player per post (`nk:guide:{post}:{user}`), returned with `/puzzle` as `guide` and saved with `POST /guide`. Each view merges its own copy with the server's: a step done anywhere stays done, a skip stays unless done, the finale stays seen. Reopening a step from the recap sends it as `reopened` so its skip is cleared. A view that knows more than the server (progress from before this) shares it on load. Guests and visitor rounds keep the device copy only. The mod-menu reset clears it.
- **Welcome back.** On a finished day with every step done or left for later and a practice round still to play, the game shows the scene for a moment (`motion.winHold`), then a small "Welcome back" window: "{Name} is happy you're back!", **Play a practice round**, and "Not now, go to my home". Once per visit (sessionStorage), and never over another dialog or a guide step.

## Consequences

Steps no longer come back between the inline post, the expanded view and other devices. One more small Redis key per player per post. If a step is still open on return, the guide resumes there instead of the welcome back.
