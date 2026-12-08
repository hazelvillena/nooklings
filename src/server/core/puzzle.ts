import { clueText, cluesFor, createRandom, hashString, luresFor, pick, shuffled, slotsFor, twistFor, type Lure } from '../../shared/nooklings';

/**
 * The secret ingredient that turns a public seed into a private answer.
 * It is never in the code: on Reddit it comes from the app's secret setting
 * `answerSalt` (set with `npx devvit settings set answerSalt`), loaded by
 * `loadAnswerSalt()` before any answer is worked out. The browser can draw the
 * day's nookling from the seed but cannot work out what it wants, and neither
 * can anyone reading the public repo.
 */
let ANSWER_SALT: string | undefined;

/** Use this salt for answers (the server's setting, or a test's own). */
export function useAnswerSalt(salt: string): void {
  ANSWER_SALT = salt;
}

function salt(): string {
  if (!ANSWER_SALT) throw new Error('The answer key is not set up yet.');
  return ANSWER_SALT;
}

/** The ordered lures today's nookling wants, e.g. honey, bell, berry. */
export function getAnswer(seed: string): Lure[] {
  const random = createRandom(hashString(`answer:${salt()}:${seed}`));
  return shuffled(random, luresFor(seed)).slice(0, slotsFor(seed));
}

/** Today's field note: one true thing about the answer, picked per seed. */
export function getClue(seed: string): string {
  // Wild Saturday has no field note: that is part of what makes it hard.
  if (twistFor(seed) === 'wild') return '';
  const options = cluesFor(getAnswer(seed));
  const random = createRandom(hashString(`clue:${salt()}:${seed}`));
  return options.length ? clueText(pick(random, options)) : '';
}

