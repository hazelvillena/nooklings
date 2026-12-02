import {
  generateDay,
  isReaction,
  isValidOffer,
  LURE_LABELS,
  LURES,
  MAX_TRIES,
  NOTE_SLOTS,
  NOTE_TEMPLATES,
  renderNote,
  SLOTS,
  templateNeedsLure,
  templateNeedsSlot,
  type DayStats,
  type Hedge,
  type JournalEntry,
  type Lure,
  type NoteDraft,
  type OfferResult,
  type PlayerGame,
  type PublicNote,
  type PuzzleResponse,
  type Reaction,
} from '../shared/nooklings';
import { creatureGrid, gridCanvas, lureGrid } from './pixels';
import { Scene, SCENE_WIDTH } from './scene';
import { journeys } from './journeys';
import { h, query, replay } from './design/dom';
import { haptic, motion } from './design/motion';
import { applyTheme } from './design/theme';

/**
 * Expanded game controller. The server is the source of truth for the
 * answer, progress and community state; this file renders it and gathers
 * the player's picks.
 */

const $ = query;

const els = {
  sceneFrame: $<HTMLDivElement>('#scene-frame'),
  scene: $<HTMLCanvasElement>('#scene'),
  placeName: $<HTMLSpanElement>('#place-name'),
  status: $<HTMLParagraphElement>('#status'),
  basket: $<HTMLDivElement>('#basket'),
  dish: $<HTMLDivElement>('#dish'),
  offerButton: $<HTMLButtonElement>('#offer-button'),
  playArea: $<HTMLDivElement>('#play-area'),
  history: $<HTMLOListElement>('#history'),
  result: $<HTMLDivElement>('#result'),
  resultTitle: $<HTMLHeadingElement>('#result-title'),
  resultCopy: $<HTMLParagraphElement>('#result-copy'),
  bars: $<HTMLDivElement>('#bars'),
  shareButton: $<HTMLButtonElement>('#share-button'),
  noteButton: $<HTMLButtonElement>('#note-button'),
  journalButton: $<HTMLButtonElement>('#journal-button'),
  noteForm: $<HTMLFormElement>('#note-form'),
  noteTemplate: $<HTMLSelectElement>('#note-template'),
  noteLure: $<HTMLSelectElement>('#note-lure'),
  noteSlot: $<HTMLSelectElement>('#note-slot'),
  notePreview: $<HTMLParagraphElement>('#note-preview'),
  notes: $<HTMLUListElement>('#notes'),
  notesIntro: $<HTMLParagraphElement>('#notes-intro'),
  journal: $<HTMLDivElement>('#journal'),
  journalIntro: $<HTMLParagraphElement>('#journal-intro'),
};

let puzzle: PuzzleResponse;
let game: PlayerGame;
let scene: Scene;
let picks: Lure[] = [];
let busy = false;

/* ------------------------------------------------------------------ */
/* Network                                                             */
/* ------------------------------------------------------------------ */

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

async function api(path: string, init?: RequestInit): Promise<unknown> {
  const response = await fetch(`/api${path}`, {
    ...init,
    headers: { 'content-type': 'application/json', ...(init?.headers ?? {}) },
  });
  const text = await response.text();
  let body: unknown;
  try {
    body = JSON.parse(text);
  } catch {
    body = { error: `The hedge is quiet right now (${response.status}). Try again in a moment.` };
  }
  if (!response.ok) {
    const message = isRecord(body) && typeof body.error === 'string' ? body.error : 'Something went wrong.';
    throw new Error(message);
  }
  return body;
}

function isOfferResult(value: unknown): value is OfferResult {
  return (
    isRecord(value) &&
    isValidOffer(value.offer) &&
    Array.isArray(value.reactions) &&
    value.reactions.every(isReaction) &&
    typeof value.befriended === 'boolean'
  );
}

function isPlayerGame(value: unknown): value is PlayerGame {
  return (
    isRecord(value) &&
    Array.isArray(value.rows) &&
    value.rows.every(isOfferResult) &&
    typeof value.finished === 'boolean' &&
    typeof value.befriended === 'boolean'
  );
}

function isStats(value: unknown): value is DayStats {
  return (
    isRecord(value) &&
    typeof value.players === 'number' &&
    typeof value.befriended === 'number' &&
    Array.isArray(value.distribution) &&
    value.distribution.every((n) => typeof n === 'number')
  );
}

function isHedge(value: unknown): value is Hedge {
  return isRecord(value) && LURES.every((lure) => typeof value[lure] === 'number');
}

function isPuzzle(value: unknown): value is PuzzleResponse {
  return (
    isRecord(value) &&
    typeof value.date === 'string' &&
    typeof value.seed === 'string' &&
    isPlayerGame(value.game) &&
    isStats(value.stats) &&
    isHedge(value.hedge) &&
    typeof value.streak === 'number' &&
    typeof value.noteLeft === 'boolean'
  );
}

/* ------------------------------------------------------------------ */
/* Rendering                                                           */
/* ------------------------------------------------------------------ */

function setStatus(text: string): void {
  els.status.textContent = text;
  replay(els.status, 'is-new');
}

function day() {
  return generateDay(puzzle.seed);
}

/** Scale the scene canvas by whole pixels to fit the window width. */
function fitScene(): void {
  const available = els.sceneFrame.clientWidth;
  const scale = Math.max(1, Math.floor(available / SCENE_WIDTH));
  els.scene.style.width = `${SCENE_WIDTH * scale}px`;
}

function bestReveal(): number {
  return game.rows.reduce(
    (best, row) => Math.max(best, row.reactions.filter((reaction) => reaction === 'loves').length),
    0
  );
}

function renderBasket(): void {
  els.basket.replaceChildren(
    ...LURES.map((lure) =>
      h(
        'button',
        {
          className: 'tile',
          attrs: { type: 'button', 'aria-pressed': String(picks.includes(lure)) },
          on: { click: () => toggleLure(lure) },
        },
        [gridCanvas(lureGrid(lure), 3, LURE_LABELS[lure]), h('span', { text: LURE_LABELS[lure] })]
      )
    )
  );
  for (const button of els.basket.querySelectorAll('button')) button.disabled = game.finished || busy;

  els.dish.replaceChildren(
    ...Array.from({ length: SLOTS }, (_, index) => {
      const lure = picks[index];
      const slot = h('button', {
        className: `slot${lure ? ' is-filled' : ''}`,
        attrs: { type: 'button', 'aria-label': lure ? `${LURE_LABELS[lure]}, tap to remove` : `Empty spot ${index + 1}` },
        ...(lure ? { on: { click: () => toggleLure(lure) } } : {}),
      });
      slot.append(lure ? gridCanvas(lureGrid(lure), 3, LURE_LABELS[lure]) : String(index + 1));
      slot.disabled = !lure || busy;
      return slot;
    })
  );

  const ready = picks.length === SLOTS && !busy && !game.finished;
  if (ready && els.offerButton.disabled) replay(els.offerButton, 'is-ready');
  els.offerButton.disabled = !ready;
}

const REACTION_TEXT: Record<Reaction, { symbol: string; label: string }> = {
  loves: { symbol: '♥', label: 'loves it here' },
  curious: { symbol: '?', label: 'wants it elsewhere' },
  ignores: { symbol: 'z', label: 'ignores it' },
};

function reactionMark(reaction: Reaction, delay = 0): HTMLSpanElement {
  const { symbol, label } = REACTION_TEXT[reaction];
  return h('span', {
    className: `mark mark-${reaction}`,
    text: symbol,
    attrs: { 'aria-label': label },
    style: { 'animation-delay': `${delay}ms` },
  });
}

/** Rows render instantly on load; the newest row flips in after an offer. */
function renderHistory(animateLast = false): void {
  els.history.replaceChildren(
    ...game.rows.map((row, rowIndex) => {
      const isNew = animateLast && rowIndex === game.rows.length - 1;
      const cells = row.offer.map((lure, index) => {
        const reaction = row.reactions[index];
        return h('span', { className: 'cell' }, [
          gridCanvas(lureGrid(lure), 2, LURE_LABELS[lure]),
          ...(reaction ? [reactionMark(reaction, index * motion.stagger)] : []),
        ]);
      });
      return h('li', { className: isNew ? 'is-revealing' : '' }, [
        h('span', { className: 'try', text: `${rowIndex + 1}.` }),
        ...cells,
      ]);
    })
  );
}

function renderResult(): void {
  els.result.hidden = !game.finished;
  els.playArea.hidden = game.finished;
  if (!game.finished) return;
  const { creature } = day();
  const stats = puzzle.stats;
  const percent = stats.players ? Math.round((stats.befriended / stats.players) * 100) : 100;
  if (game.befriended) {
    els.resultTitle.textContent = `You befriended ${creature.name}!`;
    els.resultCopy.textContent =
      `${game.rows.length}/${MAX_TRIES} offers. ${percent}% of today's ${stats.players} visitors befriended it.` +
      (puzzle.streak > 1 ? ` ${puzzle.streak}-day streak.` : '');
  } else {
    els.resultTitle.textContent = `${creature.name} stayed in the hedge`;
    els.resultCopy.textContent = `It's ${creature.temperament}. ${percent}% of today's visitors coaxed it out. Try the notes tomorrow!`;
  }

  const max = Math.max(1, ...stats.distribution);
  els.bars.replaceChildren(
    ...stats.distribution.map((count, index) =>
      h('div', { className: `meter${game.befriended && index === game.rows.length - 1 ? ' is-mine' : ''}` }, [
        h('span', { text: String(index + 1) }),
        h('div', { className: 'meter-track' }, [
          h('div', {
            className: 'meter-fill',
            style: { '--value': `${Math.round((count / max) * 100)}%`, 'animation-delay': `${index * motion.stagger}ms` },
          }),
        ]),
        h('span', { text: String(count) }),
      ])
    )
  );

  els.noteButton.disabled = puzzle.noteLeft;
  if (puzzle.noteLeft) els.noteButton.textContent = 'Note pinned';
}

function renderAll(animateLast = false): void {
  renderBasket();
  renderHistory(animateLast);
  renderResult();
}

/* ------------------------------------------------------------------ */
/* Play                                                                */
/* ------------------------------------------------------------------ */

function toggleLure(lure: Lure): void {
  if (game.finished || busy) return;
  const removing = picks.includes(lure);
  if (!removing && picks.length >= SLOTS) return;
  picks = removing ? picks.filter((item) => item !== lure) : [...picks, lure];
  haptic(6);
  renderBasket();
}

async function offer(): Promise<void> {
  if (picks.length !== SLOTS || busy) return;
  busy = true;
  renderBasket();
  setStatus('You hold out your offering...');
  try {
    const reply = await api('/offer', { method: 'POST', body: JSON.stringify({ offer: picks }) });
    if (!isRecord(reply) || !isOfferResult(reply.result) || !isPlayerGame(reply.game) || !isStats(reply.stats) || !isHedge(reply.hedge)) {
      throw new Error('The hedge answered in riddles. Try again.');
    }
    await scene.playOffer(reply.result.offer, reply.result.reactions);
    game = reply.game;
    puzzle.game = game;
    puzzle.stats = reply.stats;
    puzzle.hedge = reply.hedge;
    if (typeof reply.streak === 'number') puzzle.streak = reply.streak;
    scene.setHedge(reply.hedge);
    scene.setReveal(bestReveal());
    picks = [];
    journeys.offerCommitted(game.rows.length);

    const { creature } = day();
    const loved = reply.result.reactions.filter((reaction) => reaction === 'loves').length;
    if (game.befriended) {
      scene.setBefriended(true);
      setStatus(`${creature.name} hops out and sniffs your hand. Befriended!`);
      journeys.finish(true, game.rows.length);
    } else if (game.finished) {
      setStatus(`${creature.name} rustles off deeper into the hedge. See you tomorrow?`);
      journeys.finish(false, game.rows.length);
    } else {
      const left = MAX_TRIES - game.rows.length;
      const mood = loved === 2 ? 'It is almost out!' : loved === 1 ? 'It edges a little closer.' : 'It watches you warily.';
      setStatus(`${mood} ${left} ${left === 1 ? 'offer' : 'offers'} left.${game.rows.length >= 2 ? ' Notes are unlocked.' : ''}`);
    }
  } catch (error) {
    setStatus(error instanceof Error ? error.message : 'Could not offer that.');
  } finally {
    busy = false;
    renderAll(true);
  }
}

/* ------------------------------------------------------------------ */
/* Notes, journal, sharing                                             */
/* ------------------------------------------------------------------ */

function isNote(value: unknown): value is PublicNote {
  return (
    isRecord(value) &&
    typeof value.id === 'string' &&
    typeof value.text === 'string' &&
    typeof value.likes === 'number' &&
    typeof value.likedByMe === 'boolean'
  );
}

async function loadNotes(): Promise<void> {
  els.notes.replaceChildren();
  els.notesIntro.textContent = 'Reading the hedge...';
  try {
    const reply = await api('/notes');
    if (!isRecord(reply) || !Array.isArray(reply.notes)) throw new Error('Could not read the notes.');
    if (reply.locked === true) {
      els.notesIntro.textContent = 'Notes unlock after your 2nd offer. Give it a try first!';
      return;
    }
    const notes = reply.notes.filter(isNote);
    els.notesIntro.textContent = notes.length
      ? 'Left by earlier visitors. Like the helpful ones so they rise to the top.'
      : 'No notes yet. Finish today and leave the first one.';
    notes.forEach((note, index) => els.notes.append(noteItem(note, index)));
  } catch (error) {
    els.notesIntro.textContent = error instanceof Error ? error.message : 'Could not read the notes.';
  }
}

function noteItem(note: PublicNote, index: number): HTMLLIElement {
  const like = h('button', {
    className: 'chip-toggle',
    text: `♥ ${note.likes}`,
    attrs: { type: 'button', 'aria-pressed': String(note.likedByMe), 'aria-label': `Helpful, ${note.likes} likes` },
  });
  like.addEventListener('click', async () => {
    if (like.getAttribute('aria-pressed') === 'true') return;
    try {
      const reply = await api(`/notes/${encodeURIComponent(note.id)}/like`, { method: 'POST' });
      if (isRecord(reply) && typeof reply.likes === 'number') {
        like.textContent = `♥ ${reply.likes}`;
        like.setAttribute('aria-pressed', 'true');
        haptic(8);
      }
    } catch {
      // Liking is a nicety; leave the button as it was.
    }
  });
  return h(
    'li',
    {
      className: 'sticky',
      style: { '--tilt': `${index % 2 ? 0.7 : -0.6}deg`, 'animation-delay': `${index * motion.stagger}ms` },
    },
    [h('span', { className: 'sticky-text', text: note.text }), like]
  );
}

function setupNoteForm(): void {
  NOTE_TEMPLATES.forEach((template, index) => {
    const option = document.createElement('option');
    option.value = String(index);
    option.textContent = template.replace('{lure}', '___').replace('{slot}', '___');
    els.noteTemplate.append(option);
  });
  for (const lure of LURES) {
    const option = document.createElement('option');
    option.value = lure;
    option.textContent = LURE_LABELS[lure];
    els.noteLure.append(option);
  }
  NOTE_SLOTS.forEach((slot, index) => {
    const option = document.createElement('option');
    option.value = String(index);
    option.textContent = slot;
    els.noteSlot.append(option);
  });
  const update = () => {
    const draft = readNoteDraft();
    els.noteLure.hidden = !templateNeedsLure(draft.template);
    els.noteSlot.hidden = !templateNeedsSlot(draft.template);
    els.notePreview.textContent = `"${renderNote(readNoteDraft())}"`;
  };
  [els.noteTemplate, els.noteLure, els.noteSlot].forEach((select) => select.addEventListener('change', update));
  update();

  els.noteForm.addEventListener('submit', async (event) => {
    event.preventDefault();
    try {
      await api('/notes', { method: 'POST', body: JSON.stringify(readNoteDraft()) });
      puzzle.noteLeft = true;
      els.noteForm.hidden = true;
      setStatus('Your note is pinned to the hedge for the next visitor.');
      renderResult();
    } catch (error) {
      setStatus(error instanceof Error ? error.message : 'Could not pin that note.');
    }
  });
}

function readNoteDraft(): NoteDraft {
  const template = Number(els.noteTemplate.value) || 0;
  const draft: NoteDraft = { template };
  if (templateNeedsLure(template)) {
    const lure = LURES.find((item) => item === els.noteLure.value);
    if (lure) draft.lure = lure;
  }
  if (templateNeedsSlot(template)) draft.slot = Number(els.noteSlot.value) || 0;
  return draft;
}

function isJournalEntry(value: unknown): value is JournalEntry {
  return isRecord(value) && typeof value.seed === 'string' && typeof value.date === 'string' && typeof value.tries === 'number';
}

async function loadJournal(): Promise<void> {
  els.journal.replaceChildren();
  try {
    const reply = await api('/journal');
    const entries = isRecord(reply) && Array.isArray(reply.entries) ? reply.entries.filter(isJournalEntry) : [];
    els.journalIntro.textContent = entries.length
      ? `${entries.length} ${entries.length === 1 ? 'nookling' : 'nooklings'} befriended.${puzzle.streak > 1 ? ` ${puzzle.streak}-day streak.` : ''}`
      : 'Empty for now. Befriend today’s nookling to fill your first page.';
    entries.forEach((entry, index) => {
      const { creature, place } = generateDay(entry.seed);
      els.journal.append(
        h('div', { className: 'card', style: { '--card-ground': place.ground, 'animation-delay': `${index * motion.stagger}ms` } }, [
          gridCanvas(creatureGrid(creature, 'idle'), 2, creature.name),
          h('span', { className: 'card-name', text: creature.name }),
          h('span', { text: `${entry.date.slice(5)} · ${entry.tries}/${MAX_TRIES}` }),
          h('span', { className: 'stamp', text: 'FRIEND', style: { 'animation-delay': `${index * motion.stagger + motion.base}ms` } }),
        ])
      );
    });
    // Empty slots make the week's page feel like something to complete.
    const empties = (7 - (entries.length % 7)) % 7 || (entries.length === 0 ? 7 : 0);
    for (let index = 0; index < empties; index += 1) {
      els.journal.append(h('div', { className: 'card card-empty', text: '?' }));
    }
  } catch (error) {
    els.journalIntro.textContent = error instanceof Error ? error.message : 'Could not open the journal.';
  }
}

async function share(): Promise<void> {
  els.shareButton.disabled = true;
  try {
    const reply = await api('/share-score', { method: 'POST' });
    els.shareButton.textContent = 'Shared!';
    setStatus(
      isRecord(reply) && reply.alreadyShared === true
        ? 'Already shared under the pinned comment.'
        : 'Shared under the pinned comment. Suggest a name for it there too!'
    );
  } catch (error) {
    els.shareButton.disabled = false;
    setStatus(error instanceof Error ? error.message : 'Could not share.');
  }
}

/* ------------------------------------------------------------------ */
/* Tabs and startup                                                    */
/* ------------------------------------------------------------------ */

type TabName = 'offer' | 'notes' | 'journal' | 'help';
const TABS: readonly TabName[] = ['offer', 'notes', 'journal', 'help'];

function showTab(name: TabName): void {
  for (const tab of TABS) {
    $(`#tab-${tab}`).setAttribute('aria-selected', String(tab === name));
    $(`#panel-${tab}`).hidden = tab !== name;
  }
  if (name === 'notes') void loadNotes();
  if (name === 'journal') void loadJournal();
  if (name === 'help') journeys.helpOpened();
}

function bindControls(): void {
  els.offerButton.addEventListener('click', () => void offer());
  els.shareButton.addEventListener('click', () => void share());
  els.noteButton.addEventListener('click', () => {
    els.noteForm.hidden = !els.noteForm.hidden;
  });
  els.journalButton.addEventListener('click', () => showTab('journal'));
  $('#tab-offer').addEventListener('click', () => showTab('offer'));
  $('#tab-notes').addEventListener('click', () => showTab('notes'));
  $('#tab-journal').addEventListener('click', () => showTab('journal'));
  $('#tab-help').addEventListener('click', () => showTab('help'));
  window.addEventListener('resize', fitScene);
  setupNoteForm();
}

async function start(): Promise<void> {
  try {
    const reply = await api('/puzzle');
    if (!isPuzzle(reply)) throw new Error('The hedge answered in riddles. Reload to try again.');
    puzzle = reply;
    game = reply.game;
    const { creature, place } = day();
    applyTheme(place, creature);
    els.placeName.textContent = `${place.name} · ${puzzle.date}`;
    scene = new Scene(els.scene, puzzle.seed, creature, place, puzzle.hedge);
    scene.setReveal(bestReveal(), true);
    if (game.befriended) scene.setBefriended(true);
    fitScene();
    bindControls();
    renderAll();

    const visitors = puzzle.stats.players;
    if (game.befriended) setStatus(`${creature.name} is already your friend. Come back tomorrow for a new one.`);
    else if (game.finished) setStatus(`${creature.name} stayed hidden today. A new nookling comes tomorrow.`);
    else if (game.rows.length) setStatus(`${creature.name} is still watching you. ${MAX_TRIES - game.rows.length} offers left.`);
    else setStatus(`Something is rustling in the ${place.name.toLowerCase()}. ${visitors ? `${visitors} visitors so far today.` : 'You are the first visitor today!'}`);

    journeys.appReady();
    if (!game.finished) journeys.start();
  } catch (error) {
    setStatus(error instanceof Error ? error.message : 'Could not load today’s nookling.');
  }
}

void start();
