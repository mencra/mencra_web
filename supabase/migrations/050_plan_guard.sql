-- 050_plan_guard.sql — a customer must not be able to give themselves a plan.
--
-- tenants_update_member (001) lets a member update their own tenant row, which the app needs for
-- the website address and memory. It also let anyone signed in set plan = 'growth' from the
-- browser console, or move created_at and restart the free trial. This trigger closes that:
-- only the service role (the payment webhook, or the owner in the SQL editor / table editor)
-- may grant a paid plan, change the limit overrides or move the sign-up date.
--
-- Safe to re-run. To switch a customer on after they pay:
--   update tenants set plan = 'starter' where id = '<tenant id>';   -- Pro
--   update tenants set plan = 'growth'  where id = '<tenant id>';   -- Max

create or replace function guard_tenant_plan() returns trigger
language plpgsql as $$
begin
  if coalesce(auth.role(), '') not in ('authenticated', 'anon') then
    return new;
  end if;

  if tg_op = 'INSERT' then
    new.plan := 'free';
    new.daily_cap_overrides := '{}'::jsonb;
    new.created_at := now();
    return new;
  end if;

  -- Cancelling (going back to 'free') is the customer's to do; anything else is not.
  if new.plan is distinct from old.plan and new.plan <> 'free' then
    raise exception 'A plan can only be changed by billing.';
  end if;
  new.daily_cap_overrides := old.daily_cap_overrides;
  new.created_at := old.created_at;
  return new;
end;
$$;

drop trigger if exists tenants_guard_plan on tenants;
create trigger tenants_guard_plan before insert or update on tenants
  for each row execute function guard_tenant_plan();
