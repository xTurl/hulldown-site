// Render the link preview from the same artwork and sample session as the homepage.
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const { chromium } = createRequire(import.meta.url)(process.env.PLAYWRIGHT_PATH || 'playwright-core');
const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH });
try {
  const page = await browser.newPage({ viewport: { width: 1200, height: 630 }, locale: 'en-GB' });
  await page.route(/^https?:/, route => route.abort());
  await page.goto(new URL('../index.html?lang=en', import.meta.url).href);
  await page.evaluate(async () => {
    const art = document.querySelector('.sunset');
    const brand = document.querySelector('.wordmark');
    const stats = document.querySelector('dl');
    const plot = document.querySelector('#plot');
    await art.decode();
    document.body.replaceChildren(art, brand, stats, plot);
    brand.insertAdjacentHTML('beforebegin','<p class="kicker">World of Tanks</p>');
  });
  await page.addStyleTag({ content: `
    body { position: relative; isolation: isolate; overflow: hidden; padding: 82px 0 0 64px; height: 630px }
    .sunset { --art: 1150px; left: 266px }
    .kicker { font-size: 21px; letter-spacing: .1em }
    .wordmark { font-size: 70px; gap: 12px; margin: 0 0 25px -6px }
    .wordmark img { width: 86px }
    dl { display: flex; gap: 40px }
    dt { font-size: 16px }
    dd { font-size: 58px }
    dl div:nth-child(n+3) { display: none }
    #plot { position: absolute; inset: auto 64px 64px; height: 128px }
    #plot button { font-size: 1.1rem }
    #plot b { font-size: 1.25rem }
  ` });
  await page.evaluate(() => document.fonts.ready);
  await page.screenshot({ path: fileURLToPath(new URL('../share.png', import.meta.url)) });
} finally {
  await browser.close();
}
