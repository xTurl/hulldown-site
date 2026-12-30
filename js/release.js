// Fixed GitHub origin and filenames. Offline visitors keep the static release links.
const releasesUrl = 'https://github.com/xTurl/Hulldown-releases/releases';
let releaseInfo;

function renderRelease() {
  if (!releaseInfo) return;
  const { tag, published } = releaseInfo;
  const date = published.toLocaleDateString(currentLang === 'pl' ? 'pl-PL' : 'en-GB', {
    day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC',
  });
  document.querySelector('#version span').textContent =
    [t('version') + ' ' + tag.slice(1), date, t('changes')].join(' · ');
}

function linkAsset(id, assets, tag, file, fallback) {
  const link = document.getElementById(id);
  const asset = assets.find(item => item?.name === file && item.state === 'uploaded' &&
    Number.isSafeInteger(item.size) && item.size > 0);
  if (!asset) {
    // A public release can still be uploading individual files.
    link.href = releasesUrl + '/tag/' + tag;
    const label = link.querySelector('span');
    label.dataset.i18n = fallback;
    label.textContent = t(fallback);
    return;
  }
  link.href = releasesUrl + '/download/' + tag + '/' + file;
  link.querySelector('small').textContent = Math.round(asset.size / 1e6) + ' MB';
}

async function loadRelease() {
  try {
    const response = await fetch('https://api.github.com/repos/xTurl/Hulldown-releases/releases/latest', {
      credentials: 'omit', referrerPolicy: 'no-referrer', signal: AbortSignal.timeout(5000),
    });
    if (!response.ok) return;
    const { draft, prerelease, tag_name: tag, published_at, assets } = await response.json();
    if (draft !== false || prerelease !== false || typeof tag !== 'string' ||
      !/^v\d+\.\d+\.\d+$/.test(tag) || !Array.isArray(assets)) return;
    const published = new Date(published_at);
    if (typeof published_at !== 'string' || !Number.isFinite(published.getTime())) return;

    releaseInfo = { tag, published };
    linkAsset('installer', assets, tag, 'Hulldown-Setup.exe', 'findInstaller');
    const linux = 'hulldown-linux-x64-' + tag.slice(1);
    linkAsset('appimage', assets, tag, linux + '.AppImage', 'findAppImage');
    linkAsset('linux', assets, tag, linux + '.zip', 'findLinux');
    document.getElementById('version').href = releasesUrl + '/tag/' + tag;
    const note = document.getElementById('releaseNote');
    note.hidden = tag !== 'v1.12.2';
    if (!note.hidden) {
      note.dataset.i18n = 'legacyRelease';
      note.textContent = t('legacyRelease');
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
