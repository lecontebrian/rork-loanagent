-- Loan Agent workspace sync.
-- Run this in the Supabase SQL editor, or as the first migration.
-- The app uses the anon key only. Secrets stay in the Supabase project.

create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  app_state jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

alter table public.profiles enable row level security;

create policy "read own profile"
  on public.profiles
  for select
  using (auth.uid() = id);

create policy "insert own profile"
  on public.profiles
  for insert
  with check (auth.uid() = id);

create policy "update own profile"
  on public.profiles
  for update
  using (auth.uid() = id)
  with check (auth.uid() = id);

create policy "delete own profile"
  on public.profiles
  for delete
  using (auth.uid() = id);

insert into storage.buckets (id, name, public)
values ('documents', 'documents', false)
on conflict (id) do nothing;

create policy "read own documents"
  on storage.objects
  for select
  using (
    bucket_id = 'documents'
    and auth.uid()::text = (storage.foldername(name))[1]
  );

create policy "write own documents"
  on storage.objects
  for insert
  with check (
    bucket_id = 'documents'
    and auth.uid()::text = (storage.foldername(name))[1]
  );

create policy "update own documents"
  on storage.objects
  for update
  using (
    bucket_id = 'documents'
    and auth.uid()::text = (storage.foldername(name))[1]
  );

create policy "delete own documents"
  on storage.objects
  for delete
  using (
    bucket_id = 'documents'
    and auth.uid()::text = (storage.foldername(name))[1]
  );
