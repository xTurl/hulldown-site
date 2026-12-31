// Test gallery navigation with deliberately out-of-order image responses.
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const { chromium } = createRequire(import.meta.url)(process.env.PLAYWRIGHT_PATH || 'playwright-core');
const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH });
try {
  const page = await browser.newPage({ reducedMotion: 'reduce' });
  page.setDefaultTimeout(5000);
  const errors = [];
  const requested = new Set();
  const support = Promise.withResolvers();
  const map = Promise.withResolvers();
  const coach = Promise.withResolvers();
  page.on('pageerror', error => errors.push(error.message));
  await page.route('**/*', async route => {
    const url = new URL(route.request().url());
    if (url.hostname !== 'gallery.test') return route.abort();
    const file = url.pathname.slice(1);
    if (file.startsWith('screenshots/')) {
      requested.add(file);
      if (file === 'screenshots/support-pl.webp') await support.promise;
      if (file === 'screenshots/battle-map-pl.webp') await map.promise;
      if (file === 'screenshots/coach-pl.webp') await coach.promise;
      if (file === 'screenshots/equipment-pl.webp') return route.abort();
    }
    await route.fulfill({ path: fileURLToPath(new URL('../' + file, import.meta.url)) });
  });

  async function shown(file) {
    await page.waitForFunction(file => {
      const shot = document.querySelector('#shot');
      return shot.complete && shot.naturalWidth && shot.currentSrc.includes('/' + file + '?') &&
        document.querySelector('#galleryView').getAttribute('aria-busy') !== 'true';
    }, file);
  }

  await page.goto('https://gallery.test/index.html?lang=pl#screenshots');
  await shown('timeline-pl.webp');
  const title = page.locator('#viewTitle');
  const firstTitle = await title.innerText();
  const battle = page.locator('#groupBattle button');
  await page.waitForFunction(() => performance.getEntriesByType('resource').some(r => r.name.includes('dashboard-pl.webp')));
  assert(requested.has('screenshots/support-pl.webp'), 'Next view was not prefetched');
  assert([...requested].every(file => file.endsWith('-pl.webp')), 'Fetched an unselected language');
  await battle.nth(1).click();
  assert.equal(await title.innerText(), firstTitle);
  assert.match(await page.locator('#shot').getAttribute('src'), /timeline-pl/);
  support.resolve();
  await shown('support-pl.webp');
  assert.notEqual(await title.innerText(), firstTitle);

  await page.locator('#preview').click();
  const name = page.locator('#modalName');
  const oldName = await name.innerText();
  await page.keyboard.press('ArrowRight');
  assert.equal(await name.innerText(), oldName);
  assert.match(await page.locator('#zoom').getAttribute('src'), /support-pl/);
  await page.keyboard.press('ArrowRight');
  await shown('dashboard-pl.webp');
  const winner = await name.innerText();
  assert.notEqual(winner, oldName);
  const late = page.waitForEvent('requestfinished', r => r.url().includes('battle-map-pl.webp'));
  map.resolve();
  await late;
  await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))));
  assert.equal(await name.innerText(), winner);
  assert.match(await page.locator('#zoom').getAttribute('src'), /dashboard-pl/);
  await page.keyboard.press('Escape');

  await page.setViewportSize({ width: 390, height: 844 });
  await page.selectOption('#mobileView', 'equipment');
  await shown('equipment-pl.png');
  await page.locator('[data-lang=en]').click();
  await shown('equipment.webp');

  for (const file of ['economy', 'garage', 'earnings', 'expenses', 'goals', 'balance']) {
    await page.selectOption('#mobileView', file);
    await shown(file + '.webp');
    const sizeOK = await page.locator('#shot').evaluate(img =>
      img.naturalWidth === Number(img.getAttribute('width')) && img.naturalHeight === Number(img.getAttribute('height')));
    assert(sizeOK, 'Wrong dimensions for ' + file);
  }
  await page.locator('.gallery-heading a').click();
  await shown('goals.webp');
  assert.match(await title.innerText(), /Centurion AX/);

  // A language switch must also invalidate any pending navigation.
  await page.addInitScript(() => Object.defineProperty(navigator, 'connection', { value: { saveData: true } }));
  requested.clear();
  await page.goto('https://gallery.test/index.html?lang=pl&save=1#screenshots');
  await shown('timeline-pl.webp');
  assert.deepEqual([...requested], ['screenshots/timeline-pl.webp']);
  const loading = page.waitForRequest(r => r.url().includes('coach-pl.webp'));
  await page.selectOption('#mobileView', 'coach');
  await loading;
  await page.locator('[data-lang=en]').click();
  await shown('coach.webp');
  const stale = page.waitForEvent('requestfinished', r => r.url().includes('coach-pl.webp'));
  coach.resolve();
  await stale;
  await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))));
  assert.match(await page.locator('#shot').getAttribute('src'), /\/coach\.webp/);
  assert.equal(requested.size, 3);
  assert.deepEqual(errors, []);
  console.log('Gallery prefetch, captions, rapid navigation, zoom, PNG fallback and language change OK');
} finally {
  await browser.close();
}
