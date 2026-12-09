-- =====================================================================
-- Girl's House CRM — run the Meta "Purchase" job every 15 minutes.
-- Run AFTER schema-girlhouse.sql, once the CRM is online on Vercel.
-- ⚠️ Replace ADRESSE-DU-CRM-GIRLHOUSE.vercel.app below by the real CRM address, then Run.
-- =====================================================================

-- ---------- 4. Scheduler (every 15 min) ----------
create extension if not exists pg_cron;
create extension if not exists pg_net;

-- Calls the job once (also handy to test it by hand: select public.capi_run_job();)
create or replace function public.capi_run_job()
returns bigint
language sql
security definer
set search_path = public
as $$
  select net.http_post(
    url := 'https://ADRESSE-DU-CRM-GIRLHOUSE.vercel.app/api/capi-qualified',
    headers := jsonb_build_object('Content-Type', 'application/json',
                                  'x-job-secret', (select secret from capi_private.settings where id = 1)),
    body := '{}'::jsonb,
    timeout_milliseconds := 30000
  );
$$;
revoke all on function public.capi_run_job() from public, anon, authenticated;

-- Every 15 minutes (same name = replaces the previous schedule).
select cron.schedule('capi-qualified-leads', '*/15 * * * *', 'select public.capi_run_job();');
