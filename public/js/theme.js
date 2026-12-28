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
// Efek mengecil saat scroll ke bawah & membesar saat scroll ke atas
(function () {
  let lastScrollY = window.scrollY;
  let ticking = false;

  function updateBottomNav() {
    const nav = document.querySelector('nav.sm\\:hidden');
    if (!nav) {
      ticking = false;
      return;
    }

    const currentScrollY = window.scrollY;

    // Kalau masih di paling atas halaman, selalu ukuran normal
    if (currentScrollY <= 40) {
      nav.classList.remove('nav-shrink');
    } else if (currentScrollY > lastScrollY + 6) {
      // Scroll ke bawah -> mengecil
      nav.classList.add('nav-shrink');
    } else if (currentScrollY < lastScrollY - 6) {
      // Scroll ke atas -> membesar
      nav.classList.remove('nav-shrink');
    }

    lastScrollY = currentScrollY;
    ticking = false;
  }

  window.addEventListener(
    'scroll',
    () => {
      if (!ticking) {
        window.requestAnimationFrame(updateBottomNav);
        ticking = true;
      }
    },
    { passive: true }
  );
})();