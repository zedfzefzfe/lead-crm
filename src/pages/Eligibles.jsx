import { useLeads } from '../lib/leads'
import LeadCard from '../components/LeadCard'
import PageHeader from '../components/PageHeader'
import { t } from '../lib/i18n'
import { CLIENT } from '../lib/constants'

// Leads confirmed eligible: credit or cash after the call (Bajaj), deposit paid (Crea'rt).
// Most recently updated first. Marking is final, so a lead never leaves this page.
export function useEligibles() {
  const { leads } = useLeads()
  return leads.filter((l) => l.eligible === true).sort((a, b) => (b.updated_at || '').localeCompare(a.updated_at || ''))
}

export default function Eligibles() {
  const { loading } = useLeads()
  const list = useEligibles()

  return (
    <div>
      <PageHeader title={t('elig.title')} subtitle={t('elig.subtitle', { x: list.length === 1 ? t('rel.lead') : t('rel.leads', { x: list.length }) })} />

      {loading && <p className="text-muted">{t('loading')}</p>}
      {!loading && list.length === 0 && (
        <div className="card px-6 py-12 text-center">
          <p className="font-medium">{t('elig.emptyTitle')}</p>
          <p className="mt-1 text-[13px] text-muted">{t('elig.emptyText')}</p>
        </div>
      )}

      <div className="grid gap-2.5 md:grid-cols-2 xl:grid-cols-3">
        {list.map((l) => (
          <div key={l.id} className="flex flex-col gap-1">
            <LeadCard lead={l} />
            {CLIENT.capiStatus && <CapiStatus lead={l} />}
          </div>
        ))}
      </div>
    </div>
  )
}

// Where the lead stands with Meta's Conversions API (sent by the scheduled job ~2 h after marking).
function CapiStatus({ lead }) {
  const fmt = (d) => new Date(d).toLocaleString(undefined, { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' })
  let cls = 'text-muted'
  let text
  if (lead.capi_sent_at) {
    cls = 'text-green-700'
    text = t('capi.sent', { x: fmt(lead.capi_sent_at) })
  } else if (lead.eligible_marked_at && Date.now() - new Date(lead.eligible_marked_at).getTime() > 7 * 864e5) {
    text = t('capi.tooOld')
  } else {
    text = t('capi.pending')
  }
  return <p className={`px-1 text-[12px] ${cls}`}>{text}</p>
}
