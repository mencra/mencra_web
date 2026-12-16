-- 049_email_groups_campaigns.sql — Mr. Email: hand-picked groups and broadcasts.
--
-- Automatic groups (by business type, country, city, class) need no table: they are read from the leads.
-- A campaign has its own `step` number (1000, 1001, ...), so the send ledger's unique key also
-- guarantees one lead gets one campaign once. Its recipients are fixed when it starts.
--
-- Members read their own rows; only the server writes them. Safe to re-run.

create table if not exists email_groups (
  id         uuid primary key default gen_random_uuid(),
  tenant_id  uuid not null references tenants(id) on delete cascade,
  name       text not null,
  created_at timestamptz not null default now()
);
create table if not exists email_group_members (
  group_id  uuid not null references email_groups(id) on delete cascade,
  lead_id   uuid not null references leads(id) on delete cascade,
  tenant_id uuid not null references tenants(id) on delete cascade,
  primary key (group_id, lead_id)
);
create table if not exists email_campaigns (
  id               uuid primary key default gen_random_uuid(),
  tenant_id        uuid not null references tenants(id) on delete cascade,
  name             text not null,
  subject          text not null,
  body             text not null,
  groups           jsonb not null default '[]'::jsonb,
  include_whatsapp boolean not null default false,
  consent          boolean not null default false,
  status           text not null default 'draft' check (status in ('draft', 'sending', 'paused', 'done', 'cancelled')),
  step             int not null,
  total            int not null default 0,
  created_at       timestamptz not null default now(),
  started_at       timestamptz,
  finished_at      timestamptz,
  unique (tenant_id, step)
);
create table if not exists email_campaign_recipients (
  campaign_id uuid not null references email_campaigns(id) on delete cascade,
  lead_id     uuid not null references leads(id) on delete cascade,
  tenant_id   uuid not null references tenants(id) on delete cascade,
  status      text not null default 'pending' check (status in ('pending', 'sent', 'skipped')),
  reason      text,
  sent_at     timestamptz,
  primary key (campaign_id, lead_id)
);
create index if not exists email_campaign_pending_idx on email_campaign_recipients (campaign_id, status);

alter table email_groups enable row level security;
alter table email_group_members enable row level security;
alter table email_campaigns enable row level security;
alter table email_campaign_recipients enable row level security;
drop policy if exists email_groups_read on email_groups;
create policy email_groups_read on email_groups for select using (public.is_tenant_member(tenant_id));
drop policy if exists email_group_members_read on email_group_members;
create policy email_group_members_read on email_group_members for select using (public.is_tenant_member(tenant_id));
drop policy if exists email_campaigns_read on email_campaigns;
create policy email_campaigns_read on email_campaigns for select using (public.is_tenant_member(tenant_id));
drop policy if exists email_campaign_recipients_read on email_campaign_recipients;
create policy email_campaign_recipients_read on email_campaign_recipients for select using (public.is_tenant_member(tenant_id));
