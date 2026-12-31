/** The app measures nothing: no analytics, no tracking. Same shape as src/client/journeys.ts. */
const nothing = (): void => undefined;

export const journeys = {
  appReady: nothing,
  start: nothing,
  offerCommitted: (_offers: number): void => undefined,
  finish: (_won: boolean, _offers: number): void => undefined,
  helpOpened: nothing,
  signInAsked: nothing,
  joined: nothing,
};
