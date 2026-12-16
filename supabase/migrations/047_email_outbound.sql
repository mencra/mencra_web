-- 047_email_outbound.sql — Mr. Email: the send ledger, and 'email' as a settings owner.
--
-- email_messages is claimed BEFORE a message is sent (status 'sending'). The unique keys are what
-- make a double send impossible: two overlapping runs, a retry, or the same company arriving as two
-- leads all collide here instead of in somebody's inbox.
--
--   sending  claimed; if a crash leaves a row like this it is never sent again (better one missed
--            than one doubled)
--   sent     Gmail accepted it
--   unknown  the request failed in a way where Gmail MAY have sent it; not retried
--   blocked  this address can never be sent to (dead domain, role address ...)
--
-- Members read their own rows; only the server writes them.
-- Safe to re-run.

alter table agent_settings drop constraint if exists agent_settings_agent_check;
alter table agent_settings add constraint agent_settings_agent_check check (agent in ('leads', 'whatsapp', 'email'));

create table if not exists email_messages (
  id          uuid primary key default gen_random_uuid(),
  tenant_id   uuid not null references tenants(id) on delete cascade,
  lead_id     uuid not null references leads(id) on delete cascade,
  step        int  not null default 0,          -- 0 = first email; follow-ups come later
  to_email    text not null check (to_email = lower(to_email)),
  template_id text,
  subject     text,
  body        text,
  status      text not null default 'sending' check (status in ('sending', 'sent', 'unknown', 'blocked')),
  provider_id text,
  thread_id   text,
  error       text,
  created_at  timestamptz not null default now(),
  sent_at     timestamptz,
  unique (tenant_id, to_email, step),
  unique (tenant_id, lead_id, step)
);
create index if not exists email_messages_tenant_idx on email_messages (tenant_id, created_at desc);
alter table email_messages enable row level security;
drop policy if exists email_messages_read on email_messages;
create policy email_messages_read on email_messages for select using (public.is_tenant_member(tenant_id));
