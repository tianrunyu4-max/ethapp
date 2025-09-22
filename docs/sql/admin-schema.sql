-- Admin schema for users, chat, transactions
-- Execute in Supabase SQL editor with role as service

create table if not exists public.users_admin (
  id text primary key,
  name text not null,
  level text not null check (level in ('normal','member','vip')),
  inviter_id text,
  created_at timestamptz not null default now()
);

create table if not exists public.chat_rooms_admin (
  id text primary key,
  name text not null,
  muted boolean not null default false,
  created_at timestamptz not null default now()
);

create table if not exists public.transactions_admin (
  id text primary key,
  "user" text not null,
  type text not null,
  amount numeric not null,
  status text not null,
  time timestamptz not null default now()
);

-- Helpful indexes
create index if not exists idx_users_admin_created_at on public.users_admin(created_at desc);
create index if not exists idx_chat_rooms_admin_created_at on public.chat_rooms_admin(created_at desc);
create index if not exists idx_transactions_admin_time on public.transactions_admin(time desc);

-- RLS: enabled, admin function uses service role, so it bypasses RLS. For safety we still enable and deny by default.
alter table public.users_admin enable row level security;
alter table public.chat_rooms_admin enable row level security;
alter table public.transactions_admin enable row level security;

-- Deny by default
drop policy if exists "open users_admin" on public.users_admin;
drop policy if exists "open chat_rooms_admin" on public.chat_rooms_admin;
drop policy if exists "open transactions_admin" on public.transactions_admin;

-- Optionally create read-only anon policy if needed (commented out)
-- create policy "read users_admin" on public.users_admin for select to anon using (true);
-- create policy "read chat_rooms_admin" on public.chat_rooms_admin for select to anon using (true);
-- create policy "read transactions_admin" on public.transactions_admin for select to anon using (true);