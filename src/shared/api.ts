import type { NameCount, Nickname } from './naming';
import type { Lure, OfferResult, Reaction } from './rules';

/** Request and response shapes shared by client and server. */

export type PlayerGame = { rows: OfferResult[]; finished: boolean; befriended: boolean };

export type DayStats = {
  players: number;
  befriended: number;
  /** Count of befriends by tries used, index 0 = first try. */
  distribution: number[];
};

/** Lures that missed today, by lure, used to draw the growing hedge. */
export type Hedge = Record<Lure, number>;

export type PublicNote = { id: string; text: string; likes: number; likedByMe: boolean };

/** A journal page entry. Missed nooklings are kept as "spotted". */
export type JournalEntry = {
  seed: string;
  date: string;
  tries: number;
  befriended: boolean;
  /** The name the community chose for this nookling, once the day is over. */
  nickname?: string;
  nicknameBy?: string;
  /** The sub reached that day's goal, so everyone's card for it is gold. */
  gold?: boolean;
  /** A welcome friend from the game, not one you made (see welcome.ts). */
  welcome?: boolean;
};

/** One page of the sub's field guide: a nookling the community named. */
/** One named nookling. starter: named by the game while the sub is new. */
export type GuideEntry = { seed: string; name: string; by: string; votes: number; gold?: boolean; starter?: boolean };

/** A top comment from today's thread, shown on the result with a link back. */
export type ThreadQuote = { user: string; text: string; score: number; url: string };

/** A player who shared a win today, read from their reply under the pinned comment. */
export type FriendReply = { user: string; tries: number };

/** Today's sub-wide goal: this many friends made, together. */
export type SubGoal = { target: number; met: boolean };

/**
 * The goal for a new day: a little more than the friends made yesterday,
 * rounded to 5, so it grows with the sub but stays reachable.
 */
export function nextGoal(friendsYesterday: number): number {
  const target = Math.round((friendsYesterday * 1.1) / 5) * 5;
  return Math.min(1000, Math.max(10, target));
}

export type PuzzleResponse = {
  date: string;
  seed: string;
  game: PlayerGame;
  stats: DayStats;
  hedge: Hedge;
  streak: number;
  noteLeft: boolean;
  /** The subreddit this post lives in, for the Join prompt. */
  subreddit: string;
  /** True once the player pressed Join from the game. */
  joined: boolean;
  /** The community's name for today's nookling: the leader while voting is open. */
  nickname: Nickname | null;
  /** Link to the pinned comment where names are suggested and voted on. */
  namingUrl: string;
  /** Today's top suggestions while voting is open; empty once a name is locked in. */
  topNames: NameCount[];
  /** The name this player suggested or backed today, if any. */
  myName: string | null;
  /** True when myName is a backing from the game, which can move to another name until the day ends. */
  myNameBacked?: boolean;
  /** True once the player shared today's result under the pinned comment. */
  shared: boolean;
  /** Link to that reply, once shared. */
  sharedUrl?: string;
  /** The answer, only once the player has finished without befriending it. */
  answer?: Lure[];
  /** The sub's shared goal for today; progress is stats.befriended. */
  goal: SubGoal;
  /** Up to 3 players who shared a win today, newest first. */
  friendsToday: FriendReply[];
  /** Yesterday's nookling and the name the sub gave it, once locked in. */
  yesterday?: { species: string; name: string; by: string };
  /** Today's field note: one true thing about what the nookling wants. */
  clue: string;
  /** The vote for tomorrow's place, on daily posts; null on practice posts. */
  placeVote: PlaceVote | null;
  /** The thread's top comments right now, once you've finished; spoilers hidden. */
  quotes?: ThreadQuote[];
  /** Logged out: the round plays, and signing in keeps it (ADR 0037). */
  guest?: boolean;
  /** Today's guide as this player left it (steps done or skipped, finale seen), shared by every device and view. */
  guide?: unknown;
  /** A visitor's round (1 or 2): just for fun, counts toward nothing (ADR 0038). */
  visitor?: number;
  /** The player reset from the mod menu: the device forgets this day (or, with all, everything) once. */
  reset?: { at: number; all: boolean };
};

/** Tomorrow's place, picked by "Place: X" replies under the pinned comment. */
export type PlaceVote = { choices: NameCount[]; mine: string | null };

export function emptyHedge(): Hedge {
  return { berry: 0, acorn: 0, bell: 0, feather: 0, honey: 0, lamp: 0, ribbon: 0, pinecone: 0 };
}

/** Spoiler-free result line for sharing: one symbol per reaction. */
export function shareGrid(rows: OfferResult[]): string {
  const symbols: Record<Reaction, string> = { loves: '❤️', curious: '💛', ignores: '🤍', hush: '⬜' };
  return rows.map((row) => row.reactions.map((reaction) => symbols[reaction]).join('')).join('\n');
}
