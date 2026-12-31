import assert from 'node:assert/strict';
import { beforeEach, describe, it } from 'node:test';
import { generateDay, giftChoices, luresFor, slotsFor, triesFor, useLocalArrival, type Lure } from '../../src/shared/nooklings';
import { getAnswer } from '../../src/server/core/puzzle';
import { addDays, createLocalGame, readSave, type LocalGame, type Store } from '../src/local-game';

useLocalArrival(6);

let disk: Record<string, string>;
let clock: Date;
const store = (): Store => ({
  read: async () => disk.save ?? null,
  write: async (text) => void (disk.save = text),
  keepBroken: async (text) => void (disk.broken = text),
});
const open = (): LocalGame => createLocalGame(store(), () => clock);
const at = (day: string, hour = 9): Date => {
  const [y = 0, m = 1, d = 1] = day.split('-').map(Number);
  return new Date(y, m - 1, d, hour);
};

/* eslint-disable @typescript-eslint/no-explicit-any */
async function ask(game: LocalGame, path: string, body?: unknown, status = 200): Promise<any> {
  const reply = await game.handle(body === undefined ? 'GET' : 'POST', path, body ?? {});
  assert.equal(reply.status, status, JSON.stringify(reply.body));
  return reply.body;
}

/** Every wrong offer for a seed, all different. */
function wrongOffers(seed: string): Lure[][] {
  const answer = getAnswer(seed);
  const out = luresFor(seed).filter((lure) => !answer.includes(lure));
  const rest = answer.slice(1);
  const offers: Lure[][] = [];
  for (const lure of out) for (let turn = 0; turn < answer.length; turn += 1) offers.push([lure, ...rest.slice(turn % rest.length), ...rest.slice(0, turn % rest.length)]);
  const seen = new Set<string>();
  return offers.filter((offer) => offer.length === slotsFor(seed) && !seen.has(offer.join()) && seen.add(offer.join()));
}

async function win(game: LocalGame, misses = 0, query = ''): Promise<any> {
  const { seed } = await ask(game, `/puzzle${query}`);
  for (const offer of wrongOffers(seed).slice(0, misses)) await ask(game, `/offer${query}`, { offer });
  return ask(game, `/offer${query}`, { offer: getAnswer(seed) });
}
async function lose(game: LocalGame): Promise<any> {
  const { seed } = await ask(game, '/puzzle');
  let last;
  for (const offer of wrongOffers(seed).slice(0, triesFor(seed))) last = await ask(game, '/offer', { offer });
  return last;
}

beforeEach(() => {
  disk = {};
  clock = at('2027-01-04');
});

describe('a day on the phone', () => {
  it('starts at 6 in the morning, on the phone’s own clock', async () => {
    clock = at('2027-01-04', 5);
    assert.equal((await ask(open(), '/puzzle')).date, '2027-01-03');
    clock = at('2027-01-04', 6);
    assert.equal((await ask(open(), '/puzzle')).date, '2027-01-04');
  });

  it('never sends the answer before the round is over', async () => {
    const game = open();
    const before = await ask(game, '/puzzle');
    assert.equal('answer' in before, false);
    const [offer] = wrongOffers(before.seed);
    assert.equal('answer' in (await ask(game, '/offer', { offer })), false);
  });

  it('keeps a half-played round when the app is closed', async () => {
    const { seed } = await ask(open(), '/puzzle');
    await ask(open(), '/offer', { offer: wrongOffers(seed)[0] });
    assert.equal((await ask(open(), '/puzzle')).game.rows.length, 1);
  });

  it('refuses a bad, repeated or late offer', async () => {
    const game = open();
    const { seed } = await ask(game, '/puzzle');
    await ask(game, '/offer', { offer: ['berry'] }, 400);
    const [offer] = wrongOffers(seed);
    await ask(game, '/offer', { offer });
    await ask(game, '/offer', { offer }, 409);
    await ask(game, '/offer', { offer: getAnswer(seed) });
    await ask(game, '/offer', { offer: getAnswer(seed) }, 409);
  });

  it('tells the answer after a miss, and saves it as spotted', async () => {
    const game = open();
    const last = await lose(game);
    assert.equal(last.game.finished, true);
    assert.equal(last.game.befriended, false);
    assert.equal(last.answer.length, slotsFor((await ask(game, '/puzzle')).seed));
    assert.equal((await ask(game, '/journal')).entries[0].befriended, false);
  });
});

describe('what adds up', () => {
  it('counts days in a row, and starts over after a gap', async () => {
    const game = open();
    for (const [day, streak] of [['2027-01-04', 1], ['2027-01-05', 2], ['2027-01-06', 3], ['2027-01-08', 1]] as const) {
      clock = at(day);
      assert.equal((await win(game)).streak, streak, day);
    }
    clock = at('2027-01-11');
    assert.equal((await ask(game, '/puzzle')).streak, 0);
  });

  it('keeps the streak on a flight west, where the date steps back', async () => {
    const game = open();
    await win(game);
    clock = at('2027-01-05');
    await win(game);
    clock = at('2027-01-04', 20);
    const back = await ask(game, '/puzzle');
    assert.equal(back.streak, 2);
    assert.equal(back.game.finished, true);
  });

  it('turns a card gold for 2 offers or fewer, not for 3', async () => {
    const game = open();
    assert.equal((await win(game, 1)).goal.met, true);
    clock = at('2027-01-05');
    assert.equal((await win(game, 2)).goal.met, false);
    assert.deepEqual((await ask(game, '/journal')).entries.map((entry: { gold?: boolean }) => Boolean(entry.gold)), [false, true]);
  });

  it('keeps your own record', async () => {
    const game = open();
    await win(game, 1);
    clock = at('2027-01-05');
    const { stats } = await lose(game);
    assert.deepEqual([stats.players, stats.befriended, stats.distribution], [2, 1, [0, 1, 0, 0, 0, 0, 0]]);
  });
});

describe('after the round', () => {
  it('keeps one of the friend’s two gifts, for good', async () => {
    const game = open();
    await win(game);
    const { seed } = await ask(game, '/puzzle');
    const [gift, other] = giftChoices(seed);
    await ask(game, '/gift', { seed, gift, x: 10, y: 90 });
    await ask(game, '/gift', { seed, gift: other, x: 10, y: 90 }, 409);
    const { yard } = await ask(open(), '/journal');
    assert.equal(yard[seed].gift, gift);
  });

  it('names it, renames it, and refuses what isn’t a name', async () => {
    const game = open();
    await ask(game, '/name', { name: 'Pip' }, 400);
    await win(game);
    await ask(game, '/name', { name: 'pip' });
    await ask(game, '/name', { name: 'two words' }, 400);
    await ask(game, '/name', { name: 'Clementine' });
    const puzzle = await ask(open(), '/puzzle');
    assert.equal(puzzle.nickname.name, 'Clementine');
    assert.equal((await ask(game, '/journal')).guide[0].name, 'Clementine');
    clock = at('2027-01-05');
    await win(game);
    await ask(game, '/name', { name: 'Clementine' }, 400);
  });

  it('hides tomorrow’s nookling where you picked', async () => {
    const game = open();
    const { placeVote } = await ask(game, '/puzzle');
    const place = placeVote.choices[0].name;
    await ask(game, '/place', { place }, 400);
    await win(game);
    await ask(game, '/place', { place });
    clock = at('2027-01-05');
    const { seed } = await ask(game, '/puzzle');
    assert.equal(generateDay(seed).place.name, place);
    assert.equal(game.placeOn('2027-01-05'), place);
  });

  it('opens true hints with two offers to go, never the spot', async () => {
    const game = open();
    const { seed } = await ask(game, '/puzzle');
    assert.equal((await ask(game, '/notes')).locked, true);
    for (const offer of wrongOffers(seed).slice(0, triesFor(seed) - 2)) await ask(game, '/offer', { offer });
    const { locked, notes } = await ask(game, '/notes');
    assert.equal(locked, false);
    const answer = getAnswer(seed);
    const lureIn = (text: string) => luresFor(seed).find((lure) => text.includes(lure));
    assert.equal(answer.includes(lureIn(notes[0].text) as Lure), false);
    assert.equal(answer.includes(lureIn(notes[1].text) as Lure), true);
  });

  it('remembers how far you got through the day’s guide', async () => {
    const game = open();
    await win(game);
    await ask(game, '/guide', { memory: { done: ['place'], skipped: ['name'], finale: true } });
    assert.deepEqual((await ask(open(), '/puzzle')).guide, { done: ['place'], skipped: ['name'], finale: true });
    await ask(game, '/guide', { memory: { done: [], skipped: [], finale: false }, reopened: ['name'] });
    assert.deepEqual((await ask(open(), '/puzzle')).guide, { done: ['place'], skipped: [], finale: false });
  });

  it('plays two practice rounds that count toward nothing', async () => {
    const game = open();
    await ask(game, '/puzzle?visitor=1', undefined, 409);
    await win(game);
    await win(game, 0, '?visitor=1');
    const { entries } = await ask(game, '/journal');
    assert.equal(entries.length, 1);
  });
});

describe('the save', () => {
  it('sets a broken save aside instead of writing over it', async () => {
    disk.save = '{"version":1,"journal":';
    const game = open();
    await win(game);
    assert.equal(disk.broken, '{"version":1,"journal":');
  });

  it('keeps the good parts when one entry is bad', () => {
    const save = readSave('{"journal":{"a":{"date":"2027-01-01","tries":2,"befriended":true},"b":7},"games":{"c":{"rows":1}}}');
    assert.deepEqual(Object.keys(save.journal), ['a']);
    assert.deepEqual(save.games, {});
  });

  it('stays small over a year: old rounds go, the collection stays', async () => {
    const game = open();
    for (let day = 0; day < 365; day += 1) {
      clock = at(addDays('2027-01-04', day));
      await win(game, day % 3);
    }
    const save = readSave(disk.save ?? '');
    assert.equal(Object.keys(save.journal).length, 365);
    assert.ok(Object.keys(save.games).length <= 4);
    assert.ok((disk.save ?? '').length < 60_000, `${(disk.save ?? '').length} bytes`);
  });
});
