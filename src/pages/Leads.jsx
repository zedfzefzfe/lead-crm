import { useMemo } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { useLeads } from '../lib/leads'
import { CLIENT, EXTRA_FIELDS, ITEM, STATUTS, SOURCES, SOURCE_LABELS } from '../lib/constants'
import { formatDate, formatMAD, toISODate } from '../lib/format'
import { EligibleToggle, NoteEditor, RelanceInput, StatusSelect } from '../components/QuickEdit'
import LeadCard from '../components/LeadCard'
import DeleteLeadButton from '../components/DeleteLeadButton'
import ContactPref from '../components/ContactPref'
import SourceTag, { isCapiLead } from '../components/SourceTag'
import { AttemptsBadge, isRelanceLead } from '../components/CallAttempts'
import PageHeader from '../components/PageHeader'
import { t, tv } from '../lib/i18n'

const FILTERS = ['q', 'statut', 'atelier', 'source', 'du', 'au']

// only: keeps the leads that pass this test, and adds a count per status (Bajaj "Leads qualifiés").
export default function Leads({ only }) {
  const { leads: all, loading, error, showAll, setShowAll, hiddenCount } = useLeads()
  const leads = useMemo(() => (only ? all.filter(only) : all), [all, only])
  // Filters live in the URL so they survive a refresh and can be shared.
  const [params, setParams] = useSearchParams()
  const f = Object.fromEntries(FILTERS.map((k) => [k, params.get(k) || '']))

  const setFilter = (key, value) => {
    const next = new URLSearchParams(params)
    value ? next.set(key, value) : next.delete(key)
    setParams(next, { replace: true })
  }

  const items = useMemo(() => [...new Set(leads.map((l) => l[ITEM.key]).filter(Boolean))].sort(), [leads])

  // Bajaj quick view: all leads by default; chips narrow to today / 7 / 30 days.
  // An explicit date filter (du/au) takes over the window.
  const view = params.get('vue') || 'all'
  const customDates = Boolean(f.du || f.au)
  const rangeFloor = useMemo(() => {
    if (!CLIENT.quickView || customDates || view === 'all') return null
    const d = new Date(); d.setHours(0, 0, 0, 0)
    if (view === '7d') d.setDate(d.getDate() - 6)
    else if (view === '30d') d.setDate(d.getDate() - 29)
    return toISODate(d)
  }, [view, customDates])
  const scoped = useMemo(
    () => (rangeFloor ? leads.filter((l) => toISODate(new Date(l.created_at)) >= rangeFloor) : leads),
    [leads, rangeFloor]
  )
  const hiddenOlder = leads.length - scoped.length

  const filtered = useMemo(() => {
    const q = f.q.toLowerCase().trim()
    const qDigits = q.replace(/\D/g, '')
    return scoped.filter((l) => {
      if (f.statut && l.statut !== f.statut) return false
      if (f.atelier && l[ITEM.key] !== f.atelier) return false
      if (f.source && l.source !== f.source) return false
      const day = toISODate(new Date(l.created_at)) // local day
      if (f.du && day < f.du) return false
      if (f.au && day > f.au) return false
      if (q) {
        const inName = (l.nom || '').toLowerCase().includes(q)
        const inPhone = qDigits && (l.telephone || '').replace(/\D/g, '').includes(qDigits)
        if (!inName && !inPhone) return false
      }
      return true
    })
  }, [scoped, f.q, f.statut, f.atelier, f.source, f.du, f.au])

  const hasFilters = FILTERS.some((k) => f[k])

  return (
    <div>
      <PageHeader title={t(only ? 'nav.qualified' : 'nav.leads')} subtitle={hasFilters ? t('leads.countOf', { x: filtered.length, y: scoped.length }) : t('leads.count', { x: scoped.length })}>
        <Link to="/ajouter" className="btn-gold hidden md:inline-flex">
          <span className="text-[16px] leading-none">+</span> {t('nav.add')}
        </Link>
      </PageHeader>

      {/* Focus on the current ateliers (Crea'rt): other leads are hidden, not deleted */}
      {CLIENT.focusAteliers && (
        <div className={`mb-3 flex flex-wrap items-center gap-x-3 gap-y-1 rounded-md border px-3 py-2 text-[13px] ${showAll ? 'border-line bg-white text-muted' : 'border-gold/40 bg-gold/5 text-ink'}`}>
          <span>
            {showAll ? t('focus.all') : <>{t('focus.on')} <strong className="font-semibold">{CLIENT.focusLabel}</strong>{hiddenCount > 0 && <span className="text-muted"> · {t('focus.hidden', { x: hiddenCount })}</span>}</>}
          </span>
          <button type="button" onClick={() => setShowAll(!showAll)} className="font-medium text-gold-ink underline-offset-2 hover:underline">
            {showAll ? t('focus.back') : t('focus.showAll')}
          </button>
        </div>
      )}

      {/* Bajaj quick view: all by default; chips narrow the window */}
      {CLIENT.quickView && (
        <div className="mb-3 flex flex-wrap items-center gap-2 text-[13px]">
          <span className="text-muted">{t('view.label')}</span>
          {[['today', 'view.today'], ['7d', 'view.7d'], ['30d', 'view.30d'], ['all', 'view.all']].map(([v, k]) => (
            <button
              key={v}
              type="button"
              onClick={() => setFilter('vue', v === 'all' ? '' : v)}
              className={`rounded-full border px-3 py-1 font-medium ${view === v && !customDates ? 'border-gold/50 bg-gold/10 text-ink' : 'border-line bg-white text-muted hover:text-ink'}`}
            >
              {t(k)}
            </button>
          ))}
          {hiddenOlder > 0 && <span className="text-muted">· {t('view.hidden', { x: hiddenOlder })}</span>}
        </div>
      )}

      {only && <StatusCounts leads={scoped} value={f.statut} onChange={(v) => setFilter('statut', v)} />}

      {/* Filters */}
      <div className="grid grid-cols-3 items-center gap-2 md:flex md:flex-wrap">
        <div className="relative col-span-3 md:w-72">
          <svg viewBox="0 0 24 24" className="pointer-events-none absolute start-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
            <circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" />
          </svg>
          <input className="input ps-8" placeholder={t('leads.search')} value={f.q} onChange={(e) => setFilter('q', e.target.value)} />
        </div>
        <Select value={f.statut} onChange={(v) => setFilter('statut', v)} placeholder={t('leads.status')} options={STATUTS.map((s) => [s, tv(s)])} />
        <Select value={f.source} onChange={(v) => setFilter('source', v)} placeholder={t('leads.source')}
          options={SOURCES.map((s) => [s, tv(SOURCE_LABELS[s])])} />
        <Select value={f.atelier} onChange={(v) => setFilter('atelier', v)} placeholder={tv(ITEM.label)} options={items} />
        <div className="col-span-3 flex items-center gap-1.5 text-[13px] text-muted">
          <input type="date" aria-label={t('leads.from')} className="input flex-1 md:w-[9.5rem] md:flex-none" value={f.du} onChange={(e) => setFilter('du', e.target.value)} />
          <span className="rtl:-scale-x-100">→</span>
          <input type="date" aria-label={t('leads.to')} className="input flex-1 md:w-[9.5rem] md:flex-none" value={f.au} onChange={(e) => setFilter('au', e.target.value)} />
        </div>
        {hasFilters && (
          <button className="h-9 rounded-md px-2.5 text-[13px] font-medium text-muted hover:bg-sand hover:text-ink"
            onClick={() => setParams({}, { replace: true })}>
            {t('leads.reset')}
          </button>
        )}
      </div>

      {loading && <p className="mt-6 text-muted">{t('loading')}</p>}
      {error && <p className="mt-6 text-red-600">{t('error', { x: error })}</p>}
      {!loading && filtered.length === 0 && (
        <div className="card mt-4 px-6 py-12 text-center">
          <p className="font-medium">{t('leads.empty')}</p>
          <p className="mt-1 text-[13px] text-muted">{hasFilters ? t('leads.emptyFiltered') : t('leads.emptyAll')}</p>
        </div>
      )}

      {/* Mobile: cards */}
      <div className="mt-4 grid gap-2.5 md:hidden">
        {filtered.map((l) => <LeadCard key={l.id} lead={l} />)}
      </div>

      {/* Desktop: table */}
      {filtered.length > 0 && (
        <div className="card mt-4 hidden overflow-x-auto md:block">
          <table className="w-full text-[13px]">
            <thead className="border-b border-line bg-sand/50 text-[12px] text-muted [&_th]:text-start">
              <tr>
                <th className="px-4 py-2.5 font-medium">{t('col.client')}</th>
                <th className="px-3 py-2.5 font-medium">{tv(ITEM.label)}</th>
                <th className="px-3 py-2.5 font-medium">{t('leads.status')}</th>
                <th className={`${CLIENT.followUp ? 'w-[18%]' : 'w-[26%]'} min-w-[10rem] px-4 py-2.5 font-medium`}>{t('col.note')}</th>
                {CLIENT.followUp && <th className="w-[20%] min-w-[11rem] px-4 py-2.5 font-medium">{t('col.suivi')}</th>}
                {/* Extra client fields share one column: the first one, the others as a small line below */}
                {EXTRA_FIELDS.length > 0 && <th className="px-4 py-2.5 font-medium">{tv(EXTRA_FIELDS[0].label)}</th>}
                {CLIENT.showContactPref && <th className="px-4 py-2.5 font-medium">{t('col.contactPref')}</th>}
                {CLIENT.quickRelance && <th className="px-4 py-2.5 font-medium">{t('col.relance')}</th>}
                <th className="px-3 py-2.5 font-medium text-end!">{t('col.received')}</th>
                {CLIENT.eligibleButton && <th className="px-2 py-2.5 font-medium text-center!">{t('col.eligible')}</th>}
                {CLIENT.passwordDelete && <th className="w-10 px-1 py-2.5"><span className="sr-only">{t('del.button')}</span></th>}
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {filtered.map((l) => (
                <tr key={l.id} className="align-top transition-colors hover:bg-sand/30">
                  <td className="px-4 py-3">
                    <Link to={`/leads/${l.id}`} title={l.nom} className="block max-w-[16rem] truncate font-medium text-ink hover:text-gold-ink">
                      {l.nom}
                    </Link>
                    <p className="mt-0.5 whitespace-nowrap tabular-nums text-muted">{l.telephone}{l.ville ? ` · ${l.ville}` : ''}</p>
                    {isCapiLead(l) && <div className="mt-1"><SourceTag lead={l} /></div>}
                  </td>
                  <td className="px-3 py-3">
                    <span className="block min-w-[6.5rem] max-w-[9rem] text-ink">{l[ITEM.key] || '—'}</span>
                    {l.montant_acompte > 0 && <p className="mt-0.5 whitespace-nowrap text-[12px] text-muted">{t('deposit', { x: formatMAD(l.montant_acompte) })}</p>}
                  </td>
                  <td className="min-w-[11rem] px-3 py-2">
                    <StatusSelect lead={l} />
                    {isRelanceLead(l) && <AttemptsBadge lead={l} className="mt-1.5 ms-1" />}
                  </td>
                  <td className="px-2 py-1.5"><NoteEditor lead={l} readOnly={CLIENT.followUp} /></td>
                  {CLIENT.followUp && <td className="px-2 py-1.5"><NoteEditor lead={l} field="suivi" /></td>}
                  {EXTRA_FIELDS.length > 0 && (
                    <td className="whitespace-nowrap px-4 py-3 text-ink">
                      {tv(l[EXTRA_FIELDS[0].key]) || <span className="text-muted">—</span>}
                      {EXTRA_FIELDS.slice(1).map((x) => l[x.key] && <p key={x.key} className="mt-0.5 text-[12px] text-muted" title={tv(x.label)}>{tv(l[x.key])}</p>)}
                    </td>
                  )}
                  {CLIENT.showContactPref && <td className="px-4 py-2.5"><ContactPref value={l.contact_pref} /></td>}
                  {CLIENT.quickRelance && <td className="px-3 py-2"><RelanceInput lead={l} /></td>}
                  <td className="whitespace-nowrap px-3 py-3 text-end text-muted">
                    <span className="tabular-nums">{formatDate(l.created_at)}</span>
                    <p className="mt-0.5 text-[12px]">{tv(SOURCE_LABELS[l.source])}</p>
                  </td>
                  {CLIENT.eligibleButton && <td className="px-2 py-3 text-center"><EligibleToggle lead={l} /></td>}
                  {CLIENT.passwordDelete && <td className="px-1 py-2.5 text-center"><DeleteLeadButton lead={l} /></td>}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}

// Where these leads stand now: one chip per status, a click filters the list.
function StatusCounts({ leads, value, onChange }) {
  const count = (s) => leads.filter((l) => l.statut === s).length
  const sold = leads.filter((l) => CLIENT.won.includes(l.statut)).length
  return (
    <div className="mb-3 flex flex-wrap items-center gap-2 text-[13px]">
      {STATUTS.map((s) => (
        <button
          key={s}
          type="button"
          aria-pressed={value === s}
          onClick={() => onChange(value === s ? '' : s)}
          className={`flex items-center gap-1.5 rounded-md border px-3 py-1.5 ${value === s ? 'border-gold/50 bg-gold/10 text-ink' : 'border-line bg-white text-muted hover:text-ink'}`}
        >
          <span className={`h-2 w-2 rounded-full ${CLIENT.statutStyles[s]}`} />
          {tv(s)}
          <strong className="font-semibold tabular-nums text-ink">{count(s)}</strong>
        </button>
      ))}
      {leads.length > 0 && <span className="text-muted">{t('qualified.sold', { x: sold, y: leads.length })}</span>}
    </div>
  )
}

// Compact dropdown filter. options: ['A', 'B'] or [['value', 'Label'], …]
function Select({ value, onChange, placeholder, options }) {
  return (
    <select
      value={value}
      onChange={(e) => onChange(e.target.value)}
      className={`input min-w-0 pe-7 md:w-auto md:max-w-[12rem] ${value ? 'border-gold/50 bg-gold/5 font-medium' : 'text-muted'}`}
    >
      <option value="">{placeholder}</option>
      {options.map((o) => {
        const [v, label] = Array.isArray(o) ? o : [o, o]
        return <option key={v} value={v}>{label}</option>
      })}
    </select>
  )
}
