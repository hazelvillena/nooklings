/**
 * Community naming. Players suggest a name for today's nookling by replying
 * to the pinned comment with "Name: Something". The suggestion with the most
 * upvotes when the next nookling arrives becomes its name in everyone's Home.
 * Pure rules live here so the server and the tests share them.
 */

import { isFieldName } from './day';
import { createRandom, hashString, shuffled } from './random';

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
  // A kind of nookling ("Bramble") isn't a name: "a bramble named Bramble".
  if (isFieldName(lower)) return undefined;
  return lower.charAt(0).toUpperCase() + lower.slice(1);
}

/** Why a name was refused, in words that are true for that name. */
export function nameRefusal(raw: string): string {
  const word = raw.trim();
  if (!/^[A-Za-z]{2,14}$/.test(word)) return 'One word, letters only, 2 to 14 long.';
  if (isFieldName(word.toLowerCase())) return `${word.charAt(0).toUpperCase()}${word.slice(1).toLowerCase()} is a kind of nookling, not a name. Try another.`;
  return 'That name can’t be used here. Try another.';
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

/** A tip as the game posts it: "Tip for the next player: >!It likes sweet things.!<" */
export function tipComment(text: string): string {
  return `Tip for the next player: >!${text}!<`;
}

/** The tip's words from a reply the game posted, or undefined. */
export function parseTip(body: string): string | undefined {
  return /Tip for the next (?:visitor|player):\s*>!(.+?)!</.exec(body)?.[1]?.trim() || undefined;
}

/** "Place: Mossy ruins" -> that place's name, if it is one of the choices. */
export function parsePlaceVote(body: string, choices: readonly string[]): string | undefined {
  const match = /(?:^|\n)[\s*_>]*place[\s*_]*[:\-–][\s*_]*([A-Za-z][A-Za-z '’-]{1,40})/i.exec(body);
  // Phones type a curly apostrophe: "Rainbow’s end".
  const said = match?.[1]?.trim().toLowerCase().replaceAll('’', "'");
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
    .replace(BYLINE, '')
    .replace(/>!.*?!</gs, '[spoiler]')
    .replace(/[*_`~#>]+/g, '')
    .replace(/\s+/g, ' ')
    .trim();
  if (plain.length <= max) return plain;
  const cut = plain.slice(0, max);
  return `${cut.slice(0, Math.max(cut.lastIndexOf(' '), max - 20))}…`;
}

/** One day in the Sunday recap. */
export type RecapDay = {
  date: string;
  species: string;
  /** The name the sub locked in, if anyone suggested one. */
  name?: { name: string; by: string; votes: number };
  gold: boolean;
  players: number;
  befriended: number;
  /** Link to that day's post. */
  url?: string;
};

/** Names the game gives its first few days, until the sub has named its own. */
const STARTER_NAMES = ['Clover', 'Biscuit', 'Fennel', 'Marlo', 'Poppy', 'Sprig', 'Nutmeg', 'Maple', 'Tofu', 'Olive'];

/** Below this many sub-picked names, Names opens with the game's starters. */
export const STARTER_UNTIL = 4;

/**
 * Starter pages for a young sub's Names: the days just before today, named
 * by the game itself (never by a made-up user), so a new player sees what
 * the list becomes. Days the sub already named are skipped.
 */
export function starterNames(today: string, named: readonly string[], count = 5): { seed: string; name: string }[] {
  if (named.length >= STARTER_UNTIL) return [];
  const start = Date.parse(`${today}T00:00:00Z`);
  if (Number.isNaN(start)) return [];
  const taken = new Set(named.map((seed) => seed.slice(0, 10)));
  const names = shuffled(createRandom(hashString(`starters:${today}`)), STARTER_NAMES).filter((name) => !isFieldName(name));
  const pages: { seed: string; name: string }[] = [];
  for (let days = 1; pages.length < Math.min(count, names.length) && days <= count + named.length; days += 1) {
    const seed = new Date(start - days * 86_400_000).toISOString().slice(0, 10);
    if (taken.has(seed)) continue;
    pages.push({ seed, name: names[pages.length] ?? 'Pebble' });
  }
  return pages;
}

const WEEKDAY = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

/** Namers ranked by names locked in, most first, ties by who got there first. */
export function topNamers(names: { by: string }[], limit = 3): { by: string; count: number }[] {
  const counts = new Map<string, number>();
  for (const { by } of names) counts.set(by, (counts.get(by) ?? 0) + 1);
  return [...counts.entries()]
    .map(([by, count]) => ({ by, count }))
    .sort((a, b) => b.count - a.count)
    .slice(0, limit);
}

/**
 * The Sunday recap post: one line per day of the week that just ended, then
 * the week's namers and the all-time hall of fame. Reddit markdown.
 */
export function weeklyRecap(days: RecapDay[], allTime: { by: string }[]): { title: string; text: string } {
  const first = days[0]?.date ?? '';
  const last = days[days.length - 1]?.date ?? first;
  const gold = days.filter((day) => day.gold).length;
  const named = days.filter((day) => day.name);
  const friends = days.reduce((sum, day) => sum + day.befriended, 0);
  const title = `Nooklings week in the field: ${named.length} named, ${gold} gold ${gold === 1 ? 'day' : 'days'} (${first} to ${last})`;

  const rows = days.map((day) => {
    const weekday = WEEKDAY[new Date(`${day.date}T12:00:00Z`).getUTCDay()] ?? '';
    const who = day.name ? `**${day.name.name}**, named by u/${day.name.by}` : '*no name yet*';
    const species = day.url ? `[${day.species}](${day.url})` : day.species;
    const star = day.gold ? ' ★ gold' : '';
    return `| ${weekday} ${day.date.slice(5)} | ${species} | ${who} | ${day.befriended}/${day.players}${star} |`;
  });

  const weekNamers = topNamers(named.map((day) => day.name!));
  const fame = topNamers(allTime);
  const list = (entries: { by: string; count: number }[]) =>
    entries.map((entry, index) => `${index + 1}. u/${entry.by}, ${entry.count} ${entry.count === 1 ? 'name' : 'names'}`).join('\n');

  const text = [
    `This week the sub made **${friends}** ${friends === 1 ? 'friend' : 'friends'} across ${days.length} ${days.length === 1 ? 'day' : 'days'}, and turned **${gold}** ${gold === 1 ? 'day' : 'days'} gold.`,
    `| Day | Nookling | Name | Friends/players |\n|:--|:--|:--|:--|\n${rows.join('\n')}`,
    weekNamers.length ? `**This week's namers**\n\n${list(weekNamers)}` : '',
    fame.length ? `**Hall of fame** (names that stuck, all time)\n\n${list(fame)}` : '',
    `A new nookling arrives every day at 12:00 UTC (7 AM in New York). Reply \`Name: Something\` under its pinned comment to get on this list.`,
  ].filter(Boolean);
  return { title, text: text.join('\n\n') };
}

/** Field ranks by friends made, for the opt-in user flair. */
export const FIELD_RANKS = [
  { at: 1, title: 'Seedling' },
  { at: 3, title: 'Forager' },
  { at: 7, title: 'Tracker' },
  { at: 15, title: 'Naturalist' },
  { at: 30, title: 'Nook Keeper' },
  { at: 60, title: 'Old Oak' },
] as const;

/** Your rank for this many friends, and how many friends the next one takes. */
export function fieldRank(friends: number): { title: string; next?: { title: string; at: number } } | undefined {
  const index = FIELD_RANKS.findLastIndex((rank) => friends >= rank.at);
  if (index < 0) return undefined;
  const next = FIELD_RANKS[index + 1];
  return { title: FIELD_RANKS[index]!.title, ...(next ? { next: { title: next.title, at: next.at } } : {}) };
}

/** The flair text, e.g. "Nooklings Tracker · 9 friends". */
export function flairText(friends: number): string {
  const rank = fieldRank(friends);
  return `Nooklings ${rank?.title ?? 'Visitor'} · ${friends} ${friends === 1 ? 'friend' : 'friends'}`;
}

/**
 * Until Reddit approves the app's user actions, a reply the game posts "as
 * the player" comes from the app's account instead. This small line says
 * whose it is, and the tallies read it back so names, places and shares
 * still credit the player.
 */
export function gameByline(user: string): string {
  return `^(from u/${user} via the game)`;
}

const BYLINE = /\n*\^\(from u\/([A-Za-z0-9_-]{3,20}) via the game\)/;

/** The player named in a game byline, if the comment has one. */
export function bylineUser(body: string): string | undefined {
  return BYLINE.exec(body)?.[1];
}
