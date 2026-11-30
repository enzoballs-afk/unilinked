-- Migration: Create public.cards table for physical UniLinked NFC cards
-- Preserves existing tables, triggers, and RLS policies.

create table if not exists public.cards (
  id uuid primary key default gen_random_uuid(),
  card_code text unique not null,
  owner_id uuid references public.profiles(id) on delete set null,
  is_active boolean not null default true,
  claimed_at timestamptz
);

create index if not exists cards_card_code_idx on public.cards (card_code);
create index if not exists cards_owner_id_idx on public.cards (owner_id);

-- Enable Row Level Security on cards
alter table public.cards enable row level security;

-- Allow public (anon and authenticated) SELECT on cards so anyone tapping an NFC card can resolve it
drop policy if exists "Public can view cards" on public.cards;
create policy "Public can view cards"
  on public.cards for select
  to anon, authenticated
  using (true);

-- Allow authenticated users to claim an unpaired card (owner_id IS NULL) or update their own card
drop policy if exists "Authenticated users can claim or update own cards" on public.cards;
create policy "Authenticated users can claim or update own cards"
  on public.cards for update
  to authenticated
  using (owner_id is null or owner_id = auth.uid())
  with check (owner_id is null or owner_id = auth.uid());

-- Ensure public (anon and authenticated) SELECT is allowed on published profiles
drop policy if exists "Public can view published profiles" on public.profiles;
create policy "Public can view published profiles"
  on public.profiles for select
  to anon, authenticated
  using (is_published = true or auth.uid() = id);
