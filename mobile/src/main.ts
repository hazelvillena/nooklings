import '../../src/client/game.css';
import './mobile.css';
import { App } from '@capacitor/app';
import { SplashScreen } from '@capacitor/splash-screen';
import { SystemBars, SystemBarsStyle } from '@capacitor/core';
import { generateDay } from '../../src/shared/nooklings';
import { localGame, native } from './game-on-phone';
import { useNativeHaptics } from './haptics';
import { refreshReminders } from './reminders';
import { addSettings } from './settings';

/** Starts the app: the phone's own touches first, then the same game Reddit runs. */
const VERSION = __APP_VERSION__;

/** Dark status bar text on pale places, light on dusky ones. */
function matchStatusBar(ground: string): void {
  const [r = 0, g = 0, b = 0] = [1, 3, 5].map((index) => parseInt(ground.slice(index, index + 2), 16) || 0);
  const dark = 0.2126 * r + 0.7152 * g + 0.0722 * b < 120;
  void SystemBars.setStyle({ style: dark ? SystemBarsStyle.Dark : SystemBarsStyle.Light });
}

/** Android's back: close what's open, then Home goes to Play, then leave. */
function goBack(): void {
  const open = [...document.querySelectorAll<HTMLDialogElement>('dialog[open]')].pop();
  // Each window's own close button also does its housekeeping (How to play counts as seen).
  if (open) open.querySelector<HTMLButtonElement>('.window-close')?.click();
  else if (document.querySelector('#panel-play')?.hasAttribute('hidden')) document.querySelector<HTMLButtonElement>('#tab-play')?.click();
  else void App.minimizeApp();
}

/**
 * Take the opening screen away. iPhones ignore the first ask if it comes while
 * that screen is still fading in, and never look back, so ask again.
 */
function openCurtain(): void {
  for (const wait of [0, 300, 1000, 2500]) window.setTimeout(() => void SplashScreen.hide(), wait);
}

async function start(): Promise<void> {
  await localGame.ready;
  const opened = localGame.today().date;
  useNativeHaptics();
  addSettings(VERSION);
  // A new day may have come while the app slept: open on it.
  const freshen = (): void => {
    if (localGame.today().date !== opened) window.location.reload();
    else void refreshReminders();
  };
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden) freshen();
  });
  // Runs the game: src/client/game.ts starts itself.
  await import('../../src/client/game');
  if (native) {
    matchStatusBar(generateDay(opened).place.ground);
    void App.addListener('backButton', goBack);
    void refreshReminders();
    // Let the first frame land, so the splash gives way to a drawn scene.
    requestAnimationFrame(() => requestAnimationFrame(openCurtain));
  }
}

void start();
