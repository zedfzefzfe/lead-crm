import { useState } from 'react'
import { Link } from 'react-router-dom'
import { CLIENT, ITEM, SOURCE_LABELS } from '../lib/constants'
import { formatDateTime, formatMAD, telLink, whatsappLink } from '../lib/format'
import { canMarkEligible, EligibleToggle, NoteEditor, StatusSelect } from './QuickEdit'
import DeleteLeadButton from './DeleteLeadButton'
import SourceTag, { isCapiLead } from './SourceTag'
import { t, tv } from '../lib/i18n'

// Two columns for clients with a priority rule (CLIENT.priority): hot leads on the left,
// leads to check on the right. On phones the two columns become two tabs.
const COLUMNS = [
  { key: 'hot', icon: '🔥', head: 'border-gold bg-gold text-on-gold', count: 'bg-white/20', edge: 'border-s-gold' },
  { key: 'check', icon: '⚠️', head: 'border-amber-300 bg-amber-100 text-amber-950', count: 'bg-amber-200', edge: 'border-s-amber-400' },
]

export default function PriorityBoard({ leads }) {
  const [tab, setTab] = useState('hot')
  // A lead the team already marked eligible always stays with the hot ones.
  const groups = { hot: [], check: [] }
  leads.forEach((l) => groups[l.eligible || CLIENT.priority(l) ? 'hot' : 'check'].push(l))

  return (
    <div className="mt-4">
      <div className="mb-3 grid grid-cols-2 gap-1 rounded-lg border border-line bg-white p-1 lg:hidden">
        {COLUMNS.map((c) => (
          <button key={c.key} type="button" aria-pressed={tab === c.key} onClick={() => setTab(c.key)}
            className={`rounded-md border px-2 py-2 text-[13px] font-semibold ${tab === c.key ? c.head : 'border-transparent text-muted'}`}>
            {c.icon} {t(`prio.${c.key}.short`)} ({groups[c.key].length})
          </button>
        ))}
      </div>
      <div className="grid grid-cols-1 items-start gap-4 lg:grid-cols-2">
        {COLUMNS.map((c) => (
          <section key={c.key} aria-label={t(`prio.${c.key}`)}
            className={`${tab === c.key ? '' : 'hidden'} min-w-0 rounded-xl bg-sand/70 p-2 lg:block`}>
            <header className={`hidden items-center justify-between gap-3 rounded-lg border px-4 py-3 lg:flex ${c.head}`}>
              <div>
                <h2 className="text-[15px] font-semibold">{c.icon} {t(`prio.${c.key}`)}</h2>
                <p className="text-[12px] opacity-80">{t(`prio.${c.key}.hint`)}</p>
              </div>
              <span className={`rounded-full px-3 py-1 text-[16px] font-bold tabular-nums ${c.count}`}>{groups[c.key].length}</span>
            </header>
            <div className="grid grid-cols-1 gap-2 lg:mt-2">
              {groups[c.key].map((l) => <BoardCard key={l.id} lead={l} edge={c.edge} hot={c.key === 'hot'} />)}
              {groups[c.key].length === 0 && <p className="px-3 py-8 text-center text-[13px] text-muted">{t('prio.empty')}</p>}
            </div>
          </section>
        ))}
      </div>
    </div>
  )
}

// Why a lead is in the "to check" column.
function reason(lead) {
  const form = lead.notes || ''
  if (form.startsWith('⏸')) {
    const step = form.match(/étape (\d+\/\d+)/)
    return t('prio.why.incomplete') + (step ? ` (${step[1]})` : '')
  }
  if (/essai d'abord/i.test(form)) return t('prio.why.testride')
  if (!lead.paiement) return t('prio.why.nopayment')
  if (/cr[ée]dit/i.test(lead.paiement)) return lead.situation_pro ? tv(lead.situation_pro) : t('prio.why.nosituation')
  return t('prio.why.other')
}

function Chip({ children, className = 'bg-sand text-ink' }) {
  return <span className={`rounded-full px-2.5 py-0.5 text-[12px] font-medium ${className}`}>{children}</span>
}

function BoardCard({ lead, edge, hot }) {
  const form = lead.notes || ''
  const permis = form.match(/Permis: ([^\n·]+)/)?.[1].trim()
  const when = form.match(/📅 ([^\n·]+)/)?.[1].trim()
  const fixed = form.match(/Numéro corrigé: ([^\n]+)/)?.[1].trim()
  const phone = fixed || lead.telephone
  // Free text (leads added by hand) is shown as written; website answers become chips.
  const freeText = form && !/^[⏸⚠🔥🪪📅💳]/u.test(form) ? form : ''

  return (
    <article className={`card border-s-4 p-3 ${edge}`}>
      <div className="flex flex-wrap items-start justify-between gap-x-3 gap-y-2">
        <div className="min-w-[9.5rem] flex-1">
          <Link to={`/leads/${lead.id}`} className="block truncate text-[15px] font-semibold text-ink hover:text-gold-ink">{lead.nom}</Link>
          <p className="truncate text-[13px] text-muted">
            <span className="tabular-nums text-ink">{phone}</span>{lead.ville ? ` · ${lead.ville}` : ''}
          </p>
          {isCapiLead(lead) && <div className="mt-1"><SourceTag lead={lead} /></div>}
        </div>
        <div className="flex shrink-0 gap-1.5">
          <a href={telLink(phone)} className="btn-gold h-8 px-3 text-[13px]">{t('prio.call')}</a>
          <a href={whatsappLink({ ...lead, telephone: phone })} target="_blank" rel="noreferrer"
            className="btn h-8 bg-green-600 px-3 text-[13px] text-white hover:bg-green-700">WhatsApp</a>
        </div>
      </div>

      <div className="mt-2.5 flex flex-wrap gap-1.5">
        {!hot && <Chip className="bg-amber-100 text-amber-900">{reason(lead)}</Chip>}
        {lead[ITEM.key] && <Chip className="bg-gold/10 text-gold-ink">{lead[ITEM.key]}</Chip>}
        {lead.paiement && <Chip>{tv(lead.paiement)}</Chip>}
        {hot && lead.situation_pro && <Chip>{tv(lead.situation_pro)}</Chip>}
        {when && !/essai/i.test(when) && <Chip className={when === 'Ce mois-ci' ? 'bg-green-100 text-green-900' : 'bg-sand text-ink'}>{when}</Chip>}
        {permis && <Chip>{t('prio.permis')} : {permis}</Chip>}
        {lead.montant_acompte > 0 && <Chip>{t('deposit', { x: formatMAD(lead.montant_acompte) })}</Chip>}
      </div>
      {freeText && <p className="mt-2 line-clamp-2 whitespace-pre-line text-[13px] text-muted" title={freeText}>{freeText}</p>}

      <div className="mt-2 rounded-md border border-line bg-cream/60">
        <NoteEditor lead={lead} field={CLIENT.followUp ? 'suivi' : 'notes'} />
      </div>

      <footer className="mt-2 flex flex-wrap items-center gap-2">
        <div className="w-40"><StatusSelect lead={lead} /></div>
        {CLIENT.eligibleButton && (lead.eligible === true || canMarkEligible(lead)) && <EligibleToggle lead={lead} />}
        <span className="ms-auto text-[12px] text-muted">{formatDateTime(lead.created_at)} · {tv(SOURCE_LABELS[lead.source])}</span>
        {CLIENT.passwordDelete && <DeleteLeadButton lead={lead} />}
      </footer>
    </article>
  )
}
