import { requestExpandedMode } from '@devvit/web/client';
import { emptyHedge, generateDay, getUtcDate, LURES, type Hedge } from '../shared/nooklings';
import { Scene } from './scene';
import { applyTheme } from './design/theme';

/**
 * Feed card. Shows today's scene with the nookling peeking and the hedge
 * as full as other players have made it, then expands into the game.
 */
const canvas = document.querySelector<HTMLCanvasElement>('#scene');
const line = document.querySelector<HTMLParagraphElement>('#line');
const startButton = document.querySelector<HTMLButtonElement>('#start-button');

startButton?.addEventListener('click', (event) => {
  requestExpandedMode(event, 'game');
});

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

async function load(): Promise<{ seed: string; hedge: Hedge; players: number; befriended: boolean }> {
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
      const befriended = isRecord(body.game) && body.game.befriended === true;
      return { seed: body.seed, hedge, players, befriended };
    }
  } catch {
    // Fall back to today's date so the card is never blank.
  }
  return { seed: getUtcDate(), hedge: emptyHedge(), players: 0, befriended: false };
}

async function start(): Promise<void> {
  const { seed, hedge, players, befriended } = await load();
  const { creature, place } = generateDay(seed);
  applyTheme(place, creature);
  if (canvas) {
    const scene = new Scene(canvas, seed, creature, place, hedge);
    if (befriended) scene.setBefriended(true);
  }
  if (line) {
    line.textContent = befriended
      ? `${creature.name} is your friend. New one tomorrow!`
      : players
        ? `Something rustles in the ${place.name.toLowerCase()}. ${players} visitors today.`
        : `Something rustles in the ${place.name.toLowerCase()}...`;
  }
  if (startButton && befriended) startButton.textContent = 'Open journal';
}

void start();
