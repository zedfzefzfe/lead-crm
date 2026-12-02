import { useLeads } from '../lib/leads'
import PageHeader from '../components/PageHeader'
import { t } from '../lib/i18n'
import { isCapiLead } from '../components/SourceTag'

// "Publicités" — quality of leads per ad. Groups the UTM-tagged leads (from the new
// campaign) by ad set (utm_term) then by ad/creative (utm_content), and shows how many
// of each ad's leads became Éligible. Lets the team see which creative brings quality,
// not just volume, and decide which ads to turn off. Read-only, computed from leads
// already loaded — it writes nothing.

const MIN = 6 // below this many leads, the rate is too noisy to judge

function rate(n, d) {
  return d ? Math.round((n / d) * 100) : 0
}
function sum(ads, key) {
  return Object.values(ads).reduce((s, a) => s + a[key], 0)
}
function ratePill(eligible, total) {
  if (total < MIN) return 'text-muted' // not enough data yet
  const r = eligible / total
  if (r >= 0.08) return 'rounded bg-green-100 px-1.5 py-0.5 font-medium text-green-700'
  if (eligible === 0) return 'rounded bg-red-100 px-1.5 py-0.5 font-medium text-red-700'
  return 'text-ink'
}

export default function AdsPerformance() {
  const { leads, loading, error } = useLeads()
  if (loading) return <p className="text-muted">{t('loading')}</p>
  if (error) return <p className="text-red-600">{t('error', { x: error })}</p>

  const tagged = leads.filter(isCapiLead)
  const totalElig = tagged.filter((l) => l.eligible === true).length

  // adset (utm_term) -> ad (utm_content) -> { total, eligible }
  const byAdset = {}
  for (const l of tagged) {
    const adset = (l.utm_term || '').trim() || 'Sans ensemble'
    const ad = (l.utm_content || '').trim() || 'Sans nom'
    byAdset[adset] ||= {}
    byAdset[adset][ad] ||= { total: 0, eligible: 0 }
    byAdset[adset][ad].total += 1
    if (l.eligible === true) byAdset[adset][ad].eligible += 1
  }
  const adsets = Object.entries(byAdset).sort((a, b) => sum(b[1], 'total') - sum(a[1], 'total'))

  return (
    <div>
      <PageHeader
        title="Publicités"
        subtitle={`${tagged.length} leads taggés · ${totalElig} éligibles · quelle pub ramène les bons leads`}
      />

      <p className="mb-4 rounded-lg border border-line bg-sand/40 px-4 py-3 text-[12px] leading-relaxed text-muted">
        <b className="text-ink">Taux</b> = % des leads de cette pub devenus <b className="text-ink">éligibles</b> (la qualité, pas le volume).
        <span className="mx-1">·</span><span className="text-green-700">Vert</span> = garde, ça ramène des bons.
        <span className="mx-1">·</span><span className="text-red-700">Rouge</span> = candidat à couper (assez de leads, 0 éligible).
        <span className="mx-1">·</span>En gris = moins de {MIN} leads, trop tôt pour juger. Attends ~1–2 semaines avant de couper une pub.
      </p>

      {adsets.length === 0 && (
        <section className="card px-5 py-10 text-center text-[13px] text-muted">
          Aucun lead taggé pour l'instant. Dès que les nouvelles pubs commencent à livrer, chaque lead apparaîtra ici avec sa pub et son ensemble.
        </section>
      )}

      <div className="space-y-4">
        {adsets.map(([adset, ads]) => {
          const rows = Object.entries(ads).sort((a, b) => b[1].total - a[1].total)
          const at = sum(ads, 'total')
          const ae = sum(ads, 'eligible')
          return (
            <section key={adset} className="card overflow-hidden">
              <div className="flex items-center justify-between gap-3 border-b border-line px-5 py-3">
                <h2 className="truncate text-[14px] font-semibold text-ink">{adset}</h2>
                <span className="shrink-0 text-[12px] tabular-nums text-muted">
                  {at} leads · {ae} éligibles · {rate(ae, at)}%
                </span>
              </div>
              <table className="w-full text-[13px]">
                <thead className="bg-sand/50 text-[12px] text-muted [&_th]:px-5 [&_th]:py-2 [&_th]:font-medium">
                  <tr>
                    <th className="text-start">Publicité</th>
                    <th className="text-end">Leads</th>
                    <th className="text-end">Éligibles</th>
                    <th className="text-end">Taux</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-line">
                  {rows.map(([ad, s]) => (
                    <tr key={ad} className="[&_td]:px-5 [&_td]:py-2.5">
                      <td className="font-medium text-ink">{ad}</td>
                      <td className="text-end tabular-nums">{s.total}</td>
                      <td className="text-end tabular-nums">{s.eligible}</td>
                      <td className="text-end tabular-nums">
                        <span className={ratePill(s.eligible, s.total)}>{rate(s.eligible, s.total)}%</span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </section>
          )
        })}
      </div>
    </div>
  )
}
