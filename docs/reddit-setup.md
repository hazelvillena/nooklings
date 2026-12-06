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
- **Nooklings: start over as a new player** (on a post) also clears your own Home: friends, journal, yard, streak and flair setting. You see the game as a judge does, welcome yard included. Sub-wide data and other players are never touched. Flair you already wear stays on Reddit until you take it off.

To use a different small subreddit you moderate, run `npx devvit playtest <subreddit>`, or set `"dev": { "subreddit": "<name>" }` in `devvit.json`.

## 5. Set the answer key (once)

Each day's answer is salted with a secret app setting, not with anything in the code (ADR 0029). Until it is set, the game answers 503.

```bash
npx devvit settings set answerSalt   # paste a long random value, e.g. from: openssl rand -hex 32
```

It is global to the app, so every subreddit it's installed in uses it. Never commit or share the value.

## 6. For judging

Our subreddits: **r/nooklings** (public, the demo) and **r/nooklings_game_dev2** (private, the CLI's test sub).

- Install a new build in the demo sub with `npx devvit install nooklings`. Installing creates today's post at once; the menu's **Nooklings: open today's post** finds or creates it later.
- Also install [devvit-dev-bot](https://developers.reddit.com/apps/devvit-dev-bot) there so admins can always join, and keep it under 200 members.
- Play the post once so the hedge, tips and pinned comment aren't empty, and keep a few days of posts before submitting.
- Run `npx devvit upload` again before submitting so the listing has the final build. **Don't publish**: apps stay unpublished during the hackathon.

## Troubleshooting

| Problem | Fix |
| --- | --- |
| `devvit: not logged in` | `npm run login` again |
| App name taken on upload | Change `name` in `devvit.json` (e.g. `nooklings-game`) |
| `Playtest can only be used in a small test subreddit` | Use the test subreddit the CLI made, or another small one |
| The game says it's still being set up (503) | Set `answerSalt` (step 5) |
| The daily post didn't appear at 12:00 UTC | The scheduler runs only on installed, uploaded builds; use the menu action meanwhile |
