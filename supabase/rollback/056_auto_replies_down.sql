-- Rollback of 056.
alter table outreach_messages drop column if exists is_auto;
alter table outreach_messages drop column if exists auto_reason;
