/* ==========================================================================
   SESI CAXIAS NEWS - CLIENTE SUPABASE (REST + AUTH + STORAGE)
   --------------------------------------------------------------------------
   Comunicação direta com a API do Supabase, sem dependências externas:
     - Leitura pública de notícias, agenda, vídeos e configurações
     - Login do administrador (Supabase Auth, e-mail + senha)
     - Envio de imagens para o bucket público "media"
     - Gravação protegida por RLS (somente com token do admin)
   ========================================================================== */

window.SESI_CLOUD = (function () {
  'use strict';

  const cfg = window.SESI_SUPABASE;
  const SESSION_KEY = 'sesi-admin-session-v1';

  /* Sessão do administrador guardada no navegador (token JWT) */
  let session = null;
  try { session = JSON.parse(localStorage.getItem(SESSION_KEY) || 'null'); } catch (e) { session = null; }

  function isEnabled() {
    return !!(cfg && cfg.url && cfg.key && cfg.url.startsWith('https://'));
  }

  function token() {
    if (!session || !session.access_token) return '';
    // Renova automaticamente se faltar menos de 5 minutos para expirar
    if (session.expires_at && Date.now() > session.expires_at - 5 * 60 * 1000 && session.refresh_token) {
      refreshSession().catch(() => {});
    }
    return session.access_token;
  }

  function isLoggedIn() { return !!(session && session.access_token); }
  function getAdminEmail() { return session && session.user ? session.user.email : ''; }

  function saveSession(data) {
    session = data;
    if (data && data.access_token) {
      data.expires_at = Date.now() + (data.expires_in || 3600) * 1000;
      localStorage.setItem(SESSION_KEY, JSON.stringify(data));
    } else {
      localStorage.removeItem(SESSION_KEY);
    }
  }

  /* Cabeçalhos padrão: chave pública + token do admin (quando logado) */
  function headers(extra) {
    return Object.assign({
      apikey: cfg.key,
      Authorization: 'Bearer ' + (token() || cfg.key)
    }, extra || {});
  }

  async function request(path, options) {
    if (!isEnabled()) throw new Error('Supabase não configurado.');
    const res = await fetch(cfg.url + path, Object.assign({}, options, {
      headers: headers((options && options.headers) || {})
    }));
    if (!res.ok) {
      let msg = 'Erro ' + res.status + ' ao acessar o banco de dados.';
      try {
        const body = await res.json();
        if (body.message || body.error_description || body.msg) msg = body.message || body.error_description || body.msg;
      } catch (e) {}
      throw new Error(msg);
    }
    if (res.status === 204) return null;
    return res.json();
  }

  /* ---------- Leitura / escrita nas tabelas (PostgREST) ---------- */
  function select(table, query) {
    return request('/rest/v1/' + table + '?' + (query || 'select=*'));
  }
  function upsert(table, rows, onConflict) {
    return request('/rest/v1/' + table + '?on_conflict=' + (onConflict || 'id'), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Prefer: 'resolution=merge-duplicates,return=representation' },
      body: JSON.stringify(Array.isArray(rows) ? rows : [rows])
    });
  }
  function remove(table, id) {
    return request('/rest/v1/' + table + '?id=eq.' + encodeURIComponent(id), { method: 'DELETE' });
  }

  /* ---------- Autenticação do administrador ---------- */
  async function login(email, password) {
    const res = await fetch(cfg.url + '/auth/v1/token?grant_type=password', {
      method: 'POST',
      headers: { apikey: cfg.key, 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: email.trim().toLowerCase(), password })
    });
    const data = await res.json();
    if (!res.ok || !data.access_token) {
      throw new Error('E-mail ou senha incorretos.');
    }
    saveSession(data);
    return data;
  }

  async function refreshSession() {
    if (!session || !session.refresh_token) throw new Error('Sessão expirada.');
    const res = await fetch(cfg.url + '/auth/v1/token?grant_type=refresh_token', {
      method: 'POST',
      headers: { apikey: cfg.key, 'Content-Type': 'application/json' },
      body: JSON.stringify({ refresh_token: session.refresh_token })
    });
    const data = await res.json();
    if (!res.ok || !data.access_token) { saveSession(null); throw new Error('Sessão expirada.'); }
    saveSession(data);
    return data;
  }

  async function logout() {
    try {
      await fetch(cfg.url + '/auth/v1/logout', {
        method: 'POST',
        headers: { apikey: cfg.key, Authorization: 'Bearer ' + (token() || cfg.key) }
      });
    } catch (e) {}
    saveSession(null);
  }

  async function updatePassword(newPassword) {
    const res = await fetch(cfg.url + '/auth/v1/user', {
      method: 'PUT',
      headers: { apikey: cfg.key, Authorization: 'Bearer ' + token(), 'Content-Type': 'application/json' },
      body: JSON.stringify({ password: newPassword })
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.message || data.error_description || 'Não foi possível alterar a senha.');
    return data;
  }

  /* ---------- Gestão de administradores (RPC protegida no banco) ----------
     Somente o e-mail principal (site_config.admin_email) pode chamar estas
     funções; a checagem é feita no próprio banco, nunca no navegador. */
  async function rpc(fn, args) {
    return request('/rest/v1/rpc/' + encodeURIComponent(fn), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(args || {})
    });
  }
  function listAdmins() { return rpc('admin_list'); }
  function addAdmin(email, password) { return rpc('admin_add', { p_email: email, p_password: password }); }
  function removeAdmin(email) { return rpc('admin_remove', { p_email: email }); }

  /* ---------- Upload de imagem para o Storage público ---------- */
  function fileToJpegBlob(file, maxWidth, quality) {
    return new Promise((resolve, reject) => {
      if (!file || !file.type.startsWith('image/')) { reject(new Error('Arquivo não é uma imagem.')); return; }
      const reader = new FileReader();
      reader.onerror = () => reject(new Error('Falha ao ler o arquivo.'));
      reader.onload = () => {
        const img = new Image();
        img.onerror = () => reject(new Error('Imagem inválida.'));
        img.onload = () => {
          const scale = Math.min(1, (maxWidth || 1500) / img.width);
          const w = Math.round(img.width * scale);
          const h = Math.round(img.height * scale);
          const canvas = document.createElement('canvas');
          canvas.width = w; canvas.height = h;
          canvas.getContext('2d').drawImage(img, 0, 0, w, h);
          canvas.toBlob(blob => blob ? resolve(blob) : reject(new Error('Falha ao otimizar imagem.')), 'image/jpeg', quality || 0.82);
        };
        img.src = reader.result;
      };
      reader.readAsDataURL(file);
    });
  }

  async function uploadImage(file, maxWidth, quality) {
    if (!isLoggedIn()) throw new Error('Faça login no painel para enviar imagens.');
    const blob = await fileToJpegBlob(file, maxWidth, quality);
    const safeName = Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 8) + '.jpg';
    const path = 'noticias/' + safeName;
    const res = await fetch(cfg.url + '/storage/v1/object/' + cfg.storageBucket + '/' + path, {
      method: 'POST',
      headers: headers({ 'Content-Type': 'image/jpeg', 'x-upsert': 'true' }),
      body: blob
    });
    if (!res.ok) {
      let msg = 'Não foi possível enviar a imagem (' + res.status + ').';
      try { const b = await res.json(); if (b.message) msg = b.message; } catch (e) {}
      throw new Error(msg);
    }
    return cfg.url + '/storage/v1/object/public/' + cfg.storageBucket + '/' + path;
  }

  return {
    isEnabled, isLoggedIn, getAdminEmail, token,
    select, upsert, remove,
    login, logout, refreshSession, updatePassword,
    listAdmins, addAdmin, removeAdmin,
    fileToJpegBlob, uploadImage
  };
})();
