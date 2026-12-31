const byId = id => document.getElementById(id);
const menu = byId('navigation');
const hamburger = byId('hamburger');

function toggleMenu(open) {
  menu.classList.toggle('open', open);
  hamburger.setAttribute('aria-expanded', String(open));
}
hamburger.onclick = () => toggleMenu(!menu.classList.contains('open'));
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && menu.classList.contains('open')) {
    toggleMenu(false);
    hamburger.focus();
  }
});
document.addEventListener('click', event => {
  if (!hamburger.contains(event.target)) toggleMenu(false);
});
document.addEventListener('focusin', event => {
  if (!menu.contains(event.target) && !hamburger.contains(event.target)) toggleMenu(false);
});
matchMedia('(max-width: 900px)').addEventListener('change', () => toggleMenu(false));

const sections = Array.from(menu.querySelectorAll('a:not(.mobile-download)'), link =>
  [link, document.querySelector(link.hash === '#guide' ? '#download' : link.hash)]);
let activeSection;
function markSection() {
  const cutoff = document.querySelector('header').offsetHeight + innerHeight * .28;
  let active = sections[0][0];
  for (const [link, section] of sections) {
    if (section.getBoundingClientRect().top <= cutoff) active = link;
  }
  if (innerHeight + scrollY >= document.documentElement.scrollHeight - 2) active = menu.querySelector('[href="#discord"]');
  if (activeSection === active) return;
  activeSection = active;
  for (const [link] of sections) {
    if (link === active) link.setAttribute('aria-current', 'location');
    else link.removeAttribute('aria-current');
  }
}
window.addEventListener('scroll', markSection, { passive: true });
window.addEventListener('resize', markSection);
markSection();

// The chart and gallery use the same fictional session and per-tank history.
const battles = globalThis.sampleSession;
const polishMaps = { Mines: 'Kopalnie', Paris: 'Paryż', Cliff: 'Urwisko', Fjords: 'Fiordy',
  Murovanka: 'Murowanka', Glacier: 'Lodowiec', Steppes: 'Step', Malinovka: 'Malinowka' };
function mapLabel(map) { return currentLang === 'pl' ? polishMaps[map] ?? map : map; }
let selectedBattle = battles.length - 1;
let metric = 'damage';
const number = value => value.toLocaleString(currentLang === 'pl' ? 'pl-PL' : 'en-US');
const amount = i => battles[i][metric === 'damage' ? 2 : 4];
const baseline = i => metric === 'damage' ? globalThis.sampleAverages[battles[i][0]] : 640;
const flag = document.createElement('b');
flag.setAttribute('aria-hidden', 'true');
byId('plot').append(flag);
const bars = battles.map((_, i) => {
  const bar = document.createElement('button');
  bar.innerHTML = '<i></i><span>' + (i + 1) + '</span>';
  bar.onclick = () => showBattle(i);
  bar.onpointerenter = event => {
    if (event.pointerType === 'mouse') showBattle(i);
  };
  bar.onkeydown = event => {
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
    event.preventDefault();
    showBattle(i + (event.key === 'ArrowRight' ? 1 : -1));
    bars[selectedBattle].focus({ preventScroll: true });
  };
  byId('plot').append(bar);
  return bar;
});

function showBattle(index) {
  selectedBattle = (index + battles.length) % battles.length;
  bars.forEach((bar, i) => {
    bar.setAttribute('aria-pressed', String(i === selectedBattle));
    bar.tabIndex = i === selectedBattle ? 0 : -1;
  });
  const [tank, map, , won] = battles[selectedBattle];
  const value = amount(selectedBattle);
  const average = baseline(selectedBattle);
  const diff = value - average;
  flag.style.setProperty('--value', bars[selectedBattle].style.getPropertyValue('--value'));
  flag.style.left = (selectedBattle + .5) * 100 / battles.length + '%';
  flag.textContent = number(value);
  byId('battle').innerHTML = `
    <div class="battle-label">${t('battle')} ${selectedBattle + 1}
      <strong class="${won ? 'win' : 'loss'}">${t(won ? 'win' : 'loss')}</strong>
    </div>
    <h3>${tank}</h3>
    <div class="location">${mapLabel(map)}</div>
    <div class="score">
      <span>${t(metric + 'Tab')}</span>
      <b>${number(value)}</b>
      <strong class="${diff >= 0 ? 'win' : 'loss'}">${diff > 0 ? '+' : ''}${number(diff)}</strong>
    </div>
    <div class="average">${t('previousAvg')} · ${number(average)}</div>`;
}

function renderChart() {
  const mean = col => Math.round(battles.reduce((n, b) => n + b[col], 0) / battles.length);
  byId('avg').textContent = number(mean(2));
  byId('assisted').textContent = number(mean(4));
  byId('wr').textContent = number(Math.round(battles.filter(b => b[3]).length / battles.length * 1000) / 10) + '%';
  byId('wn8').textContent = number(2146);
  byId('wnx').textContent = number(2458);
  const limit = metric === 'damage' ? 5000 : 1000;
  document.querySelectorAll('.axis span').forEach((el, i) => { el.textContent = number(limit - i * limit / 2); });
  byId('chartTitle').textContent = t(metric);
  document.querySelectorAll('[data-metric]').forEach(button => {
    button.setAttribute('aria-pressed', String(metric === button.dataset.metric));
  });
  bars.forEach((bar, i) => {
    const [tank, map, , won] = battles[i];
    bar.style.setProperty('--value', amount(i) * 100 / limit + '%');
    bar.style.setProperty('--base', baseline(i) * 100 / limit + '%');
    bar.classList.toggle('above', amount(i) >= baseline(i));
    bar.setAttribute('aria-label', [i + 1, tank, mapLabel(map), t(won ? 'win' : 'loss'),
      t(metric + 'Tab') + ' ' + number(amount(i))].join(', '));
  });
  showBattle(selectedBattle);
}

for (const button of document.querySelectorAll('[data-metric]')) {
  button.onclick = () => {
    metric = button.dataset.metric;
    renderChart();
  };
}
byId('prev').onclick = () => showBattle(selectedBattle - 1);
byId('next').onclick = () => showBattle(selectedBattle + 1);

// Each battle page has a different height. Center the map on mobile at actual size.
const screenshots = {
  economy: { width: 1360, height: 1100 },
  goals: { width: 1360, height: 1000 },
  earnings: { width: 1360, height: 1000 },
  expenses: { width: 1360, height: 1000 },
  timeline: { width: 1350, height: 1080, alt: 'timelineAlt', mapX: .29 },
  support: { width: 1350, height: 1075, alt: 'supportAlt', mapX: .29 },
  equipment: { width: 1360, height: 1060, alt: 'equipmentAlt' },
  'battle-map': { width: 1350, height: 1260, alt: 'mapAlt', mapX: .27 },
};
let selectedView = 0;
const dialog = byId('lightbox');
const scrollArea = dialog.querySelector('.scroll');
const zoom = new Image();
zoom.id = 'zoom';
const groups = [
  { key: 'groupBattle', icon: 'target', files: ['timeline', 'support', 'battle-map'] },
  { key: 'groupStats', icon: 'stats', files: ['dashboard', 'sessions', 'wn8-lab'] },
  { key: 'groupEconomy', icon: 'wallet', files: ['economy', 'garage', 'earnings', 'expenses', 'goals', 'balance'] },
  { key: 'groupTanks', icon: 'tank', files: ['equipment', 'tanks_stats', 'compare', 'tanks_credits'] },
  { key: 'groupTips', icon: 'learn', files: ['coach', 'drill-history', 'monitor', 'guides', 'news'] },
];
const mobileView = byId('mobileView');
const tabs = [];
const order = groups.flatMap(group => group.files);
views.sort(([a], [b]) => order.indexOf(a) - order.indexOf(b));
mobileView.onchange = () => showView(mobileView.selectedIndex);

for (const entry of groups) {
  const { key, files, icon } = entry;
  const group = entry.group = document.createElement('button');
  const list = entry.list = document.createElement('div');
  const options = entry.options = document.createElement('optgroup');
  list.id = key;
  group.setAttribute('aria-controls', key);
  group.innerHTML = `<svg aria-hidden="true"><use href="#${icon}"/></svg><span></span>
    <svg aria-hidden="true"><use href="#chevron"/></svg>`;
  group.onclick = () => showView(order.indexOf(files[0]));
  byId('views').append(group, list);
  mobileView.append(options);
  for (const file of files) {
    const button = document.createElement('button');
    const option = document.createElement('option');
    option.value = file;
    button.setAttribute('aria-controls', 'galleryView');
    button.onclick = () => showView(order.indexOf(file));
    list.append(button);
    options.append(option);
    tabs.push({ button, option });
  }
}

const shot = byId('shot');
const galleryVersion = new URL(shot.dataset.src, document.baseURI).search;
// Keep already requested images available for the preview and the lightbox.
const images = new Map();
let displayedView = 0;
let requestId = 0;
let nearGallery = false;
let warming = 0;
let queue = [];

function viewURL(file) {
  return 'screenshots/' + file + (currentLang === 'pl' ? '-pl' : '') + '.webp' + galleryVersion;
}

function loadImage(src, priority) {
  let image = images.get(src);
  if (!image) {
    image = new Image();
    image.fetchPriority = priority;
    image.src = src;
    images.set(src, image);
  } else if (priority === 'high') {
    image.fetchPriority = priority;
  }
  return image;
}

// Limit background traffic to two requests. A click always skips the queue.
function warmNext() {
  while (warming < 2 && queue.length) {
    const src = queue.shift();
    if (images.has(src) || shot.getAttribute('src') === src) continue;
    warming++;
    loadImage(src, 'low').decode().catch(() => images.delete(src)).finally(() => {
      warming--;
      warmNext();
    });
  }
}

function warmGallery() {
  queue = [];
  const connection = navigator.connection;
  if (!nearGallery || !shot.naturalWidth || connection?.saveData || /2g/.test(connection?.effectiveType)) return;
  const file = order[selectedView];
  const next = order[(selectedView + 1) % order.length];
  const previous = order[(selectedView + order.length - 1) % order.length];
  const visible = groups.find(group => group.files.includes(file)).files;
  const candidates = dialog.open ? [next, previous] : [next, ...groups.map(group => group.files[0]), ...visible];
  queue = candidates.filter(item => item !== file).map(viewURL);
  warmNext();
}

if ('IntersectionObserver' in window) {
  const observer = new IntersectionObserver(([entry]) => {
    nearGallery = entry.isIntersecting;
    warmGallery();
  }, { rootMargin: '400px 0px' });
  observer.observe(byId('screenshots'));
} else {
  nearGallery = true;
}

shot.onload = warmGallery;
shot.onerror = () => {
  if (shot.src.includes('.webp?')) shot.src = shot.getAttribute('src').replace('.webp?', '.png?');
  else byId('viewInfo').textContent = t('imageFailed');
};

function actualSize(enabled) {
  byId('size').setAttribute('aria-pressed', String(enabled));
  scrollArea.classList.toggle('actual', enabled);
  const mapX = screenshots[views[displayedView][0]]?.mapX;
  if (enabled && mapX) {
    scrollArea.scrollTo(zoom.clientWidth * mapX - scrollArea.clientWidth / 2,
      zoom.clientHeight * .42 - scrollArea.clientHeight / 2);
  } else {
    scrollArea.scrollTo(0, 0);
  }
}

function updateZoom() {
  zoom.src = shot.src;
  zoom.alt = shot.alt;
  byId('modalName').textContent = local(views[displayedView][1]);
  actualSize(false);
}

// Commit the picture, caption and dialog together, once the new pixels are ready.
function displayView(index, src) {
  displayedView = index;
  const [file, name, title, info] = views[index];
  byId('viewTitle').textContent = local(title);
  byId('viewInfo').textContent = local(info);
  document.querySelectorAll('[data-gallery-source]').forEach(label => {
    label.textContent = t(file === 'equipment' ? 'equipmentSource' : 'demo');
  });
  const frame = screenshots[file];
  byId('preview').classList.toggle('map-report', !!frame?.mapX);
  shot.width = frame?.width ?? 1360;
  shot.height = frame?.height ?? 880;
  shot.alt = frame?.alt ? t(frame.alt) : 'Hulldown · ' + local(name);
  if (shot.getAttribute('src') !== src) shot.src = src;
  if (dialog.open) updateZoom();
}

function selectView(index) {
  selectedView = index;
  const file = order[index];
  mobileView.value = file;
  for (const { key, files, group, list, options } of groups) {
    const active = files.includes(file);
    group.setAttribute('aria-expanded', String(active));
    group.querySelector('span').textContent = options.label = t(key);
    list.hidden = !active;
  }
  tabs.forEach(({ button, option }, i) => {
    button.textContent = option.textContent = local(views[i][1]);
    button.setAttribute('aria-pressed', String(i === index));
  });
}

function busy(loading) {
  byId('galleryView').setAttribute('aria-busy', String(loading));
  dialog.setAttribute('aria-busy', String(loading));
}

async function showView(index) {
  const id = ++requestId;
  selectView((index + views.length) % views.length);
  const src = viewURL(order[selectedView]);
  // The initial screenshot keeps native lazy loading and uses only the chosen language.
  if (!shot.hasAttribute('src') || (shot.getAttribute('src') === src && shot.naturalWidth)) {
    displayView(selectedView, src);
    busy(false);
    warmGallery();
    return;
  }
  busy(true);
  queue = [];
  for (const url of [src, src.replace('.webp?', '.png?')]) {
    const image = loadImage(url, 'high');
    try {
      await image.decode();
    } catch {
      images.delete(url);
      if (id !== requestId) return;
      continue;
    }
    if (id !== requestId) return;
    displayView(selectedView, url);
    busy(false);
    warmGallery();
    return;
  }
  selectView(displayedView);
  byId('viewInfo').textContent = t('imageFailed');
  if (dialog.open) byId('modalName').textContent = t('imageFailed');
  busy(false);
}

byId('preview').onclick = () => {
  scrollArea.append(zoom);
  dialog.showModal();
  updateZoom();
  warmGallery();
};
dialog.onclose = warmGallery;
byId('size').onclick = () => actualSize(!scrollArea.classList.contains('actual'));
zoom.onclick = byId('size').onclick;
byId('close').onclick = () => dialog.close();
byId('previousView').onclick = () => showView(selectedView - 1);
byId('nextView').onclick = () => showView(selectedView + 1);
dialog.onclick = event => { if (event.target === dialog) dialog.close(); };
dialog.onkeydown = event => {
  if (scrollArea.classList.contains('actual')) return;
  if (event.key === 'ArrowLeft') showView(selectedView - 1);
  if (event.key === 'ArrowRight') showView(selectedView + 1);
};

document.querySelectorAll('a[href="#screenshots"], a[href="#battle-map"]').forEach(link => {
  link.onclick = () => showView(link.dataset.view
    ? views.findIndex(([file]) => file === link.dataset.view)
    : 0);
});
window.addEventListener('popstate', () => {
  if (location.hash === '#battle-map') showView(0);
});

function switchLang(lang, remember = false) {
  if (lang !== currentLang) images.clear();
  setLanguage(lang, remember);
  renderRelease();
  renderChart();
  showView(selectedView);
}
document.querySelectorAll('[data-lang]').forEach(button => {
  button.onclick = () => switchLang(button.dataset.lang, true);
});
switchLang(currentLang);
