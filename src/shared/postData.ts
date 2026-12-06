/**
 * What a daily post carries in its own post data: its date and seed. The feed
 * card reads it when the game's server can't answer, so it never guesses a day.
 */
export type DayPostData = { date: string; seed: string };

export function readPostData(value: unknown): DayPostData | undefined {
  if (typeof value !== 'object' || value === null) return undefined;
  const { date, seed } = value as Record<string, unknown>;
  return typeof date === 'string' && typeof seed === 'string' && seed !== '' ? { date, seed } : undefined;
}
