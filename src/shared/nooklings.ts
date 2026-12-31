/**
 * Public entry point for shared code. Import from here in client and server.
 *
 *   rules.ts     lures, reactions, offer scoring, field-note phrases
 *   day.ts       the daily content engine (seed to nookling and place)
 *   palettes.ts  creature parts, body colors and places (design data)
 *   random.ts    seeded randomness
 *   api.ts       request and response shapes
 *   atlas.ts     the places collection (visited places, nooks found)
 *   roster.ts    the cast: fifty hand-designed nooklings
 *   worlds.ts    the 150 worlds, each with its own animal nookling
 */
export * from './rules';
export * from './day';
export * from './palettes';
export * from './random';
export * from './api';
export * from './atlas';
export * from './naming';
export * from './gifts';
export * from './roster';
export * from './worlds';
