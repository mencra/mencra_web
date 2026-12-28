-- 054_tenant_profile.sql: one profile per customer drives every business rule (developer guide P29, section 6.0). Safe to re-run.
create table if not exists tenant_profile (
  tenant_id      uuid primary key references tenants(id) on delete cascade,
  identity       jsonb not null default '{}'::jsonb,
  offering       jsonb not null default '{}'::jsonb,
  ideal_customer jsonb not null default '{}'::jsonb,
  competitors    jsonb not null default '{}'::jsonb,
  brand          jsonb not null default '{}'::jsonb,
  channels       jsonb not null default '{}'::jsonb,
  content_rules  jsonb not null default '{}'::jsonb,
  policies       jsonb not null default '{}'::jsonb,
  updated_at     timestamptz not null default now()
);
alter table tenant_profile enable row level security;
drop policy if exists tenant_profile_member on tenant_profile;
create policy tenant_profile_member on tenant_profile for all using (public.is_tenant_member(tenant_id)) with check (public.is_tenant_member(tenant_id));

create table if not exists lead_feedback (
  id         uuid primary key default gen_random_uuid(),
  tenant_id  uuid not null references tenants(id) on delete cascade,
  lead_id    uuid not null references leads(id) on delete cascade,
  vote       text not null check (vote in ('up','down')),
  reason     text,
  created_at timestamptz not null default now(),
  unique (tenant_id, lead_id)
);
alter table lead_feedback enable row level security;
drop policy if exists lead_feedback_member on lead_feedback;
create policy lead_feedback_member on lead_feedback for all using (public.is_tenant_member(tenant_id)) with check (public.is_tenant_member(tenant_id));

alter table leads add column if not exists fit_label text check (fit_label in ('buyer','maybe','competitor','not_a_fit'));
alter table leads add column if not exists fit_score int;
alter table leads add column if not exists fit_reasons jsonb;
alter table leads add column if not exists is_competitor boolean not null default false;
alter table leads add column if not exists contact_routes jsonb;
alter table leads add column if not exists needs_attention_dismissed_at timestamptz;
