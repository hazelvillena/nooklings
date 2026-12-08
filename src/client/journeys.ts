import { telemetry } from '@devvit/analytics/client/reddit';

/**
 * Presentation map for the client side of Devvit Journeys.
 *
 * game.ts decides when an event happens. This adapter explains which event is
 * sent and what its fields mean, keeping analytics calls separate from board
 * rendering, lure picking, and puzzle rules.
 *
 * The lifecycle is:
 *   1. appReady() after puzzle data and controls have rendered.
 *   2. start() when an unfinished game is ready for the player.
 *   3. offerCommitted() after the server accepts an offer.
 *   4. finish() when the player wins or uses the final offer.
 *
 * The Devvit client SDK manages the Journey ID for us. It creates or reuses an
 * active ID in browser storage, expires it after an idle window, and attaches
 * it to progress, interaction, and end events. The matching Hono transport is
 * mounted at /api/telemetry in server/index.ts.
 * devvit.json enables the Journeys permission, and Reddit must separately
 * allowlist the app before events are ingested.
 *
 * We deliberately send no usernames, offered lures, or answer. Telemetry is
 * also best effort: these SDK calls return asynchronously, and game controls
 * do not wait for a receipt before responding to the player.
 */
export const journeys = {
  /**
   * Tell Devvit that the expanded app is ready and visible. This is an app
   * startup signal, separate from the player's Journey.Start event.
   */
  appReady(): void {
    void telemetry.appReady();
  },

  /**
   * Begin or resume the player's Journey through an unfinished puzzle.
   * The player already pressed Play on the lightweight splash screen, so the
   * expanded game does not ask for a second start click. The SDK reuses a
   * recent active Journey ID if one is already stored by the browser helper.
   */
  start(): void {
    void telemetry.startJourney();
  },

  /**
   * Report one accepted offer in two complementary ways:
   * - Interaction is a discrete action: the player submitted an offer.
   * - Progress is how far the player is through the five-offer experience.
   *
   * game.ts calls this only after the server accepts the offer. The count is
   * safe to report; the actual lures and answer stay out of telemetry.
   * Progress stops at 0.95 so Journey.End represents terminal completion.
   */
  offerCommitted(offerCount: number): void {
    void telemetry.interaction({ action: 'offer_submitted' });
    void telemetry.progress({
      progress: Math.min(offerCount / 5, 0.95),
      action: 'offer_accepted',
    });
  },

  /**
   * Close the active Journey after a win or the fifth accepted offer.
   * `complete` means the experience reached its natural end; `game.win`
   * distinguishes a solved puzzle from an exhausted one. Devvit's generic
   * score field carries offers used for a win and zero for an unsuccessful
   * run. This summary contains no offered lures or answer.
   */
  finish(won: boolean, offerCount: number): void {
    void telemetry.endJourney({
      complete: true,
      game: { win: won, score: won ? offerCount : 0 },
    });
  },

  /** Record that the player opened instructions, without recording content. */
  helpOpened(): void {
    void telemetry.interaction({ action: 'help_opened' });
  },

  /** Record that a logged-out player asked to sign in to keep their round. */
  signInAsked(): void {
    void telemetry.interaction({ action: 'sign_in_asked' });
  },

  /** Record that the player joined the subreddit from the end screen. */
  joined(): void {
    void telemetry.interaction({ action: 'joined_subreddit' });
  },
};
