# 0029. The answer key is a secret setting, not code

- Status: Accepted
- Date: 2026-12-06

## Context

Each day's answer comes from the public seed plus a salt. The salt was a constant in `src/server/core/puzzle.ts`. With the repository public, anyone could compute every day's answer, and the old value stays in git history.

## Decision

- The salt is a global secret app setting, `answerSalt`, declared in `devvit.json` (`isSecret: true`, no default). It is set once with `npx devvit settings set answerSalt` to a long random value that is never committed.
- `core/secret.ts` loads it once per server instance. `/api/puzzle` and `/api/offer` answer 503 ("still being set up") until it is set, instead of falling back to a key anyone could read.
- Tests set their own key with `useAnswerSalt()`. The local preview never used the real answer.

## Consequences

- The public repo reveals no answers, as long as the secret is set to a value that has never been in git.
- Setting a new key changes the answers of days already in play. That's fine before launch. After launch, change it only at a day's rollover.
