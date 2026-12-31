# SESI CAXIAS NEWS — Portal Escolar

Jornal escolar do SESI Caxias em **HTML + CSS + JavaScript puro** (sem build), com backend no **Supabase**, hospedagem na **Vercel**, repositório no **GitHub**, favicon e SEO preparado para Google, Bing/Edge e buscadores de IA.

- Site: https://sesi-caxias-news.vercel.app/
- GitHub: https://github.com/vilarpedro96-stack/sesi-caxias-news
- Supabase: `ivpxcsoqvtuhuxfdplzf` (região `sa-east-1`)
- Painel Admin: `https://sesi-caxias-news.vercel.app/#/admin`

## Como funciona o backend

- `js/config.js`: URL e chave **pública** do Supabase (segurança feita por RLS no banco, nunca coloque a `service_role` no site).
- `js/cloud.js`: cliente REST (Select/Upsert/Delete), Supabase Auth (login do admin) e Supabase Storage (upload das fotos no bucket público `media`).
- `js/data.js`: dados iniciais (`CONFIG`, `CATEGORIES`, `SEED_NEWS`, `SEED_EVENTS`, `SEED_VIDEOS`) + sincronização com o banco. O `localStorage` é apenas cópia offline; **o banco é a fonte da verdade** e todos os visitantes veem o mesmo conteúdo.
- `js/app.js`: rotas (`#/`, `#/noticia/<id>`, `#/agenda`, `#/videos`, `#/admin`), renderização, painel e metatags dinâmicas por página.
- `supabase/schema.sql`: schema completo (tabelas `news`, `events`, `videos`, `site_config`, RLS e bucket `media`) para recriar o banco se necessário.

> **Importante (plano gratuito do Supabase):** projetos inativos são pausados automaticamente. Se o site parar de carregar dados do banco, reative o projeto no painel do Supabase (ou peço para reativar por MCP). Enquanto estiver pausado, o site continua abrindo com a cópia local de segurança.

## Credenciais do painel

- E-mail: `admin@sesi.org.br`
- Senha inicial: `sesi2026`
- Alterar senha: **Área Admin → Configurações → Nova senha** (Supabase Auth, mínimo 6 caracteres).
- **Adicionar/remover administradores:** **Área Admin → Configurações → Administradores do painel**. Só a conta principal (`admin@sesi.org.br`, definida em `site_config.admin_email`) pode criar ou remover contas; os novos administradores entram com e-mail e senha próprios e podem editar notícias, agenda, vídeos e imagens. A validação de permissão é feita por RPCs `SECURITY DEFINER` no banco (`admin_list`, `admin_add`, `admin_remove`), não no navegador.

## Como adicionar uma notícia nova

1. Abra **Área Admin** no menu e entre com as credenciais acima.
2. Clique em **Nova Notícia**.
3. Preencha título, categoria, data, resumo e texto completo.
4. **Foto de capa (obrigatória):** escolha ou arraste a imagem. Ela é enviada para o Storage (`media/noticias/...`) e a URL pública é gravada no banco. Não é possível publicar sem capa.
5. **Fotos dentro do texto (opcionais):** envie uma ou mais imagens e clique em **Inserir no texto** no ponto desejado (marcador `[[foto:N]]`), ou deixe que apareçam no fim da matéria, ou publique só com texto.
6. Clique em **Publicar notícia** — a gravação acontece no Supabase.

## Organização dos arquivos

```
index.html                          -> head SEO, favicon, estrutura e carga dos scripts
robots.txt                          -> libera Google/Bing/bots de IA + sitemap
sitemap.xml                         -> URLs do site
llms.txt                            -> resumo e links para buscadores de IA
manifest.webmanifest                -> ícone/APP
assets/favicon.svg                  -> favicon (logo circular laranja)
sesi-caxias-news-8f3a91c2e7b4.txt   -> chave IndexNow na raiz
css/style.css                       -> cores/tema, base e cabeçalho
css/sections.css                    -> capa, notícias, agenda, acesso rápido, vídeos, rodapé
css/views.css                       -> páginas internas, formulários e painel admin
css/responsive.css                  -> tablet e celular
js/config.js                        -> URL/chave pública do Supabase
js/cloud.js                         -> REST + Auth + Storage
js/data.js                          -> textos iniciais e sincronização com o banco
js/app.js                           -> rotas, filtros, busca e painel
supabase/schema.sql                 -> SQL do banco (referência)
```

## Publicação (ordem correta)

1. **Supabase**: criar projeto, executar `supabase/schema.sql`, criar usuário admin em Authentication → Users, verificar bucket `media` público.
2. **GitHub**: repositório `vilarpedro96-stack/sesi-caxias-news` (público) com todos os arquivos na branch `main`.
3. **Vercel**: projeto `sesi-caxias-news` importado do GitHub, **Framework Preset = Other** (sem build), env vars `SUPABASE_URL`, `SUPABASE_PUBLISHABLE_KEY`, `SUPABASE_STORAGE_BUCKET`, deploy de `main` → `https://sesi-caxias-news.vercel.app/`.
4. **Favicon + SEO**: `assets/favicon.svg` no `<head>`, `robots.txt`, `sitemap.xml`, metatags OG/Twitter/JSON-LD e `<meta name="google-site-verification">`.
5. **Indexação**: Google Search Console (propriedade verificada por metatag, sitemap enviado e processado), IndexNow enviado com sucesso (Bing/Edge/Copilot), robots liberando `GPTBot`, `ChatGPT-User`, `ClaudeBot`, `PerplexityBot`, `Bingbot`. Para ver o site no Bing Webmaster Tools, faça login com a conta Google em https://www.bing.com/webmasters/ e importe a propriedade do Search Console.

## Backup

**Área Admin → Configurações → Exportar backup (.json)** baixa todas as notícias (com URLs das imagens no Storage). Use **Importar backup** para restaurar e sincronizar com o banco.
