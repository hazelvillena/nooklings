import { query as $ } from './design/dom';

/**
 * The app's words. On Reddit the page (game.html) talks about the sub, votes
 * and comments; alone on a phone there are none, so the same page says what
 * is true there and hides what has nothing behind it. Lines that change with
 * play live beside their Reddit twins in game.ts.
 */
const WORDS: Record<string, string> = {
  '#help-title': 'Before you go',
  '#tips > summary': 'Stuck? Ask the woods',
  '#everyone .fold-title': 'Your record',
  '#finish-share': 'Share',
  '#name-form button': 'Name it',
  '#place-vote .fold-title': "Tomorrow's place",
};

const NOT_HERE = ['#exit-button', '#more-help', '#name-button', '#share-link', '#sub-goal', '#flair-toggle', '#thread-quotes', '#friends-today', '.keys-hint'];

/** How to play, page 2: what a day in the app holds. */
const EVERY_DAY: Record<string, [string, string]> = {
  tip: ['Stuck? Ask the woods.', 'Two hints open when you are down to your last offers.'],
  name: ['Give it a name.', 'Each nookling is a kind, like a robin. What you call it sticks.'],
  goal: ['Be a sharp eye.', 'Befriend one in 2 offers or fewer and its card turns gold.'],
};

export function soloWords(): void {
  document.body.classList.add('is-solo');
  for (const [selector, text] of Object.entries(WORDS)) {
    const element = $(selector);
    // The tips line carries a badge after its words: change the words only.
    const words = [...element.childNodes].find((node) => node.nodeType === Node.TEXT_NODE && node.textContent?.trim());
    if (words) words.textContent = `${text} `;
    else element.textContent = text;
  }
  for (const selector of NOT_HERE) $(selector).classList.add('not-here');
  for (const [icon, [title, line]] of Object.entries(EVERY_DAY)) {
    const words = $(`#intro-page-2 [data-icon="${icon}"]`).nextElementSibling;
    if (!words) continue;
    const bold = document.createElement('b');
    bold.textContent = title;
    words.replaceChildren(bold, ` ${line}`);
  }
}
