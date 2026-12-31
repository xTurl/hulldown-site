// Serve the site at its production origin inside Chromium. No requests leave the browser.
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const { chromium } = createRequire(import.meta.url)(process.env.PLAYWRIGHT_PATH || 'playwright-core');
const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH });
const origin = 'https://hulldown.app';
const events = [];
const errors = [];
let scripts = 0;
try {
  const context = await browser.newContext({ reducedMotion: 'reduce', locale: 'pl-PL' });
  context.setDefaultTimeout(4000);
  context.on('weberror', err => errors.push(err.error().message));
  await context.route('**/*', route => {
    const req = route.request();
    const url = new URL(req.url());
    if (url.origin === origin) {
      const file = url.pathname.endsWith('/') ? url.pathname + 'index.html' : url.pathname;
      return route.fulfill({ path: fileURLToPath(new URL('..' + file, import.meta.url)) });
    }
    if (url.href === 'https://cloud.umami.is/script.js') {
      scripts++;
      return route.fulfill({ contentType: 'application/javascript', body: `
        window.umami = { track(name) { fetch('https://gateway.umami.is/api/send', { method: 'POST', body: JSON.stringify({name}) }); } };
      ` });
    }
    if (url.hostname === 'gateway.umami.is') {
      if (req.method() === 'POST') {
        const data = req.postDataJSON();
        events.push((data.payload || data).name || 'pageview');
      }
      return route.fulfill({ json: {}, headers: { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': '*' } });
    }
    return route.abort();
  });

  const page = await context.newPage();
  const waitForEvents = count => page.waitForFunction(expected =>
    performance.getEntriesByName('https://gateway.umami.is/api/send').length >= expected, count);
  const bar = page.locator('.analytics-banner');
  const settings = page.locator('#analytics-choice');
  await page.goto(origin + '/?lang=pl#home');
  assert.equal(await bar.isVisible(), true);
  assert.equal(await bar.locator('a').getAttribute('href'), 'privacy/index.html?lang=pl#web');
  await page.locator('[data-lang=en]').click();
  await bar.getByText('Decline').click();
  await page.reload();
  assert.equal(await bar.isVisible(), false);
  assert.equal(scripts, 0);
  await settings.click();
  await bar.getByText('Allow', { exact: true }).click();
  await waitForEvents(1);
  assert.equal(scripts, 1);
  assert.deepEqual(events, ['pageview']);
  const tracker = page.locator('script[data-website-id]');
  for (const [attr, value] of Object.entries({ 'auto-track': 'false', 'exclude-search': 'true', 'exclude-hash': 'true' })) {
    assert.equal(await tracker.getAttribute('data-' + attr), value);
  }

  // Stop navigation after the site's click handler. Use nested targets and a missing asset.
  await page.evaluate(() => {
    document.addEventListener('click', event => event.preventDefault());
    document.querySelector('#appimage').href = 'https://github.com/xTurl/Hulldown-releases/releases/download/v1.0.0/test.AppImage';
    for (const selector of ['#installer span', '#appimage', '#linux', '#discord .primary span', '.source-link']) {
      document.querySelector(selector).click();
    }
  });
  await waitForEvents(6);
  assert.deepEqual(events.slice(1).sort(), ['discord', 'download-linux-appimage', 'download-windows', 'github', 'github']);

  const policy = await context.newPage();
  await policy.goto(origin + '/privacy/?lang=pl', { waitUntil: 'networkidle' });
  assert.equal(scripts, 2);
  assert.equal(events.length, 7);
  await policy.getByText('Wycofaj zgodę na statystyki', { exact: true }).click();
  await page.getByText('Analytics settings', { exact: true }).waitFor();
  await page.locator('#installer').evaluate(link => link.click());
  await page.reload({ waitUntil: 'networkidle' });
  assert.equal(scripts, 2);
  assert.equal(events.length, 7);
  assert.deepEqual(errors, []);
  console.log('Consent, language, page views, download fallbacks and cross-tab withdrawal OK');
} finally {
  await browser.close();
}
