/**
 * Fake, in-memory version of the game API for previews outside Reddit.
 * Used by the local Node preview server and by the browser preview build.
 * NOT shipped to Reddit: Devvit only bundles src/.
 */
import {
  clampSpot,
  defaultSpot,
  giftChoices,
  isGift,
  type Yard,
  createRandom,
  emptyHedge,
  evaluateOffer,
  generateDay,
  getUtcDate,
  hashString,
  isValidNote,
  noteIsBacked,
  isValidOffer,
  triesFor,
  twistFor,
  parseNameSuggestion,
  renderNote,
  placeChoices,
  clueText,
  nameRefusal,
  luresFor,
  inBasket,
  cluesFor,
  starterNames,
  seedDate,
  shuffled,
  slotsFor,
  tipsUnlockAfter,
  type GuideEntry,
  type JournalEntry,
  type PlayerGame,
  type PublicNote,
} from '../../src/shared/nooklings';
import { welcomeFor } from '../../src/shared/welcome';
import { visitorSeed } from '../../src/shared/rules';

export type MockReply = { status: number; body: unknown };

/** Names the preview sub "chose", one per calendar day, never two alike in a row of 12. */
const GUIDE_NAMES = ['Nutmeg', 'Clover', 'Biscuit', 'Mochi', 'Fig', 'Marble', 'Sprout', 'Toffee', 'Wisp', 'Olive', 'Pudding', 'Bean'];
const GUIDE_USERS = ['mosslight', 'quiet_fern', 'kettle_kip', 'burrowbean', 'lanternmoth'];
function sampleName(date: string): { name: string; by: string; votes: number } {
  const day = Math.floor(Date.parse(`${date}T00:00:00Z`) / 86_400_000);
  return { name: GUIDE_NAMES[day % GUIDE_NAMES.length] ?? 'Nutmeg', by: GUIDE_USERS[day % GUIDE_USERS.length] ?? 'mosslight', votes: 6 + (day % 11) };
}

/** The sub's field guide for the preview: the last 10 days, named. */
function sampleGuide(today: string): GuideEntry[] {
  const start = Date.parse(`${today}T00:00:00Z`);
  return Array.from({ length: 10 }, (_, index) => {
    const seed = new Date(start - (index + 1) * 86_400_000).toISOString().slice(0, 10);
    return { seed, ...sampleName(seed), ...((index + 1) % 3 === 1 ? { gold: true } : {}) };
  });
}

/**
 * A believable history for the preview: the last 8 days, plus older days
 * that finish exploring the Riverbank, so the atlas shows one postcard.
 */
function sampleJournal(today: string): JournalEntry[] {
  const start = Date.parse(`${today}T00:00:00Z`);
  const dayBefore = (days: number) => new Date(start - days * 86_400_000).toISOString().slice(0, 10);
  const entries: JournalEntry[] = [];
  const riverbankNooks = new Set<string>();
  const species = new Set<string>();
  for (let days = 1; days <= 200; days += 1) {
    const date = dayBefore(days);
    const { place, hideout, creature } = generateDay(date);
    if (species.has(creature.name)) continue;
    const recent = days <= 8;
    const completesRiverbank = place.name === 'Riverbank' && !riverbankNooks.has(hideout);
    if (!recent && !completesRiverbank) continue;
    if (place.name === 'Riverbank') riverbankNooks.add(hideout);
    species.add(creature.name);
    const nickname = days <= 10 ? sampleName(date).name : undefined;
    const nicknameBy = sampleName(date).by;
    entries.push({
      seed: date,
      date,
      tries: 2 + (days % 4),
      befriended: days % 5 !== 2,
      ...(nickname ? { nickname, nicknameBy } : {}),
      ...(days % 3 === 1 ? { gold: true } : {}),
    });
    if (!recent && riverbankNooks.size === place.hideouts.length) break;
  }
  return entries;
}

/** newSub: a sub on its first day, as judges find it: no history, the game's starter names. */
/** guest: a logged-out visitor, who plays the round and is asked to sign in for the rest. */
export function createMockApi(initialSeed = getUtcDate(), options: { newSub?: boolean; guest?: boolean } = {}) {
  let seed = initialSeed;
  let game: PlayerGame = { rows: [], finished: false, befriended: false };
  let noteLeft = false;
  let guide: unknown;
  let joined = false;
  let streak = options.newSub || options.guest ? 0 : 4;
  let shared = false;
  const stats = { players: 41, befriended: 29, distribution: [1, 4, 11, 9, 4, 0] };
  const hedge = { ...emptyHedge(), berry: 7, acorn: 3, bell: 5, feather: 2, honey: 4, lamp: 6, ribbon: 3 };
  const notes: PublicNote[] = [
    { id: 'a', text: 'It perked up at the bell.', likes: 12, likedByMe: false },
    { id: 'b', text: 'Be patient. It is shy.', likes: 5, likedByMe: false },
    { id: 'c', text: "Don't bother with the acorn.", likes: 3, likedByMe: false },
  ];
  let journal = options.newSub ? [] : sampleJournal(initialSeed);
  /** Older friends already brought their gifts; the newest one is still waiting. */
  const sampleYard = (entries: JournalEntry[]): Yard => {
    const yard: Yard = {};
    entries
      .filter((entry) => entry.befriended)
      .slice(1)
      .forEach((entry, index) => {
        yard[entry.seed] = { gift: giftChoices(entry.seed)[index % 2], ...defaultSpot(index) };
      });
    return yard;
  };
  let yard = sampleYard(journal);
  const guideFor = (today: string): GuideEntry[] =>
    options.newSub ? starterNames(today, []).map((page) => ({ ...page, by: '', votes: 0, starter: true })) : sampleGuide(today);
  let myName: string | null = null;
  let myNameBacked = false;
  let flair = false;
  /** A plausible naming race for the day, different per seed. */
  const IDEAS = ['Bracken', 'Pip', 'Fig', 'Rosemary', 'Quince', 'Dumpling', 'Kipper', 'Saffron', 'Bun', 'Walnut', 'Waffle', 'Plum'];
  const raceFor = (day: string) => {
    const picks = shuffled(createRandom(hashString(`preview-names:${day}`)), IDEAS).slice(0, 3);
    return picks.map((name, index) => ({ name, votes: [14, 9, 4][index] ?? 1 }));
  };
  let topNames = raceFor(seed);
  /** Tomorrow's place vote: places not seen in the last three days, with a few votes in. */
  const placeVoteFor = (day: string) => {
    const date = seedDate(day);
    if (!date) return null;
    const time = Date.parse(`${date}T00:00:00Z`);
    const before = [1, 2].map((back) => getUtcDate(new Date(time - back * 86_400_000)));
    const counts = shuffled(createRandom(hashString(`preview-places:${day}`)), [11, 6, 3, 0]);
    return { choices: placeChoices([day, ...before]).map((place, index) => ({ name: place.name, votes: counts[index] ?? 0 })), mine: null as string | null };
  };
  let placeVote = placeVoteFor(seed);
  /** Yesterday's nookling with a sample name from the sub, for daily seeds. */
  const yesterdayFor = (day: string) => {
    const date = seedDate(day);
    if (!date) return undefined;
    const before = getUtcDate(new Date(Date.parse(`${date}T00:00:00Z`) - 86_400_000));
    const named = sampleName(before);
    return { species: generateDay(before).creature.name, name: named.name, by: named.by };
  };

  /** A believable thread for the preview: what real players might say. */
  const quotesFor = (day: string) => {
    const species = generateDay(day).creature.name;
    return [
      { user: 'quiet_fern', text: `The ${species.toLowerCase()} looked me dead in the eye and took the bell. 10/10 would offer again.`, score: 24, url: 'https://www.reddit.com/r/nooklings/' },
      { user: 'mosslight', text: 'Name: Sir Crumbs', score: 17, url: 'https://www.reddit.com/r/nooklings/' },
      { user: 'kettle_kip', text: 'Befriended it in 3/5 ❤️🤍💛 ❤️💛❤️ ❤️❤️❤️ the field note saved me', score: 9, url: 'https://www.reddit.com/r/nooklings/' },
    ];
  };

  /** Preview-only answer; the real one is salted on the server. */
  const dayStats = () => ({ ...stats, distribution: stats.distribution.slice(0, triesFor(seed)) });
  const GOAL = 60;
  const goal = () => ({ target: GOAL, met: stats.befriended >= GOAL });
  const answer = () => shuffled(createRandom(hashString(`preview-answer:${seed}`)), luresFor(seed)).slice(0, slotsFor(seed));
  const ok = (body: unknown): MockReply => ({ status: 200, body });
  const fail = (status: number, error: string): MockReply => ({ status, body: { error } });

  /** Two passing visitors after today's round (ADR 0038): just for fun, nothing counts. */
  const visitorGames = new Map<number, PlayerGame>();
  const visitorAnswer = (vseed: string) => shuffled(createRandom(hashString(`preview-answer:${vseed}`)), luresFor(vseed)).slice(0, slotsFor(vseed));
  const visitorReply = (method: string, path: string, input: unknown, visitor: number): MockReply | undefined => {
    const vseed = visitorSeed(seedDate(seed) ?? getUtcDate(), visitor);
    const vgame = visitorGames.get(visitor) ?? { rows: [], finished: false, befriended: false };
    const empty = { stats: { players: 0, befriended: 0, distribution: Array(triesFor(vseed)).fill(0) }, hedge: emptyHedge(), streak: 0, goal: { target: 0, met: false } };
    if (path === '/api/puzzle') {
      if (!game.finished) return fail(409, "Visitors come by once you've met today's nookling.");
      const answerPart = vgame.finished && !vgame.befriended ? { answer: visitorAnswer(vseed) } : {};
      return ok({ ...(options.guest ? { guest: true } : {}), date: seedDate(seed) ?? seed, seed: vseed, game: vgame, ...empty, noteLeft: true, subreddit: 'nooklings', joined: true, nickname: null, namingUrl: '', topNames: [], myName: null, friendsToday: [], clue: twistFor(vseed) === 'wild' ? '' : clueText(cluesFor(visitorAnswer(vseed))[0] ?? { type: 'fond', kind: 'sweet' }), placeVote: null, shared: true, visitor, ...answerPart });
    }
    if (path === '/api/offer' && method === 'POST') {
      const offer = typeof input === 'object' && input !== null ? Reflect.get(input, 'offer') : undefined;
      if (!isValidOffer(offer, slotsFor(vseed))) return fail(400, `Offer ${slotsFor(vseed)} different lures.`);
      if (!inBasket(offer, vseed)) return fail(400, 'That lure isn’t in the basket.');
      if (vgame.finished) return fail(409, 'This visitor already said goodbye.');
      const result = evaluateOffer(offer, visitorAnswer(vseed), twistFor(vseed));
      const next: PlayerGame = { rows: [...vgame.rows, result], befriended: result.befriended, finished: result.befriended || vgame.rows.length + 1 >= triesFor(vseed) };
      visitorGames.set(visitor, next);
      return ok({ result, game: next, ...empty, ...(next.finished && !next.befriended ? { answer: visitorAnswer(vseed) } : {}) });
    }
    if (path === '/api/notes' && method === 'GET') return ok({ locked: false, notes: [] });
    if (path === '/api/answer') return ok({ answer: visitorAnswer(vseed) });
    return undefined;
  };

  return {
    get seed() {
      return seed;
    },
    /** Start a fresh day (new nookling, empty progress). */
    setSeed(next: string) {
      seed = next;
      game = { rows: [], finished: false, befriended: false };
      visitorGames.clear();
      noteLeft = false;
      guide = undefined;
      shared = false;
      streak = options.newSub || options.guest ? 0 : 4;
      myName = null;
      myNameBacked = false;
      topNames = raceFor(next);
      placeVote = placeVoteFor(next);
      journal = options.newSub ? [] : sampleJournal(seedDate(next) ?? getUtcDate());
      yard = sampleYard(journal);
    },
    answer,
    handle(method: string, path: string, input: unknown, visitor = 0): MockReply {
      if (path.startsWith('/api/telemetry')) return ok({});
      if (visitor === 1 || visitor === 2) {
        const reply = visitorReply(method, path, input, visitor);
        if (reply) return reply;
      }
      const GUEST_OK = ['/api/puzzle', '/api/offer', '/api/notes', '/api/answer'];
      if (options.guest && !path.startsWith('/api/telemetry') && !(GUEST_OK.includes(path) && (method === 'GET' || path === '/api/offer'))) {
        return { status: 401, body: { error: 'Sign in to do that.' } };
      }
      if (path === '/api/puzzle') return ok({ ...(options.guest ? { guest: true } : {}), date: seedDate(seed) ?? seed, seed, placeVote, yesterday: yesterdayFor(seed), clue: twistFor(seed) === 'wild' ? '' : clueText(cluesFor(answer())[Math.abs(hashString(seed)) % Math.max(1, cluesFor(answer()).length)] ?? { type: 'fond', kind: 'sweet' }), game, stats: dayStats(), hedge, streak, noteLeft, subreddit: 'nooklings', joined, nickname: topNames[0] ? { ...topNames[0], by: 'quiet_fern', final: false } : null, namingUrl: 'https://www.reddit.com/r/nooklings/', topNames, myName, ...(myName && myNameBacked ? { myNameBacked: true } : {}), shared, goal: goal(), friendsToday: [{ user: 'quiet_fern', tries: 2 }, { user: 'mosslight', tries: 3 }, { user: 'kettle_kip', tries: 4 }], ...(game.finished ? { quotes: quotesFor(seed) } : {}), ...(game.finished && !game.befriended ? { answer: answer() } : {}), ...(guide !== undefined && !options.guest ? { guide } : {}) });
      if (path === '/api/offer' && method === 'POST') {
        const offer = typeof input === 'object' && input !== null ? Reflect.get(input, 'offer') : undefined;
        if (!isValidOffer(offer, slotsFor(seed))) return fail(400, `Offer ${slotsFor(seed)} different lures.`);
        if (!inBasket(offer, seed)) return fail(400, 'That lure isn’t in today’s basket.');
        if (game.finished) return fail(409, 'You already finished today.');
        if (game.rows.some((row) => row.offer.every((lure, index) => lure === offer[index]))) return fail(409, 'You already tried exactly that. Change one lure or its spot.');
        const result = evaluateOffer(offer, answer(), twistFor(seed));
        game = {
          rows: [...game.rows, result],
          befriended: result.befriended,
          finished: result.befriended || game.rows.length + 1 >= triesFor(seed),
        };
        if (!result.befriended) for (const lure of result.offer) hedge[lure] += 1;
        if (game.finished) {
          stats.players += 1;
          const tries = game.rows.length;
          if (game.befriended) {
            stats.befriended += 1;
            streak += 1;
            stats.distribution[tries - 1] = (stats.distribution[tries - 1] ?? 0) + 1;
          }
          journal.unshift({ seed, date: seed, tries, befriended: game.befriended });
        }
        return ok({ result, game, stats: dayStats(), hedge, streak, goal: goal(), ...(game.finished ? { quotes: quotesFor(seed) } : {}), ...(game.finished && !game.befriended ? { answer: answer() } : {}) });
      }
      if (path === '/api/notes' && method === 'GET') {
        return ok({ locked: !game.finished && game.rows.length < tipsUnlockAfter(seed), unlockAfter: tipsUnlockAfter(seed), notes: [...notes].sort((a, b) => b.likes - a.likes) });
      }
      if (path === '/api/notes' && method === 'POST') {
        if (!isValidNote(input, slotsFor(seed))) return fail(400, 'That note is not valid.');
        if (!noteIsBacked(input, game.rows)) return fail(400, 'Tips have to match what you saw today.');
        const text = renderNote(input, slotsFor(seed));
        const same = notes.find((note) => note.text === text);
        noteLeft = true;
        const inReply = !shared;
        if (same) {
          if (!same.likedByMe) same.likes += 1;
          same.likedByMe = true;
          return ok({ ok: true, id: same.id, merged: true, inReply });
        }
        notes.push({ id: String(notes.length), text, likes: 0, likedByMe: false });
        return ok({ ok: true, id: String(notes.length - 1), merged: false, inReply });
      }
      if (path.startsWith('/api/notes/') && (method === 'POST' || method === 'DELETE')) {
        const note = notes.find((item) => path === `/api/notes/${item.id}/like`);
        if (!note) return fail(404, 'That note is gone.');
        if (method === 'POST' && !note.likedByMe) {
          note.likes += 1;
          note.likedByMe = true;
        }
        if (method === 'DELETE' && note.likedByMe) {
          note.likes -= 1;
          note.likedByMe = false;
        }
        return ok({ likes: note.likes });
      }
      if (path === '/api/journal') {
        const welcome = welcomeFor(journal.filter((entry) => entry.befriended).length, seedDate(seed) ?? getUtcDate());
        return ok({ entries: journal, welcome: welcome.entries, guide: guideFor(seedDate(seed) ?? getUtcDate()), flair, yard: { ...welcome.yard, ...yard } });
      }
      if (path === '/api/guide' && method === 'POST') {
        guide = typeof input === 'object' && input !== null ? Reflect.get(input, 'memory') : undefined;
        return ok({ guide });
      }
      if (path === '/api/gift' && method === 'POST') {
        const get = (name: string): unknown => (typeof input === 'object' && input !== null ? Reflect.get(input, name) : undefined);
        const friend = get('seed');
        const gift = get('gift');
        if (typeof friend !== 'string' || !isGift(gift) || !giftChoices(friend).includes(gift)) return fail(400, 'That gift is not one this friend brought.');
        if (!journal.some((entry) => entry.seed === friend && entry.befriended)) return fail(404, 'Only friends bring gifts.');
        if (yard[friend]) return fail(409, 'You already picked this friend’s gift.');
        yard[friend] = { gift, ...clampSpot(Number(get('x')), Number(get('y'))) };
        return ok({ spot: yard[friend] });
      }
      if (path === '/api/yard' && method === 'POST') {
        const moves = typeof input === 'object' && input !== null ? Reflect.get(input, 'moves') : undefined;
        if (typeof moves !== 'object' || moves === null) return fail(400, 'Nothing to move.');
        for (const [friend, move] of Object.entries(moves)) {
          const current = yard[friend] ?? welcomeFor(journal.filter((entry) => entry.befriended).length, getUtcDate()).yard[friend];
          if (!current || typeof move !== 'object' || move === null) continue;
          yard[friend] = { gift: current.gift, ...clampSpot(Number(Reflect.get(move, 'x')), Number(Reflect.get(move, 'y'))) };
        }
        return ok({ yard });
      }
      if (path === '/api/flair' && method === 'POST') {
        flair = typeof input === 'object' && input !== null && Reflect.get(input, 'on') === true;
        return ok({ flair });
      }
      if (path === '/api/subscribe' && method === 'POST') {
        joined = true;
        return ok({ ok: true });
      }
      if (path === '/api/share-score') {
        const already = shared;
        shared = true;
        return ok({ ok: true, alreadyShared: already, url: 'https://www.reddit.com/r/nooklings/' });
      }
      if (path === '/api/place' && method === 'POST') {
        const raw = typeof input === 'object' && input !== null ? Reflect.get(input, 'place') : undefined;
        const entry = placeVote?.choices.find((choice) => choice.name === raw);
        if (!placeVote || !entry) return fail(400, 'That place isn’t on the list today.');
        if (!game.finished) return fail(400, 'Meet today’s nookling first.');
        if (placeVote.mine === entry.name) return ok({ ok: true, place: entry.name });
        const old = placeVote.choices.find((choice) => choice.name === placeVote?.mine);
        if (old) old.votes = Math.max(0, old.votes - 1);
        placeVote.mine = entry.name;
        entry.votes += 1;
        return ok({ ok: true, place: entry.name });
      }
      if (path === '/api/name' && method === 'POST') {
        const raw = typeof input === 'object' && input !== null ? Reflect.get(input, 'name') : undefined;
        const name = typeof raw === 'string' ? parseNameSuggestion(`Name: ${raw.trim()}`) : undefined;
        if (!name) return fail(400, nameRefusal(typeof raw === 'string' ? raw : ''));
        if (!game.finished) return fail(400, 'Meet today’s nookling first.');
        if (sampleGuide(seedDate(seed) ?? getUtcDate()).some((page) => page.name.toLowerCase() === name.toLowerCase())) {
          return fail(400, `An earlier nookling is already called ${name}. Try another.`);
        }
        if (myName && (!myNameBacked || myName === name)) return ok({ ok: true, name: myName, backed: myNameBacked });
        const old = myName ? topNames.find((entry) => entry.name === myName) : undefined;
        if (old) old.votes = Math.max(0, old.votes - 1);
        myName = name;
        const existing = topNames.find((entry) => entry.name === name);
        myNameBacked = Boolean(existing);
        if (existing) existing.votes += 1;
        else topNames.push({ name, votes: 1 });
        topNames = topNames.sort((a, b) => b.votes - a.votes).slice(0, 4);
        return ok({ ok: true, name, backed: myNameBacked });
      }
      if (path === '/api/answer') return ok({ answer: answer() });
      return fail(404, 'Not found');
    },
  };
}
