import { LocalNotifications } from '@capacitor/local-notifications';
import { specialPhrase, TWISTS, twistFor } from '../../src/shared/nooklings';
import { addDays } from './local-game';
import { localGame, native } from './game-on-phone';

/**
 * A quiet morning nudge, only if asked for. Each of the next days gets its own
 * notification, set on the phone (no push server), and today's is dropped once
 * you've played. Stop opening the game and they stop too, after two weeks.
 */
const ON_KEY = 'nooklings:reminders';
export const REMINDER_HOUR = 9;
const DAYS_AHEAD = 14;
const CHANNEL = 'daily';

export function remindersOn(): boolean {
  try {
    return localStorage.getItem(ON_KEY) === '1';
  } catch {
    return false;
  }
}

function remember(on: boolean): void {
  try {
    localStorage.setItem(ON_KEY, on ? '1' : '0');
  } catch {
    // Asked again next time.
  }
}

/** What the nudge for one day says. */
export function reminderText(date: string, place: string): string {
  const special = specialPhrase(date);
  if (special) return `A legendary ${special} is hiding today!`;
  const twist = twistFor(date);
  const where = `Something is rustling: ${place}.`;
  return twist === 'none' ? `${where} Come and coax it out.` : `${where} It's ${TWISTS[twist].name}.`;
}

export async function turnOnReminders(): Promise<boolean> {
  if (native) {
    const { display } = await LocalNotifications.requestPermissions();
    if (display !== 'granted') return false;
  }
  remember(true);
  await refreshReminders();
  return true;
}

export async function turnOffReminders(): Promise<void> {
  remember(false);
  await refreshReminders();
}

/** Line up the coming mornings again, from today's state. */
export async function refreshReminders(): Promise<void> {
  if (!native) return;
  const ids = Array.from({ length: DAYS_AHEAD }, (_, index) => ({ id: index + 1 }));
  await LocalNotifications.cancel({ notifications: ids });
  if (!remindersOn()) return;
  // Turned off in the phone's settings since: the switch should say so.
  if ((await LocalNotifications.checkPermissions()).display !== 'granted') {
    remember(false);
    return;
  }
  await LocalNotifications.createChannel({ id: CHANNEL, name: 'Daily nookling', importance: 3 }).catch(() => undefined);
  await localGame.ready;
  const { date, finished } = localGame.today();
  const now = Date.now();
  await LocalNotifications.schedule({
    notifications: ids.flatMap(({ id }) => {
      const day = addDays(date, id - 1);
      if (id === 1 && finished) return [];
      const [year = 0, month = 1, dayOfMonth = 1] = day.split('-').map(Number);
      const at = new Date(year, month - 1, dayOfMonth, REMINDER_HOUR);
      if (at.getTime() <= now) return [];
      // Around nine is fine. Exact alarms would send Android players to a
      // settings page to allow them.
      return [{ id, title: 'A new nookling is hiding', body: reminderText(day, localGame.placeOn(day)), channelId: CHANNEL, isExactNotification: false, schedule: { at } }];
    }),
  });
}
