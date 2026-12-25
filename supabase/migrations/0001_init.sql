-- Marque: initial schema
-- Run this in the Supabase dashboard: SQL Editor > New query > paste > Run.
--
-- Tables: profiles, resumes, biodatas, events.
-- Every table has Row Level Security enabled; users can only touch rows
-- where user_id (or profiles.id) matches auth.uid().

-- ------------------------------------------------------------------
-- profiles: one row per auth user, created automatically on signup
-- ------------------------------------------------------------------
create table public.profiles (
  id         uuid primary key references auth.users (id) on delete cascade,
  email      text,
  full_name  text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- ------------------------------------------------------------------
-- resumes / biodatas: the whole document lives in `data` (jsonb),
-- exactly the shape the zustand stores persist to localStorage today.
-- ------------------------------------------------------------------
create table public.resumes (
  id             uuid primary key default gen_random_uuid(),
  user_id        uuid not null references auth.users (id) on delete cascade,
  title          text not null default 'Untitled resume',
  data           jsonb not null,
  schema_version int  not null default 1,
  created_at     timestamptz not null default now(),
  updated_at     timestamptz not null default now()
);

create table public.biodatas (
  id             uuid primary key default gen_random_uuid(),
  user_id        uuid not null references auth.users (id) on delete cascade,
  title          text not null default 'Untitled biodata',
  data           jsonb not null,
  schema_version int  not null default 1,
  created_at     timestamptz not null default now(),
  updated_at     timestamptz not null default now()
);

create index resumes_user_updated_idx  on public.resumes  (user_id, updated_at desc);
create index biodatas_user_updated_idx on public.biodatas (user_id, updated_at desc);

-- ------------------------------------------------------------------
-- events: lightweight product analytics / audit trail
-- ------------------------------------------------------------------
create table public.events (
  id         bigint generated always as identity primary key,
  user_id    uuid references auth.users (id) on delete set null,
  type       text not null,
  payload    jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create index events_user_created_idx on public.events (user_id, created_at desc);

-- ------------------------------------------------------------------
-- updated_at maintenance
-- ------------------------------------------------------------------
create function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger profiles_set_updated_at
  before update on public.profiles
  for each row execute function public.set_updated_at();

create trigger resumes_set_updated_at
  before update on public.resumes
  for each row execute function public.set_updated_at();

create trigger biodatas_set_updated_at
  before update on public.biodatas
  for each row execute function public.set_updated_at();

-- ------------------------------------------------------------------
-- auto-create a profile row when a user signs up
-- (security definer so it can insert despite RLS)
-- ------------------------------------------------------------------
create function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, email, full_name)
  values (
    new.id,
    new.email,
    coalesce(new.raw_user_meta_data ->> 'full_name', '')
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ------------------------------------------------------------------
-- Row Level Security: users only ever see their own rows
-- ------------------------------------------------------------------
alter table public.profiles enable row level security;
alter table public.resumes  enable row level security;
alter table public.biodatas enable row level security;
alter table public.events   enable row level security;

-- profiles: read + update your own row (creation is the trigger's job)
create policy "profiles_select_own" on public.profiles
  for select using ((select auth.uid()) = id);
create policy "profiles_update_own" on public.profiles
  for update using ((select auth.uid()) = id)
  with check ((select auth.uid()) = id);

-- resumes: full CRUD on your own rows
create policy "resumes_select_own" on public.resumes
  for select using ((select auth.uid()) = user_id);
create policy "resumes_insert_own" on public.resumes
  for insert with check ((select auth.uid()) = user_id);
create policy "resumes_update_own" on public.resumes
  for update using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);
create policy "resumes_delete_own" on public.resumes
  for delete using ((select auth.uid()) = user_id);

-- biodatas: full CRUD on your own rows
create policy "biodatas_select_own" on public.biodatas
  for select using ((select auth.uid()) = user_id);
create policy "biodatas_insert_own" on public.biodatas
  for insert with check ((select auth.uid()) = user_id);
create policy "biodatas_update_own" on public.biodatas
  for update using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);
create policy "biodatas_delete_own" on public.biodatas
  for delete using ((select auth.uid()) = user_id);

-- events: signed-in users write their own events and can read them back;
-- no update/delete (append-only)
create policy "events_insert_own" on public.events
  for insert with check ((select auth.uid()) = user_id);
create policy "events_select_own" on public.events
  for select using ((select auth.uid()) = user_id);
