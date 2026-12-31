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

/* ==========================================================================
   Gestão de administradores (aba Configurações do painel)
   Requer pgcrypto (já habilitado no Supabase) e que o chamador seja o
   e-mail principal definido em site_config.admin_email.
   ========================================================================== */

create or replace function public.admin_require_master()
returns text
language plpgsql
security definer
set search_path = public, auth, extensions
as $$
declare
  v_caller text;
  v_master text;
begin
  select lower(email) into v_caller from auth.users where id = auth.uid();
  select lower(admin_email) into v_master from public.site_config order by id limit 1;
  if v_caller is null or v_caller is distinct from v_master then
    raise exception 'Somente o administrador principal pode gerenciar administradores.';
  end if;
  return v_caller;
end;
$$;

create or replace function public.admin_list()
returns table (id uuid, email text, created_at timestamptz)
language plpgsql
security definer
set search_path = public, auth, extensions
as $$
begin
  perform public.admin_require_master();
  return query select u.id, u.email::text, u.created_at from auth.users u
               where u.email is not null order by u.created_at asc;
end;
$$;

create or replace function public.admin_add(p_email text, p_password text)
returns jsonb
language plpgsql
security definer
set search_path = public, auth, extensions
as $$
declare
  v_email text := lower(trim(coalesce(p_email, '')));
  v_id uuid := gen_random_uuid();
begin
  perform public.admin_require_master();
  if v_email !~ '^[^@[:space:]]+@[^@[:space:]]+\.[^@[:space:]]+$' then
    raise exception 'Informe um e-mail válido.';
  end if;
  if length(coalesce(p_password, '')) < 6 then
    raise exception 'A senha deve ter no mínimo 6 caracteres.';
  end if;
  if exists (select 1 from auth.users where lower(email) = v_email) then
    raise exception 'Este e-mail já tem acesso ao painel.';
  end if;

  insert into auth.users (
    instance_id, id, aud, role, email, encrypted_password,
    email_confirmed_at, confirmation_token, recovery_token,
    email_change_token_new, email_change, email_change_token_current,
    raw_app_meta_data, raw_user_meta_data,
    created_at, updated_at, is_sso_user, is_anonymous
  ) values (
    '00000000-0000-0000-0000-000000000000', v_id, 'authenticated', 'authenticated',
    v_email, extensions.crypt(p_password, extensions.gen_salt('bf')),
    now(), '', '', '', '', '',
    '{"provider":"email","providers":["email"]}'::jsonb, '{}'::jsonb,
    now(), now(), false, false
  );

  insert into auth.identities (
    id, user_id, provider_id, provider, identity_data, last_sign_in_at, created_at, updated_at
  ) values (
    gen_random_uuid(), v_id, v_email, 'email',
    jsonb_build_object('sub', v_id::text, 'email', v_email),
    now(), now(), now()
  );

  return jsonb_build_object('id', v_id, 'email', v_email);
end;
$$;

create or replace function public.admin_remove(p_email text)
returns jsonb
language plpgsql
security definer
set search_path = public, auth, extensions
as $$
declare
  v_email text := lower(trim(coalesce(p_email, '')));
  v_master text;
begin
  perform public.admin_require_master();
  select lower(admin_email) into v_master from public.site_config order by id limit 1;
  if v_email = v_master then
    raise exception 'O administrador principal não pode ser removido.';
  end if;
  delete from auth.identities where lower(provider_id) = v_email and provider = 'email';
  delete from auth.users where lower(email) = v_email;
  return jsonb_build_object('removed', v_email);
end;
$$;

revoke all on function public.admin_require_master() from public, anon, authenticated;
revoke all on function public.admin_list() from public, anon;
revoke all on function public.admin_add(text, text) from public, anon;
revoke all on function public.admin_remove(text) from public, anon;
grant execute on function public.admin_list() to authenticated;
grant execute on function public.admin_add(text, text) to authenticated;
grant execute on function public.admin_remove(text) to authenticated;
