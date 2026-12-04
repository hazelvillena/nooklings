import { requestExpandedMode, showToast } from '@devvit/web/client';
import { emptyHedge, generateDay, getUtcDate, HIDEOUT_LABELS, LURES, arrivalLabel, pickedPlace, specialDay, specialPhrase, slotsFor, TWISTS, twistFor, type Hedge } from '../shared/nooklings';
import { Scene } from './scene';
import { applyTheme } from './design/theme';

/**
 * Feed card. Shows today's scene with the nookling peeking and the hedge
 * as full as other players have made it, then expands into the game.
 */
const canvas = document.querySelector<HTMLCanvasElement>('#scene');
const line = document.querySelector<HTMLParagraphElement>('#line');
const dateLine = document.querySelector<HTMLParagraphElement>('#date');
const goalLine = document.querySelector<HTMLParagraphElement>('#goal');
const goalFill = document.querySelector<HTMLSpanElement>('#goal-fill');
const goalText = document.querySelector<HTMLSpanElement>('#goal-text');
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

type FeedState = { seed: string; date: string; hedge: Hedge; players: number; friends: number; befriended: boolean; finished: boolean; streak: number; latest: string; yesterday: string; nickname: string; goal: number; goalMet: boolean };

/** "Thu, Dec 3" from "2026-12-03"; falls back to the raw seed for demo posts. */
function formatDate(date: string): string {
  const parsed = Date.parse(`${date}T12:00:00Z`);
  if (Number.isNaN(parsed)) return 'Practice';
  return new Date(parsed).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric', timeZone: 'UTC' });
}

async function load(): Promise<FeedState> {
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
      const yesterday = isRecord(y) && typeof y.name === 'string' && typeof y.by === 'string' && typeof y.species === 'string' ? `Yesterday's ${y.species} is now ${y.name} (named by u/${y.by}).` : '';
      const latest = isRecord(first) && typeof first.user === 'string' && typeof first.tries === 'number' ? `u/${first.user} made friends in ${first.tries} ${first.tries === 1 ? "offer" : "offers"}.` : '';
      const date = typeof body.date === 'string' ? body.date : body.seed;
      const nickname = isRecord(body.nickname) && typeof body.nickname.name === 'string' ? body.nickname.name : '';
      const goal = isRecord(body.goal) && typeof body.goal.target === 'number' ? body.goal.target : 0;
      const goalMet = isRecord(body.goal) && body.goal.met === true;
      return { seed: body.seed, date, hedge, players, friends, befriended, finished, streak, latest, yesterday, nickname, goal, goalMet };
    }
  } catch {
    // Fall back to today's date so the card is never blank.
  }
  const today = getUtcDate();
  return { seed: today, date: today, hedge: emptyHedge(), players: 0, friends: 0, befriended: false, finished: false, streak: 0, latest: '', yesterday: '', nickname: '', goal: 0, goalMet: false };
}

async function start(): Promise<void> {
  const { seed, date, hedge, players, friends, befriended, finished, streak, latest, yesterday, nickname, goal, goalMet } = await load();
  const day = generateDay(seed);
  const { creature, place, hideout } = day;
  applyTheme(place, creature);
  if (canvas) {
    const scene = new Scene(canvas, seed, day, hedge);
    if (befriended) scene.setBefriended(true);
    // After a miss, it still peeks out at you from the nook.
    else if (finished) scene.setReveal(3, true);
  }
  const twist = twistFor(seed);
  const tagline = document.querySelector<HTMLParagraphElement>('.feed-bar .muted');
  if (tagline) {
    // Twist days lead with what's different; plain days say what the game is.
    tagline.textContent =
      twist === 'wild'
        ? 'The hard one: 8 lures, no field note. Offer 3, win its trust.'
        : twist === 'none'
          ? `A daily creature puzzle. Offer ${slotsFor(seed)} lures, win its trust.`
          : `${TWISTS[twist].name}: ${TWISTS[twist].short.charAt(0).toLowerCase()}${TWISTS[twist].short.slice(1)}`;
  }
  const run = streak > 1 ? ` Keep your ${streak}-day streak going!` : '';
  if (dateLine) dateLine.textContent = `${formatDate(date)} · ${place.name}${pickedPlace(seed) ? " (the sub's pick)" : ''}${twist === 'none' ? '' : ` · ${TWISTS[twist].name}`}`;
  if (line) {
    // One short hook (two lines on a phone), then the sub's goal as a bar.
    const naming = nickname ? ` The sub calls it ${nickname}.` : '';
    const social = yesterday || latest;
    const long = befriended
      ? `${creature.name} is your friend.${naming} Next one at ${arrivalLabel()}.`
      : finished
        ? `${creature.name} stayed hidden today.${naming} Next one at ${arrivalLabel()}.`
        : `${specialDay(seed) ? `A legendary ${specialPhrase(seed) ?? ''} is in ${HIDEOUT_LABELS[hideout]}!` : `Eyes are watching from ${HIDEOUT_LABELS[hideout]}.`}${social ? ` ${social}` : run || (players ? '' : ' Be the first visitor today.')}`;
    const short = befriended
      ? `${creature.name} is your friend${streak > 1 ? ` · ${streak}-day streak` : ''}`
      : finished
        ? `Next one at ${arrivalLabel()}`
        : players ? `${players} visitors so far` : 'Be the first visitor';
    line.replaceChildren(
      Object.assign(document.createElement('span'), { className: 'line-long', textContent: long }),
      Object.assign(document.createElement('span'), { className: 'line-short', textContent: short })
    );
  }
  if (goalLine && goalFill && goalText && goal) {
    goalLine.hidden = false;
    goalFill.style.width = `${Math.min(100, Math.round((friends / goal) * 100))}%`;
    goalText.textContent = goalMet ? `Sub goal reached: ${friends} friends!` : `Sub goal: ${friends}/${goal} friends`;
    goalLine.classList.toggle('is-met', goalMet);
  }
  if (startButton && finished) startButton.textContent = befriended ? 'Visit home' : 'See your day';
}

void start();
