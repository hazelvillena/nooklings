import { h, query as $ } from '../../src/client/design/dom';
import { isMuted } from '../../src/client/design/sound';
import { localGame } from './game-on-phone';
import { hapticsOn, setHaptics } from './haptics';
import { openLink } from './host';
import { REMINDER_HOUR, remindersOn, turnOffReminders, turnOnReminders } from './reminders';

export const PRIVACY_URL = 'https://github.com/hazelvillena/nooklings/blob/main/docs/app/privacy.md';
export const HELP_URL = 'https://github.com/hazelvillena/nooklings/issues';

/** Settings: a gear in the title bar, and one small window in the game's own style. */
export function addSettings(version: string): void {
  const dialog = h('dialog', { className: 'window modal settings', attrs: { id: 'settings', 'aria-labelledby': 'settings-title' } });
  const close = (): void => dialog.close();

  const toggle = (label: string, hint: string, isOn: () => boolean, change: (on: boolean) => Promise<string | void> | void): HTMLElement => {
    const note = h('span', { className: 'settings-hint', text: hint });
    const button = h('button', { className: 'button settings-switch', attrs: { type: 'button', role: 'switch', 'aria-label': label } });
    const paint = (): void => {
      button.setAttribute('aria-checked', String(isOn()));
      button.textContent = isOn() ? 'On' : 'Off';
    };
    button.addEventListener('click', async () => {
      button.disabled = true;
      note.textContent = (await change(!isOn())) || hint;
      button.disabled = false;
      paint();
    });
    dialog.addEventListener('settings-open', paint);
    paint();
    return h('div', { className: 'settings-row' }, [h('span', { className: 'settings-words' }, [h('strong', { text: label }), note]), button]);
  };

  const erase = h('button', { className: 'link-button', text: 'Start over', attrs: { type: 'button' } });
  const eraseNote = h('p', { className: 'settings-hint', attrs: { role: 'status' } });
  let armed = false;
  erase.addEventListener('click', async () => {
    if (!armed) {
      armed = true;
      erase.textContent = 'Yes, erase everything';
      eraseNote.textContent = 'Every friend, gift and name on this phone goes. This can’t be undone.';
      return;
    }
    await localGame.erase();
    for (const key of Object.keys(localStorage)) if (key.startsWith('nooklings:')) localStorage.removeItem(key);
    await turnOffReminders();
    window.location.reload();
  });

  const link = (text: string, url: string): HTMLElement =>
    h('button', { className: 'link-button', text, attrs: { type: 'button' }, on: { click: () => openLink(url) } });

  dialog.append(
    h('header', { className: 'window-titlebar' }, [
      h('button', { className: 'window-close', attrs: { type: 'button', 'aria-label': 'Close' }, on: { click: close } }),
      h('h2', { className: 'window-title', text: 'SETTINGS', attrs: { id: 'settings-title' } }),
    ]),
    h('div', { className: 'settings-body' }, [
      // The ♪ button owns the sound; press it so both always agree.
      toggle('Sound', 'Soft little chirps.', () => !isMuted(), () => $<HTMLButtonElement>('#sound-button').click()),
      toggle('Vibration', 'A tiny tap when you pick and offer.', hapticsOn, setHaptics),
      toggle('Morning reminder', `At ${REMINDER_HOUR} AM, if you haven’t played.`, remindersOn, async (on) => {
        if (!on) return turnOffReminders();
        if (!(await turnOnReminders())) return 'Allow notifications for Nooklings in your phone’s settings first.';
      }),
      h('div', { className: 'settings-links' }, [link('Privacy', PRIVACY_URL), link('Help', HELP_URL), erase]),
      eraseNote,
      h('p', { className: 'settings-hint', text: `Nooklings ${version}. Your game stays on this phone.` }),
    ])
  );
  dialog.addEventListener('click', (event) => {
    if (event.target === dialog) close();
  });
  dialog.addEventListener('close', () => {
    armed = false;
    erase.textContent = 'Start over';
    eraseNote.textContent = '';
  });
  document.body.append(dialog);

  const gear = h('button', { className: 'icon-button', text: '⚙\uFE0E', attrs: { type: 'button', 'aria-label': 'Settings', id: 'settings-button' } });
  gear.addEventListener('click', () => {
    dialog.dispatchEvent(new Event('settings-open'));
    dialog.showModal();
  });
  $('#help-button').after(gear);
}
