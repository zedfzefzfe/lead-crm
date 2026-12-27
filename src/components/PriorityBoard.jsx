import { useState } from 'react'
import { Link } from 'react-router-dom'
import { CLIENT, EXTRA_FIELDS, ITEM, SOURCE_LABELS } from '../lib/constants'
import { formatDate, formatMAD } from '../lib/format'
import { EligibleToggle, NoteEditor, StatusSelect } from './QuickEdit'
import LeadCard from './LeadCard'
import { AttemptsBadge, isRelanceLead } from './CallAttempts'
import DeleteLeadButton from './DeleteLeadButton'
import SourceTag, { isCapiLead } from './SourceTag'
import { t, tv } from '../lib/i18n'

// Two columns for clients with a priority rule (CLIENT.priority): hot leads on the left,
// leads to check on the right. On phones the two columns become two tabs.
const COLUMNS = [
  { key: 'hot', icon: '🔥', head: 'border-gold bg-gold text-on-gold', count: 'bg-white/20' },
  { key: 'check', icon: '⚠️', head: 'border-amber-300 bg-amber-100 text-amber-950', count: 'bg-amber-200' },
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
            {/* Desktop: the same cells as the list, wrapped on three lines to fit half the screen */}
            <div className="card mt-2 hidden divide-y divide-line text-[13px] lg:block">
              {groups[c.key].map((l) => <BoardRow key={l.id} lead={l} />)}
              {groups[c.key].length === 0 && <p className="px-3 py-8 text-center text-muted">{t('prio.empty')}</p>}
            </div>
            {/* Phones: the same cards as before */}
            <div className="grid grid-cols-1 gap-2.5 lg:hidden">
              {groups[c.key].map((l) => <LeadCard key={l.id} lead={l} />)}
              {groups[c.key].length === 0 && <p className="px-3 py-8 text-center text-[13px] text-muted">{t('prio.empty')}</p>}
            </div>
          </section>
        ))}
      </div>
    </div>
  )
}

function BoardRow({ lead: l }) {
  return (
    <div className="grid grid-cols-3 items-start gap-y-1 py-1 transition-colors hover:bg-sand/30">
      <div className="min-w-0 px-4 py-2">
        <Link to={`/leads/${l.id}`} title={l.nom} className="block max-w-[16rem] truncate font-medium text-ink hover:text-gold-ink">
          {l.nom}
        </Link>
        <p className="mt-0.5 tabular-nums text-muted">{l.telephone}{l.ville ? ` · ${l.ville}` : ''}</p>
        {isCapiLead(l) && <div className="mt-1"><SourceTag lead={l} /></div>}
      </div>
      <div className="min-w-0 px-3 py-2">
        <span className="block text-ink">{l[ITEM.key] || '—'}</span>
        {l.montant_acompte > 0 && <p className="mt-0.5 text-[12px] text-muted">{t('deposit', { x: formatMAD(l.montant_acompte) })}</p>}
      </div>
      <div className="min-w-0 px-3 py-1">
        <StatusSelect lead={l} />
        {isRelanceLead(l) && <AttemptsBadge lead={l} className="mt-1.5 ms-1" />}
      </div>

      <div className="min-w-0 px-2"><NoteEditor lead={l} readOnly={CLIENT.followUp} /></div>
      <div className="min-w-0 px-2">{CLIENT.followUp && <NoteEditor lead={l} field="suivi" />}</div>
      <div className="min-w-0 px-4 py-1.5 text-ink">
        {EXTRA_FIELDS.length > 0 && (
          <>
            {tv(l[EXTRA_FIELDS[0].key]) || <span className="text-muted">—</span>}
            {EXTRA_FIELDS.slice(1).map((x) => l[x.key] && <p key={x.key} className="mt-0.5 text-[12px] text-muted" title={tv(x.label)}>{tv(l[x.key])}</p>)}
          </>
        )}
      </div>

      <div className="px-4 py-1.5 text-muted">
        <span className="tabular-nums">{formatDate(l.created_at)}</span>
        <p className="mt-0.5 text-[12px]">{tv(SOURCE_LABELS[l.source])}</p>
      </div>
      <div className="px-2 py-2 text-center">{CLIENT.eligibleButton && <EligibleToggle lead={l} />}</div>
      <div className="px-3 py-1 text-end">{CLIENT.passwordDelete && <DeleteLeadButton lead={l} />}</div>
    </div>
  )
}
