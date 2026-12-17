-- =====================================================================
-- Al Qasra — Supabase setup (run once in Supabase → SQL Editor → Run)
--
-- Creates the tables the site and the /admin panel use, the security
-- rules (anyone can read, only the admin can write), the "media" storage
-- bucket for uploaded images, and the activity log with its triggers.
--
-- Safe to run again: every statement is idempotent.
-- The site's current products, gallery and texts are imported from the
-- admin panel (Dashboard → "Import current site data"), not from here.
-- =====================================================================

-- ---------------------------------------------------------------------
-- Admin identity: the single admin account's email in Supabase Auth.
-- The login form maps the username "admin" to this email.
-- ---------------------------------------------------------------------
create or replace function public.is_admin()
returns boolean
language sql
stable
as $$
  select coalesce(auth.jwt() ->> 'email', '') = 'alqasra.luxehome@gmail.com';
$$;

-- updated_at helper
create or replace function public.touch_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- ---------------------------------------------------------------------
-- Tables
-- ---------------------------------------------------------------------
create table if not exists public.categories (
  id          text primary key,
  name_en     text not null,
  name_ar     text not null,
  image       text not null default '',
  subtypes    jsonb not null default '[]'::jsonb,   -- [{ "en": "Indoor", "ar": "داخلي" }]
  sort_order  integer not null default 0,
  visible     boolean not null default true,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

create table if not exists public.products (
  id           text primary key,                    -- URL slug: /products/<id>
  category_id  text not null references public.categories(id) on update cascade on delete restrict,
  name_en      text not null,
  name_ar      text not null,
  subtype_en   text,
  subtype_ar   text,
  material_en  text not null default '',
  material_ar  text not null default '',
  size_en      text not null default '',
  size_ar      text not null default '',
  images       text[] not null default '{}',        -- ordered; the first one is the cover
  tags         jsonb not null default '[]'::jsonb,  -- [{ "en": "sofa", "ar": "كنبة" }]
  is_new       boolean not null default false,
  visible      boolean not null default true,
  sort_order   integer not null default 0,
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now()
);
create index if not exists products_category_sort_idx on public.products (category_id, sort_order);
create index if not exists products_sort_idx on public.products (sort_order);

create table if not exists public.gallery_albums (
  id          text primary key,
  name_en     text not null,
  name_ar     text not null,
  images      text[] not null default '{}',
  sort_order  integer not null default 0,
  visible     boolean not null default true,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

-- Any image slot on the site (hero, shop photo, about photo, ...), by key.
create table if not exists public.site_images (
  key         text primary key,
  url         text not null,
  updated_at  timestamptz not null default now()
);

-- Text overrides: key is the path in src/i18n/translations.ts, e.g. "hero.title".
create table if not exists public.site_content (
  key         text not null,
  lang        text not null check (lang in ('en', 'ar')),
  value       text not null,
  updated_at  timestamptz not null default now(),
  primary key (key, lang)
);

-- Settings as JSON values: "contact", "home_sections", "seeded".
create table if not exists public.site_settings (
  key         text primary key,
  value       jsonb not null,
  updated_at  timestamptz not null default now()
);

create table if not exists public.activity_log (
  id          bigint generated always as identity primary key,
  created_at  timestamptz not null default now(),
  actor       text,
  action      text not null,          -- insert | update | delete | upload | login | import | reorder
  entity      text not null,          -- table or area name
  entity_id   text,
  summary     text,
  old_data    jsonb,
  new_data    jsonb
);
create index if not exists activity_log_created_idx on public.activity_log (created_at desc);
create index if not exists activity_log_entity_idx on public.activity_log (entity, created_at desc);

-- updated_at triggers
do $$
declare t text;
begin
  foreach t in array array['categories','products','gallery_albums','site_images','site_content','site_settings'] loop
    execute format('drop trigger if exists %I_touch on public.%I', t, t);
    execute format('create trigger %I_touch before update on public.%I for each row execute function public.touch_updated_at()', t, t);
  end loop;
end $$;

-- ---------------------------------------------------------------------
-- Activity log: every insert/update/delete on the content tables is
-- recorded by the database itself, with the old and new row.
-- ---------------------------------------------------------------------
create or replace function public.log_activity()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  rec jsonb;
  old_j jsonb := case when tg_op in ('UPDATE','DELETE') then to_jsonb(old) else null end;
  new_j jsonb := case when tg_op in ('INSERT','UPDATE') then to_jsonb(new) else null end;
  eid text;
  label text;
begin
  -- Skip updates that change nothing but updated_at / sort_order noise from bulk reorders
  if tg_op = 'UPDATE' and (old_j - 'updated_at') = (new_j - 'updated_at') then
    return new;
  end if;
  if tg_op = 'UPDATE' and current_setting('alqasra.reorder', true) = 'on' then
    return new;
  end if;

  rec := coalesce(new_j, old_j);
  eid := coalesce(rec ->> 'id', rec ->> 'key');
  if tg_table_name = 'site_content' then
    eid := (rec ->> 'key') || ' [' || (rec ->> 'lang') || ']';
  end if;
  label := coalesce(rec ->> 'name_ar', rec ->> 'name_en', eid);

  insert into public.activity_log (actor, action, entity, entity_id, summary, old_data, new_data)
  values (auth.jwt() ->> 'email', lower(tg_op), tg_table_name, eid, label, old_j, new_j);

  return coalesce(new, old);
end;
$$;

do $$
declare t text;
begin
  foreach t in array array['categories','products','gallery_albums','site_images','site_content','site_settings'] loop
    execute format('drop trigger if exists %I_log on public.%I', t, t);
    execute format('create trigger %I_log after insert or update or delete on public.%I for each row execute function public.log_activity()', t, t);
  end loop;
end $$;

-- Reorder many rows at once, logged as a single entry.
create or replace function public.reorder_rows(p_table text, p_ids text[])
returns void
language plpgsql
security definer
set search_path = public
as $$
declare i integer;
begin
  if not public.is_admin() then
    raise exception 'not allowed';
  end if;
  if p_table not in ('categories','products','gallery_albums') then
    raise exception 'bad table';
  end if;
  perform set_config('alqasra.reorder', 'on', true);
  for i in 1 .. coalesce(array_length(p_ids, 1), 0) loop
    execute format('update public.%I set sort_order = $1 where id = $2', p_table) using i, p_ids[i];
  end loop;
  perform set_config('alqasra.reorder', 'off', true);
  insert into public.activity_log (actor, action, entity, summary, new_data)
  values (auth.jwt() ->> 'email', 'reorder', p_table, 'Reordered ' || coalesce(array_length(p_ids, 1), 0) || ' items', to_jsonb(p_ids));
end;
$$;

-- ---------------------------------------------------------------------
-- Row Level Security: public read, admin-only write.
-- ---------------------------------------------------------------------
do $$
declare t text;
begin
  foreach t in array array['categories','products','gallery_albums','site_images','site_content','site_settings'] loop
    execute format('alter table public.%I enable row level security', t);
    execute format('drop policy if exists "public read" on public.%I', t);
    execute format('create policy "public read" on public.%I for select using (true)', t);
    execute format('drop policy if exists "admin write" on public.%I', t);
    execute format('create policy "admin write" on public.%I for all to authenticated using (public.is_admin()) with check (public.is_admin())', t);
  end loop;
end $$;

alter table public.activity_log enable row level security;
drop policy if exists "admin read log" on public.activity_log;
create policy "admin read log" on public.activity_log for select to authenticated using (public.is_admin());
drop policy if exists "admin add log" on public.activity_log;
create policy "admin add log" on public.activity_log for insert to authenticated with check (public.is_admin());

grant execute on function public.reorder_rows(text, text[]) to authenticated;

-- ---------------------------------------------------------------------
-- Storage: public "media" bucket; only the admin can upload/replace/delete.
-- Files are organised as products/, site/, gallery/, categories/.
-- ---------------------------------------------------------------------
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('media', 'media', true, 10485760, array['image/jpeg','image/png','image/webp','image/gif','image/avif','image/svg+xml'])
on conflict (id) do update set public = true,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "media public read" on storage.objects;
create policy "media public read" on storage.objects for select using (bucket_id = 'media');
drop policy if exists "media admin insert" on storage.objects;
create policy "media admin insert" on storage.objects for insert to authenticated with check (bucket_id = 'media' and public.is_admin());
drop policy if exists "media admin update" on storage.objects;
create policy "media admin update" on storage.objects for update to authenticated using (bucket_id = 'media' and public.is_admin());
drop policy if exists "media admin delete" on storage.objects;
create policy "media admin delete" on storage.objects for delete to authenticated using (bucket_id = 'media' and public.is_admin());
