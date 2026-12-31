/**
 * Soft 8-bit sounds, synthesized (no audio files). They only start after a
 * tap (browsers require it) and never play when muted. The choice is
 * remembered on this device.
 */
type Note = { freq: number; at: number; length: number; type?: OscillatorType; volume?: number };

const MUTE_KEY = 'nooklings:muted';
let context: AudioContext | undefined;

export function isMuted(): boolean {
  try {
    return localStorage.getItem(MUTE_KEY) === '1';
  } catch {
    return false;
  }
}

export function setMuted(muted: boolean): void {
  try {
    localStorage.setItem(MUTE_KEY, muted ? '1' : '0');
  } catch {
    // Private mode: the choice lasts for this visit only.
  }
}

function audio(): AudioContext | undefined {
  if (isMuted() || typeof window === 'undefined' || !('AudioContext' in window)) return undefined;
  context ??= new AudioContext();
  // Also 'interrupted', which iOS uses after a call or a trip to another app.
  if (context.state !== 'running') void context.resume();
  return context;
}

function play(notes: readonly Note[]): void {
  const ctx = audio();
  if (!ctx) return;
  const start = ctx.currentTime + 0.01;
  for (const note of notes) {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = note.type ?? 'triangle';
    osc.frequency.value = note.freq;
    const t0 = start + note.at;
    const peak = note.volume ?? 0.08;
    gain.gain.setValueAtTime(0, t0);
    gain.gain.linearRampToValueAtTime(peak, t0 + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + note.length);
    osc.connect(gain).connect(ctx.destination);
    osc.start(t0);
    osc.stop(t0 + note.length + 0.02);
  }
}

export const sound = {
  /** Picking or putting back a lure. */
  tap: () => play([{ freq: 660, at: 0, length: 0.05, type: 'square', volume: 0.025 }]),
  /** Right lure, right spot. */
  loves: () =>
    play([
      { freq: 784, at: 0, length: 0.1 },
      { freq: 1175, at: 0.07, length: 0.16 },
    ]),
  /** Right lure, wrong spot. */
  curious: () => play([{ freq: 587, at: 0, length: 0.12 }]),
  /** Whisper days: not a heart, nothing more. */
  hush: () => play([{ freq: 330, at: 0, length: 0.08, type: 'sine', volume: 0.04 }]),
  /** Not wanted. */
  ignores: () => play([{ freq: 196, at: 0, length: 0.12, type: 'sine', volume: 0.06 }]),
  /** It trusts you. */
  befriend: () =>
    play([
      { freq: 523, at: 0, length: 0.14 },
      { freq: 659, at: 0.1, length: 0.14 },
      { freq: 784, at: 0.2, length: 0.14 },
      { freq: 1047, at: 0.3, length: 0.32 },
    ]),
  /** It slips back inside. */
  spotted: () =>
    play([
      { freq: 392, at: 0, length: 0.16, type: 'sine' },
      { freq: 330, at: 0.14, length: 0.24, type: 'sine' },
    ]),
};
