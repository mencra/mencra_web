-- 048_email_replies.sql — Mr. Email: what leads wrote back, and what was done about it.
--
-- email_inbound holds one row per message a lead sent us. The unique (tenant_id, message_id) key is
-- what makes a reply be handled once: the same message arriving twice (a retry, two polls, a second
-- delivery route) collides here instead of being answered twice.
--
--   pending    claimed, being processed; a crash leaves this visible and the message is never answered twice
--   replied    the assistant answered
--   escalated  handed to a person (needs_attention is set on the lead)
--   closed     they said no thanks; the lead is closed
--   stopped    they asked us to stop; the address is on the do-not-email list
--   bounced    the mail never arrived
--   ignored    an automatic reply, an empty message, or our own message
--
-- reply_token is the private part of the Reply-To address used when replies are caught by our own
-- domain instead of by reading the sender's mailbox.
--
-- Members read their own rows; only the server writes them.
-- Safe to re-run.

alter table email_messages add column if not exists reply_token text;
create unique index if not exists email_messages_reply_token_idx on email_messages (reply_token) where reply_token is not null;

create table if not exists email_inbound (
  id         uuid primary key default gen_random_uuid(),
  tenant_id  uuid not null references tenants(id) on delete cascade,
  lead_id    uuid not null references leads(id) on delete cascade,
  message_id text not null,
  from_email text not null,
  subject    text,
  body       text,
  source     text not null check (source in ('gmail', 'webhook')),
  intent     text,
  summary    text,
  action     text not null default 'pending' check (action in ('pending', 'replied', 'escalated', 'closed', 'stopped', 'bounced', 'ignored')),
  reply_id   uuid,
  created_at timestamptz not null default now(),
  unique (tenant_id, message_id)
);
create index if not exists email_inbound_tenant_idx on email_inbound (tenant_id, created_at desc);
alter table email_inbound enable row level security;
drop policy if exists email_inbound_read on email_inbound;
create policy email_inbound_read on email_inbound for select using (public.is_tenant_member(tenant_id));
