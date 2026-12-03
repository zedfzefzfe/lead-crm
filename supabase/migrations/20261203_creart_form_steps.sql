-- =====================================================================
-- Crea'rt CRM — multi-step booking form.
-- Paste into Supabase (Crea'rt project) > SQL Editor > New query > Run.
-- Additive and safe to run more than once.
--
-- The landing page saves the lead as soon as step 1 (name, phone, city) is
-- sent, with a note starting with "⏸" (form not finished). Each next answer
-- updates that note; the last step replaces it with the full answers.
--
-- The public page has no UPDATE right on leads, so it goes through this
-- function, which only ever touches a lead that is:
--   - from the landing page, created less than 1 day ago,
--   - still marked "⏸" (form not finished),
--   - never edited by the team (updated_by is null).
-- Once the form is finished (no "⏸") or the team writes anything, the note is
-- locked for the public page.
-- =====================================================================
create or replace function public.set_form_answers(p_id uuid, p_notes text)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  update leads
     set notes = left(coalesce(p_notes, ''), 2000)
   where id = p_id
     and source = 'landing'
     and notes like '⏸%'
     and updated_by is null
     and created_at > now() - interval '1 day';
end;
$$;

revoke all on function public.set_form_answers(uuid, text) from public;
grant execute on function public.set_form_answers(uuid, text) to anon, authenticated;
