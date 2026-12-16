import { useEffect, useRef, useState } from 'react'
import { supabase } from '@/lib/supabase'
import { useToast } from '@/lib/toast'
import { cn } from '@/lib/utils'

/**
 * Note of a lead, editable right in the Leads table: the sales person writes how
 * the lead is going, it is saved when the field loses focus (or Ctrl/Cmd + Entrée).
 * Same field as « Notes » on the lead page (leads.notes).
 */
export function LeadNoteCell({ leadId, notes }: { leadId: string; notes: string }) {
  const toast = useToast()
  const [value, setValue] = useState(notes ?? '')
  const [saving, setSaving] = useState(false)
  const focused = useRef(false)
  const cancelled = useRef(false)
  const ref = useRef<HTMLTextAreaElement>(null)

  // Follow changes made elsewhere (lead page, another phone) unless the user is typing here.
  useEffect(() => { if (!focused.current) setValue(notes ?? '') }, [notes])

  const save = async () => {
    focused.current = false
    if (cancelled.current) { cancelled.current = false; return }
    if (value === (notes ?? '')) return
    setSaving(true)
    const { error } = await supabase.from('leads').update({ notes: value }).eq('id', leadId)
    setSaving(false)
    if (error) { toast(`Note non enregistrée : ${error.message}`, true); return }
    toast('Note enregistrée')
  }

  return (
    <textarea
      ref={ref}
      rows={2}
      value={value}
      placeholder="Ajouter une note…"
      aria-label="Note"
      onClick={e => e.stopPropagation()}
      onFocus={() => { focused.current = true }}
      onChange={e => setValue(e.target.value)}
      onBlur={save}
      onKeyDown={e => {
        e.stopPropagation()
        if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) ref.current?.blur()
        if (e.key === 'Escape') { cancelled.current = true; setValue(notes ?? ''); ref.current?.blur() }
      }}
      className={cn(
        'block min-h-9 w-full min-w-56 resize-y rounded-md border border-transparent bg-transparent px-2 py-1.5 text-sm leading-snug',
        'placeholder:text-muted-foreground/70 hover:border-input focus:border-input focus:bg-card focus:outline-none focus:ring-2 focus:ring-ring',
        saving && 'opacity-60',
      )}
    />
  )
}
