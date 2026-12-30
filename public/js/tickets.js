function formatRupiah(val) {
  const num = Number(String(val).replace(/[^0-9]/g, ''));
  if (!num) return val;
  return 'Rp ' + num.toLocaleString('id-ID');
}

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

async function loadTicketsPage() {
  try {
    const res = await fetch('/api/events');
    const events = await res.json();
    const container = document.getElementById('tickets-container');

    if (!events.length) {
      container.innerHTML = `<p data-i18n="tickets_empty" class="text-center text-neutral-400 py-20">Belum ada tiket yang tersedia saat ini.</p>`;
      refreshLang();
      hidePreloader();
      return;
    }

    const featured = events.find(e => e.isFeatured) || events[0];
    document.getElementById('event-subtitle').textContent = `${featured.title} • ${featured.dateLabel} • ${featured.venue}`;

    const navBtn = document.getElementById('nav-ticket-btn');
    if (navBtn) {
      navBtn.href = featured.ticketUrl;
      navBtn.classList.remove('hidden');
    }

    if (!featured.tickets?.length) {
      container.innerHTML = `
        <div class="text-center py-16">
          <p data-i18n="tickets_unlisted" class="text-neutral-400 mb-6">Kategori tiket belum dirinci. Kamu bisa langsung membeli melalui tautan utama.</p>
          <a href="${featured.ticketUrl}" target="_blank" rel="noopener" data-i18n="hero_buy_now"
             class="inline-block px-8 py-4 rounded-full bg-amber-400 text-neutral-950 font-bold hover:bg-amber-300 transition">
            Beli Tiket Sekarang
          </a>
        </div>`;
      refreshLang();
      hidePreloader();
      return;
    }

    container.innerHTML = `
      <div class="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
        ${featured.tickets.map(t => `
          <div class="p-6 rounded-2xl bg-neutral-900 border border-white/10 hover:border-amber-400/60 hover:-translate-y-1.5 transition duration-300 flex flex-col">
            <h3 class="font-display text-xl mb-2">${t.name}</h3>
            <p class="text-2xl font-bold text-amber-400 mb-6 flex-1">${formatRupiah(t.price)}</p>
            <a href="${t.url || featured.ticketUrl}" target="_blank" rel="noopener" data-i18n="btn_buy_ticket"
               class="block text-center py-3 rounded-xl bg-amber-400 text-neutral-950 font-bold text-sm hover:bg-amber-300 transition">
              Beli Tiket
            </a>
          </div>`).join('')}
      </div>
    `;
    refreshLang();
    hidePreloader();
  } catch (err) {
    document.getElementById('tickets-container').innerHTML = `<p data-i18n="tickets_error" class="text-center text-red-400 py-20">Gagal memuat data tiket.</p>`;
    refreshLang();
    hidePreloader();
  }
}

loadTicketsPage();