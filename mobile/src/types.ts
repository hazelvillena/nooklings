import type * as RedditHost from '../../src/client/host';
import type * as RedditJourneys from '../../src/client/journeys';
import * as phoneHost from './host';
import * as phoneJourneys from './journeys';

/** Type check only: the swapped files must offer everything the game imports from them. */
export const host: typeof RedditHost = phoneHost;
export const journeys: typeof RedditJourneys = phoneJourneys;
