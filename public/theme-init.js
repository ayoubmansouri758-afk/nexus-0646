// Applies the saved theme before the first paint (no flash). Dark by default.
// External file, not inline, so the Content-Security-Policy can stay "script-src 'self'".
(function () {
  var theme = 'dark';
  try {
    var prefs = JSON.parse(localStorage.getItem('nexus0646:prefs') || '{}');
    if (prefs.theme === 'light') theme = 'light';
  } catch (e) {}
  document.documentElement.dataset.theme = theme;
})();
