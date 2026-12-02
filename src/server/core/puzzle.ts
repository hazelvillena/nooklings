import { createRandom, hashString, LURES, shuffled, SLOTS, type Lure } from '../../shared/nooklings';

/**
 * The secret ingredient that turns a public seed into a private answer.
 * This file is bundled only into the server, so the browser can draw the
 * day's nookling from the seed but cannot work out what it wants.
 * Change it before launch so the published repo does not reveal answers.
 */
const ANSWER_SALT = 'nooklings-hedge-salt-v1';

/** The ordered lures today's nookling wants, e.g. honey, bell, berry. */
export function getAnswer(seed: string): Lure[] {
  const random = createRandom(hashString(`answer:${ANSWER_SALT}:${seed}`));
  return shuffled(random, LURES).slice(0, SLOTS);
}
