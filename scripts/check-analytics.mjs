// Exercise the production origin offline. No requests reach Cloudflare or GitHub.
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const { chromium } = createRequire(import.meta.url)(process.env.PLAYWRIGHT_PATH || 'playwright-core');
const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH });
const origin = 'https://hulldown.app';
const beacon = 'https://static.cloudflareinsights.com/beacon.min.js';
const endpoint = 'https://cloudflareinsights.com/cdn-cgi/rum';
const errors = [];
let scripts = 0;
let reports = 0;
try {
  const context = await browser.newContext({ reducedMotion: 'reduce', locale: 'pl-PL' });
  context.setDefaultTimeout(5000);
  context.on('weberror', err => errors.push(err.error().message));
  await context.route('**/*', route => {
    const req = route.request();
    const url = new URL(req.url());
    if (url.href === beacon) {
      scripts++;
      return route.fulfill({
        contentType: 'application/javascript', headers: { 'Access-Control-Allow-Origin': '*' },
        body: `
          const report = () => navigator.sendBeacon('${endpoint}', 'sample');
          report();
          document.addEventListener('visibilitychange', () => {
            if (document.hidden) report();
          });
        `
      });
    }
    if (url.href === endpoint) {
      if (req.method() === 'POST') reports++;
      return route.fulfill({ status: 204 });
    }
    if (url.origin === origin || url.origin === 'http://localhost') {
      const file = url.pathname.endsWith('/') ? url.pathname + 'index.html' : url.pathname;
      return route.fulfill({ path: fileURLToPath(new URL('..' + file, import.meta.url)) });
    }
    if (url.hostname !== 'api.github.com') errors.push(url.href);
    return route.abort();
  });

  const page = await context.newPage();
  const bar = page.locator('.analytics-banner');
  const settings = page.locator('#analytics-choice');
  await page.addInitScript(() => localStorage.setItem('hd-analytics-v1', 'allow'));
  await page.goto(origin + '/?lang=pl');
  assert.equal(await bar.isVisible(), true);
  assert.equal(await bar.locator('a').getAttribute('href'), 'privacy/index.html?lang=pl#web');
  assert.equal(await page.locator('script[data-cf-beacon]').count(), 0);
  await page.locator('[data-lang=en]').click();
  await bar.getByRole('button', { name: 'Decline' }).click();
  await page.reload();
  assert.equal(await bar.isVisible(), false);
  assert.deepEqual([scripts, reports], [0, 0]);

  // Model the versioned URL currently injected by the proxy in automatic mode.
  const violation = await page.evaluate(() => new Promise(resolve => {
    document.addEventListener('securitypolicyviolation', event => resolve(event.blockedURI), { once: true });
    const auto = document.createElement('script');
    auto.src = 'https://static.cloudflareinsights.com/beacon.min.js/vtest';
    auto.onload = auto.onerror = () => setTimeout(() => resolve('unblocked'), 100);
    document.head.append(auto);
  }));
  assert.match(violation, /^https:\/\/static\.cloudflareinsights\.com/);

  await settings.click();
  const firstReport = page.waitForResponse(endpoint);
  await bar.getByRole('button', { name: 'Allow' }).click();
  await firstReport;
  const config = await page.locator('script[data-cf-beacon]').getAttribute('data-cf-beacon');
  assert.match(JSON.parse(config).token, /^[0-9a-f]{32}$/);
  assert.equal(JSON.parse(config).spa, false);
  assert.deepEqual([scripts, reports], [1, 1]);

  const policy = await context.newPage();
  await policy.goto(origin + '/privacy/?lang=pl', { waitUntil: 'networkidle' });
  assert.equal(await policy.locator('.analytics-banner').isVisible(), false);
  assert.deepEqual([scripts, reports], [2, 2]);
  await Promise.all([
    page.waitForEvent('load'),
    policy.waitForEvent('load'),
    policy.getByRole('button', { name: 'Wycofaj zgodę na statystyki' }).click()
  ]);
  assert.equal(await settings.textContent(), 'Analytics settings');
  assert.equal(await policy.locator('#analytics-choice').textContent(), 'Ustawienia statystyk');
  assert.equal(await page.locator('script[data-cf-beacon]').count(), 0);
  await policy.reload();
  assert.equal(await policy.locator('script[data-cf-beacon]').count(), 0);
  await policy.evaluate(() => localStorage.clear());
  await bar.waitFor();
  assert.deepEqual([scripts, reports], [2, 2], 'No report on withdrawal or after reload');

  const mobile = await context.newPage();
  await mobile.setViewportSize({ width: 320, height: 568 });
  await mobile.addInitScript(() => Object.defineProperty(window, 'localStorage', {
    get() { throw new Error('Storage disabled'); }
  }));
  await mobile.goto('http://localhost/privacy/');
  const mobileBar = mobile.locator('.analytics-banner');
  assert.ok(await mobileBar.evaluate(el => el.scrollWidth <= el.clientWidth));
  await mobileBar.getByRole('button', { name: 'Zgadzam się' }).click();
  assert.equal(await mobileBar.isVisible(), false);
  assert.equal(await mobile.locator('script[data-cf-beacon]').count(), 0);
  await mobile.goto(origin + '/');
  await mobileBar.getByRole('button', { name: 'Odrzucam' }).click();
  await mobile.reload();
  assert.equal(await mobileBar.isVisible(), true);
  assert.deepEqual([scripts, reports], [2, 2]);
  assert.deepEqual(errors, []);
  console.log('PL/EN consent, refusal, opt-in, withdrawal across tabs, local preview and blocked storage OK');
} finally {
  await browser.close();
}
