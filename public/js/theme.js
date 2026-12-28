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
// (Berjalan untuk Bottom Tab Bar HP & Floating Pill Desktop)
(function () {
  let lastScrollY = window.scrollY;
  let ticking = false;

  function updateNavOnScroll() {
    const mobileNav = document.querySelector('nav.sm\\:hidden');
    const desktopHeader = document.querySelector('header');
    const currentScrollY = window.scrollY;

    if (currentScrollY <= 40) {
      // Di paling atas -> ukuran normal
      if (mobileNav) mobileNav.classList.remove('nav-shrink');
      if (desktopHeader) desktopHeader.classList.remove('desktop-nav-shrink');
    } else if (currentScrollY > lastScrollY + 6) {
      // Scroll ke bawah -> mengecil
      if (mobileNav) mobileNav.classList.add('nav-shrink');
      if (desktopHeader) desktopHeader.classList.add('desktop-nav-shrink');
    } else if (currentScrollY < lastScrollY - 6) {
      // Scroll ke atas -> membesar
      if (mobileNav) mobileNav.classList.remove('nav-shrink');
      if (desktopHeader) desktopHeader.classList.remove('desktop-nav-shrink');
    }

    lastScrollY = currentScrollY;
    ticking = false;
  }

  window.addEventListener(
    'scroll',
    () => {
      if (!ticking) {
        window.requestAnimationFrame(updateNavOnScroll);
        ticking = true;
      }
    },
    { passive: true }
  );
})();