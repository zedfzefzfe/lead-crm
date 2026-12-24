import { CLIENT, ITEM } from '../lib/constants'
import { t, tv } from '../lib/i18n'

// "Ajouter un lead" for a shop (CLIENT.catalog, Girl's House): pick the article, then one of
// ITS colours, a size and the quantity; the total is computed (price × quantity) and can be
// changed by hand (discount, delivery…).
const find = (name) => (CLIENT.catalog || []).find((p) => p.name === name)

export function catalogInitial() {
  if (!CLIENT.catalog) return {}
  const p = CLIENT.catalog[0]
  return { [ITEM.key]: p.name, couleur: p.colors[0] || '', taille: '', qty: 1, total: String(p.price), totalTouched: false }
}

// Fields sent to the database. Quantity goes into the note; total into montant_acompte.
export function catalogRow(form) {
  if (!CLIENT.catalog) return {}
  const qty = Math.max(1, Number(form.qty) || 1)
  const total = Number(String(form.total).replace(',', '.'))
  const notes = [qty > 1 ? t('cat.qtyNote', { x: qty }) : '', form.notes.trim()].filter(Boolean).join(' · ')
  return {
    [ITEM.key]: form[ITEM.key],
    couleur: form.couleur || null,
    taille: form.taille || null,
    montant_acompte: Number.isFinite(total) && total > 0 ? total : 0,
    notes,
    qty: undefined,
    total: undefined,
    totalTouched: undefined,
  }
}

export default function CatalogFields({ form, setForm }) {
  const product = find(form[ITEM.key])
  const auto = (p, qty) => String((p?.price || 0) * Math.max(1, Number(qty) || 1))

  const pickProduct = (name) => {
    const p = find(name)
    setForm({ ...form, [ITEM.key]: name, couleur: p?.colors[0] || '', taille: p?.sizes.includes(form.taille) ? form.taille : '', total: auto(p, form.qty), totalTouched: false })
  }
  const setQty = (v) => setForm({ ...form, qty: v, total: form.totalTouched ? form.total : auto(product, v) })

  return (
    <>
      <div className="sm:col-span-2">
        <label className="label">{t('cat.article')}</label>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
          {CLIENT.catalog.map((p) => {
            const on = p.name === form[ITEM.key]
            return (
              <button key={p.name} type="button" onClick={() => pickProduct(p.name)} aria-pressed={on}
                className={`flex flex-col overflow-hidden rounded-md border text-start transition-colors ${on ? 'border-gold bg-gold/5 ring-3 ring-gold/15' : 'border-line bg-white hover:bg-sand/50'}`}>
                {p.photo && <img src={p.photo} alt="" className="aspect-[3/4] w-full bg-sand object-cover" />}
                <span className="block px-3 py-2.5">
                  <span className="block text-[14px] font-medium text-ink">{tv(p.name)}</span>
                  <span className="mt-0.5 block text-[14px] font-semibold text-ink">{t('cat.price', { x: p.price })}</span>
                  <span className="mt-0.5 block text-[12px] text-muted">{p.colors.map(tv).join(' / ')}</span>
                </span>
              </button>
            )
          })}
        </div>
      </div>
      <div>
        <label className="label">{t('cat.color')}</label>
        <div className="flex flex-wrap gap-2">
          {(product?.colors || []).map((c) => (
            <button key={c} type="button" onClick={() => setForm({ ...form, couleur: c })} aria-pressed={form.couleur === c}
              className={`inline-flex h-9 items-center gap-2 rounded-full border ps-2 pe-4 text-[13px] font-medium transition-colors ${form.couleur === c ? 'border-ink bg-ink text-white' : 'border-line bg-white text-ink hover:bg-sand'}`}>
              <span aria-hidden="true" className="h-5 w-5 shrink-0 rounded-full border border-black/15" style={{ background: CLIENT.swatches?.[c] || 'transparent' }} />
              {tv(c)}
            </button>
          ))}
        </div>
      </div>
      <div>
        <label className="label">{t('cat.size')}</label>
        <select className="input" value={form.taille} onChange={(e) => setForm({ ...form, taille: e.target.value })}>
          <option value="">—</option>
          {(product?.sizes || []).map((s) => <option key={s} value={s}>{s}</option>)}
        </select>
      </div>
      <div>
        <label className="label">{t('cat.qty')}</label>
        <input type="number" min="1" max="99" className="input" value={form.qty} onChange={(e) => setQty(e.target.value)} />
      </div>
      <div>
        <label className="label">{t('cat.total')}</label>
        <input inputMode="decimal" className="input font-semibold" value={form.total}
          onChange={(e) => setForm({ ...form, total: e.target.value, totalTouched: true })} />
      </div>
    </>
  )
}
