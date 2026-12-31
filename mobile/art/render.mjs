/**
 * Draws every icon, splash and store picture and puts it where the iPhone and
 * Android projects look for it. Rerun after changing art.ts.
 *
 *   npm run art              icons, splash, Play banner
 *   npm run art -- shots     store screenshots too (run `npm run play` first)
 */
import { execFileSync } from 'node:child_process';
import { mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const { chromium } = createRequire(import.meta.url)('playwright');
const root = fileURLToPath(new URL('..', import.meta.url));
execFileSync('npx', ['rolldown', 'art/art.ts', '--platform', 'browser', '--format', 'iife', '--file', 'dist-test/art.js'], { cwd: root, stdio: 'ignore' });

const browser = await chromium.launch();
const page = await browser.newPage();
page.on('pageerror', (error) => { throw error; });
const font = readdirSync(`${root}/www/assets`).find((name) => /^pixelify.*\.woff2$/i.test(name));
if (!font) throw new Error('Run npm run build first: the store pictures use its font.');
await page.setContent(`<style>@font-face{font-family:'Pixelify Sans';src:url(data:font/woff2;base64,${readFileSync(`${root}/www/assets/${font}`, 'base64')})}</style><p style="font-family:'Pixelify Sans'">a</p>`);
await page.evaluate(() => document.fonts.ready);
await page.addScriptTag({ path: `${root}/dist-test/art.js` });

const save = (path, url) => {
  mkdirSync(dirname(`${root}/${path}`), { recursive: true });
  writeFileSync(`${root}/${path}`, Buffer.from(url.split(',')[1], 'base64'));
};
const paint = async (picture, files) => {
  const urls = await page.evaluate(([name, sizes]) => window.paint(name, sizes), [picture, files.map(([size]) => size)]);
  files.forEach(([, path], index) => save(path, urls[index]));
};
const res = 'android/app/src/main/res';
const DENSITIES = Object.entries({ mdpi: 1, hdpi: 1.5, xhdpi: 2, xxhdpi: 3, xxxhdpi: 4 });
const everyDensity = (folder, name, dp) => DENSITIES.map(([density, times]) => [dp * times, `${res}/${folder}-${density}/${name}.png`]);

await paint('icon', [[1024, 'ios/App/App/Assets.xcassets/AppIcon.appiconset/AppIcon-512@2x.png'], [512, 'store/play-icon-512.png']]);
await paint('splash', [[2732, 'ios/App/App/Assets.xcassets/Splash.imageset/splash.png']]);
await paint('iconBackground', everyDensity('mipmap', 'ic_launcher_background', 108));
await paint('iconForeground', everyDensity('mipmap', 'ic_launcher_foreground', 108));
await paint('monochrome', everyDensity('mipmap', 'ic_launcher_monochrome', 108));
await paint('notification', everyDensity('drawable', 'ic_stat_nookling', 24));
await paint('splashIcon', [[1152, `${res}/drawable-xxxhdpi/splash.png`]]);
await paint('feature', [[1024, 'store/play-feature-1024x500.png']]);

if (process.argv.includes('shots')) {
  const SHOTS = [
    ['first-look', 'A new friend hides|every morning', '#b8de6f'],
    ['after-one-offer', 'Read how it reacts|and find what it loves', '#f7b49a'],
    ['new-friend', 'Win it over|in five offers', '#8fd0e8'],
    ['friends', 'Friends move into|your home', '#c9b3ec'],
    ['places', 'Explore new places|and fill your journal', '#f0c25e'],
  ];
  const from = process.env.SHOTS ?? '/tmp/nooklings-app';
  for (const [index, [name, title, ground]] of SHOTS.entries()) {
    const file = readdirSync(from).find((picture) => new RegExp(`^iphone-\\d+-${name}\\.png$`).test(picture));
    if (!file) throw new Error(`No ${name} picture in ${from}: run npm run play first.`);
    const source = `data:image/png;base64,${readFileSync(`${from}/${file}`, 'base64')}`;
    for (const [store, width, height] of [['iphone', 1179, 2556], ['play', 1080, 1920]]) {
      const url = await page.evaluate((args) => window.shot(...args), [source, title, ground, width, height]);
      save(`store/${store}-${index + 1}.png`, url);
    }
  }
}
await browser.close();
