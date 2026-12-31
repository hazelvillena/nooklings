import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { getAnswer, getClue, useAnswerSalt } from './puzzle';
import { clueShort, clueText } from '../../shared/rules';

// Tests use their own key; the real one is a secret setting on Reddit.
useAnswerSalt('test-salt-not-the-real-one');
import {
  aKind,
  kindName,
  theNookling,
  seedDate,
  seedEdition,
  visitorSeed,
  visitorNumber,
  visitorDate,
  VISITORS_PER_DAY,
  castMember,
  starterNames,
  datedWorld,
  specialDay,
  easter,
  placeSlug,
  worldByKey,
  WORLD_PLACES,
  WORLDS_START,
  CAST,
  isFieldName,
  clampSpot,
  defaultSpot,
  giftChoices,
  isPlaceable,
  isWearable,
  nextUpgrade,
  stumpLevel,
  STUMP_UPGRADES,
  GIFT_AREA,
  isGift,
  colorDistance,
  evaluateOffer,
  atlasProgress,
  discoveriesFor,
  generateDay,
  HIDEOUTS,
  isValidNote,
  isValidOffer,
  parseNameSuggestion,
  topNamers,
  nameRefusal,
  specialPhrase,
  luresFor,
  BASKET,
  getUtcDate as utcDate,
  nextArrival,
  gameByline,
  bylineUser,
  fieldRank,
  flairText,
  weeklyRecap,
  nextGoal,
  parseTip,
  tipComment,
  rankNames,
  tallyNames,
  LURES,
  PLACES,
  renderNote,
  NOTE_TEMPLATES,
  shareGrid,
  triesFor,
  noteIsBacked,
  tipSuggestions,
  cluesFor,
  clueHolds,
  parsePlaceVote,
  tallyPlaces,
  winningPlace,
  pickedPlace,
  placeChoices,
  PLACE_CHOICES,
  seedWithPlace,
  twistFor,
  TWISTS,
  slotsFor,
  quoteText,
  isSnowDay,
  MAX_TRIES,
  type Lure,
} from '../../shared/nooklings';
import { WORLD_LIST } from '../../shared/worldList';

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
  void it('is stable for a seed and always the day\'s number of different lures', () => {
    for (let day = 1; day <= 60; day += 1) {
      const seed = `2026-12-${String(day).padStart(2, '0')}`;
      const answer = getAnswer(seed);
      assert.deepEqual(answer, getAnswer(seed));
      assert.equal(answer.length, slotsFor(seed));
      assert.equal(new Set(answer).size, slotsFor(seed));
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
    assert.equal(isValidNote({ template: 2, lure: 'bell' }), true);
    assert.equal(isValidNote({ template: 2, lure: 'bell', slot: 1 }), false);
    assert.equal(isValidNote({ template: 4, lure: 'bell' }), false);
    assert.equal(isValidNote({ template: 99 }), false);
    assert.equal(renderNote({ template: 2, lure: 'honey' }), 'It really loves sweet things.');
    assert.equal(renderNote({ template: 0, lure: 'lamp' }), 'It likes shiny things.');
    // No tip ever names a spot.
    assert.ok(NOTE_TEMPLATES.every((template) => !template.includes('{slot}')));
  });
});

void describe('shareGrid', () => {
  void it('shows reactions only, never lures', () => {
    const grid = shareGrid([evaluateOffer(['bell', 'acorn', 'honey'], ['honey', 'bell', 'berry'])]);
    assert.equal(grid, '💛🤍💛');
  });
});

void describe('places atlas', () => {
  const findSeeds = (placeName: string, count: number): string[] => {
    const seeds: string[] = [];
    const nooks = new Set<string>();
    for (let day = 0; day < 500 && seeds.length < count; day += 1) {
      const seed = `atlas-${day}`;
      const { place, hideout } = generateDay(seed);
      if (place.name === placeName && !nooks.has(hideout)) {
        nooks.add(hideout);
        seeds.push(seed);
      }
    }
    return seeds;
  };

  void it('starts with every place unvisited', () => {
    const progress = atlasProgress([]);
    assert.equal(progress.length, PLACES.length);
    assert.ok(progress.every((entry) => entry.visits === 0 && !entry.explored));
  });

  void it('explores a place once every nook there is found', () => {
    const place = PLACES[0];
    assert.ok(place);
    const seeds = findSeeds(place.name, place.hideouts.length);
    assert.equal(seeds.length, place.hideouts.length);
    const entry = atlasProgress(seeds).find((item) => item.place.name === place.name);
    assert.equal(entry?.explored, true);
  });

  void it('reports a new place, then new nooks, then the postcard', () => {
    const place = PLACES[2];
    assert.ok(place);
    const [first, second, third] = findSeeds(place.name, 3);
    assert.ok(first && second && third);
    assert.equal(discoveriesFor(first, []).newPlace, true);
    const next = discoveriesFor(second, [first]);
    assert.equal(next.newPlace, false);
    assert.equal(next.newNook, true);
    assert.equal(next.nooksFound, 2);
    assert.equal(discoveriesFor(third, [first, second]).explored, true);
    assert.equal(discoveriesFor(third, [first, second, third]).explored, true);
  });
});

void describe('community naming', () => {
  void it('reads one-word names from a "Name:" line', () => {
    assert.equal(parseNameSuggestion('Name: mochi'), 'Mochi');
    // A field-guide name would read as another nookling.
    assert.equal(parseNameSuggestion('Name: Bramble'), undefined);
    assert.equal(parseNameSuggestion('Got it in 3!\n**Name:** Toffee'), 'Toffee');
    assert.equal(parseNameSuggestion('name - wisp because it floats'), 'Wisp');
    assert.equal(parseNameSuggestion('I think it should be named Bob'), undefined);
    assert.equal(parseNameSuggestion('Name: x'), undefined);
    assert.equal(parseNameSuggestion('Name: Supercalifragilistic'), undefined);
    assert.equal(parseNameSuggestion('Name: R2D2'), undefined);
  });

  void it('never picks a blocked word', () => {
    assert.equal(parseNameSuggestion('Name: Shitbird'), undefined);
  });

  void it('adds up votes for the same name and breaks ties by who came first', () => {
    const winner = tallyNames([
      { body: 'Name: Toffee', author: 'a', score: 3 },
      { body: 'Name: Wisp', author: 'b', score: 4 },
      { body: 'name: toffee', author: 'c', score: 2 },
      { body: 'no name here', author: 'd', score: 50 },
    ]);
    assert.deepEqual(winner, { name: 'Toffee', by: 'a', votes: 5 });
    assert.equal(tallyNames([{ body: 'Name: Pip', author: 'a', score: 1 }, { body: 'Name: Bo', author: 'b', score: 1 }])?.name, 'Pip');
    assert.equal(tallyNames([]), undefined);
  });

  void it('ranks the running names for the in-game picker, highest first', () => {
    const ranked = rankNames([
      { body: 'Name: Fig', author: 'a', score: 1 },
      { body: 'Name: Mochi', author: 'b', score: 6 },
      { body: 'Name: Fig', author: 'c', score: 7 },
      { body: 'Name: Sprout', author: 'd', score: 2 },
    ]).map(({ name, votes }) => ({ name, votes }));
    assert.deepEqual(ranked, [
      { name: 'Fig', votes: 8 },
      { name: 'Mochi', votes: 6 },
      { name: 'Sprout', votes: 2 },
    ]);
  });
});

void describe('sub goal', () => {
  void it('starts at 10 and grows a little past yesterday, in fives', () => {
    assert.equal(nextGoal(0), 10);
    assert.equal(nextGoal(7), 10);
    assert.equal(nextGoal(40), 45);
    assert.equal(nextGoal(100), 110);
    assert.equal(nextGoal(5000), 1000);
  });
});

void describe('the cast', () => {
  void it('has fifty nooklings with their own names and looks', () => {
    assert.equal(CAST.length, 50);
    assert.equal(new Set(CAST.map((member) => member.name)).size, CAST.length);
    const looks = CAST.map((member) => [member.body, member.crown, member.pattern, member.eyes, member.mouth, member.tail, member.features.join('+'), member.palette.base].join('|'));
    assert.equal(new Set(looks).size, CAST.length);
  });

  void it('never puts two nooklings with the same body or crown side by side, even across the wrap', () => {
    CAST.forEach((member, index) => {
      const next = CAST[(index + 1) % CAST.length];
      assert.notEqual(member.body, next?.body, `${member.name} and ${next?.name} share a body`);
      assert.notEqual(member.crown, next?.crown, `${member.name} and ${next?.name} share a crown`);
    });
  });

  void it('starts with Dimple on 2026-12-07, and a cast seed asks for one by name', () => {
    assert.equal(generateDay('2026-12-07').creature.name, 'Dimple');
    // Renamed: the old seed still finds it.
    assert.equal(generateDay('cast:Pipkin').creature.name, 'Dimple');
    // The fiftieth is the last of the cast to have a day of its own.
    assert.equal(generateDay('2027-01-25').creature.name, CAST[49]?.name);
    assert.equal(generateDay('cast:Mopsy').creature.name, 'Mopsy');
    assert.ok(isFieldName('mopsy'));
  });
});

void describe('daily rotation', () => {
  void it('never repeats a place or a look two days running, and visits every place each cycle', () => {
    const dates = Array.from({ length: 390 }, (_, index) => new Date(Date.UTC(2026, 0, 1 + index)).toISOString().slice(0, 10));
    const days = dates.map((date) => generateDay(date));
    days.slice(1).forEach((today, index) => {
      const yesterday = days[index];
      assert.notEqual(today.place.name, yesterday?.place.name);
      assert.notEqual(today.creature.crown, yesterday?.creature.crown);
      assert.notEqual(today.creature.body, yesterday?.creature.body);
    });
    // The whole cast visits once before anyone comes back.
    const names = days.slice(0, CAST.length).map((day) => day.creature.name);
    assert.equal(new Set(names).size, CAST.length);
    assert.equal(generateDay('2026-12-25').creature.rarity, 'legendary');
    // Every full cycle (one day per place) visits every place once.
    const epochDay = Math.floor(Date.parse('2026-01-01T00:00:00Z') / 86_400_000);
    const start = (PLACES.length - (epochDay % PLACES.length)) % PLACES.length;
    const cycle = new Set(days.slice(start, start + PLACES.length).map((day) => day.place.name));
    assert.equal(cycle.size, PLACES.length);
  });
});

void describe('tips in the comments', () => {
  void it('reads back the tip the game posts, and nothing else', () => {
    assert.equal(parseTip(tipComment('The honey goes first.')), 'The honey goes first.');
    assert.equal(parseTip('Name: Fig'), undefined);
    assert.equal(parseTip('Tip for the next visitor: >!!<'), undefined);
  });
});

void describe('weekly twists', () => {
  void it('puts the Stumper on Sundays and the Whisper on Wednesdays, never on practice posts', () => {
    assert.equal(twistFor('2026-12-06'), 'stumper');
    assert.equal(twistFor('2026-12-09'), 'whisper');
    assert.equal(twistFor('2026-12-08'), 'none');
    assert.equal(twistFor('practice-abc'), 'none');
    assert.equal(triesFor('2026-12-06'), TWISTS.stumper.tries);
    assert.equal(triesFor('2026-12-09'), TWISTS.whisper.tries);
    assert.equal(triesFor('2026-12-08'), MAX_TRIES);
  });

  void it('only shows hearts on a Whisper day', () => {
    const answer = getAnswer('2026-12-09');
    const swapped: Lure[] = [answer[1]!, answer[0]!, LURES.find((lure) => !answer.includes(lure))!];
    assert.deepEqual(evaluateOffer(swapped, answer, 'whisper').reactions, ['hush', 'hush', 'hush']);
    assert.deepEqual(evaluateOffer(answer, answer, 'whisper').reactions, ['loves', 'loves', 'loves']);
  });

  // A careful player: each offer is a still-possible answer that splits the
  // rest most evenly. Twist days must stay winnable for that player.
  void it('stays winnable about 9 times in 10 for a careful player', () => {
    const all: Lure[][] = [];
    for (const a of BASKET) for (const b of BASKET) for (const c of BASKET) {
      if (a !== b && b !== c && a !== c) all.push([a, b, c]);
    }
    const key = (offer: Lure[], answer: Lure[], twist: 'none' | 'stumper' | 'whisper') =>
      evaluateOffer(offer, answer, twist).reactions.join();
    const winRate = (twist: 'none' | 'stumper' | 'whisper', tries: number) => {
      let wins = 0;
      for (const answer of all) {
        let left = all;
        for (let turn = 0; turn < tries; turn++) {
          let best = left[0]!;
          let bestWorst = Infinity;
          for (const guess of left) {
            const groups = new Map<string, number>();
            for (const maybe of left) {
              const k = key(guess, maybe, twist);
              groups.set(k, (groups.get(k) ?? 0) + 1);
            }
            const worst = Math.max(...groups.values());
            if (worst < bestWorst) [best, bestWorst] = [guess, worst];
          }
          if (best.join() === answer.join()) { wins++; break; }
          const seen = key(best, answer, twist);
          left = left.filter((maybe) => key(best, maybe, twist) === seen);
        }
      }
      return wins / all.length;
    };
    // Without a field note (the note only makes it easier): 79%, 94% and 95%.
    assert.ok(winRate('stumper', TWISTS.stumper.tries) >= 0.75);
    assert.ok(winRate('whisper', TWISTS.whisper.tries) >= 0.9);
    assert.ok(winRate('none', MAX_TRIES) >= 0.9);
  });
});

void describe('the sub picks tomorrow\'s place', () => {
  const choices = ['Meadow', 'Mossy ruins', 'Riverbank'];
  void it('reads "Place: X" replies for places on offer only', () => {
    assert.equal(parsePlaceVote('Place: mossy ruins', choices), 'Mossy ruins');
    assert.equal(parsePlaceVote('**Place:** Meadow please!', choices), 'Meadow');
    assert.equal(parsePlaceVote('Place: the moon', choices), undefined);
    assert.equal(parsePlaceVote('Name: Fig', choices), undefined);
  });

  void it('counts upvotes, breaks ties by order, and has no winner without votes', () => {
    const tally = tallyPlaces(
      [
        { body: 'Place: Riverbank', author: 'a', score: 5 },
        { body: 'Place: Meadow', author: 'b', score: 2 },
        { body: 'Place: Meadow', author: 'c', score: 3 },
      ],
      choices
    );
    assert.deepEqual(tally, [{ name: 'Meadow', votes: 5 }, { name: 'Mossy ruins', votes: 0 }, { name: 'Riverbank', votes: 5 }]);
    assert.equal(winningPlace(tally), 'Meadow');
    assert.equal(winningPlace(tallyPlaces([], choices)), undefined);
  });

  void it('changes the place, and nothing else, for a picked day', () => {
    const ruins = PLACES.find((place) => place.name === 'Mossy ruins')!;
    const seed = seedWithPlace('2026-12-09', ruins);
    assert.equal(pickedPlace(seed)?.name, 'Mossy ruins');
    assert.equal(generateDay(seed).place.name, 'Mossy ruins');
    assert.deepEqual(generateDay(seed).creature.name, generateDay('2026-12-09').creature.name);
    assert.equal(twistFor(seed), 'whisper');
    assert.equal(pickedPlace('2026-12-09'), undefined);
  });

  void it('only offers places not seen in the last three days', () => {
    const recent = ['2026-12-09', '2026-12-08', '2026-12-07'];
    const seen = new Set(recent.map((seed) => generateDay(seed).place.name));
    const offered = placeChoices(recent).map((place) => place.name);
    assert.equal(offered.length, Math.min(PLACE_CHOICES, PLACES.length - seen.size));
    assert.ok(offered.every((name) => !seen.has(name)));
  });
});

void describe('honest tips', () => {
  void it('suggests up to three backed tips, sure bets first, one per lure', () => {
    // berry: heart in slot 0; acorn: z; bell: ? in slot 2.
    const rows = [evaluateOffer(['berry', 'acorn', 'bell'], ['berry', 'bell', 'honey'])];
    const tips = tipSuggestions(rows);
    assert.deepEqual(tips, [
      { template: 2, lure: 'berry' },
      { template: 3, lure: 'bell' },
      { template: 1, lure: 'acorn' },
    ]);
    assert.ok(tips.every((tip) => noteIsBacked(tip, rows)));
    assert.deepEqual(tipSuggestions([]), [{ template: 4 }]);
    // Two hearts read differently: "really loves", then "likes".
    const twoHearts = [evaluateOffer(['berry', 'acorn', 'bell'], ['berry', 'acorn', 'honey'])];
    const worded = tipSuggestions(twoHearts).map((tip) => tip.template);
    assert.deepEqual(worded.slice(0, 2), [2, 1]);
    // Whisper days only back hearts.
    const hushed = [evaluateOffer(['berry', 'acorn', 'bell'], ['berry', 'bell', 'honey'], 'whisper')];
    assert.deepEqual(tipSuggestions(hushed), [{ template: 2, lure: 'berry' }]);
  });

  void it('only allows tips backed by what the writer saw', () => {
    const rows = [evaluateOffer(['berry', 'acorn', 'bell'], ['berry', 'bell', 'honey'])];
    // berry: loves in slot 0; acorn: ignores; bell: curious.
    assert.equal(noteIsBacked({ template: 2, lure: 'berry' }, rows), true);
    assert.equal(noteIsBacked({ template: 2, lure: 'bell' }, rows), false);
    assert.equal(noteIsBacked({ template: 1, lure: 'acorn' }, rows), true);
    assert.equal(noteIsBacked({ template: 1, lure: 'berry' }, rows), false);
    assert.equal(noteIsBacked({ template: 3, lure: 'bell' }, rows), true);
    assert.equal(noteIsBacked({ template: 0, lure: 'honey' }, rows), false);
    assert.equal(noteIsBacked({ template: 4 }, rows), true);
    const hushed = [evaluateOffer(['acorn', 'berry', 'bell'], ['berry', 'bell', 'honey'], 'whisper')];
    assert.equal(noteIsBacked({ template: 1, lure: 'acorn' }, hushed), false);
  });
});

void describe('field notes', () => {
  void it('always say something true about the answer', () => {
    for (let day = 0; day < 400; day += 1) {
      const seed = new Date(Date.UTC(2026, 0, 1 + day)).toISOString().slice(0, 10);
      const answer = getAnswer(seed);
      const options = cluesFor(answer);
      assert.ok(options.length > 0);
      assert.ok(options.every((clue) => clueHolds(clue, answer)));
      assert.ok(getClue(seed).length > 0 || twistFor(seed) === 'wild');
    }
  });
});


void describe('Four-spot Friday', () => {
  void it('asks for 4 different lures on Fridays only', () => {
    assert.equal(twistFor('2026-12-11'), 'four');
    assert.equal(slotsFor('2026-12-11'), 4);
    assert.equal(slotsFor('2026-12-10'), 3);
    const answer = getAnswer('2026-12-11');
    assert.equal(answer.length, 4);
    assert.equal(new Set(answer).size, 4);
    assert.ok(isValidOffer(['berry', 'acorn', 'bell', 'lamp'], 4));
    assert.ok(!isValidOffer(['berry', 'acorn', 'bell'], 4));
    assert.ok(!isValidOffer(['berry', 'acorn', 'bell', 'lamp']));
  });

  void it('tips on 4-spot days never name a spot either', () => {
    assert.ok(isValidNote({ template: 2, lure: 'bell' }, 4));
    assert.ok(!isValidNote({ template: 2, lure: 'bell', slot: 3 }, 4));
    assert.equal(renderNote({ template: 2, lure: 'bell' }, 4), 'It really loves shiny things.');
  });

  void it('stays winnable in 5 offers for a careful player', () => {
    const all: Lure[][] = [];
    const basket = luresFor('2026-12-11');
    for (const a of basket) for (const b of basket) for (const c of basket) for (const d of basket) {
      if (new Set([a, b, c, d]).size === 4) all.push([a, b, c, d]);
    }
    const key = (offer: Lure[], answer: Lure[]) => evaluateOffer(offer, answer).reactions.join();
    let wins = 0;
    for (const answer of all) {
      let left = all;
      for (let turn = 0; turn < TWISTS.four.tries; turn++) {
        let best = left[0]!;
        if (turn > 0) {
          let bestWorst = Infinity;
          for (const guess of left) {
            const groups = new Map<string, number>();
            for (const maybe of left) groups.set(key(guess, maybe), (groups.get(key(guess, maybe)) ?? 0) + 1);
            const worst = Math.max(...groups.values());
            if (worst < bestWorst) [best, bestWorst] = [guess, worst];
          }
        }
        if (best.join() === answer.join()) { wins++; break; }
        const seen = key(best, answer);
        left = left.filter((maybe) => key(best, maybe) === seen);
      }
    }
    assert.ok(wins / all.length >= 0.95);
  });
});

void describe('the 150 worlds', () => {
  const dates = (from: string, count: number): string[] =>
    Array.from({ length: count }, (_, index) => new Date(Date.parse(`${from}T00:00:00Z`) + index * 86_400_000).toISOString().slice(0, 10));

  void it('has 150 worlds, each with its own place, name and picture key', () => {
    assert.equal(WORLD_LIST.length, 150);
    for (const field of ['key', 'place', 'name'] as const) assert.equal(new Set(WORLD_LIST.map((world) => world[field].toLowerCase())).size, 150, field);
    assert.equal(new Set(WORLD_PLACES.map(placeSlug)).size, 150);
    const taken = new Set([...PLACES.map((place) => place.name), ...CAST.map((member) => member.name)].map((name) => name.toLowerCase()));
    for (const world of WORLD_LIST) {
      assert.ok(!taken.has(world.place.toLowerCase()) && !taken.has(world.name.toLowerCase()), `${world.key} reuses a name`);
      assert.match(world.name, /^[A-Z][a-z]{2,13}$/);
      assert.ok(isFieldName(world.name));
    }
  });

  void it('leaves every earlier day alone, and starts the day after the fiftieth nookling', () => {
    assert.equal(generateDay('2027-01-25').place.world, undefined);
    assert.equal(generateDay(WORLDS_START).creature.name, 'Ollopod');
    assert.equal(generateDay(WORLDS_START).place.name, 'Kelp forest');
    for (const seed of ['seed-1', 'demo-abc', 'cast:Mopsy', 'visitor-2027-03-01-1']) assert.equal(generateDay(seed).place.world, undefined);
  });

  void it('visits a different world every day for 140 days, and never the same kind two days running', () => {
    const days = dates(WORLDS_START, 140).map((date) => generateDay(date));
    assert.equal(new Set(days.map((day) => day.creature.name)).size, 140);
    const year = dates(WORLDS_START, 365).map((date) => generateDay(date).place.name);
    year.slice(1).forEach((name, index) => assert.notEqual(name, year[index]));
    const realms = days.map((day) => worldByKey(day.place.world)?.realm);
    realms.slice(1).forEach((realm, index) => assert.notEqual(realm, realms[index]));
  });

  void it('keeps the five special days for their own dates', () => {
    assert.equal(easter(2027), '03-28');
    assert.equal(easter(2028), '04-16');
    const special = dates('2027-02-01', 730).filter((date) => worldByKey(generateDay(date).place.world)?.realm === 'Special days');
    assert.deepEqual(special, ['2027-02-14', '2027-03-28', '2027-06-21', '2027-10-31', '2028-01-01', '2028-02-14', '2028-04-16', '2028-06-21', '2028-10-31', '2029-01-01']);
    for (const date of special) {
      assert.equal(generateDay(date).creature.rarity, 'legendary');
      assert.ok(specialDay(date));
    }
  });

  void it('lets the sub pick a world, with the nookling who lives there', () => {
    const offered = placeChoices(['2027-01-25', '2027-01-24', '2027-01-23']);
    assert.equal(offered.length, PLACE_CHOICES);
    assert.ok(offered.every((place) => place.world));
    const soon = new Set(dates(WORLDS_START, 40).map((date) => generateDay(date).place.name));
    assert.ok(offered.every((place) => !soon.has(place.name)));
    const picked = seedWithPlace(WORLDS_START, offered[0]!);
    assert.equal(pickedPlace(picked)?.name, offered[0]?.name);
    assert.equal(generateDay(picked).place.name, offered[0]?.name);
    assert.equal(generateDay(picked).creature.world, offered[0]?.world);
    // No vote before a day that has its own world, and an old place can't return.
    assert.deepEqual(placeChoices(['2027-02-13']), []);
    assert.equal(generateDay(`${WORLDS_START}@meadow`).place.name, 'Kelp forest');
  });

  void it('reads every world back from a "Place:" comment and from its seed', () => {
    const names = WORLD_PLACES.map((place) => place.name);
    for (const place of WORLD_PLACES) {
      assert.equal(parsePlaceVote(`Place: ${place.name.replace("'", '’')}`, names.filter((name) => name === place.name || !place.name.startsWith(name))), place.name);
      if (!datedWorld('2027-05-05')) assert.equal(pickedPlace(seedWithPlace('2027-05-05', place))?.name, place.name);
    }
  });

  void it('turns the atlas over to the worlds: old places stay only if visited', () => {
    const pages = atlasProgress(['2026-12-07', WORLDS_START], true);
    assert.equal(pages.length, 151);
    assert.equal(pages.filter((page) => page.visits > 0).length, 2);
    assert.equal(discoveriesFor(WORLDS_START, []).newPlace, true);
  });
});

void describe('holiday visitors', () => {
  void it('wear a scarf, and winter holidays bring snow', () => {
    assert.ok(generateDay('2026-12-25').creature.scarf);
    assert.equal(generateDay('2026-12-10').creature.scarf, undefined);
    assert.ok(isSnowDay('2026-12-25'));
    assert.ok(!isSnowDay('2026-10-31'));
    assert.notEqual(generateDay('2026-12-25').place.ground, PLACES.find((place) => place.name === generateDay('2026-12-25').place.name)?.ground);
  });
});

void describe('comments on the result screen', () => {
  void it('hide spoilers, drop markdown and cut long comments', () => {
    assert.equal(quoteText('Tip for the next visitor: >!The bell goes first.!<'), 'Tip for the next visitor: [spoiler]');
    assert.equal(quoteText('**Name:** Sir   Crumbs'), 'Name: Sir Crumbs');
    const long = quoteText('word '.repeat(60), 40);
    assert.ok(long.length <= 41 && long.endsWith('…'));
  });
});

void describe('weekly recap', () => {
  const days = ['2026-12-06', '2026-12-07', '2026-12-08'].map((date, index) => ({
    date,
    species: `Visitor ${index}`,
    ...(index < 2 ? { name: { name: ['Pip', 'Moss'][index]!, by: index === 0 ? 'alder' : 'birch', votes: 4 } } : {}),
    gold: index === 1,
    players: 10,
    befriended: 6,
    ...(index === 0 ? { url: 'https://www.reddit.com/r/nooklings/comments/abc/' } : {}),
  }));

  void it('ranks namers by names that stuck', () => {
    assert.deepEqual(topNamers([{ by: 'a' }, { by: 'b' }, { by: 'b' }, { by: 'c' }], 2), [
      { by: 'b', count: 2 },
      { by: 'a', count: 1 },
    ]);
  });

  void it('lists every day with its name, friends and gold, then the namers', () => {
    const { title, text } = weeklyRecap(days, [{ by: 'birch' }, { by: 'birch' }, { by: 'alder' }]);
    assert.equal(title, 'Nooklings week in the field: 2 named, 1 gold day (2026-12-06 to 2026-12-08)');
    assert.match(text, /\*\*18\*\* friends across 3 days/);
    assert.match(text, /\| Sun 12-06 \| \[Visitor 0\]\(https:\/\/www\.reddit\.com\/r\/nooklings\/comments\/abc\/\) \| \*\*Pip\*\*, named by u\/alder \| 6\/10 \|/);
    assert.match(text, /\| Mon 12-07 \| Visitor 1 \| \*\*Moss\*\*, named by u\/birch \| 6\/10 ★ gold \|/);
    assert.match(text, /\| Tue 12-08 \| Visitor 2 \| \*no name yet\* \|/);
    assert.match(text, /Hall of fame[^\n]*\n\n1\. u\/birch, 2 names\n2\. u\/alder, 1 name/);
  });
});

void describe('field rank flair', () => {
  void it('starts at the first friend and names the next rank', () => {
    assert.equal(fieldRank(0), undefined);
    assert.deepEqual(fieldRank(1), { title: 'Seedling', next: { title: 'Forager', at: 3 } });
    assert.deepEqual(fieldRank(9), { title: 'Tracker', next: { title: 'Naturalist', at: 15 } });
    assert.deepEqual(fieldRank(80), { title: 'Old Oak' });
  });

  void it('fits in a flair', () => {
    assert.equal(flairText(1), 'Nooklings Seedling · 1 friend');
    assert.equal(flairText(9), 'Nooklings Tracker · 9 friends');
    assert.ok(flairText(999).length <= 64);
  });
});

void describe('Wild Saturday', () => {
  void it('drops the field note on Saturdays only; every day has the same 8 lures', () => {
    assert.equal(twistFor('2026-12-12'), 'wild');
    assert.equal(luresFor('2026-12-12').length, 8);
    assert.deepEqual([...luresFor('2026-12-10')].sort(), [...BASKET].sort());
    assert.equal(BASKET.length, 8);
    // A new order each day, the same all day.
    assert.notDeepEqual(luresFor('2026-12-10'), luresFor('2026-12-11'));
    assert.deepEqual(luresFor('2026-12-10'), luresFor('2026-12-10'));
    assert.equal(getClue('2026-12-12'), '');
    assert.notEqual(getClue('2026-12-10'), '');
    assert.equal(triesFor('2026-12-12'), 5);
  });

  void it('asks for any of the 8 lures, the pinecone included, on any day', () => {
    const start = Date.parse('2026-01-01T00:00:00Z');
    const pineconeDays = new Set<string>();
    for (let day = 0; day < 365; day++) {
      const seed = utcDate(new Date(start + day * 86_400_000));
      const answer = getAnswer(seed);
      assert.ok(answer.every((lure) => luresFor(seed).includes(lure)));
      if (answer.includes('pinecone')) pineconeDays.add(twistFor(seed));
    }
    assert.ok(pineconeDays.has('none'));
  });

  void it('is harder but a careful player still usually wins in 5', () => {
    const basket = luresFor('2026-12-12');
    const all: Lure[][] = [];
    for (const a of basket) for (const b of basket) for (const c of basket) if (new Set([a, b, c]).size === 3) all.push([a, b, c]);
    const key = (offer: Lure[], answer: Lure[]) => evaluateOffer(offer, answer).reactions.join();
    let wins = 0;
    let offers = 0;
    for (const answer of all) {
      let left = all;
      for (let turn = 0; turn < TWISTS.wild.tries; turn++) {
        let best = left[0]!;
        if (turn > 0) {
          let bestWorst = Infinity;
          for (const guess of left) {
            const groups = new Map<string, number>();
            for (const maybe of left) groups.set(key(guess, maybe), (groups.get(key(guess, maybe)) ?? 0) + 1);
            const worst = Math.max(...groups.values());
            if (worst < bestWorst) [best, bestWorst] = [guess, worst];
          }
        }
        if (best.join() === answer.join()) { wins++; offers += turn + 1; break; }
        const seen = key(best, answer);
        left = left.filter((maybe) => key(best, maybe) === seen);
      }
    }
    assert.ok(wins / all.length >= 0.9 && wins / all.length < 1);
    assert.ok(offers / wins > 3.5);
  });
});

void describe('name refusals and holiday wording', () => {
  void it('says why a name was refused', () => {
    assert.equal(nameRefusal('two words'), 'One word, letters only, 2 to 14 long.');
    assert.match(nameRefusal('bramble'), /^Bramble is a kind of nookling/);
    assert.equal(nameRefusal('Pip'), 'That name can’t be used here. Try another.');
  });

  void it('reads naturally mid-sentence', () => {
    assert.equal(specialPhrase('2026-12-24'), 'winter eve nookling');
    assert.equal(specialPhrase('2026-12-31'), 'last nookling of the year');
    assert.equal(specialPhrase('2026-10-31'), 'Halloween nookling');
  });
});

void describe('gifts', () => {
  void it('offers two different gifts, the first from the place, the same for everyone', () => {
    for (let day = 1; day <= 60; day += 1) {
      const seed = `2026-10-${String((day % 28) + 1).padStart(2, '0')}`;
      const [first, second] = giftChoices(seed);
      assert.ok(isGift(first) && isGift(second));
      assert.notEqual(first, second);
      assert.deepEqual(giftChoices(seed), [first, second]);
    }
  });

  void it('has a place gift for every place', () => {
    for (const place of PLACES) {
      const seed = Array.from({ length: 400 }, (_, index) => `2026-${String((index % 12) + 1).padStart(2, '0')}-${String((index % 28) + 1).padStart(2, '0')}`).find((candidate) => generateDay(candidate).place.name === place.name);
      if (seed) assert.ok(isGift(giftChoices(seed)[0]));
    }
  });

  void it('lets friends bring keepsakes, accessories and stump upgrades', () => {
    const kinds = { keepsake: 0, wear: 0, upgrade: 0 };
    for (let index = 0; index < 300; index += 1) {
      const seed = `2026-${String((index % 12) + 1).padStart(2, '0')}-${String((index % 28) + 1).padStart(2, '0')}`;
      const [first, second] = giftChoices(seed);
      assert.ok(isPlaceable(first), 'the place gift always stands in the yard');
      if (second === 'upgrade') kinds.upgrade += 1;
      else if (isWearable(second)) kinds.wear += 1;
      else kinds.keepsake += 1;
    }
    for (const count of Object.values(kinds)) assert.ok(count > 40, JSON.stringify(kinds));
  });

  void it('grows the stump one step per upgrade, in order', () => {
    const yard = { a: { gift: 'upgrade' as const, x: 0, y: 0 }, b: { gift: 'bow' as const, x: 0, y: 0 }, c: { gift: 'upgrade' as const, x: 0, y: 0 } };
    assert.equal(stumpLevel(yard), 2);
    assert.equal(nextUpgrade(0), STUMP_UPGRADES[0]);
    assert.equal(nextUpgrade(STUMP_UPGRADES.length), undefined);
  });

  void it('keeps every spot inside the yard', () => {
    assert.deepEqual(clampSpot(-50, 999), { x: GIFT_AREA.left, y: GIFT_AREA.bottom - 8 });
    assert.deepEqual(clampSpot(Number.NaN, Number.NaN), { x: GIFT_AREA.left, y: GIFT_AREA.top });
    for (let index = 0; index < 40; index += 1) {
      const spot = defaultSpot(index);
      assert.deepEqual(clampSpot(spot.x, spot.y), spot);
    }
  });
});

void describe('the puzzle day', () => {
  void it('turns over at 12:00 UTC, 7 AM in New York', () => {
    // Sunday Dec 6 in New York, from 7 AM to 7 AM, is the Dec 6 puzzle.
    assert.equal(utcDate(new Date('2026-12-06T05:20:00Z')), '2026-12-05');
    assert.equal(utcDate(new Date('2026-12-06T11:59:59Z')), '2026-12-05');
    assert.equal(utcDate(new Date('2026-12-06T12:00:00Z')), '2026-12-06');
    assert.equal(utcDate(new Date('2026-12-07T03:00:00Z')), '2026-12-06');
  });

  void it('names the next arrival', () => {
    assert.equal(nextArrival(new Date('2026-12-06T05:20:00Z')).toISOString(), '2026-12-06T12:00:00.000Z');
    assert.equal(nextArrival(new Date('2026-12-06T12:00:00Z')).toISOString(), '2026-12-07T12:00:00.000Z');
  });
});

void describe('replies the game posts for a player', () => {
  void it('reads the player back from the byline and keeps it out of quotes', () => {
    const body = `Name: Thimble\n\n${gameByline('Brilliant-Gate-8516')}`;
    assert.equal(bylineUser(body), 'Brilliant-Gate-8516');
    assert.equal(bylineUser('Name: Thimble'), undefined);
    assert.equal(quoteText(body), 'Name: Thimble');
  });
});

void describe('starter names for a new sub', () => {
  void it('names the days before today, and steps aside once the sub names its own', () => {
    const pages = starterNames('2027-03-10', []);
    assert.equal(pages.length, 5);
    assert.deepEqual(pages.map((page) => page.seed), ['2027-03-09', '2027-03-08', '2027-03-07', '2027-03-06', '2027-03-05']);
    assert.equal(new Set(pages.map((page) => page.name)).size, 5);
    assert.ok(!starterNames('2027-03-10', ['2027-03-09']).some((page) => page.seed === '2027-03-09'));
    assert.deepEqual(starterNames('2027-03-10', ['a', 'b', 'c', 'd']), []);
  });
});

void describe('visitors (ADR 0038)', () => {
  void it('gives two passing visitors a day, each its own seed', () => {
    assert.equal(VISITORS_PER_DAY, 2);
    const one = visitorSeed('2026-12-08', 1);
    const two = visitorSeed('2026-12-08', 2);
    assert.notEqual(one, two);
    assert.equal(visitorNumber(one), 1);
    assert.equal(visitorDate(two), '2026-12-08');
    assert.equal(twistFor(one), 'four');
    assert.equal(twistFor(two), 'whisper');
    // Neither visitor is today's nookling, nor each other.
    for (let day = 1; day <= 28; day += 1) {
      const date = `2026-02-${String(day).padStart(2, '0')}`;
      const names = [castMember(date), castMember(visitorSeed(date, 1)), castMember(visitorSeed(date, 2))].map((member) => member.name);
      assert.equal(new Set(names).size, 3, `${date}: ${names.join(', ')}`);
    }
  });

  void it('gives a visitor its own answer', () => {
    assert.notDeepEqual(getAnswer('visitor-2026-12-08-1'), getAnswer('2026-12-08'));
  });
});

void describe('a second edition of a day', () => {
  void it('is a fresh nookling, place and answer on the same date', () => {
    const first = generateDay('2026-12-07');
    const second = generateDay('2026-12-07~2');
    const tomorrow = generateDay('2026-12-08');
    assert.equal(seedDate('2026-12-07~2'), '2026-12-07');
    assert.equal(seedEdition('2026-12-07~2'), 2);
    assert.equal(seedEdition('2026-12-07'), 1);
    assert.notEqual(second.creature.name, first.creature.name);
    assert.notEqual(second.creature.name, tomorrow.creature.name);
    assert.notEqual(second.place.name, first.place.name);
    assert.notDeepEqual(getAnswer('2026-12-07~2'), getAnswer('2026-12-07'));
    assert.equal(twistFor('2026-12-07~2'), twistFor('2026-12-07'));
    console.log('edition 2:', second.creature.name, 'in', second.place.name, '| first:', first.creature.name, 'in', first.place.name);
  });
});

void describe('field names are kinds, not names', () => {
  void it('reads as a kind of nookling until the sub names it', () => {
    assert.equal(kindName({ name: 'Tumble' }), 'tumble');
    assert.equal(aKind({ name: 'Tumble' }), 'a tumble');
    assert.equal(aKind({ name: 'Oakling' }), 'an oakling');
    assert.equal(theNookling({ name: 'Tumble' }), 'the tumble');
    assert.equal(theNookling({ name: 'Tumble' }, 'Pip'), 'Pip');
  });
});

void describe('clueShort', () => {
  void it('shortens every clue to one short line and leaves other text alone', () => {
    assert.equal(clueShort(clueText({ type: 'fond', kind: 'shiny' })), 'Likes shiny: bell or lamp');
    assert.equal(clueShort(clueText({ type: 'never', kind: 'nutty' })), 'Never nutty: acorn');
    assert.equal(clueShort(clueText({ type: 'first', kind: 'soft' })), 'Starts with soft: feather or ribbon');
    assert.equal(clueShort(clueText({ type: 'last', kind: 'sweet' })), 'Ends with sweet: berry or honey');
    assert.equal(clueShort('Something else.'), 'Something else.');
  });
});
