-- Tapfolio PostgreSQL Schema, RLS Policies, RPCs, and Storage Buckets
-- Run this inside your Supabase SQL Editor or via `supabase db push`.

create extension if not exists "pgcrypto";

-- 1. Profiles (1:1 with auth.users)
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  username text unique not null,
  full_name text not null default '',
  professional_title text not null default '',
  location text not null default '',
  bio text not null default '',
  contact_email text not null default '',
  avatar_url text,
  resume_url text,
  theme text not null default 'navy' check (theme in ('navy', 'porcelain', 'carbon')),
  skills text[] not null default '{}',
  social_links jsonb not null default '[]'::jsonb,
  is_published boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint username_format check (username ~ '^[a-z0-9][a-z0-9-]{1,38}[a-z0-9]$')
);

create index if not exists profiles_username_idx on public.profiles (username);

-- 2. Projects
create table if not exists public.projects (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  title text not null,
  category text not null default '',
  year text not null default '',
  description text not null default '',
  outcome text not null default '',
  project_url text not null default '',
  image_url text,
  tags text[] not null default '{}',
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists projects_user_id_idx on public.projects (user_id, sort_order);

-- 3. Physical NFC Cards
create table if not exists public.nfc_cards (
  id uuid primary key default gen_random_uuid(),
  card_uid text unique not null,
  user_id uuid references public.profiles(id) on delete set null,
  card_edition text not null default 'signature' check (card_edition in ('student', 'signature')),
  label text not null default 'UniLinked Card',
  status text not null default 'unassigned' check (status in ('unassigned', 'active', 'disabled')),
  tap_count integer not null default 0,
  paired_at timestamptz,
  last_tapped_at timestamptz,
  created_at timestamptz not null default now(),
  constraint card_uid_format check (card_uid ~ '^[A-Z0-9-]{4,32}$')
);

create index if not exists nfc_cards_user_id_idx on public.nfc_cards (user_id);
create index if not exists nfc_cards_uid_idx on public.nfc_cards (card_uid);

-- 4. Updated_at trigger helper
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists profiles_updated_at on public.profiles;
create trigger profiles_updated_at
  before update on public.profiles
  for each row execute function public.set_updated_at();

drop trigger if exists projects_updated_at on public.projects;
create trigger projects_updated_at
  before update on public.projects
  for each row execute function public.set_updated_at();

-- 5. Automatically create a profile row when a new user signs up
-- Also pairs an unassigned physical NFC card if card_uid is passed in user_metadata
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  requested_username text;
  clean_username text;
  fallback_username text;
  requested_card_uid text;
  v_card_id uuid;
begin
  requested_username := lower(coalesce(new.raw_user_meta_data->>'username', ''));
  clean_username := regexp_replace(requested_username, '[^a-z0-9-]', '', 'g');
  fallback_username := 'tap-' || substr(replace(new.id::text, '-', ''), 1, 10);

  if length(clean_username) < 3 or clean_username !~ '^[a-z0-9][a-z0-9-]{1,38}[a-z0-9]$' then
    clean_username := fallback_username;
  end if;

  if exists (select 1 from public.profiles where username = clean_username) then
    clean_username := left(clean_username, 28) || '-' || substr(replace(new.id::text, '-', ''), 1, 6);
  end if;

  requested_card_uid := upper(trim(coalesce(new.raw_user_meta_data->>'card_uid', '')));
  if requested_card_uid <> '' then
    select id into v_card_id
    from public.nfc_cards
    where card_uid = requested_card_uid
      and user_id is null
      and status = 'unassigned'
    limit 1;
  end if;

  insert into public.profiles (id, username, full_name, contact_email, is_published)
  values (
    new.id,
    clean_username,
    coalesce(new.raw_user_meta_data->>'full_name', ''),
    coalesce(new.email, ''),
    (v_card_id is not null)
  )
  on conflict (id) do nothing;

  if v_card_id is not null then
    update public.nfc_cards
    set user_id = new.id,
        status = 'active',
        paired_at = now()
    where id = v_card_id;

    update public.profiles
    set is_published = true
    where id = new.id;
  end if;

  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- 6. Row Level Security
alter table public.profiles enable row level security;
alter table public.projects enable row level security;
alter table public.nfc_cards enable row level security;

-- Profiles RLS
drop policy if exists "Public can view published profiles" on public.profiles;
create policy "Public can view published profiles"
  on public.profiles for select
  using (is_published = true or auth.uid() = id);

drop policy if exists "Users can insert own profile" on public.profiles;
create policy "Users can insert own profile"
  on public.profiles for insert
  with check (auth.uid() = id);

drop policy if exists "Users can update own profile" on public.profiles;
create policy "Users can update own profile"
  on public.profiles for update
  using (auth.uid() = id)
  with check (auth.uid() = id);

drop policy if exists "Users can delete own profile" on public.profiles;
create policy "Users can delete own profile"
  on public.profiles for delete
  using (auth.uid() = id);

-- Projects RLS
drop policy if exists "Public can view projects of published profiles" on public.projects;
create policy "Public can view projects of published profiles"
  on public.projects for select
  using (
    auth.uid() = user_id
    or exists (
      select 1 from public.profiles p
      where p.id = projects.user_id and p.is_published = true
    )
  );

drop policy if exists "Users can insert own projects" on public.projects;
create policy "Users can insert own projects"
  on public.projects for insert
  with check (auth.uid() = user_id);

drop policy if exists "Users can update own projects" on public.projects;
create policy "Users can update own projects"
  on public.projects for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

drop policy if exists "Users can delete own projects" on public.projects;
create policy "Users can delete own projects"
  on public.projects for delete
  using (auth.uid() = user_id);

-- NFC Cards RLS (users can view/update/unpair only their own assigned cards)
drop policy if exists "Users can view own nfc cards" on public.nfc_cards;
create policy "Users can view own nfc cards"
  on public.nfc_cards for select
  using (auth.uid() = user_id);

drop policy if exists "Users can update own nfc cards" on public.nfc_cards;
create policy "Users can update own nfc cards"
  on public.nfc_cards for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id or user_id is null);

-- 7. Secure RPCs for NFC Card Pairing & Public Tap Resolution
create or replace function public.pair_nfc_card(
  p_card_uid text,
  p_edition text default 'signature',
  p_label text default 'Primary NFC Card'
)
returns public.nfc_cards
language plpgsql
security definer
set search_path = public
as $$
declare
  v_uid text;
  v_user_id uuid;
  v_card public.nfc_cards;
begin
  v_user_id := auth.uid();
  if v_user_id is null then
    raise exception 'Authentication required to pair an NFC card.';
  end if;

  v_uid := upper(trim(p_card_uid));
  if v_uid !~ '^[A-Z0-9-]{4,32}$' then
    raise exception 'Card ID must be 4-32 characters (letters, numbers, hyphens).';
  end if;

  select * into v_card from public.nfc_cards where card_uid = v_uid;

  if found then
    if v_card.user_id is not null and v_card.user_id <> v_user_id then
      raise exception 'This NFC card is already paired to another Tapfolio account.';
    end if;

    update public.nfc_cards
    set user_id = v_user_id,
        card_edition = case when p_edition in ('student', 'signature') then p_edition else card_edition end,
        label = coalesce(nullif(trim(p_label), ''), label),
        status = 'active',
        paired_at = coalesce(paired_at, now())
    where id = v_card.id
    returning * into v_card;
  else
    insert into public.nfc_cards (card_uid, user_id, card_edition, label, status, paired_at)
    values (
      v_uid,
      v_user_id,
      case when p_edition in ('student', 'signature') then p_edition else 'signature' end,
      coalesce(nullif(trim(p_label), ''), 'UniLinked Card'),
      'active',
      now()
    )
    returning * into v_card;
  end if;

  return v_card;
end;
$$;

create or replace function public.unpair_nfc_card(p_card_id uuid)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  if auth.uid() is null then
    raise exception 'Authentication required.';
  end if;

  update public.nfc_cards
  set user_id = null,
      status = 'unassigned'
  where id = p_card_id and user_id = auth.uid();
end;
$$;

create or replace function public.resolve_nfc_card(p_card_uid text)
returns table (
  card_uid text,
  status text,
  username text,
  is_published boolean
)
language plpgsql
security definer
set search_path = public
as $$
declare
  v_uid text;
  v_card public.nfc_cards;
  v_profile public.profiles;
begin
  v_uid := upper(trim(p_card_uid));
  select * into v_card from public.nfc_cards c where c.card_uid = v_uid;

  if not found then
    return;
  end if;

  if v_card.user_id is not null and v_card.status = 'active' then
    select * into v_profile from public.profiles p where p.id = v_card.user_id;
    if found then
      update public.nfc_cards
      set tap_count = tap_count + 1,
          last_tapped_at = now()
      where id = v_card.id;

      return query select v_card.card_uid, v_card.status, v_profile.username, v_profile.is_published;
      return;
    end if;
  end if;

  return query select v_card.card_uid, v_card.status, null::text, false;
end;
$$;

grant execute on function public.pair_nfc_card(text, text, text) to authenticated;
grant execute on function public.unpair_nfc_card(uuid) to authenticated;
grant execute on function public.resolve_nfc_card(text) to anon, authenticated;

-- 8. Supabase Storage Buckets & RLS Policies
insert into storage.buckets (id, name, public)
values
  ('avatars', 'avatars', true),
  ('project-images', 'project-images', true),
  ('resumes', 'resumes', true)
on conflict (id) do nothing;

drop policy if exists "Public read portfolio assets" on storage.objects;
create policy "Public read portfolio assets"
  on storage.objects for select
  using (bucket_id in ('avatars', 'project-images', 'resumes'));

drop policy if exists "Users upload own portfolio assets" on storage.objects;
create policy "Users upload own portfolio assets"
  on storage.objects for insert
  to authenticated
  with check (
    bucket_id in ('avatars', 'project-images', 'resumes')
    and (storage.foldername(name))[1] = auth.uid()::text
  );

drop policy if exists "Users update own portfolio assets" on storage.objects;
create policy "Users update own portfolio assets"
  on storage.objects for update
  to authenticated
  using (
    bucket_id in ('avatars', 'project-images', 'resumes')
    and (storage.foldername(name))[1] = auth.uid()::text
  );

drop policy if exists "Users delete own portfolio assets" on storage.objects;
create policy "Users delete own portfolio assets"
  on storage.objects for delete
  to authenticated
  using (
    bucket_id in ('avatars', 'project-images', 'resumes')
    and (storage.foldername(name))[1] = auth.uid()::text
  );

-- 9. Enforce active NFC card pairing before publishing a profile live
create or replace function public.enforce_nfc_for_publish()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if new.is_published = true and coalesce(old.is_published, false) = false then
    if not exists (
      select 1
      from public.nfc_cards c
      where c.user_id = new.id
        and c.status = 'active'
    ) then
      raise exception 'Pair an active UniLinked NFC card before publishing your portfolio.';
    end if;
  end if;
  return new;
end;
$$;

drop trigger if exists profiles_enforce_nfc_publish on public.profiles;
create trigger profiles_enforce_nfc_publish
  before insert or update on public.profiles
  for each row execute function public.enforce_nfc_for_publish();

create or replace function public.sync_publish_on_card_change()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  v_user_id uuid;
begin
  v_user_id := coalesce(old.user_id, new.user_id);
  if v_user_id is not null then
    if not exists (
      select 1
      from public.nfc_cards c
      where c.user_id = v_user_id
        and c.status = 'active'
    ) then
      update public.profiles
      set is_published = false
      where id = v_user_id
        and is_published = true;
    end if;
  end if;
  return coalesce(new, old);
end;
$$;

drop trigger if exists nfc_cards_sync_publish on public.nfc_cards;
create trigger nfc_cards_sync_publish
  after update or delete on public.nfc_cards
  for each row execute function public.sync_publish_on_card_change();
