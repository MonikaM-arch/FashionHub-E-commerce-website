document.addEventListener('DOMContentLoaded', () => {
  const THEME_KEY = 'fashionHubTheme'; // 'dark' | 'light'

  function getPreferredTheme() {
    const saved = localStorage.getItem(THEME_KEY);
    if (saved === 'dark' || saved === 'light') return saved;
    return window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches
      ? 'dark'
      : 'light';
  }

  function setTheme(theme) {
    const isDark = theme === 'dark';
    document.body.classList.toggle('theme-dark', isDark);
    document.documentElement.style.colorScheme = isDark ? 'dark' : 'light';
    localStorage.setItem(THEME_KEY, theme);

    document.querySelectorAll('[data-theme-toggle]').forEach((btn) => {
      btn.setAttribute('aria-pressed', String(isDark));
      const icon = btn.querySelector('i');
      if (icon) {
        icon.classList.toggle('fa-moon', !isDark);
        icon.classList.toggle('fa-sun', isDark);
      }
      btn.title = isDark ? 'Switch to light mode' : 'Switch to dark mode';
    });
  }

  setTheme(getPreferredTheme());

  document.addEventListener('click', (e) => {
    const btn = e.target.closest?.('[data-theme-toggle]');
    if (!btn) return;
    setTheme(document.body.classList.contains('theme-dark') ? 'light' : 'dark');
  });
});

