/**
 * Browser preview build: answers /api/* calls in the page itself, so the
 * game runs as a static site (no server). Loaded before the game script by
 * tools/preview/build-web.mjs. Adds a small preview toolbar.
 */
import { createMockApi } from './mock-api';

// The day is kept in the URL hash (#2026-12-05) because some hosts strip
// query strings. Changing the hash reloads into that day.
const hashSeed = /^#\d{4}-\d{2}-\d{2}(@[a-z-]+)?$/.test(location.hash) ? location.hash.slice(1) : undefined;
const api = createMockApi(hashSeed);
window.addEventListener('hashchange', () => location.reload());
const realFetch = window.fetch.bind(window);

window.fetch = async (input: RequestInfo | URL, init?: RequestInit): Promise<Response> => {
  const url = new URL(typeof input === 'string' ? input : input instanceof URL ? input.href : input.url, location.href);
  const path = url.pathname.replace(/^.*?(\/api\/)/, '/api/');
  if (!path.startsWith('/api/')) return realFetch(input, init);
  const body = typeof init?.body === 'string' && init.body ? JSON.parse(init.body) : {};
  const reply = api.handle(init?.method ?? 'GET', path, body, Number(url.searchParams.get('visitor') ?? 0));
  await new Promise((resolve) => setTimeout(resolve, 120));
  return new Response(JSON.stringify(reply.body), { status: reply.status, headers: { 'content-type': 'application/json' } });
};

function nextDay(seed: string): string {
  const date = new Date(`${seed}T00:00:00Z`);
  if (Number.isNaN(date.getTime())) return new Date().toISOString().slice(0, 10);
  date.setUTCDate(date.getUTCDate() + 1);
  return date.toISOString().slice(0, 10);
}

function go(seed: string, page?: string): void {
  if (page) {
    location.href = `${page}#${seed}`;
  } else if (location.hash === `#${seed}`) {
    location.reload();
  } else {
    location.hash = seed;
  }
}

window.addEventListener('DOMContentLoaded', () => {
  const bar = document.createElement('div');
  bar.setAttribute('style', [
    'position:fixed', 'bottom:8px', 'right:8px', 'z-index:99', 'display:flex', 'gap:4px', 'padding:4px',
    'font:12px ui-monospace,monospace', 'background:#1d1a24', 'color:#fbf3dc', 'border-radius:4px', 'opacity:0.9',
  ].join(';'));
  const button = (label: string, action: () => void) => {
    const element = document.createElement('button');
    element.textContent = label;
    element.setAttribute('style', 'font:inherit;padding:2px 6px;background:#fbf3dc;color:#1d1a24;border:0;cursor:pointer');
    element.addEventListener('click', action);
    bar.append(element);
  };
  const label = document.createElement('span');
  label.textContent = `Preview · ${api.seed}`;
  label.setAttribute('style', 'padding:2px 4px');
  bar.append(label);
  button('Next day', () => go(nextDay(api.seed)));
  button('Replay', () => go(api.seed));
  const isSplash = location.pathname.endsWith('splash.html');
  button(isSplash ? 'Game' : 'Feed card', () => go(api.seed, isSplash ? './index.html' : './splash.html'));
  document.body.append(bar);
  // Outside Reddit there is no expanded mode, so the feed card's button opens the game page.
  if (isSplash) {
    document.querySelector('#start-button')?.addEventListener(
      'click',
      (event) => {
        event.stopImmediatePropagation();
        go(api.seed, './index.html');
      },
      { capture: true }
    );
  }
});
