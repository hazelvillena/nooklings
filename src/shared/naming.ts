/**
 * Community naming. Players suggest a name for today's nookling by replying
 * to the pinned comment with "Name: Something". The suggestion with the most
 * upvotes when the next nookling arrives becomes its name in everyone's Home.
 * Pure rules live here so the server and the tests share them.
 */

import { isFieldName } from './day';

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
  // A field-guide name ("Bramble") would read as a different nookling.
  if (isFieldName(lower)) return undefined;
  return lower.charAt(0).toUpperCase() + lower.slice(1);
}

export type Suggestion = { body: string; author: string; score: number };

/** One name in today's running, for the result screen. */
export type NameCount = { name: string; votes: number };

type Tally = { name: string; by: string; votes: number; order: number };

/**
 * Tally suggestions: the same name from several people adds up their
 * upvotes. Highest first; ties go to the name suggested first (input is
 * oldest first).
 */
export function rankNames(suggestions: readonly Suggestion[]): Tally[] {
  const tally = new Map<string, Tally>();
  suggestions.forEach((suggestion, order) => {
    const name = parseNameSuggestion(suggestion.body);
    if (!name) return;
    const entry = tally.get(name);
    const votes = Math.max(1, suggestion.score);
    if (entry) entry.votes += votes;
    else tally.set(name, { name, by: suggestion.author, votes, order });
  });
  return [...tally.values()].sort((a, b) => b.votes - a.votes || a.order - b.order);
}

/** The winning suggestion, if there is one. */
export function tallyNames(suggestions: readonly Suggestion[]): Omit<Nickname, 'final'> | undefined {
  const best = rankNames(suggestions)[0];
  return best ? { name: best.name, by: best.by, votes: best.votes } : undefined;
}

/** A tip as the game posts it: "Tip for the next visitor: >!The honey goes first.!<" */
export function tipComment(text: string): string {
  return `Tip for the next visitor: >!${text}!<`;
}

/** The tip's words from a reply the game posted, or undefined. */
export function parseTip(body: string): string | undefined {
  return /Tip for the next visitor:\s*>!(.+?)!</.exec(body)?.[1]?.trim() || undefined;
}

/** "Place: Mossy ruins" -> that place's name, if it is one of the choices. */
export function parsePlaceVote(body: string, choices: readonly string[]): string | undefined {
  const match = /(?:^|\n)[\s*_>]*place[\s*_]*[:\-–][\s*_]*([A-Za-z][A-Za-z ]{1,30})/i.exec(body);
  const said = match?.[1]?.trim().toLowerCase();
  if (!said) return undefined;
  return choices.find((choice) => said.startsWith(choice.toLowerCase()));
}

/**
 * Votes per place: each "Place: X" reply counts its upvotes (at least 1).
 * Returned in the choices' order, which also breaks ties.
 */
export function tallyPlaces(suggestions: readonly Suggestion[], choices: readonly string[]): NameCount[] {
  const votes = new Map(choices.map((choice) => [choice, 0]));
  for (const suggestion of suggestions) {
    const place = parsePlaceVote(suggestion.body, choices);
    if (place) votes.set(place, (votes.get(place) ?? 0) + Math.max(1, suggestion.score));
  }
  return choices.map((name) => ({ name, votes: votes.get(name) ?? 0 }));
}

/** The winning place, or undefined when nobody voted. */
export function winningPlace(tally: readonly NameCount[]): string | undefined {
  const best = tally.reduce<NameCount | undefined>((top, entry) => (entry.votes > (top?.votes ?? 0) ? entry : top), undefined);
  return best?.name;
}

/**
 * A comment as a one-line quote for the game: spoilers stay hidden, markdown
 * and extra spaces go, and long ones are cut at a word.
 */
export function quoteText(body: string, max = 140): string {
  const plain = body
    .replace(/>!.*?!</gs, '[spoiler]')
    .replace(/[*_`~#>]+/g, '')
    .replace(/\s+/g, ' ')
    .trim();
  if (plain.length <= max) return plain;
  const cut = plain.slice(0, max);
  return `${cut.slice(0, Math.max(cut.lastIndexOf(' '), max - 20))}…`;
}
