import { exitExpandedMode, navigateTo, showLoginPrompt } from '@devvit/web/client';

/**
 * Where the game is running, and everything it needs from there. This is the
 * Reddit side. The iPhone and Android app swaps this one file for
 * mobile/src/host.ts at build time (ADR 0050), so the game itself stays the
 * same code in both.
 */

/** The app plays alone on the phone: no sub, no comments, no votes. */
export const solo: boolean = false;

/** Ask the game's server. `path` starts after /api, e.g. "/puzzle". */
export function request(path: string, init?: RequestInit): Promise<Response> {
  return fetch(`/api${path}`, init);
}

/** Open a Reddit page: a comment, or the naming thread. */
export function openLink(url: string): void {
  navigateTo(url);
}

/** Reddit's sign-in prompt, for a logged-out player. */
export function signInPrompt(): void {
  showLoginPrompt();
}

/** Leave the expanded game, back to the post. */
export function closeGame(event: MouseEvent): void {
  exitExpandedMode(event);
}

/** Hand a result to the phone's share sheet. Only the app has one; true once shared. */
export async function shareText(_text: string): Promise<boolean> {
  return false;
}

/** The daily reminder. Only the app has one. */
export const reminder = {
  isOn: (): boolean => true,
  turnOn: async (): Promise<boolean> => false,
};

/** Called whenever a day's round ends. The app moves its reminders along. */
export function dayFinished(): void {
  // Reddit brings its own daily post.
}
