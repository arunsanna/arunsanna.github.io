// Runs synchronously in <head> before first paint to prevent theme flash.
// Served from /public/scripts/ as a same-origin file to preserve CSP script-src 'self'.
(function () {
  var KEY = 'arun-theme';
  var stored = null;
  try {
    stored = window.localStorage.getItem(KEY);
  } catch (_) {
    stored = null;
  }
  var theme =
    stored === 'light' || stored === 'dark'
      ? stored
      : window.matchMedia && window.matchMedia('(prefers-color-scheme: light)').matches
        ? 'light'
        : 'dark';

  document.documentElement.dataset.theme = theme;
  var meta = document.querySelector('meta[name="theme-color"]');
  if (meta) {
    meta.setAttribute('content', theme === 'light' ? '#f6faf7' : '#0b0e0d');
  }
})();
