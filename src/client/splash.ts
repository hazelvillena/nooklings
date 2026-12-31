import { context, requestExpandedMode, showToast } from '@devvit/web/client';
import { readPostData } from '../shared/postData';
import { aKind, capitalize, kindName, emptyHedge, generateDay, getUtcDate, hidingSpot, LURES, arrivalLabel, pickedPlace, specialDay, specialPhrase, slotsFor, triesFor, TWISTS, twistFor, type Day, type Hedge } from '../shared/nooklings';
import { setAnimalParts } from './pixels';
import { Scene } from './scene';
import { applyTheme } from './design/theme';

/**
 * Feed card. Shows today's scene with the nookling peeking, then expands
 * into the game.
 */
const canvas = document.querySelector<HTMLCanvasElement>('#scene');
const line = document.querySelector<HTMLParagraphElement>('#line');
const hookLine = document.querySelector<HTMLHeadingElement>('#hook');
const dateLine = document.querySelector<HTMLSpanElement>('#date');
const twistChip = document.querySelector<HTMLSpanElement>('#twist');
const goalLine = document.querySelector<HTMLParagraphElement>('#goal');
const goalFill = document.querySelector<HTMLSpanElement>('#goal-fill');
const goalText = document.querySelector<HTMLSpanElement>('#goal-text');
const goalShort = document.querySelector<HTMLSpanElement>('#goal-short');
const startButton = document.querySelector<HTMLButtonElement>('#start-button');

startButton?.addEventListener('click', (event) => {
  try {
    requestExpandedMode(event, 'game');
  } catch {
    // Expanded mode isn't available (e.g. an old app version). Scrolling the
    // full game inside an inline post isn't allowed, so explain instead.
    showToast('Update the Reddit app to play Nooklings.');
  }
});

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

/** known is false when neither the server nor the post said which day it is. */
type FeedState = { known: boolean; subreddit: string; seed: string; date: string; hedge: Hedge; players: number; friends: number; befriended: boolean; finished: boolean; streak: number; latest: string; yesterday: string; nickname: string; goal: number; goalMet: boolean };

/** "Thu, Dec 3" from "2026-12-03"; falls back to the raw seed for demo posts. */
function formatDate(date: string): string {
  const parsed = Date.parse(`${date}T12:00:00Z`);
  if (Number.isNaN(parsed)) return 'Practice';
  return new Date(parsed).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric', timeZone: 'UTC' });
}

const wait = (ms: number) => new Promise((resolve) => window.setTimeout(resolve, ms));

/** Ask the game's server for today's state; one retry, since a feed card can load before the server is warm. */
async function load(): Promise<FeedState> {
  for (let attempt = 0; attempt < 2; attempt += 1) {
    if (attempt) await wait(800);
    const state = await fetchState();
    if (state) return state;
  }
  // The post knows its own day; never guess one from the clock.
  const own = readPostData(context?.postData);
  const blank = { subreddit: context?.subredditName ?? '', hedge: emptyHedge(), players: 0, friends: 0, befriended: false, finished: false, streak: 0, latest: '', yesterday: '', nickname: '', goal: 0, goalMet: false };
  if (own) return { known: true, seed: own.seed, date: own.date, ...blank };
  return { known: false, seed: getUtcDate(), date: '', ...blank };
}

async function fetchState(): Promise<FeedState | undefined> {
  try {
    const response = await fetch('/api/puzzle');
    const body: unknown = await response.json();
    if (response.ok && isRecord(body) && typeof body.seed === 'string') {
      const hedge = emptyHedge();
      if (isRecord(body.hedge)) {
        for (const lure of LURES) {
          const count = body.hedge[lure];
          if (typeof count === 'number') hedge[lure] = count;
        }
      }
      const players = isRecord(body.stats) && typeof body.stats.players === 'number' ? body.stats.players : 0;
      const friends = isRecord(body.stats) && typeof body.stats.befriended === 'number' ? body.stats.befriended : 0;
      const befriended = isRecord(body.game) && body.game.befriended === true;
      const finished = isRecord(body.game) && body.game.finished === true;
      const streak = typeof body.streak === 'number' ? body.streak : 0;
      // The newest player who shared a win, for a social nudge before you play.
      const first: unknown = Array.isArray(body.friendsToday) ? body.friendsToday[0] : undefined;
      const y = body.yesterday;
      const yesterday = isRecord(y) && typeof y.name === 'string' && typeof y.by === 'string' && typeof y.species === 'string' ? `Yesterday's ${y.species.toLowerCase()} is now called ${y.name} (named by u/${y.by}).` : '';
      const latest = isRecord(first) && typeof first.user === 'string' && typeof first.tries === 'number' ? `u/${first.user} made friends in ${first.tries} ${first.tries === 1 ? "offer" : "offers"}.` : '';
      const date = typeof body.date === 'string' ? body.date : body.seed;
      const nickname = isRecord(body.nickname) && typeof body.nickname.name === 'string' ? body.nickname.name : '';
      const goal = isRecord(body.goal) && typeof body.goal.target === 'number' ? body.goal.target : 0;
      const goalMet = isRecord(body.goal) && body.goal.met === true;
      const subreddit = typeof body.subreddit === 'string' ? body.subreddit : '';
      return { known: true, subreddit, seed: body.seed, date, hedge, players, friends, befriended, finished, streak, latest, yesterday, nickname, goal, goalMet };
    }
  } catch {
    // Offline or not ready; the caller retries, then falls back.
  }
  return undefined;
}

async function loadAnimalParts(): Promise<void> {
  try {
    setAnimalParts((await import('./worlds')).partsFor);
  } catch {
    // It still peeks out, just without its ears.
  }
}

/** Draw the day. The card's words never wait for this. */
async function showScene(canvas: HTMLCanvasElement, seed: string, day: Day, state: 'hiding' | 'spotted' | 'friend'): Promise<void> {
  // An animal nookling's painters come along only on the days they're needed.
  if (day.creature.world) await loadAnimalParts();
  const scene = new Scene(canvas, seed, day);
  if (state === 'friend') scene.setBefriended(true);
  // After a miss, it still peeks out at you from the nook.
  else if (state === 'spotted') scene.setReveal(3, true);
}

async function start(): Promise<void> {
  const { known, subreddit, seed, date, players, friends, befriended, finished, streak, latest, yesterday, nickname, goal, goalMet } = await load();
  const day = generateDay(seed);
  const { creature, place } = day;
  applyTheme(place, creature);
  if (canvas) void showScene(canvas, seed, day, befriended ? 'friend' : finished ? 'spotted' : 'hiding');
  const twist = twistFor(seed);
  const tries = triesFor(seed);
  const slots = slotsFor(seed);
  // Small and soft: when and where, plus the day's twist as one accent chip.
  // Unknown day: no date, no twist, just the invitation.
  if (!known) {
    dateLine?.setAttribute('hidden', '');
    if (hookLine) hookLine.textContent = "Who's hiding today?";
    if (line) line.textContent = 'A shy nookling is hiding today. Tap to play.';
    return;
  }
  if (dateLine) dateLine.textContent = `${formatDate(date)} · ${place.name}${pickedPlace(seed) ? ", the sub's pick" : ''}`;
  if (twistChip && twist !== 'none') {
    twistChip.hidden = false;
    twistChip.textContent = twist === 'wild' ? `${TWISTS[twist].name} · no hint` : twist === 'whisper' ? `${TWISTS[twist].name} · hearts only` : `${TWISTS[twist].name} · ${twist === 'four' ? '4 spots' : `${tries} offers`}`;
  }
  // The headline is the hook: a question while it hides, the outcome after.
  const special = specialDay(seed);
  if (hookLine) {
    hookLine.textContent = befriended
      ? `You befriended ${aKind(creature)}`
      : finished
        ? `${capitalize(aKind(creature))} slipped away today`
        : special
          ? `A legendary ${specialPhrase(seed) ?? 'nookling'} is hiding!`
          : `Who's hiding ${hidingSpot(day)}?`;
  }
  if (line) {
    // One warm line (two on a phone); very short cards swap it for a few words.
    const social = yesterday || latest;
    const run = streak > 1 ? ` Keep your ${streak}-day streak going!` : '';
    const naming = nickname ? ` The sub's favorite name for this ${kindName(creature)} so far: ${nickname}.` : '';
    const long = befriended
      ? `It's waiting in your Home.${naming} A new nookling arrives at ${arrivalLabel()}.`
      : finished
        ? `See what it wanted.${naming} The next one arrives at ${arrivalLabel()}.`
        : `A shy nookling is peeking out. Offer ${slots} lures in the right order to make a friend.${run || (social ? ` ${social}` : players ? '' : ' Be the first visitor today.')}`;
    // Phones get the one sentence that matters.
    const short = befriended
      ? `It's waiting in your Home.${streak > 1 ? ` ${streak}-day streak!` : ''}`
      : finished
        ? `The next one arrives at ${arrivalLabel()}.`
        : `Offer ${slots} lures in the right order to make a friend.`;
    line.replaceChildren(
      Object.assign(document.createElement('span'), { className: 'line-long', textContent: long }),
      Object.assign(document.createElement('span'), { className: 'line-short', textContent: short })
    );
  }
  if (goalLine && goalFill && goalText && goal) {
    goalLine.hidden = false;
    goalFill.style.width = `${Math.min(100, Math.round((friends / goal) * 100))}%`;
    // Plain words for a first-timer: who, how many, and what it unlocks.
    const sub = subreddit ? `r/${subreddit}` : 'The sub';
    goalText.textContent = goalMet ? 'Goal reached! Every card is gold today.' : `${sub} made ${friends} of ${goal} friends today`;
    if (goalShort) goalShort.textContent = goalMet ? 'Goal reached! Cards are gold.' : `${friends} of ${goal} friends today`;
    goalLine.classList.toggle('is-met', goalMet);
  }
  if (startButton && finished) startButton.textContent = befriended ? 'Visit your friend' : 'See what it wanted';
}

void start();
