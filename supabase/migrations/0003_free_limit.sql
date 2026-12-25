-- Marque: Free-tier document limit
-- Run in the Supabase dashboard: SQL Editor > New query > paste > Run.
--
-- Free = 2 saved documents TOTAL (resumes + biodatas combined).
-- Pro / Lifetime (active, unexpired) = unlimited.
-- Enforced at the database layer via the insert policies, so the cap
-- holds even against direct REST calls: the UI check is just courtesy.

-- Security definer helpers: a policy can't count rows of its own table
-- (infinite recursion), so these run with definer rights instead.
create function public.has_active_plan(uid uuid)
returns boolean
language sql
security definer
set search_path = public
stable
as $$
  select exists (
    select 1 from subscriptions
    where user_id = uid
      and status = 'active'
      and (current_period_end is null or current_period_end > now())
  );
$$;

create function public.doc_count(uid uuid)
returns bigint
language sql
security definer
set search_path = public
stable
as $$
  select
    (select count(*) from resumes  where user_id = uid) +
    (select count(*) from biodatas where user_id = uid);
$$;

-- Replace the insert policies with capped versions
drop policy "resumes_insert_own" on public.resumes;
create policy "resumes_insert_own" on public.resumes
  for insert with check (
    (select auth.uid()) = user_id
    and (
      public.has_active_plan(user_id)
      or public.doc_count(user_id) < 2
    )
  );

drop policy "biodatas_insert_own" on public.biodatas;
create policy "biodatas_insert_own" on public.biodatas
  for insert with check (
    (select auth.uid()) = user_id
    and (
      public.has_active_plan(user_id)
      or public.doc_count(user_id) < 2
    )
  );
