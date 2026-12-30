-- 057_support_messages.sql: what visitors send from the Contact page form (developer guide P28). Safe to re-run.
create table if not exists support_messages (
  id         uuid primary key default gen_random_uuid(),
  name       text not null,
  email      text not null,
  message    text not null,
  created_at timestamptz not null default now()
);
-- Server only: written with the service key, read by the owner in the Supabase table editor.
alter table support_messages enable row level security;
