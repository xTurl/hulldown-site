// Run after building Hulldown. No Electron, real accounts, API requests or game files.
import { createRequire } from 'node:module';
import { access, mkdir, writeFile } from 'node:fs/promises';
import { resolve, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { setupDemo } from './demo.mjs';
import '../js/sample.js';

const root = fileURLToPath(new URL('../', import.meta.url));
const build = resolve(process.argv[2] ?? join(root, '../Hulldown/.vite/renderer/main_window'));
await access(join(build, 'index.html'));
const { chromium } = createRequire(import.meta.url)(process.env.PLAYWRIGHT_PATH || 'playwright-core');
const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH });
const images = new Map();
try {
  const page = await browser.newPage({ viewport: { width: 1360, height: 880 },
    locale: 'en-US', timezoneId: 'Europe/Warsaw', colorScheme: 'dark', serviceWorkers: 'block' });
  page.setDefaultTimeout(5000);
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  page.on('console', msg => { if (msg.type() === 'error') errors.push(msg.text()); });
  await page.route('**/*', route => {
    const { origin, pathname } = new URL(route.request().url());
    if (origin !== 'https://renderer.invalid' || !/^\/(index\.html|assets\/[\w.-]+)$/.test(pathname)) return route.abort();
    return route.fulfill({ path: join(build, pathname) });
  });
  await page.clock.install({ time: new Date('2026-03-19T20:00:00Z') });
  await page.addInitScript(setupDemo, globalThis.sampleSession);
  const open = async path => {
    await page.goto('about:blank');
    await page.goto('https://renderer.invalid/index.html#' + path);
    await page.locator('main').waitFor();
  };
  async function capture(name, expected) {
    await page.getByText(expected).first().waitFor();
    await page.mouse.move(1, 1);
    await page.clock.runFor(1900);
    await page.evaluate(() => document.fonts.ready);
    const invalid = await page.evaluate(() => /NaN|undefined|\bInvalid Date\b/.test(document.body.innerText) ||
      [...document.images].some(img => !img.naturalWidth));
    if (errors.length || invalid) throw Error([name, ...errors, await page.locator('main').innerText()].join('\n'));
    images.set(name, await page.screenshot({ animations: 'disabled' }));
    console.log(name);
  }
  await open('/');
  await page.waitForSelector('canvas');
  await capture('dashboard', '2146');
  await open('/analytics');
  await page.waitForSelector('canvas');
  await capture('economy', 'Net');
  await page.locator('main').getByRole('button', { name: 'Sessions', exact: true }).click();
  await capture('sessions', '2146');
  await page.locator('main').getByRole('button', { name: 'Tanks', exact: true }).click();
  await capture('tanks_credits', 'Leopard 1');
  await open('/tanks');
  await capture('tanks_stats', 'Leopard 1');
  await open('/compare');
  for (const [i, tank] of ['Leopard 1', 'E 50 M'].entries()) {
    await page.getByPlaceholder('Search tank...').nth(i).fill(tank);
    await page.getByText(tank, { exact: true }).click();
  }
  await page.locator('main h2').first().click();
  await capture('compare', 'Avg Blocked');
  await open('/coach');
  await capture('ai-tips', 'Before taking your first shot');
  await open('/news');
  await capture('news', 'Demo · Weekend missions');
  await open('/tutorials');
  await capture('guides', 'Spotting');
} finally {
  await browser.close();
}
// Update the gallery only when every view has rendered successfully.
await mkdir(join(root, 'screenshots'), { recursive: true });
for (const [name, png] of images) await writeFile(join(root, 'screenshots', name + '.png'), png);
