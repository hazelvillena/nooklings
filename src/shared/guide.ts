/**
 * Today's guide: the steps after the game, in order, one at a time.
 *
 * A win: open the gift, place it, name it, pick tomorrow's place, leave a tip.
 * A miss: see your home, then the same last three. Most steps read as done
 * from the game's own state (a gift kept, a name backed); placing the gift
 * and seeing Home are remembered here, with skipped steps and the finale.
 */
export type GuideId = 'gift' | 'place' | 'home' | 'name' | 'vote' | 'tip';
export type GuideStatus = 'done' | 'skipped' | 'todo';
export type GuideStep = { id: GuideId; status: GuideStatus };

/** What the game already knows about today. */
export type GuideFacts = {
  befriended: boolean;
  /** The gift picked today, if any; wearables and stump upgrades have nothing to place. */
  gift?: { placeable: boolean };
  named: boolean;
  /** null when today has no place vote (practice posts). */
  voted: boolean | null;
  /** null where there is no next player to leave a tip for (the app). */
  tipped: boolean | null;
};

/** What only the guide remembers, per post. */
export type GuideMemory = {
  done: GuideId[];
  skipped: GuideId[];
  finale: boolean;
};

export const GUIDE_IDS: readonly GuideId[] = [
  'gift',
  'place',
  'home',
  'name',
  'vote',
  'tip',
];

export const emptyGuideMemory = (): GuideMemory => ({
  done: [],
  skipped: [],
  finale: false,
});

/** Storage is untrusted: keep only known ids, in order, once each. */
export function readGuideMemory(raw: unknown): GuideMemory {
  if (typeof raw !== 'object' || raw === null) return emptyGuideMemory();
  const record = raw as Record<string, unknown>;
  const ids = (value: unknown): GuideId[] =>
    Array.isArray(value) ? GUIDE_IDS.filter((id) => value.includes(id)) : [];
  return {
    done: ids(record.done),
    skipped: ids(record.skipped),
    finale: record.finale === true,
  };
}

export function guidePlan(facts: GuideFacts, memory: GuideMemory): GuideStep[] {
  const status = (
    id: GuideId,
    done: boolean,
    skipped = memory.skipped.includes(id)
  ): GuideStep => ({
    id,
    status: done ? 'done' : skipped ? 'skipped' : 'todo',
  });
  const steps: GuideStep[] = [];
  if (facts.befriended) {
    steps.push(status('gift', Boolean(facts.gift)));
    const placed =
      memory.done.includes('place') ||
      (facts.gift !== undefined && !facts.gift.placeable);
    // A gift left for later leaves nothing to place yet.
    steps.push(
      status(
        'place',
        placed,
        memory.skipped.includes('place') ||
          (!facts.gift && memory.skipped.includes('gift'))
      )
    );
  } else {
    steps.push(status('home', memory.done.includes('home')));
  }
  steps.push(status('name', facts.named));
  if (facts.voted !== null) steps.push(status('vote', facts.voted));
  if (facts.tipped !== null) steps.push(status('tip', facts.tipped));
  return steps;
}

/**
 * Two copies of the same day's memory (this device's and the server's, which
 * every device and Reddit view shares): a step done anywhere stays done, a
 * step skipped anywhere stays skipped unless it's done, and the finale stays seen.
 */
export function mergeGuideMemory(a: GuideMemory, b: GuideMemory): GuideMemory {
  const done = GUIDE_IDS.filter((id) => a.done.includes(id) || b.done.includes(id));
  const skipped = GUIDE_IDS.filter((id) => !done.includes(id) && (a.skipped.includes(id) || b.skipped.includes(id)));
  return { done, skipped, finale: a.finale || b.finale };
}

/** The first step neither done nor skipped: where a visit resumes. */
export function currentStep(plan: readonly GuideStep[]): GuideStep | undefined {
  return plan.find((step) => step.status === 'todo');
}

export function markDone(memory: GuideMemory, id: GuideId): GuideMemory {
  return memory.done.includes(id)
    ? memory
    : {
        ...memory,
        done: [...memory.done, id],
        skipped: memory.skipped.filter((other) => other !== id),
      };
}

export function skipStep(memory: GuideMemory, id: GuideId): GuideMemory {
  return memory.skipped.includes(id)
    ? memory
    : { ...memory, skipped: [...memory.skipped, id] };
}

/** Back to a skipped step, from the finale's recap. */
export function unskipStep(memory: GuideMemory, id: GuideId): GuideMemory {
  return { ...memory, skipped: memory.skipped.filter((other) => other !== id) };
}
