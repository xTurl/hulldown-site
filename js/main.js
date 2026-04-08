// ── Hamburger ──────────────────────────────────────────────
const btn  = document.getElementById('hamburger');
const menu = document.getElementById('mobileMenu');
btn.addEventListener('click', () => {
  const open = menu.classList.toggle('open');
  btn.classList.toggle('open', open);
  btn.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
});
function closeMenu() {
  menu.classList.remove('open');
  btn.classList.remove('open');
  btn.setAttribute('aria-label', 'Open menu');
}

// ── Lang dropdown toggle ───────────────────────────────────
const langDropdown = document.getElementById('langDropdown');
const langBtn      = document.getElementById('langBtn');
langBtn.addEventListener('click', e => {
  e.stopPropagation();
  langDropdown.classList.toggle('open');
});

// ── Close dropdown & menu on outside click ─────────────────
document.addEventListener('click', e => {
  if (!langDropdown.contains(e.target)) langDropdown.classList.remove('open');
  if (!btn.contains(e.target) && !menu.contains(e.target)) closeMenu();
});

// ── Hero screenshot ────────────────────────────────────────
(function () {
  var img = document.getElementById('heroScreenshot');
  if (img) img.src = 'screenshots/dashboard.png';
})();

// ── Lightbox ───────────────────────────────────────────────
(function () {
  var lb      = document.getElementById('lightbox');
  var lbImg   = document.getElementById('lightbox-img');
  var lbClose = document.getElementById('lightbox-close');

  function open(src, alt) {
    lbImg.src = src;
    lbImg.alt = alt || '';
    lb.classList.add('open');
    document.body.style.overflow = 'hidden';
  }
  function close() {
    lb.classList.remove('open');
    document.body.style.overflow = '';
    lbImg.src = '';
  }

  document.querySelectorAll('.screen-img, #heroScreenshot').forEach(function (img) {
    img.addEventListener('click', function () { open(img.src, img.alt); });
  });

  lbClose.addEventListener('click', close);
  lb.addEventListener('click', function (e) { if (e.target === lb) close(); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') close(); });
})();
