/* ==========================================================================
   SESI CAXIAS NEWS - APLICAÇÃO (rotas, renderização e painel administrativo)
   --------------------------------------------------------------------------
   Arquivo organizado em blocos comentados:
     1. Utilitários e ícones
     2. Estado e roteamento (hash)
     3. Página inicial (capa, notícias, agenda, acesso rápido, vídeos)
     4. Páginas internas (notícia, agenda completa, vídeos)
     5. Área Admin (login, lista, formulário com upload de imagens)
     6. Inicialização
   ========================================================================== */

(function () {
  'use strict';

  const D = window.SESI_DATA;
  const app = document.getElementById('app');
  const modalBackdrop = document.getElementById('modal-backdrop');
  const modalContent = document.getElementById('modal-content');
  const toastContainer = document.getElementById('toast-container');

  /* ======================= 1. UTILITÁRIOS E ÍCONES ======================= */

  const ICON = {
    arrowRight: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14"/><path d="m12 5 7 7-7 7"/></svg>',
    arrowLeft: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m12 19-7-7 7-7"/><path d="M19 12H5"/></svg>',
    chevronLeft: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m15 18-6-6 6-6"/></svg>',
    chevronRight: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m9 18 6-6-6-6"/></svg>',
    calendar: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>',
    play: '<svg viewBox="0 0 24 24" fill="currentColor" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 5a2 2 0 0 1 3.008-1.728l11.997 6.998a2 2 0 0 1 .003 3.458l-12 7A2 2 0 0 1 5 19z"/></svg>',
    sun: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"/></svg>',
    moon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/></svg>',
    external: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/><polyline points="15 3 21 3 21 9"/><line x1="10" y1="14" x2="21" y2="3"/></svg>',
    mail: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m22 7-8.991 5.727a2 2 0 0 1-2.009 0L2 7"/><rect x="2" y="4" width="20" height="16" rx="2"/></svg>',
    upload: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/></svg>',
    search: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/></svg>',
    share: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><line x1="8.59" y1="13.51" x2="15.42" y2="17.49"/><line x1="15.41" y1="6.51" x2="8.59" y2="10.49"/></svg>',
    plus: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 5v14M5 12h14"/></svg>',
    edit: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20h9"/><path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4Z"/></svg>',
    trash: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 6h18M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/></svg>'
  };

  function escapeHtml(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }

  function safeUrl(url) {
    if (!url) return '';
    const u = String(url).trim();
    return /^(https?:\/\/|data:image\/|mailto:|#|\/)/i.test(u) ? u : '';
  }

  function toast(msg, type) {
    const el = document.createElement('div');
    el.className = 'toast' + (type === 'success' ? ' success' : '');
    el.textContent = msg;
    toastContainer.appendChild(el);
    setTimeout(() => el.remove(), 3600);
  }

  function makeId(prefix) {
    return (prefix || 'item') + '-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 6);
  }

  /* Ordena notícias da mais nova para a mais antiga */
  function parseDateBR(s) {
    const m = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(String(s || ''));
    return m ? new Date(+m[3], +m[2] - 1, +m[1]).getTime() : 0;
  }
  function sortedNews() {
    return D.getNews().slice().sort((a, b) => parseDateBR(b.date) - parseDateBR(a.date));
  }
  function todayBR() {
    const d = new Date();
    return String(d.getDate()).padStart(2, '0') + '/' + String(d.getMonth() + 1).padStart(2, '0') + '/' + d.getFullYear();
  }

  /* ======================= 2. ESTADO E ROTEAMENTO ======================= */

  const state = {
    heroIndex: 0,
    category: 'Todas',
    search: '',
    adminTab: 'noticias',
    adminEditingId: null,
    adminForm: null, // { cover, inlineImages: [] }
    admins: [],
    loggedIn: D.isLoggedIn()
  };

  /* O e-mail principal é o único autorizado a gerenciar contas de admin */
  function isMasterAdmin() {
    return (D.getAdminEmail() || '').toLowerCase() === (D.getConfig().adminEmail || '').toLowerCase();
  }

  let heroTimer = null;

  function parseRoute() {
    const hash = location.hash.replace(/^#/, '') || '/';
    const parts = hash.split('/').filter(Boolean);
    if (parts[0] === 'noticia' && parts[1]) return { view: 'noticia', id: decodeURIComponent(parts[1]) };
    if (parts[0] === 'agenda') return { view: 'agenda' };
    if (parts[0] === 'videos') return { view: 'videos' };
    if (parts[0] === 'admin') return { view: 'admin' };
    return { view: 'home' };
  }

  function go(route) {
    const target = '#' + (route === 'home' || route === 'inicio' ? '/' : '/' + route);
    if (location.hash === target) render();
    else location.hash = target;
    closeMobileMenu();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function render() {
    stopHeroTimer();
    const route = parseRoute();
    document.querySelectorAll('[data-nav]').forEach(btn => {
      btn.classList.toggle('active', btn.dataset.nav === route.view);
    });
    if (route.view === 'noticia') renderArticle(route.id);
    else if (route.view === 'agenda') renderAgenda();
    else if (route.view === 'videos') renderVideos();
    else if (route.view === 'admin') renderAdmin();
    else renderHome();
  }

  /* ======================= 3. PÁGINA INICIAL ======================= */

  function featuredNews() {
    const list = sortedNews();
    const featured = list.filter(n => n.featured !== false);
    return (featured.length ? featured : list).slice(0, 8);
  }

  function heroSlideHTML(news, index, total) {
    if (!news) return '';
    const cover = safeUrl(news.cover);
    return `
      <section class="hero" id="hero-featured-cover" aria-label="Capa de Notícias em Destaque">
        <div class="hero-slide">
          ${cover ? `<img class="hero-bg" src="${escapeHtml(cover)}" alt="${escapeHtml(news.title)}">` : '<div class="hero-bg" style="background:#1a1a1a"></div>'}
          ${total > 1 ? `<button class="hero-arrow prev" data-hero="prev" aria-label="Notícia anterior">${ICON.chevronLeft}</button>
          <button class="hero-arrow next" data-hero="next" aria-label="Próxima notícia">${ICON.chevronRight}</button>` : ''}
          <div class="container hero-content">
            <div>
              <span class="hero-badge">${escapeHtml(news.category)}</span>
              <span class="hero-date">${escapeHtml(news.date)}</span>
            </div>
            <h1 class="hero-title" data-open-news="${escapeHtml(news.id)}">${escapeHtml(news.title)}</h1>
            <p class="hero-excerpt">${escapeHtml(news.excerpt)}</p>
            <button class="btn-primary" data-open-news="${escapeHtml(news.id)}">Ler notícia completa ${ICON.arrowRight}</button>
          </div>
          ${total > 1 ? `<div class="hero-dots">${Array.from({ length: total }, (_, i) =>
            `<button class="hero-dot ${i === index ? 'active' : ''}" data-hero-dot="${i}" aria-label="Ver notícia ${i + 1}"></button>`).join('')}</div>` : ''}
        </div>
      </section>`;
  }

  function newsCardHTML(n) {
    const cover = safeUrl(n.cover);
    return `
      <article class="news-card" data-open-news="${escapeHtml(n.id)}" tabindex="0" role="link" aria-label="${escapeHtml(n.title)}">
        <div class="card-image-wrap">
          ${cover ? `<img src="${escapeHtml(cover)}" alt="${escapeHtml(n.title)}" loading="lazy">` : ''}
          <span class="card-category">${escapeHtml(n.category)}</span>
        </div>
        <div class="card-body">
          <div class="card-date">${escapeHtml(n.date)}</div>
          <h3 class="card-title">${escapeHtml(n.title)}</h3>
          <p class="card-excerpt">${escapeHtml(n.excerpt)}</p>
          <span class="card-read">Ler matéria ${ICON.arrowRight}</span>
        </div>
      </article>`;
  }

  function agendaCardHTML(ev) {
    return `
      <div class="agenda-card">
        <div class="agenda-date-box">
          <div class="agenda-day">${escapeHtml(ev.day)}</div>
          <div class="agenda-month">${escapeHtml(ev.month)}</div>
        </div>
        <div class="agenda-info">
          <h3>${escapeHtml(ev.title)}</h3>
          <p>${escapeHtml(ev.description)}</p>
          ${ev.time ? `<span class="agenda-time">${escapeHtml(ev.time)}</span>` : ''}
        </div>
      </div>`;
  }

  function videoCardHTML(v) {
    const thumb = safeUrl(v.thumbnail);
    return `
      <div class="video-card" data-open-video="${escapeHtml(v.id)}" tabindex="0" role="button" aria-label="Assistir: ${escapeHtml(v.title)}">
        <div class="video-thumb">
          ${thumb ? `<img src="${escapeHtml(thumb)}" alt="${escapeHtml(v.title)}" loading="lazy">` : ''}
          <div class="video-play"><span style="background:var(--red);border-radius:50%;width:52px;height:52px;display:flex;align-items:center;justify-content:center;box-shadow:0 8px 20px rgba(0,0,0,.4)">${ICON.play}</span></div>
        </div>
        <div class="video-card-body">
          <h3>${escapeHtml(v.title)}</h3>
        </div>
      </div>`;
  }

  function renderHome() {
    const cfg = D.getConfig();
    const heroes = featuredNews();
    if (state.heroIndex >= heroes.length) state.heroIndex = 0;
    const all = sortedNews();
    const cats = D.CATEGORIES;
    const q = state.search.trim().toLowerCase();
    const filtered = all.filter(n => {
      const catOk = state.category === 'Todas' || n.category === state.category;
      const qOk = !q || (n.title + ' ' + n.excerpt + ' ' + n.category).toLowerCase().includes(q);
      return catOk && qOk;
    });
    const events = D.getEvents().slice(0, 3);
    const videos = D.getVideos().slice(0, 3);

    app.innerHTML = `
      ${heroSlideHTML(heroes[state.heroIndex], state.heroIndex, heroes.length)}

      <!-- Últimas Notícias -->
      <section class="news-section container" id="noticias-section">
        <div class="section-head">
          <div>
            <span class="section-eyebrow">INFORMATIVO ESCOLAR</span>
            <h2 class="section-title">Últimas Notícias</h2>
          </div>
          <div class="search-wrap">
            ${ICON.search}
            <input class="form-control search-input" id="news-search" type="search" placeholder="Buscar notícia..." value="${escapeHtml(state.search)}" aria-label="Buscar notícias">
          </div>
        </div>
        <div class="category-filters" role="group" aria-label="Filtrar por categoria">
          ${cats.map(c => `<button class="filter-pill ${state.category === c ? 'active' : ''}" data-category="${escapeHtml(c)}">${escapeHtml(c)}</button>`).join('')}
        </div>
        <div class="news-grid">
          ${filtered.length ? filtered.map(newsCardHTML).join('') : '<div class="empty-state">Nenhuma notícia encontrada para este filtro.</div>'}
        </div>
      </section>

      <!-- Agenda Escolar -->
      <section class="agenda-section" id="agenda-section">
        <div class="container">
          <div class="agenda-head">
            <div>
              <span class="section-eyebrow">COMPROMISSOS E DATAS OFICIAIS</span>
              <h2 class="section-title" style="margin-bottom:0">Agenda Escolar SESI Caxias</h2>
              <p class="agenda-subtitle">Acompanhe o cronograma de avaliações, reuniões pedagógicas, eventos culturais e atividades esportivas.</p>
            </div>
            <button class="btn-primary" data-nav="agenda">Ver Calendário Completo ${ICON.arrowRight}</button>
          </div>
          <div class="agenda-grid">
            ${events.length ? events.map(agendaCardHTML).join('') : '<div class="empty-state">Nenhum evento agendado no momento. O calendário escolar será divulgado com o início do ano letivo.</div>'}
          </div>
        </div>
      </section>

      <!-- Acesso Rápido -->
      <section class="quick-section container" id="acesso-rapido-section">
        <div class="quick-grid">
          <div class="quick-card blue">
            <div>
              <h3>Portal do Aluno SESI</h3>
              <p>Consulte notas, faltas, boletim e comunicados oficiais do corpo docente.</p>
            </div>
            <a class="quick-link" href="${escapeHtml(safeUrl(cfg.portalAlunoUrl))}" target="_blank" rel="noopener noreferrer">Acessar Portal Educacional ${ICON.external}</a>
          </div>
          <div class="quick-card neutral">
            <div>
              <h3>Dúvidas e Sugestões</h3>
              <p>Tem dúvidas, sugestões de reportagens ou deseja colaborar com o jornal? Fale conosco!</p>
            </div>
            <a class="quick-link" href="mailto:${escapeHtml(cfg.email)}">${escapeHtml(cfg.email)} ${ICON.mail}</a>
          </div>
        </div>
      </section>

      <!-- Vídeos & Transmissões -->
      <section class="videos-section" id="videos">
        <div class="container">
          <div class="section-head" style="margin-bottom:24px">
            <div style="display:flex;align-items:center;gap:12px">
              <span style="background:var(--red);padding:9px;border-radius:10px;display:inline-flex;color:#fff;width:40px;height:40px;align-items:center;justify-content:center">${ICON.play}</span>
              <h2 class="section-title" style="margin:0;color:#fff">Vídeos &amp; Transmissões</h2>
            </div>
            <button class="btn-outline btn" style="color:#fff;border-color:#374151" data-nav="videos">Ver todos ${ICON.arrowRight}</button>
          </div>
          <div class="videos-grid">
            ${videos.length ? videos.map(videoCardHTML).join('') : '<div class="videos-empty">Nenhum vídeo disponível no momento.</div>'}
          </div>
        </div>
      </section>
    `;

    startHeroTimer();
    bindHomeEvents();
  }

  function bindHomeEvents() {
    const searchInput = document.getElementById('news-search');
    if (searchInput) {
      searchInput.addEventListener('input', e => {
        state.search = e.target.value;
        const pos = e.target.selectionStart;
        renderHome();
        const again = document.getElementById('news-search');
        if (again) { again.focus(); again.setSelectionRange(pos, pos); }
      });
    }
  }

  function startHeroTimer() {
    const heroes = featuredNews();
    if (heroes.length <= 1) return;
    stopHeroTimer();
    heroTimer = setInterval(() => {
      state.heroIndex = (state.heroIndex + 1) % heroes.length;
      renderHome();
    }, 8000);
  }
  function stopHeroTimer() { if (heroTimer) { clearInterval(heroTimer); heroTimer = null; } }

  /* ======================= 4. PÁGINAS INTERNAS ======================= */

  function renderArticle(id) {
    const n = D.getNews().find(x => x.id === id);
    if (!n) {
      app.innerHTML = `<section class="page-content container"><div class="empty-state">Notícia não encontrada. <button class="btn btn-outline" data-nav="inicio">Voltar ao início</button></div></section>`;
      return;
    }
    const cover = safeUrl(n.cover);
    const inline = Array.isArray(n.inlineImages) ? n.inlineImages : [];
    let bodyHtml = String(n.body || '');

    // Substitui marcadores [[foto:1]] pela imagem correspondente (1 = primeira foto interna)
    bodyHtml = bodyHtml.replace(/\[\[foto:(\d+)\]\]/gi, (_, num) => {
      const img = inline[Number(num) - 1];
      return img ? inlineImageHTML(img) : '';
    });
    // Fotos internas sem marcador são anexadas automaticamente ao final do texto
    if (inline.length && !/\[\[foto:\d+\]\]/i.test(n.body || '')) {
      bodyHtml += inline.map(inlineImageHTML).join('');
    }

    const related = sortedNews().filter(x => x.id !== n.id).slice(0, 3);

    app.innerHTML = `
      <article class="page-content container">
        <div class="article-wrap">
          <button class="breadcrumb" data-nav="inicio">${ICON.arrowLeft} Voltar para o início</button>
          <div class="article-meta">
            <span class="article-category">${escapeHtml(n.category)}</span>
            <span class="article-date">Publicado em ${escapeHtml(n.date)}</span>
          </div>
          <h1 class="article-title">${escapeHtml(n.title)}</h1>
          <p class="article-subtitle">${escapeHtml(n.excerpt)}</p>
          ${cover ? `<figure class="article-cover"><img src="${escapeHtml(cover)}" alt="${escapeHtml(n.title)}">${n.coverCaption ? `<figcaption>${escapeHtml(n.coverCaption)}</figcaption>` : ''}</figure>` : ''}
          <div class="article-body">${bodyHtml}</div>
          <div class="article-share">
            <span>${ICON.share} Compartilhar:</span>
            <button class="share-btn" data-share="whatsapp">WhatsApp</button>
            <button class="share-btn" data-share="facebook">Facebook</button>
            <button class="share-btn" data-share="copy">Copiar link</button>
          </div>
        </div>
        ${related.length ? `<h2 class="related-title">Leia também</h2><div class="related-grid">${related.map(newsCardHTML).join('')}</div>` : ''}
      </article>
    `;
  }

  function inlineImageHTML(img) {
    const src = safeUrl(img.src || img);
    if (!src) return '';
    const cap = img.caption ? `<figcaption>${escapeHtml(img.caption)}</figcaption>` : '';
    return `<figure><img src="${escapeHtml(src)}" alt="${escapeHtml(img.caption || 'Imagem da matéria')}" loading="lazy">${cap}</figure>`;
  }

  function renderAgenda() {
    const events = D.getEvents();
    app.innerHTML = `
      <div class="page-banner">
        <div class="container">
          <button class="breadcrumb" data-nav="inicio">${ICON.arrowLeft} Início</button>
          <h1>Agenda Escolar SESI Caxias</h1>
          <p>Compromissos, avaliações, reuniões pedagógicas e eventos oficiais.</p>
        </div>
      </div>
      <section class="page-content container">
        <div class="full-list">
          ${events.length ? events.map(agendaCardHTML).join('') : '<div class="empty-state">Nenhum evento agendado no momento. O calendário escolar será divulgado com o início do ano letivo.</div>'}
        </div>
      </section>`;
  }

  function renderVideos() {
    const videos = D.getVideos();
    app.innerHTML = `
      <div class="page-banner">
        <div class="container">
          <button class="breadcrumb" data-nav="inicio">${ICON.arrowLeft} Início</button>
          <h1>Vídeos &amp; Transmissões</h1>
          <p>Assista aos destaques e transmissões do SESI Caxias News.</p>
        </div>
      </div>
      <section class="page-content container">
        <div class="full-list">
          ${videos.length ? videos.map(v => `
            <div class="video-full-card" data-open-video="${escapeHtml(v.id)}" tabindex="0" role="button">
              <div class="video-thumb">
                ${safeUrl(v.thumbnail) ? `<img src="${escapeHtml(safeUrl(v.thumbnail))}" alt="${escapeHtml(v.title)}">` : ''}
                <div class="video-play"><span style="background:var(--red);border-radius:50%;width:52px;height:52px;display:flex;align-items:center;justify-content:center">${ICON.play}</span></div>
              </div>
              <div class="video-card-body">
                <h3>${escapeHtml(v.title)}</h3>
                <button class="btn btn-primary-solid btn-sm" type="button">Assistir ${ICON.play}</button>
              </div>
            </div>`).join('') : '<div class="empty-state">Nenhum vídeo disponível no momento.</div>'}
        </div>
      </section>`;
  }

  function openVideoModal(id) {
    const v = D.getVideos().find(x => x.id === id);
    if (!v) return;
    const url = safeUrl(v.url);
    modalContent.innerHTML = `
      <h3 style="font-size:18px;font-weight:800;margin-bottom:14px;padding-right:36px">${escapeHtml(v.title)}</h3>
      <div class="modal-video-frame">
        ${url ? `<iframe src="${escapeHtml(url)}" title="${escapeHtml(v.title)}" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowfullscreen></iframe>` : '<div style="color:#fff;padding:40px">Vídeo indisponível.</div>'}
      </div>`;
    modalBackdrop.classList.add('open');
  }
  function closeModal() {
    modalBackdrop.classList.remove('open');
    modalContent.innerHTML = '';
  }

  /* ======================= 5. ÁREA ADMIN ======================= */

  function renderAdmin() {
    if (!state.loggedIn) { renderAdminLogin(); return; }
    renderAdminPanel();
  }

  function renderAdminLogin() {
    const cfg = D.getConfig();
    app.innerHTML = `
      <section class="admin-page">
        <div class="login-card">
          <svg class="brand-logo" viewBox="0 0 200 200" fill="none" aria-hidden="true">
            <circle cx="100" cy="100" r="96" fill="#F97316"/>
            <circle cx="100" cy="100" r="95" stroke="#FFFFFF" stroke-width="4"/>
            <text x="100" y="108" text-anchor="middle" fill="#FFFFFF" font-size="48" font-weight="900" font-family="system-ui, sans-serif">SESI</text>
            <rect x="42" y="126" width="116" height="24" rx="12" fill="#FFFFFF"/>
            <text x="100" y="142" text-anchor="middle" fill="#C2410C" font-size="13" font-weight="800" font-family="system-ui, sans-serif">CAXIAS</text>
          </svg>
          <h1>Área Administrativa</h1>
          <p class="subtitle">Painel de gestão de conteúdos e publicações do SESI CAXIAS NEWS</p>
          <form id="login-form" style="text-align:left">
            <div class="form-group">
              <label for="login-email">E-mail Institucional</label>
              <input class="form-control" id="login-email" type="email" placeholder="ex: admin@sesi.org.br" required>
            </div>
            <div class="form-group">
              <label for="login-pass">Senha de Acesso</label>
              <input class="form-control" id="login-pass" type="password" placeholder="Digite sua senha" required>
            </div>
            <div class="form-error" id="login-error">E-mail ou senha incorretos.</div>
            <button class="btn btn-primary-solid" type="submit">Entrar no Painel</button>
          </form>
          <div class="login-footer">
            <button type="button" data-nav="inicio">Voltar para o site</button>
            <p class="form-hint" style="margin-top:12px">Acesso inicial: <strong>admin@sesi.org.br</strong> / <strong>sesi2026</strong><br>(altere a senha nas Configurações do painel)</p>
          </div>
        </div>
      </section>`;

    document.getElementById('login-form').addEventListener('submit', async e => {
      e.preventDefault();
      const email = document.getElementById('login-email').value.trim();
      const pass = document.getElementById('login-pass').value;
      const err = document.getElementById('login-error');
      const btn = e.target.querySelector('[type="submit"]');
      btn.disabled = true;
      btn.textContent = 'Entrando...';
      try {
        await D.login(email, pass);
        state.loggedIn = true;
        renderAdmin();
        toast('Bem-vindo ao painel!', 'success');
      } catch (error) {
        err.textContent = error.message || 'E-mail ou senha incorretos.';
        err.classList.add('show');
      } finally {
        btn.disabled = false;
        btn.textContent = 'Entrar no Painel';
      }
    });
  }

  function adminHeaderHTML() {
    return `
      <div class="admin-header">
        <div>
          <h1>Área Administrativa</h1>
          <p>Gerencie notícias, agenda, vídeos e configurações do portal</p>
        </div>
        <div style="display:flex;gap:10px;flex-wrap:wrap">
          <button class="btn btn-outline btn-sm" data-nav="inicio">Ver site</button>
          <button class="btn btn-outline btn-sm" id="admin-logout">Sair</button>
        </div>
      </div>
      <div class="admin-tabs">
        <button class="admin-tab ${state.adminTab === 'noticias' ? 'active' : ''}" data-admin-tab="noticias">Notícias</button>
        <button class="admin-tab ${state.adminTab === 'agenda' ? 'active' : ''}" data-admin-tab="agenda">Agenda</button>
        <button class="admin-tab ${state.adminTab === 'videos' ? 'active' : ''}" data-admin-tab="videos">Vídeos</button>
        <button class="admin-tab ${state.adminTab === 'config' ? 'active' : ''}" data-admin-tab="config">Configurações</button>
      </div>`;
  }

  function renderAdminPanel() {
    let body = '';
    if (state.adminTab === 'noticias') body = state.adminEditingId !== null ? renderNewsForm() : renderNewsList();
    else if (state.adminTab === 'agenda') body = renderAgendaAdmin();
    else if (state.adminTab === 'videos') body = renderVideosAdmin();
    else body = renderConfigAdmin();

    app.innerHTML = `<section class="page-content container"><div class="admin-shell">${adminHeaderHTML()}${body}</div></section>`;
    document.getElementById('admin-logout').addEventListener('click', async () => {
      await D.logout();
      state.loggedIn = false;
      renderAdmin();
      toast('Você saiu do painel.');
    });
    if (state.adminEditingId !== null && state.adminTab === 'noticias') bindNewsForm();
    if (state.adminTab === 'config') loadAdmins();
  }

  /* Carrega a lista de contas com acesso ao painel (via RPC protegida) */
  async function loadAdmins() {
    const box = document.getElementById('admins-list');
    if (!box || !D.isCloudOnline()) {
      if (box) box.innerHTML = '<p class="form-hint">Lista disponível apenas com o banco conectado.</p>';
      return;
    }
    box.innerHTML = '<p class="form-hint">Carregando administradores...</p>';
    try {
      state.admins = await D.listAdmins();
      renderAdminsList();
    } catch (err) {
      box.innerHTML = `<p class="form-hint">${escapeHtml(err.message || 'Não foi possível carregar a lista.')}</p>`;
    }
  }

  function renderAdminsList() {
    const box = document.getElementById('admins-list');
    if (!box) return;
    const master = (D.getConfig().adminEmail || '').toLowerCase();
    if (!state.admins.length) { box.innerHTML = '<p class="form-hint">Nenhum administrador encontrado.</p>'; return; }
    box.innerHTML = `<div class="admin-list" style="margin-top:12px">${state.admins.map(a => {
      const principal = (a.email || '').toLowerCase() === master;
      return `<div class="admin-item">
        <div class="admin-item-info"><strong>${escapeHtml(a.email)}</strong><span>${principal ? 'Administrador principal' : 'Administrador'} • desde ${escapeHtml(String(a.created_at || '').slice(0, 10).split('-').reverse().join('/'))}</span></div>
        <div class="admin-item-actions">${principal
          ? '<span class="form-hint">Principal</span>'
          : `<button class="btn btn-danger btn-sm" type="button" data-remove-admin="${escapeHtml(a.email)}">Remover</button>`}</div>
      </div>`;
    }).join('')}</div>`;
  }

  /* ---------- Admin: lista de notícias ---------- */
  function renderNewsList() {
    const list = sortedNews();
    const q = (state.adminSearch || '').toLowerCase();
    const filtered = list.filter(n => (n.title + ' ' + n.category).toLowerCase().includes(q));
    return `
      <div class="admin-toolbar">
        <div class="search-wrap" style="flex:1;max-width:340px">${ICON.search}
          <input class="form-control search-input" id="admin-news-search" type="search" placeholder="Buscar notícia..." value="${escapeHtml(state.adminSearch || '')}">
        </div>
        <button class="btn btn-primary-solid" id="btn-new-news">${ICON.plus} Nova Notícia</button>
      </div>
      <div class="admin-list">
        ${filtered.length ? filtered.map(n => `
          <div class="admin-item">
            ${safeUrl(n.cover) ? `<img src="${escapeHtml(safeUrl(n.cover))}" alt="">` : '<img src="" alt="" style="background:#333">' }
            <div class="admin-item-info">
              <strong>${escapeHtml(n.title)}</strong>
              <span>${escapeHtml(n.category)} • ${escapeHtml(n.date)}${n.featured !== false ? ' • Destaque na capa' : ''}</span>
            </div>
            <div class="admin-item-actions">
              <button class="btn btn-outline btn-sm" data-edit-news="${escapeHtml(n.id)}">${ICON.edit} Editar</button>
              <button class="btn btn-danger btn-sm" data-delete-news="${escapeHtml(n.id)}">${ICON.trash} Excluir</button>
            </div>
          </div>`).join('') : '<div class="empty-state">Nenhuma notícia encontrada.</div>'}
      </div>`;
  }

  /* ---------- Admin: formulário de notícia (upload por arquivo) ---------- */
  function renderNewsForm() {
    const editing = state.adminEditingId ? D.getNews().find(n => n.id === state.adminEditingId) : null;
    const form = state.adminForm || {
      title: editing ? editing.title : '',
      category: editing ? editing.category : 'Esportes',
      date: editing ? editing.date : todayBR(),
      excerpt: editing ? editing.excerpt : '',
      body: editing ? editing.body : '',
      cover: editing ? editing.cover : '',
      coverCaption: editing ? (editing.coverCaption || '') : '',
      featured: editing ? editing.featured !== false : true,
      inlineImages: editing && Array.isArray(editing.inlineImages) ? editing.inlineImages.slice() : []
    };
    state.adminForm = form;
    const cats = D.CATEGORIES.filter(c => c !== 'Todas');
    return `
      <div class="admin-toolbar">
        <h2 style="font-size:20px;font-weight:900">${editing ? 'Editar Notícia' : 'Nova Notícia'}</h2>
        <button class="btn btn-outline btn-sm" id="btn-cancel-news">Cancelar</button>
      </div>
      <form id="news-form">
        <div class="form-error" id="news-error"></div>
        <div class="form-success" id="news-success"></div>

        <div class="form-group">
          <label for="f-title">Título / Manchete <span class="req">*</span></label>
          <input class="form-control" id="f-title" name="title" required maxlength="160" placeholder="Ex: Equipe de Robótica vence torneio regional" value="${escapeHtml(form.title)}">
        </div>

        <div class="form-row">
          <div class="form-group">
            <label for="f-category">Categoria <span class="req">*</span></label>
            <select class="form-control" id="f-category" name="category">
              ${cats.map(c => `<option value="${escapeHtml(c)}" ${form.category === c ? 'selected' : ''}>${escapeHtml(c)}</option>`).join('')}
            </select>
          </div>
          <div class="form-group">
            <label for="f-date">Data <span class="req">*</span></label>
            <input class="form-control" id="f-date" name="date" required placeholder="DD/MM/AAAA" value="${escapeHtml(form.date)}">
          </div>
        </div>

        <div class="form-group">
          <label for="f-excerpt">Resumo (aparece nos cards e na capa) <span class="req">*</span></label>
          <textarea class="form-control" id="f-excerpt" name="excerpt" style="min-height:80px" required placeholder="Um resumo curto e convidativo da notícia...">${escapeHtml(form.excerpt)}</textarea>
        </div>

        <!-- FOTO DE CAPA: OBRIGATÓRIA, UPLOAD POR ARQUIVO -->
        <div class="form-group">
          <label>Foto de Capa / Destaque <span class="req">*</span> <span style="font-weight:500;color:var(--text-muted)">(obrigatória — envie um arquivo de imagem)</span></label>
          <div class="upload-box" id="cover-upload-box">
            <input type="file" id="cover-file" accept="image/*">
            ${ICON.upload}
            <strong>Clique para escolher a foto de capa ou arraste aqui</strong>
            <span>JPG, PNG ou WebP • a imagem é otimizada automaticamente</span>
          </div>
          <div class="upload-preview ${form.cover ? 'show' : ''}" id="cover-preview">
            <img id="cover-preview-img" src="${escapeHtml(safeUrl(form.cover))}" alt="Prévia da capa">
            <button type="button" class="remove-preview" id="cover-remove">Remover foto</button>
          </div>
          <div class="form-hint">Você também pode colar um link de imagem (opcional):</div>
          <input class="form-control" id="f-cover-url" type="url" placeholder="https://..." value="${form.cover && form.cover.startsWith('http') ? escapeHtml(form.cover) : ''}" style="margin-top:6px">
        </div>

        <div class="form-group">
          <label for="f-cover-caption">Legenda da capa (opcional)</label>
          <input class="form-control" id="f-cover-caption" placeholder="Ex: Alunos durante a apresentação..." value="${escapeHtml(form.coverCaption)}">
        </div>

        <div class="form-group">
          <label for="f-body">Texto completo da notícia <span class="req">*</span></label>
          <textarea class="form-control" id="f-body" name="body" style="min-height:200px" required placeholder="Escreva aqui a matéria completa...">${escapeHtml(form.body)}</textarea>
          <div class="form-hint">Dica: use <strong>&lt;p&gt;parágrafo&lt;/p&gt;</strong>, <strong>&lt;h2&gt;título&lt;/h2&gt;</strong>, <strong>&lt;ul&gt;&lt;li&gt;item&lt;/li&gt;&lt;/ul&gt;</strong> e <strong>&lt;strong&gt;negrito&lt;/strong&gt;</strong> para formatar. Ou escreva texto puro, sem tags.</div>
        </div>

        <!-- FOTOS OPCIONAIS DENTRO DO CORPO -->
        <div class="form-group">
          <label>Fotos dentro do texto <span style="font-weight:500;color:var(--text-muted)">(opcionais — pode publicar só com texto)</span></label>
          <div class="upload-box" id="inline-upload-box">
            <input type="file" id="inline-files" accept="image/*" multiple>
            ${ICON.upload}
            <strong>Clique para enviar fotos internas ou arraste aqui</strong>
            <span>Pode selecionar várias imagens de uma vez</span>
          </div>
          <div class="inline-images-list" id="inline-images-list"></div>
          <div class="form-hint">Após enviar, clique em <strong>Inserir no texto</strong> para colar a foto no ponto desejado do texto. Se não inserir manualmente, as fotos aparecem automaticamente no final da matéria.</div>
        </div>

        <div class="form-group" style="display:flex;align-items:center;gap:10px">
          <input type="checkbox" id="f-featured" ${form.featured ? 'checked' : ''}>
          <label for="f-featured" style="margin:0;font-weight:600">Exibir no carrossel de capa (destaque)</label>
        </div>

        <div style="display:flex;gap:10px;flex-wrap:wrap;margin-top:22px">
          <button class="btn btn-primary-solid" type="submit">${editing ? 'Salvar alterações' : 'Publicar notícia'}</button>
          <button class="btn btn-outline" type="button" id="btn-cancel-news-2">Cancelar</button>
        </div>
      </form>`;
  }

  /* ---------- Upload de imagem por arquivo (com compressão para caber no navegador) ---------- */
  function readImageFile(file, maxWidth, quality) {
    return new Promise((resolve, reject) => {
      if (!file || !file.type.startsWith('image/')) { reject(new Error('Arquivo não é uma imagem.')); return; }
      const reader = new FileReader();
      reader.onerror = () => reject(new Error('Falha ao ler o arquivo.'));
      reader.onload = () => {
        const img = new Image();
        img.onerror = () => reject(new Error('Imagem inválida.'));
        img.onload = () => {
          const scale = Math.min(1, maxWidth / img.width);
          const w = Math.round(img.width * scale);
          const h = Math.round(img.height * scale);
          const canvas = document.createElement('canvas');
          canvas.width = w; canvas.height = h;
          canvas.getContext('2d').drawImage(img, 0, 0, w, h);
          resolve(canvas.toDataURL('image/jpeg', quality || 0.8));
        };
        img.src = reader.result;
      };
      reader.readAsDataURL(file);
    });
  }

  function setupDropZone(boxId, inputId, handler) {
    const box = document.getElementById(boxId);
    const input = document.getElementById(inputId);
    if (!box || !input) return;
    box.addEventListener('click', () => input.click());
    input.addEventListener('change', e => { handler(e.target.files); input.value = ''; });
    ['dragenter', 'dragover'].forEach(ev => box.addEventListener(ev, e => { e.preventDefault(); box.classList.add('dragover'); }));
    ['dragleave', 'drop'].forEach(ev => box.addEventListener(ev, e => { e.preventDefault(); box.classList.remove('dragover'); }));
    box.addEventListener('drop', e => handler(e.dataTransfer.files));
  }

  function updateCoverPreview() {
    const f = state.adminForm;
    const box = document.getElementById('cover-preview');
    const img = document.getElementById('cover-preview-img');
    if (!box || !img) return;
    if (f.cover) { img.src = f.cover; box.classList.add('show'); }
    else { img.removeAttribute('src'); box.classList.remove('show'); }
  }

  function renderInlineThumbnails() {
    const list = document.getElementById('inline-images-list');
    if (!list) return;
    list.innerHTML = state.adminForm.inlineImages.map((im, i) => `
      <div class="inline-thumb">
        <img src="${escapeHtml(im.src)}" alt="Foto interna ${i + 1}">
        <button type="button" data-remove-inline="${i}" title="Remover foto">&times;</button>
        <button type="button" class="insert-tag" data-insert-inline="${i + 1}">Inserir no texto</button>
      </div>`).join('');
  }

  function insertMarker(num) {
    const body = document.getElementById('f-body');
    const marker = '[[foto:' + num + ']]\n';
    if (!body) return;
    const start = body.selectionStart != null ? body.selectionStart : body.value.length;
    const end = body.selectionEnd != null ? body.selectionEnd : start;
    body.value = body.value.slice(0, start) + marker + body.value.slice(end);
    body.focus();
    body.selectionStart = body.selectionEnd = start + marker.length;
    toast('Marcador inserido no texto!', 'success');
  }

  function bindNewsForm() {
    const f = state.adminForm;

    setupDropZone('cover-upload-box', 'cover-file', async files => {
      if (!files || !files[0]) return;
      const box = document.getElementById('cover-upload-box');
      box.classList.add('uploading');
      try {
        /* Envia para o Supabase Storage (URL pública compartilhada por todos) */
        f.cover = await D.uploadImage(files[0], 1500, 0.82);
        document.getElementById('f-cover-url').value = '';
        updateCoverPreview();
        toast('Foto de capa enviada para o banco!', 'success');
      } catch (err) { toast(err.message); }
      finally { box.classList.remove('uploading'); }
    });

    document.getElementById('cover-remove').addEventListener('click', () => {
      f.cover = '';
      document.getElementById('f-cover-url').value = '';
      updateCoverPreview();
    });

    document.getElementById('f-cover-url').addEventListener('input', e => {
      const v = e.target.value.trim();
      if (v) { f.cover = v; updateCoverPreview(); }
    });

    setupDropZone('inline-upload-box', 'inline-files', async files => {
      if (!files || !files.length) return;
      const box = document.getElementById('inline-upload-box');
      box.classList.add('uploading');
      let added = 0;
      for (const file of Array.from(files)) {
        try {
          f.inlineImages.push({ src: await D.uploadImage(file, 1200, 0.8), caption: '' });
          added++;
        } catch (err) { toast(err.message); }
      }
      box.classList.remove('uploading');
      if (added) { renderInlineThumbnails(); toast(added + ' foto(s) interna(s) enviada(s)!', 'success'); }
    });

    document.getElementById('inline-images-list').addEventListener('click', e => {
      const rem = e.target.closest('[data-remove-inline]');
      const ins = e.target.closest('[data-insert-inline]');
      if (rem) {
        f.inlineImages.splice(Number(rem.dataset.removeInline), 1);
        renderInlineThumbnails();
      } else if (ins) insertMarker(Number(ins.dataset.insertInline));
    });
    renderInlineThumbnails();

    document.getElementById('news-form').addEventListener('submit', async e => {
      e.preventDefault();
      const err = document.getElementById('news-error');
      const showErr = msg => { err.textContent = msg; err.classList.add('show'); };
      err.classList.remove('show');

      const title = document.getElementById('f-title').value.trim();
      const category = document.getElementById('f-category').value;
      const date = document.getElementById('f-date').value.trim();
      const excerpt = document.getElementById('f-excerpt').value.trim();
      const body = document.getElementById('f-body').value.trim();
      const cover = document.getElementById('f-cover-url').value.trim() || f.cover;
      const coverCaption = document.getElementById('f-cover-caption').value.trim();
      const featured = document.getElementById('f-featured').checked;

      if (!title || !excerpt || !body) { showErr('Preencha o título, o resumo e o texto da notícia.'); return; }
      if (!/^\d{2}\/\d{2}\/\d{4}$/.test(date)) { showErr('Use a data no formato DD/MM/AAAA.'); return; }
      /* REGRA: a foto de capa é obrigatória */
      if (!cover) { showErr('A foto de capa/destaque é obrigatória. Envie um arquivo de imagem antes de publicar.'); return; }

      const news = {
        id: state.adminEditingId || makeId('noticia'),
        title, category, date, excerpt, body, cover, coverCaption, featured,
        inlineImages: f.inlineImages.slice()
      };
      const all = D.getNews();
      const idx = all.findIndex(x => x.id === news.id);
      if (idx >= 0) all[idx] = news; else all.unshift(news);

      try {
        await D.setNews(all);
        state.adminEditingId = null;
        state.adminForm = null;
        renderAdminPanel();
        toast(editingLabel(idx >= 0) + ' no banco de dados!', 'success');
      } catch (error) {
        showErr('Não foi possível salvar no banco: ' + (error.message || 'tente novamente.'));
      }
    });

    const cancel = () => { state.adminEditingId = null; state.adminForm = null; renderAdminPanel(); };
    document.getElementById('btn-cancel-news').addEventListener('click', cancel);
    document.getElementById('btn-cancel-news-2').addEventListener('click', cancel);
  }

  function editingLabel(isEdit) { return isEdit ? 'Notícia atualizada' : 'Notícia publicada'; }

  /* ---------- Admin: Agenda ---------- */
  function renderAgendaAdmin() {
    const events = D.getEvents();
    return `
      <div class="admin-toolbar"><h2 style="font-size:20px;font-weight:900">Agenda Escolar</h2><button class="btn btn-primary-solid btn-sm" id="btn-new-event">${ICON.plus} Novo Evento</button></div>
      <div id="event-editor" style="display:none;margin-bottom:24px;padding:20px;border:1px solid var(--border);border-radius:12px">
        <form id="event-form">
          <div class="form-error" id="event-error"></div>
          <div class="form-row">
            <div class="form-group"><label>Dia *</label><input class="form-control" id="ev-day" maxlength="2" required placeholder="10"></div>
            <div class="form-group"><label>Mês *</label><input class="form-control" id="ev-month" maxlength="3" required placeholder="OUT"></div>
          </div>
          <div class="form-group"><label>Título *</label><input class="form-control" id="ev-title" required placeholder="Reunião Pedagógica"></div>
          <div class="form-group"><label>Descrição *</label><input class="form-control" id="ev-desc" required placeholder="Detalhes do compromisso"></div>
          <div class="form-group"><label>Horário</label><input class="form-control" id="ev-time" placeholder="14h00"></div>
          <button class="btn btn-primary-solid" type="submit">Salvar evento</button>
          <button class="btn btn-outline" type="button" id="ev-cancel">Cancelar</button>
        </form>
      </div>
      <div class="admin-list">
        ${events.length ? events.map(ev => `
          <div class="admin-item">
            <div class="agenda-date-box" style="flex:0 0 62px"><div class="agenda-day">${escapeHtml(ev.day)}</div><div class="agenda-month">${escapeHtml(ev.month)}</div></div>
            <div class="admin-item-info"><strong>${escapeHtml(ev.title)}</strong><span>${escapeHtml(ev.description)} ${ev.time ? '• ' + escapeHtml(ev.time) : ''}</span></div>
            <button class="btn btn-danger btn-sm" data-delete-event="${escapeHtml(ev.id)}">${ICON.trash} Excluir</button>
          </div>`).join('') : '<div class="empty-state">Nenhum evento cadastrado.</div>'}
      </div>`;
  }

  /* ---------- Admin: Vídeos ---------- */
  function renderVideosAdmin() {
    const videos = D.getVideos();
    return `
      <div class="admin-toolbar"><h2 style="font-size:20px;font-weight:900">Vídeos &amp; Transmissões</h2><button class="btn btn-primary-solid btn-sm" id="btn-new-video">${ICON.plus} Novo Vídeo</button></div>
      <div id="video-editor" style="display:none;margin-bottom:24px;padding:20px;border:1px solid var(--border);border-radius:12px">
        <form id="video-form">
          <div class="form-error" id="video-error"></div>
          <div class="form-group"><label>Título *</label><input class="form-control" id="vid-title" required placeholder="Título do vídeo"></div>
          <div class="form-group"><label>Link do vídeo (YouTube embed ou MP4) *</label><input class="form-control" id="vid-url" required placeholder="https://www.youtube.com/embed/..."></div>
          <div class="form-group"><label>Link da miniatura (opcional)</label><input class="form-control" id="vid-thumb" placeholder="https://..."></div>
          <button class="btn btn-primary-solid" type="submit">Salvar vídeo</button>
          <button class="btn btn-outline" type="button" id="vid-cancel">Cancelar</button>
        </form>
      </div>
      <div class="admin-list">
        ${videos.length ? videos.map(v => `
          <div class="admin-item">
            ${safeUrl(v.thumbnail) ? `<img src="${escapeHtml(safeUrl(v.thumbnail))}" alt="">` : '<div style="width:90px;height:60px;background:var(--bg-muted);border-radius:8px;flex:0 0 90px"></div>'}
            <div class="admin-item-info"><strong>${escapeHtml(v.title)}</strong><span>${escapeHtml(v.url)}</span></div>
            <button class="btn btn-danger btn-sm" data-delete-video="${escapeHtml(v.id)}">${ICON.trash} Excluir</button>
          </div>`).join('') : '<div class="empty-state">Nenhum vídeo cadastrado.</div>'}
      </div>`;
  }

  /* ---------- Admin: Configurações e backup ---------- */
  function renderConfigAdmin() {
    const cfg = D.getConfig();
    return `
      <h2 style="font-size:20px;font-weight:900;margin-bottom:18px">Configurações</h2>
      <form id="config-form" style="max-width:640px">
        <div class="form-success" id="config-success"></div>
        <div class="form-group"><label>E-mail para contato</label><input class="form-control" id="cfg-email" type="email" value="${escapeHtml(cfg.email)}"></div>
        <div class="form-group"><label>Link do Portal do Aluno</label><input class="form-control" id="cfg-portal" type="url" value="${escapeHtml(cfg.portalAlunoUrl)}"></div>
        <div class="form-group"><label>Link do Instagram</label>
          <input class="form-control" id="cfg-ig" type="url" placeholder="https://www.instagram.com/sesicaxiasnews/" value="${escapeHtml(cfg.instagramUrl || '')}">
        </div>
        <hr style="border:none;border-top:1px solid var(--border);margin:22px 0">
        <h3 style="font-size:16px;font-weight:800;margin-bottom:8px">Acesso ao Painel (Supabase Auth)</h3>
        <p class="form-hint" style="margin-bottom:12px">Administrador principal: <strong>${escapeHtml(cfg.adminEmail)}</strong>. Para alterar a senha da conta em que você está logado (<strong>${escapeHtml(D.getAdminEmail())}</strong>), digite a nova abaixo (mínimo 6 caracteres) e salve.</p>
        <div class="form-group"><label>Nova senha (deixe em branco para manter a atual)</label><input class="form-control" id="cfg-admin-pass" type="password" autocomplete="new-password" placeholder="Nova senha de acesso"></div>
        <button class="btn btn-primary-solid" type="submit">Salvar configurações</button>
      </form>
      <hr style="border:none;border-top:1px solid var(--border);margin:28px 0">
      <h3 style="font-size:16px;font-weight:800;margin-bottom:8px">Administradores do painel</h3>
      ${isMasterAdmin() ? `
        <p class="form-hint" style="margin-bottom:12px">Adicione mais pessoas com acesso para editar notícias, agenda, vídeos e imagens. Somente o administrador principal (<strong>${escapeHtml(cfg.adminEmail)}</strong>) pode adicionar ou remover contas.</p>
        <form id="admin-add-form" style="max-width:640px">
          <div class="form-success" id="admin-add-success"></div>
          <div class="form-error" id="admin-add-error"></div>
          <div class="form-group"><label>E-mail do novo administrador</label><input class="form-control" id="new-admin-email" type="email" placeholder="ex: redacao@sesi.org.br" required></div>
          <div class="form-group"><label>Senha inicial (mínimo 6 caracteres)</label><input class="form-control" id="new-admin-pass" type="password" autocomplete="new-password" minlength="6" required></div>
          <button class="btn btn-primary-solid" type="submit">Adicionar administrador</button>
        </form>
        <div id="admins-list" style="max-width:640px"></div>` : `
        <p class="form-hint">Você tem acesso editorial. Para adicionar ou remover administradores, entre com a conta principal <strong>${escapeHtml(cfg.adminEmail)}</strong>.</p>
        <div id="admins-list" style="max-width:640px"></div>`}
      <hr style="border:none;border-top:1px solid var(--border);margin:28px 0">
      <h3 style="font-size:16px;font-weight:800;margin-bottom:8px">Backup e restauração</h3>
      <p class="form-hint" style="margin-bottom:14px">As publicações ficam no banco Supabase e aparecem iguais para todos os visitantes. Você também pode exportar um backup JSON para guardar uma cópia local.</p>
      <div style="display:flex;gap:10px;flex-wrap:wrap">
        <button class="btn btn-outline btn-sm" id="btn-export">Exportar backup (.json)</button>
        <button class="btn btn-outline btn-sm" id="btn-import">Importar backup</button>
        <input type="file" id="import-file" accept="application/json" style="display:none">
        <button class="btn btn-danger btn-sm" id="btn-reset">Restaurar dados originais</button>
      </div>`;
  }

  /* ======================= EVENTOS GLOBAIS DE CLIQUE ======================= */

  document.addEventListener('click', e => {
    // Navegação
    const nav = e.target.closest('[data-nav]');
    if (nav) { e.preventDefault(); go(nav.dataset.nav); return; }

    // Abrir notícia
    const openNews = e.target.closest('[data-open-news]');
    if (openNews) { go('noticia/' + encodeURIComponent(openNews.dataset.openNews)); return; }

    // Abrir vídeo
    const openVideo = e.target.closest('[data-open-video]');
    if (openVideo) { openVideoModal(openVideo.dataset.openVideo); return; }

    // Carrossel da capa
    const heroBtn = e.target.closest('[data-hero]');
    if (heroBtn) {
      const total = featuredNews().length;
      state.heroIndex = heroBtn.dataset.hero === 'next' ? (state.heroIndex + 1) % total : (state.heroIndex - 1 + total) % total;
      renderHome();
      return;
    }
    const heroDot = e.target.closest('[data-hero-dot]');
    if (heroDot) { state.heroIndex = Number(heroDot.dataset.heroDot); renderHome(); return; }

    // Filtro de categoria
    const cat = e.target.closest('[data-category]');
    if (cat) { state.category = cat.dataset.category; renderHome(); return; }

    // Compartilhamento
    const share = e.target.closest('[data-share]');
    if (share) {
      const url = location.href;
      const title = document.querySelector('.article-title')?.textContent || document.title;
      const kind = share.dataset.share;
      if (kind === 'whatsapp') window.open('https://wa.me/?text=' + encodeURIComponent(title + ' ' + url), '_blank', 'noopener');
      else if (kind === 'facebook') window.open('https://www.facebook.com/sharer/sharer.php?u=' + encodeURIComponent(url), '_blank', 'noopener');
      else if (navigator.clipboard) navigator.clipboard.writeText(url).then(() => toast('Link copiado!', 'success'));
      return;
    }

    // Ações do painel Admin
    if (e.target.closest('#btn-new-news')) { state.adminEditingId = ''; state.adminForm = null; renderAdminPanel(); return; }
    const editNews = e.target.closest('[data-edit-news]');
    if (editNews) { state.adminEditingId = editNews.dataset.editNews; state.adminForm = null; renderAdminPanel(); return; }
    const delNews = e.target.closest('[data-delete-news]');
    if (delNews && confirm('Excluir esta notícia? Esta ação não pode ser desfeita.')) {
      D.setNews(D.getNews().filter(n => n.id !== delNews.dataset.deleteNews))
        .then(() => { renderAdminPanel(); toast('Notícia excluída do banco.'); })
        .catch(err => toast(err.message || 'Erro ao excluir notícia.'));
      return;
    }
    const adminTab = e.target.closest('[data-admin-tab]');
    if (adminTab) { state.adminTab = adminTab.dataset.adminTab; state.adminEditingId = null; state.adminForm = null; renderAdminPanel(); return; }
    const removeAdminBtn = e.target.closest('[data-remove-admin]');
    if (removeAdminBtn && confirm('Remover o acesso de ' + removeAdminBtn.dataset.removeAdmin + ' ao painel?')) {
      D.removeAdmin(removeAdminBtn.dataset.removeAdmin)
        .then(() => { loadAdmins(); toast('Administrador removido.'); })
        .catch(err => toast(err.message || 'Erro ao remover administrador.'));
      return;
    }

    if (e.target.closest('#btn-new-event')) { document.getElementById('event-editor').style.display = 'block'; return; }
    if (e.target.closest('#ev-cancel')) { document.getElementById('event-editor').style.display = 'none'; return; }
    const delEvent = e.target.closest('[data-delete-event]');
    if (delEvent) {
      D.setEvents(D.getEvents().filter(x => x.id !== delEvent.dataset.deleteEvent))
        .then(() => { renderAdminPanel(); toast('Evento excluído do banco.'); })
        .catch(err => toast(err.message || 'Erro ao excluir evento.'));
      return;
    }

    if (e.target.closest('#btn-new-video')) { document.getElementById('video-editor').style.display = 'block'; return; }
    if (e.target.closest('#vid-cancel')) { document.getElementById('video-editor').style.display = 'none'; return; }
    const delVideo = e.target.closest('[data-delete-video]');
    if (delVideo) {
      D.setVideos(D.getVideos().filter(x => x.id !== delVideo.dataset.deleteVideo))
        .then(() => { renderAdminPanel(); toast('Vídeo excluído do banco.'); })
        .catch(err => toast(err.message || 'Erro ao excluir vídeo.'));
      return;
    }

    // Backup
    if (e.target.closest('#btn-export')) {
      const data = { news: D.getNews(), events: D.getEvents(), videos: D.getVideos(), config: D.getConfig() };
      const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = 'sesi-caxias-news-backup-' + todayBR().replace(/\//g, '-') + '.json';
      a.click();
      URL.revokeObjectURL(a.href);
      toast('Backup exportado!', 'success');
      return;
    }
    if (e.target.closest('#btn-import')) { document.getElementById('import-file').click(); return; }
    if (e.target.closest('#btn-reset') && confirm('Restaurar todos os dados originais? Suas alterações serão perdidas.')) {
      D.resetAll().then(() => { renderAdminPanel(); toast('Dados originais restaurados no banco.', 'success'); })
        .catch(err => toast(err.message || 'Erro ao restaurar dados.'));
      return;
    }
  });

  /* Submissões delegates (formulários criados dinamicamente) */
  document.addEventListener('submit', e => {
    if (e.target.id === 'event-form') {
      e.preventDefault();
      const ev = {
        id: makeId('ev'),
        day: document.getElementById('ev-day').value.trim().slice(0, 2),
        month: document.getElementById('ev-month').value.trim().toUpperCase().slice(0, 3),
        title: document.getElementById('ev-title').value.trim(),
        description: document.getElementById('ev-desc').value.trim(),
        time: document.getElementById('ev-time').value.trim()
      };
      const list = D.getEvents(); list.push(ev);
      D.setEvents(list).then(() => { renderAdminPanel(); toast('Evento salvo no banco!', 'success'); })
        .catch(err => toast(err.message || 'Erro ao salvar evento.'));
    } else if (e.target.id === 'video-form') {
      e.preventDefault();
      const url = document.getElementById('vid-url').value.trim();
      if (!/^(https?:\/\/)/i.test(url)) return;
      const v = {
        id: makeId('vid'),
        title: document.getElementById('vid-title').value.trim(),
        url,
        thumbnail: document.getElementById('vid-thumb').value.trim()
      };
      const list = D.getVideos(); list.unshift(v);
      D.setVideos(list).then(() => { renderAdminPanel(); toast('Vídeo salvo no banco!', 'success'); })
        .catch(err => toast(err.message || 'Erro ao salvar vídeo.'));
    } else if (e.target.id === 'config-form') {
      e.preventDefault();
      const newPass = document.getElementById('cfg-admin-pass').value;
      if (newPass && newPass.length < 6) { toast('A nova senha deve ter pelo menos 6 caracteres.'); return; }
      const cfg = {
        email: document.getElementById('cfg-email').value.trim(),
        portalAlunoUrl: document.getElementById('cfg-portal').value.trim(),
        instagramUrl: document.getElementById('cfg-ig').value.trim(),
        adminEmail: D.getConfig().adminEmail
      };
      (async () => {
        try {
          await D.setConfig(cfg);
          if (newPass) await D.updatePassword(newPass);
          document.getElementById('cfg-admin-pass').value = '';
          const ok = document.getElementById('config-success');
          ok.textContent = 'Configurações salvas no banco de dados!'; ok.classList.add('show');
          toast('Configurações salvas no banco!', 'success');
        } catch (err) { toast(err.message || 'Erro ao salvar configurações.'); }
      })();
    } else if (e.target.id === 'admin-add-form') {
      e.preventDefault();
      const email = document.getElementById('new-admin-email').value.trim();
      const pass = document.getElementById('new-admin-pass').value;
      const err = document.getElementById('admin-add-error');
      const ok = document.getElementById('admin-add-success');
      const btn = e.target.querySelector('[type="submit"]');
      err.classList.remove('show'); ok.classList.remove('show');
      if (pass.length < 6) { err.textContent = 'A senha deve ter no mínimo 6 caracteres.'; err.classList.add('show'); return; }
      btn.disabled = true; btn.textContent = 'Adicionando...';
      (async () => {
        try {
          await D.addAdmin(email, pass);
          e.target.reset();
          ok.textContent = `Administrador ${email} criado! Ele já pode entrar no painel com este e-mail e senha.`;
          ok.classList.add('show');
          toast('Novo administrador adicionado!', 'success');
          await loadAdmins();
        } catch (error) {
          err.textContent = error.message || 'Não foi possível adicionar o administrador.';
          err.classList.add('show');
        } finally { btn.disabled = false; btn.textContent = 'Adicionar administrador'; }
      })();
    }
  });

  document.addEventListener('input', e => {
    if (e.target.id === 'admin-news-search') {
      state.adminSearch = e.target.value;
      const pos = e.target.selectionStart;
      renderAdminPanel();
      const again = document.getElementById('admin-news-search');
      if (again) { again.focus(); again.setSelectionRange(pos, pos); }
    }
  });

  document.addEventListener('change', e => {
    if (e.target.id === 'import-file' && e.target.files[0]) {
      const reader = new FileReader();
      reader.onload = () => {
        try {
          const data = JSON.parse(reader.result);
          if (data.news) D.setNews(data.news);
          if (data.events) D.setEvents(data.events);
          if (data.videos) D.setVideos(data.videos);
          if (data.config) D.setConfig(data.config);
          renderAdminPanel();
          toast('Backup importado e sincronizado com o banco!', 'success');
        } catch (err) { toast('Arquivo de backup inválido.'); }
      };
      reader.readAsText(e.target.files[0]);
      e.target.value = '';
    }
  });

  document.addEventListener('keydown', e => {
    if (e.key === 'Enter' || e.key === ' ') {
      const card = e.target.closest('[data-open-news], [data-open-video]');
      if (card && e.target === card) { e.preventDefault(); card.click(); }
    }
    if (e.key === 'Escape') closeModal();
  });

  modalBackdrop.addEventListener('click', e => { if (e.target === modalBackdrop) closeModal(); });
  document.getElementById('modal-close').addEventListener('click', closeModal);

  /* ======================= 6. TEMA, MENU MOBILE E INICIALIZAÇÃO ======================= */

  function updateThemeUI() {
    const isDark = document.documentElement.classList.contains('dark');
    const icon = isDark ? ICON.sun : ICON.moon;
    const label = isDark ? 'Claro' : 'Escuro';
    ['theme-icon', 'theme-icon-mobile'].forEach(id => { const el = document.getElementById(id); if (el) el.innerHTML = icon; });
    ['theme-label', 'theme-label-mobile'].forEach(id => { const el = document.getElementById(id); if (el) el.textContent = label; });
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', isDark ? '#111111' : '#f3f4f6');
  }

  function toggleTheme() {
    const isDark = document.documentElement.classList.toggle('dark');
    localStorage.setItem(D.KEYS.theme, isDark ? 'dark' : 'light');
    updateThemeUI();
  }

  function closeMobileMenu() {
    document.getElementById('mobile-menu').classList.remove('open');
    document.getElementById('hamburger').setAttribute('aria-expanded', 'false');
  }

  document.getElementById('hamburger').addEventListener('click', () => {
    const menu = document.getElementById('mobile-menu');
    const open = menu.classList.toggle('open');
    document.getElementById('hamburger').setAttribute('aria-expanded', String(open));
  });
  document.getElementById('theme-toggle').addEventListener('click', toggleTheme);
  document.getElementById('theme-toggle-mobile').addEventListener('click', toggleTheme);
  document.getElementById('brand-link').addEventListener('click', e => { e.preventDefault(); go('inicio'); });
  document.getElementById('footer-year').textContent = new Date().getFullYear();

  /* Atualiza título e metatags para cada página (ajuda buscadores e IAs) */
  function updateSEO() {
    const route = parseRoute();
    const base = 'https://sesi-caxias-news.vercel.app/';
    const canonical = document.querySelector('link[rel="canonical"]');
    const ogUrl = document.querySelector('meta[property="og:url"]');
    const ogTitle = document.querySelector('meta[property="og:title"]');
    const ogDesc = document.querySelector('meta[property="og:description"]');
    const ogImage = document.querySelector('meta[property="og:image"]');
    const desc = document.querySelector('meta[name="description"]');
    let title = 'SESI CAXIAS NEWS - Jornal Escolar do SESI Caxias';
    let description = 'Notícias, agenda, vídeos e comunicados do SESI Caxias. Escola que informa, alunos que crescem.';
    let url = base;
    let image = 'https://images.unsplash.com/photo-1574629810360-7efbbe195018?auto=format&fit=crop&q=80&w=1200';

    if (route.view === 'noticia') {
      const n = D.getNews().find(x => x.id === route.id);
      if (n) {
        title = n.title + ' - SESI CAXIAS NEWS';
        description = (n.excerpt || '').slice(0, 155);
        url = base + '#/noticia/' + encodeURIComponent(n.id);
        image = n.cover && n.cover.startsWith('http') ? n.cover : image;
      }
    } else if (route.view === 'agenda') {
      title = 'Agenda Escolar - SESI CAXIAS NEWS';
      description = 'Calendário de eventos, avaliações e atividades do SESI Caxias.';
      url = base + '#/agenda';
    } else if (route.view === 'videos') {
      title = 'Vídeos & Transmissões - SESI CAXIAS NEWS';
      description = 'Vídeos e transmissões do SESI Caxias News.';
      url = base + '#/videos';
    } else if (route.view === 'admin') {
      title = 'Área Administrativa - SESI CAXIAS NEWS';
      url = base + '#/admin';
    }

    document.title = title;
    if (canonical) canonical.href = url;
    if (ogUrl) ogUrl.content = url;
    if (ogTitle) ogTitle.content = title;
    if (ogDesc) ogDesc.content = description;
    if (ogImage) ogImage.content = image;
    if (desc) desc.content = description;
  }

  const originalRender = render;
  render = function () { originalRender(); updateSEO(); };

  window.addEventListener('hashchange', render);
  updateThemeUI();

  /* Carrega os dados do Supabase antes da primeira renderização */
  async function init() {
    await D.loadAll();
    state.loggedIn = D.isLoggedIn();
    updateThemeUI();
    render();
  }
  init();
})();
