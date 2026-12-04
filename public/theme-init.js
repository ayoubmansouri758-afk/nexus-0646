// Applies the saved theme before the first paint (no flash). Light by default.
// External file, not inline, so the Content-Security-Policy can stay "script-src 'self'".
(function () {
  var theme = 'light';
  try {
    var prefs = JSON.parse(localStorage.getItem('nexus0646:prefs') || '{}');
    if (prefs.theme === 'dark') theme = 'dark';
  } catch (e) {}
  document.documentElement.dataset.theme = theme;
})();
