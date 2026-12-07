/**
 * The welcome yard: a player with no friends yet finds three welcome
 * nooklings at home, each with a gift already out (an accessory it wears, a
 * keepsake to arrange, a stump upgrade), so Home shows what it becomes on
 * the first visit. They never count as friends, and each real friend takes
 * one's place. Seeds use the cast's `cast:<Name>` form.
 */
import { defaultSpot, type Gift, type Yard } from './gifts';
import type { JournalEntry } from './api';
import { castMember } from './day';

/**
 * Three friends who look nothing alike (a white cloud, a blue squat, an
 * orange loaf) from three different places, so a new Home and its Places
 * show some variety. Thistle stands in when one of them is today's nookling.
 * They come from late in the cast, far from the first days' visitors.
 */
const WELCOME_CAST: readonly { seed: string; gift: Gift }[] = [
  { seed: 'cast:Mopsy', gift: 'bow' },
  { seed: 'cast:Puddle', gift: 'lantern' },
  { seed: 'cast:Crumpet', gift: 'upgrade' },
  { seed: 'cast:Thistle', gift: 'lantern' },
];

/** The welcome friends on a given day: never today's own nookling. */
export function welcomeCast(today?: string): readonly { seed: string; gift: Gift }[] {
  const todays = today ? castMember(today).name : '';
  const picked = WELCOME_CAST.filter((friend) => friend.seed !== `cast:${todays}`).slice(0, 3);
  // The stand-in takes the gift of the one it replaces.
  return picked.map((friend, index) => ({ ...friend, gift: WELCOME_CAST[index]?.gift ?? friend.gift }));
}

export const WELCOME = welcomeCast();

export function isWelcomeSeed(seed: string): boolean {
  return WELCOME_CAST.some((friend) => friend.seed === seed);
}

/** Welcome friends still at home, given how many real friends you've made. */
export function welcomeFor(realFriends: number, today: string): { entries: JournalEntry[]; yard: Yard } {
  const cast = welcomeCast(today);
  const staying = cast.slice(0, Math.max(0, cast.length - realFriends));
  const yard: Yard = {};
  staying.forEach((friend, index) => {
    yard[friend.seed] = { gift: friend.gift, ...defaultSpot(index + 4) };
  });
  return {
    entries: staying.map((friend) => ({ seed: friend.seed, date: today, tries: 0, befriended: true, welcome: true })),
    yard,
  };
}
