# 0047. Never crop the nookling, and a quiet "Skip to the end"

- Status: Accepted
- Date: 2026-12-13

## Context

On the live post (v0.0.47) Hazel found the befriended nookling cut off at the bottom of the scene after the win: on a phone the scene gets shorter once the results and a two-line message take room, the camera stayed centred on the world, and the nookling stands on the path below the nook. She also wanted a way past naming, tomorrow's place and the tip, straight to the wrap-up, without it feeling pushy.

## Decision

- **The camera keeps the nookling in frame.** `Scene.resize` has a box it must always show: the nook (with room for side peeks and the bubble) while it hides, and once befriended also the path where it lands, its feet and shadow. A short frame first slides the view; only if that is not enough does it zoom out a little. Wide screens already show the whole world and don't change. `setBefriended` re-frames once as it hops out.
- **"Skip to the end".** Small soft text beside the guide's button on the name, place-vote, tip (and, after a miss, Home) steps, when two or more of them are left. It leaves them all for later and opens the wrap-up ("Explore your home"). The recap there still lets you go back to any of them. The × still skips one step.

## Consequences

No game state crops the nookling at any phone height we test (320 x 568 to 393 x 852, including a two-line message). On very short frames the scene is a little wider-angle after the win. Skipping is one quiet tap and never shown during play.
