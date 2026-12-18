-- =====================================================================
-- Zethnika CRM (L'Atelier Bouquet) — the whole database in one file.
-- Same CRM as Crea'rt Workshops: leads, history, realtime, call attempts (max 6),
-- landing-page form answers, "Suivi" notes, admins, "Éligible" (150 DH deposit)
-- + Meta Conversions API job, and delete-with-password.
--
-- Before you run it, change 2 lines:
--   1. section 8: VOTRE_EMAIL@exemple.com -> the admin's login email
--   2. section 10: CHANGE-ME-PASSWORD     -> the password for deleting leads
-- Then: Supabase (Zethnika project) > SQL Editor > New query > paste > Run.
-- Safe to run more than once. Once the CRM is online, run zethnika-capi-cron.sql.
-- =====================================================================

-- =================== 1-4. Leads, history, security, realtime ===================
-- ---------- 1. Tables ----------------------------------------------------

create table if not exists public.leads (
  id                uuid primary key default gen_random_uuid(),
  created_at        timestamptz not null default now(),
  updated_at        timestamptz not null default now(),
  nom               text not null,
  telephone         text not null,
  ville             text,
  atelier           text,
  source            text not null default 'autre'
                    check (source in ('landing', 'whatsapp', 'instagram', 'autre')),
  statut            text not null default 'Nouveau'
                    check (statut in ('Nouveau', 'Contacté', 'Pas de réponse', 'Intéressée',
                                      'Acompte payé', 'Confirmée', 'Perdue')),
  raison            text
                    check (raison in ('Prix', 'Date / créneau', 'Distance', 'Pas de réponse',
                                      'Réfléchit', 'Autre')),
  montant_acompte   numeric not null default 0 check (montant_acompte >= 0),
  prochaine_relance date,
  notes             text not null default '',
  updated_by        text
);

create index if not exists leads_created_at_idx on public.leads (created_at desc);
create index if not exists leads_statut_idx     on public.leads (statut);

create table if not exists public.lead_history (
  id          uuid primary key default gen_random_uuid(),
  lead_id     uuid not null references public.leads (id) on delete cascade,
  changed_at  timestamptz not null default now(),
  changed_by  text,
  field       text not null,
  old_value   text,
  new_value   text
);

create index if not exists lead_history_lead_idx on public.lead_history (lead_id, changed_at desc);

-- ---------- 2. Triggers --------------------------------------------------

-- Keeps updated_at fresh and stamps updated_by with the logged-in user's email
-- (taken from the auth token, so it cannot be faked by the browser).
create or replace function public.leads_set_meta()
returns trigger
language plpgsql
set search_path = public
as $$
begin
  new.updated_at := now();
  new.updated_by := coalesce(auth.jwt() ->> 'email', new.updated_by);
  return new;
end;
$$;

drop trigger if exists leads_set_meta on public.leads;
create trigger leads_set_meta
  before insert or update on public.leads
  for each row execute function public.leads_set_meta();

-- Writes one lead_history row per changed field.
-- SECURITY DEFINER so it can write history even though users have no INSERT right on it.
create or replace function public.leads_log_history()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  who text := coalesce(auth.jwt() ->> 'email', new.updated_by);
begin
  if new.statut is distinct from old.statut then
    insert into lead_history (lead_id, changed_by, field, old_value, new_value)
    values (new.id, who, 'statut', old.statut, new.statut);
  end if;
  if new.raison is distinct from old.raison then
    insert into lead_history (lead_id, changed_by, field, old_value, new_value)
    values (new.id, who, 'raison', old.raison, new.raison);
  end if;
  if new.montant_acompte is distinct from old.montant_acompte then
    insert into lead_history (lead_id, changed_by, field, old_value, new_value)
    values (new.id, who, 'montant_acompte', old.montant_acompte::text, new.montant_acompte::text);
  end if;
  if new.notes is distinct from old.notes then
    insert into lead_history (lead_id, changed_by, field, old_value, new_value)
    values (new.id, who, 'notes', old.notes, new.notes);
  end if;
  return new;
end;
$$;

drop trigger if exists leads_log_history on public.leads;
create trigger leads_log_history
  after update on public.leads
  for each row execute function public.leads_log_history();

-- ---------- 3. Row Level Security ----------------------------------------

alter table public.leads        enable row level security;
alter table public.lead_history enable row level security;

-- Table privileges (RLS policies below decide which rows).
revoke all on public.leads, public.lead_history from anon, authenticated;
grant insert                 on public.leads        to anon;
grant select, insert, update on public.leads        to authenticated;
grant select                 on public.lead_history to authenticated;

-- Landing page (anonymous): may only create a brand-new lead. Cannot read anything.
drop policy if exists "anon_insert_new_leads" on public.leads;
create policy "anon_insert_new_leads" on public.leads
  for insert to anon
  with check (statut = 'Nouveau' and montant_acompte = 0);

-- Team (logged in): read, add and update every lead. Nobody can delete (nothing gets lost).
drop policy if exists "team_select_leads" on public.leads;
create policy "team_select_leads" on public.leads
  for select to authenticated using (true);

drop policy if exists "team_insert_leads" on public.leads;
create policy "team_insert_leads" on public.leads
  for insert to authenticated with check (true);

drop policy if exists "team_update_leads" on public.leads;
create policy "team_update_leads" on public.leads
  for update to authenticated using (true) with check (true);

drop policy if exists "team_select_history" on public.lead_history;
create policy "team_select_history" on public.lead_history
  for select to authenticated using (true);

-- ---------- 4. Realtime --------------------------------------------------

do $$
begin
  if not exists (select 1 from pg_publication_tables
                 where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'leads') then
    alter publication supabase_realtime add table public.leads;
  end if;
  if not exists (select 1 from pg_publication_tables
                 where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'lead_history') then
    alter publication supabase_realtime add table public.lead_history;
  end if;
end;
$$;

-- ---------- 5. Contact preference (landing page pop-up) ------------------

alter table public.leads add column if not exists contact_pref text
  check (contact_pref in ('Appel maintenant', 'Appel ce soir', 'Appel demain matin', 'WhatsApp'));

-- The landing page (anonymous) cannot read or update leads. This function lets it set
-- contact_pref only, once, only on a lead created in the last hour, and only if it knows
-- that lead's id (a random id the page itself generated when it inserted the lead).
create or replace function public.set_contact_pref(p_id uuid, p_pref text)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  update leads set contact_pref = p_pref
   where id = p_id
     and contact_pref is null
     and created_at > now() - interval '1 hour';
end;
$$;

revoke all on function public.set_contact_pref(uuid, text) from public;
grant execute on function public.set_contact_pref(uuid, text) to anon, authenticated;

-- =================== 5. Call attempts ("Pas de réponse" x6 -> Perdue) ===================
-- 1. Columns
alter table public.leads add column if not exists tentatives int not null default 0;
alter table public.leads add column if not exists derniere_tentative timestamptz;
do $$ begin
  alter table public.leads add constraint leads_tentatives_check check (tentatives >= 0);
exception when duplicate_object then null; end $$;

-- 2. First call: Nouveau -> Contacté / Pas de réponse counts as call 1/6.
create or replace function public.leads_first_attempt()
returns trigger
language plpgsql
set search_path = public
as $$
begin
  if old.statut = 'Nouveau' and new.statut in ('Contacté', 'Pas de réponse') and new.tentatives = 0 then
    new.tentatives := 1;
    new.derniere_tentative := now();
  end if;
  return new;
end;
$$;

drop trigger if exists leads_first_attempt on public.leads;
create trigger leads_first_attempt
  before update on public.leads
  for each row execute function public.leads_first_attempt();

-- 3. "Unanswered call" button: +1 call. On call p_max (6) the lead becomes Perdue,
--    reason "Pas de réponse". Done in one statement, so two salespeople clicking at
--    the same time both count. Runs with the caller's rights (logged-in users only).
create or replace function public.register_call_attempt(p_id uuid, p_max int default 6)
returns setof public.leads
language sql
as $$
  update public.leads
     set tentatives         = tentatives + 1,
         derniere_tentative = now(),
         statut = case when tentatives + 1 >= p_max then 'Perdue' else statut end,
         raison = case when tentatives + 1 >= p_max then 'Pas de réponse' else raison end
   where id = p_id
     and statut in ('Contacté', 'Pas de réponse')
  returning *;
$$;

revoke all on function public.register_call_attempt(uuid, int) from public, anon;
grant execute on function public.register_call_attempt(uuid, int) to authenticated;

-- 4. History: each unanswered call is written in the lead's history (who, when, n/6).
create or replace function public.leads_log_attempts()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if new.tentatives is distinct from old.tentatives then
    insert into lead_history (lead_id, changed_by, field, old_value, new_value)
    values (new.id, coalesce(auth.jwt() ->> 'email', new.updated_by), 'tentatives',
            old.tentatives::text, new.tentatives::text);
  end if;
  return new;
end;
$$;

drop trigger if exists leads_log_attempts on public.leads;
create trigger leads_log_attempts
  after update on public.leads
  for each row execute function public.leads_log_attempts();

-- =================== 6. Landing page form answers ===================
-- The landing page saves the lead at step 1 with a note starting with "⏸" (form not finished),
-- then updates it with each answer through this function (it has no UPDATE right on leads).
-- Only the form's own lines (⏸ 🔥 💐 📅 📞 📱 ✍️) are replaced; lines the team wrote stay.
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
     and line !~ '^\s*(⏸|🔥|💐|📅|📞|📱|✍️)';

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

-- =================== 7. "Suivi" (team follow-up notes, apart from the form answers) ===================
-- 1. Column
alter table public.leads add column if not exists suivi text;

-- 2. History of suivi changes (separate trigger: the existing history trigger is untouched)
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

-- =================== 8. Admins (can delete leads, and undo "Éligible") ===================
-- 1. List of admin accounts (emails of users created in Authentication > Users).
create table if not exists public.admins (
  email text primary key
);

alter table public.admins enable row level security;
revoke all on public.admins from anon, authenticated;
grant select on public.admins to authenticated;

-- Each logged-in user can only see whether they themselves are admin.
drop policy if exists "read_own_admin_row" on public.admins;
create policy "read_own_admin_row" on public.admins
  for select to authenticated
  using (lower(email) = lower(auth.jwt() ->> 'email'));

-- 2. "Am I admin?" — used by the CRM to show the Administration page.
create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (select 1 from admins where lower(email) = lower(auth.jwt() ->> 'email'));
$$;

revoke all on function public.is_admin() from public, anon;
grant execute on function public.is_admin() to authenticated;

-- 3. Only admins may delete leads (their history is deleted with them).
--    Everyone else keeps the same rights as before: read, add, update — no delete.
grant delete on public.leads to authenticated;

drop policy if exists "admin_delete_leads" on public.leads;
create policy "admin_delete_leads" on public.leads
  for delete to authenticated
  using (public.is_admin());

-- 4. Who is admin. ⚠️ Replace the email below by YOUR login email, then Run.
--    To add another admin later:  insert into public.admins (email) values ('other@email.com');
--    To remove one:               delete from public.admins where email = 'other@email.com';
insert into public.admins (email) values (lower('VOTRE_EMAIL@exemple.com'))
on conflict (email) do nothing;

-- =================== 9. "Éligible" (deposit paid) + Meta Conversions API "Purchase" ===================
-- The scheduler that sends the events is in zethnika-capi-cron.sql (run it once the CRM is online).
-- ---------- 1. Columns ----------
alter table public.leads add column if not exists eligible boolean not null default false;

-- Meta identifiers (_fbc / _fbp cookies, fbclid URL parameter). Optional: null when absent.
alter table public.leads add column if not exists fb_fbc text;
alter table public.leads add column if not exists fb_fbp text;
alter table public.leads add column if not exists fb_fbclid text;

-- ---------- 2. Final for the team, admin can undo ----------
create or replace function public.leads_keep_eligible()
returns trigger
language plpgsql
set search_path = public
as $$
begin
  if old.eligible is true and new.eligible is distinct from true and not public.is_admin() then
    new.eligible := true;
  end if;
  return new;
end;
$$;

drop trigger if exists leads_keep_eligible on public.leads;
create trigger leads_keep_eligible
  before update on public.leads
  for each row execute function public.leads_keep_eligible();

-- ---------- 3. Marking time, sent time, job secret, job functions ----------
alter table public.leads add column if not exists eligible_marked_at timestamptz;
alter table public.leads add column if not exists capi_sent_at       timestamptz;

create index if not exists leads_capi_due_idx on public.leads (eligible_marked_at)
  where eligible and capi_sent_at is null;

-- ---------- 2. Keep both columns honest ------------------------------------
-- The CRM (anon / logged-in users) can never write them directly:
-- - eligible_marked_at follows the eligible flag (false -> true: now(); true -> false: null);
-- - capi_sent_at can only be changed by the scheduled job (or from the SQL editor).
-- Runs after leads_keep_eligible (triggers run in name order), so an un-mark refused
-- for a non-admin does not clear the date.

create or replace function public.leads_stamp_eligible()
returns trigger
language plpgsql
set search_path = public
as $$
declare
  privileged boolean :=
    coalesce(current_setting('capi.job', true), '') = 'on'                     -- the scheduled job
    or coalesce(auth.jwt() ->> 'role', '') not in ('anon', 'authenticated');  -- SQL editor / service
begin
  if tg_op = 'INSERT' then
    if not privileged then
      new.capi_sent_at := null;
      new.eligible_marked_at := case when new.eligible then now() end;
    elsif new.eligible and new.eligible_marked_at is null then
      new.eligible_marked_at := now();
    end if;
    return new;
  end if;

  if not privileged then
    new.capi_sent_at := old.capi_sent_at;
  end if;

  if new.eligible is distinct from old.eligible then
    new.eligible_marked_at := case when new.eligible then now() end;
  elsif not privileged then
    new.eligible_marked_at := old.eligible_marked_at;
  end if;
  return new;
end;
$$;

drop trigger if exists leads_stamp_eligible on public.leads;
create trigger leads_stamp_eligible
  before insert or update on public.leads
  for each row execute function public.leads_stamp_eligible();

-- ---------- 3. Job secret (never exposed to the CRM or the website) ------

create schema if not exists capi_private;
revoke all on schema capi_private from public, anon, authenticated;

create table if not exists capi_private.settings (
  id     int primary key default 1 check (id = 1),
  secret text not null
);
revoke all on capi_private.settings from public, anon, authenticated;
alter table capi_private.settings enable row level security; -- extra lock; the job functions run as owner

-- Random secret, generated once. Nobody has to copy it anywhere: the scheduler reads it here.
insert into capi_private.settings (id, secret)
values (1, replace(gen_random_uuid()::text, '-', '') || replace(gen_random_uuid()::text, '-', ''))
on conflict (id) do nothing;

create or replace function capi_private.check_secret(p_secret text)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  if p_secret is null or not exists (select 1 from capi_private.settings where secret = p_secret) then
    raise exception 'forbidden' using errcode = '42501';
  end if;
end;
$$;
revoke all on function capi_private.check_secret(text) from public, anon, authenticated;

-- ---------- 4. Functions for the scheduled job ----------------------------

-- Claims the leads that are due and returns them. Due = still eligible, never sent,
-- marked more than 2 hours ago (and less than 7 days ago, Meta's limit).
-- Claiming sets capi_sent_at right away, so two runs at the same time can never send the
-- same lead twice. If Meta then fails, the job calls capi_release() to retry next run.
create or replace function public.capi_claim_due(p_secret text, p_limit int default 50)
returns setof public.leads
language plpgsql
security definer
set search_path = public
as $$
begin
  perform capi_private.check_secret(p_secret);
  perform set_config('capi.job', 'on', true);
  return query
    with due as (
      select l.id from public.leads l
       where l.eligible
         and l.capi_sent_at is null
         and l.eligible_marked_at < now() - interval '2 hours'
         and l.eligible_marked_at > now() - interval '7 days'
       order by l.eligible_marked_at
       limit greatest(1, least(coalesce(p_limit, 50), 200))
       for update skip locked
    )
    update public.leads l set capi_sent_at = now()
      from due where l.id = due.id
    returning l.*;
end;
$$;

-- Gives a claimed lead back (Meta error, or test mode) so a later run sends it.
create or replace function public.capi_release(p_secret text, p_id uuid)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  perform capi_private.check_secret(p_secret);
  perform set_config('capi.job', 'on', true);
  update public.leads set capi_sent_at = null where id = p_id;
end;
$$;

revoke all on function public.capi_claim_due(text, int) from public;
revoke all on function public.capi_release(text, uuid) from public;
grant execute on function public.capi_claim_due(text, int) to anon, authenticated;
grant execute on function public.capi_release(text, uuid) to anon, authenticated;

-- =================== 10. Delete leads with a password ===================
create extension if not exists pgcrypto with schema extensions;

create schema if not exists crm_private;
revoke all on schema crm_private from public, anon, authenticated;

create table if not exists crm_private.delete_password (
  id   int primary key default 1 check (id = 1),
  hash text not null
);
alter table crm_private.delete_password enable row level security;
revoke all on crm_private.delete_password from public, anon, authenticated;

-- >>> Put your password between the quotes (at least 8 characters). <<<
insert into crm_private.delete_password (id, hash)
values (1, extensions.crypt('CHANGE-ME-PASSWORD', extensions.gen_salt('bf')))
on conflict (id) do update set hash = excluded.hash;

-- Deletes the given leads (and their history) if the password is right.
-- Returns how many leads were deleted. Wrong password: error "wrong_password".
create or replace function public.delete_leads_with_password(p_password text, p_ids uuid[])
returns int
language plpgsql
security definer
set search_path = public, extensions
as $$
declare
  n int;
begin
  if coalesce(auth.jwt() ->> 'role', '') <> 'authenticated' then
    raise exception 'not_logged_in' using errcode = '42501';
  end if;
  if p_password is null or not exists (
    select 1 from crm_private.delete_password where hash = extensions.crypt(p_password, hash)
  ) then
    perform pg_sleep(1); -- slows down guessing
    raise exception 'wrong_password' using errcode = '28P01';
  end if;
  delete from public.leads where id = any (p_ids);
  get diagnostics n = row_count;
  return n;
end;
$$;

revoke all on function public.delete_leads_with_password(text, uuid[]) from public, anon;
grant execute on function public.delete_leads_with_password(text, uuid[]) to authenticated;
