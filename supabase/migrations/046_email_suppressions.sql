-- 046_email_suppressions.sql — Mr. Email: the "never email this address again" list.
--
-- One row per (tenant, address). It is keyed on the ADDRESS, not the lead: the same person found
-- again next month arrives as a new lead and must still not be mailed.
--
-- Members can read their own list. There is no write policy on purpose: rows are written only by
-- the server (service role), so nobody can delete an unsubscribe from the browser.
--
-- Safe to re-run. Without it Mr. Email refuses to send to leads (it cannot check the list).

create table if not exists email_suppressions (
  tenant_id  uuid not null references tenants(id) on delete cascade,
  email      text not null check (email = lower(email)),
  reason     text not null check (reason in ('unsubscribe', 'complaint', 'bounce', 'manual')),
  lead_id    uuid,
  created_at timestamptz not null default now(),
  primary key (tenant_id, email)
);
alter table email_suppressions enable row level security;
drop policy if exists email_suppressions_read on email_suppressions;
create policy email_suppressions_read on email_suppressions for select using (public.is_tenant_member(tenant_id));
