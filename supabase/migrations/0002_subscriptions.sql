-- Marque: subscriptions
-- Run in the Supabase dashboard: SQL Editor > New query > paste > Run.
--
-- One row per successful purchase. "free" needs no row: it's the
-- absence of an active subscription. Users can READ their own rows;
-- they can never write them: rows are inserted/updated only by our
-- server (service-role key) after Razorpay signature verification.

create table public.subscriptions (
  id                  uuid primary key default gen_random_uuid(),
  user_id             uuid not null references auth.users (id) on delete cascade,
  plan                text not null check (plan in ('free', 'pro', 'lifetime')),
  status              text not null default 'active'
                        check (status in ('active', 'expired', 'cancelled')),
  razorpay_order_id   text not null unique,
  razorpay_payment_id text unique,
  -- 'monthly' (30 days) | 'day_pass' (24 h) | 'lifetime'
  purchase_type       text not null
                        check (purchase_type in ('monthly', 'day_pass', 'lifetime')),
  amount_inr          integer not null,
  -- null = never expires (lifetime)
  current_period_end  timestamptz,
  created_at          timestamptz not null default now(),
  updated_at          timestamptz not null default now()
);

create index subscriptions_user_idx
  on public.subscriptions (user_id, created_at desc);

create trigger subscriptions_set_updated_at
  before update on public.subscriptions
  for each row execute function public.set_updated_at();

alter table public.subscriptions enable row level security;

-- Read-only for the owner. No insert/update/delete policies on purpose:
-- granting users write access would let anyone self-assign Pro through
-- the REST API without paying. The server writes with the service role,
-- which bypasses RLS, and only after verifying Razorpay's signature.
create policy "subscriptions_select_own" on public.subscriptions
  for select using ((select auth.uid()) = user_id);

-- Convenience view of a user's current entitlement (RLS of the base
-- table applies through the view).
create view public.my_active_subscription
  with (security_invoker = true) as
  select plan, status, purchase_type, current_period_end
  from public.subscriptions
  where user_id = (select auth.uid())
    and status = 'active'
    and (current_period_end is null or current_period_end > now())
  order by
    case plan when 'lifetime' then 0 else 1 end,
    current_period_end desc nulls first
  limit 1;
