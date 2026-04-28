import { useState, useEffect, useRef } from 'react'
import { type CryptoEntry } from '../types'

interface Props {
  entry: CryptoEntry | null
  onSubmit: (entry: CryptoEntry) => void
  onClose: () => void
}

const empty = { name: '', symbol: '', tokens: '', avgBuyPrice: '', futurePrice: '' }

export function AddCryptoModal({ entry, onSubmit, onClose }: Props) {
  const [form, setForm] = useState(
    entry
      ? {
          name: entry.name,
          symbol: entry.symbol,
          tokens: String(entry.tokens),
          avgBuyPrice: String(entry.avgBuyPrice),
          futurePrice: String(entry.futurePrice),
        }
      : empty
  )
  const [errors, setErrors] = useState<Partial<typeof empty>>({})
  const nameRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    nameRef.current?.focus()
  }, [])

  function set(key: keyof typeof form, value: string) {
    setForm(prev => ({ ...prev, [key]: value }))
    setErrors(prev => ({ ...prev, [key]: '' }))
  }

  function validate(): boolean {
    const e: Partial<typeof empty> = {}
    if (!form.name.trim()) e.name = 'Obligatoire'
    if (!form.tokens || isNaN(Number(form.tokens)) || Number(form.tokens) <= 0)
      e.tokens = 'Nombre > 0'
    if (!form.avgBuyPrice || isNaN(Number(form.avgBuyPrice)) || Number(form.avgBuyPrice) < 0)
      e.avgBuyPrice = 'Prix >= 0'
    if (!form.futurePrice || isNaN(Number(form.futurePrice)) || Number(form.futurePrice) < 0)
      e.futurePrice = 'Prix >= 0'
    setErrors(e)
    return Object.keys(e).length === 0
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!validate()) return
    onSubmit({
      id: entry?.id ?? crypto.randomUUID(),
      name: form.name.trim(),
      symbol: form.symbol.trim().toUpperCase() || form.name.trim().slice(0, 4).toUpperCase(),
      tokens: Number(form.tokens),
      avgBuyPrice: Number(form.avgBuyPrice),
      futurePrice: Number(form.futurePrice),
    })
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm"
      onClick={e => e.target === e.currentTarget && onClose()}
    >
      <div className="bg-[var(--bg-surface)] rounded-2xl border border-[var(--border-light)] w-full max-w-md mx-4 shadow-2xl">
        <div className="flex items-center justify-between px-6 pt-6 pb-4 border-b border-[var(--border-subtle)]">
          <h2 className="text-lg font-semibold text-[var(--text-primary)]">
            {entry ? 'Modifier la crypto' : 'Ajouter une crypto'}
          </h2>
          <button
            onClick={onClose}
            className="text-[var(--text-muted)] hover:text-[var(--text-primary)] text-xl leading-none cursor-pointer"
          >
            ×
          </button>
        </div>

        <form onSubmit={handleSubmit} className="px-6 py-5 space-y-4">
          <div className="grid grid-cols-3 gap-3">
            <Field
              label="Nom de la crypto"
              className="col-span-2"
              error={errors.name}
            >
              <input
                ref={nameRef}
                type="text"
                placeholder="Bitcoin"
                value={form.name}
                onChange={e => set('name', e.target.value)}
                className={inputCls(!!errors.name)}
              />
            </Field>
            <Field label="Symbole" error={errors.symbol}>
              <input
                type="text"
                placeholder="BTC"
                value={form.symbol}
                onChange={e => set('symbol', e.target.value)}
                maxLength={8}
                className={inputCls(false)}
              />
            </Field>
          </div>

          <Field label="Nombre de tokens" error={errors.tokens}>
            <input
              type="number"
              placeholder="0.5"
              value={form.tokens}
              onChange={e => set('tokens', e.target.value)}
              step="any"
              min="0"
              className={inputCls(!!errors.tokens)}
            />
          </Field>

          <Field label="Prix d'achat moyen (USD)" error={errors.avgBuyPrice}>
            <input
              type="number"
              placeholder="45000"
              value={form.avgBuyPrice}
              onChange={e => set('avgBuyPrice', e.target.value)}
              step="any"
              min="0"
              className={inputCls(!!errors.avgBuyPrice)}
            />
          </Field>

          <Field label="Valeur cible du token (USD)" error={errors.futurePrice}>
            <input
              type="number"
              placeholder="100000"
              value={form.futurePrice}
              onChange={e => set('futurePrice', e.target.value)}
              step="any"
              min="0"
              className={inputCls(!!errors.futurePrice)}
            />
          </Field>

          <div className="flex gap-3 pt-1">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 px-4 py-2.5 rounded-lg bg-[var(--bg-overlay)] hover:bg-[var(--bg-overlay-hover)] text-[var(--text-secondary)] text-sm font-medium transition-colors cursor-pointer"
            >
              Annuler
            </button>
            <button
              type="submit"
              className="flex-1 px-4 py-2.5 rounded-lg bg-violet-600 hover:bg-violet-500 text-white text-sm font-medium transition-colors cursor-pointer"
            >
              {entry ? 'Enregistrer' : 'Ajouter'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

function inputCls(hasError: boolean) {
  return `w-full bg-[var(--bg-base)] border ${hasError ? 'border-red-500' : 'border-[var(--border-light)]'} rounded-lg px-3 py-2 text-sm text-[var(--text-primary)] placeholder-[var(--text-subtle)] focus:outline-none focus:border-violet-500 transition-colors`
}

function Field({ label, children, error, className = '' }: {
  label: string
  children: React.ReactNode
  error?: string
  className?: string
}) {
  return (
    <div className={className}>
      <label className="block text-xs text-[var(--text-muted)] mb-1.5">{label}</label>
      {children}
      {error && <p className="text-xs text-red-500 mt-1">{error}</p>}
    </div>
  )
}
