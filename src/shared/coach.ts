import type { Twist } from './rules';

/**
 * The first round, coached by doing: read the clue and pick lures, offer
 * them, then read the marks. Only on a first visit (How to play never seen),
 * only before the game ends, and Later skips it all.
 */
export type CoachBeat = 'pick' | 'offer' | 'read';

export type CoachFacts = {
  /** True until the player has seen How to play or finished a coached round. */
  firstVisit: boolean;
  /** Later was tapped: no more coaching. */
  skipped: boolean;
  finished: boolean;
  offers: number;
  picked: number;
  slots: number;
  /** The marks of the first offer are on screen and the player hasn't tapped a lure since. */
  reading: boolean;
};

export const COACH_BEATS: readonly CoachBeat[] = ['pick', 'offer', 'read'];

export function coachBeat(facts: CoachFacts): CoachBeat | undefined {
  if (!facts.firstVisit || facts.skipped || facts.finished) return undefined;
  if (facts.offers === 0) return facts.picked < facts.slots ? 'pick' : 'offer';
  if (facts.offers === 1 && facts.reading) return 'read';
  return undefined;
}

/** True once the coached round is over, so How to play counts as seen. */
export function coachDone(facts: CoachFacts): boolean {
  return (
    facts.firstVisit &&
    !facts.skipped &&
    coachBeat(facts) === undefined &&
    (facts.offers >= 1 || facts.finished)
  );
}

/** The day's twist in one line, said before the first pick. */
export function twistLine(twist: Twist): string {
  if (twist === 'whisper') return 'Today only: hearts only, no ? marks.';
  if (twist === 'four') return 'Today only: 4 spots.';
  if (twist === 'wild') return 'Today only: no hint (field note).';
  if (twist === 'stumper') return 'Today only: 4 offers.';
  return '';
}
