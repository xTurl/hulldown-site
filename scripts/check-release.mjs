// Test the download section against controlled GitHub responses, without network access.
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';

const { chromium } = createRequire(import.meta.url)(process.env.PLAYWRIGHT_PATH || 'playwright-core');
const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH });
const release = {
  draft: false, prerelease: false, tag_name: 'v1.12.2', published_at: '2026-07-08T13:08:37Z',
  assets: [{ name: 'Hulldown-Setup.exe', size: 142577664, state: 'uploaded' }],
};
const url = new URL('../index.html?lang=pl', import.meta.url);
const base = 'https://github.com/xTurl/Hulldown-releases/releases';

try {
  const page = await browser.newPage({ reducedMotion: 'reduce', timezoneId: 'America/Los_Angeles' });
  page.setDefaultTimeout(4000);
  let requests = 0;
  let reply;
  await page.route('**/*', route => {
    const req = route.request();
    if (req.url().startsWith('file:')) return route.continue();
    assert.equal(req.url(), 'https://api.github.com/repos/xTurl/Hulldown-releases/releases/latest');
    assert.equal(req.headers().referer, undefined);
    assert.equal(req.headers().cookie, undefined);
    requests++;
    return route.fulfill(reply);
  });
  const installer = page.locator('#installer');
  const version = page.locator('#version');
  const note = page.locator('#releaseNote');
  async function visit(response) {
    reply = response;
    const before = requests;
    await page.goto(url.href);
    assert.equal(requests, before);
    // Wait for the observer's asynchronous update even in fallback cases.
    await page.evaluate(() => {
      const load = window.loadRelease;
      window.loadRelease = () => load().finally(() => { window.releaseChecked = true; });
    });
    await installer.scrollIntoViewIfNeeded();
    await page.waitForFunction(() => window.releaseChecked);
    assert.equal(requests, before + 1);
  }

  await visit({ json: release });
  assert.equal((await version.textContent()).trim(), 'Wersja 1.12.2 · 143 MB · 8 lipca 2026');
  assert.equal(await version.getAttribute('href'), base + '/tag/v1.12.2');
  assert.equal(await installer.getAttribute('href'), base + '/download/v1.12.2/Hulldown-Setup.exe');
  assert.match(await note.textContent(), /Claude/);
  await page.locator('[data-lang="en"]').click();
  assert.equal((await version.textContent()).trim(), 'Version 1.12.2 · 143 MB · 8 July 2026');
  assert.equal(requests, 1);

  await visit({ json: { ...release, tag_name: 'v2.0.0', published_at: '2027-01-01T01:00:00Z' } });
  assert.equal((await version.textContent()).trim(), 'Wersja 2.0.0 · 143 MB · 1 stycznia 2027');
  assert.equal(await installer.getAttribute('href'), base + '/download/v2.0.0/Hulldown-Setup.exe');
  assert(await note.isHidden());

  await visit({ json: { ...release, assets: [] } });
  assert.equal(await installer.getAttribute('href'), base);
  assert.match(await installer.textContent(), /Zobacz wydania/);
  for (const response of [{ status: 403 }, { body: 'invalid' }, { json: { ...release, prerelease: true } },
    { json: { ...release, tag_name: '../../other' } }, { json: { ...release, published_at: null } }]) {
    await visit(response);
    assert.equal(await installer.getAttribute('href'), base + '/latest/download/Hulldown-Setup.exe');
    assert.equal(await version.getAttribute('href'), base + '/latest');
    assert.match(await version.textContent(), /Najnowsze wydanie/);
  }
  console.log('Release metadata, language selection and fallback links OK');
} finally {
  await browser.close();
}
