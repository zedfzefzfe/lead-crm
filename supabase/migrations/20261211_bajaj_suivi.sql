-- =====================================================================
-- Bajaj Maroc CRM — "Note" column for the sales team (leads.suivi), kept apart
-- from the read-only form signature ("Formulaire" = the notes column, written by
-- the website test-ride form).
-- Paste into Supabase (Bajaj project) > SQL Editor > New query > Run. Safe to run again.
--
-- 1. New column leads.suivi — the team writes the result of each call there.
-- 2. Its changes are kept in the lead history, like the notes.
-- 3. One-time clean-up: in each lead's notes, the lines the team already wrote
--    (everything that is NOT a form line starting with ⏸ 🔥 📅 💳 📞 📱 ✍️) move to
--    suivi; the form lines stay in notes. Only for leads whose suivi is still empty.
--    A copy of every note is saved first in public.leads_notes_backup_20261211,
--    so nothing is lost.
-- =====================================================================

-- 1. Column
alter table public.leads add column if not exists suivi text;

-- 2. History of suivi changes (separate trigger; the existing history trigger is untouched)
create or replace function public.leads_log_suivi()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if new.suivi is distinct from old.suivi then
    insert into lead_history (lead_id, changed_by, field, old_value, new_value)
    values (new.id, coalesce(auth.jwt() ->> 'email', new.updated_by), 'suivi', old.suivi, new.suivi);
  end if;
  return new;
end;
$$;
drop trigger if exists leads_log_suivi on public.leads;
create trigger leads_log_suivi
  after update on public.leads
  for each row execute function public.leads_log_suivi();

-- 3. One-time clean-up (backup first)
create table if not exists public.leads_notes_backup_20261211 as
  select id, notes, now() as saved_at from public.leads where false;
insert into public.leads_notes_backup_20261211 (id, notes, saved_at)
  select l.id, l.notes, now() from public.leads l
   where l.notes is not null and btrim(l.notes) <> ''
     and not exists (select 1 from public.leads_notes_backup_20261211 b where b.id = l.id);
revoke all on public.leads_notes_backup_20261211 from anon, authenticated;

-- Moves without touching history, "last update" dates or other triggers.
set session_replication_role = replica;
with split as (
  select l.id,
         string_agg(t.line, E'\n' order by t.n) filter (where t.line ~ '^\s*(⏸|🔥|📅|💳|📞|📱|✍️)')  as form_lines,
         string_agg(t.line, E'\n' order by t.n) filter (where t.line !~ '^\s*(⏸|🔥|📅|💳|📞|📱|✍️)'
                                                          and btrim(t.line) <> '')               as team_lines
    from public.leads l,
         regexp_split_to_table(l.notes, E'\n') with ordinality as t(line, n)
   where l.notes is not null and btrim(l.notes) <> ''
     and (l.suivi is null or btrim(l.suivi) = '')
   group by l.id
)
update public.leads l
   set suivi = s.team_lines,
       notes = coalesce(s.form_lines, '')
  from split s
 where l.id = s.id and s.team_lines is not null;
set session_replication_role = origin;
