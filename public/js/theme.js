const THEME_KEY = 'proker_theme';

const SUN_ICON = `<svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" viewBox="0 0 24 24"><circle cx="12" cy="12" r="4"/><path d="M12 2v2"/><path d="M12 20v2"/><path d="m4.93 4.93 1.41 1.41"/><path d="m17.66 17.66 1.41 1.41"/><path d="M2 12h2"/><path d="M20 12h2"/><path d="m6.34 17.66-1.41 1.41"/><path d="m19.07 4.93-1.41 1.41"/></svg>`;

const MOON_ICON = `<svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" viewBox="0 0 24 24"><path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/></svg>`;

function applyTheme(theme) {
  const html = document.documentElement;
  const btn = document.getElementById('theme-toggle');

  if (theme === 'light') {
    html.classList.add('light-mode');
    if (btn) btn.innerHTML = MOON_ICON;
  } else {
    html.classList.remove('light-mode');
    if (btn) btn.innerHTML = SUN_ICON;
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