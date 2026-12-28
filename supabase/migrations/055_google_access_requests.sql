-- 055_google_access_requests.sql: who asked to be let into Google sign-in before Google approves the app (developer guide P1). Safe to re-run.
create table if not exists google_access_requests (
  tenant_id    uuid not null references tenants(id) on delete cascade,
  google_email text not null,
  created_at   timestamptz not null default now(),
  primary key (tenant_id, google_email)
);
-- Server only: written with the service key, read by the owner in the Supabase table editor.
alter table google_access_requests enable row level security;
