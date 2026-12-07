/**
 * Local preview: serves the built client with the fake API from mock-api.ts.
 *
 *   npm run build && npm run preview
 *   open http://localhost:5178/game.html   (expanded game)
 *   open http://localhost:5178/splash.html (feed card)
 *
 * Add ?seed=2026-12-05 to start another day.
 */
import { createServer, type IncomingMessage } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, join, normalize } from 'node:path';
import { createMockApi } from './mock-api';

const root = normalize(join(process.cwd(), 'dist/client'));
const port = Number(process.env.PORT ?? 5178);
// NEW_SUB=1 npm run preview: a sub on its first day, as a judge finds it.
// GUEST=1 npm run preview: a logged-out visitor.
const api = createMockApi(undefined, { newSub: process.env.NEW_SUB === '1', guest: process.env.GUEST === '1' });

const types: Record<string, string> = {
  '.html': 'text/html',
  '.js': 'text/javascript',
  '.css': 'text/css',
  '.woff2': 'font/woff2',
  '.woff': 'font/woff',
  '.map': 'application/json',
};

async function readBody(request: IncomingMessage): Promise<unknown> {
  let text = '';
  for await (const chunk of request) text += String(chunk);
  return text ? JSON.parse(text) : {};
}

createServer(async (request, response) => {
  const url = new URL(request.url ?? '/', `http://localhost:${port}`);
  if (url.pathname.startsWith('/api/')) {
    const reply = api.handle(request.method ?? 'GET', url.pathname, await readBody(request), Number(url.searchParams.get('visitor') ?? 0));
    response.writeHead(reply.status, { 'content-type': 'application/json' });
    response.end(JSON.stringify(reply.body));
    return;
  }
  const seed = url.searchParams.get('seed');
  if (seed) api.setSeed(seed);
  const path = normalize(join(root, url.pathname === '/' ? 'game.html' : url.pathname));
  try {
    if (!path.startsWith(root)) throw new Error('outside root');
    const file = await readFile(path);
    response.writeHead(200, { 'content-type': types[extname(path)] ?? 'application/octet-stream' });
    response.end(file);
  } catch {
    response.writeHead(404);
    response.end('Not found');
  }
}).listen(port, () => console.log(`Nooklings preview on http://localhost:${port}/game.html`));
