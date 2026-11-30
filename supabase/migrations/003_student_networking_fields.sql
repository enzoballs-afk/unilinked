-- Additive migration for Tapfolio University Student Networking & Portfolio Platform
-- Preserves all existing tables, RLS policies, triggers, and RPCs.

alter table public.profiles
  add column if not exists university text not null default '',
  add column if not exists university_group text not null default '',
  add column if not exists course text not null default '',
  add column if not exists year_level text not null default '',
  add column if not exists interests text[] not null default '{}',
  add column if not exists achievements text[] not null default '{}',
  add column if not exists organizations jsonb not null default '[]'::jsonb,
  add column if not exists profile_views integer not null default 0;

create index if not exists profiles_university_idx on public.profiles (university);

-- Optional public-safe RPC to increment profile views on published portfolios
create or replace function public.record_portfolio_view(p_username text)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  update public.profiles
  set profile_views = profile_views + 1
  where username = lower(trim(p_username))
    and is_published = true;
end;
$$;

grant execute on function public.record_portfolio_view(text) to anon, authenticated;
