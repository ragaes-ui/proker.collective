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
  }, 850);
}

function initScrollReveal() {
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) entry.target.classList.add('visible');
    });
  }, { threshold: 0.12 });

  document.querySelectorAll('.reveal').forEach(el => observer.observe(el));
}

function refreshLang() {
  if (typeof applyLang === 'function') {
    applyLang(localStorage.getItem('proker_lang') || 'id');
  }
}

async function loadHome() {
  try {
    const res = await fetch('/api/events');
    const events = await res.json();
    const app = document.getElementById('app');

    if (!events.length) {
      app.innerHTML = `
        <section class="min-h-screen flex flex-col items-center justify-center text-center px-5 relative overflow-hidden">
          <div class="absolute inset-0 hero-grid pointer-events-none"></div>
          <div class="absolute inset-0 animate-glow pointer-events-none"></div>
          <div class="relative z-10">
            <p data-i18n="empty_welcome" class="text-xs font-bold uppercase tracking-[0.35em] text-neutral-400 mb-4">Welcome To</p>
            <h1 class="font-display text-4xl md:text-6xl font-extrabold mb-5">proker.collective</h1>
            <p data-i18n="empty_desc" class="text-neutral-400 mb-8 max-w-md mx-auto">Belum ada event yang diposting saat ini.</p>
            <a href="/admin" data-i18n="empty_btn" class="px-7 py-3.5 rounded-full bg-white text-black font-bold hover:bg-neutral-200 transition">Posting Event Pertama</a>
          </div>
        </section>`;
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
        navBtn.className = 'hidden sm:inline-flex items-center px-5 py-2.5 rounded-full bg-white/10 border border-white/20 text-white font-bold text-xs cursor-not-allowed whitespace-nowrap';
      } else {
        navBtn.setAttribute('data-i18n', 'nav_buy_ticket');
        navBtn.href = featured.ticketUrl;
        navBtn.classList.remove('hidden');
      }
    }

    const marqueeText = `${featured.title} • ${featured.dateLabel} • ${featured.venue} • PROKER.COLLECTIVE • `;

    const ticketsHtml = featured.tickets?.length ? `
      <section id="tiket" class="py-24 px-5 bg-neutral-950/60 border-y border-white/10 reveal">
        <div class="max-w-6xl mx-auto">
          <div class="text-center mb-12">
            <p data-i18n="tickets_badge" class="text-xs font-bold uppercase tracking-[0.3em] text-neutral-400 mb-2">Get Your Pass</p>
            <h2 data-i18n="tickets_title" class="font-display text-3xl md:text-5xl font-bold">Kategori Tiket</h2>
          </div>
          <div class="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
            ${featured.tickets.map(t => `
              <div class="p-6 rounded-2xl bg-black border border-white/15 hover:border-white/50 hover:-translate-y-1.5 transition duration-300 flex flex-col">
                <h3 class="font-display text-xl mb-2">${t.name}</h3>
                <p class="text-2xl font-bold text-white mb-6 flex-1">${formatRupiah(t.price)}</p>
                ${isCS
                  ? `<span data-i18n="coming_soon" class="block text-center py-3 rounded-xl bg-white/10 border border-white/15 text-neutral-400 font-bold text-sm cursor-not-allowed">COMING SOON</span>`
                  : `<a href="${t.url || featured.ticketUrl}" target="_blank" rel="noopener" data-i18n="btn_buy_ticket"
                       class="block text-center py-3 rounded-xl bg-white text-black font-bold text-sm hover:bg-neutral-200 transition">
                      Beli Tiket
                    </a>`}
              </div>`).join('')}
          </div>
        </div>
      </section>` : '';

    const allEventsHtml = `
      <section id="events" class="py-24 px-5 max-w-6xl mx-auto reveal">
        <div class="mb-10">
          <p data-i18n="events_badge" class="text-xs font-bold uppercase tracking-[0.3em] text-neutral-400 mb-2">Discover</p>
          <h2 data-i18n="events_title" class="font-display text-3xl md:text-4xl font-bold">Semua Event</h2>
        </div>
        <div class="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
          ${events.map(ev => `
            <div class="rounded-2xl bg-neutral-950 border border-white/15 overflow-hidden flex flex-col hover:border-white/50 hover:-translate-y-1.5 transition duration-300">
              ${ev.poster ? `<img src="${ev.poster}" alt="${ev.title}" class="h-52 w-full object-cover" />` : `<div class="h-52 w-full bg-gradient-to-br from-neutral-800 to-black flex items-center justify-center font-display text-2xl text-white/40">proker.collective</div>`}
              <div class="p-6 flex flex-col flex-1">
                <p class="text-xs text-neutral-400 font-bold uppercase mb-1">${ev.dateLabel}</p>
                <h3 class="font-display text-xl mb-1">${ev.title}</h3>
                <p class="text-sm text-neutral-400 mb-5 flex-1">${ev.venue}</p>
                ${ev.isComingSoon
                  ? `<span data-i18n="coming_soon" class="block text-center py-2.5 rounded-xl bg-white/5 border border-white/15 text-neutral-400 font-bold text-sm cursor-not-allowed">COMING SOON</span>`
                  : `<a href="${ev.ticketUrl}" target="_blank" rel="noopener" data-i18n="btn_buy_ticket"
                       class="block text-center py-2.5 rounded-xl bg-white/10 hover:bg-white hover:text-black font-bold text-sm transition">
                      Beli Tiket
                    </a>`}
              </div>
            </div>`).join('')}
        </div>
      </section>`;

    app.innerHTML = `
      <section class="relative min-h-screen flex flex-col items-center justify-center text-center px-5 pt-24 pb-16 overflow-hidden">
        <!-- Background Foto Panggung Konser -->
        <div class="absolute inset-0 hero-bg-stage pointer-events-none"></div>
        <!-- Gradient Overlay agar tulisan tajam -->
        <div class="absolute inset-0 hero-overlay bg-gradient-to-b from-black/70 via-black/40 to-black pointer-events-none"></div>
        <!-- Background Grid Halus -->
        <div class="absolute inset-0 hero-grid pointer-events-none"></div>

        <div class="relative z-10 max-w-4xl mx-auto">
          <span class="hero-pop delay-1 inline-flex items-center gap-2.5 px-4 py-1.5 rounded-full bg-white/5 border border-white/15 text-white text-xs font-bold uppercase tracking-[0.3em] mb-5">
            <span class="inline-flex items-end gap-[2px] h-3.5" aria-hidden="true">
              <span class="eq-bar"></span>
              <span class="eq-bar"></span>
              <span class="eq-bar"></span>
              <span class="eq-bar"></span>
            </span>
            <span data-i18n="hero_badge">Welcome To proker.collective</span>
          </span>

          <h1 class="hero-pop delay-2 font-display text-3xl sm:text-5xl md:text-6xl font-extrabold tracking-tight leading-[1.15] mb-5">
            Feel The Sound.<br /><span class="text-shimmer">Live The Moment.</span>
          </h1>
          <p data-i18n="hero_desc" class="hero-pop delay-3 text-neutral-300 text-sm md:text-lg max-w-xl mx-auto mb-8 leading-relaxed">
            Selamat datang di rumah bagi konser, festival musik, dan pengalaman kolektif paling berkesan.
          </p>

          ${isCS ? '' : `
          <div class="hero-pop delay-4 flex justify-center gap-3 md:gap-4 mb-8">
            <div class="w-16 md:w-20 py-3 rounded-2xl bg-white/5 border border-white/15 backdrop-blur">
              <div id="cd-days" class="font-display text-xl md:text-2xl text-white">00</div>
              <div data-i18n="cd_days" class="text-[10px] text-neutral-400 uppercase tracking-widest">Hari</div>
            </div>
            <div class="w-16 md:w-20 py-3 rounded-2xl bg-white/5 border border-white/15 backdrop-blur">
              <div id="cd-hours" class="font-display text-xl md:text-2xl text-white">00</div>
              <div data-i18n="cd_hours" class="text-[10px] text-neutral-400 uppercase tracking-widest">Jam</div>
            </div>
            <div class="w-16 md:w-20 py-3 rounded-2xl bg-white/5 border border-white/15 backdrop-blur">
              <div id="cd-mins" class="font-display text-xl md:text-2xl text-white">00</div>
              <div data-i18n="cd_mins" class="text-[10px] text-neutral-400 uppercase tracking-widest">Menit</div>
            </div>
            <div class="w-16 md:w-20 py-3 rounded-2xl bg-white/5 border border-white/15 backdrop-blur">
              <div id="cd-secs" class="font-display text-xl md:text-2xl text-white">00</div>
              <div data-i18n="cd_secs" class="text-[10px] text-neutral-400 uppercase tracking-widest">Detik</div>
            </div>
          </div>`}

          <div class="hero-pop delay-5 flex flex-wrap justify-center gap-4">
            ${isCS
              ? `<span data-i18n="coming_soon" class="px-7 py-3.5 rounded-full bg-white/10 border border-white/20 text-white font-bold text-sm cursor-not-allowed">COMING SOON</span>`
              : `<a href="${featured.ticketUrl}" target="_blank" rel="noopener" data-i18n="hero_buy_now"
                   class="px-7 py-3.5 rounded-full bg-white text-black font-bold text-sm hover:bg-neutral-200 hover:scale-105 transition">
                  Beli Tiket Sekarang
                </a>`}
            <a href="/lineup.html" data-i18n="hero_lineup_btn"
               class="px-7 py-3.5 rounded-full bg-white/5 border border-white/15 font-semibold text-sm hover:bg-white/10 transition">
              Lihat Lineup →
            </a>
          </div>
        </div>
      </section>

      <div class="w-full bg-white text-black py-3.5 font-display font-extrabold text-sm md:text-base uppercase tracking-widest overflow-hidden border-y border-white/20">
        <div class="animate-marquee">
          <span class="px-4">${marqueeText.repeat(4)}</span>
          <span class="px-4">${marqueeText.repeat(4)}</span>
        </div>
      </div>

      <section id="featured" class="py-24 px-5 reveal">
        <div class="max-w-6xl mx-auto grid md:grid-cols-2 gap-10 items-center">
          <div>
            <span class="inline-block px-4 py-1.5 rounded-full bg-white/10 border border-white/20 text-white text-xs font-bold uppercase tracking-widest mb-5">
              ${featured.dateLabel} • ${featured.venue}
            </span>
            <h2 class="font-display text-4xl md:text-5xl font-extrabold leading-tight mb-5">${featured.title}</h2>
            <p class="text-neutral-300 mb-8 leading-relaxed">${featured.description || ''}</p>
            <div class="flex flex-wrap gap-3">
              ${isCS
                ? `<span data-i18n="coming_soon" class="px-8 py-4 rounded-full bg-white/10 border border-white/20 text-white font-bold cursor-not-allowed">COMING SOON</span>`
                : `<a href="${featured.ticketUrl}" target="_blank" rel="noopener" data-i18n="featured_buy_btn"
                     class="px-8 py-4 rounded-full bg-white text-black font-bold hover:bg-neutral-200 transition">
                    Amankan Tiketmu
                  </a>`}
              <a href="/lineup.html" data-i18n="featured_lineup_btn"
                 class="px-8 py-4 rounded-full bg-white/5 border border-white/15 font-semibold hover:bg-white/10 transition">
                Cek Lineup
              </a>
            </div>
          </div>
          ${featured.poster ? `
            <div class="rounded-3xl overflow-hidden border border-white/15 shadow-2xl">
              <img src="${featured.poster}" alt="${featured.title}" class="w-full h-auto object-cover" />
            </div>` : `
            <div data-i18n="poster_coming_soon" class="h-80 rounded-3xl bg-neutral-950 border border-white/15 flex items-center justify-center font-display text-2xl text-neutral-500">
              Poster Coming Soon
            </div>`}
        </div>
      </section>

      ${ticketsHtml}
      ${allEventsHtml}
    `;

    const targetTime = new Date(featured.countdownTarget).getTime();
    if (!isCS && !isNaN(targetTime)) {
      const updateCD = () => {
        const diff = Math.max(0, targetTime - Date.now());
        document.getElementById('cd-days').textContent = String(Math.floor(diff / 86400000)).padStart(2, '0');
        document.getElementById('cd-hours').textContent = String(Math.floor((diff / 3600000) % 24)).padStart(2, '0');
        document.getElementById('cd-mins').textContent = String(Math.floor((diff / 60000) % 60)).padStart(2, '0');
        document.getElementById('cd-secs').textContent = String(Math.floor((diff / 1000) % 60)).padStart(2, '0');
      };
      updateCD();
      setInterval(updateCD, 1000);
    }

    refreshLang();
    initScrollReveal();
    hidePreloader();
  } catch (err) {
    document.getElementById('app').innerHTML = `<div data-i18n="load_error" class="min-h-screen flex items-center justify-center text-red-400">Gagal memuat data event.</div>`;
    refreshLang();
    hidePreloader();
  }
}

loadHome();