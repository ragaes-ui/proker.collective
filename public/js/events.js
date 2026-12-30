function hidePreloader() {
  const pre = document.getElementById('preloader');
  if (!pre) return;
  setTimeout(() => {
    pre.classList.add('opacity-0', '-translate-y-4', 'pointer-events-none');
    setTimeout(() => pre.remove(), 750);
  }, 600);
}

function refreshLang() {
  if (typeof applyLang === 'function') {
    applyLang(localStorage.getItem('proker_lang') || 'id');
  }
}

async function loadEventsPage() {
  try {
    const res = await fetch('/api/events');
    const events = await res.json();
    const container = document.getElementById('events-container');

    if (!events.length) {
      container.innerHTML = `<p data-i18n="empty_desc" class="text-center text-neutral-400 py-20">Belum ada event yang diposting saat ini.</p>`;
      refreshLang();
      hidePreloader();
      return;
    }

    const featured = events.find(e => e.isFeatured) || events[0];
    const isCS = Boolean(featured.isComingSoon);
    const navBtn = document.getElementById('nav-ticket-btn');
    if (navBtn) {
      if (isCS) {
        navBtn.setAttribute('data-i18n', 'coming_soon');
        navBtn.textContent = 'COMING SOON';
        navBtn.removeAttribute('href');
        navBtn.className = 'px-5 py-2.5 rounded-full bg-white/10 border border-white/20 text-white font-bold text-xs cursor-not-allowed';
      } else {
        navBtn.setAttribute('data-i18n', 'nav_buy_ticket');
        navBtn.href = featured.ticketUrl;
        navBtn.classList.remove('hidden');
      }
    }

    let cardsHtml = '';
    for (const ev of events) {
      const posterHtml = ev.poster
        ? '<img src="' + ev.poster + '" alt="' + ev.title + '" class="h-56 w-full object-cover" />'
        : '<div class="h-56 w-full bg-gradient-to-br from-neutral-800 to-black flex items-center justify-center font-display text-2xl text-white/40">proker.collective</div>';

      const soonBadge = ev.isComingSoon
        ? '<span class="px-2 py-0.5 text-[10px] rounded-full bg-white/10 border border-white/20 text-neutral-300 font-bold">SOON</span>'
        : '';

      const descHtml = ev.description
        ? '<p class="text-xs text-neutral-500 mb-5 flex-1 line-clamp-2">' + ev.description + '</p>'
        : '<div class="flex-1"></div>';

      const btnHtml = ev.isComingSoon
        ? '<span data-i18n="coming_soon" class="block text-center py-2.5 rounded-xl bg-white/5 border border-white/15 text-neutral-400 font-bold text-sm cursor-not-allowed">COMING SOON</span>'
        : '<a href="' + ev.ticketUrl + '" target="_blank" rel="noopener" data-i18n="btn_buy_ticket" class="block text-center py-2.5 rounded-xl bg-white/10 hover:bg-white hover:text-black font-bold text-sm transition">Beli Tiket</a>';

      cardsHtml += `
        <div class="rounded-2xl bg-neutral-950 border border-white/15 overflow-hidden flex flex-col hover:border-white/50 hover:-translate-y-1.5 transition duration-300">
          ${posterHtml}
          <div class="p-6 flex flex-col flex-1">
            <div class="flex items-center justify-between gap-2 mb-1">
              <p class="text-xs text-neutral-400 font-bold uppercase">${ev.dateLabel}</p>
              ${soonBadge}
            </div>
            <h3 class="font-display text-xl mb-1">${ev.title}</h3>
            <p class="text-sm text-neutral-400 mb-3">${ev.venue}</p>
            ${descHtml}
            ${btnHtml}
          </div>
        </div>`;
    }

    container.innerHTML = `<div class="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">${cardsHtml}</div>`;
    refreshLang();
    hidePreloader();
  } catch (err) {
    document.getElementById('events-container').innerHTML = `<p data-i18n="events_error" class="text-center text-red-400 py-20">Gagal memuat daftar event.</p>`;
    refreshLang();
    hidePreloader();
  }
}

loadEventsPage();