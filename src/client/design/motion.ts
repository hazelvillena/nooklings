/**
 * Motion tokens for code-driven animation (the canvas scene and sequenced UI).
 * They mirror the CSS tokens in tokens.css so canvas and DOM move with the
 * same rhythm. Everything collapses to instant when reduced motion is on.
 */
const reduced =
  typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches === true;

const scale = (ms: number) => (reduced ? 0 : ms);

export const motion = {
  reduced,
  /** UI micro-interactions. */
  fast: scale(140),
  base: scale(240),
  slow: scale(420),
  /** Delay between items in a sequence (reaction marks, cards). */
  stagger: scale(90),
  /** A lure floating up to the nookling. */
  lureFlight: scale(220),
  /** How long a reaction bubble stays up. */
  reactionHold: scale(300),
  /** The hop out of the hedge when befriended. */
  hop: scale(700),
  /** How long the win holds on the nookling, out with its hearts, before the
     reward card (a tap skips). Kept with reduced motion: it's a pause, not a move. */
  winHold: reduced ? 1400 : 2600,
  /** How long the nookling's speech bubble stays up: long enough to read
     after a glance away to the lures. Not motion, so kept with reduced motion. */
  readHold: (text: string): number => Math.min(8000, 4500 + text.length * 70),
  /** Idle bob frame length; pixel art moves in steps, not tweens. */
  bobFrame: 520,
  /** Ease from the current value toward a target each frame (0..1). */
  follow: reduced ? 1 : 0.12,
};

export function wait(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

/** A tiny haptic tap where supported (mostly Android). Never required. */
export function haptic(pattern: number | number[] = 12): void {
  if (reduced) return;
  try {
    navigator.vibrate?.(pattern);
  } catch {
    // Some webviews throw; haptics are decoration only.
  }
}
