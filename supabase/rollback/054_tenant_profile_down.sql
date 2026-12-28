-- Undo 054. Loses profile edits, lead votes and fit labels: export them first if they matter.
drop table if exists lead_feedback;
drop table if exists tenant_profile;
alter table leads drop column if exists fit_label, drop column if exists fit_score, drop column if exists fit_reasons,
  drop column if exists is_competitor, drop column if exists contact_routes, drop column if exists needs_attention_dismissed_at;
