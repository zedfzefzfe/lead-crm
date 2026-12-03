import { useEffect, useState } from 'react'
import { useLeads } from '../lib/leads'
import { CLIENT, STATUTS } from '../lib/constants'
import { StatusDot } from './StatusBadge'
import { t, tv } from '../lib/i18n'
import { toISODate } from '../lib/format'

// Small controls to edit a lead straight from the list (no need to open the lead page).
// Every change is saved right away and pushed to the whole team by Realtime.

function useSave(lead) {
  const { updateLead, notify } = useLeads()
  return async (changes) => {
    try {
      await updateLead(lead.id, changes)
    } catch (e) {
      notify(t('error', { x: e.message }))
    }
  }
}

// Status dropdown that looks like the status badge (coloured dot + label).
export function StatusSelect({ lead }) {
  const save = useSave(lead)
  return (
    <div className="relative inline-flex w-full max-w-[14rem] items-center">
      <StatusDot statut={lead.statut} className="pointer-events-none absolute start-2.5" />
      <select
        value={lead.statut}
        onChange={(e) => save({ statut: e.target.value })}
        aria-label={t('leads.status')}
        className="h-8 w-full cursor-pointer appearance-none rounded-md border border-line bg-white ps-6 pe-7 text-[13px] font-medium text-ink outline-none hover:bg-sand/50 focus:border-gold focus:ring-3 focus:ring-gold/15"
      >
        {STATUTS.map((s) => (
          <option key={s} value={s}>
            {tv(s)}
          </option>
        ))}
      </select>
      <svg viewBox="0 0 10 6" className="pointer-events-none absolute end-2.5 h-1.5 w-2.5 text-muted" fill="none" stroke="currentColor" strokeWidth="1.5">
        <path d="M1 1l4 4 4-4" />
      </svg>
    </div>
  )
}

// Note shown beside the lead; click it, type the result of the call, it saves when you leave the field.
// field: 'notes' (default) or 'suivi' (Crea'rt: the team's follow-up, apart from the form answers).
// readOnly: show the text only (Crea'rt form answers in the list; still editable on the lead page).
export function NoteEditor({ lead, field = 'notes', readOnly = false }) {
  const save = useSave(lead)
  const value = lead[field] || ''
  const addKey = field === 'suivi' ? 'suivi.add' : 'note.add'
  const [draft, setDraft] = useState(value)
  const [editing, setEditing] = useState(false)

  // Follow changes made by teammates, unless this person is typing.
  useEffect(() => {
    if (!editing) setDraft(value)
  }, [value, editing])

  const commit = () => {
    setEditing(false)
    if (draft.trim() !== value.trim()) save({ [field]: draft.trim() })
  }

  if (readOnly) {
    return (
      <div title={value} className="px-2.5 py-1.5 text-[13px] leading-snug">
        {value ? <span className="line-clamp-2 whitespace-pre-line text-ink">{value}</span> : <span className="text-muted/70">—</span>}
      </div>
    )
  }

  if (!editing) {
    return (
      <button
        type="button"
        onClick={() => setEditing(true)}
        title={value || t(addKey)}
        className="block min-h-8 w-full rounded-md border border-transparent px-2.5 py-1.5 text-start text-[13px] leading-snug hover:border-line hover:bg-white"
      >
        {value ? <span className="line-clamp-2 whitespace-pre-line text-ink">{value}</span> : <span className="text-muted/70">{t(addKey)}</span>}
      </button>
    )
  }

  return (
    <textarea
      autoFocus
      rows={3}
      value={draft}
      placeholder={t(field === 'suivi' ? 'suivi.placeholder' : 'note.placeholder')}
      onFocus={(e) => e.currentTarget.setSelectionRange(draft.length, draft.length)}
      onChange={(e) => setDraft(e.target.value)}
      onBlur={commit}
      onKeyDown={(e) => {
        if (e.key === 'Enter' && !e.shiftKey) {
          e.preventDefault()
          e.currentTarget.blur()
        } else if (e.key === 'Escape') {
          setDraft(value)
          setEditing(false)
        }
      }}
      className="block w-full resize-none rounded-md border border-gold bg-white px-2.5 py-1.5 text-[13px] leading-snug outline-none ring-3 ring-gold/15 placeholder:text-muted/70"
    />
  )
}

// Follow-up date. Any date up to today puts the lead in "À relancer aujourd'hui".
export function RelanceInput({ lead }) {
  const save = useSave(lead)
  const today = toISODate(new Date())
  const tomorrow = toISODate(new Date(Date.now() + 864e5))
  const value = lead.prochaine_relance || ''
  const late = value && value < today

  return (
    <div className="flex items-center gap-1">
      <input
        type="date"
        value={value}
        aria-label={t('lead.nextFollowUp')}
        onChange={(e) => save({ prochaine_relance: e.target.value || null })}
        className={`h-8 w-[8.75rem] rounded-md border px-2 text-[13px] outline-none focus:border-gold ${
          late ? 'border-red-200 bg-red-50 text-red-700' : value ? 'border-line bg-white' : 'border-line bg-white text-muted'
        }`}
      />
      {value ? (
        <button
          type="button"
          title={t('relance.remove')}
          onClick={() => save({ prochaine_relance: null })}
          className="rounded-md px-1.5 text-muted hover:text-red-600"
        >
          ×
        </button>
      ) : (
        <button
          type="button"
          title={t('relance.tomorrowTitle')}
          onClick={() => save({ prochaine_relance: tomorrow })}
          className="h-8 whitespace-nowrap rounded-md px-2 text-[13px] font-medium text-gold-ink hover:bg-sand"
        >
          {t('relance.tomorrow')}
        </button>
      )}
    </div>
  )
}


// Can the "Marquer éligible" button show for this lead? (always true for clients without eligibleStatuses)
export const canMarkEligible = (lead) => !CLIENT.eligibleStatuses || CLIENT.eligibleStatuses.includes(lead.statut)

// "Éligible" button (Bajaj): the salesperson confirmed on the phone that the client qualifies
// for credit or cash. Marking asks for one confirmation and is final: once eligible, the lead
// stays eligible (it cannot be un-marked, so it never leaves the "Éligibles" page).
// Only updates the `eligible` field; independent of the status.
export function EligibleToggle({ lead }) {
  const save = useSave(lead)
  const { isAdmin } = useLeads()
  const [confirming, setConfirming] = useState(null) // 'mark' | 'unmark' | null
  const [busy, setBusy] = useState(false)
  const [checked, setChecked] = useState(false) // 2nd step (CLIENT.eligibleCheck): box to tick before confirming

  const open = (what) => { setChecked(false); setConfirming(what) }
  const apply = async () => {
    setBusy(true)
    const changes = { eligible: confirming === 'mark' }
    // Crea'rt: marking also moves the lead to "Acompte payé" (unless already further along)
    if (confirming === 'mark' && CLIENT.eligibleSetsStatus && !(CLIENT.won || []).includes(lead.statut)) {
      changes.statut = CLIENT.eligibleSetsStatus
    }
    await save(changes)
    setBusy(false)
    setConfirming(null)
  }

  const check = (
    <svg viewBox="0 0 24 24" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M5 12.5l4.5 4.5L19 7.5" />
    </svg>
  )
  const badge = 'inline-flex h-7 items-center gap-1 whitespace-nowrap rounded-full bg-green-600 px-3 text-[12px] font-semibold text-white shadow-[0_0_0_3px_rgba(22,163,74,0.14)]'

  let control
  if (lead.eligible === true) {
    // Final for the team. Admins only can remove it, in case it was marked by mistake.
    control = isAdmin ? (
      <button type="button" onClick={() => open('unmark')} title={t('eligible.adminUndo')} className={`${badge} transition-colors hover:bg-green-700`}>
        {check}
        {t('eligible.on')}
      </button>
    ) : (
      <span title={t('eligible.locked')} className={badge}>
        {check}
        {t('eligible.on')}
      </span>
    )
  } else if (!canMarkEligible(lead)) {
    // Not reached on the phone yet (Nouveau, Pas de réponse, Perdu…): no button, just a quiet dash.
    return (
      <span title={t('eligible.notYet')} className="inline-block cursor-default px-2 text-[13px] text-muted/60">
        —
      </span>
    )
  } else {
    control = (
      <button type="button" onClick={() => open('mark')} title={t('eligible.tooltip')} className="glow-btn">
        <span>
          <svg viewBox="0 0 24 24" className="h-3.5 w-3.5" fill="currentColor" aria-hidden="true">
            <path d="M12 2.5l1.9 5.6 5.6 1.9-5.6 1.9L12 17.5l-1.9-5.6L4.5 10l5.6-1.9zM18.5 15l.9 2.6 2.6.9-2.6.9-.9 2.6-.9-2.6-2.6-.9 2.6-.9z" />
          </svg>
          {t('eligible.mark')}
        </span>
      </button>
    )
  }

  const unmark = confirming === 'unmark'
  return (
    <>
      {control}
      {confirming && (
        <div className="fixed inset-0 z-40 grid place-items-center bg-ink/40 px-4" onClick={() => !busy && setConfirming(null)}>
          <div className="card w-full max-w-md p-6 text-start" role="dialog" aria-modal="true" onClick={(e) => e.stopPropagation()}>
            <div className={`mb-4 grid h-10 w-10 place-items-center rounded-full ${unmark ? 'bg-red-50 text-red-600' : 'bg-green-50 text-green-700'}`}>
              {unmark ? (
                <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M3 12a9 9 0 1 0 3-6.7L3 8M3 3v5h5" />
                </svg>
              ) : (
                <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1.9.4 1.8.7 2.7a2 2 0 0 1-.5 2.1L8 9.8a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.7.7a2 2 0 0 1 1.7 2z" />
                </svg>
              )}
            </div>
            <h2 className="whitespace-normal text-[17px] font-semibold text-ink">{t(unmark ? 'eligible.undoTitle' : 'eligible.confirmTitle')}</h2>
            <p className="mt-1.5 whitespace-normal text-[14px] font-normal text-muted">{t(unmark ? 'eligible.undoText' : 'eligible.confirmText', { x: lead.nom })}</p>
            {!unmark && CLIENT.eligibleCheck && (
              <label className="mt-4 flex cursor-pointer items-start gap-2.5 rounded-lg border border-line bg-sand/60 p-3 text-[14px] font-normal whitespace-normal text-ink">
                <input type="checkbox" className="mt-0.5 h-4 w-4 shrink-0 accent-green-600" checked={checked} onChange={(e) => setChecked(e.target.checked)} />
                <span>{t('eligible.check')}</span>
              </label>
            )}
            <div className="mt-6 flex justify-end gap-2">
              <button type="button" className="btn-ghost" disabled={busy} onClick={() => setConfirming(null)}>{t('cancel')}</button>
              <button
                type="button"
                className={`btn text-white disabled:cursor-not-allowed disabled:opacity-40 ${unmark ? 'bg-red-600 hover:bg-red-700' : 'bg-green-600 hover:bg-green-700'}`}
                disabled={busy || (!unmark && CLIENT.eligibleCheck && !checked)}
                onClick={apply}
              >
                {t(unmark ? 'eligible.undoYes' : 'eligible.confirmYes')}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  )
}
