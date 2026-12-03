// Vercel Function: POST /api/capi-qualified  (Crea'rt CRM, deployed on Vercel)
// Same job as functions/api/capi-qualified.js (Bajaj, Cloudflare Pages): called every 15 min by
// Supabase pg_cron (supabase/migrations/20261204_creart_eligible_capi.sql), sends a Meta
// Conversions API event for each lead marked "Éligible" 2 h+ ago and never sent.
// Env (Vercel > Project > Settings > Environment Variables):
//   META_CAPI_TOKEN      (secret, required)  Conversions API access token of the Crea'rt pixel
//   META_DATASET_ID      2383779815693476     Crea'rt pixel
//   CAPI_EVENT_NAME      Purchase
//   CAPI_VALUE           200                  deposit, in CAPI_CURRENCY
//   CAPI_CURRENCY        MAD
//   CAPI_SOURCE_LABEL    Crea'rt CRM
//   META_CAPI_TEST_CODE  (optional)           e.g. TEST12345 -> Events Manager > Test events only
//   VITE_SUPABASE_URL / VITE_SUPABASE_ANON_KEY (already set for the CRM)
import { runJob } from '../server/capi.js'

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store')
  if (req.method !== 'POST') return res.status(405).json({ ok: false, reason: 'method not allowed' })
  let result
  try {
    result = await runJob(process.env, req.headers['x-job-secret'])
  } catch (e) {
    console.error('[capi] job error:', e && e.message)
    result = { status: 500, body: { ok: false, reason: 'job error' } }
  }
  return res.status(result.status).json(result.body)
}
