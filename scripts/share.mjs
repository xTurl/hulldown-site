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
    const stats = ['wn8', 'wr', 'avg'].map(id => document.getElementById(id).textContent);
    const art = document.querySelector('.ridge');
    await art.decode();
    document.body.replaceChildren(art);
    document.body.insertAdjacentHTML('beforeend', `
      <p class="kicker">World of Tanks</p>
      <h1>Hulldown</h1>
      <div class="metrics">
        <div>WN8<strong>${stats[0]}</strong></div>
        <div>WR<strong>${stats[1]}</strong></div>
        <div>DMG<strong>${stats[2]}</strong></div>
      </div>
      <div class="bars"></div>`);
    for (const [, , damage, won] of window.sampleSession) {
      const bar = document.createElement('i');
      bar.style.height = damage / 42 + 'px';
      bar.style.background = won ? 'var(--gold)' : '#627e8a';
      document.querySelector('.bars').append(bar);
    }
  });
  await page.addStyleTag({ content: `
    body { position: relative; isolation: isolate; overflow: hidden; padding: 65px 0 0 70px; height: 630px }
    .ridge { width: 910px; left: 390px; transform: translateY(-41%) }
    .kicker { font-size: 24px; letter-spacing: .1em }
    h1 { font-size: 118px; margin: 12px 0 80px }
    .metrics::before {
      content: ""; position: absolute; inset: 270px 550px 65px 200px; z-index: -1;
      background: radial-gradient(ellipse, var(--bg) 26%, transparent 70%);
    }
    .metrics { display: flex; gap: 48px; color: var(--muted); font: bold 22px/1 var(--mono) }
    strong { display: block; font: 800 54px/1.2 var(--head); color: var(--fg); margin-top: 6px }
    .metrics div:first-child strong { color: var(--gold) }
    .bars { margin-top: 24px; display: flex; gap: 9px; align-items: end }
    i { width: 28px }
  ` });
  await page.evaluate(() => document.fonts.ready);
  await page.screenshot({ path: fileURLToPath(new URL('../share.png', import.meta.url)) });
} finally {
  await browser.close();
}
