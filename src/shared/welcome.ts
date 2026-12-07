/**
 * The welcome yard: a player with no friends yet finds three welcome
 * nooklings at home, each with a gift already out (an accessory it wears, a
 * keepsake to arrange, a stump upgrade), so Home shows what it becomes on
 * the first visit. They never count as friends, and each real friend takes
 * one's place. Seeds use the cast's `cast:<Name>` form.
 */
import { defaultSpot, type Gift, type Yard } from './gifts';
import type { JournalEntry } from './api';

export const WELCOME: readonly { seed: string; gift: Gift }[] = [
  { seed: 'cast:Mopsy', gift: 'bow' },
  // Dimple was Pipkin; the old seed stays, since yards key gifts by seed.
  { seed: 'cast:Pipkin', gift: 'lantern' },
  { seed: 'cast:Marzi', gift: 'upgrade' },
];

export function isWelcomeSeed(seed: string): boolean {
  return WELCOME.some((friend) => friend.seed === seed);
}

/** Welcome friends still at home, given how many real friends you've made. */
export function welcomeFor(realFriends: number, today: string): { entries: JournalEntry[]; yard: Yard } {
  const staying = WELCOME.slice(0, Math.max(0, WELCOME.length - realFriends));
  const yard: Yard = {};
  staying.forEach((friend, index) => {
    yard[friend.seed] = { gift: friend.gift, ...defaultSpot(index + 4) };
  });
  return {
    entries: staying.map((friend) => ({ seed: friend.seed, date: today, tries: 0, befriended: true, welcome: true })),
    yard,
  };
}
