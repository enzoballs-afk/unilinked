-- Migration: 005_messages_table.sql
-- Adds a public.messages table for direct user chat.

create table if not exists public.messages (
  id uuid default gen_random_uuid() primary key,
  sender_id uuid references public.profiles(id) on delete cascade not null,
  receiver_id uuid references public.profiles(id) on delete cascade not null,
  content text not null,
  is_read boolean default false,
  created_at timestamptz default now()
);

create index if not exists messages_sender_id_idx on public.messages (sender_id);
create index if not exists messages_receiver_id_idx on public.messages (receiver_id);

alter table public.messages enable row level security;

-- Users can SELECT messages where they are either sender or receiver.
drop policy if exists "messages_select" on public.messages;
create policy "messages_select"
  on public.messages for select
  to authenticated
  using (auth.uid() = sender_id or auth.uid() = receiver_id);

-- Users can INSERT new messages where they are the sender.
drop policy if exists "messages_insert" on public.messages;
create policy "messages_insert"
  on public.messages for insert
  to authenticated
  with check (auth.uid() = sender_id);

-- Only the receiver can mark a message as read.
drop policy if exists "messages_update_is_read" on public.messages;
create policy "messages_update_is_read"
  on public.messages for update
  to authenticated
  using (auth.uid() = receiver_id)
  with check (auth.uid() = receiver_id and is_read = true);

-- Grant permissions and enable Realtime publication
grant select, insert, update on public.messages to authenticated;
alter publication supabase_realtime add table public.messages;