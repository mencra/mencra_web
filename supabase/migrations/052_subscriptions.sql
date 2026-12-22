-- 052_subscriptions.sql — monthly auto-renewing plans (Razorpay Subscriptions).
-- tenants.razorpay_subscription_id / subscription_status: the live subscription (status as Razorpay reports it: created, authenticated, active, halted, cancelled, completed).
-- razorpay_plans: Razorpay's own "plan" objects we created, one per (plan, currency, amount), so we create each only once.
-- payments.razorpay_subscription_id: which subscription a charge belongs to. Safe to re-run.

alter table tenants add column if not exists razorpay_subscription_id text;
alter table tenants add column if not exists subscription_status text;
alter table payments add column if not exists razorpay_subscription_id text;

create table if not exists razorpay_plans (
  key text primary key,            -- e.g. starter:INR:469
  razorpay_plan_id text not null,
  created_at timestamptz not null default now()
);
alter table razorpay_plans enable row level security;   -- no policies: the server (service role) only

-- A customer must not edit the subscription fields.
create or replace function guard_tenant_plan() returns trigger
language plpgsql as $$
begin
  if coalesce(auth.role(), '') not in ('authenticated', 'anon') then
    return new;
  end if;

  if tg_op = 'INSERT' then
    new.plan := 'free';
    new.plan_until := null;
    new.razorpay_subscription_id := null;
    new.subscription_status := null;
    new.daily_cap_overrides := '{}'::jsonb;
    new.created_at := now();
    return new;
  end if;

  if new.plan is distinct from old.plan and new.plan <> 'free' then
    raise exception 'A plan can only be changed by billing.';
  end if;
  new.plan_until := old.plan_until;
  new.razorpay_subscription_id := old.razorpay_subscription_id;
  new.subscription_status := old.subscription_status;
  new.daily_cap_overrides := old.daily_cap_overrides;
  new.created_at := old.created_at;
  return new;
end;
$$;
