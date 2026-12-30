const LANG_KEY = 'proker_lang';

const TRANSLATIONS = {
  id: {
    // Navbar & Bottom Bar
    nav_home: 'Beranda',
    nav_highlight: 'Highlight',
    nav_lineup: 'Lineup',
    nav_tickets: 'Tiket',
    nav_events: 'Events',
    nav_buy_ticket: 'BELI TIKET',
    tab_home: 'Home',
    tab_lineup: 'Lineup',
    tab_tickets: 'Tiket',
    tab_events: 'Events',

    // Preloader
    preloader_sub: 'Menyiapkan Pengalaman',

    // Home (main.js)
    empty_welcome: 'Selamat Datang Di',
    empty_desc: 'Belum ada event yang diposting saat ini.',
    empty_btn: 'Posting Event Pertama',
    hero_badge: 'Selamat Datang Di proker.collective',
    hero_desc: 'Selamat datang di rumah bagi konser, festival musik, dan pengalaman kolektif paling berkesan.',
    cd_days: 'Hari',
    cd_hours: 'Jam',
    cd_mins: 'Menit',
    cd_secs: 'Detik',
    hero_buy_now: 'Beli Tiket Sekarang',
    hero_lineup_btn: 'Lihat Lineup →',
    coming_soon: 'SEGERA HADIR',
    featured_buy_btn: 'Amankan Tiketmu',
    featured_lineup_btn: 'Cek Lineup',
    poster_coming_soon: 'Poster Segera Hadir',
    tickets_badge: 'Dapatkan Tiketmu',
    tickets_title: 'Kategori Tiket',
    btn_buy_ticket: 'Beli Tiket',
    events_badge: 'Jelajahi',
    events_title: 'Semua Event',
    events_sub: 'Daftar seluruh konser dan festival dari proker.collective',
    load_error: 'Gagal memuat data event.',

    // Tickets Page (tickets.js)
    tickets_empty: 'Belum ada tiket yang tersedia saat ini.',
    tickets_unlisted: 'Kategori tiket belum dirinci. Kamu bisa langsung membeli melalui tautan utama.',
    tickets_error: 'Gagal memuat data tiket.',

    // Lineup Page (lineup.js)
    lineup_badge: 'Penampil',
    lineup_title: 'Lineup Resmi',
    playlist_badge: 'Pemanasan',
    playlist_title: 'Playlist Resmi',
    lineup_empty: 'Belum ada lineup yang diumumkan.',
    lineup_soon: 'Lineup untuk event ini segera diumumkan.',
    lineup_all_tab: 'Semua Lineup',
    lineup_error: 'Gagal memuat lineup.',

    // Events Page (events.js)
    events_error: 'Gagal memuat daftar event.',

    // Footer
    footer_rights: '© 2026 proker.collective. Hak cipta dilindungi.'
  },
  en: {
    // Navbar & Bottom Bar
    nav_home: 'Home',
    nav_highlight: 'Highlight',
    nav_lineup: 'Lineup',
    nav_tickets: 'Tickets',
    nav_events: 'Events',
    nav_buy_ticket: 'BUY TICKETS',
    tab_home: 'Home',
    tab_lineup: 'Lineup',
    tab_tickets: 'Tickets',
    tab_events: 'Events',

    // Preloader
    preloader_sub: 'Preparing Experience',

    // Home (main.js)
    empty_welcome: 'Welcome To',
    empty_desc: 'No events have been posted yet.',
    empty_btn: 'Post First Event',
    hero_badge: 'Welcome To proker.collective',
    hero_desc: 'Welcome to the home of the most memorable concerts, music festivals, and collective experiences.',
    cd_days: 'Days',
    cd_hours: 'Hours',
    cd_mins: 'Mins',
    cd_secs: 'Secs',
    hero_buy_now: 'Buy Tickets Now',
    hero_lineup_btn: 'View Lineup →',
    coming_soon: 'COMING SOON',
    featured_buy_btn: 'Get Your Tickets',
    featured_lineup_btn: 'Check Lineup',
    poster_coming_soon: 'Poster Coming Soon',
    tickets_badge: 'Get Your Pass',
    tickets_title: 'Ticket Categories',
    btn_buy_ticket: 'Buy Ticket',
    events_badge: 'Discover',
    events_title: 'All Events',
    events_sub: 'Full list of concerts and festivals by proker.collective',
    load_error: 'Failed to load event data.',

    // Tickets Page (tickets.js)
    tickets_empty: 'No tickets are available at the moment.',
    tickets_unlisted: 'Ticket categories are not detailed yet. You can purchase directly via the main link.',
    tickets_error: 'Failed to load ticket data.',

    // Lineup Page (lineup.js)
    lineup_badge: 'Performers',
    lineup_title: 'Official Lineup',
    playlist_badge: 'Warm Up',
    playlist_title: 'Official Playlist',
    lineup_empty: 'No lineup has been announced yet.',
    lineup_soon: 'The lineup for this event will be announced soon.',
    lineup_all_tab: 'All Lineup',
    lineup_error: 'Failed to load lineup.',

    // Events Page (events.js)
    events_error: 'Failed to load events list.',

    // Footer
    footer_rights: '© 2026 proker.collective. All rights reserved.'
  }
};

function applyLang(lang) {
  const dict = TRANSLATIONS[lang] || TRANSLATIONS.id;
  document.documentElement.lang = lang;

  document.querySelectorAll('[data-i18n]').forEach((el) => {
    const key = el.getAttribute('data-i18n');
    if (dict[key]) {
      el.textContent = dict[key];
    }
  });

  const btn = document.getElementById('lang-toggle');
  if (btn) {
    const flag = lang === 'en' ? 'gb' : 'id';
    const label = lang === 'en' ? 'EN' : 'ID';
    btn.innerHTML =
      '<img src="https://flagcdn.com/w20/' + flag + '.png" alt="' + label + '" class="w-4 h-3 object-cover rounded-[2px]" />' +
      '<span class="text-[11px] font-bold tracking-wide">' + label + '</span>';
  }
}

function toggleLang() {
  const current = localStorage.getItem(LANG_KEY) || 'id';
  const next = current === 'id' ? 'en' : 'id';
  localStorage.setItem(LANG_KEY, next);
  applyLang(next);
}

document.addEventListener('DOMContentLoaded', () => {
  applyLang(localStorage.getItem(LANG_KEY) || 'id');
});