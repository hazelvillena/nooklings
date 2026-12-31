import { Haptics, ImpactStyle, NotificationType } from '@capacitor/haptics';
import { native } from './game-on-phone';

const OFF_KEY = 'nooklings:haptics-off';

export function hapticsOn(): boolean {
  return localStorage.getItem(OFF_KEY) !== '1';
}

export function setHaptics(on: boolean): void {
  localStorage.setItem(OFF_KEY, on ? '0' : '1');
  if (on) navigator.vibrate?.(12);
}

/**
 * The game asks for haptics with navigator.vibrate, which iPhones don't have.
 * Answer it with the phone's real haptics: long patterns are the big moments.
 */
export function useNativeHaptics(): void {
  if (!native) return;
  const vibrate = (pattern: VibratePattern): boolean => {
    if (!hapticsOn()) return false;
    const steps = Array.isArray(pattern) ? pattern : [pattern];
    const total = steps.reduce((sum, step) => sum + step, 0);
    void (steps.length > 3
      ? Haptics.notification({ type: NotificationType.Success })
      : Haptics.impact({ style: total > 10 ? ImpactStyle.Medium : ImpactStyle.Light }));
    return true;
  };
  Object.defineProperty(navigator, 'vibrate', { value: vibrate, configurable: true });
}
