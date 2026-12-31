import { rolldown } from 'rolldown';
import { fileURLToPath } from 'node:url';
const bundle = await rolldown({ input: fileURLToPath(new URL('./render.ts', import.meta.url)), platform: 'node', logLevel: 'warn' });
const { output } = await bundle.generate({ format: 'esm' });
await import(`data:text/javascript;base64,${Buffer.from(output[0].code).toString('base64')}`);
