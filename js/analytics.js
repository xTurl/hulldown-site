// Cloudflare Web Analytics must be set to manual JS snippet installation.
(() => {
  const key = 'hd-cf-analytics-v1';
  const siteToken = '09fa095dfa43484d9696a9a6798c88e8';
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
  let requested = false;
  function readChoice() {
    try { return localStorage.getItem(key); } catch { return null; }
  }

  function loadAnalytics() {
    if (requested || location.origin !== 'https://hulldown.app') return;
    requested = true;
    const script = document.createElement('script');
    script.type = 'module';
    script.src = 'https://static.cloudflareinsights.com/beacon.min.js';
    script.dataset.cfBeacon = JSON.stringify({ token: siteToken, spa: false });
    document.head.append(script);
  }

  function stopAnalytics() {
    // The beacon also reports when the tab is hidden. Block that last request
    // before reloading to remove its listeners. The policy ends with this document.
    const policy = document.createElement('meta');
    policy.httpEquiv = 'Content-Security-Policy';
    policy.content = "connect-src 'none'";
    document.head.append(policy);
    location.reload();
  }

  function render(value) {
    choice = value;
    banner.hidden = value === 'allow' || value === 'decline';
    settings.hidden = !banner.hidden;
    settings.dataset.i18n = value === 'allow' ? 'analyticsWithdraw' : 'analyticsSettings';
    settings.textContent = t(settings.dataset.i18n);
    if (value === 'allow') loadAnalytics();
    else if (requested) stopAnalytics();
  }

  function save(value) {
    try {
      localStorage.setItem(key, value);
    } catch {
      // If storage is full, a previous opt-in must not survive withdrawal.
      try { localStorage.removeItem(key); } catch { /* Storage is disabled. */ }
    }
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
