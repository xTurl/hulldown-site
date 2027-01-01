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
  const appImage = page.locator('#appimage');
  const linux = page.locator('#linux');
  const version = page.locator('#version');
  const note = page.locator('#releaseNote');
  const unsigned = page.locator('#unsignedWindows');
  const checksums = page.locator('#checksums');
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
  assert.equal((await version.textContent()).trim(), 'Wersja 1.12.2 · 8 lipca 2026 · Lista zmian');
  assert.equal(await version.getAttribute('href'), base + '/tag/v1.12.2');
  assert.equal(await checksums.getAttribute('href'), base + '/tag/v1.12.2');
  assert(await unsigned.isHidden());
  assert.equal(await installer.getAttribute('href'), base + '/download/v1.12.2/Hulldown-Setup.exe');
  assert.match(await installer.textContent(), /143 MB/);
  assert.equal(await linux.getAttribute('href'), base + '/tag/v1.12.2');
  assert(await note.isVisible());
  assert.match(await note.textContent(), /Claude/);
  await page.locator('[data-lang="en"]').click();
  assert.equal((await version.textContent()).trim(), 'Version 1.12.2 · 8 July 2026 · Release notes');
  assert.equal(requests, 1);

  const zip = { name: 'hulldown-linux-x64-1.13.0.zip', size: 131990123, state: 'uploaded' };
  const full = { ...release, tag_name: 'v1.13.0', assets: [...release.assets, zip] };
  await visit({ json: full });
  assert.equal(await appImage.getAttribute('href'), base + '/tag/v1.13.0');
  assert.match(await appImage.textContent(), /Znajdź AppImage/);
  assert.equal(await linux.getAttribute('href'), base + '/download/v1.13.0/' + zip.name);
  assert.match(await linux.textContent(), /132 MB/);
  assert.equal(await installer.getAttribute('href'), base + '/download/v1.13.0/Hulldown-Setup.exe');
  assert.equal(await version.getAttribute('href'), base + '/tag/v1.13.0');
  assert(await note.isHidden());
  assert(await page.locator('[data-i18n=release]').isVisible());
  const image = { name: 'hulldown-linux-x64-1.16.0.AppImage', size: 119000000, state: 'uploaded' };
  const currentZip = { ...zip, name: 'hulldown-linux-x64-1.16.0.zip' };
  const latest = { ...release, tag_name: 'v1.16.0', assets: [...release.assets, currentZip, image] };
  await visit({ json: latest });
  assert.equal(await appImage.getAttribute('href'), base + '/download/v1.16.0/' + image.name);
  assert.match(await appImage.innerText(), /119 MB/);
  assert.equal(await linux.getAttribute('href'), base + '/download/v1.16.0/' + currentZip.name);
  await page.locator('[data-lang="en"]').click();
  assert.match(await appImage.innerText(), /Linux · AppImage/);
  assert.match(await page.locator('[data-i18n=linuxHelp]').textContent(), /recommend AppImage/);
  for (const bad of [{ state: 'new' }, { size: 0 }, { name: 'hulldown-linux-x64-1.15.0.AppImage' },
    { name: 'hulldown-linux-arm64-1.16.0.AppImage' }]) {
    await visit({ json: { ...latest, assets: [currentZip, { ...image, ...bad }] } });
    assert.equal(await appImage.getAttribute('href'), base + '/tag/v1.16.0');
    assert.match(await appImage.innerText(), /Znajdź AppImage/);
    assert.equal(await linux.getAttribute('href'), base + '/download/v1.16.0/' + currentZip.name);
  }
  for (const bad of [{ state: 'new' }, { size: 0 }, { name: 'hulldown-linux-x64-1.12.2.zip' }, { name: 'hulldown-linux-arm64-1.13.0.zip' }]) {
    await visit({ json: { ...full, assets: [...release.assets, { ...zip, ...bad }] } });
    assert.equal(await linux.getAttribute('href'), base + '/tag/v1.13.0');
    assert.match(await linux.textContent(), /Znajdź ZIP/);
    assert.match(await installer.textContent(), /143 MB/);
  }
  await visit({ json: { ...full, assets: [zip] } });
  assert.equal(await installer.getAttribute('href'), base + '/tag/v1.13.0');
  assert.equal(await linux.getAttribute('href'), base + '/download/v1.13.0/' + zip.name);

  await visit({ json: { ...release, tag_name: 'v1.17.1', assets: [...release.assets,
    { name: 'SHA256SUMS', state: 'uploaded', size: 282, browser_download_url: 'https://demo.invalid/' }] } });
  assert.equal(await checksums.getAttribute('href'), base + '/download/v1.17.1/SHA256SUMS');
  assert(await unsigned.isVisible());
  assert.match(await unsigned.textContent(), /nie ma podpisu/);
  await page.locator('[data-lang="en"]').click();
  assert.match(await unsigned.textContent(), /unsigned/);
  const patch = { ...release, tag_name: 'v1.17.2' };
  await visit({ json: { ...patch, body: 'Release notes\r\n\r\nThe Windows installer is unsigned. Windows may show an unknown publisher.' } });
  assert(await unsigned.isVisible());
  assert.doesNotMatch(await unsigned.textContent(), /1\.17\.1/);
  await visit({ json: { ...patch, body: 'The Windows installer has a verified Authenticode signature.' } });
  assert(await unsigned.isHidden());
  await visit({ json: { ...release, tag_name: 'v2.0.0', published_at: '2027-01-01T01:00:00Z' } });
  assert(await unsigned.isHidden());
  assert.equal((await version.textContent()).trim(), 'Wersja 2.0.0 · 1 stycznia 2027 · Lista zmian');
  assert.equal(await installer.getAttribute('href'), base + '/download/v2.0.0/Hulldown-Setup.exe');
  assert(await note.isHidden());

  await visit({ json: { ...release, assets: [] } });
  assert.equal(await installer.getAttribute('href'), base + '/tag/v1.12.2');
  assert.match(await installer.textContent(), /Znajdź instalator/);
  for (const response of [{ status: 403 }, { body: 'invalid' }, { json: { ...release, prerelease: true } },
    { json: { ...release, tag_name: '../../other' } }, { json: { ...release, published_at: null } }]) {
    await visit(response);
    assert.equal(await installer.getAttribute('href'), base + '/latest/download/Hulldown-Setup.exe');
    assert.equal(await version.getAttribute('href'), base + '/latest');
    assert.equal(await checksums.getAttribute('href'), base + '/latest');
    assert.equal(await linux.getAttribute('href'), base + '/latest');
    assert.equal(await appImage.getAttribute('href'), base + '/latest');
    assert.match(await version.textContent(), /Najnowsze wydanie/);
  }
  console.log('Release metadata, language selection and fallback links OK');
} finally {
  await browser.close();
}
