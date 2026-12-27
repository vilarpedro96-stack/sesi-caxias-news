/* ==========================================================================
   SESI CAXIAS NEWS - Schema SQL do Supabase (referência / reaplicação)
   Projeto: ivpxcsoqvtuhuxfdplzf (região sa-east-1)
   Execute no SQL Editor do Supabase se precisar recriar o banco.
   ========================================================================== */

create table if not exists public.news (
  id text primary key,
  title text not null,
  category text not null,
  date text not null,
  excerpt text not null,
  cover text not null,
  cover_caption text not null default '',
  body text not null,
  inline_images jsonb not null default '[]'::jsonb,
  featured boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.events (
  id text primary key,
  day text not null,
  month text not null,
  title text not null,
  description text not null,
  time text not null default '',
  created_at timestamptz not null default now()
);

create table if not exists public.videos (
  id text primary key,
  title text not null,
  url text not null,
  thumbnail text not null default '',
  created_at timestamptz not null default now()
);

create table if not exists public.site_config (
  id integer primary key default 1 check (id = 1),
  email text not null default 'sesicaxiasnews@hotmail.com',
  portal_aluno_url text not null default '',
  instagram_url text not null default 'https://www.instagram.com/sesicaxiasnews/',
  admin_email text not null default 'admin@sesi.org.br',
  updated_at timestamptz not null default now()
);

-- RLS: leitura pública, escrita apenas para administradores autenticados
alter table public.news enable row level security;
alter table public.events enable row level security;
alter table public.videos enable row level security;
alter table public.site_config enable row level security;

drop policy if exists "Leitura publica de noticias" on public.news;
create policy "Leitura publica de noticias" on public.news for select to anon, authenticated using (true);
drop policy if exists "Leitura publica de eventos" on public.events;
create policy "Leitura publica de eventos" on public.events for select to anon, authenticated using (true);
drop policy if exists "Leitura publica de videos" on public.videos;
create policy "Leitura publica de videos" on public.videos for select to anon, authenticated using (true);
drop policy if exists "Leitura publica de config" on public.site_config;
create policy "Leitura publica de config" on public.site_config for select to anon, authenticated using (true);

drop policy if exists "Admin gerencia noticias" on public.news;
create policy "Admin gerencia noticias" on public.news for all to authenticated using (true) with check (true);
drop policy if exists "Admin gerencia eventos" on public.events;
create policy "Admin gerencia eventos" on public.events for all to authenticated using (true) with check (true);
drop policy if exists "Admin gerencia videos" on public.videos;
create policy "Admin gerencia videos" on public.videos for all to authenticated using (true) with check (true);
drop policy if exists "Admin gerencia config" on public.site_config;
create policy "Admin gerencia config" on public.site_config for all to authenticated using (true) with check (true);

-- Bucket público para fotos enviadas pelo Painel Admin
insert into storage.buckets (id, name, public) values ('media', 'media', true)
on conflict (id) do update set public = true;

drop policy if exists "Leitura publica de imagens" on storage.objects;
create policy "Leitura publica de imagens" on storage.objects for select to anon, authenticated using (bucket_id = 'media');
drop policy if exists "Admin envia imagens" on storage.objects;
create policy "Admin envia imagens" on storage.objects for insert to authenticated with check (bucket_id = 'media');
drop policy if exists "Admin atualiza imagens" on storage.objects;
create policy "Admin atualiza imagens" on storage.objects for update to authenticated using (bucket_id = 'media');
drop policy if exists "Admin remove imagens" on storage.objects;
create policy "Admin remove imagens" on storage.objects for delete to authenticated using (bucket_id = 'media');

-- Configurações iniciais
insert into public.site_config (id, email, portal_aluno_url, instagram_url, admin_email)
values (1, 'sesicaxiasnews@hotmail.com',
        'https://www.firjansenaisesi.com.br/FrameHTML/Web/App/Edu/PortalEducacional/login/',
        'https://www.instagram.com/sesicaxiasnews/', 'admin@sesi.org.br')
on conflict (id) do nothing;
