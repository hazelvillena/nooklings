import { settings } from '@devvit/web/server';
import { useAnswerSalt } from './puzzle';

/**
 * Loads the answer key from the app's secret setting, once per server
 * instance. Without it the game can't work out answers, so it stops with a
 * clear message instead of falling back to a key anyone could read.
 */
let loaded = false;

export async function loadAnswerSalt(): Promise<boolean> {
  if (loaded) return true;
  const value = await settings.get<string>('answerSalt').catch(() => undefined);
  if (typeof value !== 'string' || value.length < 16) return false;
  useAnswerSalt(value);
  loaded = true;
  return true;
}
