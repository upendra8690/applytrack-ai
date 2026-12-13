// Applies the saved theme before the page paints, so a dark-mode visitor does not see a white flash.
// It is a separate file (not inline) so the Content-Security-Policy can forbid inline scripts.
(function () {
  try {
    var stored = localStorage.getItem('applytrack.theme');
    var prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    if (stored === 'dark' || (!stored && prefersDark)) {
      document.documentElement.classList.add('dark');
    }
  } catch {
    // Storage can be blocked. The default light theme is used in that case.
  }
})();
