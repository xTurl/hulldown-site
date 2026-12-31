// Only the public site may load Umami. Keep file previews and local tests offline.
(() => {
  const key = 'hd-analytics-v1';
  const settings = document.getElementById('analytics-choice');
  const banner = document.createElement('div');
  banner.className = 'analytics-banner';
  banner.setAttribute('role', 'region');
  banner.setAttribute('aria-labelledby', 'analytics-question');
  banner.innerHTML = `
    <p>
      <strong id="analytics-question" data-i18n="analyticsQuestion"></strong>
      <span data-i18n="analyticsInfo"></span>
      <a href="#web" data-i18n="analyticsDetails"></a>
    </p>
    <div>
      <button class="primary decline" data-i18n="analyticsDecline"></button>
      <button class="primary">
        <svg aria-hidden="true" viewBox="0 0 24 24"><path d="m4 12 5 5 11-11" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg>
        <span data-i18n="analyticsAllow"></span>
      </button>
    </div>`;
  if (!document.body.classList.contains('policy')) {
    const details = banner.querySelector('a');
    details.dataset.page = 'privacy/index.html';
    details.dataset.section = 'web';
  }
  document.querySelector('header').after(banner);
  // Keep the footer and focused controls clear of the bar as text wraps.
  new ResizeObserver(() => {
    const space = banner.hidden ? '' : (banner.offsetHeight + 28) + 'px';
    document.body.style.paddingBottom = space;
    document.documentElement.style.scrollPaddingBottom = space;
  }).observe(banner);
  const [decline, allow] = banner.querySelectorAll('button');

  let choice;
  let memoryOnly = false;
  let requested = false;
  function readChoice() {
    if (memoryOnly) return choice;
    try { return localStorage.getItem(key); } catch { return null; }
  }

  // Manual tracking avoids intercepting navigation or counting language switches.
  function track(name) {
    if (choice === 'allow' && readChoice() === 'allow') window.umami?.track(name);
  }

  function loadTracker() {
    if (requested || location.origin !== 'https://hulldown.app') return;
    requested = true;
    const script = document.createElement('script');
    script.src = 'https://cloud.umami.is/script.js';
    script.defer = true;
    script.dataset.websiteId = 'afa33694-94cc-41e8-8db0-0952ad95a479';
    script.dataset.autoTrack = 'false';
    script.dataset.excludeSearch = 'true';
    script.dataset.excludeHash = 'true';
    script.onload = () => track();
    document.head.append(script);
  }

  const downloads = { installer: 'download-windows', appimage: 'download-linux-appimage', linux: 'download-linux-zip' };
  document.addEventListener('click', event => {
    if (choice !== 'allow' || event.defaultPrevented) return;
    const link = event.target.closest('a[href]');
    if (!link) return;
    if (link.hostname === 'discord.gg') track('discord');
    if (link.hostname === 'github.com') {
      const download = link.pathname.includes('/download/') && downloads[link.id];
      track(download || 'github');
    }
  });

  function render(value) {
    choice = value;
    banner.hidden = value === 'allow' || value === 'decline';
    settings.hidden = !banner.hidden;
    settings.dataset.i18n = value === 'allow' ? 'analyticsWithdraw' : 'analyticsSettings';
    settings.textContent = t(settings.dataset.i18n);
    if (value === 'allow') loadTracker();
  }

  function save(value) {
    try { localStorage.setItem(key, value); } catch { memoryOnly = true; }
    render(value);
  }

  decline.onclick = () => save('decline');
  allow.onclick = () => save('allow');
  settings.onclick = () => {
    if (choice === 'allow') return save('decline');
    banner.hidden = false;
    decline.focus({ preventScroll: true });
  };

  window.addEventListener('storage', event => {
    if (event.key === key || event.key === null) render(readChoice());
  });
  window.addEventListener('pageshow', event => {
    if (event.persisted) render(readChoice());
  });
  render(readChoice());
})();
