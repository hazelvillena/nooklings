# Reddit setup: login, test subreddit, demo post

What Hazel does once, on their own computer, so we can playtest on Reddit and submit. About 10 minutes. No need to create a subreddit: the CLI makes a private test one.

## 1. Developer account

1. Sign in to Reddit with the account that will own the app.
2. Open [developers.reddit.com](https://developers.reddit.com), sign in, and accept the developer terms.

## 2. Get the code and log in

Needs [Node](https://nodejs.org) 22 or newer (the repo pins 24 in `.nvmrc`).

```bash
git clone https://github.com/hazelvillena/nooklings
cd nooklings
npm install
npm run login      # opens the browser; approve the Devvit CLI
```

## 3. Register the app (this also makes your test subreddit)

```bash
npx devvit upload
```

The first upload registers the app (if the name `nooklings` is taken, it asks for another), creates a small **private test subreddit** for it, and installs the app there. You don't need to create a subreddit yourself. It also gives you the app listing link the hackathon asks for: `developers.reddit.com/apps/<app>`.

## 4. Playtest on Reddit

```bash
npm run dev        # devvit playtest: installs a test build in your test subreddit and watches for changes
```

It prints a link to the test subreddit. Open it, then use the subreddit's **...** menu:

- **Nooklings: open today's post** creates today's post with its pinned comment.
- **Nooklings: new practice post** creates a random-seed post that never touches streaks.
- **Nooklings: post the week's recap** posts the last seven days' names, namers and gold days now. Sundays post it on their own when the new nookling arrives.
- **Nooklings: reset my progress** clears your own game on a post, for testing.

To use a different small subreddit you moderate, run `npx devvit playtest <subreddit>`, or set `"dev": { "subreddit": "<name>" }` in `devvit.json`.

## 5. For judging

The rules ask for a demo post that judges can open:

- Submit the private test subreddit the CLI created; the organizers confirmed Reddit's admins can open it. The official rules also mention installing [devvit-dev-bot](https://developers.reddit.com/apps/devvit-dev-bot) in a private subreddit so admins can join automatically, so install it too. (A public subreddit under 200 members also works.)
- Create a daily post there and play it once so the hedge, tips and pinned comment aren't empty. Seed a few days of posts before submitting.
- Run `npx devvit upload` again before submitting so the listing has the final build. **Don't publish**: apps stay unpublished during the hackathon.

## Troubleshooting

| Problem | Fix |
| --- | --- |
| `devvit: not logged in` | `npm run login` again |
| App name taken on upload | Change `name` in `devvit.json` (e.g. `nooklings-game`) |
| `Playtest can only be used in a small test subreddit` | Use the test subreddit the CLI made, or another small one |
| The daily post didn't appear at 00:00 UTC | The scheduler runs only on installed, uploaded builds; use the menu action meanwhile |
