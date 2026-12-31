// Run after building Hulldown. WOT_DIR enables map reports and original equipment and crew icons.
import { createRequire } from 'node:module';
import { access, mkdir, readFile, writeFile } from 'node:fs/promises';
import { resolve, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { setupDemo } from './demo.mjs';
import { redshireDemo } from './map-demo.mjs';
import '../js/sample.js';

const root = fileURLToPath(new URL('../', import.meta.url));
const build = resolve(process.argv[2] ?? join(root, '../Hulldown/.vite/renderer/main_window'));
// Set SCREENSHOT_DIR to preview changes outside the public gallery.
const output = resolve(process.env.SCREENSHOT_DIR || join(root, 'screenshots'));
await access(join(build, 'index.html'));
const demo = process.env.WOT_DIR && redshireDemo(process.env.WOT_DIR);
const sharp = createRequire(import.meta.url)('sharp');
const { chromium } = createRequire(import.meta.url)(process.env.PLAYWRIGHT_PATH || 'playwright-core');
const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH });
const images = new Map();
const icons = process.env.SETUP_ICONS_FILE
  ? JSON.parse(await readFile(process.env.SETUP_ICONS_FILE, 'utf8')) : demo?.icons;
async function captureLanguage(lang) {
  const pl = lang === 'pl';
  const label = (en, polish) => pl ? polish : en;
  const page = await browser.newPage({ viewport: { width: 1360, height: 880 },
    locale: label('en-US', 'pl-PL'), timezoneId: 'Europe/Warsaw', colorScheme: 'dark', serviceWorkers: 'block' });
  page.setDefaultTimeout(5000);
  const errors = [];
  page.on('pageerror', e => errors.push(e.stack));
  page.on('console', msg => { if (msg.type() === 'error') errors.push(msg.text()); });
  await page.route('**/*', route => {
    const { origin, pathname } = new URL(route.request().url());
    if (origin !== 'https://renderer.invalid' || !/^\/(index\.html|assets\/[\w.-]+)$/.test(pathname)) {
      errors.push('Blocked request outside the renderer bundle.');
      return route.abort();
    }
    return route.fulfill({ path: join(build, pathname) });
  });
  await page.clock.install({ time: new Date('2026-03-19T20:00:00Z') });
  await page.addInitScript(setupDemo, { session: globalThis.sampleSession, lang, icons: icons ?? {} });
  const open = async path => {
    await page.goto('about:blank');
    await page.goto('https://renderer.invalid/index.html#' + path);
    await page.locator('main').waitFor();
  };
  async function capture(name, expected) {
    await page.locator('main').getByText(expected).filter({ visible: true }).first().waitFor();
    await page.mouse.move(1, 1);
    await page.clock.runFor(1900);
    await page.evaluate(() => document.fonts.ready);
    const invalid = await page.evaluate(() => /NaN|undefined|\bInvalid Date\b/.test(document.body.innerText) ||
      document.querySelector('[role="alert"], .error-line') !== null ||
      [...document.images].some(img => !img.naturalWidth));
    if (errors.length || invalid) throw Error([name, ...errors, await page.locator('main').innerText()].join('\n'));
    images.set(name + (pl ? '-pl' : ''), await page.screenshot({ animations: 'disabled' }));
    console.log(lang, name);
  }
  const main = page.locator('main');
  try {
    const button = name => main.getByRole('button', { name, exact: true });
    await open('/');
    await capture('dashboard', label('2,146', '2146'));
    await open('/monitor');
    await capture('monitor', label('Active drill', 'Aktywny trening'));

    await open('/analytics');
    await capture('sessions', label('2,146', '2146'));
    await page.setViewportSize({ width: 1360, height: 1100 });
    await open('/economy');
    await capture('economy', label('WG wallet', 'Portfel WG'));
    await page.setViewportSize({ width: 1360, height: 880 });
    await main.locator('.wg-wallet .figures button').first().click();
    await main.locator('dialog[open]').waitFor();
    await capture('garage', 'Progetto 46');
    await open('/economy?tab=balance');
    await capture('balance', label('First reading', 'Pierwszy odczyt'));
    await page.setViewportSize({ width: 1360, height: 1000 });
    await open('/economy?tab=goals');
    await capture('goals', 'Centurion AX');
    await open('/economy');
    await main.locator('.page-head .tabs button').nth(1).click();
    await capture('earnings', 'Progetto 46');
    await main.locator('.page-head .tabs button').nth(2).click();
    await capture('expenses', label('Expenses by vehicle', 'Wydatki według pojazdu'));
    await page.setViewportSize({ width: 1360, height: 880 });
    await open('/tanks');
    await capture('tanks_stats', 'Leopard 1');
    await button(label('Recent', 'Ostatnie')).click();
    await button(label('Net credits', 'Kredyty netto')).click();
    await capture('tanks_credits', 'Progetto 46');
    await open('/compare?a=1&b=2');
    await capture('compare', label('Avg blocked', 'Śr. zablokowane'));

    if (icons) {
      await page.setViewportSize({ width: 1360, height: 1060 });
      await open('/tanks/60225?tab=setup');
      await main.locator('.guide .sample').first().waitFor();
      const slots = main.locator('.guide .builds li, .guide .matrix tbody :is(th, td)');
      await slots.locator('img').first().waitFor();
      const count = await slots.evaluateAll(async cells => {
        await Promise.all(cells.map(cell => {
          const icon = cell.querySelector('img');
          if (!icon?.src.startsWith('data:image/png;base64,')) {
            throw Error('Missing WoT icon for ' + cell.textContent.trim());
          }
          return icon.decode();
        }));
        return cells.length;
      });
      console.log(lang, count, 'WoT icons verified');
      await capture('equipment', label('Crew training order', 'Kolejność szkolenia załogi'));
      await page.setViewportSize({ width: 1360, height: 880 });
    }

    await open('/coach');
    await capture('coach', label('Plan your retreat', 'Zaplanuj odwrót'));
    await button(label('WN8 / WNX lab', 'Laboratorium WN8 / WNX')).click();
    await main.getByRole('combobox', { name: label('Tank to change', 'Czołg do symulacji') }).selectOption('E 50 M');
    const scope = main.getByRole('combobox', { name: label('Rating scope', 'Zakres oceny') });
    await scope.selectOption({ label: label('All rated tanks', 'Wszystkie ocenione czołgi') });
    // Verify that the lab and dashboard agree for the complete sample.
    await main.getByText(label('2,146', '2146'), { exact: true }).first().waitFor();
    await scope.selectOption({ label: label('This tank only', 'Tylko ten czołg') });
    await button(label('2,500', '2500')).click();
    await main.getByRole('button', { name: pl ? /Śr. uszkodzenia.*[0-9]/i : /Increase Avg damage/ }).click();
    await capture('wn8-lab', label('Train for 5 battles', 'Trenuj przez 5 bitew'));
    await button(label('Drill history', 'Historia treningów')).click();
    await capture('drill-history', label('Target met', 'Cel osiągnięty'));
    await open('/news');
    await capture('news', 'Demo · Weekend missions');
    await open('/tutorials');
    await main.getByRole('searchbox').fill(label('hull-down', 'wieżę'));
    await main.getByRole('button', { name: pl ? /Gra na wieżę/ : /Hull-Down Positioning/ }).click();
    await capture('guides', label('What is hull-down?', 'Na czym polega gra na wieżę?'));

    if (demo) {
      await page.setViewportSize({ width: 1360, height: 1260 });
      await open('/');
      await page.evaluate(({ map, rgba, zoom, debrief }) => {
        map.background = Uint8Array.from(atob(rgba), c => c.charCodeAt(0));
        if (zoom) map.zoomBackground = Uint8Array.from(atob(zoom), c => c.charCodeAt(0));
        window.api.getBattleMap = async () => map;
        window.api.getLocalBattleDebrief = async () => debrief;
      }, { map: demo.map, rgba: demo.rgba, zoom: demo.zoom, debrief: demo.reports[lang] });
      await main.locator('button.coach').first().click();
      const report = main.locator('[data-battle-report]');
      await report.locator('.replay-map').waitFor();
      await report.locator('.replay-map .tabs button').first().click();
      await report.locator('.replay-map').getByRole('slider').focus();
      await page.keyboard.press('Home');
      for (let i = 1; i < 10; i++) await page.keyboard.press('ArrowRight');
      await report.getByText(label(/On a crest like this/, /Na takim grzbiecie/)).waitFor();
      await report.locator('.comparisons summary').click();
      await page.mouse.move(1, 1);
      await page.clock.runFor(1900);
      await page.evaluate(() => document.fonts.ready);
      if (errors.length || await report.evaluate(el => el.scrollHeight > el.clientHeight || /NaN|undefined/.test(el.innerText))) {
        throw Error(['Invalid map report', ...errors].join('\n'));
      }
      images.set(label('battle-map', 'battle-map-pl'), await report.screenshot({ animations: 'disabled' }));
      console.log(lang, 'battle-map');

      await page.setViewportSize({ width: 1360, height: 1150 });
      await report.getByRole('button', { name: label('Battle timeline', 'Przebieg bitwy'), exact: true }).click();
      const timeline = report.locator('.playback');
      const saveTimeline = async name => {
        await page.mouse.move(1, 1);
        await page.clock.runFor(600);
        await page.evaluate(() => document.fonts.ready);
        if (errors.length || await timeline.locator('.marker .gun-direction').count() < 5 ||
            await timeline.locator('.marker.platoon .hp-ring').count() !== 1 ||
            await timeline.locator('.marker.red .hp-ring').count() < 3 ||
            await timeline.locator('.marker.green .hp-ring').count() < 5 ||
            await timeline.evaluate(el => /NaN|undefined|Invalid Date/.test(el.innerText))) {
          throw Error(['Invalid timeline', ...errors].join('\n'));
        }
        // The report scrolls inside the window. Stop at a section boundary in the visible area.
        const end = timeline.locator(name === 'support' ? '.history' : '.moments button:nth-child(4)');
        const { width } = await report.boundingBox();
        const edge = await end.boundingBox();
        const height = Math.ceil(edge.y + edge.height) + (name === 'support' ? 12 : 0);
        const player = await timeline.locator('.player').boundingBox();
        if (height > page.viewportSize().height || height < player.y + player.height) throw Error('Timeline framing ' + JSON.stringify({height, player}));
        images.set(name + (pl ? '-pl' : ''), await page.screenshot({
          animations: 'disabled', clip: { x: 0, y: 0, width, height },
        }));
        console.log(lang, name);
      };
      await timeline.locator('.opening').waitFor();
      await saveTimeline('support');
      await timeline.getByRole('slider').fill('221');
      await timeline.locator('.enemies button').filter({ hasText: 'E 50 M' }).click();
      await timeline.locator('.marker.focused .gun-direction').waitFor();
      await timeline.locator('.tracking').getByText(/E 50 M/).waitFor();
      await timeline.locator('.tracking').getByText(/412\/2,?050 HP/).waitFor();
      // Frame the tracked enemy, the player's tank and the nearby platoon mate together.
      const field = timeline.locator('.field-map');
      const box = await field.boundingBox();
      await page.mouse.move(box.x + box.width * .6, box.y + box.height * .38);
      await page.mouse.wheel(0, -300);
      await field.locator('svg.pannable').waitFor();
      await saveTimeline('timeline');
    }
  } catch (error) {
    console.error(errors, (await page.locator('body').innerText()).slice(-1450));
    throw error;
  }
  await page.close();
}
try {
  for (const lang of ['en', 'pl']) await captureLanguage(lang);
} finally {
  await browser.close();
}
// Update the gallery only when every view has rendered successfully.
await mkdir(output, { recursive: true });
for (const [name, png] of images) {
  await writeFile(join(output, name + '.png'), png);
  await sharp(png).webp({ lossless: true, effort: 5 }).toFile(join(output, name + '.webp'));
}
