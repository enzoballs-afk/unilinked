-- Additive migration: Add optional Education and Experience sections to profiles
-- Run in Supabase SQL Editor if you want to save Education & Experience entries from the Portfolio Editor.

alter table public.profiles
  add column if not exists education jsonb not null default '[]'::jsonb,
  add column if not exists experience jsonb not null default '[]'::jsonb;
