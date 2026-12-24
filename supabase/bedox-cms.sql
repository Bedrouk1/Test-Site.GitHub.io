-- BEDOX CMS schema. Run once in the Supabase SQL Editor.
create extension if not exists pgcrypto;

create table if not exists public.bedox_projects (
 id uuid primary key default gen_random_uuid(), title text not null, slug text unique not null,
 summary text not null default '', description text not null default '', cover_url text,
 category text not null default 'Software', status text not null default 'In development',
 featured boolean not null default false, published boolean not null default false,
 created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create table if not exists public.bedox_posts (
 id uuid primary key default gen_random_uuid(), title text not null, slug text unique not null,
 excerpt text not null default '', content text not null default '', cover_url text,
 category text not null default 'Article', published boolean not null default false,
 created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create table if not exists public.bedox_services (
 id uuid primary key default gen_random_uuid(), title text not null, summary text not null default '',
 icon text not null default '✳', sort_order integer not null default 0,
 published boolean not null default true, created_at timestamptz not null default now(),
 updated_at timestamptz not null default now()
);
create table if not exists public.bedox_messages (
 id uuid primary key default gen_random_uuid(), name text not null, email text not null,
 topic text not null default '', message text not null, status text not null default 'new',
 created_at timestamptz not null default now()
);

create or replace function public.bedox_is_admin()
returns boolean language sql stable security invoker
set search_path = '' as $$
 select coalesce((auth.jwt()->'app_metadata'->>'role') = 'admin', false);
$$;

alter table public.bedox_projects enable row level security;
alter table public.bedox_posts enable row level security;
alter table public.bedox_services enable row level security;
alter table public.bedox_messages enable row level security;

grant select on public.bedox_projects, public.bedox_posts, public.bedox_services to anon, authenticated;
grant insert, update, delete on public.bedox_projects, public.bedox_posts, public.bedox_services to authenticated;
grant insert on public.bedox_messages to anon, authenticated;
grant select, update, delete on public.bedox_messages to authenticated;

drop policy if exists "public reads published projects" on public.bedox_projects;
create policy "public reads published projects" on public.bedox_projects for select to anon, authenticated using (published or public.bedox_is_admin());
drop policy if exists "admins manage projects" on public.bedox_projects;
create policy "admins manage projects" on public.bedox_projects for all to authenticated using (public.bedox_is_admin()) with check (public.bedox_is_admin());


drop policy if exists "public reads published posts" on public.bedox_posts;
create policy "public reads published posts" on public.bedox_posts for select to anon, authenticated using (published or public.bedox_is_admin());
drop policy if exists "admins manage posts" on public.bedox_posts;
create policy "admins manage posts" on public.bedox_posts for all to authenticated using (public.bedox_is_admin()) with check (public.bedox_is_admin());

drop policy if exists "public reads published services" on public.bedox_services;
create policy "public reads published services" on public.bedox_services for select to anon, authenticated using (published or public.bedox_is_admin());
drop policy if exists "admins manage services" on public.bedox_services;
create policy "admins manage services" on public.bedox_services for all to authenticated using (public.bedox_is_admin()) with check (public.bedox_is_admin());

drop policy if exists "public submits contact messages" on public.bedox_messages;
create policy "public submits contact messages" on public.bedox_messages for insert to anon, authenticated with check (char_length(name) between 1 and 120 and char_length(email) between 3 and 254 and char_length(message) between 1 and 10000);
drop policy if exists "admins read contact messages" on public.bedox_messages;
create policy "admins read contact messages" on public.bedox_messages for select to authenticated using (public.bedox_is_admin());
drop policy if exists "admins update contact messages" on public.bedox_messages;
create policy "admins update contact messages" on public.bedox_messages for update to authenticated using (public.bedox_is_admin()) with check (public.bedox_is_admin());
drop policy if exists "admins delete contact messages" on public.bedox_messages;
create policy "admins delete contact messages" on public.bedox_messages for delete to authenticated using (public.bedox_is_admin());

-- Public media bucket. Only admins can upload, replace or remove assets.
insert into storage.buckets (id, name, public) values ('bedox-media','bedox-media',true)
on conflict (id) do update set public = true;
drop policy if exists "Public can view Bedox media" on storage.objects;
create policy "Public can view Bedox media" on storage.objects for select to anon, authenticated using (bucket_id = 'bedox-media');
drop policy if exists "Bedox admins upload media" on storage.objects;
create policy "Bedox admins upload media" on storage.objects for insert to authenticated with check (bucket_id = 'bedox-media' and public.bedox_is_admin());
drop policy if exists "Bedox admins update media" on storage.objects;
create policy "Bedox admins update media" on storage.objects for update to authenticated using (bucket_id = 'bedox-media' and public.bedox_is_admin()) with check (bucket_id = 'bedox-media' and public.bedox_is_admin());
drop policy if exists "Bedox admins delete media" on storage.objects;
create policy "Bedox admins delete media" on storage.objects for delete to authenticated using (bucket_id = 'bedox-media' and public.bedox_is_admin());

-- Global website settings (JSON values allow theme, contact, SEO and feature flags).
create table if not exists public.bedox_settings (
 key text primary key check (char_length(key) between 1 and 120),
 value jsonb not null default '{}'::jsonb,
 updated_at timestamptz not null default now()
);
alter table public.bedox_settings enable row level security;
revoke all on public.bedox_settings from anon, authenticated;
grant select, insert, update, delete on public.bedox_settings to authenticated;
drop policy if exists "admins manage settings" on public.bedox_settings;
create policy "admins manage settings" on public.bedox_settings for all to authenticated using (public.bedox_is_admin()) with check (public.bedox_is_admin());

-- Keep modification timestamps accurate when CMS records are edited.
create or replace function public.bedox_set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists bedox_projects_set_updated_at on public.bedox_projects;
create trigger bedox_projects_set_updated_at
before update on public.bedox_projects
for each row execute function public.bedox_set_updated_at();

drop trigger if exists bedox_posts_set_updated_at on public.bedox_posts;
create trigger bedox_posts_set_updated_at
before update on public.bedox_posts
for each row execute function public.bedox_set_updated_at();

drop trigger if exists bedox_services_set_updated_at on public.bedox_services;
create trigger bedox_services_set_updated_at
before update on public.bedox_services
for each row execute function public.bedox_set_updated_at();

drop trigger if exists bedox_settings_set_updated_at on public.bedox_settings;
create trigger bedox_settings_set_updated_at
before update on public.bedox_settings
for each row execute function public.bedox_set_updated_at();
