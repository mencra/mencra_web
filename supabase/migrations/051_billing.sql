-- 051_billing.sql — online payments (Razorpay).
--
-- tenants.plan_until: a paid plan is a 30-day pass; it ends on this date. NULL = no end date (plans the owner switched on by hand).
-- payments: one row per Razorpay payment, written only by the server (service role). razorpay_payment_id is unique, so a payment
-- that arrives twice (the browser AND the webhook) switches the plan on once.
-- Safe to re-run.

alter table tenants add column if not exists plan_until timestamptz;

create table if not exists payments (
  id uuid primary key default gen_random_uuid(),
  tenant_id uuid not null references tenants(id) on delete cascade,
  provider text not null default 'razorpay',
  razorpay_order_id text not null,
  razorpay_payment_id text unique,
  plan text not null,
  amount integer not null,          -- in the smallest unit (paise / cents)
  currency text not null,
  status text not null default 'created',   -- created | paid
  created_at timestamptz not null default now(),
  paid_at timestamptz
);
create index if not exists payments_tenant_idx on payments (tenant_id, created_at desc);
create unique index if not exists payments_order_idx on payments (razorpay_order_id);

alter table payments enable row level security;
drop policy if exists payments_read_member on payments;
create policy payments_read_member on payments for select using (is_tenant_member(tenant_id));
-- No insert/update policy: customers cannot write payments; the server uses the service role.

-- A customer must not move their own plan end date either.
create or replace function guard_tenant_plan() returns trigger
language plpgsql as $$
begin
  if coalesce(auth.role(), '') not in ('authenticated', 'anon') then
    return new;
  end if;

  if tg_op = 'INSERT' then
    new.plan := 'free';
    new.plan_until := null;
    new.daily_cap_overrides := '{}'::jsonb;
    new.created_at := now();
    return new;
  end if;

  if new.plan is distinct from old.plan and new.plan <> 'free' then
    raise exception 'A plan can only be changed by billing.';
  end if;
  new.plan_until := old.plan_until;
  new.daily_cap_overrides := old.daily_cap_overrides;
  new.created_at := old.created_at;
  return new;
end;
$$;
