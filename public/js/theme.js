const THEME_KEY = 'proker_theme';

function applyTheme(theme) {
  const html = document.documentElement;
  const btn = document.getElementById('theme-toggle');

  if (theme === 'light') {
    html.classList.add('light-mode');
    if (btn) btn.textContent = '🌙';
  } else {
    html.classList.remove('light-mode');
    if (btn) btn.textContent = '☀️';
  }
}

function toggleTheme() {
  const isLight = document.documentElement.classList.contains('light-mode');
  const next = isLight ? 'dark' : 'light';
  localStorage.setItem(THEME_KEY, next);
  applyTheme(next);
}

// Jalankan langsung saat halaman dibuka agar tidak kedip
applyTheme(localStorage.getItem(THEME_KEY) || 'dark');

document.addEventListener('DOMContentLoaded', () => {
  applyTheme(localStorage.getItem(THEME_KEY) || 'dark');
});