import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { defineConfig, type Plugin } from 'vite';

const here = (path: string): string => fileURLToPath(new URL(path, import.meta.url));
const { version } = JSON.parse(readFileSync(here('./package.json'), 'utf8')) as { version: string };

/** The files the phone brings itself. Everything else is the game as it runs on Reddit. */
const SWAPS: Record<string, string> = {
  [here('../src/client/host.ts')]: here('./src/host.ts'),
  [here('../src/client/journeys.ts')]: here('./src/journeys.ts'),
};

function gameOnPhone(): Plugin {
  return {
    name: 'nooklings-on-phone',
    enforce: 'pre',
    async resolveId(source, importer, options) {
      if (!source.startsWith('.') || !importer) return null;
      const found = await this.resolve(source, importer, { ...options, skipSelf: true });
      return (found && SWAPS[found.id]) ?? null;
    },
    transformIndexHtml: {
      order: 'pre',
      handler(html) {
        const page = readFileSync(here('../src/client/game.html'), 'utf8');
        const body = /<body[^>]*>([\s\S]*)<\/body>/.exec(page)?.[1]?.replace(/<script[\s\S]*?<\/script>/g, '');
        if (!body || !html.includes('<!-- game -->')) throw new Error('Could not read the game page.');
        return html.replace('<!-- game -->', () => body);
      },
    },
  };
}

export default defineConfig({
  root: here('.'),
  base: './',
  // The game's own picture files travel inside the app, so it stays offline.
  publicDir: here('../public'),
  plugins: [gameOnPhone()],
  define: { __APP_VERSION__: JSON.stringify(version) },
  server: { fs: { allow: [here('..')] } },
  // iOS 16.4 and the Chrome of 2023: Capacitor 9's own floor.
  build: { outDir: 'www', emptyOutDir: true, target: ['safari16.4', 'chrome111'], sourcemap: false },
});
