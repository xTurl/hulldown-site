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

// The gallery capture script uses the same fictional session as this chart.
const battles = globalThis.sampleSession;
let selectedBattle = battles.length - 1;
const bars = battles.map(([, , damage, won], i) => {
  const button = document.createElement('button');
  button.className = won ? 'win' : 'loss';
  button.style.setProperty('--height', damage / 50 + '%');
  button.textContent = String(i + 1).padStart(2, '0');
  button.onclick = () => showBattle(i);
  byId('plot').append(button);
  return button;
});

function showBattle(index) {
  selectedBattle = (index + battles.length) % battles.length;
  const format = value => value.toLocaleString(currentLang === 'pl' ? 'pl-PL' : 'en-US');
  const label = ([tank, map, damage, won]) => [tank, map, t(won ? 'win' : 'loss'), format(damage) + ' DMG'];
  byId('avg').textContent = format(Math.round(battles.reduce((n, b) => n + b[2], 0) / battles.length));
  byId('wr').textContent = format(Math.round(battles.filter(b => b[3]).length / battles.length * 1000) / 10) + '%';
  bars.forEach((bar, i) => {
    bar.setAttribute('aria-pressed', String(i === selectedBattle));
    bar.setAttribute('aria-label', (i + 1) + '. ' + label(battles[i]).join(', '));
  });
  const [tank, map, result, damage] = label(battles[selectedBattle]);
  byId('battle').innerHTML = `<span><b>${tank}</b> · ${map}</span><strong>${damage}</strong><span class="${bars[selectedBattle].className}">${result}</span>`;
}

byId('prev').onclick = () => showBattle(selectedBattle - 1);
byId('next').onclick = () => showBattle(selectedBattle + 1);

// Keep every gallery image on the same revision as the initial preview.
const galleryVersion = new URL(byId('shot').src).search;
let selectedView = 0;
const dialog = byId('lightbox');
const scrollArea = dialog.querySelector('.scroll');
const zoom = new Image(1360, 880);
zoom.id = 'zoom';
const tabs = views.map((view, i) => {
  const tab = document.createElement('button');
  tab.dataset.number = String(i + 1).padStart(2, '0');
  tab.innerHTML = '<span></span><svg aria-hidden="true"><use href="#arrow"/></svg>';
  tab.onclick = () => showView(i);
  byId('views').append(tab);
  return tab;
});

function actualSize(enabled) {
  byId('size').setAttribute('aria-pressed', String(enabled));
  scrollArea.classList.toggle('actual', enabled);
  scrollArea.scrollTo(0, 0);
}

function showView(index) {
  selectedView = (index + views.length) % views.length;
  const [file, name, title, info] = views[selectedView];
  const src = 'screenshots/' + file + (currentLang === 'pl' ? '-pl.png' : '.png') + galleryVersion;
  byId('viewTitle').textContent = local(title);
  byId('viewInfo').textContent = local(info);
  byId('shot').src = src;
  byId('shot').alt = 'Hulldown · ' + local(name);
  tabs.forEach((tab, i) => {
    tab.querySelector('span').textContent = local(views[i][1]);
    tab.setAttribute('aria-pressed', String(i === selectedView));
  });
  if (dialog.open) {
    zoom.src = src;
    zoom.alt = byId('shot').alt;
    byId('modalName').textContent = local(name);
    actualSize(false);
  }
}

byId('preview').onclick = () => {
  scrollArea.append(zoom);
  dialog.showModal();
  showView(selectedView);
};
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

document.querySelectorAll('a[href="#screenshots"]').forEach(link => {
  link.onclick = () => showView(0);
});
function switchLang(lang, remember = false) {
  setLanguage(lang, remember);
  renderRelease();
  showBattle(selectedBattle);
  showView(selectedView);
}
document.querySelectorAll('[data-lang]').forEach(button => {
  button.onclick = () => switchLang(button.dataset.lang, true);
});
switchLang(currentLang);
