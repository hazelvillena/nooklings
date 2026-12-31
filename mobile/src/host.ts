import { Share } from '@capacitor/share';
import { localGame } from './game-on-phone';
import { refreshReminders, remindersOn, turnOnReminders } from './reminders';

/**
 * The phone's side of src/client/host.ts: vite.config.ts swaps it in, so
 * every export there must exist here with the same shape (types.ts checks).
 */
export const solo: boolean = true;

export async function request(path: string, init?: RequestInit): Promise<Response> {
  const body: unknown = typeof init?.body === 'string' && init.body ? JSON.parse(init.body) : {};
  const reply = await localGame.handle(init?.method ?? 'GET', path, body);
  return new Response(JSON.stringify(reply.body), { status: reply.status, headers: { 'content-type': 'application/json' } });
}

export function openLink(url: string): void {
  // Outside pages open in the phone's browser, never inside the game.
  window.open(url, '_blank', 'noopener');
}

export function signInPrompt(): void {
  // There are no accounts in the app.
}

export function closeGame(_event: MouseEvent): void {
  // Phones have their own way out of an app.
}

export async function shareText(text: string): Promise<boolean> {
  try {
    await Share.share({ text });
    return true;
  } catch {
    // Closed without sharing.
    return false;
  }
}

export const reminder = { isOn: remindersOn, turnOn: turnOnReminders };

export function dayFinished(): void {
  void refreshReminders();
}
