// Bundles bake.ts in memory and runs it, so it can import the game's code.
import { rolldown } from 'rolldown';
import { mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';

const bundle = await rolldown({ input: 'tools/worlds/bake.ts', platform: 'node', logLevel: 'silent' });
const { output } = await bundle.generate({ format: 'esm' });
const file = join(mkdtempSync(join(tmpdir(), 'bake-')), 'bake.mjs');
writeFileSync(file, output[0].code);
await import(pathToFileURL(file).href);
