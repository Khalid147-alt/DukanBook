-- DukaanBook — Supabase schema
-- Run this once in your Supabase project: SQL Editor → New query → paste → Run.
--
-- Single generic sync table. The app holds all data in memory and does its own
-- reporting client-side, so the server only needs to act as a sync log.
-- Row Level Security ensures each logged-in owner sees ONLY their own rows,
-- which is what makes shipping the public anon key in the client safe.

create table if not exists public.records (
  id          text primary key,                 -- nanoid generated on the client
  user_id     uuid not null default auth.uid(), -- owning account
  kind        text not null,                    -- 'wallet' | 'sound' | 'retailer'
                                                 -- | 'loadReceived' | 'loadDistribution' | 'sim'
  payload     jsonb not null,                   -- the full record object
  updated_at  timestamptz not null,             -- last-write-wins clock (from client)
  deleted     boolean not null default false    -- tombstone flag
);

alter table public.records enable row level security;

-- Owner can read/write only their own rows.
drop policy if exists "owner rw" on public.records;
create policy "owner rw" on public.records
  for all
  using (user_id = auth.uid())
  with check (user_id = auth.uid());

-- Fast incremental pulls: "give me everything changed since cursor".
create index if not exists records_user_updated_idx
  on public.records (user_id, updated_at);

-- Enable Realtime so other devices get instant updates.
alter publication supabase_realtime add table public.records;
