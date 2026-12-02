import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { getAnswer } from './puzzle';
import {
  colorDistance,
  evaluateOffer,
  generateDay,
  HIDEOUTS,
  isValidNote,
  isValidOffer,
  LURES,
  PLACES,
  renderNote,
  shareGrid,
  SLOTS,
} from '../../shared/nooklings';

void describe('evaluateOffer', () => {
  void it('loves every lure in the right spot', () => {
    const result = evaluateOffer(['honey', 'bell', 'berry'], ['honey', 'bell', 'berry']);
    assert.deepEqual(result.reactions, ['loves', 'loves', 'loves']);
    assert.equal(result.befriended, true);
  });

  void it('is curious about a wanted lure in the wrong spot and ignores the rest', () => {
    const result = evaluateOffer(['bell', 'acorn', 'honey'], ['honey', 'bell', 'berry']);
    assert.deepEqual(result.reactions, ['curious', 'ignores', 'curious']);
    assert.equal(result.befriended, false);
  });
});

void describe('isValidOffer', () => {
  void it('needs exactly three different known lures', () => {
    assert.equal(isValidOffer(['berry', 'acorn', 'bell']), true);
    assert.equal(isValidOffer(['berry', 'berry', 'bell']), false);
    assert.equal(isValidOffer(['berry', 'acorn']), false);
    assert.equal(isValidOffer(['berry', 'acorn', 'pizza']), false);
  });
});

void describe('getAnswer', () => {
  void it('is stable for a seed and always three different lures', () => {
    for (let day = 1; day <= 60; day += 1) {
      const seed = `2026-12-${String(day).padStart(2, '0')}`;
      const answer = getAnswer(seed);
      assert.deepEqual(answer, getAnswer(seed));
      assert.equal(answer.length, SLOTS);
      assert.equal(new Set(answer).size, SLOTS);
      assert.ok(answer.every((lure) => LURES.includes(lure)));
    }
  });

  void it('changes from day to day', () => {
    const answers = new Set(Array.from({ length: 30 }, (_, day) => getAnswer(`2026-11-${day}`).join()));
    assert.ok(answers.size > 20);
  });
});

void describe('generateDay', () => {
  void it('is deterministic', () => {
    assert.deepEqual(generateDay('2026-12-03'), generateDay('2026-12-03'));
  });

  void it('visits every place over a month', () => {
    const places = new Set(Array.from({ length: 31 }, (_, day) => generateDay(`2026-12-${day}`).place.name));
    assert.equal(places.size, PLACES.length);
  });

  void it('hides only in spots its place allows, and uses every spot', () => {
    const seen = new Set<string>();
    for (let day = 0; day < 200; day += 1) {
      const { place, hideout } = generateDay(`seed-${day}`);
      assert.ok(place.hideouts.includes(hideout), `${hideout} is not allowed in ${place.name}`);
      seen.add(hideout);
    }
    assert.equal(seen.size, HIDEOUTS.length);
  });

  void it('makes legendaries rare and commons common', () => {
    const counts = { common: 0, uncommon: 0, rare: 0, legendary: 0 };
    for (let day = 0; day < 2000; day += 1) counts[generateDay(`seed-${day}`).creature.rarity] += 1;
    assert.ok(counts.common > counts.uncommon && counts.uncommon > counts.rare && counts.rare > counts.legendary);
    assert.ok(counts.legendary > 0);
  });

  void it('keeps the nookling visibly different from its hedge', () => {
    for (let day = 0; day < 120; day += 1) {
      const { creature, place } = generateDay(`seed-${day}`);
      assert.ok(colorDistance(creature.palette.base, place.hedge) > 120, `${creature.name} blends into ${place.name}`);
    }
  });
});

void describe('field notes', () => {
  void it('only accepts complete fixed phrases', () => {
    assert.equal(isValidNote({ template: 0, lure: 'bell' }), true);
    assert.equal(isValidNote({ template: 0 }), false);
    assert.equal(isValidNote({ template: 2, lure: 'bell', slot: 1 }), true);
    assert.equal(isValidNote({ template: 2, lure: 'bell', slot: 7 }), false);
    assert.equal(isValidNote({ template: 4, lure: 'bell' }), false);
    assert.equal(isValidNote({ template: 99 }), false);
    assert.equal(renderNote({ template: 2, lure: 'honey', slot: 0 }), 'The honey goes first.');
  });
});

void describe('shareGrid', () => {
  void it('shows reactions only, never lures', () => {
    const grid = shareGrid([evaluateOffer(['bell', 'acorn', 'honey'], ['honey', 'bell', 'berry'])]);
    assert.equal(grid, '💛🤍💛');
  });
});
