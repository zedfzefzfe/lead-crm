-- =====================================================================
-- Girl's House — CRM schema (orders from Instagram, WhatsApp and the landing page)
-- For a NEW, separate Supabase project (not Crea'rt, not Bajaj).
-- 1. Replace VOTRE_EMAIL@exemple.com (section 5) by your login email.
-- 2. Paste this whole file into Supabase > SQL Editor > New query > Run.
-- Safe to run more than once. The Meta scheduler is in girlhouse-capi-cron.sql (run it
-- after the CRM is online, once its address is known).
-- =====================================================================

-- ---------- 1. Tables ----------------------------------------------------

create table if not exists public.leads (
  id                uuid primary key default gen_random_uuid(),
  created_at        timestamptz not null default now(),
  updated_at        timestamptz not null default now(),
  nom               text not null,
  telephone         text not null,
  ville             text,
  produit           text,                       -- product ordered (free text: name / reference)
  taille            text,                       -- size (S, M, L, XL, XXL, 3XL)
  couleur           text,                       -- colour (Gris, Écru)
  source            text not null default 'autre'
                    check (source in ('landing', 'whatsapp', 'instagram', 'autre')),
  statut            text not null default 'Nouveau'
                    check (statut in ('Nouveau', 'Contacté', 'Pas de réponse', 'Confirmée',
                                      'Expédiée', 'Livrée', 'Annulée', 'Retournée')),
  raison            text
                    check (raison in ('Pas de réponse', 'Prix', 'Taille indisponible', 'Frais de livraison',
                                      'A changé d''avis', 'Commande en double', 'Faux numéro', 'Autre')),
  montant_acompte   numeric not null default 0 check (montant_acompte >= 0),  -- order total (DH), shown as "Total"
  prochaine_relance date,
  notes             text not null default '',
  updated_by        text,
  -- Meta: "Confirmée" button + Conversions API (section 6)
  eligible           boolean not null default false,
  eligible_marked_at timestamptz,
  capi_sent_at       timestamptz,
  fb_fbc             text,   -- Meta click / browser ids sent by the landing page (optional)
  fb_fbp             text,
  fb_fbclid          text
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

-- Landing page (anonymous): may only create a brand-new order, never marked confirmed.
-- It may send the order total (montant_acompte). Cannot read anything.
drop policy if exists "anon_insert_new_leads" on public.leads;
create policy "anon_insert_new_leads" on public.leads
  for insert to anon
  with check (statut = 'Nouveau' and montant_acompte between 0 and 100000
              and eligible = false and capi_sent_at is null and eligible_marked_at is null);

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


-- ---------- 5. Admins (can delete orders, and undo "Confirmée") ----------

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

-- ---------- 6. "Commande confirmée" (eligible) + Meta Conversions API "Purchase" ----------
-- Confirming an order on the phone marks it eligible; ~2 h later the scheduled job sends a
-- Purchase (value = order total) to the Girl's House pixel, once per order.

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
