-- =====================================================================
-- Crea'rt CRM — fix: form answers lost when the team called the lead
-- before she finished the form.
-- Paste into Supabase (Crea'rt project) > SQL Editor > New query > Run. Safe to run again.
--
-- Before: set_form_answers refused any update once the team had edited the lead
-- (status "Contacté", a note…), so a client who finished the form after being called
-- kept "⏸ Formulaire incomplet" in the CRM.
-- Now: it updates while the note still starts with "⏸" (form not finished) and the
-- lead is less than 1 day old, whoever edited it. It only replaces the form's own lines
-- (starting with ⏸ 🔥 📋 📞 📱 ✍️) and keeps every line the team wrote.
-- It returns true when the lead was updated, so the page can save the answers another
-- way if not.
-- =====================================================================
drop function if exists public.set_form_answers(uuid, text);

create function public.set_form_answers(p_id uuid, p_notes text)
returns boolean
language plpgsql
security definer
set search_path = public
as $$
declare
  team_lines text;
begin
  select string_agg(line, E'\n' order by n)
    into team_lines
    from leads l,
         regexp_split_to_table(coalesce(l.notes, ''), E'\n') with ordinality as t(line, n)
   where l.id = p_id
     and btrim(line) <> ''
     and line !~ '^\s*(⏸|🔥|📋|📞|📱|✍️)';

  update leads
     set notes = left(coalesce(p_notes, '') || coalesce(E'\n' || team_lines, ''), 2000)
   where id = p_id
     and source = 'landing'
     and notes like '⏸%'
     and created_at > now() - interval '1 day';
  return found;
end;
$$;

revoke all on function public.set_form_answers(uuid, text) from public;
grant execute on function public.set_form_answers(uuid, text) to anon, authenticated;
