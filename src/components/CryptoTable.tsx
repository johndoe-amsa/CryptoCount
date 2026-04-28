import { useState } from 'react'
import { type CryptoEntry, calcStats } from '../types'

interface Props {
  entries: CryptoEntry[]
  onEdit: (entry: CryptoEntry) => void
  onDelete: (id: string) => void
  onUpdate: (entry: CryptoEntry) => void
}

function fmtUSD(value: number): string {
  if (Math.abs(value) >= 1_000_000) return `$${(value / 1_000_000).toFixed(3)}M`
  if (Math.abs(value) >= 1_000) return `$${(value / 1_000).toFixed(2)}k`
  return `$${value.toFixed(2)}`
}

function fmtPrice(value: number): string {
  if (value >= 1000) return `$${value.toLocaleString('fr-FR', { maximumFractionDigits: 2 })}`
  if (value >= 1) return `$${value.toFixed(4)}`
  return `$${value.toFixed(8)}`
}

export function CryptoTable({ entries, onEdit, onDelete, onUpdate }: Props) {
  const [deleteConfirm, setDeleteConfirm] = useState<string | null>(null)
  const [editingFuture, setEditingFuture] = useState<{ id: string; value: string } | null>(null)

  if (entries.length === 0) return null

  function handleFuturePriceBlur(entry: CryptoEntry) {
    if (!editingFuture || editingFuture.id !== entry.id) return
    const val = Number(editingFuture.value)
    if (!isNaN(val) && val >= 0) {
      onUpdate({ ...entry, futurePrice: val })
    }
    setEditingFuture(null)
  }

  return (
    <div className="rounded-xl border border-white/5 overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="bg-[#1a1d27] text-left">
              <th className="px-4 py-3 text-xs font-medium text-slate-500 uppercase tracking-wider">Crypto</th>
              <th className="px-4 py-3 text-xs font-medium text-slate-500 uppercase tracking-wider text-right">Tokens</th>
              <th className="px-4 py-3 text-xs font-medium text-slate-500 uppercase tracking-wider text-right">Prix d'achat</th>
              <th className="px-4 py-3 text-xs font-medium text-slate-500 uppercase tracking-wider text-right">
                <span title="Cliquez sur la valeur pour modifier">Cible ✏</span>
              </th>
              <th className="px-4 py-3 text-xs font-medium text-slate-500 uppercase tracking-wider text-right">Investi</th>
              <th className="px-4 py-3 text-xs font-medium text-slate-500 uppercase tracking-wider text-right">Valeur cible</th>
              <th className="px-4 py-3 text-xs font-medium text-slate-500 uppercase tracking-wider text-right">Gain / Perte</th>
              <th className="px-4 py-3 text-xs font-medium text-slate-500 uppercase tracking-wider text-right">ROI</th>
              <th className="px-4 py-3 text-xs font-medium text-slate-500 uppercase tracking-wider"></th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/5">
            {entries.map(entry => {
              const { invested, futureValue, gainLoss, gainLossPercent } = calcStats(entry)
              const isPositive = gainLoss >= 0
              const gainColor = isPositive ? 'text-emerald-400' : 'text-red-400'
              const isEditing = editingFuture?.id === entry.id

              return (
                <tr key={entry.id} className="bg-[#13151e] hover:bg-[#1a1d27] transition-colors group">
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full bg-violet-600/20 border border-violet-500/30 flex items-center justify-center text-xs font-bold text-violet-300">
                        {entry.symbol.slice(0, 3)}
                      </div>
                      <div>
                        <p className="font-medium text-slate-100">{entry.name}</p>
                        <p className="text-xs text-slate-500">{entry.symbol}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-right text-slate-300">
                    {entry.tokens.toLocaleString('fr-FR', { maximumFractionDigits: 8 })}
                  </td>
                  <td className="px-4 py-3 text-right text-slate-300">
                    {fmtPrice(entry.avgBuyPrice)}
                  </td>
                  <td className="px-4 py-3 text-right">
                    {isEditing ? (
                      <input
                        autoFocus
                        type="number"
                        step="any"
                        min="0"
                        value={editingFuture.value}
                        onChange={e => setEditingFuture({ id: entry.id, value: e.target.value })}
                        onBlur={() => handleFuturePriceBlur(entry)}
                        onKeyDown={e => {
                          if (e.key === 'Enter') handleFuturePriceBlur(entry)
                          if (e.key === 'Escape') setEditingFuture(null)
                        }}
                        className="w-28 bg-[#0f1117] border border-violet-500 rounded px-2 py-1 text-sm text-slate-200 focus:outline-none text-right"
                      />
                    ) : (
                      <button
                        onClick={() => setEditingFuture({ id: entry.id, value: String(entry.futurePrice) })}
                        className="text-blue-300 hover:text-blue-200 hover:underline cursor-pointer"
                        title="Cliquer pour modifier"
                      >
                        {fmtPrice(entry.futurePrice)}
                      </button>
                    )}
                  </td>
                  <td className="px-4 py-3 text-right text-slate-300">{fmtUSD(invested)}</td>
                  <td className="px-4 py-3 text-right text-blue-300 font-medium">{fmtUSD(futureValue)}</td>
                  <td className={`px-4 py-3 text-right font-medium ${gainColor}`}>
                    {gainLoss >= 0 ? '+' : ''}{fmtUSD(gainLoss)}
                  </td>
                  <td className={`px-4 py-3 text-right font-medium ${gainColor}`}>
                    {gainLossPercent >= 0 ? '+' : ''}{gainLossPercent.toFixed(1)}%
                  </td>
                  <td className="px-4 py-3 text-right">
                    <div className="flex items-center justify-end gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                      <button
                        onClick={() => onEdit(entry)}
                        className="p-1.5 rounded text-slate-400 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
                        title="Modifier"
                      >
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                          <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/>
                          <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/>
                        </svg>
                      </button>
                      {deleteConfirm === entry.id ? (
                        <div className="flex items-center gap-1">
                          <button
                            onClick={() => onDelete(entry.id)}
                            className="px-2 py-1 rounded text-xs bg-red-600 hover:bg-red-500 text-white transition-colors cursor-pointer"
                          >
                            Suppr.
                          </button>
                          <button
                            onClick={() => setDeleteConfirm(null)}
                            className="px-2 py-1 rounded text-xs bg-white/10 hover:bg-white/15 text-slate-300 transition-colors cursor-pointer"
                          >
                            Non
                          </button>
                        </div>
                      ) : (
                        <button
                          onClick={() => setDeleteConfirm(entry.id)}
                          className="p-1.5 rounded text-slate-400 hover:text-red-400 hover:bg-red-400/10 transition-colors cursor-pointer"
                          title="Supprimer"
                        >
                          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                            <polyline points="3,6 5,6 21,6"/>
                            <path d="M19,6l-1,14a2,2,0,0,1-2,2H8a2,2,0,0,1-2-2L5,6"/>
                            <path d="M10,11v6M14,11v6"/>
                            <path d="M9,6V4a1,1,0,0,1,1-1h4a1,1,0,0,1,1,1v2"/>
                          </svg>
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              )
            })}
          </tbody>
          <tfoot>
            <tr className="bg-[#1a1d27] border-t border-white/10">
              <td colSpan={4} className="px-4 py-3 text-xs font-medium text-slate-500 uppercase tracking-wider">
                Total ({entries.length} crypto{entries.length > 1 ? 's' : ''})
              </td>
              <td className="px-4 py-3 text-right font-semibold text-slate-200">
                {fmtUSD(entries.reduce((s, e) => s + calcStats(e).invested, 0))}
              </td>
              <td className="px-4 py-3 text-right font-semibold text-blue-300">
                {fmtUSD(entries.reduce((s, e) => s + calcStats(e).futureValue, 0))}
              </td>
              {(() => {
                const totalGain = entries.reduce((s, e) => s + calcStats(e).gainLoss, 0)
                const totalInvested = entries.reduce((s, e) => s + calcStats(e).invested, 0)
                const pct = totalInvested > 0 ? (totalGain / totalInvested) * 100 : 0
                const c = totalGain >= 0 ? 'text-emerald-400' : 'text-red-400'
                return (
                  <>
                    <td className={`px-4 py-3 text-right font-semibold ${c}`}>
                      {totalGain >= 0 ? '+' : ''}{fmtUSD(totalGain)}
                    </td>
                    <td className={`px-4 py-3 text-right font-semibold ${c}`}>
                      {pct >= 0 ? '+' : ''}{pct.toFixed(1)}%
                    </td>
                  </>
                )
              })()}
              <td />
            </tr>
          </tfoot>
        </table>
      </div>
    </div>
  )
}
