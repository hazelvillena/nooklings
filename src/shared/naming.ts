/**
 * Community naming. Players suggest a name for today's nookling by replying
 * to the pinned comment with "Name: Something". The suggestion with the most
 * upvotes when the next nookling arrives becomes its name in everyone's Home.
 * Pure rules live here so the server and the tests share them.
 */

export type Nickname = {
  name: string;
  /** Reddit username of whoever suggested it first, without "u/". */
  by: string;
  votes: number;
  /** False while voting is open (today); true once the day rolled over. */
  final: boolean;
};

/** Words that never become a name, matched anywhere in the suggestion. */
const BLOCKED = [
  'fuck', 'shit', 'cunt', 'nigg', 'fag', 'rape', 'nazi', 'hitler', 'cock', 'dick', 'penis', 'vagin',
  'porn', 'slut', 'whore', 'bitch', 'twat', 'wank', 'retard', 'kill', 'tits', 'boob', 'anal', 'cum',
];

/**
 * Read a suggestion from a comment body. One word, letters only, 2 to 14
 * long, on a line that starts with "Name:". Returns it capitalized.
 */
export function parseNameSuggestion(body: string): string | undefined {
  const match = /(?:^|\n)[\s*_>]*name[\s*_]*[:\-–][\s*_]*([A-Za-z]{2,14})(?![A-Za-z])/i.exec(body);
  const word = match?.[1];
  if (!word) return undefined;
  const lower = word.toLowerCase();
  if (BLOCKED.some((blocked) => lower.includes(blocked))) return undefined;
  return lower.charAt(0).toUpperCase() + lower.slice(1);
}

export type Suggestion = { body: string; author: string; score: number };

/**
 * Tally suggestions: the same name from several people adds up their
 * upvotes. Ties go to the name suggested first (input is oldest first).
 */
export function tallyNames(suggestions: readonly Suggestion[]): Omit<Nickname, 'final'> | undefined {
  const tally = new Map<string, { by: string; votes: number; order: number }>();
  suggestions.forEach((suggestion, order) => {
    const name = parseNameSuggestion(suggestion.body);
    if (!name) return;
    const entry = tally.get(name);
    const votes = Math.max(1, suggestion.score);
    if (entry) entry.votes += votes;
    else tally.set(name, { by: suggestion.author, votes, order });
  });
  let best: [string, { by: string; votes: number; order: number }] | undefined;
  for (const item of tally) {
    if (!best || item[1].votes > best[1].votes || (item[1].votes === best[1].votes && item[1].order < best[1].order)) best = item;
  }
  return best ? { name: best[0], by: best[1].by, votes: best[1].votes } : undefined;
}
