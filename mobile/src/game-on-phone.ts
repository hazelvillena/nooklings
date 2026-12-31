import { Capacitor } from '@capacitor/core';
import { Preferences } from '@capacitor/preferences';
import { useLocalArrival } from '../../src/shared/nooklings';
import { createLocalGame } from './local-game';

/** A new nookling comes at 6 in the morning, on the phone's own clock. */
export const ARRIVAL_HOUR = 6;
useLocalArrival(ARRIVAL_HOUR);

export const native = Capacitor.isNativePlatform();

const SAVE_KEY = 'nooklings.save';

/**
 * The save lives in the phone's own app storage (UserDefaults, or
 * SharedPreferences), not in the web view's, which the phone may clear when
 * it runs low on space. Both go into the phone's own backup.
 */
export const localGame = createLocalGame({
  read: async () => (await Preferences.get({ key: SAVE_KEY })).value,
  write: (value) => Preferences.set({ key: SAVE_KEY, value }),
  keepBroken: (value) => Preferences.set({ key: `${SAVE_KEY}.broken`, value }),
});
