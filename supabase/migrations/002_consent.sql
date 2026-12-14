-- Consent log. A signed-in person can insert and read only their own events.
-- The app also keeps a copy on the device when Supabase is not configured.

create table if not exists public.consent_events (
  id text primary key,
  user_id uuid not null references auth.users (id) on delete cascade,
  kind text not null,
  statement text not null,
  created_at timestamptz not null default now()
);

alter table public.consent_events enable row level security;

create policy "read own consent"
  on public.consent_events
  for select
  using (auth.uid() = user_id);

create policy "insert own consent"
  on public.consent_events
  for insert
  with check (auth.uid() = user_id);
