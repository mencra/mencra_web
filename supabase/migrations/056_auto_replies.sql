-- 056_auto_replies.sql: mark automatic WhatsApp replies (developer guide P4). Safe to re-run.
alter table outreach_messages add column if not exists is_auto boolean;
alter table outreach_messages add column if not exists auto_reason text;
