# Reddit setup: login, test subreddit, demo post

What Hazel does once, on their own computer, so we can playtest on Reddit and submit. About 10 minutes.

## 1. Developer account

1. Sign in to Reddit with the account that will own the app (it needs a verified email).
2. Open [developers.reddit.com](https://developers.reddit.com), sign in, and accept the developer terms.

## 2. Get the code and log in

Needs [Node](https://nodejs.org) 22 or newer (the repo pins 24 in `.nvmrc`).

```bash
git clone https://github.com/hazelvillena/nooklings
cd nooklings
npm install
npm run login      # opens the browser; approve the Devvit CLI
```

## 3. Make a test subreddit

1. Go to [reddit.com/subreddits/create](https://www.reddit.com/subreddits/create).
2. Pick a name (for example `nooklings_dev`; 3 to 21 letters, digits or underscores) and make it **Public**. Keep it small: judges need it under 200 members.
3. If you chose a name other than `nooklings_dev`, put it in `devvit.json`:

```json
"dev": { "subreddit": "your_sub_name" }
```

## 4. Playtest on Reddit

```bash
npm run dev        # devvit playtest: installs a private test build in your subreddit and watches for changes
```

It prints a link. Open your subreddit, then use the subreddit's **...** menu:

- **Nooklings: open today's post** creates today's post with its pinned comment.
- **Nooklings: new practice post** creates a random-seed post that never touches streaks.
- **Nooklings: reset my progress** clears your own game on a post, for testing.

## 5. For judging

The rules ask for a demo post that judges can open:

- The subreddit must be **public with under 200 members**, or keep it private and install [devvit-dev-bot](https://developers.reddit.com/apps/devvit-dev-bot) so admins can join.
- Install the app there, create a daily post, and play it once so the hedge, tips and pinned comment aren't empty.
- Then `npx devvit upload` to create the app listing at `developers.reddit.com/apps/nooklings`. **Don't publish**: the hackathon asks apps to stay unpublished until it ends.

## Troubleshooting

| Problem | Fix |
| --- | --- |
| `devvit: not logged in` | `npm run login` again |
| App name taken on upload | Change `name` in `devvit.json` (e.g. `nooklings-game`) |
| The daily post didn't appear at 00:00 UTC | The scheduler runs only on installed, uploaded builds; use the menu action meanwhile |
