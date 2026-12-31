import { getAnswer } from '../../src/server/core/puzzle';
import { createLocalGame } from '../src/local-game';

// Making a game sets the app's own answer key.
createLocalGame({ read: async () => null, write: async () => undefined, keepBroken: async () => undefined });
export { getAnswer };
