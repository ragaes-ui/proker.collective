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

function groupLineups(lineups) {
  const groups = {};
  const hasColon = lineups.some(item => item.includes(':'));

  if (hasColon) {
    lineups.forEach(item => {
      const [stage, ...rest] = item.split(':');
      const key = stage.trim() || 'Main Stage';
      const name = rest.join(':').trim() || item;
      if (!groups[key]) groups[key] = [];
      groups[key].push(name);
    });
  } else {
    groups['Semua Lineup'] = lineups;
    if (lineups.length > 4) {
      const mid = Math.ceil(lineups.length / 2);
      groups['Headliners'] = lineups.slice(0, mid);
      groups['More Acts'] = lineups.slice(mid);
    }
  }
  return groups;
}

function switchTab(tabId) {
  document.querySelectorAll('.lineup-tab-btn').forEach(btn => {
    const active = btn.dataset.tab === tabId;
    btn.className = active
      ? 'lineup-tab-btn px-6 py-2.5 rounded-full text-sm font-bold bg-amber-400 text-neutral-950 shadow-lg shadow-amber-400/20 transition'
      : 'lineup-tab-btn px-6 py-2.5 rounded-full text-sm font-bold bg-white/5 text-neutral-300 border border-white/10 hover:bg-white/10 transition';
  });
  document.querySelectorAll('.lineup-tab-panel').forEach(panel => {
    panel.classList.toggle('hidden', panel.id !== tabId);
  });
}

async function loadLineupPage() {
  try {
    const res = await fetch('/api/events');
    const events = await res.json();
    const container = document.getElementById('lineup-container');

    if (!events.length) {
      container.innerHTML = `<p data-i18n="lineup_empty" class="text-center text-neutral-400 py-20">Belum ada lineup yang diumumkan.</p>`;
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

    if (!featured.lineups?.length) {
      container.innerHTML = `<p data-i18n="lineup_soon" class="text-center text-neutral-400 py-20">Lineup untuk event ini segera diumumkan.</p>`;
      refreshLang();
      hidePreloader();
      return;
    }

    const groups = groupLineups(featured.lineups);
    const keys = Object.keys(groups);

    const tabsHtml = keys.map((key, idx) => {
      const i18nAttr = key === 'Semua Lineup' ? 'data-i18n="lineup_all_tab"' : '';
      return `
      <button onclick="switchTab('tab-${idx}')" data-tab="tab-${idx}" ${i18nAttr}
        class="lineup-tab-btn px-6 py-2.5 rounded-full text-sm font-bold transition ${idx === 0 ? 'bg-amber-400 text-neutral-950 shadow-lg shadow-amber-400/20' : 'bg-white/5 text-neutral-300 border border-white/10 hover:bg-white/10'}">
        ${key}
      </button>`;
    }).join('');

    const panelsHtml = keys.map((key, idx) => `
      <div id="tab-${idx}" class="lineup-tab-panel tab-panel ${idx === 0 ? '' : 'hidden'}">
        <div class="grid sm:grid-cols-2 md:grid-cols-3 gap-4 max-w-4xl mx-auto">
          ${groups[key].map(artist => `
            <div class="p-6 rounded-2xl bg-neutral-900 border border-white/10 text-center font-display text-xl hover:border-amber-400/60 hover:-translate-y-1 hover:text-amber-400 transition duration-300">
              ${artist}
            </div>`).join('')}
        </div>
      </div>`).join('');

    container.innerHTML = `
      <div class="flex flex-wrap justify-center gap-3 mb-12">${tabsHtml}</div>
      ${panelsHtml}
    `;
    refreshLang();
    hidePreloader();
  } catch (err) {
    document.getElementById('lineup-container').innerHTML = `<p data-i18n="lineup_error" class="text-center text-red-400 py-20">Gagal memuat lineup.</p>`;
    refreshLang();
    hidePreloader();
  }
}

loadLineupPage();