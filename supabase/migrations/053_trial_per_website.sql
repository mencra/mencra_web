-- 053_trial_per_website.sql — the 7-day free trial belongs to a WEBSITE, not to an account.
--
-- Before: a person could open a new account, connect the same website and get 7 more free days, again and again.
-- Now: the first account that connects a website starts that website's trial clock (trial_sites). Any later account that connects
-- the same website gets the SAME start date, so it only gets what is left of the trial (or none if it has ended).
-- Paying is unaffected: a paid plan ignores the trial clock.
-- It works by setting tenants.created_at, which the trial code already reads, so no other code changes. A trigger does it, so every way of
-- connecting a website (meta tag, WordPress, custom site) is covered. Safe to re-run.

create table if not exists trial_sites (
  host text primary key,                 -- example.com (no scheme, no www, no path)
  first_tenant uuid not null,
  trial_started_at timestamptz not null
);
alter table trial_sites enable row level security;   -- no policies: only the trigger and the service role touch it

create or replace function site_host(url text) returns text
language sql immutable as $$
  select nullif(lower(split_part(regexp_replace(trim(coalesce(url, '')), '^https?://(www\.)?', '', 'i'), '/', 1)), '')
$$;

create or replace function claim_trial_site() returns trigger
language plpgsql security definer set search_path = public as $$
declare
  h text;
  seen trial_sites%rowtype;
begin
  h := site_host(new.website_url);
  if h is null then return new; end if;
  if tg_op = 'UPDATE' and site_host(old.website_url) is not distinct from h then return new; end if;

  select * into seen from trial_sites where host = h;
  if not found then
    insert into trial_sites (host, first_tenant, trial_started_at) values (h, new.id, new.created_at) on conflict (host) do nothing;
  elsif seen.first_tenant <> new.id and seen.trial_started_at < new.created_at then
    new.created_at := seen.trial_started_at;
  end if;
  return new;
end;
$$;

-- Named to sort AFTER tenants_guard_plan (050/051), which pins created_at for signed-in users: the last trigger wins.
drop trigger if exists tenants_trial_site on tenants;
create trigger tenants_trial_site before insert or update of website_url on tenants
  for each row execute function claim_trial_site();

-- Websites already connected: the oldest account owns the trial clock.
insert into trial_sites (host, first_tenant, trial_started_at)
select distinct on (site_host(website_url)) site_host(website_url), id, created_at
from tenants where site_host(website_url) is not null
order by site_host(website_url), created_at
on conflict (host) do nothing;
