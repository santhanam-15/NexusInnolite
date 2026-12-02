/* Theme manager: dark mode default, persisted to localStorage */
(() => {
  const STORAGE_KEY = 'innolite-theme';
  const root = document.documentElement;

  const getInitialMode = () => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved === 'light' || saved === 'dark') return saved;
    } catch {}
    return 'dark';
  };

  const applyMode = (mode) => {
    root.dataset.mode = mode;
    const isLight = mode === 'light';
    document.querySelectorAll('[data-theme-toggle]').forEach((btn) => {
      btn.setAttribute('aria-pressed', String(isLight));
      btn.setAttribute('aria-label', isLight ? 'Switch to dark mode' : 'Switch to light mode');
      btn.setAttribute('title', isLight ? 'Switch to dark mode' : 'Switch to light mode');
      const sun = btn.querySelector('[data-icon="sun"]');
      const moon = btn.querySelector('[data-icon="moon"]');
      if (sun && moon) {
        sun.hidden = !isLight;
        moon.hidden = isLight;
      }
    });
  };

  const init = () => {
    applyMode(root.dataset.mode || getInitialMode());
    document.querySelectorAll('[data-theme-toggle]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const next = root.dataset.mode === 'light' ? 'dark' : 'light';
        try {
          localStorage.setItem(STORAGE_KEY, next);
        } catch {}
        applyMode(next);
      });
    });
  };

  applyMode(getInitialMode());
  if (document.readyState === 'loading') {
    window.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
