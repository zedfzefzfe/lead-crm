// Small gold tag shown under a lead's name when the lead came from the new
// UTM-tagged campaign. It shows the ad/creative name (utm_content) so the team can
// see at a glance which ad each lead came from; the tooltip adds the ad set.
//
// How we tell that campaign apart: its ads tag the URL with readable NAMES
// (utm_campaign = "sales compagne", via {{campaign.name}}), while the older ads
// tag with Meta's numeric IDs (e.g. "120252184919550742", via {{campaign.id}}).
// So a lead is from the tracked campaign only when its utm_campaign contains a
// letter — a real campaign name — rather than being just an ID number.
//
// Display-only: it reads the utm_* fields already present on the lead and renders
// nothing otherwise, so it can never break lead loading.
export const isCapiLead = (lead) => /[a-z]/i.test(String((lead && lead.utm_campaign) || ''))

// UTM values arrive URL-encoded: Meta sends spaces as "+" (and sometimes %20),
// so the same ad can show up as "Nouvelle publicité - Copie" AND
// "Nouvelle+publicité+-+Copie". Decode to one clean, human-readable string so the
// same ad groups together and reads cleanly. Never throws on malformed input.
export function cleanUtm(s) {
  const raw = String(s || '').trim()
  if (!raw) return ''
  try {
    return decodeURIComponent(raw.replace(/\+/g, ' '))
  } catch (e) {
    return raw.replace(/\+/g, ' ')
  }
}

export default function SourceTag({ lead, className = '' }) {
  if (!isCapiLead(lead)) return null
  const label = cleanUtm(lead.utm_content) || 'Meta'
  // Tooltip shows which ad set + which ad the lead came from.
  const detail = [cleanUtm(lead.utm_term), cleanUtm(lead.utm_content)].filter(Boolean).join(' · ') || 'Meta'
  return (
    <span
      title={detail}
      className={`inline-flex max-w-[180px] items-center gap-1 whitespace-nowrap rounded border border-gold/40 bg-gold/10 px-1.5 py-[1px] text-[10px] font-semibold uppercase tracking-wide text-gold-ink ${className}`}
    >
      <span className="inline-block h-1.5 w-1.5 shrink-0 rounded-full bg-gold" aria-hidden="true" />
      <span className="truncate">{label}</span>
    </span>
  )
}
