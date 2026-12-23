// The static links work without JavaScript and when the GitHub API is unavailable.
const releasesUrl = 'https://github.com/xTurl/Hulldown-releases/releases';
let windowsRelease;

function renderRelease() {
  if (!windowsRelease) return;
  const { tag, bytes, published } = windowsRelease;
  const date = published.toLocaleDateString(currentLang === 'pl' ? 'pl-PL' : 'en-GB', {
    day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC',
  });
  document.querySelector('#version span').textContent =
    [t('version') + ' ' + tag.slice(1), Math.round(bytes / 1e6) + ' MB', date].join(' · ');
}

async function loadRelease() {
  try {
    const response = await fetch('https://api.github.com/repos/xTurl/Hulldown-releases/releases/latest', {
      credentials: 'omit', referrerPolicy: 'no-referrer', signal: AbortSignal.timeout(5000),
    });
    if (!response.ok) return;
    const { draft, prerelease, tag_name: tag, published_at, assets } = await response.json();
    if (draft !== false || prerelease !== false || !/^v\d+\.\d+\.\d+$/.test(tag) || !Array.isArray(assets)) return;

    const installer = document.getElementById('installer');
    const asset = assets.find(file => file.name === 'Hulldown-Setup.exe' && file.state === 'uploaded');
    if (!asset || !Number.isSafeInteger(asset.size) || asset.size <= 0) {
      // A release can be public before its installer finishes uploading.
      installer.href = releasesUrl;
      const label = installer.querySelector('span');
      label.dataset.i18n = 'findInstaller';
      label.textContent = t('findInstaller');
      return;
    }
    const published = new Date(published_at);
    if (!published_at || !Number.isFinite(published.getTime())) return;

    // Keep both links on the same tag even if another release appears mid-visit.
    windowsRelease = { tag, bytes: asset.size, published };
    installer.href = releasesUrl + '/download/' + tag + '/Hulldown-Setup.exe';
    document.getElementById('version').href = releasesUrl + '/tag/' + tag;
    const note = document.getElementById('releaseNote');
    // This specific installer shipped without the shared AI endpoint.
    if (tag === 'v1.12.2') {
      note.dataset.i18n = 'legacyRelease';
      note.textContent = t('legacyRelease');
    } else {
      note.hidden = true;
    }
    renderRelease();
  } catch {
    // Network errors, timeouts and malformed responses leave the default links intact.
  }
}

if ('IntersectionObserver' in window) {
  const observer = new IntersectionObserver(([entry]) => {
    if (!entry.isIntersecting) return;
    observer.disconnect();
    loadRelease();
  }, { rootMargin: '300px' });
  observer.observe(document.getElementById('download'));
} else {
  loadRelease();
}
