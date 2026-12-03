import { requestExpandedMode, showToast } from '@devvit/web/client';
import { emptyHedge, generateDay, getUtcDate, HIDEOUT_LABELS, LURES, type Hedge } from '../shared/nooklings';
import { Scene } from './scene';
import { applyTheme } from './design/theme';

/**
 * Feed card. Shows today's scene with the nookling peeking and the hedge
 * as full as other players have made it, then expands into the game.
 */
const canvas = document.querySelector<HTMLCanvasElement>('#scene');
const line = document.querySelector<HTMLParagraphElement>('#line');
const dateLine = document.querySelector<HTMLParagraphElement>('#date');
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

type FeedState = { seed: string; date: string; hedge: Hedge; players: number; friends: number; befriended: boolean; nickname: string; goal: number; goalMet: boolean };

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
      const date = typeof body.date === 'string' ? body.date : body.seed;
      const nickname = isRecord(body.nickname) && typeof body.nickname.name === 'string' ? body.nickname.name : '';
      const goal = isRecord(body.goal) && typeof body.goal.target === 'number' ? body.goal.target : 0;
      const goalMet = isRecord(body.goal) && body.goal.met === true;
      return { seed: body.seed, date, hedge, players, friends, befriended, nickname, goal, goalMet };
    }
  } catch {
    // Fall back to today's date so the card is never blank.
  }
  const today = getUtcDate();
  return { seed: today, date: today, hedge: emptyHedge(), players: 0, friends: 0, befriended: false, nickname: '', goal: 0, goalMet: false };
}

async function start(): Promise<void> {
  const { seed, date, hedge, players, friends, befriended, nickname, goal, goalMet } = await load();
  const day = generateDay(seed);
  const { creature, place, hideout } = day;
  applyTheme(place, creature);
  if (canvas) {
    const scene = new Scene(canvas, seed, day, hedge);
    if (befriended) scene.setBefriended(true);
  }
  if (dateLine) dateLine.textContent = `${formatDate(date)} · ${place.name}`;
  if (line) {
    // The sub's goal and name race show in the feed, so the community feels
    // alive before anyone taps. Short cards get the same facts, tighter.
    const progress = goal ? (goalMet ? `Sub goal reached: ${friends} friends!` : `${friends}/${goal} friends toward the sub goal.`) : '';
    const stats = players ? ` ${players} visitors. ${progress}` : ' Be the first visitor today.';
    const naming = nickname ? ` The sub is calling it ${nickname}.` : '';
    const long = befriended
      ? `${creature.name} is your friend.${naming} Next one at 7 PM ET.`
      : `Something is hiding in ${HIDEOUT_LABELS[hideout]}.${stats}${naming}`;
    const short = [players ? `${players} visitors` : 'Be the first visitor', goal ? `goal ${friends}/${goal}` : '', nickname ? `“${nickname}”` : '']
      .filter(Boolean)
      .join(' · ');
    line.replaceChildren(
      Object.assign(document.createElement('span'), { className: 'line-long', textContent: long }),
      Object.assign(document.createElement('span'), { className: 'line-short', textContent: befriended ? `${creature.name} is your friend` : short })
    );
  }
  if (startButton && befriended) startButton.textContent = 'Visit home';
}

void start();
