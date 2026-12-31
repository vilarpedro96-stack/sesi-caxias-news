/* ==========================================================================
   SESI CAXIAS NEWS - DADOS EDITÁVEIS + SINCRONIZAÇÃO COM SUPABASE
   --------------------------------------------------------------------------
   AQUI você edita os textos iniciais (CONFIG, CATEGORIES, SEED_NEWS...).
   Em produção, os dados vêm do banco Supabase e ficam iguais para todos
   os visitantes; o localStorage serve como cópia de segurança offline.
   Depois de editar este arquivo, recarregue a página.
   ========================================================================== */

window.SESI_DATA = (function () {
  'use strict';

  const C = window.SESI_CLOUD;

  /* ---------- Configurações padrão do site ---------- */
  const CONFIG = {
    siteName: 'SESI CAXIAS NEWS',
    tagline: 'ESCOLA QUE INFORMA',
    slogan: '"Escola que informa, Alunos que crescem"',
    email: 'sesicaxiasnews@hotmail.com',
    instagramUrl: 'https://www.instagram.com/sesicaxiasnews/',
    portalAlunoUrl: 'https://www.firjansenaisesi.com.br/FrameHTML/Web/App/Edu/PortalEducacional/login/',
    adminEmail: 'admin@sesi.org.br'
  };

  /* ---------- Categorias de notícias ---------- */
  const CATEGORIES = ['Todas', 'Tecnologia', 'Esportes', 'Eventos', 'Cultura', 'Comunicado'];

  /* ---------- Notícia inicial (também gravada no Supabase) ---------- */
  const SEED_NEWS = [
    {
      id: 'interclasse-2026',
      title: 'Interclasse 2026 termina com muita disputa e clima de Copa',
      category: 'Esportes',
      date: '27/08/2026',
      excerpt: 'Interclasse 2026 foi disputadíssimo e movimentou a escola por 4 dias',
      cover: 'https://images.unsplash.com/photo-1574629810360-7efbbe195018?auto=format&fit=crop&q=80&w=1400',
      coverCaption: '',
      body: `<p>O interclasse deste ano terminou, e deu o que falar. Do dia 24 ao dia 27 de agosto a escola virou outra coisa: quadra cheia, gente gritando de todo lado, cartaz, bandeira. Quem passou por perto naqueles dias sabe do que estou falando.</p>

<h2>Como foi cada dia</h2>
<p>Tudo começou no dia 24/08, com a cerimônia de abertura logo de manhã. Depois disso já teve jogo: foi o dia do Fundamental 1 em quadra, e apesar da idade os pequenos não ficaram devendo nada em vontade de ganhar. Teve também bastante clima de disputa mesmo entre os pequenos, com direito a comemoração exagerada a cada gol e um ou outro choro de quem perdeu.</p>
<p>Nos dias 26 e 27/08 chegou a vez do Fundamental 2, e aí a coisa esquentou de verdade. Os jogos ficaram mais equilibrados, mais disputados, e deu pra ver que ninguém queria perder pra turma vizinha de jeito nenhum.</p>

<h2>A ideia das seleções</h2>
<p>Esse ano teve uma novidade que deixou tudo mais divertido: cada turma do Fundamental 2 virou uma "seleção" de futebol, tipo uma Copa do Mundo entre as salas. Ficou assim:</p>
<ul>
<li>601: Austrália</li>
<li>602: Senegal</li>
<li>701: Colômbia</li>
<li>702: Suíça</li>
<li>801: EUA</li>
<li>802: Argentina</li>
<li>901: Uruguai</li>
<li>902: Alemanha</li>
</ul>
<p>Teve turma que caprichou geral no clima e apareceu com bandeira, camisa combinando, grito de guerra ensaiado, e teve até quem contasse com patrocínio. A arquibancada mais parecia um mini mundial mesmo.</p>

<h2>Rivalidade sim, mas sem perder o clima</h2>
<p>Teve bola na trave, empate no último minuto, gente reclamando de pênalti não marcado, o clássico climão que todo campeonato tem. Mas passado o sufoco do jogo, o clima voltava ao normal rapidinho: time perdedor cumprimentando o vencedor, torcida de um lado aplaudindo jogada boa do outro. A disputa foi grande, mas ninguém saiu de lá de mal com ninguém.</p>

<h2>Ficou a vontade de repetir</h2>
<p>Passada a poeira, fica claro que valeu a pena: teve gol bonito, virada de última hora, um ou outro choro de time eliminado e muita risada também. Já dá pra sentir que ano que vem a rivalidade vai ser ainda maior.</p>
<p>Que o próximo interclasse venha com ainda mais disputa, mais torcida e mais histórias pra contar.</p>`,
      inlineImages: [],
      featured: true
    }
  ];

  const SEED_EVENTS = [];  // Agenda vazia até o início do ano letivo
  const SEED_VIDEOS = [];  // Vídeos limpos

  /* ---------- Chaves locais (cópia offline) ---------- */
  const KEYS = {
    news: 'sesi-news-data-v2',
    events: 'sesi-events-data-v2',
    videos: 'sesi-videos-data-v2',
    config: 'sesi-config-data-v2',
    theme: 'sesi-theme',
    session: 'sesi-admin-session'
  };

  function load(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : JSON.parse(JSON.stringify(fallback));
    } catch (e) { return JSON.parse(JSON.stringify(fallback)); }
  }
  function save(key, value) {
    try { localStorage.setItem(key, JSON.stringify(value)); return true; }
    catch (e) { console.warn('Armazenamento local cheio:', e); return false; }
  }

  /* ---------- Cache em memória (sincronizado com o Supabase) ---------- */
  const cache = { news: null, events: null, videos: null, config: null };
  const lastSynced = { news: null, events: null, videos: null };
  let cloudOnline = false;

  /* Conversão snake_case (banco) -> camelCase (site) */
  function rowToNews(r) {
    return {
      id: r.id, title: r.title, category: r.category, date: r.date,
      excerpt: r.excerpt, cover: r.cover, coverCaption: r.cover_caption || '',
      body: r.body, inlineImages: r.inline_images || [], featured: r.featured !== false
    };
  }
  function newsToRow(n) {
    return {
      id: n.id, title: n.title, category: n.category, date: n.date,
      excerpt: n.excerpt, cover: n.cover, cover_caption: n.coverCaption || '',
      body: n.body, inline_images: n.inlineImages || [], featured: n.featured !== false,
      updated_at: new Date().toISOString()
    };
  }

  /* Carrega tudo do banco ao abrir o site (com fallback para cópia local) */
  async function loadAll() {
    if (!C.isEnabled()) return false;
    try {
      const [news, events, videos, configs] = await Promise.all([
        C.select('news', 'select=*&order=created_at.desc'),
        C.select('events', 'select=*&order=created_at.asc'),
        C.select('videos', 'select=*&order=created_at.desc'),
        C.select('site_config', 'select=*&id=eq.1')
      ]);
      cache.news = news.map(rowToNews);
      cache.events = events;
      cache.videos = videos;
      cache.config = configs[0] || {};
      lastSynced.news = cache.news.slice();
      lastSynced.events = cache.events.slice();
      lastSynced.videos = cache.videos.slice();
      cloudOnline = true;
      save(KEYS.news, cache.news);
      save(KEYS.events, cache.events);
      save(KEYS.videos, cache.videos);
      return true;
    } catch (e) {
      console.warn('Supabase indisponível; usando cópia local:', e.message);
      cloudOnline = false;
      return false;
    }
  }

  /* Sincroniza uma lista (upsert dos itens atuais + exclusão dos removidos) */
  async function syncList(table, list, previous, toRow) {
    if (!cloudOnline || !C.isLoggedIn()) return false;
    if (list.length) await C.upsert(table, list.map(toRow));
    const currentIds = new Set(list.map(x => x.id));
    if (previous) {
      for (const old of previous) {
        if (!currentIds.has(old.id)) await C.remove(table, old.id);
      }
    }
    return true;
  }

  /* Getters síncronos usados pela interface */
  function getNews() { return cache.news !== null ? cache.news : load(KEYS.news, SEED_NEWS); }
  function getEvents() { return cache.events !== null ? cache.events : load(KEYS.events, SEED_EVENTS); }
  function getVideos() { return cache.videos !== null ? cache.videos : load(KEYS.videos, SEED_VIDEOS); }
  function getConfig() {
    const c = cache.config || load(KEYS.config, {});
    const merged = Object.assign({}, CONFIG, c);
    merged.instagramUrl = c.instagram_url || CONFIG.instagramUrl;
    merged.portalAlunoUrl = c.portal_aluno_url || CONFIG.portalAlunoUrl;
    /* E-mail do administrador principal vem do banco; não é o usuário logado */
    merged.adminEmail = c.admin_email || CONFIG.adminEmail;
    merged.adminPassword = ''; // senha gerenciada pelo Supabase Auth
    return merged;
  }

  /* Setters assíncronos: gravam no Supabase e mantêm cópia local */
  async function setNews(v) {
    cache.news = v;
    save(KEYS.news, v);
    try {
      await syncList('news', v, lastSynced.news, newsToRow);
      lastSynced.news = v.slice();
      return true;
    } catch (e) { console.error('Erro ao salvar notícia no Supabase:', e); throw e; }
  }
  async function setEvents(v) {
    cache.events = v;
    save(KEYS.events, v);
    try {
      await syncList('events', v, lastSynced.events, x => x);
      lastSynced.events = v.slice();
      return true;
    } catch (e) { console.error('Erro ao salvar agenda no Supabase:', e); throw e; }
  }
  async function setVideos(v) {
    cache.videos = v;
    save(KEYS.videos, v);
    try {
      await syncList('videos', v, lastSynced.videos, x => x);
      lastSynced.videos = v.slice();
      return true;
    } catch (e) { console.error('Erro ao salvar vídeo no Supabase:', e); throw e; }
  }
  async function setConfig(cfg) {
    const merged = Object.assign({}, getConfig(), cfg);
    cache.config = {
      id: 1,
      email: merged.email,
      portal_aluno_url: merged.portalAlunoUrl,
      instagram_url: merged.instagramUrl,
      admin_email: merged.adminEmail,
      updated_at: new Date().toISOString()
    };
    save(KEYS.config, Object.assign({}, CONFIG, cfg));
    if (cloudOnline && C.isLoggedIn()) await C.upsert('site_config', cache.config, 'id');
    return true;
  }

  /* Restaura os dados originais (apaga do Supabase e da cópia local) */
  async function resetAll() {
    if (cloudOnline && C.isLoggedIn()) {
      await Promise.all(['news', 'events', 'videos'].map(table =>
        C.select(table, 'select=id').then(rows => Promise.all(rows.map(r => C.remove(table, r.id))))
      ));
      await C.upsert('news', SEED_NEWS.map(newsToRow));
    }
    cache.news = JSON.parse(JSON.stringify(SEED_NEWS));
    cache.events = JSON.parse(JSON.stringify(SEED_EVENTS));
    cache.videos = JSON.parse(JSON.stringify(SEED_VIDEOS));
    cache.config = null;
    lastSynced.news = cache.news.slice();
    lastSynced.events = [];
    lastSynced.videos = [];
    save(KEYS.news, cache.news); save(KEYS.events, cache.events); save(KEYS.videos, cache.videos);
  }

  return {
    CONFIG, CATEGORIES, SEED_NEWS, SEED_EVENTS, SEED_VIDEOS, KEYS,
    loadAll, isCloudOnline: () => cloudOnline,
    getNews, setNews, getEvents, setEvents, getVideos, setVideos,
    getConfig, setConfig, resetAll, load, save,
    login: C.login, logout: C.logout, isLoggedIn: C.isLoggedIn,
    getAdminEmail: C.getAdminEmail, updatePassword: C.updatePassword,
    listAdmins: C.listAdmins, addAdmin: C.addAdmin, removeAdmin: C.removeAdmin,
    uploadImage: D_uploadImage
  };

  /* Envia imagem para o Supabase Storage; se estiver offline, usa data URL local */
  async function D_uploadImage(file, maxWidth, quality) {
    if (cloudOnline && C.isLoggedIn()) return C.uploadImage(file, maxWidth, quality);
    const blob = await C.fileToJpegBlob(file, maxWidth, quality);
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result);
      reader.onerror = () => reject(new Error('Falha ao ler imagem.'));
      reader.readAsDataURL(blob);
    });
  }
})();
