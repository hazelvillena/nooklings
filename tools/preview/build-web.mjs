/**
 * Build a static, server-free preview of the game into dist/web-preview.
 * Run after `npm run build`. Output can be hosted anywhere as plain files.
 */
import { cpSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { execSync } from 'node:child_process';

const out = 'dist/web-preview';
rmSync(out, { recursive: true, force: true });
mkdirSync(out, { recursive: true });
cpSync('dist/client', out, { recursive: true, filter: (path) => !path.endsWith('.map') });
execSync(`npx rolldown tools/preview/browser-mock.ts --platform browser --format esm --file ${out}/preview-mock.js`, { stdio: 'inherit' });

const inject = (file) => {
  const html = readFileSync(`${out}/${file}`, 'utf8').replace(
    /<script type="module"/,
    '<script type="module" src="./preview-mock.js"></script>\n    <script type="module"'
  );
  return html.replaceAll('src="/', 'src="./').replaceAll('href="/', 'href="./');
};
// Inline the woff2 fonts and drop the woff fallbacks, so the preview is
// only HTML, CSS and JS files (some hosts refuse binary files).
for (const css of readdirSync(out).filter((name) => name.endsWith('.css'))) {
  const text = readFileSync(`${out}/${css}`, 'utf8')
    .replace(/,\s*url\([^)]*\.woff\)\s*format\(["']woff["']\)/g, '')
    .replace(/url\(\/?\.?\/?([\w-]+\.woff2)\)/g, (_, file) =>
      `url(data:font/woff2;base64,${readFileSync(`${out}/${file}`).toString('base64')})`
    );
  writeFileSync(`${out}/${css}`, text);
}
for (const font of readdirSync(out).filter((name) => /\.woff2?$/.test(name))) rmSync(`${out}/${font}`);
writeFileSync(`${out}/index.html`, inject('game.html'));
writeFileSync(`${out}/splash.html`, inject('splash.html'));
rmSync(`${out}/game.html`);
console.log(`Static preview in ${out}/ (open index.html through any static server)`);
