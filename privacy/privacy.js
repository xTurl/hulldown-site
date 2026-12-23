document.querySelectorAll('[data-lang]').forEach(button => {
  button.onclick = () => setLanguage(button.dataset.lang, true);
});
setLanguage(currentLang);
